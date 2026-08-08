import { useEffect, useRef, useState } from "react";
import type { ReturnField } from "../types";
import { AFFORDANCE } from "../lib/affordance";
import { fmtValue } from "../lib/format";
import { confidenceBand } from "../lib/ai";
import { StateIcon } from "./Affordance";
import { IconWarn, IconInfo } from "./icons";

interface Props {
  field: ReturnField;
  selected?: boolean;
  onOpenTrace: (field: ReturnField) => void;
  onCommitEdit: (id: string, newValue: number) => void;
}

/**
 * The single interactive-value primitive (Challenge 08).
 * One component renders every affordance state with a consistent
 * treatment: colored marker + value styling + the right cursor +
 * the right click behaviour. Editable fields flip to an inline input.
 */
export function AffordanceValue({ field, selected, onOpenTrace, onCommitEdit }: Props) {
  const meta = AFFORDANCE[field.state];
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(field.value));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const lowConf = field.confidence !== undefined && confidenceBand(field.confidence) === "low";

  function handleClick() {
    if (meta.interaction === "edit") {
      setDraft(String(field.value));
      setEditing(true);
    } else if (meta.interaction === "readonly") {
      // no-op; the reason shows via title tooltip
    } else {
      onOpenTrace(field);
    }
  }

  function commit() {
    const n = Number(draft.replace(/[^0-9.-]/g, ""));
    if (!Number.isNaN(n)) onCommitEdit(field.id, n);
    setEditing(false);
  }

  if (editing) {
    return (
      <span className="afv afv--editable afv--editing">
        <span className="afv-dollar">$</span>
        <input
          ref={inputRef}
          className="afv-input mono"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") setEditing(false);
          }}
          inputMode="decimal"
          aria-label={`Edit ${field.label}`}
        />
      </span>
    );
  }

  const title =
    meta.interaction === "readonly"
      ? field.lockReason
      : meta.interaction === "edit"
      ? "Click to edit"
      : `Click to trace · ${meta.label}`;

  return (
    <button
      type="button"
      className={`afv afv--${field.state}${selected ? " afv--selected" : ""}${lowConf ? " afv--lowconf" : ""}`}
      style={{ cursor: meta.cursor }}
      onClick={handleClick}
      title={title}
      aria-label={`${field.label}: ${fmtValue(field.value, field.format)} — ${meta.label}. ${title ?? ""}`}
    >
      {field.flag && (
        <span className={`afv-flag afv-flag--${field.flag.level}`} aria-hidden>
          {field.flag.level === "warn" ? <IconWarn size={12} /> : <IconInfo size={12} />}
        </span>
      )}
      <span className="afv-num mono">{fmtValue(field.value, field.format)}</span>
      <span className="afv-mark" aria-hidden>
        <StateIcon state={field.state} />
      </span>
    </button>
  );
}

