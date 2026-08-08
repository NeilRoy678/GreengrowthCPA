# GreenGrowth CPA — AI-Powered Tax Platform (Prototype)

A working, clickable prototype for the AI Engineer case study. It answers **all ten**
product challenges as one coherent product with two sides — a **firm side** (tax preparers
and reviewers) and a **client side** (individual taxpayers) — rather than ten disconnected
demos. The role model is capability-based, so it extends to the firm's other roles
(admins, seasonal staff) without new screens.

## The ten challenges

| # | Challenge | Where to see it |
|---|-----------|-----------------|
| **01** | Source Document Traceability | Return → **Review** tab → click any number → trace drawer with the exact source box highlighted |
| **02** | Client & CPA Collaboration | Return → **Discussion** tab (and the client's **Messages**) — internal vs client, request ownership |
| **03** | Where to Start | Sign in as **Priya** (client) → a fully clickable first-run onboarding (upload docs, questionnaire, approve) with one clear next action |
| **04** | Getting Lost in the App | Breadcrumbs, deep-linked tabs, and "Linked to a return line" cross-links |
| **05** | Role-Aware Experiences | A **login screen** — sign in as any of the **six roles** named in the brief; each gets its own nav, landing screen & permission tier |
| **06** | Return Status & Progress | Return → **Progress** tab — one pipeline, client vs staff detail |
| **07** | An Actionable Dashboard | The staff landing page — a live-ranked worklist over **161 returns**, with filters, search and a "start here" spotlight |
| **08** | Clickable vs. Editable | The same six states on **three different screens** — the Review tab, the client questionnaire, and the 220-row items list — with the same legend on each |
| **09** | Complexity Made Navigable | Top-level **Documents & items** page — 220 firm-wide items, search / filter / hierarchy |
| **10** | Trustworthy AI | The trace drawer — confidence, evidence, uncertainty, correction workflow |

## Link to the website
```bash
greengrowthcpa.netlify.app
```
## Run it

```bash
npm install
npm run dev
```

Open the printed URL. `npm run build` produces a static `dist/` deployable to any host
(routing uses hash URLs, so no server rewrites needed).

## A guided tour (≈3 min)

0. **Sign in.** The app opens on a **login screen** with three roles. Each is a different door
   into the same product (05). Start with **Jordan Reyes (preparer)**. To switch later, use the
   user menu (top-right) → **Log out & switch role**.
1. **As the preparer (Jordan),** the dashboard (07) ranks **161 returns** by urgency — overdue
   work floats to the top and one "Start here" card names the single next thing. Try the
   *Blocked* / *Due soon* filters and the search box. Note the *multi-role banner* — Jordan also
   has a personal return.
2. **Open Priya Nandakumar's 1040.** Three tabs:
   - **Review** — click **Wages** to trace it to two W-2s (01); click the flagged **consulting
     income** for the 72%-confidence trust story (10); hit **Correct → 13750 → Save** and watch
     every total recompute. The state legend is the affordance system (08).
   - **Progress** — the status pipeline, what's next, who owns it, what's blocking (06).
   - **Discussion** — threads anchored to specific lines/documents; internal notes (violet) vs
     client-visible; outstanding requests with an owner (02).
3. **Open Documents & items (top nav)** — the firm-wide navigator: 220 items across every client,
   grouped by client or category, with search, type/status facets, and a client filter (09). Each
   item links back to the return it belongs to (04). This lives at the firm level, not inside a
   single client's return, because the volume is firm work — not one taxpayer's.
   Note the **same six state colours** from the Review tab appear here at scale, with the same
   legend (08). Expand a *Needs approval* row: as a preparer you see a badge, as a reviewer you
   see a live **Approve** control.
4. **Log out and sign in as another role** (user menu → Log out & switch role):
   - **Alan Okafor (reviewer)** — can *approve* flagged values but the return is view-only for
     him; a review queue appears in the nav (05).
   - **Dana Brooks (firm administrator)** — a **different landing page entirely**: no work queue,
     because a managing partner doesn't have one. Instead: season progress, a bottleneck read of
     where returns are piling up, team workload against capacity (note Jordan is *over* capacity),
     and a short escalation list (05).
   - **Sam Rivera (seasonal staff)** — the third firm permission tier: can edit returns but
     **can't approve**, and **internal notes vanish** — same firm side, less trust (05 × 02).
   - **Priya (client)** — a completely different app: a **clickable onboarding** (03) — upload
     documents (watch them get read), answer a pre-filled questionnaire, then review & **submit**
     to your CPA, which flips the home to the steady-state status view (06). Messages have
     **internal firm notes stripped out entirely** (02/05).
5. **Breadcrumbs** track your place the whole time; tabs are deep-linkable
   (`?tab=progress`), and items link back to the return line they affect (04).

## What's genuinely wired up vs. simulated

**Real (actually runs):**
- **Affordance system (08):** one `FieldState` enum + one `AFFORDANCE` map drive styling, cursor,
  click behaviour *and* the legend — they can't drift apart. Crucially it is **not tied to tax
  lines**: `components/Affordance.tsx` is a generic shell, so the identical language appears on
  three unrelated screens —
  - the **Review tab** (numeric return lines),
  - the **client questionnaire** (AI-prefilled answers ask to be confirmed; document-derived facts
    are locked),
  - the **firm-wide items list** (all six states across 220 rows).

  The same `<Legend>` renders on all three, so changing one colour in the map moves every surface
  and every key together.
- **Affordances respect role (05 × 08):** the same state renders with different power — a
  `needs_approval` item is a live control for a reviewer and an inert "waiting on a reviewer"
  badge for a preparer.
- **Traceability (01):** clicking a value opens the real source document (HTML facsimile) and
  highlights the exact box; multi-source values step through each piece of evidence.
- **Calculations really calculate:** `lib/recompute.ts` re-derives total income → AGI → taxable
  income → tax (progressive 2025 brackets) → balance due on load and after every edit.
- **Correction workflow (10):** accept / verify / flag / edit mutate live state and the trust meter.
- **Dashboard ranking (07):** `data/priority.ts` scores the set (deadline, ownership, blockers,
  AI risk, client wait) and re-ranks per role. It runs against **161 returns** — thirteen
  hand-authored ones carrying the demo narrative, plus ~150 deterministically generated so the
  ranking, filters and search are exercised at a real firm's volume rather than on a handful of
  tidy rows. Filter to *Blocked* (32) or *Due soon* (14), or search "harbor", and the list narrows
  live.
- **Role system (05):** `data/personas.ts` defines all **six** roles the brief names, with a
  capability model that drives nav, landing screen, and permissions. Roles are not a scoring
  tweak — they change the product:
  - **individual taxpayer** (Priya, not yet onboarded) → the first-run experience
  - **business owner** (Marco, already onboarded) → the steady-state client portal, with business
    paperwork and business-shaped questions rather than an individual's W-2s
  - **preparer** → ranked personal worklist, can edit, can't approve
  - **reviewer** → review queue, can approve, return is read-only
  - **seasonal** → can edit but not approve, and internal notes are stripped
  - **firm administrator** → a firm *portfolio* (`FirmOverview.tsx`): capacity, bottlenecks,
    season risk — no personal work queue at all, because a managing partner doesn't have one

  Conversations, documents and tasks are all scoped per return, so one client can never see
  another's — the two client personas are the test for that.

  Permissions are enforced in the UI, not just implied — a client literally cannot render an
  internal note, and the same item is a live control for a reviewer and an inert badge for a preparer.
- **Complexity dataset (09):** `data/items.ts` deterministically generates 220 items; search,
  faceting, grouping, and progressive disclosure all run against that volume.
- **Collaboration (02):** threads, internal/client visibility filtering, and posting are live
  in-memory; internal messages are filtered out for users without internal access.
- **Client onboarding (03):** fully clickable — uploading documents animates and marks the step
  done, the questionnaire is interactive (pre-filled), and reviewing & submitting the packet
  completes onboarding and switches the home to steady-state status. Progress persists in
  `sessionStorage`. (Approving the *finished* return is a later lifecycle step, not part of day-one
  onboarding — which is why the status then reads "your CPA is reviewing.")
  - *Progress AND urgency:* a completion ring/checklist for progress, plus a live **filing-deadline
    countdown** (tone escalates as it nears) and a "why now" nudge tied to the next action.
  - *Nav grows up with the client:* during onboarding the client shell shows **only Home** (secondary
    nav deferred until relevant); once onboarding is done it expands to Home / My documents / Messages
    — a concrete "the interface changes once onboarding is done."

**Simulated (faked, per the brief):**
- **No real OCR / AI model.** Extractions, confidence scores, regions, and rationales are
  hardcoded (`data/returns.ts`); `lib/ai.ts` is a deterministic stub shaped like a real response.
- **No backend / auth.** The login screen is a role switch (persisted in `sessionStorage`), not
  real authentication — no passwords, no server.
- **One return is fully built out** (Priya's 1040) — it's the only one with real line-by-line
  fields, traceable sources and working recompute. The other 160 are populated enough to exercise
  the dashboard, review queue, capacity view and tabs; opening one shows a note on the Review tab
  but its Progress and Discussion tabs still work.
- **Uploaded files aren't stored** — the upload flow simulates reading a pre-set sample of
  documents; it's the flow and feedback that are being demonstrated.

## Design decisions worth calling out

- **Three challenges, one screen.** Traceability (01), affordances (08), and AI trust (10) are the
  same review moment, so they share one drawer: reasoning + evidence on the left, the source
  document on the right, correction actions pinned to the bottom.
- **Roles change the product, not a toggle.** Switching persona swaps the front door, the nav, and
  what you can touch — a client and a preparer are effectively using different apps built on one shell.
- **Status means one thing to everyone (06).** There's a single canonical pipeline; the *only*
  thing that varies by audience is how much internal detail is shown, never the meaning of a stage.
- **Complexity is deferred, not hidden (03/09).** A new client sees one next action; a preparer
  gets 220 items but with search, facets, and collapsible hierarchy so volume stays navigable.
- **Honest calculations.** Derived lines genuinely recompute, so the "calculated" affordance tells
  the truth when you correct a source number — which is the trust the product is selling.

## Project map

```
src/
  lib/
    affordance.ts   # single source of truth for the 08 state system
    recompute.ts    # real derived-field calc engine (incl. tax brackets)
    ai.ts           # stubbed AI — confidence bands, suggested actions
    format.ts
  data/
    personas.ts     # roles + capability model (05)
    returns.ts      # hero 1040 (fully traced) + worklist dataset
    priority.ts     # dashboard ranking (07)
    items.ts        # 220-item generator (09)
    threads.ts      # collaboration threads (02)
    progress.ts     # status pipeline + timeline (06)
    onboarding.ts   # client first-run steps (03)
    documents.ts
  components/
    AppShell.tsx           # auth gate, top bar, user menu, breadcrumbs (04/05)
    Affordance.tsx         # generic state shell + StateTag, reused on every screen (08)
    AffordanceValue.tsx    # the numeric-return-line specialisation of it (08)
    Legend.tsx             # the shared key — same component on all three surfaces (08)
    TracePanel.tsx         # trace + trust drawer (01/10), permission-aware
    DocumentFacsimile.tsx  # HTML source-form renderings with highlightable boxes
    tabs/
      ReviewTab.tsx        # 01 · 08 · 10
      ProgressTab.tsx      # 06
      DiscussionTab.tsx    # 02
  pages/
    Login.tsx              # sign-in screen, three roles (05)
    Landing.tsx            # role-aware landing switch (05)
    Dashboard.tsx          # preparer/reviewer ranked worklist (07)
    FirmOverview.tsx       # admin portfolio — capacity, bottlenecks, risk (05)
    ReturnWorkspace.tsx    # tabbed return shell + breadcrumbs (04)
    WorkItems.tsx          # firm-wide documents & items navigator (09)
    ReviewQueue.tsx        # reviewer landing (05)
    client/                # ClientHome (03/06), ClientDocuments, ClientMessages (02)
```

Built with Vite + React + TypeScript. No UI framework — the design system is hand-written CSS
(`index.css` tokens + `styles/app.css` + `styles/features.css`) so every treatment is deliberate.
