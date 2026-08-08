import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { returns } from "../data/returns";
import { STAGES } from "../data/progress";
import { daysUntil } from "../data/priority";
import { usePersona } from "../components/AppShell";
import { useReturnStore } from "../store/returnStore";
import { StatusChip } from "../components/StatusChip";
import { dueLabel } from "../lib/format";
import { IconWarn, IconArrowRight, IconSparkle, IconClock, IconCheck } from "../components/icons";

/* ============================================================
   Firm administrator landing (Challenge 05).

   Deliberately NOT the preparer dashboard with different wording.
   A managing partner has no work queue — they have a portfolio. The
   questions this page answers are: will we make the deadlines, is the
   work distributed sensibly, where is it getting stuck, and who needs
   help. No "start here", no personal ranked worklist.
   ============================================================ */

/** The seed data is written from the preparer's point of view; from the
 *  firm's chair "You" is a named person. */
const resolveStaff = (n: string) => (n === "You" ? "Jordan Reyes" : n);

/** Rough concurrent-return capacity per head, for the workload bars.
 *  Reviewers carry more because a review is lighter than a preparation. */
const CAPACITY: Record<string, number> = {
  "Jordan Reyes": 26,
  "R. Alvarez": 24,
  "J. Mercer": 24,
  "K. Osei": 24,
  "T. Nakamura": 24,
  "L. Fontaine": 24,
  "Sam Rivera": 16, // seasonal — deliberately lighter
  "A. Okafor": 70,
  "M. Delacroix": 70,
};
const DEFAULT_CAPACITY = 20;

