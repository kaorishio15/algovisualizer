// ─── Algorithm run telemetry helpers ──────────────────────────────────────────

export const createOps = () => ({
  relaxations: 0,
  visits: 0,
  queuePushes: 0,
  queuePops: 0,
  stackPushes: 0,
  stackPops: 0,
  heapInserts: 0,
  heapExtracts: 0,
  heapDecreaseKeys: 0,
  ufFinds: 0,
  ufUnions: 0,
  edgeScans: 0,
});

export const sumOps = (ops) =>
  Object.values(ops).reduce((a, b) => a + (typeof b === "number" ? b : 0), 0);

export const theoreticalFor = (algo, V, E) => {
  const v = Math.max(V, 1);
  const e = Math.max(E, 0);
  const logV = Math.log2(Math.max(v, 2));
  const logE = Math.log2(Math.max(e, 2));
  switch (algo) {
    case "dijkstra":
    case "prim":
      return { bound: "O((V+E) log V)", estimate: (v + e) * logV };
    case "bfs":
    case "dfs":
      return { bound: "O(V+E)", estimate: v + e };
    case "kruskal":
      return { bound: "O(E log E)", estimate: e * logE + e };
    case "bellmanFord":
      return { bound: "O(VE)", estimate: v * e };
    default:
      return { bound: "O(?)", estimate: v + e };
  }
};

export const scalingFor = (totalOperations, theoretical) => {
  const estimate = theoretical.estimate || 1;
  return {
    bound: theoretical.bound,
    theoreticalEstimate: +estimate.toFixed(2),
    actualOperations: totalOperations,
    ratio: +(totalOperations / estimate).toFixed(4),
  };
};

export const estimateStepBytes = (step) => {
  let bytes = 96;
  if (step.dist) bytes += Object.keys(step.dist).length * 24;
  if (step.visited) bytes += step.visited.size * 16;
  if (step.queue) bytes += step.queue.length * 16;
  if (step.stack) bytes += step.stack.length * 16;
  if (step.heap) bytes += step.heap.length * 40;
  if (step.uf?.parent) bytes += Object.keys(step.uf.parent).length * 48;
  if (step.mstEdges) bytes += step.mstEdges.size * 16;
  if (step.inMST) bytes += step.inMST.size * 16;
  if (step.highlight) bytes += step.highlight.length * 32;
  if (step.ops) bytes += Object.keys(step.ops).length * 16;
  return bytes;
};

export const stampRunMetrics = (steps, { algo, V, E, executionTimeMs, ops }) => {
  const totalOperations = sumOps(ops);
  const theoretical = theoreticalFor(algo, V, E);
  const scaling = scalingFor(totalOperations, theoretical);
  for (const step of steps) {
    step.executionTimeMs = executionTimeMs;
    step.totalOperations = totalOperations;
    step.theoretical = theoretical;
    step.scaling = scaling;
    step.graphOrder = V;
    step.graphSize = E;
  }
  return { totalOperations, theoretical, scaling, executionTimeMs };
};
