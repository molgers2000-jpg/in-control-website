# In Charge of AI: The Human Agency Simulator

Master product specification. Source: Menno's master implementation prompt of 19 December 2026, which supersedes earlier design and commercial concepts where they conflict. This file is the persistent source of truth; update it when Menno decides something new. Progress lives in [IMPLEMENTATION.md](IMPLEMENTATION.md).

## 0. Strategic foundation (Menno, 20 Dec 2026)

This is the source of truth. Every design decision, learning experience, commercial offering and communication should reinforce it.

**In Charge of AI. As AI grows, so should you.**

| | |
|---|---|
| WHY, our belief | Everyone deserves the opportunity to remain capable, confident and valuable in an AI powered world. |
| HOW, our approach | By practising realistic work situations, experiencing consequences and developing independent judgment. |
| WHAT, our product | An interactive AI literacy simulator and lifelong professional learning community. |
| MISSION, our purpose | Make AI literacy accessible to every working person. |
| VISION, our ambition | A world where artificial intelligence strengthens human capability and agency. |

Design rule from the same day's mockups: the landing page is one screen. The hero ("As AI grows, so should you.", the belief, "Meet Sam, your AI colleague", the illustration) stays put. The card on the right moves through three states: the four moments (1 of 4), "Did you notice?" (an honest count of who decided, and the one decision handed over), and "Let's work together" (the Think week, Monday free, Tuesday to Friday €9).

## 1. Vision
A professional flight simulator for working with AI. The more capable AI becomes, the more human judgment, direction and accountability matter. People discover how they work with AI, experience consequences, practise safely, prove mastery, build a personal AI Operating Manual and keep growing with a community. The game is the learning.

Transformation: curious about AI > confident using AI > better at my work > delegating well > achieving what I never thought possible.

Brand lines: "Imagine what you could achieve with AI." "You don't need to understand technology. You already understand your work." "Your expertise is the starting point. AI is the multiplier." "AI will keep getting better. So should we."

Core concept underneath everything: **human agency**. Used in the learning architecture, not as jargon on screen.

## 2. Audience
Every working person, any industry, seniority or digital skill: teachers, nurses, receptionists, admin, retail, engineers, consultants, technicians, HR, service, entrepreneurs, managers, executives. Never assume AI vocabulary. Explain through everyday situations first, name the concept after. Avoid on screen: large language models, cognitive offloading, agentic orchestration, prompt optimization, automation bias.

## 3. Design: sophisticated simplicity
Light, calm, human, premium. Brand name and yellow switch logo (ON) stay.
Colours: white #FFFFFF, warm off white #F7F7F5, ink #101418, signature yellow #FFD84A (brand, primary action, real progress), soft yellow #FFF6D6 (insights), gray #E8E8E8 (borders, inactive), muted blue gray (AI content), restrained green (genuine completion only). Manrope. One focal point and one primary action per screen, generous whitespace, subtle radius, minimal shadow, minimal navigation. No dark dashboards, particles, neon, robots, confetti, badge overload, walls of text. Mobile first (LinkedIn traffic): big touch targets, decision within reach, no horizontal scroll. Desktop: centred focused learning area. WCAG 2.2 AA, keyboard, reduced motion.

## 4. Core learning experience: the workday simulator
Realistic situations, colleagues, deadlines and an AI colleague. Interaction variety grows: choose, inspect, compare, write instructions, question AI, review AI work, find assumptions, set objectives and boundaries, delegate, design workflows, manage several assistants, respond to surprises. Loop: Experience, Decide, Discover, Understand, Apply, Evolve. Situation first, theory after; existing videos and research appear when the learner has found out why they matter.

## 5. Personalization: "What does your working day look like?"
Asked after the first free decision. Multi select, skippable, changeable: work with people, organize things, work with information, make or fix things, create things, lead people. One principle, many professional variants (reusable scenario architecture), fictional situations, never confidential input.

## 6. Sam, the AI colleague
Configurable name (CONFIG.assistantName). Simple mark derived from the switch logo, not a mascot. Relationship evolves: "I've prepared an answer. What do you think?" > "What would you like us to achieve together?" > "I can take care of this. When should I check with you?" > "The team has prepared three recommendations. We need your direction." Sam remembers agreements and boundaries. Always clearly simulated; never acts in real systems.

