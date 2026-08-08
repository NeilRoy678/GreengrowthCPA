import type { FieldState } from "../types";

/* ============================================================
   Single source of truth for the affordance system (Challenge 08).
   Both the interactive fields and the legend read from this map, so
   the visual language can NEVER drift between "the key" and "the thing".
   ============================================================ */

export interface AffordanceMeta {
  label: string;
  short: string;
  color: string; // css var
  tint: string; // css var
  /** what the user can do with it */
  interaction: "trace" | "edit" | "approve" | "readonly";
  /** one-line explanation for the legend */
  meaning: string;
  cursor: "pointer" | "text" | "not-allowed";
}

export const AFFORDANCE: Record<FieldState, AffordanceMeta> = {
  ai_unverified: {
    label: "AI-extracted",
    short: "AI",
    color: "var(--ai)",
    tint: "var(--ai-tint)",
    interaction: "trace",
    meaning: "Pulled from a document by AI, not yet human-reviewed. Click to trace it to the source.",
    cursor: "pointer",
  },
  verified: {
    label: "Verified",
    short: "Verified",
    color: "var(--verified)",
    tint: "var(--verified-tint)",
    interaction: "trace",
    meaning: "A person reviewed the AI value and confirmed it. Click to see the source and who signed off.",
    cursor: "pointer",
  },
  editable: {
    label: "Editable",
    short: "Edit",
    color: "var(--brand)",
    tint: "var(--brand-tint)",
    interaction: "edit",
    meaning: "A preparer can type directly into this field. Click to edit.",
    cursor: "text",
  },
  needs_approval: {
    label: "Needs approval",
    short: "Approve",
    color: "var(--approval)",
    tint: "var(--approval-tint)",
    interaction: "approve",
    meaning: "A change or AI recommendation waiting on a reviewer's sign-off before it locks in.",
    cursor: "pointer",
  },
  calculated: {
    label: "Calculated",
    short: "Calc",
    color: "var(--calc)",
    tint: "var(--calc-tint)",
    interaction: "trace",
    meaning: "Derived from other lines. Not directly editable — click to see the formula and inputs.",
    cursor: "pointer",
  },
  locked: {
    label: "Locked",
    short: "Locked",
    color: "var(--locked)",
    tint: "var(--locked-tint)",
    interaction: "readonly",
    meaning: "Read-only and system- or filing-controlled. Hover to see why it can't be changed here.",
    cursor: "not-allowed",
  },
};

export const AFFORDANCE_ORDER: FieldState[] = [
  "ai_unverified",
  "verified",
  "needs_approval",
  "editable",
  "calculated",
  "locked",
];
