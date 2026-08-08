import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { FieldState } from "../../types";
import { usePersona, useOnboarding } from "../../components/AppShell";
import { Affordance, StateTag } from "../../components/Affordance";
import { Legend } from "../../components/Legend";
import { useReturnStore } from "../../store/returnStore";
import { getReturn } from "../../data/returns";
import { daysUntil } from "../../data/priority";
import { shortDate } from "../../lib/format";
import { onboardingSteps, uploadableDocs, questionnaire, clientTasksFor, type OnboardingStep, type StepStatus } from "../../data/onboarding";
import { STAGES, progressFor } from "../../data/progress";
import { threadsForReturn, visibleMessages } from "../../data/threads";
import { IconCheck, IconArrowRight, IconClock, IconWarn, IconDoc, IconClose, IconSparkle } from "../../components/icons";

/** Why the active step matters right now — ties urgency to the next action. */
const WHY_NOW: Record<string, string> = {
  upload: "We can’t start preparing your return until your documents are in.",
  questionnaire: "A few quick answers and your preparer can finalize everything.",
  review: "Last step — submit so your CPA can begin work.",
};

/* Where to Start + client status (Challenges 03 & 06).
   The onboarding is fully clickable, and it communicates BOTH progress
   (the ring / checklist) AND urgency (a live filing-deadline countdown
   tied to the next action). */
export function ClientHome() {
  const { persona } = usePersona();
  const { completed, complete: completeStep } = useOnboarding();
  const { liveStatus, setStatus } = useReturnStore();
  const [modal, setModal] = useState<null | "upload" | "questionnaire" | "review">(null);

  const complete = (id: string) => {
    completeStep(id);
    setModal(null);
    // submitting the packet hands the return to the preparer
    if (id === "review" && persona.ownReturnId) setStatus(persona.ownReturnId, "in_prep");
  };

  const onboardingDone = completed.includes("review");
  const name = persona.name.split(" ")[0];
  const ret = getReturn(persona.ownReturnId ?? "");
  const daysLeft = ret ? daysUntil(ret.dueDate) : null;

  if (onboardingDone)
    return (
      <ClientStatusHome
        name={name}
        returnStatus={liveStatus(persona.ownReturnId ?? "")}
        returnId={persona.ownReturnId ?? ""}
      />
    );

  const firstIncomplete = onboardingSteps.find((s) => !completed.includes(s.id))?.id;
  const statusOf = (id: string): StepStatus => (completed.includes(id) ? "done" : id === firstIncomplete ? "active" : "todo");
  const active = onboardingSteps.find((s) => statusOf(s.id) === "active");

  function openFor(id: OnboardingStep["id"]) {
    if (id === "upload") setModal("upload");
    else if (id === "questionnaire") setModal("questionnaire");
    else if (id === "review") setModal("review");
  }

  return (
    <div className="container client-wrap">
      {ret && daysLeft !== null && <DeadlineBanner daysLeft={daysLeft} dueDate={ret.dueDate} />}

      <div className="onb-hero card">
        <div className="onb-hero-left">
          <div className="eyebrow" style={{ color: "var(--brand)" }}>Welcome to GreenGrowth CPA</div>
          <h1 className="onb-title">Let’s file your 2025 return, {name}.</h1>
          <p className="onb-sub">
            We’ll walk you through it one step at a time. You don’t need to know any tax jargon — we’ll ask for what we
            need, when we need it.
          </p>
          {active && (
            <div className="onb-next">
              <div className="onb-next-label">Your next step</div>
              <div className="onb-next-title">{active.title}</div>
              <div className="onb-next-help">{active.help}</div>
              {WHY_NOW[active.id] && (
                <div className="onb-next-why">
                  <IconWarn size={13} /> {WHY_NOW[active.id]}
                </div>
              )}
              <button className="btn btn-primary onb-next-cta" onClick={() => openFor(active.id)}>
                {active.cta} <IconArrowRight size={15} />
              </button>
              {active.minutes && <span className="onb-next-time"><IconClock size={12} /> About {active.minutes} min</span>}
            </div>
          )}
        </div>
        <div className="onb-progress-ring">
          <ProgressRing done={completed.length} total={onboardingSteps.length} />
          <span className="muted" style={{ fontSize: 12 }}>{completed.length} of {onboardingSteps.length} done</span>
        </div>
      </div>

      <div className="onb-steps">
        {onboardingSteps.map((s) => (
          <StepCard key={s.id} step={s} status={statusOf(s.id)} onAction={() => openFor(s.id)} />
        ))}
      </div>

      <p className="onb-foot muted">
        That’s everything for now. Other features unlock as they become relevant — no menus full of things you don’t
        need yet.
      </p>

      {modal === "upload" && <UploadFlow onClose={() => setModal(null)} onDone={() => complete("upload")} />}
      {modal === "questionnaire" && <QuestionnaireFlow onClose={() => setModal(null)} onDone={() => complete("questionnaire")} />}
      {modal === "review" && <ReviewSubmit onClose={() => setModal(null)} onDone={() => complete("review")} />}
    </div>
  );
}

