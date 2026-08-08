import type { ReturnField } from "../types";
import { currencyCents } from "./format";

/* ============================================================
   Makes "calculated" fields genuinely calculated (Challenges 01 & 08).
   Any edit to a source/leaf line cascades through the derived lines so
   the affordance system never lies: if a value says it's derived from
   others, it really is. Runs on load and after every mutation.
   ============================================================ */

/** 2025 single-filer brackets (approximate, for the demo). */
function tax2025Single(taxable: number): number {
  const brackets: [number, number][] = [
    [0, 0.1],
    [11925, 0.12],
    [48475, 0.22],
    [103350, 0.24],
    [197300, 0.32],
    [250525, 0.35],
    [626350, 0.37],
  ];
  let tax = 0;
  for (let i = 0; i < brackets.length; i++) {
    const [floor, rate] = brackets[i];
    const ceil = brackets[i + 1]?.[0] ?? Infinity;
    if (taxable > floor) tax += (Math.min(taxable, ceil) - floor) * rate;
    else break;
  }
  return Math.round(tax);
}

const money = (n: number) => currencyCents(n).replace("$", "");

export function recompute(fields: ReturnField[]): ReturnField[] {
  const by = new Map(fields.map((f) => [f.id, { ...f }]));
  const val = (id: string) => by.get(id)?.value ?? 0;

  // Line 10 — ½ self-employment tax on consulting income (Line 8)
  const seDeduction = Math.round(val("f-8") * 0.9235 * 0.153 * 0.5);
  patch("f-10", seDeduction, `${money(val("f-8"))} × 0.9235 × 15.3% × 50% ≈ ${money(seDeduction)}`, [
    { label: "Line 8 — Consulting income", value: val("f-8") },
  ]);

  // Line 9 — total income
  const totalIncome = val("f-1a") + val("f-2b") + val("f-3b") + val("f-8");
  patch(
    "f-9",
    totalIncome,
    `${money(val("f-1a"))} + ${money(val("f-2b"))} + ${money(val("f-3b"))} + ${money(val("f-8"))} = ${money(totalIncome)}`,
    [
      { label: "Line 1a — Wages", value: val("f-1a") },
      { label: "Line 2b — Taxable interest", value: val("f-2b") },
      { label: "Line 3b — Ordinary dividends", value: val("f-3b") },
      { label: "Line 8 — Consulting income", value: val("f-8") },
    ]
  );

  // Line 11 — AGI
  const agi = val("f-9") - val("f-10");
  patch("f-11", agi, `${money(val("f-9"))} − ${money(val("f-10"))} = ${money(agi)}`, [
    { label: "Line 9 — Total income", value: val("f-9") },
    { label: "Line 10 — Adjustments", value: val("f-10") },
  ]);

  // Line 15 — taxable income (Line 12 deductions is human/AI-controlled, not derived)
  const taxable = Math.max(0, val("f-11") - val("f-12"));
  patch("f-15", taxable, `${money(val("f-11"))} − ${money(val("f-12"))} = ${money(taxable)}`, [
    { label: "Line 11 — AGI", value: val("f-11") },
    { label: "Line 12 — Deductions", value: val("f-12") },
  ]);

  // Line 16 — tax from tables
  const tax = tax2025Single(val("f-15"));
  patch("f-16", tax, `table(${money(val("f-15"))}, filing: single) = ${money(tax)}`, [
    { label: "Line 15 — Taxable income", value: val("f-15") },
  ]);

  // Line 33 — total payments
  const payments = val("f-25") + val("f-26") + val("f-26b");
  patch(
    "f-33",
    payments,
    `${money(val("f-25"))} + ${money(val("f-26"))} + ${money(val("f-26b"))} = ${money(payments)}`,
    [
      { label: "Line 25 — Withholding", value: val("f-25") },
      { label: "Line 26 — Estimated payments", value: val("f-26") },
      { label: "Line 26b — Prior-year credit", value: val("f-26b") },
    ]
  );

  // Line 37 — amount owed (positive) / refund (negative)
  const owe = val("f-16") - val("f-33");
  patch("f-37", owe, `${money(val("f-16"))} − ${money(val("f-33"))} = ${money(owe)}`, [
    { label: "Line 16 — Tax", value: val("f-16") },
    { label: "Line 33 — Total payments", value: val("f-33") },
  ]);

  return fields.map((f) => by.get(f.id) ?? f);

  function patch(id: string, value: number, formula: string, inputs: { label: string; value: number }[]) {
    const f = by.get(id);
    if (!f || !f.trace) return;
    by.set(id, { ...f, value, trace: { ...f.trace, formula, inputs } });
  }
}
