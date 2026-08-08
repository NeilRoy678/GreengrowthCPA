import type { ReactNode } from "react";
import type { FieldState } from "../types";
import { AFFORDANCE } from "../lib/affordance";
import { IconSparkle, IconCheckSeal, IconPencil, IconLock, IconSigma, IconStamp } from "./icons";

/* ============================================================
   The affordance system, decoupled from tax lines (Challenge 08).

   The six states describe WHO MAY ACT on a piece of data and HOW —
   which is just as true of a questionnaire answer or a work item as
   it is of a number on a 1040. Everything here reads from the single
   AFFORDANCE map, so every surface that uses these speaks the same
   visual language and the legend can never drift from reality.
   ============================================================ */

export function StateIcon({ state, size = 13 }: { state: FieldState; size?: number }) {
  switch (state) {
    case "ai_unverified":
      return <IconSparkle size={size} />;
    case "verified":
      return <IconCheckSeal size={size} />;
    case "editable":
      return <IconPencil size={size} />;
    case "needs_approval":
      return <IconStamp size={size} />;
    case "calculated":
      return <IconSigma size={size} />;
    case "locked":
      return <IconLock size={size} />;
  }
}

/** Compact read-only pill. Used in legends and anywhere a state needs naming. */
export function StateTag({ state, size }: { state: FieldState; size?: number }) {
  const meta = AFFORDANCE[state];
  return (
    <span
      className="state-tag"
      style={{ color: meta.color, background: meta.tint, borderColor: `color-mix(in srgb, ${meta.color} 30%, transparent)` }}
    >
      <StateIcon state={state} size={size ?? 12} />
      {meta.label}
    </span>
  );
}

interface AffordanceProps {
  state: FieldState;
  children: ReactNode;
  /** Click behaviour. Omit for a non-interactive surface. */
  onAct?: () => void;
  /** Role gate (Challenge 05 × 08): when false the same state renders inert —
   *  a reviewer sees an actionable control where a preparer sees a badge. */
  canAct?: boolean;
  /** Overrides the generated tooltip. */
  title?: string;
  className?: string;
}

/**
 * Generic affordance shell: wraps ANY content in a state's visual language
 * (colour, tint, marker icon, cursor) and routes interaction accordingly.
 * `AffordanceValue` is a thin specialisation of this for return lines.
 */
export function Affordance({ state, children, onAct, canAct = true, title, className }: AffordanceProps) {
  const meta = AFFORDANCE[state];
  const interactive = canAct && !!onAct && meta.interaction !== "readonly";

  const tip =
    title ??
    (!canAct
      ? `${meta.label} — you don't have permission to act on this`
      : interactive
      ? meta.interaction === "edit"
        ? "Click to edit"
        : meta.interaction === "approve"
        ? "Click to approve"
        : "Click to trace"
      : meta.label);

  const style = {
    color: meta.color,
    background: meta.tint,
    borderColor: `color-mix(in srgb, ${meta.color} 28%, transparent)`,
    cursor: interactive ? meta.cursor : "default",
  } as const;

  const cls = `afd afd--${state}${interactive ? " afd--interactive" : ""}${className ? ` ${className}` : ""}`;

  if (!interactive) {
    return (
      <span className={cls} style={style} title={tip}>
        <span className="afd-body">{children}</span>
        <span className="afd-mark" aria-hidden>
          <StateIcon state={state} />
        </span>
      </span>
    );
  }

  return (
    <button type="button" className={cls} style={style} onClick={onAct} title={tip}>
      <span className="afd-body">{children}</span>
      <span className="afd-mark" aria-hidden>
        <StateIcon state={state} />
      </span>
    </button>
  );
}
