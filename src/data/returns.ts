import type { ReturnField, ReturnStatus, TaxReturn } from "../types";

/* ============================================================
   The hero return — Priya Nandakumar, 2025 Form 1040.
   Every numeric line is modeled so the traceability chain
   (Challenge 01) and the affordance states (Challenge 08) have
   real variety to prove themselves against. Values are internally
   consistent so the calculated lines actually add up.
   ============================================================ */

const heroFields: ReturnField[] = [
  // ---------- INCOME ----------
  {
    id: "f-1a",
    line: "1a",
    label: "Wages, salaries, tips",
    section: "Income",
    value: 124900,
    state: "ai_unverified",
    confidence: 0.98,
    format: "currency",
    aiRationale:
      "Both W-2s were read cleanly and their Box 1 figures summed. The total matches the year-to-date on the final pay stub within $0.",
    trace: {
      method: "Summed Box 1 (Wages) across 2 W-2 forms",
      formula: "88,500.00 + 36,400.00 = 124,900.00",
      inputs: [
        {
          label: "W-2 · Acme Robotics Inc. · Box 1",
          value: 88500,
          source: {
            docId: "doc-w2-acme",
            page: 1,
            regionLabel: "Box 1 — Wages, tips, other comp.",
            rawText: "88,500.00",
            bbox: { x: 4, y: 30, w: 44, h: 9 },
          },
        },
        {
          label: "W-2 · Northwind Traders LLC · Box 1",
          value: 36400,
          source: {
            docId: "doc-w2-northwind",
            page: 1,
            regionLabel: "Box 1 — Wages, tips, other comp.",
            rawText: "36,400.00",
            bbox: { x: 4, y: 30, w: 44, h: 9 },
          },
        },
      ],
    },
  },
  {
    id: "f-2b",
    line: "2b",
    label: "Taxable interest",
    section: "Income",
    value: 1284,
    state: "ai_unverified",
    confidence: 0.99,
    format: "currency",
    aiRationale: "Directly transcribed from Box 1 of the single 1099-INT on file. High-contrast scan, exact match.",
    trace: {
      method: "Extracted Box 1 (Interest income) from 1099-INT",
      inputs: [
        {
          label: "1099-INT · First Meridian Bank · Box 1",
          value: 1284,
          source: {
            docId: "doc-1099int-first",
            page: 1,
            regionLabel: "Box 1 — Interest income",
            rawText: "1,284.00",
            bbox: { x: 52, y: 24, w: 44, h: 9 },
          },
        },
      ],
    },
  },
  {
    id: "f-3a",
    line: "3a",
    label: "Qualified dividends",
    section: "Income",
    value: 2140,
    state: "ai_unverified",
    confidence: 0.88,
    format: "currency",
    aiRationale:
      "Read from Box 1b of the 1099-DIV. The scan is slightly faint in this box, so it's flagged for a quick human glance.",
    flag: { level: "info", message: "Faint scan in Box 1b — worth a quick visual check against the source." },
    trace: {
      method: "Extracted Box 1b (Qualified dividends) from 1099-DIV",
      inputs: [
        {
          label: "1099-DIV · Vantage Index Funds · Box 1b",
          value: 2140,
          source: {
            docId: "doc-1099div-vanguard",
            page: 1,
            regionLabel: "Box 1b — Qualified dividends",
            rawText: "2,140.00",
            bbox: { x: 52, y: 36, w: 44, h: 9 },
          },
        },
      ],
    },
  },
  {
    id: "f-3b",
    line: "3b",
    label: "Ordinary dividends",
    section: "Income",
    value: 3905,
    state: "verified",
    confidence: 0.97,
    format: "currency",
    aiRationale: "Extracted from Box 1a of the 1099-DIV and confirmed by A. Okafor on Mar 3.",
    trace: {
      method: "Extracted Box 1a (Total ordinary dividends) from 1099-DIV",
      inputs: [
        {
          label: "1099-DIV · Vantage Index Funds · Box 1a",
          value: 3905,
          source: {
            docId: "doc-1099div-vanguard",
            page: 1,
            regionLabel: "Box 1a — Total ordinary dividends",
            rawText: "3,905.00",
            bbox: { x: 52, y: 24, w: 44, h: 9 },
          },
        },
      ],
    },
  },
  {
    id: "f-8",
    line: "8",
    label: "Additional income — consulting (Sch. 1)",
    section: "Income",
    value: 18750,
    state: "ai_unverified",
    confidence: 0.72,
    format: "currency",
    aiRationale:
      "Read from Box 1 of the 1099-NEC. The middle digit is ambiguous on the scan — it reads as either 18,750 or 13,750 — and no second document corroborates the amount.",
    flag: {
      level: "warn",
      message: "Low confidence. The source digit is ambiguous (8 vs 3) and uncorroborated. Confirm before filing.",
    },
    trace: {
      method: "Extracted Box 1 (Nonemployee compensation) from 1099-NEC",
      inputs: [
        {
          label: "1099-NEC · Brightline Consulting · Box 1",
          value: 18750,
          source: {
            docId: "doc-1099nec-consult",
            page: 1,
            regionLabel: "Box 1 — Nonemployee compensation",
            rawText: "1?,750.00",
            bbox: { x: 52, y: 30, w: 44, h: 9 },
          },
        },
      ],
    },
  },
  {
    id: "f-9",
    line: "9",
    label: "Total income",
    section: "Income",
    value: 148839,
    state: "calculated",
    format: "currency",
    lockReason: "Automatically summed from Lines 1a, 2b, 3b and Schedule 1 income. Edit the source lines to change it.",
    trace: {
      method: "Sum of all income lines",
      formula: "124,900 + 1,284 + 3,905 + 18,750 = 148,839",
      inputs: [
        { label: "Line 1a — Wages", value: 124900 },
        { label: "Line 2b — Taxable interest", value: 1284 },
        { label: "Line 3b — Ordinary dividends", value: 3905 },
        { label: "Line 8 — Consulting income", value: 18750 },
      ],
    },
  },

  // ---------- ADJUSTMENTS & DEDUCTIONS ----------
  {
    id: "f-10",
    line: "10",
    label: "Adjustments to income (Sch. 1)",
    section: "Adjustments & Deductions",
    value: 1325,
    state: "calculated",
    format: "currency",
    lockReason:
      "Deductible portion of self-employment tax, computed from the consulting income on Line 8. Recomputes if Line 8 changes.",
    trace: {
      method: "½ of self-employment tax on Line 8 consulting income",
      formula: "18,750 × 0.9235 × 15.3% × 50% ≈ 1,325",
      inputs: [{ label: "Line 8 — Consulting income", value: 18750 }],
    },
  },
  {
    id: "f-11",
    line: "11",
    label: "Adjusted gross income",
    section: "Adjustments & Deductions",
    value: 147514,
    state: "calculated",
    format: "currency",
    lockReason: "Total income (Line 9) minus adjustments (Line 10).",
    trace: {
      method: "Line 9 − Line 10",
      formula: "148,839 − 1,325 = 147,514",
      inputs: [
        { label: "Line 9 — Total income", value: 148839 },
        { label: "Line 10 — Adjustments", value: 1325 },
      ],
    },
  },
  {
    id: "f-12",
    line: "12",
    label: "Itemized deductions (Sch. A)",
    section: "Adjustments & Deductions",
    value: 15900,
    state: "needs_approval",
    confidence: 0.96,
    format: "currency",
    aiRationale:
      "Itemizing ($15,900) beats the $15,000 standard deduction, so the AI recommends switching. Because that changes the filing approach, it needs a reviewer's approval before it's locked in.",
    flag: {
      level: "info",
      message: "Switches this return from the standard deduction to itemized — reviewer approval required.",
    },
    trace: {
      method: "Sum of Schedule A items (mortgage interest + capped SALT)",
      formula: "9,180 (mortgage interest) + 6,720 (state & local taxes) = 15,900",
      inputs: [
        {
          label: "1098 · Cascade Home Lending · Box 1",
          value: 9180,
          source: {
            docId: "doc-1098-mortgage",
            page: 1,
            regionLabel: "Box 1 — Mortgage interest received",
            rawText: "9,180.00",
            bbox: { x: 52, y: 26, w: 44, h: 9 },
          },
        },
        { label: "State & local taxes (capped at 10k)", value: 6720 },
      ],
    },
  },
  {
    id: "f-15",
    line: "15",
    label: "Taxable income",
    section: "Adjustments & Deductions",
    value: 131614,
    state: "calculated",
    format: "currency",
    lockReason: "AGI (Line 11) minus deductions (Line 12).",
    trace: {
      method: "Line 11 − Line 12",
      formula: "147,514 − 15,900 = 131,614",
      inputs: [
        { label: "Line 11 — AGI", value: 147514 },
        { label: "Line 12 — Deductions", value: 15900 },
      ],
    },
  },

  // ---------- TAX & PAYMENTS ----------
  {
    id: "f-16",
    line: "16",
    label: "Tax",
    section: "Tax & Payments",
    value: 24800,
    state: "calculated",
    format: "currency",
    lockReason: "Computed from the 2025 tax tables on taxable income (Line 15). System-controlled.",
    trace: {
      method: "2025 tax tables applied to taxable income",
      formula: "table(131,614, filing: single) = 24,800",
      inputs: [{ label: "Line 15 — Taxable income", value: 131614 }],
    },
  },
  {
    id: "f-25",
    line: "25",
    label: "Federal income tax withheld",
    section: "Tax & Payments",
    value: 19340,
    state: "ai_unverified",
    confidence: 0.98,
    format: "currency",
    aiRationale: "Summed Box 2 (federal tax withheld) from both W-2s. Both boxes scanned cleanly.",
    trace: {
      method: "Summed Box 2 (Federal tax withheld) across 2 W-2 forms",
      formula: "14,200.00 + 5,140.00 = 19,340.00",
      inputs: [
        {
          label: "W-2 · Acme Robotics Inc. · Box 2",
          value: 14200,
          source: {
            docId: "doc-w2-acme",
            page: 1,
            regionLabel: "Box 2 — Federal income tax withheld",
            rawText: "14,200.00",
            bbox: { x: 52, y: 30, w: 44, h: 9 },
          },
        },
        {
          label: "W-2 · Northwind Traders LLC · Box 2",
          value: 5140,
          source: {
            docId: "doc-w2-northwind",
            page: 1,
            regionLabel: "Box 2 — Federal income tax withheld",
            rawText: "5,140.00",
            bbox: { x: 52, y: 30, w: 44, h: 9 },
          },
        },
      ],
    },
  },
  {
    id: "f-26",
    line: "26",
    label: "2025 estimated tax payments",
    section: "Tax & Payments",
    value: 4000,
    state: "editable",
    format: "currency",
    aiRationale: undefined,
  },
  {
    id: "f-26b",
    line: "26b",
    label: "Prior-year overpayment applied",
    section: "Tax & Payments",
    value: 500,
    state: "locked",
    format: "currency",
    lockReason: "Carried forward from the filed 2024 return. Locked — change it on the originating return.",
  },
  {
    id: "f-33",
    line: "33",
    label: "Total payments",
    section: "Tax & Payments",
    value: 23840,
    state: "calculated",
    format: "currency",
    lockReason: "Sum of withholding (Line 25), estimated payments (Line 26) and prior-year credit (Line 26b).",
    trace: {
      method: "Sum of all payments & credits",
      formula: "19,340 + 4,000 + 500 = 23,840",
      inputs: [
        { label: "Line 25 — Withholding", value: 19340 },
        { label: "Line 26 — Estimated payments", value: 4000 },
        { label: "Line 26b — Prior-year credit", value: 500 },
      ],
    },
  },
  {
    id: "f-37",
    line: "37",
    label: "Amount you owe",
    section: "Tax & Payments",
    value: 960,
    state: "calculated",
    format: "currency",
    lockReason: "Tax (Line 16) minus total payments (Line 33).",
    trace: {
      method: "Line 16 − Line 33",
      formula: "24,800 − 23,840 = 960",
      inputs: [
        { label: "Line 16 — Tax", value: 24800 },
        { label: "Line 33 — Total payments", value: 23840 },
      ],
    },
  },
];

