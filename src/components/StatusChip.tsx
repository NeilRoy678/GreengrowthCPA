import type { ReturnStatus } from "../types";
import { statusLabel } from "../lib/format";

const DOT: Record<ReturnStatus, string> = {
  not_started: "#9aa4a0",
  gathering: "#2563c9",
  in_prep: "#b6741a",
  in_review: "#6b4df0",
  client_action: "#cf4436",
  ready: "#12855f",
  filed: "#0b6a4d",
};

export function StatusChip({ status }: { status: ReturnStatus }) {
  return (
    <span className={`chip status--${status}`}>
      <span className="dot" style={{ background: DOT[status] }} />
      {statusLabel(status)}
    </span>
  );
}
