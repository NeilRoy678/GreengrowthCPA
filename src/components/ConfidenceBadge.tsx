import { confidenceBand, bandColor, bandLabel } from "../lib/ai";

/** A compact confidence meter. Part of Challenge 10 — surfaces the AI's
 *  uncertainty at a glance without dumping raw model internals. */
export function ConfidenceBadge({ value, showBar = true }: { value: number; showBar?: boolean }) {
  const band = confidenceBand(value);
  const color = bandColor(band);
  const pct = Math.round(value * 100);
  return (
    <span className="conf" title={`${bandLabel(band)} · ${pct}%`}>
      {showBar && (
        <span className="conf-track" aria-hidden>
          <span className="conf-fill" style={{ width: `${pct}%`, background: color }} />
        </span>
      )}
      <span className="conf-pct" style={{ color }}>
        {pct}%
      </span>
    </span>
  );
}

export function ConfidencePill({ value }: { value: number }) {
  const band = confidenceBand(value);
  const color = bandColor(band);
  const pct = Math.round(value * 100);
  return (
    <span
      className="conf-pill"
      style={{ color, background: `${color}18`, borderColor: `${color}40` }}
      title={bandLabel(band)}
    >
      <span className="dot" style={{ background: color }} />
      {pct}% · {band === "high" ? "High" : band === "medium" ? "Medium" : "Low"}
    </span>
  );
}
