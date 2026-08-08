/* ============================================================
   Complexity Made Navigable (Challenge 09).
   A deterministically-generated dataset of a few hundred items for
   one return, so search / filter / hierarchy / progressive disclosure
   get tested against real volume rather than a handful of demo rows.
   ============================================================ */

import type { FieldState } from "../types";

export type ItemKind = "document" | "question" | "calculation" | "warning" | "note";
export type ItemStatus = "resolved" | "open" | "needs_review" | "waiting_client";

export interface WorkItem {
  id: string;
  kind: ItemKind;
  title: string;
  category: string; // grouping bucket (e.g. "Income", "Deductions")
  status: ItemStatus;
  aiConfidence?: number;
  assignee: "Preparer" | "Reviewer" | "Client";
  updatedDaysAgo: number;
  detail: string;
  amount?: number;
  /** which client/return this item belongs to (firm-wide attribution) */
  client: string;
  returnId: string;
  /** cross-links to other objects (Challenge 04) */
  relatedFieldId?: string;
  relatedDocName?: string;
}

/** Map a work item onto the shared affordance system (Challenge 08), so the
 *  same six states mean the same thing here as they do on the return. */
export function itemState(it: WorkItem): FieldState {
  if (it.status === "resolved") return "verified";
  if (it.status === "needs_review") return "needs_approval";
  if (it.status === "waiting_client") return "locked"; // blocked on someone else — nobody here can act
  if (it.kind === "calculation") return "calculated";
  if (it.aiConfidence !== undefined) return "ai_unverified";
  return "editable";
}

/** Items are firm-wide work, spread across clients. More complex
 *  entities (businesses, trusts) carry more items than a simple 1040. */
const ITEM_CLIENTS: { name: string; returnId: string; weight: number }[] = [
  { name: "Delgado Bakery LLC", returnId: "ret-delgado", weight: 6 },
  { name: "Brightpath Design Co.", returnId: "ret-brightpath", weight: 5 },
  { name: "Northgate Rentals LP", returnId: "ret-northgate", weight: 4 },
  { name: "Summit Ventures Trust", returnId: "ret-summit", weight: 4 },
  { name: "Marcus Chen", returnId: "ret-chen", weight: 2 },
  { name: "Ada Okonkwo", returnId: "ret-okonkwo", weight: 2 },
  { name: "Sofia Vega", returnId: "ret-vega", weight: 2 },
  { name: "Priya Nandakumar", returnId: "ret-priya", weight: 1 },
];
const WEIGHTED_CLIENTS = ITEM_CLIENTS.flatMap((c) => Array(c.weight).fill(c));

const CATEGORIES = [
  "Income",
  "Deductions",
  "Credits",
  "Business income (Sch. C)",
  "Investments",
  "Real estate",
  "Retirement",
  "Health care",
  "State & local",
  "Identity & filing",
];

const KIND_TEMPLATES: Record<ItemKind, string[]> = {
  document: [
    "W-2 from {org}",
    "1099-INT from {org}",
    "1099-DIV from {org}",
    "1099-NEC from {org}",
    "1098 mortgage statement — {org}",
    "Brokerage statement — {org}",
    "K-1 from {org}",
    "Receipt bundle — {org}",
    "Bank statement — {org}",
    "Property tax bill — {org}",
  ],
  question: [
    "Did you have any foreign accounts with {org}?",
    "Confirm home-office square footage for {org}",
    "Any dependents added or removed this year?",
    "Did you make estimated payments to {org}?",
    "Confirm business use % of vehicle for {org}",
    "Did you receive any digital-asset income from {org}?",
    "Any energy-efficient home improvements via {org}?",
  ],
  calculation: [
    "Depreciation schedule — {org} asset",
    "QBI deduction on {org} income",
    "Capital gain/loss netting — {org}",
    "Self-employment tax on {org}",
    "AMT preference check — {org}",
    "Mortgage interest limitation — {org}",
  ],
  warning: [
    "Withholding looks low vs. {org} income",
    "Possible duplicate document from {org}",
    "Deduction for {org} exceeds typical range",
    "Missing basis on {org} sale",
    "{org} 1099 not yet matched to a return line",
  ],
  note: [
    "Client called re: {org} — see summary",
    "Prior-year carryforward from {org}",
    "Reviewer comment on {org} treatment",
    "Follow up with {org} before filing",
  ],
};

