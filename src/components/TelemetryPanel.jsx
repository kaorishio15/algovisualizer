import { useTheme } from "../constants/ThemeContext";

const fmtMs = (ms) => {
  if (ms == null || Number.isNaN(ms)) return "—";
  if (ms < 1) return `${ms.toFixed(3)} ms`;
  if (ms < 10) return `${ms.toFixed(2)} ms`;
  return `${ms.toFixed(1)} ms`;
};

const Row = ({ label, value, accent }) => {
  const { C } = useTheme();
  return (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      gap: 8,
      fontSize: 10,
      marginBottom: 4,
    }}
  >
    <span style={{ color: C.textDim }}>{label}</span>
    <span
      style={{
        color: accent || C.accent,
        fontWeight: 700,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {value}
    </span>
  </div>
  );
};

export default function TelemetryPanel({
  open,
  setOpen,
  steps,
  currentStep,
  speed,
  metrics,
}) {
  const { C } = useTheme();
  const meta = steps[0] || currentStep;
  const playbackHz = speed > 0 ? 1000 / speed : 0;
  const densityPct = metrics?.density
    ? `${(parseFloat(metrics.density) * 100).toFixed(1)}%`
    : "—";

  return (
    <div
      style={{
        position: "absolute",
        top: 10,
        right: 10,
        zIndex: 20,
        width: open ? 260 : "auto",
        background: C.card,
        border: `1px solid ${C.borderHi}`,
        borderRadius: 6,
        padding: open ? 10 : 6,
        boxShadow: C.shadow,
      }}
    >
      <button
        className={`btn ${open ? "accent" : ""}`}
        onClick={() => setOpen((v) => !v)}
        style={{ width: open ? "100%" : "auto", fontSize: 10, padding: "4px 8px" }}
      >
        {open ? "▾ Performance & Telemetry" : "▴ Telemetry"}
      </button>
      {open && (
        <div style={{ marginTop: 10 }}>
          <div
            style={{
              fontSize: 9,
              color: C.textDim,
              letterSpacing: 1.5,
              marginBottom: 8,
            }}
          >
            RUN METRICS
          </div>
          <Row
            label="t_calc"
            value={meta?.executionTimeMs != null ? fmtMs(meta.executionTimeMs) : "run to measure"}
            accent={C.accent2}
          />
          <Row
            label="Steps"
            value={steps.length ? String(steps.length) : "—"}
          />
          <Row
            label="Atomic ops"
            value={
              meta?.totalOperations != null
                ? meta.totalOperations.toLocaleString()
                : "—"
            }
          />
          <Row
            label="Ops @ step"
            value={
              currentStep?.opsAtStep != null
                ? currentStep.opsAtStep.toLocaleString()
                : "—"
            }
          />
          <Row
            label="Playback"
            value={`${playbackHz.toFixed(2)} steps/s`}
            accent={C.warn}
          />
          <Row
            label="Delay"
            value={`${speed} ms`}
          />
          {meta?.scaling && (
            <>
              <div
                style={{
                  fontSize: 9,
                  color: C.textDim,
                  letterSpacing: 1.5,
                  margin: "10px 0 8px",
                }}
              >
                SCALING {meta.scaling.bound}
              </div>
              <Row
                label="Θ estimate"
                value={meta.scaling.theoreticalEstimate.toLocaleString()}
              />
              <Row
                label="Actual / Θ"
                value={`${meta.scaling.ratio}×`}
                accent={
                  meta.scaling.ratio <= 2
                    ? C.accent3
                    : meta.scaling.ratio <= 8
                      ? C.warn
                      : C.danger
                }
              />
            </>
          )}
          <div
            style={{
              fontSize: 9,
              color: C.textDim,
              letterSpacing: 1.5,
              margin: "10px 0 8px",
            }}
          >
            GRAPH COMPLEXITY
          </div>
          <Row label="|V|" value={metrics?.nodes ?? "—"} />
          <Row label="|E|" value={metrics?.edges ?? "—"} />
          <Row label="Density" value={densityPct} />
          <Row label="Avg degree" value={metrics?.avgDeg ?? "—"} />
          {currentStep?.memoryBytes != null && (
            <Row
              label="Step footprint"
              value={`${(currentStep.memoryBytes / 1024).toFixed(2)} KB`}
            />
          )}
        </div>
      )}
    </div>
  );
}
