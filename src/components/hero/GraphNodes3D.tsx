import { useMemo, useRef, type RefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import {
  AdditiveBlending,
  Color,
  MathUtils,
  type Group,
  type MeshBasicMaterial,
} from "three";

import type { GraphNodeId } from "@/data/graph-data";
import { graphSceneLinks, type GraphSceneNode } from "./graph-scene-config";
import type { GraphViewState } from "./graph-depth";
import type { GraphDragController } from "./graph-drag-state";

type GraphNodes3DProps = {
  focusedId: GraphNodeId | null;
  highlightedIds: ReadonlySet<GraphNodeId>;
  nodes: readonly GraphSceneNode[];
  reducedMotion: boolean;
  relatedIds: ReadonlySet<GraphNodeId>;
  selectedId: GraphNodeId | null;
  view: GraphViewState;
  onHover: (id: GraphNodeId | null) => void;
  onSelect: (id: GraphNodeId) => void;
  dragState: RefObject<GraphDragController>;
};

type GraphNodeMeshProps = {
  node: GraphSceneNode;
  opacity: number;
  reducedMotion: boolean;
  related: boolean;
  scale: number;
  view: GraphViewState;
  onHover: (id: GraphNodeId | null) => void;
  onSelect: (id: GraphNodeId) => void;
  dragState: RefObject<GraphDragController>;
};

/** Nodes at the back of the sphere fade to this fraction of their opacity, and shrink to this fraction of their size. */
const backOpacity = 0.28;
const backScale = 0.72;

function GraphNodeMesh({
  node: { data, index, position, radius, color },
  opacity,
  reducedMotion,
  related,
  scale,
  view,
  onHover,
  onSelect,
  dragState,
}: GraphNodeMeshProps) {
  const groupRef = useRef<Group>(null);
  const coreMaterialRef = useRef<MeshBasicMaterial>(null);
  const innerMaterialRef = useRef<MeshBasicMaterial>(null);
  const glowMaterialRef = useRef<MeshBasicMaterial>(null);
  const wireMaterialRef = useRef<MeshBasicMaterial>(null);
  const pulseRef = useRef<Group>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const smoothScale = useRef(1);
  const smoothOpacity = useRef(opacity);
  const glowScale = scale > 1.2 ? 2.5 : 1.9;
  const isCore = data.level === "central";
  const isHub = data.level === "primary";
  const energy = isCore ? 3.1 : scale > 1.1 ? 2.25 : isHub ? 1.8 : 1.35;
  const energyColor = useMemo(() => new Color(related ? "#738cff" : color).multiplyScalar(energy), [color, energy, related]);
  const innerColor = useMemo(() => new Color("#ddfaff").multiplyScalar(2.5), []);

  useFrame(({ clock }, delta) => {
    const smoothing = reducedMotion ? 1000 : 8;
    const depth = view.depth[index];
    const depthFade = 1 - (1 - backOpacity) * depth;
    const depthScale = 1 - (1 - backScale) * depth;

    smoothScale.current = MathUtils.damp(smoothScale.current, dragState.current.active ? scale * 1.035 : scale, smoothing, delta);
    smoothOpacity.current = MathUtils.damp(smoothOpacity.current, opacity, smoothing, delta);
    groupRef.current?.scale.setScalar(smoothScale.current * depthScale);

    const alpha = smoothOpacity.current * depthFade;
    if (coreMaterialRef.current && !isCore) coreMaterialRef.current.opacity = alpha;
    if (innerMaterialRef.current) innerMaterialRef.current.opacity = alpha;
    if (glowMaterialRef.current) glowMaterialRef.current.opacity = alpha * (scale > 1.2 ? 0.17 : isHub ? 0.12 : 0.08);
    if (wireMaterialRef.current) wireMaterialRef.current.opacity = alpha * 0.18;
    if (pulseRef.current) {
      const pulse = reducedMotion ? 1 : 1 + Math.sin(clock.elapsedTime * 1.35 + position[0]) * 0.045;
      pulseRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={groupRef} name={`graph-node-${data.id}`} position={position}>
      <mesh
        onPointerDown={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          pointerStart.current = { x: event.clientX, y: event.clientY };
        }}
        onClick={(event) => {
          event.stopPropagation();
          const start = pointerStart.current;
          pointerStart.current = null;
          if (!dragState.current.didDrag && (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5)) onSelect(data.id);
        }}
        onPointerEnter={(event) => {
          event.stopPropagation();
          document.body.style.cursor = "pointer";
          onHover(data.id);
        }}
        onPointerLeave={() => {
          document.body.style.cursor = "auto";
          onHover(null);
        }}
      >
        <sphereGeometry args={[radius, 24, 24]} />
        <meshBasicMaterial
          ref={coreMaterialRef}
          color={energyColor}
          opacity={isCore ? 0 : opacity}
          transparent
          colorWrite={!isCore}
          depthWrite={!isCore}
          toneMapped={false}
        />
      </mesh>
      {!isCore && <mesh scale={0.48}>
        <sphereGeometry args={[radius, 18, 18]} />
        <meshBasicMaterial ref={innerMaterialRef} color={innerColor} opacity={opacity} transparent toneMapped={false} />
      </mesh>}
      {!isCore && <mesh scale={glowScale}>
        <sphereGeometry args={[radius, 18, 18]} />
        <meshBasicMaterial
          ref={glowMaterialRef}
          color={energyColor}
          opacity={opacity * (scale > 1.2 ? 0.17 : 0.08)}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>}
      {!isCore && <group ref={pulseRef}>
        <mesh scale={1.36}>
          <icosahedronGeometry args={[radius, 2]} />
          <meshBasicMaterial
            ref={wireMaterialRef}
            color={related ? "#738cff" : color}
            opacity={opacity * 0.18}
            transparent
            wireframe
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>}
    </group>
  );
}

export function GraphNodes3D({
  focusedId,
  highlightedIds,
  nodes,
  reducedMotion,
  relatedIds,
  selectedId,
  view,
  onHover,
  onSelect,
  dragState,
}: GraphNodes3DProps) {
  const hasResponseHighlight = highlightedIds.size > 0 || relatedIds.size > 0;
  const connectedIds = new Set<GraphNodeId>();
  if (focusedId) {
    connectedIds.add(focusedId);
    graphSceneLinks.forEach(({ data }) => {
      if (data.source === focusedId) connectedIds.add(data.target);
      if (data.target === focusedId) connectedIds.add(data.source);
    });
  }

  return (
    <group name="knowledge-graph-nodes">
      {nodes.map((node) => {
        const isFocused = node.data.id === focusedId;
        const isSelected = node.data.id === selectedId;
        const isStrong = highlightedIds.has(node.data.id);
        const isRelated = relatedIds.has(node.data.id);
        const isConnected = connectedIds.has(node.data.id);
        const opacity = hasResponseHighlight
          ? isStrong
            ? 1
            : isRelated
              ? 0.68
              : isFocused
                ? 0.9
                : 0.2
          : focusedId && !isConnected
            ? 0.22
            : isFocused || isSelected || isConnected
            ? 1
            : 0.92;
        const scale = isFocused || isStrong ? 1.32 : isSelected ? 1.2 : isConnected ? 1.08 : 1;

        return (
          <GraphNodeMesh
            key={node.data.id}
            node={node}
            opacity={opacity}
            reducedMotion={reducedMotion}
            related={isRelated}
            scale={scale}
            view={view}
            onHover={onHover}
            onSelect={onSelect}
            dragState={dragState}
          />
        );
      })}
    </group>
  );
}
