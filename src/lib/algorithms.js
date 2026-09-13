import { MinHeap } from "./MinHeap";
import { UnionFind } from "./UnionFind";
import {
  createOps,
  sumOps,
  estimateStepBytes,
  theoreticalFor,
  scalingFor,
} from "./telemetry";

// ─── Algorithm Implementations ────────────────────────────────────────────────
// Each function returns an array of "steps" — one snapshot per meaningful
// event — which the UI plays back to animate the algorithm.
const sealRun = (algo, nodes, edges, steps, ops) => {
  const V = nodes.length;
  const E = edges.length;
  const totalOperations = sumOps(ops);
  const theoretical = theoreticalFor(algo, V, E);
  const scaling = scalingFor(totalOperations, theoretical);
  for (const step of steps) {
    step.totalOperations = totalOperations;
    step.theoretical = theoretical;
    step.scaling = scaling;
    step.graphOrder = V;
    step.graphSize = E;
  }
  return steps;
};

const emit = (steps, ops, extras, heap, uf) => {
  const step = {
    ...extras,
    ops: { ...ops },
    opsAtStep: sumOps(ops),
    heap: heap ? heap.snapshot() : extras.heap,
    uf: uf ? uf.snapshot() : extras.uf,
  };
  if (uf) {
    step.ops.ufFinds = uf.opFind;
    step.ops.ufUnions = uf.opUnion;
    step.opsAtStep = sumOps(step.ops);
  }
  step.memoryBytes = estimateStepBytes(step);
  steps.push(step);
};

