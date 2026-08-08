import type { ReactNode } from "react";
import { documents } from "../data/documents";

/* ============================================================
   HTML facsimiles of the source documents (Challenge 01).
   Instead of real scans we render pixel-faithful IRS-style forms so
   the highlighted region lines up perfectly with the traced value.
   The box whose `region` matches `highlight` glows and scrolls in.
   ============================================================ */

function Box({
  code,
  label,
  value,
  region,
  highlight,
  wide,
  smudge,
}: {
  code?: string;
  label: string;
  value?: string;
  region?: string;
  highlight?: string;
  wide?: boolean;
  smudge?: boolean;
}) {
  const hit = region !== undefined && region === highlight;
  return (
    <div
      className={`fx-box${wide ? " fx-box--wide" : ""}${hit ? " fx-box--hit" : ""}`}
      data-region={region}
      ref={
        hit
          ? (el) => el?.scrollIntoView({ block: "center", behavior: "smooth" })
          : undefined
      }
    >
      <div className="fx-box-label">
        {code && <b>{code}</b>} {label}
      </div>
      {value !== undefined && (
        <div className={`fx-box-val mono${smudge ? " fx-smudge" : ""}`}>{value}</div>
      )}
      {hit && <span className="fx-hit-tag">Traced value</span>}
    </div>
  );
}

function FormFrame({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="fx">
      <div className="fx-head">
        <div>
          <div className="fx-title">{title}</div>
          <div className="fx-sub">{sub}</div>
        </div>
        <div className="fx-omb">OMB No. 1545-0008</div>
      </div>
      {children}
    </div>
  );
}

export function DocumentFacsimile({ docId, highlight }: { docId: string; highlight?: string }) {
  const doc = documents[docId];
  if (!doc) return <div className="muted" style={{ padding: 20 }}>Document not found.</div>;

  switch (doc.kind) {
    case "W-2":
      return (
        <FormFrame title="Form W-2 · Wage and Tax Statement" sub={`${doc.issuer} · Tax year 2025`}>
          <div className="fx-party">
            <div className="fx-party-label">Employer</div>
            <div className="fx-party-name">{doc.issuer}</div>
            <div className="fx-party-sub">EIN 84-27{docId.length}193 · 1200 Industrial Pkwy</div>
          </div>
          <div className="fx-grid">
            <Box code="1" label="Wages, tips, other comp." value={doc.id === "doc-w2-acme" ? "88,500.00" : "36,400.00"} region="Box 1 — Wages, tips, other comp." highlight={highlight} />
            <Box code="2" label="Federal income tax withheld" value={doc.id === "doc-w2-acme" ? "14,200.00" : "5,140.00"} region="Box 2 — Federal income tax withheld" highlight={highlight} />
            <Box code="3" label="Social security wages" value={doc.id === "doc-w2-acme" ? "88,500.00" : "36,400.00"} />
            <Box code="4" label="Social security tax withheld" value={doc.id === "doc-w2-acme" ? "5,487.00" : "2,256.80"} />
            <Box code="5" label="Medicare wages and tips" value={doc.id === "doc-w2-acme" ? "88,500.00" : "36,400.00"} />
            <Box code="6" label="Medicare tax withheld" value={doc.id === "doc-w2-acme" ? "1,283.25" : "527.80"} />
          </div>
          <div className="fx-party fx-party--emp">
            <div className="fx-party-label">Employee</div>
            <div className="fx-party-name">Priya Nandakumar</div>
            <div className="fx-party-sub">SSN ***-**-4417</div>
          </div>
        </FormFrame>
      );

    case "1099-INT":
      return (
        <FormFrame title="Form 1099-INT · Interest Income" sub={`${doc.issuer} · Tax year 2025`}>
          <div className="fx-party">
            <div className="fx-party-label">Payer</div>
            <div className="fx-party-name">{doc.issuer}</div>
            <div className="fx-party-sub">TIN 41-8802210</div>
          </div>
          <div className="fx-grid">
            <Box code="1" label="Interest income" value="1,284.00" region="Box 1 — Interest income" highlight={highlight} wide />
            <Box code="2" label="Early withdrawal penalty" value="0.00" />
            <Box code="4" label="Federal income tax withheld" value="0.00" />
          </div>
        </FormFrame>
      );

    case "1099-DIV":
      return (
        <FormFrame title="Form 1099-DIV · Dividends and Distributions" sub={`${doc.issuer} · Tax year 2025`}>
          <div className="fx-party">
            <div className="fx-party-label">Payer</div>
            <div className="fx-party-name">{doc.issuer}</div>
            <div className="fx-party-sub">TIN 27-5510098</div>
          </div>
          <div className="fx-grid">
            <Box code="1a" label="Total ordinary dividends" value="3,905.00" region="Box 1a — Total ordinary dividends" highlight={highlight} />
            <Box code="1b" label="Qualified dividends" value="2,140.00" region="Box 1b — Qualified dividends" highlight={highlight} />
            <Box code="2a" label="Total capital gain distr." value="612.00" />
            <Box code="3" label="Nondividend distributions" value="0.00" />
          </div>
        </FormFrame>
      );

    case "1098":
      return (
        <FormFrame title="Form 1098 · Mortgage Interest Statement" sub={`${doc.issuer} · Tax year 2025`}>
          <div className="fx-party">
            <div className="fx-party-label">Lender</div>
            <div className="fx-party-name">{doc.issuer}</div>
            <div className="fx-party-sub">Account ****-8841</div>
          </div>
          <div className="fx-grid">
            <Box code="1" label="Mortgage interest received" value="9,180.00" region="Box 1 — Mortgage interest received" highlight={highlight} wide />
            <Box code="2" label="Outstanding principal" value="284,500.00" />
            <Box code="5" label="Mortgage insurance premiums" value="0.00" />
          </div>
        </FormFrame>
      );

    case "1099-NEC":
      return (
        <FormFrame title="Form 1099-NEC · Nonemployee Compensation" sub={`${doc.issuer} · Tax year 2025`}>
          <div className="fx-party">
            <div className="fx-party-label">Payer</div>
            <div className="fx-party-name">{doc.issuer}</div>
            <div className="fx-party-sub">TIN 33-2019874</div>
          </div>
          <div className="fx-grid">
            <Box
              code="1"
              label="Nonemployee compensation"
              value="18,750.00"
              region="Box 1 — Nonemployee compensation"
              highlight={highlight}
              wide
              smudge
            />
            <Box code="4" label="Federal income tax withheld" value="0.00" />
          </div>
          <div className="fx-note">
            Scan quality: <b>low</b> — the second digit in Box 1 is degraded on the original.
          </div>
        </FormFrame>
      );

    default:
      return <div className="muted" style={{ padding: 20 }}>No preview available.</div>;
  }
}
