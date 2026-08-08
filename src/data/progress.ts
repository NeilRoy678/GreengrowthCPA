/* ============================================================
   Return Status & Progress (Challenge 06).
   One canonical set of stages so a client and a staff member read
   the exact same picture. The client sees plain milestones; staff
   see the same timeline with extra internal detail.
   ============================================================ */

export type StageKey =
  | "gathering"
  | "in_prep"
  | "in_review"
  | "client_action"
  | "ready"
  | "filed";

export interface Stage {
  key: StageKey;
  /** what the client sees */
  clientLabel: string;
  /** what staff see */
  staffLabel: string;
  clientDesc: string;
}

/** The fixed, ordered pipeline every return moves through. */
export const STAGES: Stage[] = [
  { key: "gathering", clientLabel: "Documents", staffLabel: "Gathering documents", clientDesc: "We collect everything needed to prepare your return." },
  { key: "in_prep", clientLabel: "Preparation", staffLabel: "In preparation", clientDesc: "Your preparer builds the return from your documents." },
  { key: "in_review", clientLabel: "Review", staffLabel: "In review", clientDesc: "A second CPA checks the work before anything is finalized." },
  { key: "client_action", clientLabel: "Your review", staffLabel: "Awaiting client", clientDesc: "We need something from you before we can continue." },
  { key: "ready", clientLabel: "Ready to file", staffLabel: "Ready to file", clientDesc: "Everything's approved and ready to submit to the IRS." },
  { key: "filed", clientLabel: "Filed", staffLabel: "Filed", clientDesc: "Your return has been submitted. You're all set." },
];

export interface TimelineEvent {
  stage: StageKey;
  title: string;
  by: string;
  daysAgo: number;
  internal?: boolean; // hidden from clients
}

/** Event history for the hero return. `daysAgo` drives ordering. */
export const heroTimeline: TimelineEvent[] = [
  { stage: "gathering", title: "Return opened for tax year 2025", by: "Jordan Reyes", daysAgo: 20 },
  { stage: "gathering", title: "6 documents uploaded & auto-classified by AI", by: "GreenGrowth AI", daysAgo: 18 },
  { stage: "in_prep", title: "Preparation started", by: "Jordan Reyes", daysAgo: 12 },
  { stage: "in_prep", title: "AI extracted 7 values from source documents", by: "GreenGrowth AI", daysAgo: 12 },
  { stage: "in_prep", title: "Ordinary dividends verified against 1099-DIV", by: "Alan Okafor", daysAgo: 6, internal: true },
  { stage: "in_prep", title: "Itemized-deduction switch flagged for reviewer approval", by: "Jordan Reyes", daysAgo: 2, internal: true },
];

/** Maps a return's current status to its stage index, and describes the
 *  single "what's next / who owns it / what's blocking" summary. */
export interface ProgressSummary {
  currentIndex: number;
  nextAction: string;
  owner: "You" | "Your preparer" | "Reviewer" | "Client";
  blocker?: string;
}

export function progressFor(status: string, side: "client" | "firm"): ProgressSummary {
  const idx = STAGES.findIndex((s) => s.key === status);
  const currentIndex = idx < 0 ? 1 : idx;
  switch (status) {
    case "in_review":
      return {
        currentIndex,
        nextAction:
          side === "client"
            ? "Your CPA is reviewing the return. We’ll reach out if we need anything."
            : "Reviewer to approve the itemized-deduction switch, then confirm the low-confidence consulting figure.",
        owner: side === "client" ? "Your preparer" : "Reviewer",
        blocker: "One AI value (consulting income) is low-confidence and needs confirmation.",
      };
    case "client_action":
      return {
        currentIndex,
        nextAction: side === "client" ? "Upload your HSA year-end statement (1099-SA)." : "Waiting on the client to upload a missing document.",
        owner: "Client",
        blocker: "Missing document blocks completion.",
      };
    case "ready":
      return { currentIndex, nextAction: side === "client" ? "We’ll file after your final okay." : "Final review, then e-file.", owner: side === "client" ? "Your preparer" : "You" };
    case "filed":
      return { currentIndex, nextAction: "Nothing needed — your return is filed.", owner: "You" };
    default:
      return { currentIndex, nextAction: "Preparation in progress.", owner: "Your preparer" };
  }
}
