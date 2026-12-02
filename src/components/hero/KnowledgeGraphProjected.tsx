"use client";

import { useEffect, useRef, useState } from "react";

import { GraphNodeDetails } from "@/components/hero/GraphNodeDetails";
import { TwinVoiceControlPill } from "@/components/hero/TwinVoiceControlPill";
import { graphEdges, graphNodes, type GraphFocus, type GraphNodeId } from "@/data/graph-data";
import type { TwinSpeechController } from "@/hooks/useTwinSpeech";
import { GraphDragController } from "./graph-drag-state";
import { graphClusters, graphSceneConfig, graphSceneLinks, graphSceneNodes } from "./graph-scene-config";

type KnowledgeGraphProjectedProps = {
  className?: string;
  integrated?: boolean;
  focus: GraphFocus;
  onNodeSelect: (nodeId: GraphNodeId) => void;
  onFocusClear: () => void;
  speech: TwinSpeechController;
};

type Projected = { x: number; y: number; z: number; depth: number; scale: number };
type Rect = { x0: number; x1: number; y0: number; y1: number };

const nodeCount = graphSceneNodes.length;
const neighborIndexes = graphSceneNodes.map(() => new Set<number>());
graphSceneLinks.forEach((link) => {
  neighborIndexes[link.sourceIndex].add(link.targetIndex);
  neighborIndexes[link.targetIndex].add(link.sourceIndex);
});
const nodeIndexById = new Map(graphSceneNodes.map((node) => [node.data.id, node.index]));

function damp(current: number, target: number, rate: number, delta: number) {
  return current + (target - current) * (1 - Math.exp(-rate * delta));
}

/**
 * Canvas 2D renderer for browsers without usable WebGL. It projects the same 3D layout with a real
 * perspective camera, rotation, depth fading and label collision handling, so the graph still reads as 3D.
 */
