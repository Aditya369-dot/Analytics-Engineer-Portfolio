import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, LinearFilter, MathUtils, Vector3, type Sprite, type SpriteMaterial } from "three";

import type { GraphNodeId } from "@/data/graph-data";
import { labelSize, type GraphViewState } from "./graph-depth";
import type { GraphSceneNode } from "./graph-scene-config";
import { graphSceneLinks } from "./graph-scene-config";

type GraphLabels3DProps = {
  focusedId: GraphNodeId | null;
  nodes: readonly GraphSceneNode[];
  selectedId: GraphNodeId | null;
  view: GraphViewState;
};

type GraphLabelProps = {
  node: GraphSceneNode;
  prominent: boolean;
  dimmed: boolean;
  view: GraphViewState;
};

const up = new Vector3();

function GraphLabel({ node, prominent, dimmed, view }: GraphLabelProps) {
  const spriteRef = useRef<Sprite>(null);
  const materialRef = useRef<SpriteMaterial>(null);
  const alpha = useRef(0);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    canvas.width = 512;
    canvas.height = 96;

    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.font = `${prominent ? 700 : 600} ${prominent ? 25 : 21}px Arial`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = prominent ? "rgba(7, 9, 18, .92)" : "rgba(7, 9, 18, .8)";
      context.beginPath();
      context.roundRect(18, 19, 476, 58, 14);
      context.fill();
      // The border takes the cluster colour, so groups read at a glance.
      context.strokeStyle = prominent ? node.color : "rgba(135, 148, 185, .3)";
      context.globalAlpha = prominent ? 0.75 : 1;
      context.lineWidth = prominent ? 1.5 : 1;
      context.stroke();
      context.globalAlpha = 1;
      context.fillStyle = prominent ? "#ffffff" : "#dce5f7";
      context.shadowColor = prominent ? node.color : "#6b75a5";
      context.shadowBlur = prominent ? 10 : 3;
      context.fillText(node.data.label.toUpperCase(), 256, 49);
    }

    const result = new CanvasTexture(canvas);
    result.minFilter = LinearFilter;
    result.generateMipmaps = false;
    return result;
  }, [node.color, node.data.label, prominent]);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((state, delta) => {
    const sprite = spriteRef.current;
    const material = materialRef.current;
    if (!sprite || !material) return;
    const i = node.index;
    const depth = view.depth[i];
    // Fade in and out instead of popping when a label is added or dropped.
    const wanted = view.labelWanted[i] === 1 ? 1 : 0;
    alpha.current = MathUtils.damp(alpha.current, wanted, wanted ? 9 : 14, delta);
    // Front labels are brightest, back labels recede.
    const depthFade = 1 - 0.62 * depth;
    material.opacity = alpha.current * depthFade * (dimmed ? 0.3 : 1);
    sprite.visible = material.opacity > 0.015;
    if (!sprite.visible) return;
    up.set(0, 1, 0).applyQuaternion(state.camera.quaternion);
    const [labelWidth, labelHeight] = labelSize(prominent);
    sprite.scale.set(labelWidth * view.labelScale, labelHeight * view.labelScale, 1);
    sprite.position.set(view.world[i * 3], view.world[i * 3 + 1], view.world[i * 3 + 2]).addScaledVector(up, node.radius * (1 - depth * 0.3) + 0.2 * view.labelScale);
  });

  return (
    <sprite
      ref={spriteRef}
      raycast={() => undefined}
      renderOrder={10}
      visible={false}
    >
      <spriteMaterial ref={materialRef} map={texture} depthTest={false} depthWrite={false} opacity={0} transparent />
    </sprite>
  );
}

export function GraphLabels3D({ focusedId, nodes, selectedId, view }: GraphLabels3DProps) {
  const connectedIds = new Set<GraphNodeId>();
  if (focusedId) {
    connectedIds.add(focusedId);
    graphSceneLinks.forEach(({ data }) => {
      if (data.source === focusedId) connectedIds.add(data.target);
      if (data.target === focusedId) connectedIds.add(data.source);
    });
  }

  return (
    <group name="knowledge-graph-labels">
      {nodes.map((node) => {
        const prominent =
          node.data.id === focusedId ||
          node.data.id === selectedId ||
          node.data.level === "central" ||
          node.data.level === "primary";
        return <GraphLabel key={node.data.id} node={node} prominent={prominent} dimmed={focusedId !== null && !connectedIds.has(node.data.id)} view={view} />;
      })}
    </group>
  );
}
