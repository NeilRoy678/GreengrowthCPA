/* ============================================================
   Domain types for the GreenCPA prototype.
   Everything here is mock-shaped but modeled the way a real
   traceability + affordance system would need it.
   ============================================================ */

/** The affordance state of a single value on a return.
 *  This is the heart of Challenge 08 — one enum drives the whole
 *  visual language for "what can I do with this number?" */
export type FieldState =
  | "ai_unverified" // AI extracted it, a human has not confirmed it yet
  | "verified" // a human has reviewed & confirmed the AI value
  | "editable" // a plain input a preparer can type into freely
  | "needs_approval" // changed/flagged value waiting on a reviewer's sign-off
  | "calculated" // derived from other fields; not directly editable
  | "locked"; // read-only (e.g. filed, or system-controlled)

export type ConfidenceBand = "high" | "medium" | "low";

export interface SourceRegion {
  /** id of the document this value was pulled from */
  docId: string;
  /** page index (1-based) within that document */
  page: number;
  /** human label for the exact spot, e.g. "Box 1 — Wages, tips" */
  regionLabel: string;
  /** the raw text the AI OCR'd at that spot */
  rawText: string;
  /** bounding box as % of the page, for the highlight overlay */
  bbox: { x: number; y: number; w: number; h: number };
}

/** One step in a calculation chain, e.g. "W-2 (Acme) Box 1  →  62,400.00". */
export interface TraceInput {
  label: string;
  value: number;
  source?: SourceRegion;
}

export interface FieldTrace {
  /** plain-language description of what the AI did to produce the value */
  method: string;
  /** the inputs that feed the value (1 for a direct extraction, N for a sum) */
  inputs: TraceInput[];
  /** optional formula string shown in the calculation panel */
  formula?: string;
}

export interface ReturnField {
  id: string;
  /** IRS line reference, e.g. "1a" */
  line: string;
  label: string;
  /** current numeric value shown on the return */
  value: number;
  state: FieldState;
  confidence?: number; // 0..1, present when AI touched it
  trace?: FieldTrace;
  /** AI's short rationale — the "why" for Challenge 10 */
  aiRationale?: string;
  /** why a locked/calculated field can't be edited */
  lockReason?: string;
  /** flag surfaced by the AI that the human should look at */
  flag?: { level: "warn" | "info"; message: string };
  section: string; // grouping header on the return
  format?: "currency" | "number";
}

export interface SourceDoc {
  id: string;
  name: string;
  kind: "W-2" | "1099-INT" | "1099-DIV" | "1099-NEC" | "1098" | "1095-A" | "K-1" | "Receipt";
  issuer: string;
  pages: number;
  uploadedBy: string;
  uploadedOn: string;
}

export type ReturnStatus =
  | "not_started"
  | "gathering"
  | "in_prep"
  | "in_review"
  | "client_action"
  | "ready"
  | "filed";

export interface TaxReturn {
  id: string;
  client: string;
  entity: "Individual" | "Business" | "Trust";
  formType: string; // e.g. "1040", "1120-S"
  year: number;
  status: ReturnStatus;
  preparer: string;
  reviewer: string;
  dueDate: string; // ISO
  /** who the ball is with right now */
  owner: "You" | "Client" | "Reviewer" | "Preparer";
  /** short reason it might be urgent, used by the ranker */
  blocked?: string;
  clientWaitingDays?: number;
  estValue?: number; // refund/balance, for flavor
  fields?: ReturnField[]; // only the "hero" return is fully populated
  openItems: number;
  aiFlags: number; // count of low-confidence / warning fields
}

export type Role = "Preparer" | "Manager";