function StepCard({ step, status, onAction }: { step: OnboardingStep; status: StepStatus; onAction: () => void }) {
  const disabled = status === "todo";
  return (
    <div className={`onb-step onb-step--${status}`}>
      <div className="onb-step-mark">{status === "done" ? <IconCheck size={15} /> : stepNumber(step.id)}</div>
      <div className="onb-step-main">
        <div className="onb-step-title">
          {step.title}
          {status === "active" && <span className="onb-step-tag">Do this next</span>}
        </div>
        <div className="onb-step-help muted">{step.help}</div>
      </div>
      {status === "done" ? (
        <span className="onb-step-done"><IconCheck size={13} /> Done</span>
      ) : step.id === "verify" ? (
        <span className="onb-step-done"><IconCheck size={13} /> Confirmed</span>
      ) : (
        <button className={`btn btn-sm ${status === "active" ? "btn-primary" : ""}`} disabled={disabled} onClick={onAction}>
          {step.cta}
        </button>
      )}
    </div>
  );
}

function stepNumber(id: string) {
  return { verify: 1, upload: 2, questionnaire: 3, review: 4 }[id] ?? "";
}

/* ---------- interactive upload flow ---------- */
function UploadFlow({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [uploading, setUploading] = useState(false);
  const [count, setCount] = useState(0);
  const done = count >= uploadableDocs.length;

  useEffect(() => {
    if (!uploading) return;
    if (count >= uploadableDocs.length) {
      setUploading(false);
      return;
    }
    const t = setTimeout(() => setCount((c) => c + 1), 420);
    return () => clearTimeout(t);
  }, [uploading, count]);

  return (
    <Modal title="Upload your tax documents" onClose={onClose}>
      {count === 0 && !uploading ? (
        <div className="upload-zone" style={{ margin: "4px 0 14px" }}>
          <IconDoc size={22} />
          <div>
            <b>Drag files here or pick from your device</b>
            <span className="muted"> — we’ve pre-loaded a sample set for this demo.</span>
          </div>
        </div>
      ) : null}

      <div className="flow-doclist">
        {uploadableDocs.map((d, i) => {
          const isDone = i < count;
          const isNow = i === count && uploading;
          return (
            <div className={`flow-doc${isDone ? " flow-doc--done" : ""}`} key={d.name}>
              <span className="flow-doc-state">
                {isDone ? <IconCheck size={14} /> : isNow ? <span className="spin" /> : <span className="flow-doc-dot" />}
              </span>
              <span className="cdoc-kind">{d.kind}</span>
              <span className="flow-doc-name">{d.name}</span>
              <span className="flow-doc-status muted">
                {isDone ? "Read by AI" : isNow ? "Uploading…" : "Ready"}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flow-actions">
        {!done ? (
          <button className="btn btn-primary" onClick={() => setUploading(true)} disabled={uploading}>
            {uploading ? "Uploading…" : `Upload ${uploadableDocs.length} documents`}
          </button>
        ) : (
          <>
            <div className="flow-done-msg">
              <IconSparkle size={15} className="ai-ink" /> All {uploadableDocs.length} documents uploaded and auto-read by GreenGrowth AI.
            </div>
            <button className="btn btn-primary" onClick={onDone}>
              Continue <IconArrowRight size={14} />
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}

/* ---------- pre-filled questionnaire (Challenges 03 × 08) ----------
   The same six-state affordance language used on the tax return applies
   here, on a completely different screen for a completely different user:
   AI-filled answers ask to be confirmed, the client's own answers are
   editable, and document-derived facts are locked. */
function QuestionnaireFlow({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    Object.fromEntries(questionnaire.map((q) => [q.id, q.answer]))
  );
  // AI-prefilled answers start unverified and flip to verified once confirmed
  const [states, setStates] = useState<Record<string, FieldState>>(() =>
    Object.fromEntries(questionnaire.map((q) => [q.id, q.state]))
  );

  const pending = questionnaire.filter((q) => states[q.id] === "ai_unverified").length;

  const confirm = (id: string) => setStates((s) => ({ ...s, [id]: "verified" }));
  const pick = (id: string, opt: string) => {
    setAnswers((a) => ({ ...a, [id]: opt }));
    // changing an AI answer counts as reviewing it
    setStates((s) => (s[id] === "ai_unverified" ? { ...s, [id]: "verified" } : s));
  };

  return (
    <Modal title="A few quick questions" onClose={onClose}>
      <div className="quiz-top">
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          We’ve pre-filled some answers from your documents.{" "}
          {pending > 0 ? (
            <b>{pending} still need your confirmation.</b>
          ) : (
            <b>Everything’s confirmed.</b>
          )}
        </p>
        <Legend />
      </div>

      <div className="quiz">
        {questionnaire.map((q) => {
          const state = states[q.id];
          const locked = state === "locked";
          return (
            <div className={`quiz-q quiz-q--${state}`} key={q.id}>
              <div className="quiz-head">
                <span className="quiz-label">{q.q}</span>
                <StateTag state={state} />
              </div>
              {q.note && (
                <div className="quiz-note">
                  <IconSparkle size={11} className="ai-ink" /> {q.note}
                </div>
              )}
              <div className="quiz-opts">
                {q.options.map((opt) => (
                  <button
                    key={opt}
                    className={`quiz-opt${answers[q.id] === opt ? " active" : ""}${locked ? " quiz-opt--locked" : ""}`}
                    disabled={locked}
                    title={locked ? "Locked — taken from a document you already provided" : undefined}
                    onClick={() => !locked && pick(q.id, opt)}
                  >
                    {answers[q.id] === opt && <IconCheck size={12} />}
                    {opt}
                  </button>
                ))}
                {state === "ai_unverified" && (
                  <Affordance state="ai_unverified" onAct={() => confirm(q.id)} title="Confirm this is right">
                    Looks right — confirm
                  </Affordance>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flow-actions">
        {pending > 0 && (
          <span className="muted" style={{ marginRight: "auto", fontSize: 12.5 }}>
            You can submit now — your preparer will double-check anything unconfirmed.
          </span>
        )}
        <button className="btn btn-primary" onClick={onDone}>
          Submit answers <IconArrowRight size={14} />
        </button>
      </div>
    </Modal>
  );
}

/* ---------- review & submit (hand off to the CPA) ---------- */
function ReviewSubmit({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  return (
    <Modal title="Review & submit to your CPA" onClose={onClose}>
      <p className="muted" style={{ marginTop: 0, fontSize: 13 }}>
        Here’s everything you’re sending. Once you submit, your CPA prepares your return and reaches out if anything’s
        missing — you’ll get a plain-language summary to approve before it’s filed.
      </p>

      <div className="recap-sec">
        <div className="recap-h"><IconDoc size={14} /> Documents <span className="rail-count">{uploadableDocs.length}</span></div>
        <div className="recap-docs">
          {uploadableDocs.map((d) => (
            <span className="recap-doc" key={d.name}>
              <IconCheck size={12} /> <b>{d.kind}</b> {d.name}
            </span>
          ))}
        </div>
      </div>

      <div className="recap-sec">
        <div className="recap-h"><IconCheck size={14} /> Your answers</div>
        {questionnaire.map((q) => (
          <div className="recap-qa" key={q.id}>
            <span className="recap-q">{q.q}</span>
            <span className="recap-a">{q.answer}</span>
          </div>
        ))}
      </div>

      <div className="flow-actions">
        <button className="btn" onClick={onClose}>Back</button>
        <button className="btn btn-primary" onClick={onDone}>
          <IconArrowRight size={14} /> Submit to my CPA
        </button>
      </div>
    </Modal>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <>
      <div className="trace-scrim" onClick={onClose} />
      <div className="flow-modal">
        <div className="flow-modal-top">
          <b>{title}</b>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <IconClose size={17} />
          </button>
        </div>
        <div className="flow-modal-body">{children}</div>
      </div>
    </>
  );
}

/* ---------- filing-deadline urgency (03) ---------- */
function DeadlineBanner({ daysLeft, dueDate }: { daysLeft: number; dueDate: string }) {
  const tone = daysLeft < 0 || daysLeft <= 3 ? "critical" : daysLeft <= 7 ? "high" : daysLeft <= 21 ? "moderate" : "calm";
  const countdown = daysLeft < 0 ? `${Math.abs(daysLeft)} days overdue` : daysLeft === 0 ? "due today" : `${daysLeft} days left`;
  const msg: Record<string, string> = {
    calm: "Plenty of time — a head start makes it easy.",
    moderate: "A good moment to get this wrapped up.",
    high: "Let’s keep moving so we file comfortably in time.",
    critical: "This is time-sensitive — best to finish today.",
  };
  return (
    <div className={`deadline deadline--${tone}`}>
      <span className="deadline-dot" />
      <IconClock size={15} />
      <span className="deadline-main">
        <b>2025 return · due {shortDate(dueDate)}</b> — {countdown}.
      </span>
      <span className="deadline-msg">{msg[tone]}</span>
    </div>
  );
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const pct = done / total;
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg width="88" height="88" viewBox="0 0 88 88">
      <circle cx="44" cy="44" r={r} fill="none" stroke="var(--surface-3)" strokeWidth="8" />
      <circle cx="44" cy="44" r={r} fill="none" stroke="var(--brand)" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 44 44)" style={{ transition: "stroke-dashoffset .5s ease" }} />
      <text x="44" y="50" textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--ink)">{Math.round(pct * 100)}%</text>
    </svg>
  );
}

/* ---------- steady-state client status home (after onboarding) ---------- */
function ClientStatusHome({ name, returnStatus, returnId }: { name: string; returnStatus: string; returnId: string }) {
  const summary = progressFor(returnStatus, "client");
  // only this client's own threads, and only the client-visible messages in them
  const tasks = clientTasksFor(returnId);
  const recent = threadsForReturn(returnId)
    .flatMap((t) => visibleMessages(t, false).map((m) => ({ m, subject: t.subject })))
    .sort((a, b) => a.m.daysAgo - b.m.daysAgo)
    .slice(0, 3);

  return (
    <div className="container client-wrap">
      <div className="client-welcome-row">
        <div>
          <h1 className="dash-hello">Welcome back, {name}</h1>
          <p className="dash-sub muted">Here’s where your 2025 return stands and what needs you.</p>
        </div>
        <div className="client-onb-done"><IconCheck size={14} /> Onboarding complete</div>
      </div>

      <div className="client-status card">
        <div className="client-status-stepper">
          {STAGES.slice(0, 6).map((s, i) => {
            const state = i < summary.currentIndex ? "done" : i === summary.currentIndex ? "current" : "todo";
            return (
              <div className={`cstep cstep--${state}`} key={s.key}>
                <div className="cstep-dot">{state === "done" ? <IconCheck size={12} /> : ""}</div>
                <span>{s.clientLabel}</span>
              </div>
            );
          })}
        </div>
        <div className="client-next">
          <div>
            <div className="eyebrow">What’s next</div>
            <p className="client-next-text">{summary.nextAction}</p>
          </div>
          <div className="client-next-owner">
            <span className="eyebrow">Waiting on</span>
            <b>{summary.owner}</b>
          </div>
        </div>
      </div>

      <div className="client-grid">
        <div className="card client-tasks">
          <div className="rail-h"><IconWarn size={14} /> Things we need from you <span className="rail-count">{tasks.length}</span></div>
          {tasks.map((t) => (
            <div className="client-task" key={t.id}>
              <span className={`client-task-pri client-task-pri--${t.priority}`} />
              <span className="client-task-title">{t.title}</span>
              <span className="client-task-due muted">due {t.due}d</span>
              <button className="btn btn-sm">Do it</button>
            </div>
          ))}
        </div>

        <div className="card client-messages">
          <div className="rail-h"><IconDoc size={14} /> Recent messages</div>
          {recent.map((r, i) => (
            <Link to="/client/messages" className="client-msg" key={i}>
              <span className="client-msg-author">{r.m.authorName}</span>
              <span className="client-msg-body muted">{r.m.body}</span>
            </Link>
          ))}
          <Link to="/client/messages" className="client-seeall">
            All messages <IconArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
