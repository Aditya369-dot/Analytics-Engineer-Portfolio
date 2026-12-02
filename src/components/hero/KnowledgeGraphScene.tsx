"use client";

import { useState, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, type Group } from "three";
import { Bloom, EffectComposer } from "@react-three/postprocessing";

import type { GraphNodeId } from "@/data/graph-data";
import { GraphViewState, updateGraphView } from "./graph-depth";
import { GraphLinks3D } from "./GraphLinks3D";
import { GraphLabels3D } from "./GraphLabels3D";
import { GraphNodes3D } from "./GraphNodes3D";
import { DigitalTwinEntity } from "./DigitalTwinEntity";
import { NeuralField3D } from "./NeuralField3D";
import {
  graphSceneConfig,
  graphSceneLinks,
  graphSceneNodes,
} from "./graph-scene-config";
import type { GraphDragController } from "./graph-drag-state";

type KnowledgeGraphSceneProps = {
  compact: boolean;
  focusedId: GraphNodeId | null;
  highlightedIds: ReadonlySet<GraphNodeId>;
  reducedMotion: boolean;
  relatedIds: ReadonlySet<GraphNodeId>;
  selectedId: GraphNodeId | null;
  highQuality: boolean;
  postProcessing: boolean;
  dragState: RefObject<GraphDragController>;
  maxLabels: number;
  /** Called once if the scene sustains a frame rate well under target, so the parent can drop effects. */
  onSlowFrames: () => void;
  onHover: (id: GraphNodeId | null) => void;
  onSelect: (id: GraphNodeId) => void;
};

export function KnowledgeGraphScene({
  compact,
  focusedId,
  highlightedIds,
  reducedMotion,
  relatedIds,
  selectedId,
  highQuality,
  postProcessing,
  dragState,
  maxLabels,
  onSlowFrames,
  onHover,
  onSelect,
}: KnowledgeGraphSceneProps) {
  const graphRef = useRef<Group>(null);
  const [view] = useState(() => new GraphViewState());
  const frameBudget = useRef({ frames: 0, total: 0, reported: false });

  useFrame(({ camera, clock, pointer }, delta) => {
    const graph = graphRef.current;
    if (!graph || !(camera instanceof PerspectiveCamera)) return;

    const drag = dragState.current;
    const motionScale = reducedMotion || drag.active ? 0 : 1;
    const selectedNode = selectedId ? graphSceneNodes.find((node) => node.data.id === selectedId) : null;
    const focusX = selectedNode ? view.world[selectedNode.index * 3] * 0.12 : 0;
    const focusY = selectedNode ? view.world[selectedNode.index * 3 + 1] * 0.1 : 0;
    const targetCameraX = focusX + pointer.x * graphSceneConfig.camera.parallax * motionScale;
    const targetCameraY = focusY + pointer.y * graphSceneConfig.camera.parallax * motionScale;
    // Keep the whole sphere inside narrow canvases (phones) instead of cropping it.
    const halfFov = Math.tan(MathUtils.degToRad(camera.fov) / 2);
    const fitDistance = (graphSceneConfig.sphereRadius + 0.45) / (halfFov * Math.min(1, camera.aspect));
    const targetDistance = Math.max(graphSceneConfig.camera.distance, fitDistance);
    camera.position.x = MathUtils.damp(camera.position.x, targetCameraX, 3.5, delta);
    camera.position.y = MathUtils.damp(camera.position.y, targetCameraY, 3.5, delta);
    camera.position.z = MathUtils.damp(camera.position.z, targetDistance, 4, delta);
    camera.lookAt(focusX, focusY, 0);

    // Slow down while a node is hovered or selected so it is easy to read and click.
    const idleSpeed = graphSceneConfig.idleRotationSpeed * (focusedId ? 0.2 : 1);
    drag.advance(delta, reducedMotion, idleSpeed);
    graph.rotation.x = MathUtils.damp(graph.rotation.x, drag.pitch, reducedMotion ? 20 : 11, delta);
    graph.rotation.y = MathUtils.damp(graph.rotation.y, drag.yaw, reducedMotion ? 20 : 11, delta);

    if (!reducedMotion && !drag.active) {
      graph.position.y =
        Math.sin(clock.elapsedTime * 0.55) * graphSceneConfig.floatAmplitude;
    }

    camera.updateMatrixWorld();
    graph.updateMatrixWorld();
    updateGraphView(view, { camera, matrixWorld: graph.matrixWorld, focusedId, selectedId, maxLabels, labelScale: compact ? 1.6 : 1 });

    const budget = frameBudget.current;
    if (!budget.reported && delta < 0.5) {
      budget.frames += 1;
      budget.total += delta;
      if (budget.frames >= 150) {
        if (budget.total / budget.frames > 0.034) {
          budget.reported = true;
          onSlowFrames();
        } else {
          budget.frames = 0;
          budget.total = 0;
        }
      }
    }
  });

  return (
    <group name="knowledge-graph-scene">
      <group ref={graphRef} name="rotatable-knowledge-world">
      <NeuralField3D compact={compact} reducedMotion={reducedMotion} />
      <GraphLinks3D
        activeColor={graphSceneConfig.colors.activeLink}
        color={graphSceneConfig.colors.link}
        focusedId={focusedId}
        highlightedIds={highlightedIds}
        links={graphSceneLinks}
        reducedMotion={reducedMotion}
        relatedIds={relatedIds}
        view={view}
      />
      <GraphNodes3D
        focusedId={focusedId}
        highlightedIds={highlightedIds}
        nodes={graphSceneNodes}
        reducedMotion={reducedMotion}
        relatedIds={relatedIds}
        selectedId={selectedId}
        dragState={dragState}
        view={view}
        onHover={onHover}
        onSelect={onSelect}
      />
      <DigitalTwinEntity mode="portrait" scale={1.38} radius={0.2} reducedMotion={reducedMotion} />
      </group>
      <GraphLabels3D
        focusedId={focusedId}
        nodes={graphSceneNodes}
        selectedId={selectedId}
        view={view}
      />
      {postProcessing && <EffectComposer multisampling={highQuality ? 2 : 0} enableNormalPass={false}>
        <Bloom
          intensity={highQuality ? 0.72 : 0.48}
          luminanceThreshold={1}
          luminanceSmoothing={0.18}
          mipmapBlur={highQuality}
          radius={0.62}
        />
      </EffectComposer>}
    </group>
  );
}
