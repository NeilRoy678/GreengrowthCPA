import type { SourceDoc } from "../types";

/** Sample uploaded documents for the hero return (Priya Nandakumar, 2025 1040).
 *  These back the traceability chain (Challenge 01). The document viewer
 *  renders faithful HTML facsimiles keyed off `kind` rather than real scans. */
export const documents: Record<string, SourceDoc> = {
  "doc-w2-acme": {
    id: "doc-w2-acme",
    name: "W-2 — Acme Robotics Inc.",
    kind: "W-2",
    issuer: "Acme Robotics Inc.",
    pages: 1,
    uploadedBy: "Priya Nandakumar",
    uploadedOn: "2026-02-02",
  },
  "doc-w2-northwind": {
    id: "doc-w2-northwind",
    name: "W-2 — Northwind Traders LLC",
    kind: "W-2",
    issuer: "Northwind Traders LLC",
    pages: 1,
    uploadedBy: "Priya Nandakumar",
    uploadedOn: "2026-02-05",
  },
  "doc-1099int-first": {
    id: "doc-1099int-first",
    name: "1099-INT — First Meridian Bank",
    kind: "1099-INT",
    issuer: "First Meridian Bank",
    pages: 1,
    uploadedBy: "Priya Nandakumar",
    uploadedOn: "2026-02-05",
  },
  "doc-1099div-vanguard": {
    id: "doc-1099div-vanguard",
    name: "1099-DIV — Vantage Index Funds",
    kind: "1099-DIV",
    issuer: "Vantage Index Funds",
    pages: 2,
    uploadedBy: "Priya Nandakumar",
    uploadedOn: "2026-02-09",
  },
  "doc-1098-mortgage": {
    id: "doc-1098-mortgage",
    name: "1098 — Cascade Home Lending",
    kind: "1098",
    issuer: "Cascade Home Lending",
    pages: 1,
    uploadedBy: "Priya Nandakumar",
    uploadedOn: "2026-02-11",
  },
  "doc-1099nec-consult": {
    id: "doc-1099nec-consult",
    name: "1099-NEC — Brightline Consulting",
    kind: "1099-NEC",
    issuer: "Brightline Consulting",
    pages: 1,
    uploadedBy: "Priya Nandakumar",
    uploadedOn: "2026-02-14",
  },
};

export const documentList = Object.values(documents);

/* ---------------------------------------------------------------
   Client-facing document lists.
   A business client's paperwork looks nothing like an individual's,
   so the client portal shows the set that belongs to their return
   rather than one hardcoded list.
   --------------------------------------------------------------- */
export interface ClientDoc {
  kind: string;
  name: string;
}
export interface ClientDocSet {
  received: ClientDoc[];
  needed: { name: string; note: string }[];
}

export const clientDocsByReturn: Record<string, ClientDocSet> = {
  "ret-priya": {
    received: documentList.map((d) => ({ kind: d.kind, name: d.issuer })),
    needed: [{ name: "HSA year-end statement (1099-SA)", note: "Requested by your CPA" }],
  },
  "ret-delgado": {
    received: [
      { kind: "W-2", name: "Delgado Bakery LLC — officer wages" },
      { kind: "941", name: "Q1–Q4 payroll returns" },
      { kind: "Invoice", name: "Cascade Restaurant Supply — commercial oven" },
      { kind: "1099-K", name: "Card processor — Harborline Payments" },
      { kind: "Statement", name: "Business bank — 12 months" },
      { kind: "1120-S", name: "Prior-year return (2024)" },
      { kind: "Lease", name: "Storefront lease — Riverside Ave" },
    ],
    needed: [
      {
        name: "Date the new oven was placed in service",
        note: "Needed to finish the depreciation schedule",
      },
    ],
  },
};

export function clientDocsFor(returnId: string): ClientDocSet {
  return clientDocsByReturn[returnId] ?? { received: [], needed: [] };
}
