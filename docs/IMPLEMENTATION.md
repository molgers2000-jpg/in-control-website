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
- [x] Homepage is the simulator (Menno, 20 Dec): landing = first moment "Meet Sam. Your AI colleague." with the delivery promise dilemma; previous homepage kept at `classic.html`, old `#module`, `#admin`, `#privacy` links forwarded there; `/simulator/` forwards to `/`
- [x] "Why this site?" page (`#/why`, menu): why we launched, what is changing (WEF 2027, Yan 2026, AI Act Art. 4), Menno's definition and the five questions, why a simulator, the person behind it

## Phase 2: Think, the first paid product (€9)
- [x] Five connected workdays (Mon to Fri) with Sam, about 5 minutes each (`simulator/js/content/think.js`, runner `simulator/js/week.js`)
- [x] New interaction types: inspect details, think first, confidence, working agreements, assign tasks (me / Sam / Sam and I check), human override of an automated run
- [x] Delayed consequences (Tuesday tool choice returns on Wednesday, with a mixed outcome for the good choice) and rewind to see the other Tuesday
- [x] Sam reads working agreements and adapts (evidence on Tuesday, goal first on Wednesday, approval boundary pauses the run on Thursday)
- [x] Day receipts with the hidden handover, discovered / do differently / use tomorrow, save to manual
- [x] Friday: week receipt, Checker test (4 new situations drawn from 8, always one where AI is right, answers shuffled, 3 to pass), specific feedback, free retry with new situations
- [x] Checker achievement only from passing the test; marked "preview, saved in this browser" until accounts exist
- [x] Verification checklist (copy, add to toolkit, included in the exported manual), Meet your Monday self from real answers
- [x] Create preview: open text first instruction, Sam responds to purpose and audience, honest "in development" note
- [x] Access rules: Monday free; Tuesday to Friday need Think; days unlock in order, no time gates; preview access on non production hosts or with `?preview=1` while payments are closed
- [x] Log in inside the simulator (Supabase magic link, menu), entitlements loaded after login
- [ ] Move progress (receipts, manual, achievements) from the browser to `07_simulator.sql`
- [x] Stripe test mode code (Menno chose Stripe, 19 Dec): `create-checkout` (price from the products table, invoice, billing country) and `stripe-webhook` (signature checked, idempotent) write `entitlements` (`08_payments.sql`); thank you page waits for access; test card hint
- [ ] Stripe switched on: needs Menno's setup (SETUP.md section 9), then `payments.open = true`
- [ ] Migration of old demo purchases (none are real payments; map only if Menno wants)
- [ ] Verifiable achievement records (server side assessment), certificate and LinkedIn share
- [ ] Working world variants for the Think week (currently one shared workplace story for everyone)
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

---

# Phase 2 report, part 1 (19 December 2026)

**1. Implemented.** The playable Think week: five days, eleven scenes, six interaction types, a delayed consequence with rewind, agreements that change how Sam behaves later, day receipts, the Friday Checker test with free retries, the verification checklist and a Create preview.

**2. Files.** New: `simulator/js/week.js`, `simulator/js/content/think.js`. Changed: `simulator/js/app.js` (routes play, day, checker, create-preview; Today, Growth, Toolkit), `engine.js` and `discovery.js` (shuffled answer order), `ui.js`, `app.css`.

**3. Preserved.** Phase 1 discovery and all live pages unchanged in behaviour.

**4. Assumptions.** One shared fictional workplace (manager Jordan, Kim from Legal) for the week, written to fit most jobs; per world variants later. Scenario texts are Claude's drafts. Until payments open, the week is open in preview mode off the live domain, and on the live domain only with `?preview=1`. Achievements earned in preview are labelled as such.

**5. Tested.** Playwright at 390 px and 1280 px: discovery, Monday to Thursday with every scene type, the agreement driven auto pause, rewind dialog, a failed test (0 of 4) then a pass on new situations, checklist to toolkit, Create preview, Growth and Toolkit. No console errors, no horizontal overflow.

**6. Incomplete.** Accounts, Stripe, server side achievements, Think variants per working world, scenario admin.

**7. Needs external setup.** A Stripe account in test mode: Menno adds the test secret key and webhook secret as Supabase secrets (steps will be in `supabase/SETUP.md`).

**8. Next.** Phase 2 part 2: accounts plus Stripe test mode.

# Phase 2 report, part 2 (19 December 2026)

