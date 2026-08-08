import type { ReturnStatus } from "../../types";
import { STAGES, heroTimeline, progressFor } from "../../data/progress";
import { IconCheck, IconClock, IconWarn, IconArrowRight, IconSparkle } from "../icons";

/* Return Status & Progress (Challenge 06).
   One canonical pipeline. `side` controls how much detail shows:
   clients see plain milestones; staff see the same steps plus internal
   events. The stage a return is in means the same thing to everyone. */
export function ProgressTab({ status, side }: { status: ReturnStatus; side: "client" | "firm" }) {
  const summary = progressFor(status, side);
  const events = heroTimeline
    .filter((e) => (side === "client" ? !e.internal : true))
    .slice()
    .sort((a, b) => a.daysAgo - b.daysAgo === 0 ? 0 : b.daysAgo - a.daysAgo);

  return (
    <div className="progress-wrap">
      {/* the shared stepper */}
      <div className="card stepper-card">
        <div className="stepper">
          {STAGES.map((s, i) => {
            const state = i < summary.currentIndex ? "done" : i === summary.currentIndex ? "current" : "todo";
            return (
              <div className={`step step--${state}`} key={s.key}>
                <div className="step-dot">{state === "done" ? <IconCheck size={13} /> : i + 1}</div>
                <div className="step-label">{side === "client" ? s.clientLabel : s.staffLabel}</div>
                {i < STAGES.length - 1 && <div className="step-bar" />}
              </div>
            );
          })}
        </div>
        {side === "client" && (
          <p className="stepper-desc muted">{STAGES[summary.currentIndex]?.clientDesc}</p>
        )}
      </div>

      {/* the single "what's next" answer — same for everyone */}
      <div className="nextcard card">
        <div className="nextcard-grid">
          <div>
            <div className="eyebrow">What happens next</div>
            <p className="nextcard-action">{summary.nextAction}</p>
          </div>
          <div className="nextcard-owner">
            <div className="eyebrow">Waiting on</div>
            <div className="owner-chip">
              <span className="owner-avatar">{ownerInitial(summary.owner)}</span>
              {summary.owner}
            </div>
          </div>
        </div>
        {summary.blocker && (
          <div className="nextcard-blocker">
            <IconWarn size={15} />
            <span>
              <b>Blocking completion:</b> {summary.blocker}
            </span>
          </div>
        )}
      </div>

      {/* history */}
      <div className="card timeline-card">
        <div className="rail-h" style={{ padding: "14px 16px 4px" }}>
          <IconClock size={14} /> History
          {side === "firm" && <span className="timeline-internal-key">includes internal events</span>}
        </div>
        <div className="timeline">
          {events.map((e, i) => (
            <div className={`tl-event${e.internal ? " tl-event--internal" : ""}`} key={i}>
              <div className="tl-dot">
                {e.by === "GreenGrowth AI" ? <IconSparkle size={11} /> : <IconArrowRight size={11} />}
              </div>
              <div className="tl-body">
                <div className="tl-title">
                  {e.title}
                  {e.internal && <span className="tl-internal-tag">Internal</span>}
                </div>
                <div className="tl-meta muted">
                  {e.by} · {e.daysAgo === 0 ? "today" : `${e.daysAgo}d ago`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ownerInitial(owner: string): string {
  if (owner === "Client") return "C";
  if (owner === "Reviewer") return "R";
  if (owner.startsWith("Your")) return "CPA";
  return "You";
}
