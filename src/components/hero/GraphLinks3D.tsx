import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, Color, MathUtils, Vector3, type LineSegments, type Mesh } from "three";

import type { GraphNodeId } from "@/data/graph-data";
import type { GraphViewState } from "./graph-depth";
import { graphSceneNodes, type GraphSceneLink } from "./graph-scene-config";

type GraphLinks3DProps = {
  activeColor: string;
  color: string;
  focusedId: GraphNodeId | null;
  highlightedIds: ReadonlySet<GraphNodeId>;
  links: readonly GraphSceneLink[];
  reducedMotion: boolean;
  relatedIds: ReadonlySet<GraphNodeId>;
  view: GraphViewState;
};

/** Links at the back of the sphere fade to this fraction of their brightness. */
const backBrightness = 0.12;

/**
 * All links are one line batch with per-vertex colours, so depth fading costs one buffer update per
 * frame instead of one material per link. Additive blending on the dark background reads as glow.
 */
export function GraphLinks3D({
  activeColor,
  color,
  focusedId,
  highlightedIds,
  links,
  reducedMotion,
  relatedIds,
  view,
}: GraphLinks3DProps) {
  const lineRef = useRef<LineSegments>(null);
  const pulseRefs = useRef<(Mesh | null)[]>([]);
  const hasResponseHighlight = highlightedIds.size > 0 || relatedIds.size > 0;

  const positions = useMemo(() => {
    const values = new Float32Array(links.length * 6);
    links.forEach((link, index) => values.set([...link.source, ...link.target], index * 6));
    return values;
  }, [links]);
  const colorValues = useMemo(() => new Float32Array(links.length * 6), [links]);
  const palette = useMemo(
    () => links.map((link) => {
      // Idle links blend the two endpoint cluster colours, pulled toward the base link colour.
      const a = new Color(graphSceneNodes[link.sourceIndex].color);
      const b = new Color(graphSceneNodes[link.targetIndex].color);
      return a.lerp(b, 0.5).lerp(new Color(color), 0.55);
    }),
    [color, links],
  );
  const active = useMemo(() => new Color(activeColor), [activeColor]);

  const targets = useMemo(() => links.map(({ data }) => {
    const isFocused = data.source === focusedId || data.target === focusedId;
    const isStrong =
      (highlightedIds.has(data.source) && (highlightedIds.has(data.target) || relatedIds.has(data.target))) ||
      (highlightedIds.has(data.target) && (highlightedIds.has(data.source) || relatedIds.has(data.source)));
    const isRelated = relatedIds.has(data.source) || relatedIds.has(data.target);
    const isActive = hasResponseHighlight ? isStrong : isFocused;
    const brightness = hasResponseHighlight
      ? isStrong ? 1 : isRelated ? 0.34 : 0.07
      : isFocused ? 1 : focusedId ? 0.07 : 0.4;
    return { isActive, brightness };
  }), [focusedId, hasResponseHighlight, highlightedIds, links, relatedIds]);
  const activeLinks = useMemo(() => links.filter((_, index) => targets[index].isActive), [links, targets]);
  const current = useRef<Float32Array | null>(null);

  const pulseStart = useMemo(() => new Vector3(), []);
  const pulseEnd = useMemo(() => new Vector3(), []);

  useFrame(({ clock }, delta) => {
    const line = lineRef.current;
    if (!line) return;
    if (!current.current || current.current.length !== links.length) current.current = new Float32Array(links.length).fill(0.4);
    const smoothing = reducedMotion ? 1000 : 7;
    const attribute = line.geometry.getAttribute("color") as BufferAttribute | undefined;
    if (!attribute) return;
    const array = attribute.array as Float32Array;
    links.forEach((link, index) => {
      const target = targets[index];
      current.current![index] = MathUtils.damp(current.current![index], target.brightness, smoothing, delta);
      const base = target.isActive ? active : palette[index];
      const gain = current.current![index] * (target.isActive ? 1 : 0.62);
      // Depth is applied per vertex so a link visibly recedes along its length.
      for (let end = 0; end < 2; end += 1) {
        const nodeDepth = view.depth[end === 0 ? link.sourceIndex : link.targetIndex];
        const vertexGain = gain * (1 - (1 - backBrightness) * nodeDepth);
        const offset = index * 6 + end * 3;
        array[offset] = base.r * vertexGain;
        array[offset + 1] = base.g * vertexGain;
        array[offset + 2] = base.b * vertexGain;
      }
    });
    attribute.needsUpdate = true;

    activeLinks.forEach((link, index) => {
      const pulse = pulseRefs.current[index];
      if (!pulse) return;
      const progress = reducedMotion ? 0.5 : (clock.elapsedTime * 0.18 + link.source[0] * 0.13) % 1;
      pulseStart.set(...link.source);
      pulseEnd.set(...link.target);
      pulse.position.copy(pulseStart).lerp(pulseEnd, progress);
    });
  });

  return (
    <group name="knowledge-graph-links">
      <lineSegments ref={lineRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colorValues, 3]} />
        </bufferGeometry>
        <lineBasicMaterial vertexColors transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </lineSegments>
      {activeLinks.map((link, index) => (
        <mesh key={`${link.data.source}-${link.data.target}`} ref={(mesh) => { pulseRefs.current[index] = mesh; }}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshBasicMaterial color={new Color(activeColor).multiplyScalar(3)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