export const Algorithms = {
  dijkstra(nodes, edges, startId) {
    const steps = [];
    const ops = createOps();
    const dist = Object.fromEntries(nodes.map((n) => [n.id, Infinity]));
    const prev = Object.fromEntries(nodes.map((n) => [n.id, null]));
    dist[startId] = 0;
    const heap = new MinHeap();
    nodes.forEach((n) => {
      heap.insert(n.id, n.id === startId ? 0 : Infinity);
      ops.heapInserts++;
    });
    const visited = new Set();
    const adj = {};
    nodes.forEach((n) => (adj[n.id] = []));
    edges.forEach((e) => {
      adj[e.from]?.push({ to: e.to, w: e.weight });
      if (!e.directed) adj[e.to]?.push({ to: e.from, w: e.weight });
    });
    emit(steps, ops, {
      type: "init",
      dist: { ...dist },
      visited: new Set(),
      current: startId,
      highlight: [],
    }, heap);
    while (!heap.isEmpty()) {
      const { id: u } = heap.extractMin();
      ops.heapExtracts++;
      if (visited.has(u)) continue;
      visited.add(u);
      ops.visits++;
      emit(steps, ops, {
        type: "visit",
        dist: { ...dist },
        visited: new Set(visited),
        current: u,
        highlight: [],
        heapOp: "extractMin",
      }, heap);
      for (const { to: v, w } of adj[u] || []) {
        const nd = dist[u] + w;
        ops.relaxations++;
        ops.edgeScans++;
        emit(steps, ops, {
          type: "relax",
          dist: { ...dist },
          visited: new Set(visited),
          current: u,
          highlight: [{ from: u, to: v }],
        }, heap);
        if (nd < dist[v]) {
          dist[v] = nd;
          prev[v] = u;
          if (heap.has(v)) {
            heap.decreaseKey(v, nd);
            ops.heapDecreaseKeys++;
          }
          emit(steps, ops, {
            type: "update",
            dist: { ...dist },
            visited: new Set(visited),
            current: v,
            highlight: [{ from: u, to: v }],
            heapOp: "decreaseKey",
          }, heap);
        }
      }
    }
    emit(steps, ops, {
      type: "done",
      dist: { ...dist },
      prev,
      visited: new Set(visited),
      current: null,
      highlight: [],
    }, heap);
    return sealRun("dijkstra", nodes, edges, steps, ops);
  },

  bfs(nodes, edges, startId) {
    const steps = [];
    const ops = createOps();
    const adj = {};
    nodes.forEach((n) => (adj[n.id] = []));
    edges.forEach((e) => {
      adj[e.from]?.push(e.to);
      if (!e.directed) adj[e.to]?.push(e.from);
    });
    const visited = new Set([startId]);
    const queue = [startId];
    ops.queuePushes++;
    const dist = Object.fromEntries(
      nodes.map((n) => [n.id, n.id === startId ? 0 : Infinity]),
    );
    emit(steps, ops, {
      type: "init",
      visited: new Set(visited),
      queue: [...queue],
      current: startId,
      highlight: [],
    });
    while (queue.length) {
      const u = queue.shift();
      ops.queuePops++;
      ops.visits++;
      emit(steps, ops, {
        type: "visit",
        visited: new Set(visited),
        queue: [...queue],
        current: u,
        highlight: [],
      });
      for (const v of adj[u] || []) {
        ops.edgeScans++;
        if (!visited.has(v)) {
          visited.add(v);
          queue.push(v);
          ops.queuePushes++;
          dist[v] = dist[u] + 1;
          emit(steps, ops, {
            type: "discover",
            visited: new Set(visited),
            queue: [...queue],
            current: u,
            highlight: [{ from: u, to: v }],
          });
        }
      }
    }
    emit(steps, ops, {
      type: "done",
      visited: new Set(visited),
      queue: [],
      current: null,
      highlight: [],
      dist,
    });
    return sealRun("bfs", nodes, edges, steps, ops);
  },

  dfs(nodes, edges, startId) {
    const steps = [];
    const ops = createOps();
    const adj = {};
    nodes.forEach((n) => (adj[n.id] = []));
    edges.forEach((e) => {
      adj[e.from]?.push(e.to);
      if (!e.directed) adj[e.to]?.push(e.from);
    });
    const visited = new Set();
    const stack = [];
    const recurse = (u) => {
      visited.add(u);
      stack.push(u);
      ops.stackPushes++;
      ops.visits++;
      emit(steps, ops, {
        type: "visit",
        visited: new Set(visited),
        stack: [...stack],
        current: u,
        highlight: [],
      });
      for (const v of adj[u] || []) {
        ops.edgeScans++;
        if (!visited.has(v)) {
          emit(steps, ops, {
            type: "explore",
            visited: new Set(visited),
            stack: [...stack],
            current: u,
            highlight: [{ from: u, to: v }],
          });
          recurse(v);
        }
      }
      stack.pop();
      ops.stackPops++;
      emit(steps, ops, {
        type: "backtrack",
        visited: new Set(visited),
        stack: [...stack],
        current: u,
        highlight: [],
      });
    };
    recurse(startId);
    emit(steps, ops, {
      type: "done",
      visited: new Set(visited),
      stack: [],
      current: null,
      highlight: [],
    });
    return sealRun("dfs", nodes, edges, steps, ops);
  },

  prim(nodes, edges, startId) {
    const steps = [];
    const ops = createOps();
    const adj = {};
    nodes.forEach((n) => (adj[n.id] = []));
    edges.forEach((e) => {
      adj[e.from]?.push({ to: e.to, w: e.weight, eid: e.id });
      adj[e.to]?.push({ to: e.from, w: e.weight, eid: e.id });
    });
    const inMST = new Set([startId]);
    const mstEdges = new Set();
    const key = Object.fromEntries(nodes.map((n) => [n.id, Infinity]));
    const edgeTo = Object.fromEntries(nodes.map((n) => [n.id, null]));
    key[startId] = 0;
    const heap = new MinHeap();
    nodes.forEach((n) => {
      heap.insert(n.id, n.id === startId ? 0 : Infinity);
      ops.heapInserts++;
    });
    emit(steps, ops, {
      type: "init",
      inMST: new Set(inMST),
      mstEdges: new Set(),
      current: startId,
      highlight: [],
    }, heap);
    while (!heap.isEmpty()) {
      const { id: u } = heap.extractMin();
      ops.heapExtracts++;
      if (inMST.has(u) && u !== startId) continue;
      inMST.add(u);
      ops.visits++;
      if (edgeTo[u]) mstEdges.add(edgeTo[u]);
      emit(steps, ops, {
        type: "add",
        inMST: new Set(inMST),
        mstEdges: new Set(mstEdges),
        current: u,
        highlight: edgeTo[u] ? [{ eid: edgeTo[u] }] : [],
        heapOp: "extractMin",
      }, heap);
      for (const { to: v, w, eid } of adj[u] || []) {
        ops.edgeScans++;
        if (!inMST.has(v) && w < key[v]) {
          key[v] = w;
          edgeTo[v] = eid;
          ops.relaxations++;
          if (heap.has(v)) {
            heap.decreaseKey(v, w);
            ops.heapDecreaseKeys++;
          }
          emit(steps, ops, {
            type: "relax",
            inMST: new Set(inMST),
            mstEdges: new Set(mstEdges),
            current: u,
            highlight: [{ from: u, to: v }],
            heapOp: "decreaseKey",
          }, heap);
        }
      }
    }
    emit(steps, ops, {
      type: "done",
      inMST: new Set(inMST),
      mstEdges: new Set(mstEdges),
      current: null,
      highlight: [],
    }, heap);
    return sealRun("prim", nodes, edges, steps, ops);
  },

  kruskal(nodes, edges) {
    const steps = [];
    const ops = createOps();
    const sorted = [...edges].sort((a, b) => a.weight - b.weight);
    const uf = new UnionFind(nodes.map((n) => n.id));
    const mstEdges = new Set();
    emit(steps, ops, {
      type: "init",
      mstEdges: new Set(),
      current: null,
      highlight: [],
    }, null, uf);
    for (const e of sorted) {
      ops.edgeScans++;
      emit(steps, ops, {
        type: "consider",
        mstEdges: new Set(mstEdges),
        current: null,
        highlight: [{ from: e.from, to: e.to }],
        edge: e,
      }, null, uf);
      if (uf.union(e.from, e.to)) {
        mstEdges.add(e.id);
        emit(steps, ops, {
          type: "add",
          mstEdges: new Set(mstEdges),
          current: null,
          highlight: [{ eid: e.id }],
          ufOp: "union",
        }, null, uf);
      } else {
        emit(steps, ops, {
          type: "reject",
          mstEdges: new Set(mstEdges),
          current: null,
          highlight: [],
          edge: e,
          ufOp: "reject",
        }, null, uf);
      }
    }
    ops.ufFinds = uf.opFind;
    ops.ufUnions = uf.opUnion;
    emit(steps, ops, {
      type: "done",
      mstEdges: new Set(mstEdges),
      current: null,
      highlight: [],
    }, null, uf);
    return sealRun("kruskal", nodes, edges, steps, ops);
  },

  bellmanFord(nodes, edges, startId) {
    const steps = [];
    const ops = createOps();
    const dist = Object.fromEntries(nodes.map((n) => [n.id, Infinity]));
    const prev = Object.fromEntries(nodes.map((n) => [n.id, null]));
    dist[startId] = 0;
    emit(steps, ops, {
      type: "init",
      dist: { ...dist },
      current: startId,
      highlight: [],
      negCycle: false,
    });
    for (let i = 0; i < nodes.length - 1; i++) {
      let updated = false;
      for (const e of edges) {
        ops.relaxations++;
        ops.edgeScans++;
        emit(steps, ops, {
          type: "relax",
          dist: { ...dist },
          current: e.from,
          highlight: [{ from: e.from, to: e.to }],
          iter: i,
        });
        if (dist[e.from] !== Infinity && dist[e.from] + e.weight < dist[e.to]) {
          dist[e.to] = dist[e.from] + e.weight;
          prev[e.to] = e.from;
          updated = true;
          emit(steps, ops, {
            type: "update",
            dist: { ...dist },
            current: e.to,
            highlight: [{ from: e.from, to: e.to }],
            iter: i,
          });
        }
        if (
          !e.directed &&
          dist[e.to] !== Infinity &&
          dist[e.to] + e.weight < dist[e.from]
        ) {
          dist[e.from] = dist[e.to] + e.weight;
          prev[e.from] = e.to;
          updated = true;
          ops.relaxations++;
          emit(steps, ops, {
            type: "update",
            dist: { ...dist },
            current: e.from,
            highlight: [{ from: e.to, to: e.from }],
            iter: i,
          });
        }
      }
      if (!updated) break;
    }
    let negCycle = false;
    for (const e of edges) {
      ops.edgeScans++;
      if (dist[e.from] !== Infinity && dist[e.from] + e.weight < dist[e.to]) {
        negCycle = true;
        break;
      }
    }
    emit(steps, ops, {
      type: "done",
      dist: { ...dist },
      prev,
      current: null,
      highlight: [],
      negCycle,
    });
    return sealRun("bellmanFord", nodes, edges, steps, ops);
  },
};