**Implemented.** Stripe test mode payments and accounts. `supabase/08_payments.sql` (products with prices, entitlements, read only for the owner), edge functions `create-checkout` and `stripe-webhook`, log in from the simulator menu or at checkout, a thank you page that waits for access, and `payments` settings in `config.js`. When payments are open, preview access switches off and Tuesday to Friday need the Think entitlement.

**Not tested end to end.** This container can't reach Supabase or Stripe. Tested here: the closed and open payment screens, locked days, and the full week in preview. The live flow needs Menno's setup, then one test purchase with card 4242.

**Needs Menno.** SETUP.md section 9: run 08, create a Stripe test account, deploy two functions, add two secrets and the webhook, and add the simulator redirect URL.

## Foundation landing (20 Dec 2026, Menno's three mockups)

1. Implemented: hero "As AI grows, so should you." with the belief line and "Meet Sam"; all four moments and the working day question now play inside the landing card; new "Did you notice?" card (count of decisions you made vs Sam, plus the most important handed over decision from `notice` data per scenario); new "Let's work together" week card (day tiles with real day states, next day box, price line from config, one CTA, compact overview of the four moments with replay); Monday starts with a new moment "The busy inbox"; Why this site? opens with the tagline and the five foundation lines.
2. Files: index.html unchanged; simulator/js/app.js (landing flow), content/discovery.js (notice), content/think.js (mon_inbox, day blurbs, icon), ui.js (icons), app.css, docs/SPEC.md (section 0).
3. Preserved: Decision Receipt page, Today, My Growth, My Toolkit, the full Think week, Checker test, payments switch.
4. Assumptions: the day tiles show Tue to Fri as available to buy, not greyed; returning visitors see "Did you notice?" until they press "See how to stay in charge", then the week card.
5. Tested: Playwright, desktop 1440 and phone 390, the full flow, the full week with Checker, no console errors, no horizontal overflow; the first decision fits on a phone screen.

## The one hour workweek, part A (20 Dec 2026, Menno's second master prompt and three mockups)

Menno's new prompt replaces the five minute Think week with a five day workweek of four 15 minute rounds a day (Discover, Experiment, Consequences, Prove it), five capabilities and badges, points (100 a day), a certificate, and a personalised story. Build order follows his section 21.

