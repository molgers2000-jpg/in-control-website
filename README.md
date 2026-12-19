# In Charge of AI

Live site: inchargeofai.com (homepage game, quiz, accounts via Supabase, emails via Resend).

New: **The Human Agency Simulator** at `/simulator/`, built next to the live homepage so production stays untouched until Menno switches over.

- Product spec: [docs/SPEC.md](docs/SPEC.md)
- Audit and conflicts with the current site: [docs/AUDIT.md](docs/AUDIT.md)
- Phased checklist and phase reports: [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md)
- Prices and products: `simulator/js/config.js`. Scenarios: `simulator/js/content/`.

Run locally: `python3 -m http.server` in the repo, then open http://localhost:8000/simulator/.
