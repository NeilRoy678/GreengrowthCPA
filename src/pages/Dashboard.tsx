import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { returns } from "../data/returns";
import { rankReturns, computeStats, daysUntil, type Ranked } from "../data/priority";
import { usePersona, MultiRoleBanner } from "../components/AppShell";
import { useReturnStore } from "../store/returnStore";
import type { Role } from "../types";
import { StatusChip } from "../components/StatusChip";
import { currency, dueLabel } from "../lib/format";
import {
  IconSparkle,
  IconWarn,
  IconClock,
  IconSearch,
  IconArrowRight,
  IconInfo,
} from "../components/icons";

type Filter = "all" | "mine" | "due" | "blocked" | "ai";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All work" },
  { key: "mine", label: "Waiting on me" },
  { key: "due", label: "Due soon" },
  { key: "blocked", label: "Blocked" },
  { key: "ai", label: "AI flags" },
];

const ROLE_FRAMING: Record<string, string> = {
  preparer: "Your assigned returns, ranked by what needs you next",
  reviewer: "Returns waiting on your review and sign-off",
  admin: "The whole firm’s book of work — team workload and risk",
  seasonal: "Your assigned returns for this tax season",
};

const URGENCY_META: Record<Ranked["urgency"], { label: string; color: string }> = {
  critical: { label: "Critical", color: "var(--danger)" },
  high: { label: "High", color: "var(--approval)" },
  normal: { label: "Normal", color: "var(--calc)" },
  low: { label: "Low", color: "var(--ink-faint)" },
};

