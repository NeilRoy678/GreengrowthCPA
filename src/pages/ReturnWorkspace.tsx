import { useEffect } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { getReturn } from "../data/returns";
import { usePersona, useCrumbs } from "../components/AppShell";
import { useReturnStore } from "../store/returnStore";
import { StatusChip } from "../components/StatusChip";
import { ReviewTab } from "../components/tabs/ReviewTab";
import { ProgressTab } from "../components/tabs/ProgressTab";
import { DiscussionTab } from "../components/tabs/DiscussionTab";
import { WorkflowBar } from "../components/WorkflowBar";
import { currency, dueLabel, shortDate } from "../lib/format";
import { daysUntil } from "../data/priority";
import { IconClock, IconSparkle, IconCheck, IconWarn } from "../components/icons";

type TabKey = "review" | "progress" | "discussion";

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "review", label: "Review", icon: <IconCheck size={14} /> },
  { key: "progress", label: "Progress", icon: <IconClock size={14} /> },
  { key: "discussion", label: "Discussion", icon: <IconSparkle size={14} /> },
];

export function ReturnWorkspace() {
  const { id } = useParams();
  const base = getReturn(id ?? "");
  const { persona } = usePersona();
  const { setCrumbs } = useCrumbs();
  const { getState } = useReturnStore();
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as TabKey) || "review";

  useEffect(() => {
    if (base) {
      setCrumbs([
        { label: "Dashboard", to: "/" },
        { label: base.client, to: `/returns/${base.id}` },
        { label: TABS.find((t) => t.key === tab)?.label ?? "Review" },
      ]);
    }
    return () => setCrumbs([]);
  }, [base, tab, persona, setCrumbs]);

  if (!base) {
    return (
      <div className="page">
        <div className="container">
          <p>Return not found. <Link to="/">Back to dashboard</Link>.</p>
        </div>
      </div>
    );
  }

  // live status + balance come from the shared store, so they reflect
  // work done by any role in any session
  const state = getState(base.id);
  const status = state.status;
  const owe = state.fields.find((f) => f.id === "f-37")?.value ?? base.estValue ?? 0;
  const perms = { canEdit: persona.caps.editReturns, canApprove: persona.caps.approve };
  const dLeft = daysUntil(base.dueDate);
  const setTab = (t: TabKey) => setParams({ tab: t }, { replace: true });

  return (
    <div className="page">
      {/* header */}
      <div className="review-head">
        <div className="container">
          <div className="review-title">
            <div>
              <div className="review-client">
                {base.client}
                <span className="review-form">Form {base.formType} · {base.year}</span>
              </div>
              <div className="review-meta">
                <StatusChip status={status} />
                <span className={`review-due ${dLeft <= 5 ? "review-due--soon" : ""}`}>
                  <IconClock size={13} /> {status === "filed" ? "Filed" : dueLabel(dLeft)} · {shortDate(base.dueDate)}
                </span>
                <span className="muted">Preparer {base.preparer} · Reviewer {base.reviewer}</span>
              </div>
            </div>
            {base.fields && (
              <div className="review-outcome">
                <div className="review-outcome-label">{owe >= 0 ? "Balance due" : "Refund"}</div>
                <div className={`review-outcome-val mono ${owe >= 0 ? "owe" : "refund"}`}>{currency(Math.abs(owe))}</div>
              </div>
            )}
          </div>

          {/* tab bar */}
          <div className="tabbar">
            {TABS.map((t) => (
              <button key={t.key} className={`tab${tab === t.key ? " active" : ""}`} onClick={() => setTab(t.key)}>
                {t.icon}
                {t.label}
                {t.key === "discussion" && <span className="tab-badge">2</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* lifecycle action bar — the interconnected workflow */}
      {persona.caps.side === "firm" && (
        <div className="container" style={{ paddingTop: 18 }}>
          <WorkflowBar returnId={base.id} status={status} fields={state.fields} perms={perms} filedOn={state.filedOn} />
        </div>
      )}

      <div className="container tab-body">
        {tab === "review" &&
          (base.fields ? (
            <ReviewTab base={base} perms={perms} />
          ) : (
            <NoFields />
          ))}
        {tab === "progress" && <ProgressTab status={status} side={persona.caps.side} />}
        {tab === "discussion" && (
          <DiscussionTab
            /* key forces a remount when the return changes, so thread state
               never carries over from the previously-viewed client */
            key={base.id}
            returnId={base.id}
            canSeeInternal={persona.caps.internalNotes}
            authorName={persona.name}
            authorRole={persona.caps.side === "client" ? "Client" : persona.caps.approve ? "Reviewer" : "Preparer"}
          />
        )}
      </div>
    </div>
  );
}

function NoFields() {
  return (
    <div className="card" style={{ padding: 40, textAlign: "center", color: "var(--ink-faint)" }}>
      <IconWarn size={22} />
      <h3 style={{ marginTop: 8, color: "var(--ink)" }}>Line-by-line review not wired for this return</h3>
      <p className="muted" style={{ maxWidth: 460, margin: "6px auto 0" }}>
        The fully-traced review (Challenges 01 · 08 · 10) is built out for{" "}
        <Link to="/returns/ret-priya?tab=review">Priya Nandakumar’s 1040</Link>. The other tabs (Documents, Progress,
        Discussion) work here too.
      </p>
    </div>
  );
}
