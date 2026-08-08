/* ============================================================
   Client & CPA Collaboration (Challenge 02).
   Conversations anchored to a specific document or return line — not
   a generic inbox. Messages are either internal (firm-only) or shared
   with the client, and threads track an outstanding request + who owns
   the next action.
   ============================================================ */

export type Visibility = "internal" | "client";
export type Author = "Preparer" | "Reviewer" | "Client" | "AI";

export interface Message {
  id: string;
  author: Author;
  authorName: string;
  visibility: Visibility;
  body: string;
  daysAgo: number;
}

export interface Thread {
  id: string;
  /** which return this conversation belongs to — conversations never cross clients */
  returnId: string;
  subject: string;
  /** what this conversation is attached to (Challenge 04 cross-link) */
  anchor: { type: "document" | "line" | "return"; label: string; ref?: string };
  messages: Message[];
  /** is there an open request, and who owns the next action? */
  request?: {
    owner: Author;
    summary: string;
    dueDaysFromNow: number;
    done?: boolean;
  };
}

export const threads: Thread[] = [
  {
    id: "th-1",
    returnId: "ret-priya",
    subject: "Consulting income — which figure is right?",
    anchor: { type: "line", label: "Line 8 · Consulting income", ref: "f-8" },
    request: { owner: "Client", summary: "Confirm the 1099-NEC amount (18,750 vs 13,750)", dueDaysFromNow: 2 },
    messages: [
      {
        id: "m1",
        author: "AI",
        authorName: "GreenGrowth AI",
        visibility: "internal",
        body: "Box 1 on the Brightline 1099-NEC is ambiguous (8 vs 3). Confidence 72%. Recommend confirming with the client.",
        daysAgo: 4,
      },
      {
        id: "m2",
        author: "Reviewer",
        authorName: "Alan Okafor",
        visibility: "internal",
        body: "Agreed — don't file until this is pinned down. Can we get the client to re-send a clean scan?",
        daysAgo: 3,
      },
      {
        id: "m3",
        author: "Preparer",
        authorName: "Jordan Reyes",
        visibility: "client",
        body: "Hi Priya — could you double-check the amount in Box 1 of your Brightline Consulting 1099-NEC? Our scan is a little blurry. Is it $18,750 or $13,750?",
        daysAgo: 2,
      },
    ],
  },
  {
    id: "th-2",
    returnId: "ret-priya",
    subject: "Mortgage interest — itemizing this year",
    anchor: { type: "document", label: "1098 · Cascade Home Lending", ref: "doc-1098-mortgage" },
    request: { owner: "Reviewer", summary: "Approve the switch to itemized deductions", dueDaysFromNow: 3 },
    messages: [
      {
        id: "m4",
        author: "Preparer",
        authorName: "Jordan Reyes",
        visibility: "internal",
        body: "Itemizing comes to $15,900 vs the $15,000 standard. Recommending we itemize — flagged for your approval.",
        daysAgo: 2,
      },
      {
        id: "m5",
        author: "Reviewer",
        authorName: "Alan Okafor",
        visibility: "internal",
        body: "Looks right. Let me verify the SALT cap math and I'll approve today.",
        daysAgo: 1,
      },
    ],
  },
  {
    id: "th-3",
    returnId: "ret-priya",
    subject: "Welcome — a couple of documents still outstanding",
    anchor: { type: "return", label: "2025 Form 1040" },
    request: { owner: "Client", summary: "Upload your HSA year-end statement (1099-SA)", dueDaysFromNow: 5 },
    messages: [
      {
        id: "m6",
        author: "Preparer",
        authorName: "Jordan Reyes",
        visibility: "client",
        body: "Welcome to GreenGrowth CPA, Priya! I've received your W-2s and brokerage forms. When you have a moment, could you upload your HSA year-end statement? That's the last big piece.",
        daysAgo: 6,
      },
      {
        id: "m7",
        author: "Client",
        authorName: "Priya Nandakumar",
        visibility: "client",
        body: "Thanks Jordan! I'll dig that up this week. Quick question — do I need to send anything for my side consulting work?",
        daysAgo: 5,
      },
    ],
  },
  {
    id: "th-4",
    returnId: "ret-priya",
    subject: "Withholding looks a little low",
    anchor: { type: "line", label: "Line 25 · Federal withholding", ref: "f-25" },
    messages: [
      {
        id: "m8",
        author: "AI",
        authorName: "GreenGrowth AI",
        visibility: "internal",
        body: "Combined withholding is ~13% of income. With the consulting income added, the client may owe. Consider flagging estimated payments for next year.",
        daysAgo: 2,
      },
      {
        id: "m9",
        author: "Preparer",
        authorName: "Jordan Reyes",
        visibility: "internal",
        body: "Good catch. I'll add a note to the delivery letter about quarterly estimates for 2026.",
        daysAgo: 1,
      },
    ],
  },
  /* ---- Delgado Bakery LLC (business client, 1120-S) ---- */
  {
    id: "th-5",
    returnId: "ret-delgado",
    subject: "Depreciation schedule — new oven",
    anchor: { type: "document", label: "Invoice · Cascade Restaurant Supply" },
    request: { owner: "Client", summary: "Confirm the oven was placed in service in 2025", dueDaysFromNow: 2 },
    messages: [
      {
        id: "m10",
        author: "AI",
        authorName: "GreenGrowth AI",
        visibility: "internal",
        body: "Invoice dated 2025-12-28 but delivery note says 2026-01-04. Section 179 eligibility depends on in-service date. Confidence 61%.",
        daysAgo: 5,
      },
      {
        id: "m11",
        author: "Preparer",
        authorName: "Jordan Reyes",
        visibility: "client",
        body: "Hi Marco — quick one on the new oven. Was it actually installed and running before the end of December, or early January? It changes how we can deduct it.",
        daysAgo: 3,
      },
      {
        id: "m12",
        author: "Client",
        authorName: "Marco Delgado",
        visibility: "client",
        body: "It was delivered the 4th but the old one died so we ran it the same week. I can check with my kitchen manager for the exact day.",
        daysAgo: 2,
      },
    ],
  },
  {
    id: "th-6",
    returnId: "ret-delgado",
    subject: "Owner health insurance — S-corp treatment",
    anchor: { type: "line", label: "Officer compensation" },
    request: { owner: "Reviewer", summary: "Confirm the premiums are on the W-2 before filing", dueDaysFromNow: 4 },
    messages: [
      {
        id: "m13",
        author: "Preparer",
        authorName: "Jordan Reyes",
        visibility: "internal",
        body: "Owner premiums aren't showing in Box 1 of his W-2. If payroll missed it we need a corrected W-2 before this can be filed.",
        daysAgo: 4,
      },
      {
        id: "m14",
        author: "Reviewer",
        authorName: "Alan Okafor",
        visibility: "internal",
        body: "Agreed, that's a hold. Don't raise it with the client until we've checked the payroll export.",
        daysAgo: 3,
      },
    ],
  },
  {
    id: "th-7",
    returnId: "ret-delgado",
    subject: "Q4 payroll reports received — thank you",
    anchor: { type: "return", label: "2025 Form 1120-S" },
    messages: [
      {
        id: "m15",
        author: "Preparer",
        authorName: "Jordan Reyes",
        visibility: "client",
        body: "Got your Q4 payroll reports, Marco — that's everything I needed on that side. I'll come back to you if the oven timing changes anything.",
        daysAgo: 6,
      },
    ],
  },
];

/** Conversations for one return. Threads never cross clients. */
export function threadsForReturn(returnId: string): Thread[] {
  return threads.filter((t) => t.returnId === returnId);
}

/** Client-visible view: internal messages are stripped entirely. */
export function visibleMessages(thread: Thread, canSeeInternal: boolean): Message[] {
  return canSeeInternal ? thread.messages : thread.messages.filter((m) => m.visibility === "client");
}

/** Threads that still have an open request, for the "outstanding" list. */
export function openRequests(): Thread[] {
  return threads.filter((t) => t.request && !t.request.done);
}