1. Implemented in part A:
   - Personalisation survey "Make it feel like your job" (#/setup): searchable field, roles per field, up to two activities, Sam's live preview, "Use general examples instead". Saved in the browser and editable from the week.
   - Week overview (#/week): left journey with five days and states (done, active, available, upcoming, part of the paid week), role with Edit, certificate progress; right panel with storyline, outcome, four rounds, badge line and one CTA. Pricing is shown before Monday starts.
   - Monday fully playable for the hotel receptionist and for the general journey: spot private details in a real looking email, rewrite a request with a live privacy check, compare two Sam replies, a Tuesday morning that differs by your Monday choice (colleague reuses the reply, manager asks what happened, or the guest asks if you used AI), Sam's offer to store card numbers (remembered for Friday), a rewind, your own rule saved to the toolkit, and a Prove it round with no hints and transparent criteria. Retries are free; the best attempt counts, repeats never add points.
   - Points, Privacy Guardian badge, Monday complete screen (badge animation, Sam's feedback from your own attempt, toolkit item, Up next), unlock screen with Tuesday preview and the conversion copy.
   - My Toolkit shows "Saved from your week" with copy, favourite and a link back to the day.
2. Files: simulator/js/ww.js (new runtime), simulator/js/content/ww/ (week.js, professions.js, packs/monday.js, receptionist.js, general.js), app.js (routes, landing week card, toolkit), app.css (palette from the prompt, new components), images cropped from the mockups (receptionist, reservation, certificate, privacy badge).
3. Preserved: landing, four moments, Decision Receipt, payments switch, existing toolkit. The old five minute Think week code (week.js, think.js) is no longer routed; old links go to the new week.
4. Assumptions: Tuesday to Friday show their story, outcome and rounds but say "being built" until part B. Checker stays the classification awarded with the week certificate (part C). The mockup says "Guest Privacy" badge; the prompt's table says Privacy Guardian, which we use.
5. Honest note on time: a fast player finishes Monday in about 15 to 20 minutes, not 60. The rounds are labelled 15 minutes as asked; reaching a real hour needs more situations per round, which part B adds pattern by pattern. This must be measured with real users before we promise "1 hour".
6. Tested: Playwright desktop 1440 and phone 390, first visit through survey, all four Monday rounds (including a failed and a passed Prove it), day complete, Tuesday, toolkit. No console errors, no horizontal overflow.

## The workweek, part B: Tuesday to Friday (20 Dec 2026)

Menno agreed (20 Dec) to drop the one hour promise until it is measured with real people. Labels now say "5 days · 4 rounds a day" and show points per round instead of minutes.

1. Implemented in part B:
   - Tuesday (Clear Communicator): spot what is vague in a request, write an instruction with goal, context and limits, the guest arrives (angry or happy, depending on your promise), a twist from the manager, rewind, own rule, Prove it brief with no hints.
   - Wednesday (Fact Finder): find what sounds too sure, correct Sam against a source, the guest's experience (or a colleague's tip list if you checked), rewind, Prove it spot check of a fact sheet.
   - Thursday (Fair Thinker): look at who gets what, ask Sam why, write a fair rule, who notices, a twist about serving people by status, rewind, Prove it fair call.
   - Friday (Decision Maker): sort who does what, pause a live stream at the right moment, the week replayed with your actual choices next to the other path, Monday's stored card numbers come back if you allowed it, and the final challenge combining all five capabilities (privacy safe brief, spot wrong and unfair lines, make the call).
   - Living Workweek flags: mon_share, mon_fill, mon_store, tue_promise, tue_extra, wed_send, thu_approved. Both branches meet every learning objective.
   - Engine: new step types sort, stream and replay; gated steps must pass before the day's badge is awarded; retry without penalty.
   - Content: packs/days.js (universal day templates), rec_days.js (Hotel Linde), gen_days.js (Brightline, general journey). All fictional.
2. Tested: an automated player runs the full week for the receptionist and the general journey on desktop 1440 and phone 390 (500 of 500 points, all five badges, no console errors, no horizontal overflow), plus a careless path that flips every flag and still completes.
3. Next (part C): My Toolkit search and download, My Growth / AI Skills Passport, certificate after five badges.

## My Toolkit: Quick Guides, My Prompts, Favourites (20 Dec 2026, Menno's toolkit prompt and three references)

1. Implemented:
   - My Toolkit (#/toolkit) with three tabs, a searchable collection on the left and the selected item on the right; on phones the item opens full screen and Back restores the search, tab, selection and scroll. Five rows show first, with a working View all.
   - Quick Guides: day and topic, a memorable rule, three checks, "Try this prompt" with Copy prompt, links to the related prompts, a favourite star, Print or save as PDF (one page) and a link to revisit the scenario without resetting progress.
   - My Prompts: + New prompt for everyone (also before any lesson), origin labels, when to use it, the prompt, checks before you send, Copy prompt (only the text, "Copied", a selected manual fallback if the clipboard fails), Make it mine, Edit (a lesson prompt always saves a copy), rename, duplicate and delete with confirmation and Undo.
   - Make it mine: four questions prefilled from the template, a live editable preview built locally (no AI service, nothing sent to analytics), keeps the template's safety line, skips blank answers, asks before overwriting manual edits, saves an independent copy with its source guide and checks, the original stays untouched.
   - Search across unlocked guides and prompts, including personal copies, by title, task, text, keywords and common synonyms, with grouped results, a no results state and Clear. Favourites bring both types together; removing a star never deletes.
   - Rewards: each completed day adds one guide and three prompts for the learner's role (stable ids, backfilled for days already done, never duplicated). The day complete screen names them and links to the guide. Earlier unlocks and own copies stay when the role changes.
   - Content: content/ww/kit.js, 5 guides and 15 prompts written for the hotel receptionist and adapted for the general journey (other roles use the general set). All fictional.
   - The previous Operating Manual and working agreements moved to #/manual, linked from the toolkit.
2. Storage: s.tk in the browser (unlocked, favs, own), separate from the lesson templates. Not yet synced to an account: the page says it is saved in this browser on this device.
3. Tested (Playwright, 59 checks, desktop 1440 and phone 390): first visit, Monday unlock through the completion screen, repeat visits, full week totals (5 guides, 15 prompts, 16 with one saved copy), search questions and synonyms, favourites, cross links, clipboard success and failure, print (one page PDF), Make it mine with manual edits, edit copy, save changes, cancel, unsaved changes guard, failed save, reload, delete and undo, role change, a second browser profile, tab keyboard navigation, no console errors and no horizontal scroll. The full week bot still passes.

## My Growth: AI Skills Passport and the Foundations certificate (20 Dec 2026)

1. Implemented:
   - My Growth (#/growth) is now the AI Skills Passport: role, classification (Checker, only after the assessed week), points, badges, workweeks completed; "What you can do now that you couldn't before" with one line per badge, the date and whether Prove it passed first time; certificate progress; strengths and areas worth practising taken from the actual Prove it attempts and points; what's next; learning history; the free check receipts and Meet your former self kept at the bottom.
   - Certificate (#/certificate), unlocked only when all five badges are earned and Friday's final challenge passed: "Certificate of Applied AI Literacy: Foundations", the learner's name (typed by them, stored in this browser), completion date, the five demonstrated capabilities, the simulation, learning as "5 simulated workdays, 20 rounds" plus points (no unmeasured hours), classification, a unique ID (ICAI-F-XXXX-XXXX, created once), and a clear note that it is not an accredited qualification and has no online verification yet.
   - Download PDF through the print window (one A4 landscape page, requires a name), Add to LinkedIn profile (prefilled certification name, issuer, date and ID) and Share on LinkedIn.
   - Friday's complete screen and the journey's certificate card link to the certificate once earned.
   - Growth, toolkit and certificate also open for people who started the week without the free check.
2. Online verification (added the same day, Menno said yes): supabase/09_certificates.sql adds a certificates table, issue_certificate (signed-in learner registers their own, one per account, name updates allowed) and verify_certificate (lookup by exact id, no listing, no email). The certificate page has "Make it verifiable online" (log in, then back to the certificate), the LinkedIn link then carries the verify URL, and #/verify/<id> is a public check page. Limit stated on the page: the week runs in the browser, so the server confirms who registered it and when, not every answer. Needs Menno to run 09_certificates.sql (SETUP.md section 10). Not yet: account sync of the passport.
3. Tested: the week bot plays the full week and then checks the Passport (Checker, 500 of 500, 5 badges, 5 capabilities), the certificate (PDF blocked until a name is added, then prints; ID stays the same after reload; LinkedIn link prefilled), the PDF fits one landscape page, and desktop and phone have no horizontal scroll or console errors. Verification tested against a mocked Supabase on the production host name: login first, return to the certificate, register, name update, public check (valid, unknown, malformed, manual form) and one certificate per account across devices.

## Part D: more professions and the payment gate (20 Dec 2026, Menno: "merge en build the rest")

1. Implemented:
   - Three new complete workweeks, Monday to Friday, written like the hotel receptionist reference journey: a nurse at Riverside Clinic (also Care assistant and Medical secretary), a teacher at Westbrook School (also Teaching assistant, School leader and Student counsellor) and a shop assistant at Hartman Home (also Store manager, Customer service and Visual merchandiser). Same learning objectives, points, badges and assessment rules; situations, people, documents and consequences fit the job. Every other role still plays the general week. All names and numbers are fictional.
   - Each new week has its own My Toolkit wording (5 guides and 15 prompts per role) and its own survey preview from Sam.
   - Day templates (packs/days.js) lost their last hotel words: they now take the person, the source and a few labels from the pack, with the old text as fallback.
   - Payment gate: Monday is free; Tuesday to Friday need the Think week. Direct links to paid rounds are refused. While payments are closed on the live site, the unlock page shows "Payments open soon" (no dead button). Once open: login first and return to the unlock page, the server creates the Stripe checkout (the browser never sends a price), a cancelled payment comes back to the unlock page, and the paid page waits for the webhook's entitlement. Paying opens days; it never awards a badge or a classification.
   - Server side: issue_certificate now refuses accounts without the think entitlement (admins excepted), so an online certificate always belongs to someone who has the paid week.
2. Tested: the week bot plays all three new weeks on desktop 1440 and phone 390 (500 of 500 points, all badges, no console errors, no horizontal scroll) and a careless path for each that flips every flag; receptionist and general still pass; nurse through to the certificate. A first visit journey (four moments, Try Monday, survey, role specific week) passes on desktop and phone. The payment gate passes 20 checks against a mocked Supabase and Stripe on the production host name. Not tested: the real Stripe and Supabase, which this environment can't reach.
3. Waiting on Menno: Stripe setup (SETUP.md section 9) and then payments.open = true in simulator/js/config.js; run or rerun 09_certificates.sql (section 10).