## 7. The Invisible Handover
Sam adapts within granted authority. Rubber stamping leads to later consequences; clear objectives, boundaries and challenge make Sam a better partner. Track: who defined the objective, selected the approach, did the analysis, evaluated evidence, made the final decision, set boundaries, took responsibility. Never reward minimal AI use; appropriate delegation is a capability.

## 8. Decision Receipt
End of every workday: who did what (You / Sam), then the key insight ("There was a decision you may not have realized you delegated."). Includes learner decisions, good delegations, AI influenced decisions, missed considerations, positive behaviours, one improvement, one manual addition. Simple first, details on expand. No score overload.

## 9. Replay and delayed consequences
Connected days (Monday choice, Wednesday consequence), rewind to explore alternatives. Real trade offs (time, quality, trust, cost, customers, responsibility, workload, reliability, privacy). No moralizing: good process can end badly and vice versa. Assess reasoning and process, not the outcome.

## 10. AI is not always wrong
Five situation types, never announced: (1) AI correct, trust appropriately; (2) AI factually wrong; (3) AI solving the wrong problem; (4) AI lacks context; (5) AI correct but the call needs human values or accountability. Over checking has a cost too.

## 11. Free discovery
Free, no account, no payment, 2 to 4 minutes. Opens with "Would you trust this answer?" (supplier A €100,000 97% on time vs B €88,000 79%; two equal buttons: "Send the recommendation" / "Check the numbers first"), then three more situations: purpose, delegation, accountability. Reveals habits, strengths, blind spots, a takeaway, a development suggestion and a preview of the paid simulator. **Never awards an achievement, certificate or Navigator status.** The 14 question quiz may stay as an optional deeper diagnostic and placement tool, without any credential.

## 12. Learning and commercial model
FREE: discover yourself. PAID: develop yourself. EARNED: prove yourself.
Customer journey THINK > CREATE > DELEGATE > LEAD; underneath ANSWER > TASK > WORKFLOW > OUTCOME. Passenger is retired as an award (internal pattern only).

| Experience | Simulator | Achievement | Price (one time) |
|---|---|---|---|
| Think: "I want to feel confident using AI." | Can I trust AI? (5 day week: Mon meet your AI colleague, Tue the perfect recommendation, Wed the wrong objective, Thu the delegation dilemma, Fri the consequences; ~5 min a day) | Checker | €9 |
| Create: "I want to produce better work with AI." | Can I make AI work for me? (real simulated assignments) | Pilot | €29 |
| Delegate: "Less repetitive work without losing control." | Can I delegate work to AI? (workload too big to do alone) | AI Manager | €49 |
| Lead: "Outcomes I couldn't achieve alone." | Can I lead a digital team? (researcher, analyst, strategist, challenger, coordinator, communicator) | Navigator | €69 |

Total €156. Prices and entitlements live in configuration, never hard coded. Existing purchases and access are preserved in any migration.

Deliverables per level: Think (receipt, AI awareness profile, verification checklist, manual v1, Checker); Create (instruction templates, collaboration methods, quality framework, manual, Pilot); Delegate (delegation framework, workflow templates, oversight checklist, manual, AI Manager); Lead (orchestration playbook, multi agent principles, decision framework, completed manual, Navigator).

## 13. Advancement and certification
Payment buys access; achievements are earned. Level exam: four new challenges, at least three succeed; advanced levels require practical performance. Transparent criteria, specific feedback, free retries with new variations, verifiable records, downloadable certificates, optional LinkedIn sharing. Two routes: learning route (Think to Lead) and experienced route (free placement challenge decides eligibility only, awards nothing). Navigator only via the practical Navigator assessment. Never claim external accreditation.

## 14. Conversion
At the end of each experience: celebrate, show what you can now do, give a tangible deliverable, introduce a situation needing the next capability, free preview, explain the next simulator, transparent one time purchase. No artificial scarcity, forced subscriptions, paid retakes, fake discounts, countdowns, hidden fees, lost content.

## 15. Personal AI Operating Manual
Living toolkit: principles, verification questions, instruction templates, frameworks, delegation agreements, workflows, approval boundaries, escalation, orchestration principles. Working agreements with Sam (ask my goal first, say when uncertain, challenge my assumptions, show evidence, ask approval before consequential actions) influence later simulations. Add, edit, remove, organize, copy, export, use with any AI tool. Every simulation ends with WHAT YOU DISCOVERED, WHAT YOU CAN DO DIFFERENTLY, WHAT YOU CAN USE TOMORROW.

