import { useMemo, useState } from "react";
import { threadsForReturn, visibleMessages, type Thread, type Message, type Visibility } from "../../data/threads";
import { IconDoc, IconArrowRight, IconSparkle, IconCheck, IconWarn, IconLock } from "../icons";

/* Client & CPA Collaboration (Challenge 02).
   Conversations anchored to a specific document / return line / issue —
   not a generic inbox. Internal firm notes are visually distinct and are
   stripped entirely for users without internal access. Each thread tracks
   an outstanding request and who owns the next action.
   Threads are scoped to one return, so conversations never cross clients. */
export function DiscussionTab({
  returnId,
  canSeeInternal,
  authorName,
  authorRole,
}: {
  returnId: string;
  canSeeInternal: boolean;
  authorName: string;
  authorRole: "Preparer" | "Reviewer" | "Client";
}) {
  const [threads, setThreads] = useState<Thread[]>(() =>
    threadsForReturn(returnId).map((t) => ({ ...t, messages: [...t.messages] }))
  );
  const [activeId, setActiveId] = useState<string | null>(threads[0]?.id ?? null);
  const [draft, setDraft] = useState("");
  const [vis, setVis] = useState<Visibility>(canSeeInternal ? "internal" : "client");

  const active = threads.find((t) => t.id === activeId) ?? null;
  const shownMessages = active ? visibleMessages(active, canSeeInternal) : [];

  // Outstanding requests follow the same visibility rule as the thread:
  // if the user can't see any of a thread's messages (e.g. a fully-internal
  // reviewer thread), they don't see its request either. Prevents leaking
  // internal firm tasks into the client's view.
  const requests = useMemo(
    () => threads.filter((t) => t.request && !t.request.done && visibleMessages(t, canSeeInternal).length > 0),
    [threads, canSeeInternal]
  );

  function send() {
    if (!draft.trim() || !activeId) return;
    const msg: Message = {
      id: `m-${Date.now()}`,
      author: authorRole,
      authorName,
      visibility: canSeeInternal ? vis : "client",
      body: draft.trim(),
      daysAgo: 0,
    };
    setThreads((prev) => prev.map((t) => (t.id === activeId ? { ...t, messages: [...t.messages, msg] } : t)));
    setDraft("");
  }

  function resolveRequest(id: string) {
    setThreads((prev) => prev.map((t) => (t.id === id && t.request ? { ...t, request: { ...t.request, done: true } } : t)));
  }

  return (
    <div className="disc">
      {/* outstanding requests — the "who owns the next action" summary */}
      {requests.length > 0 && (
        <div className="disc-requests card">
          <div className="rail-h" style={{ margin: 0, marginBottom: 10 }}>
            <IconWarn size={14} /> Outstanding requests <span className="rail-count">{requests.length}</span>
          </div>
          <div className="disc-req-list">
            {requests.map((t) => (
              <button key={t.id} className="disc-req" onClick={() => setActiveId(t.id)}>
                <span className={`owner-badge owner-badge--${t.request!.owner.toLowerCase()}`}>{t.request!.owner}</span>
                <span className="disc-req-text">{t.request!.summary}</span>
                <span className="disc-req-due muted">
                  due in {t.request!.dueDaysFromNow}d
                </span>
                <IconArrowRight size={13} className="muted" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="disc-grid">
        {/* thread list */}
        <div className="disc-list card">
          {threads.map((t) => {
            const preview = visibleMessages(t, canSeeInternal).slice(-1)[0];
            const count = visibleMessages(t, canSeeInternal).length;
            if (count === 0) return null;
            return (
              <button key={t.id} className={`disc-thread${t.id === activeId ? " active" : ""}`} onClick={() => setActiveId(t.id)}>
                <div className="disc-thread-top">
                  <span className="disc-thread-subj">{t.subject}</span>
                  {t.request && !t.request.done && <span className="disc-thread-req" />}
                </div>
                <div className="disc-anchor">
                  <AnchorIcon type={t.anchor.type} /> {t.anchor.label}
                </div>
                {preview && <div className="disc-thread-preview muted">{preview.authorName}: {preview.body}</div>}
              </button>
            );
          })}
        </div>

        {/* thread detail */}
        {!active ? (
          <div className="disc-detail card">
            <div className="worklist-empty muted" style={{ padding: 40 }}>
              No conversations on this return yet.
            </div>
          </div>
        ) : (
        <div className="disc-detail card">
          <div className="disc-detail-head">
            <div>
              <div className="disc-detail-subj">{active.subject}</div>
              <div className="disc-anchor disc-anchor--head">
                <AnchorIcon type={active.anchor.type} /> Attached to {active.anchor.label}
              </div>
            </div>
          </div>

          {active.request && !active.request.done && (
            <div className="disc-req-banner">
              <span className={`owner-badge owner-badge--${active.request.owner.toLowerCase()}`}>{active.request.owner}</span>
              <span>
                <b>Next action:</b> {active.request.summary}
              </span>
              {(authorRole !== "Client" || active.request.owner === "Client") && (
                <button className="btn btn-sm" onClick={() => resolveRequest(active.id)}>
                  <IconCheck size={12} /> Mark done
                </button>
              )}
            </div>
          )}

          <div className="disc-messages">
            {shownMessages.map((m) => (
              <div key={m.id} className={`msg msg--${m.visibility}${m.author === authorRole && m.authorName === authorName ? " msg--mine" : ""}`}>
                <div className="msg-head">
                  <span className="msg-avatar" data-author={m.author}>
                    {m.author === "AI" ? <IconSparkle size={11} /> : initials(m.authorName)}
                  </span>
                  <span className="msg-author">{m.authorName}</span>
                  <span className={`msg-vis msg-vis--${m.visibility}`}>
                    {m.visibility === "internal" ? (
                      <>
                        <IconLock size={10} /> Internal — firm only
                      </>
                    ) : (
                      "Visible to client"
                    )}
                  </span>
                  <span className="msg-time muted">{m.daysAgo === 0 ? "just now" : `${m.daysAgo}d ago`}</span>
                </div>
                <div className="msg-body">{m.body}</div>
              </div>
            ))}
          </div>

          {/* composer */}
          <div className="disc-compose">
            {canSeeInternal && (
              <div className="compose-vis">
                <button className={`compose-vis-btn${vis === "internal" ? " active" : ""}`} onClick={() => setVis("internal")}>
                  <IconLock size={11} /> Internal note
                </button>
                <button className={`compose-vis-btn${vis === "client" ? " active" : ""}`} onClick={() => setVis("client")}>
                  Message client
                </button>
              </div>
            )}
            <div className="compose-row">
              <input
                placeholder={canSeeInternal && vis === "internal" ? "Add an internal note (client won't see this)…" : "Write a message to the client…"}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                className={canSeeInternal && vis === "internal" ? "compose-internal" : ""}
              />
              <button className="btn btn-primary btn-sm" onClick={send}>
                Send
              </button>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

function AnchorIcon({ type }: { type: "document" | "line" | "return" }) {
  if (type === "document") return <IconDoc size={11} />;
  if (type === "line") return <IconSparkle size={11} />;
  return <IconCheck size={11} />;
}

function initials(name: string): string {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("");
}
