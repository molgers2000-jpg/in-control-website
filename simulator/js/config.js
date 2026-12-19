// Commercial and product settings in one place. Nothing else in the app hard codes a price,
// a product name or an entitlement. Phase 2 moves this into the database and the admin screen.
export const CONFIG = {
  assistantName: "Sam",
  currency: "€",
  // Stripe. Set open: true after the setup steps in supabase/SETUP.md (section 9). mode "test" shows the test card hint.
  payments: { open: false, mode: "test", provider: "stripe" },
  products: {
    think:    { order: 1, verb: "Think",    title: "Can I trust AI?",            promise: "I want to feel confident using AI.",                                         achievement: "Checker",    price: 9,  unit: "Answer",   status: "building" },
    create:   { order: 2, verb: "Create",   title: "Can I make AI work for me?", promise: "I want to produce better work with AI.",                                     achievement: "Pilot",      price: 29, unit: "Task",     status: "planned" },
    delegate: { order: 3, verb: "Delegate", title: "Can I delegate work to AI?", promise: "I want to spend less time on repetitive work without losing control.",       achievement: "AI Manager", price: 49, unit: "Workflow", status: "planned" },
    lead:     { order: 4, verb: "Lead",     title: "Can I lead a digital team?", promise: "I want to achieve outcomes I couldn't achieve alone.",                       achievement: "Navigator",  price: 69, unit: "Outcome",  status: "planned" }
  },
  society: { monthly: 9, yearly: 89, trialMonths: 3, autoConvertTrial: false },
  // Live entitlements: "access" is guaranteed, "eligible" means you can be selected.
  live: {
    free:     { access: ["Monthly public Live Experiment"] },
    think:    { access: ["Selected recordings"] },
    create:   { access: ["One live group session"] },
    delegate: { access: ["Group session"], eligible: ["Submit an AI Clinic case"] },
    lead:     { access: ["Advanced live session"], eligible: ["Navigator Roundtable invitation"] }
  },
  // Assessment rule for level tests: four new challenges, three must succeed.
  levelTest: { challenges: 4, toPass: 3, retriesFree: true }
};
export const PRODUCT_ORDER = Object.entries(CONFIG.products).sort((a, b) => a[1].order - b[1].order).map(([k]) => k);
export const price = p => CONFIG.currency + CONFIG.products[p].price;
