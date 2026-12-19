# Implementation checklist

Status per phase of [SPEC.md](SPEC.md). [x] done, [~] partly, [ ] not started. Update this file in every PR.

## Phase 1: the new foundation (PR "Human Agency Simulator, phase 1")
- [x] Audit of the existing application ([AUDIT.md](AUDIT.md))
- [x] Isolated redesign at `/simulator/` (live homepage untouched, `noindex`)
- [x] New design system (`simulator/app.css`): white, off white, ink, yellow, soft yellow insights, blue gray for AI, green only for real completion, Manrope
- [x] Simple navigation: Today, My Growth, My Toolkit (top on desktop, bottom on phones), discreet menu; hidden during the first discovery
- [x] Free discovery: supplier moment plus purpose, delegation and accountability moments, about 3 minutes, no account
- [x] Four of the five situation types used, never announced in advance (AI wrong on a fact, wrong problem, AI right, missing context / needs a person)
- [x] Personalization after the first decision, multi select, skippable, changeable from the menu; 6 working worlds plus a default for every moment after the first
- [x] Sam: configurable name, switch derived mark, always labelled as simulated, "About Sam" explains limits
- [x] Think First mechanic in moment 2 (choose your goal before Sam speaks)
- [x] Decision Receipt: who did what, the hidden delegation insight, "what was really going on" on expand
- [x] Free result: habits, strengths, blind spot, discovered / do differently / use tomorrow, copy and save to manual, preview of Think
- [x] No achievement, level or certificate from the free discovery (Growth shows "None yet")
- [x] AI Operating Manual v0: add, edit, remove, copy instruction, copy all, download as Markdown
- [x] Working agreements with Sam (5 toggles, stored)
- [x] Meet your former self from real replays only, honest wording when there is no improvement
- [x] Privacy: data stays in the browser, research consent off by default, download and delete my data
- [x] Prices, products, live entitlements and level test rule in one config file
- [x] Anonymous funnel events into the existing `events` table (sim_view, sim_start, sim_choice, sim_ctx, sim_done, ...)
- [x] Data model draft for Phase 2 (`supabase/07_simulator.sql`, not run)
- [ ] Switch the homepage to the simulator (Menno's decision; until then the live quiz still awards levels)

## Phase 2: Think, the first paid product (€9)
- [ ] Five connected workdays (Mon to Fri) with Sam, about 5 minutes each
- [ ] Delayed consequences (Monday choice returns on Wednesday) and rewind
- [ ] Sam reads working agreements and adapts (Invisible Handover v1)
- [ ] Personal verification checklist, AI awareness profile, manual chapter 1
- [ ] Checker assessment (4 new challenges, 3 to pass, free retries, new variations) and earned record
- [ ] Free Monday preview, then Create opening challenge as preview after Checker
- [ ] Accounts in the simulator (reuse Supabase magic link), move progress to `07_simulator.sql`
- [ ] Payments in test mode (provider to choose: Mollie or Stripe), entitlements, migration of old demo purchases
- [ ] Optional 14 question diagnostic ported without levels (placement only)

## Phase 3: Create, Delegate, Lead
- [ ] Create (open text instructions, quality criteria), Delegate (workflow design, exceptions, approvals), Lead (several assistants that disagree)
- [ ] Practical assessments, experienced route placement challenge, certificates with verify codes, LinkedIn sharing
- [ ] Growth history, Meet your former self per level

## Phase 4: Live with Menno
- [ ] Event types, calendar, registration, capacity, waiting list, eligibility, invitations, live voting, replays (reuse live_sessions and reminder emails)
- [ ] Golden Invitation (suggested, Menno approves), Friday Decision

## Phase 5: Navigator Society
- [ ] Membership €9 / €89 with honest trial, monthly challenge, Collective Intelligence, circles, Bring Your Dilemma, roles, quarterly benchmark, living manual

## Phase 6: Scale
- [ ] Specialist simulators, corporate credits and aggregate insights, research dashboard, Summit

---

# Phase 1 report (19 December 2026)

**1. Implemented.** A working free discovery at `/simulator/`: four moments with Sam, a personalization question, the Decision Receipt, an honest habits result with a reusable instruction, Today, My Growth (journey, receipts, former self), My Toolkit (manual and agreements), privacy controls and a Think preview page.

**2. Files.** New: `simulator/index.html`, `simulator/app.css`, `simulator/js/{app,engine,store,ui,config}.js`, `simulator/js/content/{discovery,contexts,toolkit}.js`, `docs/{SPEC,AUDIT,IMPLEMENTATION}.md`, `supabase/07_simulator.sql`. Changed: `README.md`. Not changed: `index.html` and every live page.

**3. Preserved.** The whole live site, accounts, emails, admin and events. The simulator reuses the logo, Manrope, the supplier moment and the anonymous events table.

**4. Assumptions.** Built as a separate page so production stays safe. Progress stays in the browser in Phase 1 (no account needed for free). Moment 1 is the same for everyone because personalization is asked after it. The free result describes habits only. Scenario texts are Claude's drafts for Menno to review. "AI Manager" and all prices follow the brief.

**5. Tested.** Playwright on desktop 1280 px and phone 390 px: full first run, personalization, all option types, receipt, result, save to manual, Today, replay, former self, toolkit add / edit / agreements, Think page; no console errors, no horizontal overflow.

**6. Incomplete.** Think week itself, payments, accounts inside the simulator, assessment and achievements, admin for scenarios. The live homepage still awards levels until the switch.

**7. Needs external setup.** Nothing for Phase 1. Phase 2 needs a payment provider account (test mode) and running `07_simulator.sql` once reviewed.

**8. Next.** Phase 2: the Think week, starting with Monday as a free preview.
