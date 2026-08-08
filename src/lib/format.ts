export function currency(n: number, opts: { sign?: boolean } = {}): string {
  const s = Math.abs(n).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  if (opts.sign && n < 0) return `(${s})`;
  return s;
}

export function currencyCents(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function fmtValue(n: number, format?: "currency" | "number"): string {
  if (format === "number") return n.toLocaleString("en-US");
  return currency(n);
}

const STATUS_LABELS: Record<string, string> = {
  not_started: "Not started",
  gathering: "Gathering docs",
  in_prep: "In preparation",
  in_review: "In review",
  client_action: "Client action needed",
  ready: "Ready to file",
  filed: "Filed",
};

export function statusLabel(s: string): string {
  return STATUS_LABELS[s] ?? s;
}

/** Parse a "YYYY-MM-DD" string as a LOCAL date (avoids the UTC
 *  off-by-one that `new Date("2026-08-12")` causes in western zones). */
export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function shortDate(iso: string): string {
  return parseLocalDate(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function dueLabel(days: number): string {
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days}d`;
}
