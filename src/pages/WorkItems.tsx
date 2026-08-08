import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCrumbs } from "../components/AppShell";
import {
  generateItems,
  itemState,
  ITEM_KIND_META,
  ITEM_STATUS_META,
  type ItemKind,
  type ItemStatus,
  type WorkItem,
} from "../data/items";
import { usePersona } from "../components/AppShell";
import { Affordance, StateTag } from "../components/Affordance";
import { Legend } from "../components/Legend";
import { ConfidenceBadge } from "../components/ConfidenceBadge";
import { IconSearch, IconFilter, IconArrowRight, IconSparkle, IconDoc, IconWarn } from "../components/icons";

/* Documents & Items — a firm-wide navigator (Challenge 09).
   This is deliberately NOT scoped to one client: it's the whole book of
   documents, questions, calculations, warnings and notes across every
   return. Search + facets + grouping + progressive disclosure keep the
   volume navigable, and each item links back to the return it belongs to. */
type GroupBy = "client" | "category";

export function WorkItems() {
  const { setCrumbs } = useCrumbs();
  const { persona } = usePersona();
  const all = useMemo(() => generateItems(220), []);
  const [query, setQuery] = useState("");
  const [kinds, setKinds] = useState<Set<ItemKind>>(new Set());
  const [statuses, setStatuses] = useState<Set<ItemStatus>>(new Set());
  const [client, setClient] = useState<string>("all");
  const [groupBy, setGroupBy] = useState<GroupBy>("client");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setCrumbs([{ label: "Documents & items" }]);
    return () => setCrumbs([]);
  }, [setCrumbs]);

  const clientNames = useMemo(() => Array.from(new Set(all.map((i) => i.client))).sort(), [all]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((it) => {
      if (kinds.size && !kinds.has(it.kind)) return false;
      if (statuses.size && !statuses.has(it.status)) return false;
      if (client !== "all" && it.client !== client) return false;
      if (q && !(it.title.toLowerCase().includes(q) || it.category.toLowerCase().includes(q) || it.client.toLowerCase().includes(q)))
        return false;
      return true;
    });
  }, [all, query, kinds, statuses, client]);

  const groups = useMemo(() => {
    const m = new Map<string, WorkItem[]>();
    for (const it of filtered) {
      const key = groupBy === "client" ? it.client : it.category;
      if (!m.has(key)) m.set(key, []);
      m.get(key)!.push(it);
    }
    return Array.from(m.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [filtered, groupBy]);

  const openCount = filtered.filter((i) => i.status !== "resolved").length;
  const warnCount = filtered.filter((i) => i.kind === "warning" && i.status !== "resolved").length;

  const toggleKind = (k: ItemKind) => setKinds((p) => toggle(p, k));
  const toggleStatus = (s: ItemStatus) => setStatuses((p) => toggle(p, s));
  const toggleCollapse = (c: string) => setCollapsed((p) => toggle(p, c));

  return (
    <div className="page">
      <div className="container">
        <div className="cx-pagehead">
          <div>
            <h1 className="dash-hello">Documents &amp; items</h1>
            <p className="dash-sub muted">
              Every document, question, calculation and AI flag across the firm — {all.length} items in one navigable place.
            </p>
          </div>
          <Legend />
        </div>

        <div className="cx" style={{ marginTop: 18 }}>
          <div className="cx-summary">
            <SummaryStat value={filtered.length} label="Matching items" />
            <SummaryStat value={openCount} label="Still open" tone="approval" />
            <SummaryStat value={warnCount} label="AI warnings" tone="danger" icon={<IconWarn size={14} />} />
            <SummaryStat value={clientNames.length} label="Clients" tone="calc" />
          </div>

          <div className="cx-controls card">
            <div className="cx-toprow">
              <div className="cx-search">
                <IconSearch size={15} />
                <input placeholder="Search by item, category or client…" value={query} onChange={(e) => setQuery(e.target.value)} />
                {query && (
                  <button className="cx-clear" onClick={() => setQuery("")}>
                    Clear
                  </button>
                )}
              </div>
              <label className="cx-client-filter">
                Client
                <select value={client} onChange={(e) => setClient(e.target.value)}>
                  <option value="all">All clients</option>
                  {clientNames.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <div className="cx-groupby">
                Group by
                <button className={groupBy === "client" ? "active" : ""} onClick={() => setGroupBy("client")}>
                  Client
                </button>
                <button className={groupBy === "category" ? "active" : ""} onClick={() => setGroupBy("category")}>
                  Category
                </button>
              </div>
            </div>

            <div className="cx-facets">
              <span className="cx-facet-label">
                <IconFilter size={13} /> Type
              </span>
              {(Object.keys(ITEM_KIND_META) as ItemKind[]).map((k) => (
                <button key={k} className={`facet${kinds.has(k) ? " active" : ""}`} onClick={() => toggleKind(k)}
                  style={kinds.has(k) ? { color: ITEM_KIND_META[k].color, background: ITEM_KIND_META[k].tint, borderColor: ITEM_KIND_META[k].color } : undefined}>
                  {ITEM_KIND_META[k].label}
                </button>
              ))}
              <span className="cx-facet-divider" />
              {(Object.keys(ITEM_STATUS_META) as ItemStatus[]).map((s) => (
                <button key={s} className={`facet${statuses.has(s) ? " active" : ""}`} onClick={() => toggleStatus(s)}
                  style={statuses.has(s) ? { color: ITEM_STATUS_META[s].color, background: `color-mix(in srgb, ${ITEM_STATUS_META[s].color} 14%, white)`, borderColor: ITEM_STATUS_META[s].color } : undefined}>
                  {ITEM_STATUS_META[s].label}
                </button>
              ))}
            </div>
            <div className="cx-resultcount muted">
              Showing <b>{filtered.length}</b> of {all.length}
              {(kinds.size > 0 || statuses.size > 0 || client !== "all") && (
                <button className="cx-reset" onClick={() => { setKinds(new Set()); setStatuses(new Set()); setClient("all"); }}>
                  Reset filters
                </button>
              )}
            </div>
          </div>

          <div className="cx-groups">
            {groups.map(([key, items]) => {
              const isCollapsed = collapsed.has(key);
              return (
                <div className="cx-group card" key={key}>
                  <button className="cx-group-head" onClick={() => toggleCollapse(key)}>
                    <svg className={`cx-caret${isCollapsed ? " collapsed" : ""}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="cx-group-name">{key}</span>
                    <span className="cx-group-count">{items.length}</span>
                    <span className="cx-group-mini">
                      {items.filter((i) => i.status !== "resolved").length > 0 && (
                        <span className="cx-group-open">{items.filter((i) => i.status !== "resolved").length} open</span>
                      )}
                    </span>
                  </button>
                  {!isCollapsed && (
                    <div className="cx-items">
                      {items.map((it) => (
                        <ItemRow
                          key={it.id}
                          it={it}
                          showClient={groupBy === "category"}
                          expanded={expanded === it.id}
                          onToggle={() => setExpanded(expanded === it.id ? null : it.id)}
                          canApprove={persona.caps.approve}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {groups.length === 0 && <div className="worklist-empty muted">No items match your search and filters.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function ItemRow({
  it,
  showClient,
  expanded,
  onToggle,
  canApprove,
}: {
  it: WorkItem;
  showClient: boolean;
  expanded: boolean;
  onToggle: () => void;
  canApprove: boolean;
}) {
  const km = ITEM_KIND_META[it.kind];
  const state = itemState(it);
  return (
    <div className={`cx-item${expanded ? " cx-item--open" : ""}`}>
      <button className={`cx-item-row${showClient ? " cx-item-row--wclient" : ""}`} onClick={onToggle}>
        <span className="cx-item-kind" style={{ color: km.color, background: km.tint }}>
          {it.kind === "document" ? <IconDoc size={12} /> : it.kind === "warning" ? <IconWarn size={12} /> : it.kind === "calculation" ? <IconSparkle size={12} /> : null}
          {km.label}
        </span>
        <span className="cx-item-title">{it.title}</span>
        {showClient && <span className="cx-item-client muted">{it.client}</span>}
        {it.aiConfidence !== undefined ? <ConfidenceBadge value={it.aiConfidence} showBar={false} /> : <span />}
        <span className="cx-item-state">
          <StateTag state={state} />
        </span>
        <span className="cx-item-assignee muted">{it.assignee}</span>
      </button>
      {expanded && (
        <div className="cx-item-detail">
          <p>{it.detail}</p>
          <div className="cx-item-meta">
            <span>Client: <b>{it.client}</b></span>
            <span>Category: <b>{it.category}</b></span>
            <span>Updated {it.updatedDaysAgo === 0 ? "today" : `${it.updatedDaysAgo}d ago`}</span>
            {it.amount !== undefined && <span>Amount: <b className="mono">${it.amount.toLocaleString()}</b></span>}
            <Link className="cx-item-link" to={`/returns/${it.returnId}${it.relatedFieldId ? `?tab=review&field=${it.relatedFieldId}` : ""}`}>
              Open on {it.client}’s return <IconArrowRight size={12} />
            </Link>
          </div>
          {/* Same state, different power depending on who you are (05 × 08):
              a reviewer gets a live control where everyone else gets a badge. */}
          {state === "needs_approval" && (
            <div className="cx-item-act">
              <Affordance state="needs_approval" canAct={canApprove} onAct={() => {}}>
                {canApprove ? "Approve this item" : "Waiting on a reviewer’s approval"}
              </Affordance>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SummaryStat({ value, label, tone, icon }: { value: number; label: string; tone?: string; icon?: React.ReactNode }) {
  return (
    <div className={`cx-sum cx-sum--${tone ?? "neutral"}`}>
      <div className="cx-sum-val">
        {value}
        {icon}
      </div>
      <div className="cx-sum-label">{label}</div>
    </div>
  );
}

function toggle<T>(set: Set<T>, v: T): Set<T> {
  const n = new Set(set);
  n.has(v) ? n.delete(v) : n.add(v);
  return n;
}