/* ============================================================
   The worklist — a batch of returns with varied status, ownership,
   and urgency. The dashboard ranker (data/priority.ts) runs real
   logic against this mock set (Challenge 07).
   ============================================================ */

const heroReturns: TaxReturn[] = [
  {
    id: "ret-priya",
    client: "Priya Nandakumar",
    entity: "Individual",
    formType: "1040",
    year: 2025,
    status: "in_prep",
    preparer: "You",
    reviewer: "A. Okafor",
    dueDate: "2026-08-12",
    owner: "You",
    estValue: -594,
    openItems: 3,
    aiFlags: 2,
    clientWaitingDays: 0,
    fields: heroFields,
  },
  {
    id: "ret-delgado",
    client: "Delgado Bakery LLC",
    entity: "Business",
    formType: "1120-S",
    year: 2025,
    status: "in_review",
    preparer: "You",
    reviewer: "A. Okafor",
    dueDate: "2026-08-08",
    owner: "You",
    estValue: 4120,
    openItems: 1,
    aiFlags: 3,
    blocked: "AI flagged 3 low-confidence figures on the depreciation schedule",
  },
  {
    id: "ret-chen",
    client: "Marcus Chen",
    entity: "Individual",
    formType: "1040",
    year: 2025,
    status: "client_action",
    preparer: "You",
    reviewer: "A. Okafor",
    dueDate: "2026-08-20",
    owner: "Client",
    estValue: 2300,
    openItems: 2,
    aiFlags: 0,
    clientWaitingDays: 6,
    blocked: "Waiting on the client to upload a missing 1099-B",
  },
  {
    id: "ret-okonkwo",
    client: "Ada Okonkwo",
    entity: "Individual",
    formType: "1040",
    year: 2025,
    status: "in_prep",
    preparer: "You",
    reviewer: "R. Alvarez",
    dueDate: "2026-08-07",
    owner: "You",
    estValue: -1580,
    openItems: 4,
    aiFlags: 1,
  },
  {
    id: "ret-summit",
    client: "Summit Ventures Trust",
    entity: "Trust",
    formType: "1041",
    year: 2025,
    status: "gathering",
    preparer: "You",
    reviewer: "A. Okafor",
    dueDate: "2026-09-15",
    owner: "Client",
    estValue: 0,
    openItems: 7,
    aiFlags: 0,
    clientWaitingDays: 2,
  },
  {
    id: "ret-liu",
    client: "Grace Liu",
    entity: "Individual",
    formType: "1040",
    year: 2025,
    status: "ready",
    preparer: "You",
    reviewer: "A. Okafor",
    dueDate: "2026-08-25",
    owner: "You",
    estValue: 5400,
    openItems: 0,
    aiFlags: 0,
  },
  {
    id: "ret-brightpath",
    client: "Brightpath Design Co.",
    entity: "Business",
    formType: "1120",
    year: 2025,
    status: "in_prep",
    preparer: "J. Mercer",
    reviewer: "You",
    dueDate: "2026-08-10",
    owner: "Reviewer",
    estValue: -8900,
    openItems: 2,
    aiFlags: 4,
    blocked: "Reviewer sign-off needed on foreign tax credit",
  },
  {
    id: "ret-santos",
    client: "Elena Santos",
    entity: "Individual",
    formType: "1040",
    year: 2025,
    status: "client_action",
    preparer: "You",
    reviewer: "R. Alvarez",
    dueDate: "2026-08-30",
    owner: "Client",
    estValue: 1100,
    openItems: 3,
    aiFlags: 0,
    clientWaitingDays: 11,
    blocked: "Client questionnaire incomplete for 14 days",
  },
  {
    id: "ret-northgate",
    client: "Northgate Rentals LP",
    entity: "Business",
    formType: "1065",
    year: 2025,
    status: "in_review",
    preparer: "J. Mercer",
    reviewer: "You",
    dueDate: "2026-08-09",
    owner: "Reviewer",
    estValue: 0,
    openItems: 1,
    aiFlags: 2,
  },
  {
    id: "ret-park",
    client: "Daniel Park",
    entity: "Individual",
    formType: "1040",
    year: 2025,
    status: "not_started",
    preparer: "You",
    reviewer: "A. Okafor",
    dueDate: "2026-10-01",
    owner: "You",
    estValue: 0,
    openItems: 5,
    aiFlags: 0,
  },
  {
    id: "ret-whitfield",
    client: "Whitfield Family Trust",
    entity: "Trust",
    formType: "1041",
    year: 2025,
    status: "filed",
    preparer: "You",
    reviewer: "A. Okafor",
    dueDate: "2026-07-30",
    owner: "You",
    estValue: 780,
    openItems: 0,
    aiFlags: 0,
  },
  {
    id: "ret-jordan-personal",
    client: "Jordan Reyes (personal)",
    entity: "Individual",
    formType: "1040",
    year: 2025,
    status: "in_prep",
    preparer: "R. Alvarez",
    reviewer: "A. Okafor",
    dueDate: "2026-09-20",
    owner: "Preparer",
    estValue: 1240,
    openItems: 2,
    aiFlags: 0,
  },
  {
    id: "ret-vega",
    client: "Sofia Vega",
    entity: "Individual",
    formType: "1040",
    year: 2025,
    status: "in_prep",
    preparer: "You",
    reviewer: "R. Alvarez",
    dueDate: "2026-08-14",
    owner: "You",
    estValue: -450,
    openItems: 2,
    aiFlags: 1,
  },
];

