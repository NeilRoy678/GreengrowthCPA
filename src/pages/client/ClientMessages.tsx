import { useEffect } from "react";
import { useCrumbs, usePersona } from "../../components/AppShell";
import { DiscussionTab } from "../../components/tabs/DiscussionTab";

/* The client's messaging view (Challenge 02, client side).
   Reuses the same Discussion component with internal access OFF, so
   the client physically cannot see firm-internal notes. */
export function ClientMessages() {
  const { persona } = usePersona();
  const { setCrumbs } = useCrumbs();
  useEffect(() => {
    setCrumbs([{ label: "Home", to: "/" }, { label: "Messages" }]);
    return () => setCrumbs([]);
  }, [setCrumbs]);

  return (
    <div className="container client-wrap">
      <h1 className="dash-hello">Messages</h1>
      <p className="dash-sub muted">Your conversation with your CPA, all in one place.</p>
      {/* scoped to this client's own return — they never see another client's threads */}
      <DiscussionTab
        returnId={persona.ownReturnId ?? ""}
        canSeeInternal={false}
        authorName={persona.name}
        authorRole="Client"
      />
    </div>
  );
}
