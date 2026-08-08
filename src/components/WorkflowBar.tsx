import { useMemo, useState } from "react";
import type { ReturnField, ReturnStatus } from "../types";
import { useReturnStore } from "../store/returnStore";
import { IconCheck, IconArrowRight, IconStamp, IconWarn, IconLock } from "./icons";

interface Perms {
  canEdit: boolean;
  canApprove: boolean;
}

type StepState = "done" | "current" | "todo";

/** The interconnected workflow: preparer verifies & sends → reviewer approves → filed.
 *  One person's action changes what the next person sees and can do, wired through
 *  the shared store. Rendered as a pipeline so the hand-offs are legible at a glance. */
export function WorkflowBar({
  returnId,
  status,
  fields,
  perms,
  filedOn,
}: {
  returnId: string;
  status: ReturnStatus;
  fields: ReturnField[];
  perms: Perms;
  filedOn?: string;
}) {
  const { setStatus, fileReturn } = useReturnStore();
  const [filing, setFiling] = useState(false);

  const stats = useMemo(() => {
    const ai = fields.filter((f) => f.confidence !== undefined);
    const unverified = ai.filter((f) => f.state === "ai_unverified").length;
    const approvals = fields.filter((f) => f.state === "needs_approval").length;
    return { unverified, approvals };
  }, [fields]);

  const isFiled = status === "filed";
  const isReview = status === "in_review";
  const isPrep = !isFiled && !isReview;

  /* The two gates are deliberately different. A preparer only has to verify the
     AI's extractions — items flagged for approval are precisely WHY the return
     goes to review, so they must not block the hand-off. The reviewer's gate is
     the strict one: nothing unverified and nothing unapproved can be filed. */
  const readyToSend = perms.canEdit && isPrep && stats.unverified === 0;
  const readyToFile = perms.canApprove && isReview && stats.unverified === 0 && stats.approvals === 0;

  const send = () => readyToSend && setStatus(returnId, "in_review");
  const file = () => {
    if (!readyToFile) return;
    setFiling(true);
    setTimeout(() => {
      fileReturn(returnId);
      setFiling(false);
    }, 700);
  };

  const stepState = (i: number): StepState => {
    const currentIndex = isFiled ? 2 : isReview ? 1 : 0;
    return i < currentIndex ? "done" : i === currentIndex ? "current" : "todo";
  };

  /** Each step reports only the blocker it can actually clear. */
  const count = (n: number, noun: string) => `${n} ${noun}${n > 1 ? "s" : ""}`;
  const prepBlocker = stats.unverified
    ? `${count(stats.unverified, "value")} still ${stats.unverified > 1 ? "need" : "needs"} verifying`
    : null;
  const reviewBlocker = stats.approvals ? `${count(stats.approvals, "flagged value")} awaiting your approval` : null;

  return (
    <div className={`wf${isFiled ? " wf--complete" : ""}`}>
      <div className="wf-track">
        {/* ---- step 1 · preparation ---- */}
        <Step
          index={1}
          state={stepState(0)}
          title="Prepare & verify"
          owner="Preparer"
          detail={
            stepState(0) === "done"
              ? "All values verified and sent"
              : prepBlocker ??
                (stats.approvals
                  ? `Verified — ${count(stats.approvals, "item")} for the reviewer to approve`
                  : "Everything verified — ready to hand off")
          }
          blocked={!!prepBlocker && stepState(0) === "current"}
          action={
            isPrep && perms.canEdit ? (
              <button className="btn btn-primary wf-btn" onClick={send} disabled={!readyToSend}>
                Send to review <IconArrowRight size={14} />
              </button>
            ) : isPrep ? (
              <span className="wf-locked">
                <IconLock size={12} /> Only the preparer can send
              </span>
            ) : null
          }
        />

        <Connector done={stepState(0) === "done"} />

        {/* ---- step 2 · review ---- */}
        <Step
          index={2}
          state={stepState(1)}
          title="Review & sign off"
          owner="Reviewer"
          detail={
            stepState(1) === "todo"
              ? "Waiting on the preparer"
              : stepState(1) === "done"
              ? "Approved"
              : reviewBlocker ?? "Ready to approve and file"
          }
          blocked={!!reviewBlocker && stepState(1) === "current"}
          action={
            isReview && perms.canApprove ? (
              <button className="btn btn-primary wf-btn" onClick={file} disabled={!readyToFile || filing}>
                {filing ? (
                  <>
                    <span className="spin-mini" /> Filing…
                  </>
                ) : (
                  <>
                    <IconStamp size={14} /> Approve &amp; file
                  </>
                )}
              </button>
            ) : isReview ? (
              <span className="wf-locked">
                <IconLock size={12} /> Only a reviewer can sign off
              </span>
            ) : null
          }
        />

        <Connector done={stepState(1) === "done"} />

        {/* ---- step 3 · filed ---- */}
        <Step
          index={3}
          state={stepState(2)}
          title="Filed"
          owner="—"
          detail={
            isFiled
              ? filedOn
                ? `Filed ${new Date(filedOn).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                : "Filed"
              : "Not yet filed"
          }
        />
      </div>

      {/* one honest line about what's holding up whoever is looking */}
      {!isFiled && (isPrep ? prepBlocker : reviewBlocker) && (
        <div className="wf-note">
          <IconWarn size={13} />
          <span>
            <b>{isPrep ? prepBlocker : reviewBlocker}.</b> Open the Review tab and click any highlighted figure to trace
            and {isPrep ? "confirm" : "approve"} it.
          </span>
        </div>
      )}
    </div>
  );
}

function Step({
  index,
  state,
  title,
  owner,
  detail,
  action,
  blocked,
}: {
  index: number;
  state: StepState;
  title: string;
  owner: string;
  detail: string;
  action?: React.ReactNode;
  blocked?: boolean;
}) {
  return (
    <div className={`wf-step wf-step--${state}${blocked ? " wf-step--blocked" : ""}`}>
      <div className="wf-step-head">
        <span className="wf-dot">{state === "done" ? <IconCheck size={13} /> : index}</span>
        <span className="wf-step-titles">
          <span className="wf-step-title">{title}</span>
          {owner !== "—" && <span className="wf-step-owner">{owner}</span>}
        </span>
      </div>
      <div className="wf-step-detail">{detail}</div>
      {action && <div className="wf-step-action">{action}</div>}
    </div>
  );
}

function Connector({ done }: { done: boolean }) {
  return <span className={`wf-connector${done ? " wf-connector--done" : ""}`} aria-hidden />;
}