export function Dashboard() {
  const { persona } = usePersona();
  const { liveStatus } = useReturnStore();
  // reviewers & admins get the manager lens (own reviewer-queued work, weight bigger returns)
  const role: Role = persona.caps.reviewQueue ? "Manager" : "Preparer";
  const nav = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  // overlay each return with its LIVE status from the shared store, so
  // work done in other sessions/roles (approvals, filing) shows here
  const liveReturns = useMemo(() => returns.map((r) => ({ ...r, status: liveStatus(r.id) })), [liveStatus]);
  const ranked = useMemo(() => rankReturns(liveReturns, role), [liveReturns, role]);
  const stats = useMemo(() => computeStats(ranked, role), [ranked, role]);

  const visible = useMemo(() => {
    let rows = ranked;
    if (filter === "mine") rows = rows.filter((r) => r.ret.owner === "You" || (role === "Manager" && r.ret.owner === "Reviewer"));
    else if (filter === "due") rows = rows.filter((r) => r.ret.status !== "filed" && daysUntil(r.ret.dueDate) <= 5);
    else if (filter === "blocked") rows = rows.filter((r) => r.ret.blocked);
    else if (filter === "ai") rows = rows.filter((r) => r.ret.aiFlags > 0);
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter((r) => r.ret.client.toLowerCase().includes(q) || r.ret.formType.toLowerCase().includes(q));
    }
    return rows;
  }, [ranked, filter, query, role]);

  const top = visible[0];

  return (
    <div className="page">
      <div className="container">
        {/* greeting */}
        <div className="dash-head">
          <div>
            <h1 className="dash-hello">Good morning, {persona.name.split(" ")[0]}</h1>
            <p className="dash-sub muted">
              {new Date(2026, 7, 6).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} ·{" "}
              {ROLE_FRAMING[persona.roleId] ?? "Your assigned returns, ranked by what needs you next"}
            </p>
          </div>
          <div className="dash-rolehint">
            <IconInfo size={13} /> {persona.roleLabel}
          </div>
        </div>

        <MultiRoleBanner persona={persona} />

        {/* stat tiles — clickable filters */}
        <div className="stat-row">
          <StatTile
            active={filter === "mine"}
            onClick={() => setFilter("mine")}
            value={stats.needAction}
            label="Waiting on you"
            tone="brand"
          />
          <StatTile
            active={filter === "due"}
            onClick={() => setFilter("due")}
            value={stats.dueSoon}
            label="Due within 5 days"
            tone="approval"
            icon={<IconClock size={15} />}
          />
          <StatTile
            active={filter === "blocked"}
            onClick={() => setFilter("blocked")}
            value={stats.blocked}
            label="Blocked"
            tone="danger"
            icon={<IconWarn size={15} />}
          />
          <StatTile
            active={filter === "ai"}
            onClick={() => setFilter("ai")}
            value={stats.aiFlags}
            label="AI flags to review"
            tone="ai"
            icon={<IconSparkle size={15} />}
          />
        </div>

        {/* "start here" spotlight — the single most urgent item */}
        {top && filter === "all" && !query && (
          <button className="spotlight" onClick={() => nav(`/returns/${top.ret.id}`)}>
            <div className="spotlight-badge">
              <IconArrowRight size={15} /> Start here
            </div>
            <div className="spotlight-main">
              <div className="spotlight-client">{top.ret.client}</div>
              <div className="spotlight-reason">
                {top.headline}
                {top.reasons[1] && <span className="muted"> · {top.reasons[1]}</span>}
              </div>
            </div>
            <div className="spotlight-meta">
              <StatusChip status={top.ret.status} />
              <span className="spotlight-open">
                Open review <IconArrowRight size={15} />
              </span>
            </div>
          </button>
        )}

        {/* worklist */}
        <div className="worklist card">
          <div className="worklist-top">
            <div className="filter-tabs">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  className={`filter-tab${filter === f.key ? " active" : ""}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="search">
              <IconSearch size={14} />
              <input
                placeholder="Search client or form…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="worklist-headrow">
            <span>Priority</span>
            <span>Client</span>
            <span>Status</span>
            <span>Why it’s here</span>
            <span className="wl-right">Due</span>
            <span className="wl-right">Value</span>
            <span />
          </div>

          <div className="worklist-rows">
            {visible.map((r) => (
              <WorklistRow key={r.ret.id} r={r} onOpen={() => nav(`/returns/${r.ret.id}`)} />
            ))}
            {visible.length === 0 && (
              <div className="worklist-empty muted">Nothing matches this filter. Good place to be.</div>
            )}
          </div>

          <div className="worklist-foot muted">
            Ranked by a live scoring function (deadline pressure, ownership, blockers, AI risk, client wait). Showing{" "}
            {visible.length} of {returns.length}.
          </div>
        </div>
      </div>
    </div>
  );
}

function StatTile({
  value,
  label,
  tone,
  icon,
  active,
  onClick,
}: {
  value: number;
  label: string;
  tone: string;
  icon?: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button className={`stat-tile stat-tile--${tone}${active ? " active" : ""}`} onClick={onClick}>
      <div className="stat-tile-top">
        <span className="stat-tile-val">{value}</span>
        {icon && <span className="stat-tile-icon">{icon}</span>}
      </div>
      <div className="stat-tile-label">{label}</div>
    </button>
  );
}

function WorklistRow({ r, onOpen }: { r: Ranked; onOpen: () => void }) {
  const u = URGENCY_META[r.urgency];
  const dLeft = daysUntil(r.ret.dueDate);
  const overdue = dLeft < 0 && r.ret.status !== "filed";
  return (
    <div className="wl-row" onClick={onOpen} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onOpen()}>
      <span className="wl-urgency">
        <span className="wl-urgency-bar" style={{ background: u.color }} />
        <span className="wl-urgency-label" style={{ color: u.color }}>{u.label}</span>
      </span>
      <span className="wl-client">
        <span className="wl-client-name">{r.ret.client}</span>
        <span className="wl-client-sub muted">
          {r.ret.formType} · {r.ret.entity} · {r.ret.owner === "You" ? "You" : `${r.ret.owner}`}
        </span>
      </span>
      <span><StatusChip status={r.ret.status} /></span>
      <span className="wl-why" title={r.reasons.join(" · ")}>
        {r.ret.aiFlags > 0 && <IconSparkle size={12} className="ai-ink" />}
        {r.headline}
        {r.reasons.length > 1 && <span className="wl-why-more"> +{r.reasons.length - 1}</span>}
      </span>
      <span className={`wl-right wl-due${overdue ? " wl-due--over" : ""}${dLeft <= 5 && !overdue && r.ret.status !== "filed" ? " wl-due--soon" : ""}`}>
        {r.ret.status === "filed" ? "Filed" : dueLabel(dLeft)}
      </span>
      <span className="wl-right wl-value mono">
        {r.ret.estValue ? (r.ret.estValue < 0 ? currency(Math.abs(r.ret.estValue)) : currency(r.ret.estValue)) : "—"}
        {r.ret.estValue ? <span className="wl-value-tag">{r.ret.estValue < 0 ? "due" : "ref"}</span> : null}
      </span>
      <span className="wl-go"><IconArrowRight size={16} /></span>
    </div>
  );
}
