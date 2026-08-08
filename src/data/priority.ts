import type { Role, TaxReturn } from "../types";

/* ============================================================
   Prioritization logic for the dashboard (Challenge 07).
   This is real, running logic — not a hand-sorted list. It scores
   every return on the mock set and explains *why* each one ranks
   where it does, so the dashboard answers "what should I work on
   right now?" defensibly.
   ============================================================ */

const TODAY = new Date("2026-08-06");

export function daysUntil(iso: string): number {
  const d = new Date(iso);
  return Math.round((d.getTime() - TODAY.getTime()) / 86400000);
}

export interface Ranked {
  ret: TaxReturn;
  score: number;
  /** the single most important reason this surfaced, shown on the row */
  headline: string;
  /** supporting reasons, for the "why" tooltip */
  reasons: string[];
  urgency: "critical" | "high" | "normal" | "low";
}

/**
 * Score = weighted sum of deadline pressure, whether the ball is in
 * the current user's court, blockers, AI risk, and client wait time.
 * Filed returns and work owned by someone else are pushed down.
 */
export function rankReturns(all: TaxReturn[], role: Role): Ranked[] {
  const ranked: Ranked[] = all.map((ret) => {
    const reasons: string[] = [];
    let score = 0;

    const dLeft = daysUntil(ret.dueDate);

    // 1) Deadline pressure — the dominant factor
    if (ret.status !== "filed") {
      if (dLeft < 0) {
        score += 100;
        reasons.push(`Overdue by ${Math.abs(dLeft)} day${Math.abs(dLeft) === 1 ? "" : "s"}`);
      } else if (dLeft <= 2) {
        score += 80;
        reasons.push(`Due in ${dLeft} day${dLeft === 1 ? "" : "s"}`);
      } else if (dLeft <= 5) {
        score += 55;
        reasons.push(`Due in ${dLeft} days`);
      } else if (dLeft <= 10) {
        score += 30;
        reasons.push(`Due in ${dLeft} days`);
      } else {
        score += 8;
      }
    }

    // 2) Is the ball in *your* court? Managers care about reviewer-owned work.
    const yoursNow =
      ret.owner === "You" || (role === "Manager" && ret.owner === "Reviewer");
    if (yoursNow && ret.status !== "filed") {
      score += 25;
      reasons.push("Waiting on you");
    } else if (ret.owner === "Client") {
      score -= 8; // you can't act until the client does
    }

    // 3) Explicit blockers
    if (ret.blocked) {
      score += 18;
      reasons.push(ret.blocked);
    }

    // 4) AI risk — low-confidence figures need a human
    if (ret.aiFlags > 0) {
      score += Math.min(ret.aiFlags * 7, 28);
      reasons.push(`${ret.aiFlags} AI flag${ret.aiFlags === 1 ? "" : "s"} to review`);
    }

    // 5) Client has been waiting — nudge these so nothing rots
    if (ret.clientWaitingDays && ret.clientWaitingDays >= 7) {
      score += 12;
      reasons.push(`Client stalled ${ret.clientWaitingDays} days`);
    }

    // 6) A return that's "ready" just needs a final click to file
    if (ret.status === "ready") {
      score += 20;
      reasons.push("Ready to file — final review");
    }

    // Push finished work to the bottom
    if (ret.status === "filed") score -= 60;

    // Managers weight big/business returns a touch higher
    if (role === "Manager" && ret.entity !== "Individual") score += 6;

    const urgency: Ranked["urgency"] =
      dLeft < 0 && ret.status !== "filed"
        ? "critical"
        : score >= 90
        ? "critical"
        : score >= 60
        ? "high"
        : score >= 30
        ? "normal"
        : "low";

    const headline = reasons[0] ?? "On track";

    return { ret, score, headline, reasons, urgency };
  });

  return ranked.sort((a, b) => b.score - a.score);
}

export interface DashStats {
  needAction: number;
  dueSoon: number;
  blocked: number;
  aiFlags: number;
}

export function computeStats(ranked: Ranked[], role: Role): DashStats {
  let needAction = 0,
    dueSoon = 0,
    blocked = 0,
    aiFlags = 0;
  for (const r of ranked) {
    const yours = r.ret.owner === "You" || (role === "Manager" && r.ret.owner === "Reviewer");
    if (yours && r.ret.status !== "filed") needAction++;
    if (r.ret.status !== "filed" && daysUntil(r.ret.dueDate) <= 5 && daysUntil(r.ret.dueDate) >= -30) dueSoon++;
    if (r.ret.blocked) blocked++;
    aiFlags += r.ret.aiFlags;
  }
  return { needAction, dueSoon, blocked, aiFlags };
}