export function FirmOverview() {
  const { persona } = usePersona();
  const { liveStatus } = useReturnStore();
  const nav = useNavigate();

  const live = useMemo(() => returns.map((r) => ({ ...r, status: liveStatus(r.id) })), [liveStatus]);

  const kpis = useMemo(() => {
    const filed = live.filter((r) => r.status === "filed").length;
    const inFlight = live.filter((r) => r.status !== "filed" && r.status !== "not_started").length;
    const atRisk = live.filter((r) => r.status !== "filed" && daysUntil(r.dueDate) <= 5).length;
    const blocked = live.filter((r) => r.status !== "filed" && r.blocked).length;
    return { filed, inFlight, atRisk, blocked, total: live.length };
  }, [live]);

  /** Where work is piling up — the bottleneck read. */
  const pipeline = useMemo(() => {
    const counts = STAGES.map((s) => ({
      key: s.key,
      label: s.staffLabel,
      count: live.filter((r) => r.status === s.key).length,
    }));
    const max = Math.max(1, ...counts.map((c) => c.count));
    return { counts, max };
  }, [live]);

  /** A review is lighter than a preparation, so it costs less of a person's
   *  capacity. Several staff do both, and lumping them together would badly
   *  overstate their load. */
  const REVIEW_WEIGHT = 0.35;

  /** Workload by person — who is over capacity and who has room. */
  const team = useMemo(() => {
    const map = new Map<string, { prep: number; review: number; dueSoon: number; flags: number }>();
    const entry = (name: string) => {
      const key = resolveStaff(name);
      if (!map.has(key)) map.set(key, { prep: 0, review: 0, dueSoon: 0, flags: 0 });
      return map.get(key)!;
    };
    for (const r of live) {
      if (r.status === "filed") continue;
      const p = entry(r.preparer);
      p.prep += 1;
      if (daysUntil(r.dueDate) <= 5) p.dueSoon += 1;
      p.flags += r.aiFlags;
      if (resolveStaff(r.reviewer) !== resolveStaff(r.preparer)) entry(r.reviewer).review += 1;
    }
    return Array.from(map.entries())
      .map(([name, v]) => {
        const capacity = CAPACITY[name] ?? DEFAULT_CAPACITY;
        const load = v.prep + v.review * REVIEW_WEIGHT;
        return { name, ...v, capacity, load: Math.round(load) };
      })
      .sort((a, b) => b.load / b.capacity - a.load / a.capacity);
  }, [live]);

  /** The short list that actually needs a partner's attention. */
  const needsAttention = useMemo(
    () =>
      live
        .filter((r) => r.status !== "filed" && (r.blocked || daysUntil(r.dueDate) <= 3))
        .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate))
        .slice(0, 5),
    [live]
  );

  const seasonPct = Math.round((kpis.filed / kpis.total) * 100);

  return (
    <div className="page">
      <div className="container">
        <div className="dash-head">
          <div>
            <h1 className="dash-hello">Firm overview</h1>
            <p className="dash-sub muted">
              {persona.name.split(" ")[0]}, here’s the whole book of work — capacity, bottlenecks and season risk.
            </p>
          </div>
          <div className="dash-rolehint">{persona.roleLabel}</div>
        </div>

        {/* season progress — the partner's headline number */}
        <div className="fo-season card">
          <div className="fo-season-top">
            <div>
              <div className="eyebrow">Tax season 2025</div>
              <div className="fo-season-head">
                <b>{kpis.filed}</b> of {kpis.total} returns filed
              </div>
            </div>
            <div className="fo-season-pct mono">{seasonPct}%</div>
          </div>
          <div className="fo-season-track">
            <div className="fo-season-fill" style={{ width: `${seasonPct}%` }} />
          </div>
          <div className="fo-season-legend muted">
            {kpis.inFlight} in flight · {kpis.atRisk} due within 5 days · {kpis.blocked} blocked
          </div>
        </div>

        <div className="fo-kpis">
          <Kpi value={kpis.inFlight} label="Returns in flight" tone="calc" />
          <Kpi value={kpis.atRisk} label="At deadline risk" tone="approval" icon={<IconClock size={15} />} />
          <Kpi value={kpis.blocked} label="Blocked on someone" tone="danger" icon={<IconWarn size={15} />} />
          <Kpi value={kpis.filed} label="Filed this season" tone="verified" icon={<IconCheck size={15} />} />
        </div>

        <div className="fo-grid">
          {/* bottleneck view */}
          <div className="card fo-panel">
            <div className="rail-h">Where work is sitting</div>
            <p className="fo-panel-sub muted">Counts by stage. A tall bar mid-pipeline is a bottleneck.</p>
            <div className="fo-pipeline">
              {pipeline.counts.map((s) => (
                <div className="fo-stage" key={s.key}>
                  <div className="fo-stage-bar-wrap">
                    <div
                      className={`fo-stage-bar${s.count === pipeline.max && s.count > 0 ? " fo-stage-bar--peak" : ""}`}
                      style={{ height: `${(s.count / pipeline.max) * 100}%` }}
                    />
                  </div>
                  <div className="fo-stage-count mono">{s.count}</div>
                  <div className="fo-stage-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* team capacity */}
          <div className="card fo-panel">
            <div className="rail-h">Team workload</div>
            <p className="fo-panel-sub muted">Active returns against comfortable capacity.</p>
            <div className="fo-team">
              {team.map((t) => {
                const pct = Math.min(100, (t.load / t.capacity) * 100);
                const over = t.load > t.capacity;
                return (
                  <div className="fo-member" key={t.name}>
                    <div className="fo-member-top">
                      <span className="fo-member-name">{t.name}</span>
                      <span className={`fo-member-load mono${over ? " fo-member-load--over" : ""}`}>
                        {t.load}/{t.capacity}
                      </span>
                    </div>
                    <div className="fo-load-track">
                      <div
                        className={`fo-load-fill${over ? " fo-load-fill--over" : pct > 85 ? " fo-load-fill--high" : ""}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="fo-member-meta muted">
                      <span>
                        {t.prep} preparing
                        {t.review > 0 && ` · ${t.review} reviewing`}
                      </span>
                      {over ? (
                        <span className="fo-over-tag">· Over capacity</span>
                      ) : (
                        <span>· {t.capacity - t.load} free</span>
                      )}
                      {t.dueSoon > 0 && <span>· {t.dueSoon} due soon</span>}
                      {t.flags > 0 && (
                        <span>
                          · <IconSparkle size={10} className="ai-ink" /> {t.flags} flags
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* partner escalations */}
        <div className="card fo-panel">
          <div className="rail-h">
            <IconWarn size={14} /> Needs your attention <span className="rail-count">{needsAttention.length}</span>
          </div>
          <p className="fo-panel-sub muted">
            Returns that are blocked or inside three days of the deadline — the ones worth a partner’s time.
          </p>
          <div className="fo-risk-list">
            {needsAttention.map((r) => (
              <button className="fo-risk" key={r.id} onClick={() => nav(`/returns/${r.id}`)}>
                <span className="fo-risk-client">
                  <b>{r.client}</b>
                  <span className="muted">
                    {r.formType} · {resolveStaff(r.preparer)}
                  </span>
                </span>
                <StatusChip status={r.status} />
                <span className="fo-risk-why muted">{r.blocked ?? "Deadline pressure"}</span>
                <span className={`fo-risk-due${daysUntil(r.dueDate) <= 3 ? " fo-risk-due--soon" : ""}`}>
                  {dueLabel(daysUntil(r.dueDate))}
                </span>
                <IconArrowRight size={15} className="muted" />
              </button>
            ))}
            {needsAttention.length === 0 && <div className="worklist-empty muted">Nothing needs escalating. Good place to be.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ value, label, tone, icon }: { value: number; label: string; tone: string; icon?: React.ReactNode }) {
  return (
    <div className={`stat-tile stat-tile--${tone}`} style={{ cursor: "default" }}>
      <div className="stat-tile-top">
        <span className="stat-tile-val">{value}</span>
        {icon && <span className="stat-tile-icon">{icon}</span>}
      </div>
      <div className="stat-tile-label">{label}</div>
    </div>
  );
}
