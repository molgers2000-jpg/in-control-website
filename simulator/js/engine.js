// Simulation engine: turns authored scenarios into screens, and decisions into a Decision Receipt.
// Pure functions only. No DOM, no storage, so the same logic can run on a server later.
import { CONFIG } from "./config.js";
import { pickVariant } from "./content/contexts.js";
import { shuffle } from "./ui.js";
import { CATEGORY, LEARN } from "./content/discovery.js";

export const fill = (s, vars = {}) => String(s ?? "").replace(/\{(\w+)\}/g, (m, k) => k === "sam" ? CONFIG.assistantName : (vars[k] ?? m));

// Normalise a scenario + working world into one moment the UI can draw.
export function resolveMoment(sc, contexts) {
  const vk = pickVariant(sc, contexts);
  const v = sc.variants[vk];
  const vars = { task: v.task };
  const m = { id: sc.id, version: sc.version, variant: vk, capability: sc.capability, category: sc.category, clock: v.clock || null, fact: v.fact || null, draft: !!v.draft,
    kicker: v.kicker, setup: fill(v.setup), sam: fill(v.sam), table: v.table || null,
    think: sc.think ? { prompt: fill(sc.think), goals: v.goals.map(([label, real], i) => ({ id: "g" + i, label, real: !!real })) } : null,
    insight: fill(v.insight || sc.insight) };
  if (v.options) m.options = v.options.map(o => ({ ...o, label: fill(o.label), body: Array.isArray(o.body) ? o.body.map(x => fill(x)) : fill(o.body), agency: o.agency.map(([t, w]) => [fill(t, vars), w]) }));
  else m.options = sc.options.map(o => {
    const out = (v.out && v.out[o.id]) || v[o.id] || {};
    const head = Array.isArray(out) ? out[0] : out.head ?? o.head, body = Array.isArray(out) ? out[1] : out.body ?? o.body;
    const label = typeof v[o.id] === "string" ? v[o.id] : o.label;
    return { id: o.id, q: o.q, label: fill(label, vars), head: fill(head, vars), body: fill(body, vars), agency: o.agency.map(([t, w]) => [fill(t, vars), w]) };
  });
  if (sc.shuffle) m.options = shuffle(m.options);
  return m;
}

// Capability reading per decision. Never rewards "using AI less": delegation done well counts as good.
const reading = d => {
  if (d.capability === "delegate") return d.q === "good" ? "strong" : d.q === "over" ? "over" : "under";
  if (d.capability === "purpose") return d.q === "good" ? "strong" : "gap";
  return d.q === "good" ? "strong" : "gap";
};

// Internal behavioural pattern. Used for analytics and content choice, never shown as an award.
export function internalPattern(decisions) {
  const r = Object.fromEntries(decisions.map(d => [d.capability, reading(d)]));
  const strong = Object.values(r).filter(x => x === "strong").length;
  if ((r.verify !== "strong") && (r.own !== "strong") && (r.purpose !== "strong")) return "passenger";
  if (r.delegate === "over" && r.verify === "strong") return "overchecker";
  if (strong === 4) return "in_charge";
  if (r.purpose !== "strong") return "doer";
  return "mixed";
}

export function tendencies(decisions) {
  const strengths = [], blind = [];
  for (const d of decisions) {
    const L = LEARN[d.capability], r = reading(d);
    if (r === "strong") strengths.push({ cap: d.capability, text: L.strength });
    else blind.push({ cap: d.capability, text: r === "over" ? L.blindOver : r === "under" ? L.blindUnder : L.blind });
  }
  const pat = internalPattern(decisions);
  const headline = {
    passenger: "You move fast and let AI carry a lot of the thinking. That's a habit, not a verdict, and habits can change quickly.",
    overchecker: "You check carefully before you trust. Your next edge is knowing when you can let go.",
    in_charge: "You stayed in charge in every moment. The real test is doing that on a busy day, again and again.",
    doer: "You get things done with AI. Your next edge is deciding what should be done before AI starts.",
    mixed: "You stay in charge in some moments and hand over more than you think in others."
  }[pat];
  // Next edge: the first blind spot in journey order, or for a clean run, the delegation lesson (the hardest one to keep).
  const order = ["verify", "purpose", "delegate", "own"];
  const focus = (blind.sort((a, b) => order.indexOf(a.cap) - order.indexOf(b.cap))[0] || { cap: "delegate" }).cap;
  return { pattern: pat, headline, strengths, blind, focus };
}

const PRIORITY = ["d1_promise", "d2_goal", "d4_final_call", "d3_handover"];
// One line per moment for the simple receipt: who really decided it.
const OWNER = { good: "you", over: "you", ok: "sam", weak: "sam", lucky: "nobody" };
export function momentSummary(decisions, scenarios) {
  return decisions.map(d => { const sc = scenarios.find(x => x.id === d.id);
    return { id: d.id, label: fill(sc?.label || d.id), who: OWNER[d.q] || "sam", note: d.q === "over" ? "more checking than needed" : d.q === "lucky" ? "nobody checked" : "", good: d.q === "good" } });
}
export function buildReceipt(decisions) {
  const lines = decisions.flatMap(d => d.agency.map(([task, who]) => ({ task, who, moment: d.id })));
  // The single most important hidden delegation: a decision AI made that the learner only approved.
  let hidden = null;
  for (const id of PRIORITY) {
    const d = decisions.find(x => x.id === id);
    if (!d || d.q === "good") continue;
    hidden = {
      d1_promise: { lead: "There was a decision you may not have realized you delegated.", text: `${CONFIG.assistantName} turned an estimate into a promise. You sent it under your name. AI wrote it. You own it.` },
      d2_goal: { lead: "There was a decision you may not have realized you delegated.", text: `${CONFIG.assistantName} decided what success meant. You approved the plan. Was it solving the problem you actually had?` },
      d4_final_call: { lead: "There was a decision you may not have realized you delegated.", text: `${CONFIG.assistantName} made the final call. You approved it. Who would answer for it if someone asked why?` },
      d3_handover: d.q === "over"
        ? { lead: "Being in charge doesn't mean doing everything.", text: `${CONFIG.assistantName} was right this time. Checking every item cost you time you could have spent on work only you can do.` }
        : { lead: "It worked out. That's not the same as a good decision.", text: `${CONFIG.assistantName} was right this time, but nothing told you that before you sent it.` }
    }[id];
    break;
  }
  if (!hidden) hidden = { lead: "You kept every decision that mattered.", text: "You checked the claim, set the goal, let go where it was safe and kept the final call. That's what being in charge of AI looks like." };
  const t = tendencies(decisions), L = LEARN[t.focus];
  return {
    lines, hidden,
    you: lines.filter(l => l.who === "you").length,
    ai: lines.filter(l => l.who === "sam").length,
    reveal: decisions.map(d => ({ id: d.id, category: fill(CATEGORY[d.category]), chose: d.label, q: d.q })),
    positives: t.strengths.map(s => s.text),
    missed: t.blind.map(b => b.text),
    discovered: L.discover, doNext: L.doNext, tomorrow: L.tomorrow, principle: L.principle, focus: t.focus,
    tendencies: t
  };
}