export function KnowledgeGraphProjected({
  className = "",
  integrated = false,
  focus,
  onNodeSelect,
  onFocusClear,
  speech,
}: KnowledgeGraphProjectedProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef(new GraphDragController(graphSceneConfig.restingPitch));
  const [hoveredId, setHoveredId] = useState<GraphNodeId | null>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [running, setRunning] = useState(true);

  const selectedId = focus.source === "manual" ? focus.primaryNodeIds[0] ?? null : null;
  const focusedId = hoveredId ?? focus.primaryNodeIds[0] ?? null;
  const selectedNode = graphNodes.find((node) => node.id === selectedId) ?? null;
  const selectedConnections = graphEdges
    .filter((edge) => selectedId !== null && (edge.source === selectedId || edge.target === selectedId))
    .map((edge) => (edge.source === selectedId ? edge.target : edge.source))
    .map((id) => graphNodes.find((node) => node.id === id)?.label)
    .filter((label) => label !== undefined);

  // The draw loop reads the latest props through this ref so it never has to restart.
  const live = useRef({ focus, focusedId, selectedId, hoveredId, onNodeSelect, onFocusClear, reducedMotion });
  useEffect(() => {
    live.current = { focus, focusedId, selectedId, hoveredId, onNodeSelect, onFocusClear, reducedMotion };
  });

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const element = wrapperRef.current;
    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    const update = () => setRunning(inView && tabVisible);
    const onVisibility = () => { tabVisible = document.visibilityState === "visible"; update(); };
    document.addEventListener("visibilitychange", onVisibility);
    const observer = typeof IntersectionObserver === "undefined" || !element
      ? null
      : new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); }, { threshold: 0.01 });
    if (element && observer) observer.observe(element);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, []);

  const portrait = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    const image = new Image();
    image.src = "/assets/digital-twin/aditya-avatar.png";
    portrait.current = image;
  }, []);

  const pointer = useRef<{ x: number; y: number; inside: boolean }>({ x: 0, y: 0, inside: false });
  const projected = useRef<Projected[]>(Array.from({ length: nodeCount }, () => ({ x: 0, y: 0, z: 0, depth: 0, scale: 1 })));
  const didDrag = useRef(false);
  const redraw = useRef<() => void>(() => undefined);

  // Nearest node under a canvas-space point; nearer nodes win because they are drawn on top.
  function pick(x: number, y: number): GraphNodeId | null {
    let best: GraphNodeId | null = null;
    let bestScore = Infinity;
    for (const node of graphSceneNodes) {
      const p = projected.current[node.index];
      const d = Math.hypot(p.x - x, p.y - y);
      const score = d - p.z * 2;
      if (d <= Math.max(13, node.radius * p.scale * 1.6) && score < bestScore) {
        best = node.data.id;
        bestScore = score;
      }
    }
    return best;
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ctx = context;
    const canvasElement = canvas;

    const labelAlpha = new Float32Array(nodeCount);
    const nodeAlpha = new Float32Array(nodeCount).fill(0.9);
    const linkBrightness = new Float32Array(graphSceneLinks.length).fill(0.4);
    let width = 0;
    let height = 0;
    let dpr = 1;
    let last = performance.now();
    let compact = false;

    function resize() {
      const rect = canvasElement.getBoundingClientRect();
      compact = window.matchMedia("(max-width: 639px)").matches;
      dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvasElement.width = Math.round(width * dpr);
      canvasElement.height = Math.round(height * dpr);
    }
    resize();
    const resizeObserver = new ResizeObserver(() => { resize(); draw(0); });
    resizeObserver.observe(canvasElement);

    function draw(delta: number) {
      const { focus: currentFocus, focusedId: focused, selectedId: selected, reducedMotion: reduced } = live.current;
      drag.current.advance(delta, reduced, graphSceneConfig.idleRotationSpeed * (focused ? 0.2 : 1));
      const yaw = drag.current.yaw;
      const pitch = drag.current.pitch;
      const sphere = graphSceneConfig.sphereRadius;
      const fov = (graphSceneConfig.camera.fieldOfView * Math.PI) / 180;
      const tan = Math.tan(fov / 2);
      const distance = Math.max(graphSceneConfig.camera.distance, (sphere + 0.45) / (tan * Math.min(1, width / height)));
      const focalPx = height / 2 / tan;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw), cosP = Math.cos(pitch), sinP = Math.sin(pitch);
      const centerX = width / 2;
      const centerY = height / 2;

      const response = currentFocus.primaryNodeIds.length > 0 || currentFocus.relatedNodeIds.length > 0;
      const strong = new Set<GraphNodeId>(currentFocus.primaryNodeIds);
      const related = new Set<GraphNodeId>(currentFocus.relatedNodeIds);
      const focusIndex = focused ? nodeIndexById.get(focused) ?? -1 : -1;
      const selectedIndex = selected ? nodeIndexById.get(selected) ?? -1 : -1;
      const focusNeighbors = focusIndex >= 0 ? neighborIndexes[focusIndex] : null;

      for (const node of graphSceneNodes) {
        const [x, y, z] = node.position;
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y2 = y * cosP - z1 * sinP;
        const z2 = y * sinP + z1 * cosP;
        const depth = Math.min(1, Math.max(0, (sphere - z2) / (sphere * 2)));
        const scale = focalPx / (distance - z2);
        const p = projected.current[node.index];
        p.x = centerX + x1 * scale;
        p.y = centerY - y2 * scale;
        p.z = z2;
        p.depth = depth;
        p.scale = scale;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Links: additive, dimmer toward the back.
      ctx.globalCompositeOperation = "lighter";
      graphSceneLinks.forEach((link, index) => {
        const { source, target } = link.data;
        const isFocused = source === focused || target === focused;
        const isStrong = (strong.has(source) && (strong.has(target) || related.has(target))) || (strong.has(target) && (strong.has(source) || related.has(source)));
        const isRelated = related.has(source) || related.has(target);
        const active = response ? isStrong : isFocused;
        const target01 = response ? (isStrong ? 1 : isRelated ? 0.34 : 0.07) : isFocused ? 1 : focused ? 0.07 : 0.4;
        linkBrightness[index] = reduced ? target01 : damp(linkBrightness[index], target01, 7, delta);
        const a = projected.current[link.sourceIndex];
        const b = projected.current[link.targetIndex];
        const depth = (a.depth + b.depth) / 2;
        const alpha = linkBrightness[index] * (1 - 0.88 * depth) * (active ? 1 : 0.62);
        if (alpha < 0.01) return;
        ctx.strokeStyle = active ? graphSceneConfig.colors.activeLink : graphSceneNodes[link.sourceIndex].color;
        ctx.globalAlpha = Math.min(1, alpha * (active ? 1 : 0.85));
        ctx.lineWidth = active ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });

      // Nodes, far to near, so near nodes overlap far ones.
      const order = [...graphSceneNodes].sort((a, b) => projected.current[a.index].z - projected.current[b.index].z);
      for (const node of order) {
        const p = projected.current[node.index];
        const isFocused = node.data.id === focused;
        const isSelected = node.data.id === selected;
        const isStrong = strong.has(node.data.id);
        const isRelated = related.has(node.data.id);
        const isConnected = isFocused || (focusNeighbors?.has(node.index) ?? false);
        const base = response
          ? isStrong ? 1 : isRelated ? 0.68 : isFocused ? 0.9 : 0.2
          : focused && !isConnected ? 0.22 : isFocused || isSelected || isConnected ? 1 : 0.92;
        nodeAlpha[node.index] = reduced ? base : damp(nodeAlpha[node.index], base, 8, delta);
        const alpha = nodeAlpha[node.index] * (1 - 0.72 * p.depth);
        const emphasis = isFocused || isStrong ? 1.32 : isSelected ? 1.2 : isConnected && focused ? 1.08 : 1;
        const radius = Math.max(2, node.radius * p.scale * (1 - 0.28 * p.depth) * emphasis);
        ctx.globalCompositeOperation = "lighter";
        const glow = ctx.createRadialGradient(p.x, p.y, radius * 0.3, p.x, p.y, radius * 2.8);
        glow.addColorStop(0, node.color);
        glow.addColorStop(1, "transparent");
        ctx.globalAlpha = alpha * (emphasis > 1.2 ? 0.45 : 0.28);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        if (node.data.level === "central") {
          const image = portrait.current;
          const size = radius * 3.2;
          ctx.globalAlpha = 1;
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, size / 2, 0, Math.PI * 2);
          ctx.clip();
          if (image && image.complete && image.naturalWidth > 0) ctx.drawImage(image, p.x - size / 2, p.y - size / 2, size, size);
          else { ctx.fillStyle = node.color; ctx.fill(); }
          ctx.restore();
          ctx.strokeStyle = "#67e8f9";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(p.x, p.y, size / 2 + 2, 0, Math.PI * 2);
          ctx.stroke();
          continue;
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = "#e9fbff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      // Labels: priority order, no overlaps, nothing at the very back, and kept away from the edges.
      const scaleUp = compact ? 1.1 : 1;
      type Candidate = { index: number; score: number; rect: Rect; text: string; prominent: boolean };
      const candidates: Candidate[] = [];
      for (const node of graphSceneNodes) {
        const p = projected.current[node.index];
        const pinned = node.index === focusIndex || node.index === selectedIndex;
        const connected = focusNeighbors?.has(node.index) ?? false;
        const hub = node.data.level === "central" || node.data.level === "primary";
        const limit = pinned ? 1 : hub || connected ? 0.82 : 0.58;
        if (p.depth > limit) continue;
        const prominent = pinned || hub;
        const fontSize = (prominent ? 11.5 : 10) * scaleUp;
        ctx.font = `${prominent ? 700 : 600} ${fontSize}px Arial`;
        const text = node.data.label.toUpperCase();
        const w = ctx.measureText(text).width + 14 * scaleUp;
        const h = fontSize + 9 * scaleUp;
        const cx = p.x;
        const cy = p.y - node.radius * p.scale * (1 - 0.28 * p.depth) - h / 2 - 4;
        const rect = { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
        const inside = rect.x0 > width * 0.1 && rect.x1 < width * 0.9 && rect.y0 > height * 0.05 && rect.y1 < height * 0.95;
        if (!inside && !pinned) continue;
        candidates.push({ index: node.index, score: (pinned ? 1000 : 0) + (connected ? 200 : 0) + (hub ? 100 : 0) + (1 - p.depth) * 20 + node.data.importance, rect, text, prominent });
      }
      candidates.sort((a, b) => b.score - a.score);
      const wanted = new Set<number>();
      const placed: Rect[] = [];
      for (const candidate of candidates) {
        const must = candidate.score >= 1000;
        if (!must && wanted.size >= (compact ? 6 : 11)) continue;
        const r = candidate.rect;
        if (!must && placed.some((o) => r.x0 < o.x1 + 4 && r.x1 > o.x0 - 4 && r.y0 < o.y1 + 4 && r.y1 > o.y0 - 4)) continue;
        placed.push(r);
        wanted.add(candidate.index);
      }
      ctx.globalCompositeOperation = "source-over";
      for (const candidate of candidates) {
        const node = graphSceneNodes[candidate.index];
        const p = projected.current[candidate.index];
        labelAlpha[candidate.index] = damp(labelAlpha[candidate.index], wanted.has(candidate.index) ? 1 : 0, wanted.has(candidate.index) ? 9 : 14, reduced ? 100 : delta);
        const dim = focused && !(candidate.index === focusIndex || focusNeighbors?.has(candidate.index)) ? 0.3 : 1;
        const alpha = labelAlpha[candidate.index] * (1 - 0.62 * p.depth) * dim;
        if (alpha < 0.02) continue;
        const r = candidate.rect;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = candidate.prominent ? "rgba(7, 9, 18, .92)" : "rgba(7, 9, 18, .8)";
        ctx.strokeStyle = candidate.prominent ? node.color : "rgba(135, 148, 185, .35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = candidate.prominent ? "#ffffff" : "#dce5f7";
        ctx.font = `${candidate.prominent ? 700 : 600} ${(candidate.prominent ? 11.5 : 10) * scaleUp}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(candidate.text, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2 + 0.5);
      }
      // Labels that dropped out of the candidate list still need to fade out cleanly.
      graphSceneNodes.forEach((node) => {
        if (!candidates.some((candidate) => candidate.index === node.index)) labelAlpha[node.index] = 0;
      });
      ctx.globalAlpha = 1;
    }

    let raf = 0;
    redraw.current = () => draw(0);
    // Reduced motion or paused: draw on demand only; otherwise run the animation loop.
    if (running && !live.current.reducedMotion) {
      const tick = (time: number) => {
        draw(Math.min(0.1, (time - last) / 1000));
        last = time;
        raf = requestAnimationFrame(tick);
      };
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else {
      draw(0);
    }
    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
    };
  }, [running, reducedMotion]);

  // Static modes have no loop, so repaint when focus, hover or selection changes.
  useEffect(() => {
    redraw.current();
  }, [focus, focusedId, selectedId]);

  return (
    <div
      ref={wrapperRef}
      className={`${integrated ? "hero-graph-scene relative isolate min-h-80 overflow-hidden" : "graph-shell relative isolate min-h-80 overflow-hidden rounded-[var(--radius-panel)] border border-panel-border bg-panel-muted"} ${className}`}
      role="group"
      aria-label="Interactive knowledge graph. Select a node for details."
    >
      <div
        className={`neural-field-shell absolute inset-0 cursor-grab touch-pan-y ${integrated ? "hero-neural-canvas" : ""}`}
        style={{ cursor: hoveredId ? "pointer" : undefined }}
        onPointerDown={(event) => {
          drag.current.start(event.pointerId, event.clientX, event.clientY, event.timeStamp);
          didDrag.current = false;
        }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          pointer.current = { x: event.clientX - rect.left, y: event.clientY - rect.top, inside: true };
          drag.current.move(event.pointerId, event.clientX, event.clientY, event.timeStamp);
          if (drag.current.didDrag) {
            didDrag.current = true;
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
            if (reducedMotion) redraw.current();
          } else if (!drag.current.active || event.pointerType === "mouse") {
            const id = pick(pointer.current.x, pointer.current.y);
            if (id !== hoveredId) setHoveredId(id);
          }
        }}
        onPointerUp={(event) => {
          if (!drag.current.end(event.pointerId)) return;
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
          if (didDrag.current) return;
          const rect = event.currentTarget.getBoundingClientRect();
          pointer.current = { x: event.clientX - rect.left, y: event.clientY - rect.top, inside: true };
          const best = pick(pointer.current.x, pointer.current.y);
          if (best) onNodeSelect(best);
          else onFocusClear();
        }}
        onPointerCancel={() => drag.current.cancel()}
        onPointerLeave={() => { pointer.current.inside = false; setHoveredId(null); }}
      >
        <canvas ref={canvasRef} className="size-full" />
      </div>

      <div className="sr-only" aria-label="Knowledge graph nodes">
        {graphNodes.map((node) => (
          <button key={node.id} type="button" aria-pressed={node.id === selectedId} onClick={() => onNodeSelect(node.id)}>
            View {node.label} details
          </button>
        ))}
      </div>

      <TwinVoiceControlPill speech={speech} />

      {integrated && (
        <ul className="pointer-events-none absolute bottom-3 left-[10%] z-10 hidden gap-x-4 gap-y-1 font-display text-[0.5rem] uppercase tracking-[0.14em] text-muted-foreground md:flex md:flex-wrap" aria-label="Graph clusters">
          {graphClusters.map((cluster) => (
            <li key={cluster.id} className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full" style={{ background: cluster.color, boxShadow: `0 0 8px ${cluster.color}` }} />
              {cluster.label}
            </li>
          ))}
        </ul>
      )}

      {(!integrated || selectedNode) && <div className={`${integrated ? "pointer-events-none absolute bottom-4 left-1/2 z-20 w-[min(25rem,90%)] -translate-x-1/2" : "absolute inset-x-0 bottom-0 z-20"}`}>
        <div className={integrated ? "pointer-events-auto overflow-hidden rounded-xl border border-panel-border/70 shadow-[0_0_32px_rgba(7,8,13,.8)]" : ""}>
          <GraphNodeDetails node={selectedNode} connections={selectedConnections} />
        </div>
      </div>}
    </div>
  );
}