const ORGS = [
  "Acme Robotics", "Northwind Traders", "First Meridian Bank", "Vantage Index Funds",
  "Cascade Home Lending", "Brightline Consulting", "Summit Realty", "Oakwood Partners",
  "Harbor Point LLC", "Cedar Grove Trust", "Meridian Health", "BlueSky Energy",
  "Delta Freight", "Ironclad Storage", "Riverside Dental", "Peak Ventures",
  "Lumen Studios", "Granite Supply", "Willow Creek Farms", "Copper Mountain Co.",
];

const STATUSES: ItemStatus[] = ["resolved", "open", "needs_review", "waiting_client"];
const KINDS: ItemKind[] = ["document", "question", "calculation", "warning", "note"];
const ASSIGNEES: WorkItem["assignee"][] = ["Preparer", "Reviewer", "Client"];

// simple seeded PRNG so the dataset is identical on every load
function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function generateItems(count = 220): WorkItem[] {
  const rng = makeRng(20260806);
  const items: WorkItem[] = [];
  for (let i = 0; i < count; i++) {
    const kind = i < 6 ? "document" : pick(rng, KINDS); // ensure some docs up front
    const org = pick(rng, ORGS);
    const title = pick(rng, KIND_TEMPLATES[kind]).replace("{org}", org);
    // weight statuses: warnings skew open, notes skew resolved
    let status: ItemStatus;
    if (kind === "warning") status = pick(rng, ["open", "needs_review", "open", "resolved"] as ItemStatus[]);
    else if (kind === "note") status = pick(rng, ["resolved", "resolved", "open"] as ItemStatus[]);
    else status = pick(rng, STATUSES);

    const hasConf = kind === "document" || kind === "calculation" || kind === "warning";
    const owner = pick(rng, WEIGHTED_CLIENTS);
    items.push({
      id: `item-${i + 1}`,
      kind,
      title,
      category: pick(rng, CATEGORIES),
      status,
      aiConfidence: hasConf ? 0.62 + rng() * 0.37 : undefined,
      assignee: status === "waiting_client" ? "Client" : pick(rng, ASSIGNEES),
      updatedDaysAgo: Math.floor(rng() * 45),
      amount: kind === "document" || kind === "calculation" ? Math.round(rng() * 40000) : undefined,
      client: owner.name,
      returnId: owner.returnId,
      detail:
        kind === "warning"
          ? "GreenGrowth AI flagged this for a human to confirm before the return is finalized."
          : kind === "question"
          ? "Client questionnaire item. Answer feeds directly into the return."
          : "Extracted and linked to the return. Open to trace or edit.",
      relatedDocName: kind === "document" ? title.replace(/^.*?— /, "").replace(/ from /, " · ") : org,
      // only the fully-built return (Priya) has real return lines to link to
      relatedFieldId: owner.returnId === "ret-priya" && hasConf ? (i % 2 === 0 ? "f-8" : "f-1a") : undefined,
    });
  }
  return items;
}

export const ITEM_KIND_META: Record<ItemKind, { label: string; color: string; tint: string }> = {
  document: { label: "Document", color: "var(--brand)", tint: "var(--brand-tint)" },
  question: { label: "Question", color: "var(--calc)", tint: "var(--calc-tint)" },
  calculation: { label: "Calculation", color: "var(--ai)", tint: "var(--ai-tint)" },
  warning: { label: "Warning", color: "var(--danger)", tint: "var(--danger-tint)" },
  note: { label: "Note", color: "var(--locked)", tint: "var(--locked-tint)" },
};

export const ITEM_STATUS_META: Record<ItemStatus, { label: string; color: string }> = {
  resolved: { label: "Resolved", color: "var(--verified)" },
  open: { label: "Open", color: "var(--approval)" },
  needs_review: { label: "Needs review", color: "var(--ai)" },
  waiting_client: { label: "Waiting on client", color: "var(--danger)" },
};
