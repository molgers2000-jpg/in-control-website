// The Foundations workweek: five capabilities, five days, four rounds a day.
// Universal learning design lives here (capability, outcome, badge, points per round).
// Profession specific story lives in packs (packs/*.js) so new professions need no new screens.

export const ROUND_XP = [20, 25, 25, 30];           // Discover, Experiment, Consequences, Prove it. 100 a day, 500 a week.
export const ROUND_KIND = ["Discover", "Experiment", "Consequences", "Prove it"];
export const ROUND_MIN = 15;                          // planned minutes per round (see docs/IMPLEMENTATION.md on measured time)

export const WW = {
  id: "foundations", title: "Your week with Sam", product: "think",
  certificate: "Certificate of Applied AI Literacy: Foundations", workload: "5 simulated workdays, 20 rounds",
  days: [
    { id: "mon", day: "Monday", free: true, capability: "protect", skill: "Protect information",
      outcome: "Use AI while protecting sensitive information", badge: { id: "privacy", name: "Privacy Guardian", img: "simulator/img/badge-privacy.webp" } },
    { id: "tue", day: "Tuesday", capability: "instruct", skill: "Give clear instructions",
      outcome: "Get useful results by giving effective instructions", badge: { id: "clear", name: "Clear Communicator" } },
    { id: "wed", day: "Wednesday", capability: "verify", skill: "Verify information",
      outcome: "Identify errors and verify what AI tells you", badge: { id: "fact", name: "Fact Finder" } },
    { id: "thu", day: "Thursday", capability: "fair", skill: "Recognise bias",
      outcome: "Spot unfair assumptions and challenge recommendations", badge: { id: "fair", name: "Fair Thinker" } },
    { id: "fri", day: "Friday", capability: "judge", skill: "Exercise judgment",
      outcome: "Decide when to use AI, question it or take over", badge: { id: "judge", name: "Decision Maker" } }
  ]
};
export const dayDef = id => WW.days.find(d => d.id === id);