## 16. Meet your former self
At the end of each level, earlier and current approach to comparable situations, from real responses only. "Same situation. Same AI. A different you." Honest when improvement is unclear.

## 17. Additional mechanics (progressive)
Think First, Confidence Experiment, Confidence Gap (later), Blind Spot, Human Override, The AI Interview, Parallel Futures (illustrative, never a prediction), The Missing AI, Adaptive Challenge. Curated deterministic branching first; live AI only where it adds real learning value.

## 18. Navigation
TODAY ("What can I experience today?"), MY GROWTH, MY TOOLKIT. SOCIETY for members. Settings, support, purchases, calendar in a discreet menu.

## 19. The Daily Judgment
Free, one minute, one decision, one insight. Permanent shareable URL per challenge, no account. Admin to create, schedule, review, publish.

## 20 to 22. Live with Menno, Golden Invitation, Friday Decision
Formats: Live Experiment (30 min, everyone), AI Clinic (45), Human vs AI Challenge (45), Navigator Roundtable (60, max 12), Future of Work Live (quarterly). Configurable entitlements (free: monthly experiment; Think: recordings; Create: one group session; Delegate: group session + eligible for Clinic case; Lead: advanced session + eligible for Roundtable). Standalone prices as hypotheses: free, €19, €39, €79, custom. Event creation, calendar, registration, capacity, waiting list, eligibility, invitations, selection, calendar invites, confirmations, reminders, attendance, live voting, results, replays, recording permissions, case submission. Zoom or Teams links; existing email (Resend) or Brevo. Golden Invitation: system suggests on transparent criteria, Menno approves, never presented as personal if automated, includes beginners. Friday Decision: a case unfolds Monday to Thursday, Menno reveals Friday live.

## 23 to 33. The Navigator Society
"AI will keep getting better. So should we." Monthly global challenge (Jan to Dec calendar in the brief), Collective Intelligence Experiment (commit first, then see real aggregated responses; no rankings; majority is not truth; only genuine data), Navigator Circles (6 to 8 people, switch on when membership allows), contribution roles (Navigator, Challenger, Contributor, Mentor, Ambassador, Fellow), Bring Your Dilemma (moderated, anonymized, permissioned), quarterly Meet Yourself Again benchmark (no false precision), living manual (member chooses updates, never auto overwritten, kept after membership ends). Membership €9 / month or €89 / year, optional 3 month trial with Lead on qualification, never auto converted without explicit agreement. The Navigator credential never depends on membership. Society home: this month's challenge, your circle, live with Menno, toolkit updates; no invented counts or fake social proof. Editorial rhythm configurable without code; no punishment for missing activities.

## 34 to 36. Research, specialist simulators, corporate
The State of Human Agency: consent aware, versioned event tracking, privacy preserving aggregation, admin research dashboard with limits; never claim representativeness. Specialist simulators on the same engine (€19 to €39). Corporate later: credits, sponsored access, team simulations, private challenges, aggregate insights only; never employee surveillance.

## 37 to 39. Admin, architecture, privacy
Admin for content (experiences, scenarios, variants, branching, consequences, feedback, criteria, contexts), commerce, live, community, communications, analytics; authenticated and authorized. Modular data driven engine separating content, simulation logic, assessment, commercial rules, presentation, progress and AI services. Secrets server side, usage limits and fallbacks for AI. EU privacy: minimization, consent, export and deletion, moderation, recording permissions, research choice. Never fabricate evidence, statistics, progress, community activity, testimonials, counts, certifications, attendance or invitations.

## 40. Roadmap
Phase 1 foundation; Phase 2 Think (€9); Phase 3 Create, Delegate, Lead and certification; Phase 4 live; Phase 5 Society; Phase 6 scale. Each phase tested and stabilized before dependent work, with a report: what was built, files changed, what was preserved, assumptions, tests, gaps, external setup needed, next.

## 42. Non negotiables
Every feature must add agency, capability, confidence, judgment, practical value, connection or sustainable learning. Nobody should have to learn how to use the platform. MAKE IT SIMPLE TO START. MEANINGFUL TO CONTINUE. CHALLENGING TO MASTER. VALUABLE TO RETURN.

## 43. Ambition
DISCOVER > SIMULATOR > NAVIGATOR > SOCIETY > SUMMIT > RESEARCH. "I came here to learn about AI. I stayed because it changed the way I work."
