import { useMemo, useState } from "react";
import type { ReturnField, TaxReturn } from "../../types";
import { AffordanceValue } from "../AffordanceValue";
import { TracePanel } from "../TracePanel";
import { Legend, LegendStrip } from "../Legend";
import { DocumentFacsimile } from "../DocumentFacsimile";
import { documentList } from "../../data/documents";
import { confidenceBand } from "../../lib/ai";
import { useReturnStore } from "../../store/returnStore";
import { IconArrowRight, IconSparkle, IconDoc, IconClose, IconCheck, IconWarn, IconLock } from "../icons";

interface Perms {
  canEdit: boolean;
  canApprove: boolean;
}

/** The line-by-line return review (Challenges 01 · 08 · 10).
 *  Reads and writes the shared, persistent return store so verifications
 *  and approvals stick across roles and sessions. */
export function ReviewTab({ base, perms }: { base: TaxReturn; perms: Perms }) {
  const { getState, patchField } = useReturnStore();
  const fields = getState(base.id).fields;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [docViewer, setDocViewer] = useState<string | null>(null);
  const selected = fields.find((f) => f.id === selectedId) ?? null;

  const aiStats = useMemo(() => {
    const ai = fields.filter((f) => f.confidence !== undefined);
    return {
      total: ai.length,
      unverified: ai.filter((f) => f.state === "ai_unverified").length,
      low: ai.filter((f) => f.confidence !== undefined && confidenceBand(f.confidence) === "low").length,
      approvals: fields.filter((f) => f.state === "needs_approval").length,
      verified: ai.filter((f) => f.state === "verified").length,
    };
  }, [fields]);

  const onVerify = (fid: string) => patchField(base.id, fid, { state: "verified", flag: undefined });
  const onFlag = (fid: string) => patchField(base.id, fid, { state: "needs_approval" });
  const onCommitEdit = (fid: string, v: number) => {
    const f = fields.find((x) => x.id === fid);
    if (!f) return;
    const nextState = f.state === "editable" ? "editable" : "verified";
    patchField(base.id, fid, { value: v, state: nextState, flag: undefined });
  };

  const sections = groupBySection(fields);

  return (
    <>
      {/* AI trust banner (Challenge 10) */}
      <div className="ai-banner">
        <div className="ai-banner-icon">
          <IconSparkle size={18} />
        </div>
        <div className="ai-banner-text">
          <b>
            GreenGrowth AI extracted {aiStats.total} values from {documentList.length} source documents.
          </b>{" "}
          {aiStats.unverified > 0 ? (
            <>
              {aiStats.verified} verified · <span className="ai-banner-attn">{aiStats.unverified} still need review</span>
              {aiStats.low > 0 && <> · {aiStats.low} low-confidence</>}
              {aiStats.approvals > 0 && <> · {aiStats.approvals} awaiting approval</>}.
            </>
          ) : (
            <>All AI values reviewed. Nothing outstanding.</>
          )}
        </div>
        <div className="ai-banner-progress">
          <div className="ai-progress-track">
            <div className="ai-progress-fill" style={{ width: `${aiStats.total ? (aiStats.verified / aiStats.total) * 100 : 0}%` }} />
          </div>
          <span className="mono">
            {aiStats.verified}/{aiStats.total}
          </span>
        </div>
      </div>

      {!perms.canEdit && (
        <div className="perm-note">
          <IconLock size={14} />
          <span>
            You have <b>view &amp; trace</b> access on this return{perms.canApprove ? " and can approve flagged values" : ""}. Editing is
            reserved for the assigned preparer.
          </span>
        </div>
      )}

      <div className="review-grid">
        <main className="return-sheet card">
          <div className="return-sheet-top">
            <div>
              <div className="eyebrow">U.S. Individual Income Tax Return</div>
              <h3>Form {base.formType} · {base.year}</h3>
            </div>
            <Legend />
          </div>
          <div className="return-legendbar">
            <span className="muted" style={{ fontSize: 12, marginRight: 8 }}>
              States on this return:
            </span>
            <LegendStrip />
          </div>

          {sections.map(([section, fs]) => (
            <section className="return-section" key={section}>
              <div className="return-section-h">{section}</div>
              {fs.map((f) => (
                <div className={`return-row${selectedId === f.id ? " return-row--active" : ""}`} key={f.id}>
                  <span className="return-line mono">{f.line}</span>
                  <span className="return-label">
                    {f.label}
                    {f.flag && (
                      <span className={`return-row-flag return-row-flag--${f.flag.level}`}>
                        {f.flag.level === "warn" ? <IconWarn size={12} /> : null}
                        {f.flag.level === "warn" ? "Needs attention" : "Note"}
                      </span>
                    )}
                  </span>
                  <span className="return-value">
                    <AffordanceValue
                      field={f}
                      selected={selectedId === f.id}
                      onOpenTrace={(fld) => setSelectedId(fld.id)}
                      onCommitEdit={perms.canEdit ? onCommitEdit : () => {}}
                    />
                  </span>
                </div>
              ))}
            </section>
          ))}
        </main>

        <aside className="review-rail">
          <div className="rail-card card">
            <div className="rail-h">
              <IconSparkle size={14} className="ai-ink" /> AI review progress
            </div>
            <div className="rail-stats">
              <RailStat label="Verified" value={aiStats.verified} tone="verified" />
              <RailStat label="To review" value={aiStats.unverified} tone="ai" />
              <RailStat label="Approvals" value={aiStats.approvals} tone="approval" />
              <RailStat label="Low conf." value={aiStats.low} tone="danger" />
            </div>
            {aiStats.unverified === 0 && aiStats.approvals === 0 ? (
              <div className="rail-done">
                <IconCheck size={15} /> Everything reviewed — ready to move forward.
              </div>
            ) : (
              <p className="muted rail-hint">Click any highlighted number to trace and verify it.</p>
            )}
          </div>

          <div className="rail-card card">
            <div className="rail-h">
              <IconDoc size={14} /> Source documents <span className="rail-count">{documentList.length}</span>
            </div>
            <div className="rail-docs">
              {documentList.map((d) => (
                <button className="rail-doc" key={d.id} onClick={() => setDocViewer(d.id)}>
                  <span className="rail-doc-kind">{d.kind}</span>
                  <span className="rail-doc-name">{d.issuer}</span>
                  <IconArrowRight size={13} className="rail-doc-go" />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <TracePanel
        field={selected}
        perms={perms}
        onClose={() => setSelectedId(null)}
        onVerify={onVerify}
        onFlag={onFlag}
        onCommitEdit={onCommitEdit}
      />

      {docViewer && (
        <>
          <div className="trace-scrim" onClick={() => setDocViewer(null)} />
          <div className="doc-modal">
            <div className="doc-modal-top">
              <span className="mono">{documentList.find((d) => d.id === docViewer)?.name}</span>
              <button className="icon-btn" onClick={() => setDocViewer(null)} aria-label="Close">
                <IconClose size={17} />
              </button>
            </div>
            <div className="doc-modal-body">
              <DocumentFacsimile docId={docViewer} />
            </div>
          </div>
        </>
      )}
    </>
  );
}

function RailStat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={`rail-stat rail-stat--${tone}`}>
      <span className="rail-stat-val">{value}</span>
      <span className="rail-stat-label">{label}</span>
    </div>
  );
}

function groupBySection(fields: ReturnField[]): [string, ReturnField[]][] {
  const map = new Map<string, ReturnField[]>();
  for (const f of fields) {
    if (!map.has(f.section)) map.set(f.section, []);
    map.get(f.section)!.push(f);
  }
  return Array.from(map.entries());
}
