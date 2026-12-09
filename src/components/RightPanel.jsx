import { dataStructureInfo } from '../constants/theme';
import { useTheme } from '../constants/ThemeContext';

const fmtKey = (k) => (k === Infinity ? '∞' : k);

export default function RightPanel({ algo, graph, currentStep }) {
  const { C } = useTheme();
  const nodeLabel = (nid) => graph.nodes.find((n) => n.id === nid)?.label ?? nid;
  const heap = currentStep?.heap;
  const uf = currentStep?.uf;
  const showHeap = (algo === 'dijkstra' || algo === 'prim') && heap;
  const showUf = algo === 'kruskal' && uf;

  return (
    <div style={{ width: 240, background: C.panel, borderLeft: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', overflow: 'auto', padding: 12, gap: 10, flexShrink: 0 }}>
      <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5 }}>ALGORITHM STATE</div>

      {currentStep && (
        <div className="slide-in" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 9, color: C.textDim, marginBottom: 4 }}>STEP TYPE</div>
          <div style={{ fontSize: 12, color: (() => { const t = currentStep.type; return t === 'done' ? C.accent3 : t === 'update' || t === 'add' ? C.accent : t === 'reject' ? C.danger : C.accent2; })(), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>{currentStep.type}</div>
          {currentStep.opsAtStep != null && (
            <div style={{ fontSize: 9, color: C.textDim, marginTop: 6 }}>
              ops@step <span style={{ color: C.accent, fontWeight: 700 }}>{currentStep.opsAtStep}</span>
              {currentStep.memoryBytes != null && (
                <> · {(currentStep.memoryBytes / 1024).toFixed(2)} KB</>
              )}
            </div>
          )}
        </div>
      )}

      {/* Distance table */}
      {currentStep?.dist && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5, marginBottom: 6 }}>DISTANCES</div>
          <div style={{ maxHeight: 200, overflow: 'auto' }}>
            {graph.nodes.map(n => {
              const d = currentStep.dist[n.id];
              const isMin = d !== Infinity && d === Math.min(...Object.values(currentStep.dist).filter(v => v !== Infinity));
              return (
                <div key={n.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: `1px solid ${C.bg}`, fontSize: 11 }}>
                  <span style={{ color: currentStep.current === n.id ? C.accent2 : C.textDim }}>n{n.label}</span>
                  <span style={{ color: d === Infinity ? C.textDim : isMin ? C.accent3 : C.accent, fontWeight: d !== Infinity ? 700 : 400 }}>{d === Infinity ? '∞' : d}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Visited set */}
      {currentStep?.visited && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5, marginBottom: 6 }}>VISITED ({currentStep.visited.size})</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {[...currentStep.visited].map(nid => {
              const n = graph.nodes.find(n => n.id === nid);
              return <span key={nid} className="chip" style={{ background: C.accent3Muted, color: C.accent3, border: `1px solid ${C.accent3}22` }}>{n?.label ?? nid}</span>;
            })}
          </div>
        </div>
      )}

      {/* MST edges */}
      {currentStep?.mstEdges && currentStep.mstEdges.size > 0 && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5, marginBottom: 6 }}>MST EDGES ({currentStep.mstEdges.size})</div>
          <div style={{ maxHeight: 120, overflow: 'auto' }}>
            {[...currentStep.mstEdges].map(eid2 => {
              const e = graph.edges.find(e => e.id === eid2);
              if (!e) return null;
              const fn = graph.nodes.find(n => n.id === e.from), tn = graph.nodes.find(n => n.id === e.to);
              return <div key={eid2} style={{ fontSize: 10, color: C.accent3, marginBottom: 2 }}>{fn?.label} — {tn?.label} ({e.weight})</div>;
            })}
          </div>
        </div>
      )}

      {/* Negative cycle */}
      {currentStep?.negCycle && (
        <div style={{ background: C.dangerMuted, border: `1px solid ${C.danger}`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 11, color: C.danger, fontWeight: 700 }}>⚠ Negative Cycle Detected</div>
          <div style={{ fontSize: 10, color: C.textDim, marginTop: 4 }}>Distances are unreliable</div>
        </div>
      )}

      {/* Stack/Queue for DFS/BFS */}
      {currentStep?.queue !== undefined && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5, marginBottom: 6 }}>QUEUE ({currentStep.queue.length})</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {currentStep.queue.map((nid, i) => {
              const n = graph.nodes.find(n => n.id === nid);
              return <span key={i} className="chip" style={{ background: C.accentMuted, color: C.accent }}>{n?.label ?? nid}</span>;
            })}
          </div>
        </div>
      )}
      {currentStep?.stack !== undefined && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5, marginBottom: 6 }}>STACK ({currentStep.stack.length})</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {currentStep.stack.map((nid, i) => {
              const n = graph.nodes.find(n => n.id === nid);
              return <span key={i} className="chip" style={{ background: C.accent2Muted, color: C.accent2 }}>{n?.label ?? nid}</span>;
            })}
          </div>
        </div>
      )}

      {showHeap && (
        <div style={{ background: C.card, border: `1px solid ${C.accent2}44`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5, marginBottom: 4 }}>MIN-HEAP ({heap.length})</div>
          {currentStep.heapOp && (
            <div style={{ fontSize: 9, color: C.accent2, marginBottom: 6, fontWeight: 700 }}>
              last: {currentStep.heapOp}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '28px 1fr 48px 36px', gap: 2, fontSize: 9, color: C.textDim, marginBottom: 4 }}>
            <span>i</span><span>id</span><span>key</span><span>loc</span>
          </div>
          <div style={{ maxHeight: 180, overflow: 'auto' }}>
            {heap.length === 0 && (
              <div style={{ fontSize: 10, color: C.textDim }}>empty</div>
            )}
            {heap.map((e) => (
              <div
                key={`${e.id}-${e.index}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '28px 1fr 48px 36px',
                  gap: 2,
                  fontSize: 10,
                  padding: '2px 0',
                  color: e.index === 0 ? C.accent : C.text,
                  fontWeight: e.index === 0 ? 700 : 400,
                  borderBottom: `1px solid ${C.bg}`,
                }}
              >
                <span>{e.index}</span>
                <span>{nodeLabel(e.id)}</span>
                <span>{fmtKey(e.key)}</span>
                <span style={{ color: C.textDim }}>{e.locator}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showUf && (
        <div style={{ background: C.card, border: `1px solid ${C.accent3}44`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5, marginBottom: 4 }}>UNION-FIND</div>
          {currentStep.ufOp && (
            <div style={{ fontSize: 9, color: C.accent3, marginBottom: 6, fontWeight: 700 }}>
              last: {currentStep.ufOp}
            </div>
          )}
          <div style={{ fontSize: 9, color: C.textDim, marginBottom: 6 }}>
            finds {currentStep.ops?.ufFinds ?? 0} · unions {currentStep.ops?.ufUnions ?? 0}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 36px', gap: 2, fontSize: 9, color: C.textDim, marginBottom: 4 }}>
            <span>id</span><span>parent</span><span>rk</span>
          </div>
          <div style={{ maxHeight: 180, overflow: 'auto' }}>
            {graph.nodes.map((n) => {
              const p = uf.parent[n.id];
              const root = p === n.id;
              return (
                <div
                  key={n.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 36px',
                    gap: 2,
                    fontSize: 10,
                    padding: '2px 0',
                    color: root ? C.accent3 : C.text,
                    borderBottom: `1px solid ${C.bg}`,
                  }}
                >
                  <span>{n.label}</span>
                  <span>{nodeLabel(p)}</span>
                  <span style={{ color: C.textDim }}>{uf.rank[n.id]}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {currentStep?.ops && (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: 8 }}>
          <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5, marginBottom: 6 }}>OP COUNTERS</div>
          {Object.entries(currentStep.ops)
            .filter(([, v]) => v > 0)
            .map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 3 }}>
                <span style={{ color: C.textDim }}>{k}</span>
                <span style={{ color: C.accent, fontWeight: 700 }}>{v}</span>
              </div>
            ))}
        </div>
      )}

      <div style={{ marginTop: 'auto' }}>
        <div style={{ fontSize: 9, color: C.textDim, letterSpacing: 1.5, marginBottom: 6 }}>DATA STRUCTURES</div>
        <div style={{ fontSize: 10, color: C.textDim, lineHeight: 1.7, whiteSpace: 'pre-line' }}>
          {dataStructureInfo[algo]}
        </div>
      </div>
    </div>
  );
}
