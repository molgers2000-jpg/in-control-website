# Audit of the current platform (19 December 2026)

## What exists today (main, live at inchargeofai.com)
- **Stack:** static GitHub Pages site, one large `index.html` (about 137 KB, inline CSS and JS), plus `ai-literacy-2032.html` and `for-employers.html`. Supabase (auth by magic link, Postgres with row level security, edge functions) and Resend for email. Vendored `supabase.js` v2.
- **Homepage game (PR 8):** four moments where "the AI tries to fool you", a ladder panel (Passenger, Checker, Pilot, Navigator), a 14 question quiz, sign up gate with privacy notice, result with a level, level board with modules (watch, do, prove), level tests (pass 3 of 4, stored in the browser), live sessions list, pricing (single level €69, Navigator Pass priced by distance €149 / €119 / €89), founder section, FAQ.
- **Accounts and data (Supabase):** `profiles`, `quiz_results`, `progress`, `purchases` (product `module` or `journey`, source `demo`), `live_sessions`, `live_session_links`, `reminder_log`, `events` (anonymous counts), `activation_log`, founding counter and public counts RPCs.
- **Email:** login links, activation email, live session reminders 3 days and 1 hour before (pg_cron every 15 minutes).
- **Admin (#admin):** schedule live sessions with meeting links, funnel counts, reminder preview.
- **Checkout:** on the live site a waitlist (event `waitlist`), simulated payment in demo mode. No payment provider connected.
- **Content worth keeping:** the supplier moment, planted error and outcome questions in the quiz, module lesson drafts, level test traps with revise tips, Menno's founder story and proof points, WEF 2027 and verified research (Yan 2026; Liu et al. 2026).

## Conflicts with the new direction
| Today | New spec | Plan |
|---|---|---|
| Free quiz awards a level, including Navigator | Free discovery never awards a level or credential | Simulator awards nothing; live homepage keeps it until Menno switches the homepage to the simulator |
| Passenger is a visible level | Passenger retired as an award, internal pattern only | Simulator uses it internally (`internalPattern`) only |
| Ladder Passenger, Checker, Pilot, Navigator | Think, Create, Delegate, Lead with Checker, Pilot, AI Manager, Navigator | New journey in `simulator/js/config.js` |
| €69 per level, pass €149 / €119 / €89 by distance | €9 / €29 / €49 / €69, one time, configurable | Prices in config; old prices stay on the live page until switch |
| Dark ladder panel, many sections, long homepage | Light, one focal point, minimal navigation | New design system in `simulator/app.css` |
| Modules and video lessons as the core | Workday simulator; videos appear when relevant | Lesson drafts to be reused inside simulator days |
| Level tests in localStorage | Verifiable earned records | Server side attempts and achievements (`supabase/07_simulator.sql`) |
| Purchases: `module` / `journey` | Products think / create / delegate / lead, society, events | New `entitlements` table; old purchases map to entitlements at migration (none are real payments yet, all `source = demo`) |

## Protecting production
The redesign is built in `/simulator/` (not indexed, `noindex`). The live homepage is unchanged. Switching the homepage is a separate, explicit decision for Menno.
