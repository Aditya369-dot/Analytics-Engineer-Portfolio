import {
  graphEdges,
  graphNodes,
  type GraphEdge,
  type GraphNode,
  type GraphNodeId,
} from "@/data/graph-data";

export type GraphPosition3D = readonly [x: number, y: number, z: number];

export type GraphClusterId = "platforms" | "analytics" | "ai" | "delivery";

export type GraphCluster = {
  id: GraphClusterId;
  label: string;
  color: string;
  /** Unit direction of the cluster centre on the layout sphere. */
  direction: GraphPosition3D;
};

export type GraphSceneNode = {
  data: GraphNode;
  index: number;
  cluster: GraphClusterId | null;
  position: GraphPosition3D;
  radius: number;
  color: string;
};

export type GraphSceneLink = {
  data: GraphEdge;
  sourceIndex: number;
  targetIndex: number;
  source: GraphPosition3D;
  target: GraphPosition3D;
};

export const graphSceneConfig = {
  camera: {
    /** Distance from the graph centre. The scene widens this on narrow canvases. */
    distance: 8,
    fieldOfView: 44,
    parallax: 0.2,
  },
  /** Radius of the layout sphere; depth cues are normalised against it. */
  sphereRadius: 2.85,
  colors: {
    background: "#080a12",
    link: "#6d66b8",
    activeLink: "#43d9ff",
    node: "#38cfff",
    coreNode: "#a67cff",
    relatedNode: "#738cff",
  },
  /** Radians per second. About 36 seconds per revolution. */
  idleRotationSpeed: 0.17,
  /** Resting tilt so depth reads from the first frame. */
  restingPitch: 0.3,
  floatAmplitude: 0.04,
  pixelRatio: [1, 1.5] as [min: number, max: number],
  compactPixelRatio: [1, 1.25] as [min: number, max: number],
} as const;

const unit = (x: number, y: number, z: number): GraphPosition3D => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
};

/** Four cluster centres spread over a sphere (tetrahedron) so every cluster owns real 3D space. */
export const graphClusters: readonly GraphCluster[] = [
  { id: "platforms", label: "Data platforms", color: "#38cfff", direction: unit(1, 0.55, 0.9) },
  { id: "analytics", label: "Analytics", color: "#8f8bff", direction: unit(-1, 0.75, -0.55) },
  { id: "ai", label: "AI", color: "#e072ff", direction: unit(0.15, -1, 0.75) },
  { id: "delivery", label: "Build & delivery", color: "#3fe0b5", direction: unit(-0.35, -0.25, -1.3) },
];

const clusterByNode: Partial<Record<GraphNodeId, GraphClusterId>> = {
  "data-engineering": "platforms", "microsoft-fabric": "platforms", snowflake: "platforms", postgresql: "platforms",
  azure: "platforms", aws: "platforms", lakehouse: "platforms", "palantir-foundry": "platforms", ontology: "platforms",
  "etl-elt": "platforms", "data-pipelines": "platforms",
  "analytics-engineering": "analytics", "semantic-layer": "analytics", "power-bi": "analytics", sql: "analytics",
  dbt: "analytics", "data-quality": "analytics",
  "ai-engineering": "ai", rag: "ai", "ai-agents": "ai", "copilot-studio": "ai", "vector-databases": "ai",
  "prompt-engineering": "ai", "intent-routing": "ai", "llm-evaluation": "ai",
  python: "delivery", typescript: "delivery", fastapi: "delivery", projects: "delivery",
};

const clusterInfo = new Map(graphClusters.map((cluster) => [cluster.id, cluster]));

/** Deterministic pseudo random in [-1, 1) so the layout is identical on server, client and between loads. */
function seeded(index: number, salt: number) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return (value - Math.floor(value)) * 2 - 1;
}

/**
 * True 3D layout: hubs sit on their cluster direction, other nodes start around it and are
 * relaxed with repulsion, edge springs and a shell constraint, so nothing is coplanar.
 */