/* ============================================================
   Scale (Challenge 07).
   The thirteen returns above are hand-authored — they carry the demo
   narrative (the hero 1040, the multi-role personal return, the named
   clients the items dataset links back to). Everything below is
   deterministically generated so the dashboard's ranking, filtering
   and search are exercised against a real firm's volume rather than a
   handful of tidy rows.
   ============================================================ */

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(rng: () => number, arr: T[]): T => arr[Math.floor(rng() * arr.length)];

const FIRST = ["Amara","Grace","Marcus","Elena","Dmitri","Yusuf","Chloe","Rafael","Nadia","Owen","Priti","Tomas","Iris","Hassan","Lena","Bea","Caleb","Rosa","Kenji","Maya","Victor","Simone","Andre","Talia","Ravi","Joan","Felix","Nora","Emeka","Sofia","Peter","Ines","Gustavo","Wren","Malik","Delphine","Arun","Cora","Sven","Anika"];
const LAST = ["Okonkwo","Whitfield","Delacroix","Nakamura","Osei","Fontaine","Barros","Lindqvist","Mwangi","Castellano","Petrov","Ferreira","Haddad","Novak","Ashworth","Villanueva","Bergman","Sandoval","Ibrahim","Kowalski","Mensah","Rinaldi","Thorne","Aguilar","Sørensen","Baptiste","Cheng","Duarte","Egan","Farrow"];
const BIZ_A = ["Copper","Harbor","Ironwood","Lakeshore","Vantage","Silverbrook","Redstone","Alpine","Kestrel","Meridian","Foxglove","Granite","Tidewater","Juniper","Northgate","Cobalt","Willow Creek","Baypoint","Everline","Sablewood"];
const BIZ_B = ["Dental","Logistics","Creative","Holdings","Fabrication","Orchards","Automotive","Interiors","Diagnostics","Roofing","Provisions","Analytics","Outfitters","Veterinary","Bakery","Machining","Studios","Freight","Nursery","Consulting"];
const BIZ_SUFFIX = ["LLC","Inc.","Group","Partners","Co."];

