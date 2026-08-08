import { useState, useEffect } from "react";
import type { ReturnField } from "../types";
import { AFFORDANCE } from "../lib/affordance";
import { fmtValue, currencyCents } from "../lib/format";
import { confidenceBand, explainField } from "../lib/ai";
import { ConfidencePill } from "./ConfidenceBadge";
import { StateTag } from "./Affordance";
import { DocumentFacsimile } from "./DocumentFacsimile";
import { documents } from "../data/documents";
import { IconClose, IconSparkle, IconWarn, IconInfo, IconArrowRight, IconCheck, IconStamp, IconPencil, IconSigma, IconDoc, IconLock } from "./icons";

interface Props {
  field: ReturnField | null;
  perms?: { canEdit: boolean; canApprove: boolean };
  onClose: () => void;
  onVerify: (id: string) => void;
  onFlag: (id: string) => void;
  onCommitEdit: (id: string, v: number) => void;
}

/**
 * The source-trace + trust drawer.
 * Left column = the AI's reasoning, evidence chain, and correction
 * actions (Challenge 10). Right column = the exact source document with
 * the traced region highlighted (Challenge 01). Side-by-side, always.
 */
export function TracePanel({ field, perms, onClose, onVerify, onFlag, onCommitEdit }: Props) {
  const canEdit = perms?.canEdit ?? true;
  const canApprove = perms?.canApprove ?? true;
  const [activeInput, setActiveInput] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setActiveInput(0);
    setEditing(false);
    if (field) setDraft(String(field.value));
  }, [field]);

  if (!field) return null;

  const meta = AFFORDANCE[field.state];
  const inputs = field.trace?.inputs ?? [];
  const active = inputs[activeInput];
  const hasSource = !!active?.source;
  const isAI = field.confidence !== undefined;
  const band = field.confidence !== undefined ? confidenceBand(field.confidence) : null;
  const advice = field.confidence !== undefined ? explainField(field.confidence) : null;

  const sourcedInputs = inputs.filter((i) => i.source);

  function commit() {
    const n = Number(draft.replace(/[^0-9.-]/g, ""));
    if (!Number.isNaN(n)) onCommitEdit(field!.id, n);
    setEditing(false);
  }

  return (
    <>
      <div className="trace-scrim" onClick={onClose} />
      <aside className="trace" role="dialog" aria-label={`Source trace for ${field.label}`}>
        {/* header */}
        <div className="trace-top">
          <div className="eyebrow" style={{ color: meta.color }}>
            {isAI ? "AI value · source trace" : field.state === "calculated" ? "Calculated value · trace" : "Value details"}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <IconClose size={17} />
          </button>
        </div>

        {/* field summary */}
        <div className="trace-field">
          <div className="trace-field-line">Line {field.line}</div>
          <div className="trace-field-name">{field.label}</div>
          <div className="trace-field-row">
            <span className="trace-field-val mono">{fmtValue(field.value, field.format)}</span>
            <StateTag state={field.state} />
            {field.confidence !== undefined && <ConfidencePill value={field.confidence} />}
          </div>
        </div>

        <div className="trace-body">
          {/* LEFT — reasoning + evidence + actions */}
          <div className="trace-info">
            {/* what the AI did */}
            {(isAI || field.trace) && (
              <section className="trace-sec">
                <h4 className="trace-h">
                  {isAI ? <IconSparkle size={14} className="ai-ink" /> : <IconSigma size={14} />}
                  {isAI ? "What GreenGrowth AI did" : "How this was computed"}
                </h4>
                <p className="trace-method">{field.trace?.method}</p>
                {field.aiRationale && <p className="trace-rationale">{field.aiRationale}</p>}
              </section>
            )}

            {/* uncertainty — only when it matters (10: don't overload) */}
            {band && band !== "high" && advice?.uncertainty && (
              <div className={`trace-uncertain trace-uncertain--${band}`}>
                <IconWarn size={15} />
                <div>
                  <b>{band === "low" ? "Low confidence — please confirm" : "Medium confidence"}</b>
                  <p>{advice.uncertainty}</p>
                </div>
              </div>
            )}

            {/* flag */}
            {field.flag && (
              <div className={`trace-flag trace-flag--${field.flag.level}`}>
                {field.flag.level === "warn" ? <IconWarn size={15} /> : <IconInfo size={15} />}
                <span>{field.flag.message}</span>
              </div>
            )}

            {/* evidence / calculation chain */}
            <section className="trace-sec">
              <h4 className="trace-h">
                <IconDoc size={14} /> {inputs.length > 1 ? "Evidence & calculation" : "Evidence"}
              </h4>

              <div className="chain">
                {inputs.map((inp, i) => {
                  const doc = inp.source ? documents[inp.source.docId] : null;
                  const selectable = !!inp.source;
                  return (
                    <button
                      key={i}
                      className={`chain-row${i === activeInput && selectable ? " chain-row--active" : ""}${
                        selectable ? " chain-row--link" : ""
                      }`}
                      onClick={() => selectable && setActiveInput(i)}
                    >
                      <div className="chain-main">
                        <div className="chain-label">{inp.label}</div>
                        {inp.source && (
                          <div className="chain-src">
                            <IconDoc size={11} /> {doc?.name} · p.{inp.source.page} · {inp.source.regionLabel}
                          </div>
                        )}
                        {!inp.source && <div className="chain-src chain-src--derived">Derived from another line on this return</div>}
                      </div>
                      <div className="chain-val mono">{currencyCents(inp.value)}</div>
                      {selectable && <IconArrowRight size={13} className="chain-go" />}
                    </button>
                  );
                })}
              </div>

              {field.trace?.formula && (
                <div className="formula">
                  <span className="formula-label">Formula</span>
                  <code>{field.trace.formula}</code>
                </div>
              )}
            </section>

            {field.lockReason && (
              <div className="trace-lockreason">
                <IconInfo size={14} /> {field.lockReason}
              </div>
            )}
          </div>

          {/* RIGHT — the source document */}
          <div className="trace-doc">
            {hasSource ? (
              <>
                <div className="trace-doc-bar">
                  <span className="mono trace-doc-name">
                    {documents[active.source!.docId]?.name}
                  </span>
                  <span className="trace-doc-page">Page {active.source!.page}</span>
                </div>
                <div className="trace-doc-scroll">
                  <DocumentFacsimile docId={active.source!.docId} highlight={active.source!.regionLabel} />
                </div>
                <div className="trace-doc-foot">
                  <span className="muted">AI read at highlight:</span>{" "}
                  <span className="mono">“{active.source!.rawText}”</span>
                </div>
              </>
            ) : (
              <div className="trace-doc-empty">
                <IconSigma size={26} />
                <h4>Derived value — no single source</h4>
                <p>
                  This figure is calculated from other lines on the return. Each input above traces to its own source;
                  select a sourced line to view it, or open that line directly.
                </p>
                {sourcedInputs.length > 0 && (
                  <p className="muted" style={{ fontSize: 12 }}>
                    {sourcedInputs.length} of {inputs.length} inputs trace to a document.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* correction workflow (10) — sticky footer */}
        <div className="trace-actions">
          {editing ? (
            <div className="trace-edit">
              <span className="afv-dollar">$</span>
              <input
                autoFocus
                className="afv-input mono"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commit();
                  if (e.key === "Escape") setEditing(false);
                }}
                inputMode="decimal"
              />
              <button className="btn btn-sm" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button className="btn btn-sm btn-primary" onClick={commit}>
                Save correction
              </button>
            </div>
          ) : (
            <>
              <div className="trace-actions-hint">
                {advice?.suggestedAction === "accept" && "AI suggests: accept as-is."}
                {advice?.suggestedAction === "review" && "AI suggests: quick review, then accept."}
                {advice?.suggestedAction === "correct" && "AI suggests: verify against the source before accepting."}
                {!advice && field.state === "needs_approval" && "Awaiting reviewer approval."}
                {!advice && field.state === "calculated" && "Recomputes automatically from its inputs."}
                {!advice && field.state === "locked" && "This value is locked."}
              </div>
              <div className="trace-actions-btns">
                {canEdit && field.state !== "locked" && field.state !== "calculated" && (
                  <button className="btn btn-sm" onClick={() => setEditing(true)}>
                    <IconPencil size={13} /> Correct
                  </button>
                )}
                {field.state === "needs_approval" ? (
                  canApprove ? (
                    <button className="btn btn-sm btn-primary" onClick={() => onVerify(field.id)}>
                      <IconStamp size={13} /> Approve
                    </button>
                  ) : (
                    <span className="trace-perm-note">
                      <IconLock size={12} /> Needs a reviewer to approve
                    </span>
                  )
                ) : (
                  canEdit &&
                  field.state !== "verified" &&
                  field.state !== "locked" &&
                  field.state !== "calculated" && (
                    <>
                      <button className="btn btn-sm" onClick={() => onFlag(field.id)}>
                        <IconStamp size={13} /> Flag for reviewer
                      </button>
                      <button className="btn btn-sm btn-primary" onClick={() => onVerify(field.id)}>
                        <IconCheck size={13} /> Accept &amp; verify
                      </button>
                    </>
                  )
                )}
                {field.state === "verified" && (
                  <span className="trace-verified-note">
                    <IconCheck size={13} /> Verified
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
