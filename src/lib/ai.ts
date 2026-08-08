/* ============================================================
   Simulated AI service.
   In a real build this would call an extraction / reasoning model.
   Here it's a stub that returns plausible, deterministic fake JSON
   so the UI around trust (Challenge 10) is genuinely wired up.
   ============================================================ */

import type { ConfidenceBand } from "../types";

export function confidenceBand(c: number): ConfidenceBand {
  if (c >= 0.95) return "high";
  if (c >= 0.85) return "medium";
  return "low";
}

export function bandColor(band: ConfidenceBand): string {
  return band === "high"
    ? "var(--conf-high)"
    : band === "medium"
    ? "var(--conf-med)"
    : "var(--conf-low)";
}

export function bandLabel(band: ConfidenceBand): string {
  return band === "high" ? "High confidence" : band === "medium" ? "Medium confidence" : "Low confidence";
}

/** Shape a real model response might take. Kept intentionally small —
 *  Challenge 10 explicitly warns against dumping every technical detail. */
export interface AIExtraction {
  fieldId: string;
  value: number;
  confidence: number;
  method: string;
  evidence: { docId: string; page: number; region: string; snippet: string };
  rationale: string;
  uncertainty?: string;
  suggestedAction: "accept" | "review" | "correct";
}

/** A stub "explain this field" call. Deterministic so the demo is stable. */
export function explainField(confidence: number): {
  suggestedAction: AIExtraction["suggestedAction"];
  uncertainty?: string;
} {
  const band = confidenceBand(confidence);
  if (band === "high") return { suggestedAction: "accept" };
  if (band === "medium")
    return {
      suggestedAction: "review",
      uncertainty: "One digit on the source scan was slightly faint; the read is likely correct but worth a glance.",
    };
  return {
    suggestedAction: "correct",
    uncertainty:
      "The source figure could be read two ways and no second document corroborates it. Please confirm against the original.",
  };
}