const PREPARERS = ["You", "R. Alvarez", "J. Mercer", "Sam Rivera", "K. Osei", "T. Nakamura", "L. Fontaine"];
const REVIEWERS = ["A. Okafor", "R. Alvarez", "M. Delacroix"];

const STATUS_POOL: ReturnStatus[] = [
  "gathering","gathering",
  "in_prep","in_prep","in_prep","in_prep","in_prep",
  "in_review","in_review","in_review",
  "client_action","client_action",
  "ready",
  "filed","filed","filed",
  "not_started",
];
const BLOCKERS = [
  "Waiting on the client to upload a missing 1099",
  "Reviewer sign-off needed on a foreign tax credit",
  "AI flagged a low-confidence figure on the depreciation schedule",
  "Missing prior-year carryforward basis",
  "K-1 not yet received from the partnership",
  "Client hasn't confirmed the home-office square footage",
];

function generateReturns(count: number): TaxReturn[] {
  const rng = mulberry32(20250807);
  const out: TaxReturn[] = [];
  for (let i = 0; i < count; i++) {
    const isBiz = rng() < 0.38;
    const isTrust = !isBiz && rng() < 0.08;
    const client = isBiz
      ? `${pick(rng, BIZ_A)} ${pick(rng, BIZ_B)} ${pick(rng, BIZ_SUFFIX)}`
      : `${pick(rng, FIRST)} ${pick(rng, LAST)}`;
    const entity: TaxReturn["entity"] = isBiz ? "Business" : isTrust ? "Trust" : "Individual";
    const formType = isBiz ? pick(rng, ["1120-S", "1065", "1120"]) : isTrust ? "1041" : "1040";
    const status = pick(rng, STATUS_POOL);

    // due dates spread from just-overdue to a few months out
    const dayOffset = Math.floor(rng() * 120) - 6;
    const due = new Date(2026, 7, 6 + dayOffset);
    const dueDate = due.toISOString().slice(0, 10);

    const preparer = pick(rng, PREPARERS);
    let reviewer = pick(rng, REVIEWERS);
    if (reviewer === preparer) reviewer = "A. Okafor";

    const owner: TaxReturn["owner"] =
      status === "client_action" ? "Client" : status === "in_review" ? "Reviewer" : preparer === "You" ? "You" : "Preparer";

    const blocked = status !== "filed" && rng() < 0.18 ? pick(rng, BLOCKERS) : undefined;
    const aiFlags = status === "filed" ? 0 : Math.floor(rng() * rng() * 7);

    out.push({
      id: `ret-gen-${i + 1}`,
      client,
      entity,
      formType,
      year: 2025,
      status,
      preparer,
      reviewer,
      dueDate,
      owner,
      blocked,
      clientWaitingDays: status === "client_action" ? 1 + Math.floor(rng() * 20) : undefined,
      estValue: Math.round((rng() * 24000 - 8000) / 10) * 10,
      openItems: Math.floor(rng() * 14),
      aiFlags,
    });
  }
  return out;
}

/** Hand-authored demo returns first, then the generated book of work. */
export const returns: TaxReturn[] = [...heroReturns, ...generateReturns(148)];

export function getReturn(id: string): TaxReturn | undefined {
  return returns.find((r) => r.id === id);
}
