// ─── Color palettes ───────────────────────────────────────────────────────────
export const palettes = {
  dark: {
    bg: "#050810",
    panel: "#0a0f1e",
    card: "#0d1426",
    border: "#1a2540",
    borderHi: "#2a3a60",
    accent: "#00d4ff",
    accent2: "#7c3aed",
    accent3: "#10b981",
    warn: "#f59e0b",
    danger: "#ef4444",
    nodeDefault: "#1e2d4a",
    nodeVisited: "#0f4c35",
    nodeCurrent: "#7c3aed",
    nodeInMST: "#0d4a2e",
    nodeStart: "#1a3a5c",
    edgeDefault: "#fafbff",
    edgeHighlight: "#00d4ff",
    edgeMST: "#10b981",
    edgeReject: "#ef4444",
    text: "#e2e8f0",
    textDim: "#64748b",
    textBright: "#f8fafc",
    nodeGradCurrent0: "#a855f7",
    nodeGradCurrent1: "#7c3aed",
    nodeGradVisited0: "#34d399",
    nodeGradVisited1: "#059669",
    nodeGradMst0: "#10b981",
    nodeGradMst1: "#065f46",
    nodeGradDefault0: "#2d4a7a",
    nodeGradDefault1: "#1e2d4a",
    logoGradient: "linear-gradient(135deg, #00d4ff22, #7c3aed44)",
    btnHoverBg: "rgba(0,212,255,0.05)",
    btnActiveBg: "rgba(0,212,255,0.1)",
    btnActiveShadow: "0 0 8px rgba(0,212,255,0.2)",
    glow: "drop-shadow(0 0 6px rgba(0,212,255,0.5))",
    shadow: "0 8px 24px rgba(0,0,0,0.45)",
    accentMuted: "rgba(0,212,255,0.1)",
    accent2Muted: "rgba(124,58,237,0.1)",
    accent3Muted: "rgba(16,185,129,0.1)",
    dangerMuted: "rgba(239,68,68,0.1)",
  },
  light: {
    bg: "#eef2f8",
    panel: "#ffffff",
    card: "#f7f9fc",
    border: "#d0d7e6",
    borderHi: "#b4c0d6",
    accent: "#0891b2",
    accent2: "#6d28d9",
    accent3: "#059669",
    warn: "#d97706",
    danger: "#dc2626",
    nodeDefault: "#9bb0d1",
    nodeVisited: "#6ee7b7",
    nodeCurrent: "#6d28d9",
    nodeInMST: "#34d399",
    nodeStart: "#93c5fd",
    edgeDefault: "#475569",
    edgeHighlight: "#0891b2",
    edgeMST: "#059669",
    edgeReject: "#dc2626",
    text: "#0f172a",
    textDim: "#64748b",
    textBright: "#020617",
    nodeGradCurrent0: "#c4b5fd",
    nodeGradCurrent1: "#6d28d9",
    nodeGradVisited0: "#6ee7b7",
    nodeGradVisited1: "#059669",
    nodeGradMst0: "#34d399",
    nodeGradMst1: "#047857",
    nodeGradDefault0: "#c7d4ea",
    nodeGradDefault1: "#8aa0c4",
    logoGradient: "linear-gradient(135deg, #0891b222, #6d28d944)",
    btnHoverBg: "rgba(8,145,178,0.08)",
    btnActiveBg: "rgba(8,145,178,0.14)",
    btnActiveShadow: "0 0 8px rgba(8,145,178,0.25)",
    glow: "drop-shadow(0 0 6px rgba(8,145,178,0.35))",
    shadow: "0 8px 24px rgba(15,23,42,0.12)",
    accentMuted: "rgba(8,145,178,0.12)",
    accent2Muted: "rgba(109,40,217,0.12)",
    accent3Muted: "rgba(5,150,105,0.12)",
    dangerMuted: "rgba(220,38,38,0.1)",
  },
};

/** Default dark palette (ThemeProvider supplies the active palette via useTheme). */
export const C = palettes.dark;

// ─── Algorithm metadata (name, complexity, description) shown in the UI ──────
export const algoInfo = {
  bfs: {
    name: "BFS",
    complexity: "O(V+E)",
    type: "Graph Traversal",
    desc: "Level-by-level traversal using a queue",
  },
  dfs: {
    name: "DFS",
    complexity: "O(V+E)",
    type: "Graph Traversal",
    desc: "Depth-first traversal using recursion/stack",
  },
  prim: {
    name: "Prim's",
    complexity: "O(E log V)",
    type: "Min Spanning Tree",
    desc: "Greedy MST growing from a start vertex",
  },
  kruskal: {
    name: "Kruskal's",
    complexity: "O(E log E)",
    type: "Min Spanning Tree",
    desc: "Edge-sorted MST using Union-Find",
  },
  bellmanFord: {
    name: "Bellman-Ford",
    complexity: "O(VE)",
    type: "Shortest Path",
    desc: "Handles negative weights, detects negative cycles",
  },
  dijkstra: {
    name: "Dijkstra's",
    complexity: "O((V+E) log V)",
    type: "Shortest Path",
    desc: "Greedy shortest-path using min-heap with locators",
  },
};

// ─── Data structures used per-algorithm, shown in the right panel ────────────
export const dataStructureInfo = {
  dijkstra: "• Min-Heap w/ Locators\n• Adjacency List\n• Distance Array",
  bfs: "• Queue (FIFO)\n• Adjacency List\n• Visited Set",
  dfs: "• Call Stack\n• Adjacency List\n• Visited Set",
  prim: "• Min-Heap w/ Locators\n• Adjacency List\n• Key Array",
  kruskal: "• Union-Find\n• Sorted Edge List\n• MST Edge Set",
  bellmanFord: "• Edge List\n• Distance Array\n• Predecessor Map",
};

export const stepDescriptions = (currentStep) => {
  if (!currentStep) return "";
  return (
    {
      init: "⚡ Initializing algorithm...",
      visit: `📍 Visiting node ${currentStep.current}`,
      relax: `🔍 Relaxing edge...`,
      update: `✅ Distance updated for ${currentStep.current}`,
      discover: `🔭 Discovered ${currentStep.highlight?.[0]?.to}`,
      backtrack: `↩ Backtracking from ${currentStep.current}`,
      add: `✅ Added to MST`,
      consider: `🤔 Considering edge...`,
      reject: `❌ Rejected (would form cycle)`,
      explore: `➡ Exploring edge...`,
      done: currentStep.negCycle
        ? "⚠️ Negative cycle detected!"
        : "🏁 Algorithm complete!",
    }[currentStep.type] || ""
  );
};
