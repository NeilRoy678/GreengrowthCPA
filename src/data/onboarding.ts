import type { FieldState } from "../types";

/* ============================================================
   Where to Start — first-run client experience (Challenge 03).
   A brand-new client sees ONE clear next action and a short, honest
   checklist. The flow is fully clickable: uploading documents and the
   questionnaire actually advance the client through onboarding.
   ============================================================ */

export type StepStatus = "done" | "active" | "todo";

export interface OnboardingStep {
  id: "verify" | "upload" | "questionnaire" | "review";
  title: string;
  help: string;
  cta: string;
  minutes?: number;
}

export const onboardingSteps: OnboardingStep[] = [
  { id: "verify", title: "Confirm who you are", help: "Basic identity details so we file the right return for you.", cta: "Review details", minutes: 2 },
  { id: "upload", title: "Upload your tax documents", help: "Drag in your W-2s, 1099s, and any other forms. We’ll sort and read them automatically.", cta: "Upload documents", minutes: 5 },
  { id: "questionnaire", title: "Answer a few questions", help: "A short questionnaire about life changes this year — only what applies to you.", cta: "Start questionnaire", minutes: 8 },
  { id: "review", title: "Review & submit", help: "Check the documents and answers you’re sending, then hand it off to your CPA to prepare.", cta: "Review & submit", minutes: 2 },
];

/** The documents a new client "uploads" during onboarding (faked). */
export const uploadableDocs = [
  { kind: "W-2", name: "Acme Robotics Inc." },
  { kind: "W-2", name: "Northwind Traders LLC" },
  { kind: "1099-INT", name: "First Meridian Bank" },
  { kind: "1099-DIV", name: "Vantage Index Funds" },
  { kind: "1098", name: "Cascade Home Lending" },
  { kind: "1099-NEC", name: "Brightline Consulting" },
];

/** Questionnaire with answers pre-filled, so the flow is clickable end-to-end.
 *  Each question carries an affordance state (Challenge 08) so the SAME visual
 *  language used on the return applies here: AI-filled answers ask to be
 *  confirmed, free answers are editable, document-derived facts are locked. */
export interface Question {
  id: string;
  q: string;
  options: string[];
  answer: string; // pre-selected
  note?: string;
  /** ai_unverified = AI pre-filled, needs confirming · editable = client's to answer
   *  · locked = taken from a processed document, not changeable here */
  state: FieldState;
}
export const questionnaire: Question[] = [
  { id: "q1", q: "Did your marital status change in 2025?", options: ["No change", "Got married", "Divorced"], answer: "No change", state: "editable" },
  { id: "q2", q: "Did you have any dependents this year?", options: ["None", "1", "2 or more"], answer: "None", state: "editable" },
  {
    id: "q3",
    q: "Did you earn any self-employment or consulting income?",
    options: ["No", "Yes"],
    answer: "Yes",
    note: "We noticed a 1099-NEC from Brightline Consulting in your documents.",
    state: "ai_unverified",
  },
  {
    id: "q4",
    q: "Did you own a home and pay mortgage interest?",
    options: ["No", "Yes"],
    answer: "Yes",
    note: "Matches your 1098 from Cascade Home Lending.",
    state: "ai_unverified",
  },
  { id: "q5", q: "Any digital-asset (crypto) transactions in 2025?", options: ["No", "Yes"], answer: "No", state: "editable" },
  {
    id: "q6",
    q: "Filing status",
    options: ["Single"],
    answer: "Single",
    note: "Taken from the identity details you confirmed in step 1. Your preparer can change this if it’s wrong.",
    state: "locked",
  },
];

/** For the already-onboarded client (steady state), per return — a business
 *  client's outstanding items are nothing like an individual's. */
export interface ClientTask {
  id: string;
  title: string;
  due: number;
  priority: "high" | "normal";
}

export const clientTasksByReturn: Record<string, ClientTask[]> = {
  "ret-priya": [
    { id: "t1", title: "Upload your HSA year-end statement (1099-SA)", due: 5, priority: "high" },
    { id: "t2", title: "Confirm your consulting income figure", due: 2, priority: "high" },
    { id: "t3", title: "Review your preparer’s message about 2026 estimates", due: 9, priority: "normal" },
  ],
  "ret-delgado": [
    { id: "d1", title: "Confirm the date the new oven was placed in service", due: 2, priority: "high" },
    { id: "d2", title: "Send the corrected W-2 once payroll reissues it", due: 6, priority: "high" },
    { id: "d3", title: "Review the draft shareholder K-1 allocation", due: 11, priority: "normal" },
  ],
};

export function clientTasksFor(returnId: string): ClientTask[] {
  return clientTasksByReturn[returnId] ?? [];
}