function computeLayout(): Record<GraphNodeId, GraphPosition3D> {
  type Body = { id: GraphNodeId; cluster: GraphCluster | null; fixed: boolean; p: [number, number, number]; shell: number };
  const bodies: Body[] = graphNodes.map((node, index) => {
    const cluster = clusterInfo.get(clusterByNode[node.id] ?? "platforms") ?? null;
    if (node.level === "central" || !cluster) return { id: node.id, cluster: null, fixed: true, p: [0, 0, 0], shell: 0 };
    const hub = node.level === "primary";
    const shell = hub ? 1.45 : node.level === "secondary" ? 2.2 : 2.55;
    const [dx, dy, dz] = cluster.direction;
    const spread = hub ? 0 : 0.9;
    const p: [number, number, number] = [
      dx * shell + seeded(index, 1) * spread,
      dy * shell + seeded(index, 2) * spread,
      dz * shell + seeded(index, 3) * spread,
    ];
    return { id: node.id, cluster, fixed: hub, p, shell };
  });
  const indexById = new Map(bodies.map((body, index) => [body.id, index]));
  const springs = graphEdges.flatMap((edge) => {
    const a = indexById.get(edge.source);
    const b = indexById.get(edge.target);
    return a === undefined || b === undefined ? [] : [[a, b] as const];
  });
  // Pin hubs exactly on their cluster direction.
  bodies.forEach((body) => {
    if (body.fixed && body.cluster) {
      body.p = [body.cluster.direction[0] * body.shell, body.cluster.direction[1] * body.shell, body.cluster.direction[2] * body.shell];
    }
  });

  for (let step = 0; step < 260; step += 1) {
    const cooling = 1 - step / 300;
    const force = bodies.map(() => [0, 0, 0] as [number, number, number]);
    for (let i = 0; i < bodies.length; i += 1) {
      for (let j = i + 1; j < bodies.length; j += 1) {
        const dx = bodies[i].p[0] - bodies[j].p[0];
        const dy = bodies[i].p[1] - bodies[j].p[1];
        const dz = bodies[i].p[2] - bodies[j].p[2];
        const distSq = Math.max(dx * dx + dy * dy + dz * dz, 0.04);
        const push = 0.34 / distSq;
        const dist = Math.sqrt(distSq);
        const fx = (dx / dist) * push, fy = (dy / dist) * push, fz = (dz / dist) * push;
        force[i][0] += fx; force[i][1] += fy; force[i][2] += fz;
        force[j][0] -= fx; force[j][1] -= fy; force[j][2] -= fz;
      }
    }
    springs.forEach(([a, b]) => {
      const dx = bodies[b].p[0] - bodies[a].p[0];
      const dy = bodies[b].p[1] - bodies[a].p[1];
      const dz = bodies[b].p[2] - bodies[a].p[2];
      const dist = Math.max(Math.hypot(dx, dy, dz), 0.001);
      const sameCluster = bodies[a].cluster === bodies[b].cluster;
      const pull = (dist - (sameCluster ? 1.1 : 2)) * (sameCluster ? 0.05 : 0.012) / dist;
      force[a][0] += dx * pull; force[a][1] += dy * pull; force[a][2] += dz * pull;
      force[b][0] -= dx * pull; force[b][1] -= dy * pull; force[b][2] -= dz * pull;
    });
    bodies.forEach((body, index) => {
      if (body.fixed || !body.cluster) return;
      const [cx, cy, cz] = body.cluster.direction;
      force[index][0] += (cx * body.shell - body.p[0]) * 0.035;
      force[index][1] += (cy * body.shell - body.p[1]) * 0.035;
      force[index][2] += (cz * body.shell - body.p[2]) * 0.035;
      body.p[0] += force[index][0] * cooling * 0.9;
      body.p[1] += force[index][1] * cooling * 0.9;
      body.p[2] += force[index][2] * cooling * 0.9;
      const radius = Math.hypot(...body.p) || 1;
      const clamped = Math.min(Math.max(radius, 1.9), 2.8);
      body.p = [body.p[0] / radius * clamped, body.p[1] / radius * clamped, body.p[2] / radius * clamped];
    });
  }

  const round = (value: number) => Math.round(value * 1000) / 1000;
  return Object.fromEntries(bodies.map((body) => [body.id, [round(body.p[0]), round(body.p[1]), round(body.p[2])] as GraphPosition3D])) as Record<GraphNodeId, GraphPosition3D>;
}

const layoutPositions = computeLayout();

export const graphSceneNodes: readonly GraphSceneNode[] = graphNodes.map((node, index) => {
  const cluster = clusterByNode[node.id] ?? null;
  return {
    data: node,
    index,
    cluster,
    position: layoutPositions[node.id],
    radius: node.level === "central" ? 0.2 : node.level === "primary" ? 0.15 : 0.052 + node.importance * 0.05,
    color: node.level === "central" ? graphSceneConfig.colors.coreNode : clusterInfo.get(cluster ?? "platforms")?.color ?? graphSceneConfig.colors.node,
  };
});

const nodeIndexById = new Map(graphSceneNodes.map((node) => [node.data.id, node.index]));

export const graphSceneLinks: readonly GraphSceneLink[] = graphEdges.map((edge) => ({
  data: edge,
  sourceIndex: nodeIndexById.get(edge.source) ?? 0,
  targetIndex: nodeIndexById.get(edge.target) ?? 0,
  source: layoutPositions[edge.source],
  target: layoutPositions[edge.target],
}));
