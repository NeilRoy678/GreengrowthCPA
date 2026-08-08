/* ============================================================
   Role-aware experience (Challenge 05).
   Six real personas across two "sides" of one product. Switching
   persona changes the landing page, the navigation, what's visible,
   and what the user is allowed to do — not just a scoring weight.
   ============================================================ */

export type RoleId =
  | "client_individual"
  | "client_business"
  | "preparer"
  | "reviewer"
  | "admin"
  | "seasonal";

/** Fine-grained capabilities. Each screen reads these rather than
 *  checking the role directly, so permissions stay consistent. */
export interface Capabilities {
  side: "client" | "firm";
  firmDashboard: boolean; // sees the staff worklist (07)
  reviewQueue: boolean; // sees returns awaiting review
  approve: boolean; // can approve "needs approval" values / sign off
  editReturns: boolean; // can edit return values
  internalNotes: boolean; // can see internal firm-only notes (02)
  allClients: boolean; // whole firm book vs. only assigned work
  manageTeam: boolean; // admin-only team view
  clientView: boolean; // sees the simplified client portal
}

export interface Persona {
  id: string;
  name: string;
  initials: string;
  roleId: RoleId;
  roleLabel: string;
  title: string;
  org: string;
  blurb: string; // shown in the switcher
  caps: Capabilities;
  /** for clients: the return that belongs to them */
  ownReturnId?: string;
  /** multi-role case: a firm employee who ALSO has a personal return */
  personalReturnId?: string;
  /** has this client finished first-run onboarding? drives Challenge 03 */
  onboarded?: boolean;
}

const firmBase: Capabilities = {
  side: "firm",
  firmDashboard: true,
  reviewQueue: false,
  approve: false,
  editReturns: true,
  internalNotes: true,
  allClients: false,
  manageTeam: false,
  clientView: false,
};

const clientBase: Capabilities = {
  side: "client",
  firmDashboard: false,
  reviewQueue: false,
  approve: false,
  editReturns: false,
  internalNotes: false, // clients can NEVER see internal notes
  allClients: false,
  manageTeam: false,
  clientView: true,
};

export const personas: Persona[] = [
  {
    id: "p-priya",
    name: "Priya Nandakumar",
    initials: "PN",
    roleId: "client_individual",
    roleLabel: "Individual taxpayer",
    title: "Client",
    org: "Personal 1040",
    blurb: "A brand-new client filing a personal return. Sees the onboarding-first client portal.",
    caps: clientBase,
    ownReturnId: "ret-priya",
    onboarded: false, // triggers the first-run experience (03)
  },
  {
    id: "p-delgado",
    name: "Marco Delgado",
    initials: "MD",
    roleId: "client_business",
    roleLabel: "Business owner",
    title: "Client",
    org: "Delgado Bakery LLC · 1120-S",
    blurb: "A returning business client. Onboarding already done — lands on the steady-state portal.",
    caps: clientBase,
    ownReturnId: "ret-delgado",
    onboarded: true, // contrast with Priya: shows the post-onboarding client experience (03)
  },
  {
    id: "p-jordan",
    name: "Jordan Reyes",
    initials: "JR",
    roleId: "preparer",
    roleLabel: "Tax preparer",
    title: "Senior Tax Associate",
    org: "GreenGrowth CPA",
    blurb: "Prepares returns. Also has a personal 1040 in the system — the multi-role case.",
    caps: { ...firmBase },
    personalReturnId: "ret-jordan-personal",
  },
  {
    id: "p-okafor",
    name: "Alan Okafor",
    initials: "AO",
    roleId: "reviewer",
    roleLabel: "Reviewer",
    title: "Review Manager",
    org: "GreenGrowth CPA",
    blurb: "Reviews and approves preparers' work. Can sign off; sees the review queue.",
    caps: { ...firmBase, reviewQueue: true, approve: true, editReturns: false },
  },
  {
    id: "p-sam",
    name: "Sam Rivera",
    initials: "SR",
    roleId: "seasonal",
    roleLabel: "Seasonal staff",
    title: "Seasonal Preparer",
    org: "GreenGrowth CPA",
    blurb: "Tax-season help. Preps assigned returns but can’t approve — and internal notes stay hidden.",
    caps: {
      ...firmBase,
      editReturns: true,
      approve: false,
      internalNotes: false, // seasonal staff don't see sensitive internal discussion
    },
  },
  {
    id: "p-dana",
    name: "Dana Brooks",
    initials: "DB",
    roleId: "admin",
    roleLabel: "Firm administrator",
    title: "Managing Partner",
    org: "GreenGrowth CPA",
    blurb: "Runs the firm. Doesn’t work returns — sees capacity, bottlenecks and season risk.",
    caps: {
      ...firmBase,
      reviewQueue: true,
      approve: true,
      allClients: true,
      manageTeam: true,
    },
  },
];

export function getPersona(id: string): Persona {
  return personas.find((p) => p.id === id) ?? personas.find((p) => p.id === "p-jordan") ?? personas[0]; // default: preparer
}

/** Role-aware navigation. Returns the nav items a persona should see. */
export interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

export function navForPersona(p: Persona, clientOnboarded = false): NavItem[] {
  if (p.caps.side === "client") {
    // Day one: a first-timer sees only Home so the next action is unmissable.
    // Secondary nav is deferred until onboarding is done, then the shell grows.
    const items: NavItem[] = [{ to: "/", label: "Home", end: true }];
    if (clientOnboarded) {
      items.push({ to: "/client/documents", label: "My documents" });
      items.push({ to: "/client/messages", label: "Messages" });
    }
    return items;
  }
  // an admin runs the firm rather than working a queue, so their nav leads
  // with the portfolio view and drops the personal-worklist framing
  const items: NavItem[] = [
    { to: "/", label: p.caps.manageTeam ? "Firm overview" : "Dashboard", end: true },
  ];
  if (p.caps.reviewQueue) items.push({ to: "/reviews", label: "Review queue" });
  items.push({ to: "/returns/ret-priya", label: p.caps.allClients ? "All returns" : "Returns" });
  items.push({ to: "/items", label: "Documents & items" });
  if (p.personalReturnId) items.push({ to: `/returns/${p.personalReturnId}`, label: "My return" });
  return items;
}
