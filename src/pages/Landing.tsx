import { usePersona } from "../components/AppShell";
import { Dashboard } from "./Dashboard";
import { FirmOverview } from "./FirmOverview";
import { ClientHome } from "./client/ClientHome";

/* The landing page is role-aware (Challenge 05): the same "/" route
   shows a genuinely different first screen depending on who's signed in.
   - client  → onboarding / status home
   - admin   → firm portfolio (capacity, bottlenecks, risk) — no work queue
   - staff   → personal ranked worklist */
export function Landing() {
  const { persona } = usePersona();
  if (persona.caps.side === "client") return <ClientHome />;
  if (persona.caps.manageTeam) return <FirmOverview />;
  return <Dashboard />;
}
