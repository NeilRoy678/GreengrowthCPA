import { useEffect } from "react";
import { clientDocsFor } from "../../data/documents";
import { useCrumbs, usePersona } from "../../components/AppShell";
import { IconDoc, IconCheck, IconWarn, IconSparkle } from "../../components/icons";

/* Client-facing document view. Deliberately simpler than the firm's
   220-item workspace (Challenge 09) — the client sees only their own
   documents and what's still requested, not internal complexity.
   The list is scoped to their return, so a business client sees business
   paperwork rather than an individual's W-2s. */
export function ClientDocuments() {
  const { persona } = usePersona();
  const { setCrumbs } = useCrumbs();
  const docs = clientDocsFor(persona.ownReturnId ?? "");
  const isBusiness = persona.roleId === "client_business";

  useEffect(() => {
    setCrumbs([{ label: "Home", to: "/" }, { label: "My documents" }]);
    return () => setCrumbs([]);
  }, [setCrumbs]);

  return (
    <div className="container client-wrap">
      <h1 className="dash-hello">Your documents</h1>
      <p className="dash-sub muted">Everything you’ve shared, plus anything we still need.</p>

      {/* upload affordance */}
      <div className="upload-zone">
        <IconDoc size={22} />
        <div>
          <b>Drop files here or click to upload</b>
          <span className="muted">
            {isBusiness
              ? " — payroll returns, invoices, bank statements. We’ll read and sort them automatically."
              : " — W-2s, 1099s, receipts. We’ll read and sort them automatically."}
          </span>
        </div>
        <button className="btn btn-primary btn-sm">Choose files</button>
      </div>

      {/* requested / outstanding */}
      {docs.needed.length > 0 && (
        <div className="card client-docsec">
          <div className="rail-h">
            <IconWarn size={14} /> Still needed <span className="rail-count">{docs.needed.length}</span>
          </div>
          {docs.needed.map((n) => (
            <div className="cdoc cdoc--needed" key={n.name}>
              <span className="cdoc-icon">
                <IconWarn size={14} />
              </span>
              <span className="cdoc-name">{n.name}</span>
              <span className="cdoc-status">{n.note}</span>
              <button className="btn btn-sm btn-primary">Upload</button>
            </div>
          ))}
        </div>
      )}

      {/* received */}
      <div className="card client-docsec">
        <div className="rail-h">
          <IconCheck size={14} /> Received &amp; processed <span className="rail-count">{docs.received.length}</span>
        </div>
        {docs.received.map((d) => (
          <div className="cdoc" key={d.name}>
            <span className="cdoc-icon cdoc-icon--ok">
              <IconCheck size={14} />
            </span>
            <span className="cdoc-kind">{d.kind}</span>
            <span className="cdoc-name">{d.name}</span>
            <span className="cdoc-ai muted">
              <IconSparkle size={11} /> Auto-read by AI
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
