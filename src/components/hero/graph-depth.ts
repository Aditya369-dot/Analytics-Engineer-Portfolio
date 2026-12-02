import { MathUtils, Vector3, type Matrix4, type PerspectiveCamera } from "three";

import type { GraphNodeId } from "@/data/graph-data";
import { graphSceneConfig, graphSceneLinks, graphSceneNodes, type GraphSceneNode } from "./graph-scene-config";

/**
 * Per-frame view state for every node, shared by nodes, links and labels so depth cues stay consistent.
 * Written once per frame by the scene, read by the other layers (no React state, no re-renders).
 */
export const labelSize = (prominent: boolean) => (prominent ? ([1.65, 0.31] as const) : ([1.35, 0.25] as const));

export class GraphViewState {
  /** 0 = nearest point of the layout sphere, 1 = farthest. */
  readonly depth = new Float32Array(graphSceneNodes.length);
  readonly world = new Float32Array(graphSceneNodes.length * 3);
  /** Whether a label should currently be shown (after priority and overlap resolution). */
  readonly labelWanted = new Uint8Array(graphSceneNodes.length);
  /** Edge adjacency, used for hover highlighting priority. */
  labelScale = 1;
  readonly neighbors: Set<number>[] = graphSceneNodes.map(() => new Set<number>());

  constructor() {
    graphSceneLinks.forEach((link) => {
      this.neighbors[link.sourceIndex].add(link.targetIndex);
      this.neighbors[link.targetIndex].add(link.sourceIndex);
    });
  }
}

type Rect = { x0: number; x1: number; y0: number; y1: number };

const scratch = new Vector3();
const up = new Vector3();
const labelWorld = new Vector3();

/** Horizontal/vertical limits (NDC) inside which labels may appear, keeping them off the hero copy and chat panel. */
const safeBounds = { x: 0.8, yTop: 0.9, yBottom: -0.9 };

type ViewInput = {
  camera: PerspectiveCamera;
  matrixWorld: Matrix4;
  focusedId: GraphNodeId | null;
  selectedId: GraphNodeId | null;
  maxLabels: number;
  /** Multiplies label world size; phones need larger labels to stay legible. */
  labelScale: number;
};

export function updateGraphView(state: GraphViewState, { camera, matrixWorld, focusedId, selectedId, maxLabels, labelScale }: ViewInput) {
  state.labelScale = labelScale;
  const sphere = graphSceneConfig.sphereRadius;
  const cameraDistance = camera.position.length();
  const fov = camera.fov;
  const aspect = camera.aspect;
  const halfHeightAt = Math.tan(MathUtils.degToRad(fov) / 2);
  up.set(0, 1, 0).applyQuaternion(camera.quaternion);

  const focusIndex = graphSceneNodes.findIndex((node) => node.data.id === focusedId);
  const selectedIndex = graphSceneNodes.findIndex((node) => node.data.id === selectedId);
  const focusNeighbors = focusIndex >= 0 ? state.neighbors[focusIndex] : null;

  type Candidate = { node: GraphSceneNode; score: number; rect: Rect };
  const candidates: Candidate[] = [];

  graphSceneNodes.forEach((node) => {
    const i = node.index;
    scratch.set(node.position[0], node.position[1], node.position[2]).applyMatrix4(matrixWorld);
    state.world[i * 3] = scratch.x;
    state.world[i * 3 + 1] = scratch.y;
    state.world[i * 3 + 2] = scratch.z;
    const distance = scratch.distanceTo(camera.position);
    const depth = MathUtils.clamp((distance - (cameraDistance - sphere)) / (sphere * 2), 0, 1);
    state.depth[i] = depth;

    const pinned = i === focusIndex || i === selectedIndex;
    const connected = focusNeighbors?.has(i) ?? false;
    const hub = node.data.level === "central" || node.data.level === "primary";
    // Labels at the back of the sphere are dropped; hubs and focused nodes may sit a little deeper.
    const depthLimit = pinned ? 1 : hub || connected ? 0.82 : 0.58;
    if (depth > depthLimit) return;

    const prominent = pinned || hub;
    const width = (prominent ? 1.65 : 1.35) * labelScale;
    const height = (prominent ? 0.31 : 0.25) * labelScale;
    labelWorld.copy(scratch).addScaledVector(up, node.radius * (1 - depth * 0.3) + 0.2 * labelScale);
    const half = distance * halfHeightAt;
    labelWorld.project(camera);
    const w = width / (2 * half * aspect);
    const h = height / (2 * half);
    const rect: Rect = { x0: labelWorld.x - w, x1: labelWorld.x + w, y0: labelWorld.y - h, y1: labelWorld.y + h };
    const inBounds = rect.x0 > -safeBounds.x && rect.x1 < safeBounds.x && rect.y1 < safeBounds.yTop && rect.y0 > safeBounds.yBottom;
    if (!inBounds && !pinned) return;
    const score = (pinned ? 1000 : 0) + (connected ? 200 : 0) + (hub ? 100 : 0) + (1 - depth) * 20 + node.data.importance;
    candidates.push({ node, score, rect });
  });

  state.labelWanted.fill(0);
  candidates.sort((a, b) => b.score - a.score);
  const placed: Rect[] = [];
  let shown = 0;
  for (const { node, rect, score } of candidates) {
    const mustShow = score >= 1000;
    if (!mustShow && shown >= maxLabels) continue;
    const pad = 0.012;
    const collides = placed.some((other) => rect.x0 < other.x1 + pad && rect.x1 > other.x0 - pad && rect.y0 < other.y1 + pad && rect.y1 > other.y0 - pad);
    if (collides && !mustShow) continue;
    placed.push(rect);
    state.labelWanted[node.index] = 1;
    shown += 1;
  }
}
