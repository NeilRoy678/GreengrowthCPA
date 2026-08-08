import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { returns } from "../data/returns";
import { useCrumbs, usePersona } from "../components/AppShell";
import { useReturnStore } from "../store/returnStore";
import { StatusChip } from "../components/StatusChip";
import { daysUntil } from "../data/priority";
import { dueLabel } from "../lib/format";
import { IconArrowRight, IconSparkle, IconStamp } from "../components/icons";

/* Reviewer / admin queue: returns waiting on review or sign-off.
   Demonstrates a role-specific landing distinct from the preparer's
   dashboard (Challenge 05). */
export function ReviewQueue() {
  const { persona } = usePersona();
  const { setCrumbs } = useCrumbs();
  const { liveStatus } = useReturnStore();
  const nav = useNavigate();
  useEffect(() => {
    setCrumbs([{ label: "Review queue" }]);
    return () => setCrumbs([]);
  }, [setCrumbs]);

  const queue = returns
    .map((r) => ({ ...r, status: liveStatus(r.id) }))
    .filter((r) => r.status === "in_review")
    .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate));

  return (
    <div className="page">
      <div className="container">
        <h1 className="dash-hello">Review queue</h1>
        <p className="dash-sub muted">
          {persona.name.split(" ")[0]}, {queue.length} returns are waiting on your review and sign-off.
        </p>

        <div className="worklist card" style={{ marginTop: 18 }}>
          <div className="worklist-headrow rq-head">
            <span>Client</span>
            <span>Status</span>
            <span>Prepared by</span>
            <span>AI flags</span>
            <span className="wl-right">Due</span>
            <span />
          </div>
          <div className="worklist-rows">
            {queue.map((r) => (
              <div className="wl-row rq-row" key={r.id} role="button" tabIndex={0} onClick={() => nav(`/returns/${r.id}?tab=review`)} onKeyDown={(e) => e.key === "Enter" && nav(`/returns/${r.id}`)}>
                <span className="wl-client">
                  <span className="wl-client-name">{r.client}</span>
                  <span className="wl-client-sub muted">{r.formType} · {r.entity}</span>
                </span>
                <span><StatusChip status={r.status} /></span>
                <span className="muted">{r.preparer === "You" ? "You" : r.preparer}</span>
                <span>
                  {r.aiFlags > 0 ? (
                    <span className="rq-flags"><IconSparkle size={12} className="ai-ink" /> {r.aiFlags}</span>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </span>
                <span className={`wl-right wl-due${daysUntil(r.dueDate) <= 5 ? " wl-due--soon" : ""}`}>{dueLabel(daysUntil(r.dueDate))}</span>
                <span className="rq-action">
                  <span className="btn btn-sm btn-primary"><IconStamp size={12} /> Review</span>
                  <IconArrowRight size={15} className="muted" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
