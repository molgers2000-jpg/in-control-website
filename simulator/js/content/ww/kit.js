// My Toolkit: one quick guide and three prompts per workday, per profession pack.
// Lesson templates only. What a learner unlocks, stars or writes lives in the store (s.tk).
// Stable ids: "<pack>.<day>_g" for guides and "<pack>.<day>_p1..3" for prompts. All examples are fictional.

const VOCAB = {
  receptionist: { g: "guest", ag: "a guest", gs: "guests", G: "Guest", sys: "booking system", bk: "booking", abk: "a booking", bks: "bookings", stay: "stay", who: "a hotel guest", upg: "room upgrades", visit: "arrival", Visit: "Arrival", rate: "rate", desk: "reception", team: "evening team", topic0: "Guest privacy", scen: "booking" },
  nurse: { g: "patient", ag: "a patient", gs: "patients", G: "Patient", sys: "patient record system", bk: "appointment", abk: "an appointment", bks: "appointments", stay: "appointment", who: "a patient", upg: "extra appointment slots", visit: "visit", Visit: "Visit", rate: "fee", desk: "the clinic desk", team: "next shift", topic0: "Patient privacy", scen: "appointment" },
  teacher: { g: "parent", ag: "a parent", gs: "parents", G: "Parent", sys: "school system", bk: "meeting", abk: "a meeting", bks: "meetings", stay: "meeting", who: "a parent", upg: "places on school activities", visit: "visit", Visit: "Visit", rate: "fee", desk: "the school office", team: "colleague who covers your class", topic0: "Student and family privacy", scen: "parent meeting" },
  retail: { g: "customer", ag: "a customer", gs: "customers", G: "Customer", sys: "order system", bk: "order", abk: "an order", bks: "orders", stay: "delivery", who: "a customer", upg: "workshop places", visit: "visit", Visit: "Visit", rate: "price", desk: "the shop floor", team: "next shift", topic0: "Customer privacy", scen: "delivery" },
  general: { g: "customer", ag: "a customer", gs: "customers", G: "Customer", sys: "your system", bk: "appointment", abk: "an appointment", bks: "appointments", stay: "appointment", who: "a customer", upg: "course places", visit: "visit", Visit: "Visit", rate: "price", desk: "the front desk", team: "next shift", topic0: "Customer privacy", scen: "appointment" }
};
const T = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
const deep = (x, v) => typeof x === "string" ? T(x, v) : Array.isArray(x) ? x.map(y => deep(y, v)) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, deep(y, v)])) : x;

export const TOPICS = { mon: "{topic0}", tue: "Clear instructions", wed: "Checking answers", thu: "Fair suggestions", fri: "Taking over" };

const DAYS = {
  mon: {
    guide: { title: "Protect {g} details", icon: "shield", rule: "Describe the situation. Leave out who it's about.",
      checks: ["Use an AI tool approved by your workplace.", "Leave out names, contact details and {bk} numbers.", "Share only what's needed to write the reply."],
      keywords: "privacy personal data information details name gdpr confidential share sensitive identify safe" },
    prompts: [
      { title: "Reply to {abk} change", icon: "cal", use: "Use when a {g} asks to move their {stay}.",
        text: "Draft a friendly reply to a {g} who wants to change dates. Ask which dates they prefer. Don't promise availability. Leave the {g}'s name blank.",
        checks: ["Check availability in your {sys}.", "Add the {g}'s name yourself."],
        mine: { achieve: "Reply to a request to change dates", who: "{who}", include: "A warm greeting and a question about new dates", avoid: "Promising availability or quoting a price" },
        safety: "Leave the {g}'s name blank.", keywords: "change move reschedule dates booking reservation amend" },
      { title: "Remove identifiers from a request", icon: "doc", use: "Use before you ask AI for help with any {g} message.",
        text: "I want help with a {g} request. I've replaced names, numbers and contact details with placeholders like [{g}] and [{bk}]. Before you answer, tell me if anything in it could still identify a person. Then help me with the request.\n\nRequest: [describe the request in your own words]",
        checks: ["Remove health details as well as names and numbers.", "Keep the original request in your own system, not in the AI tool."],
        mine: { achieve: "Get help with a {g} request without sharing who it's about", who: "{who}", include: "Placeholders like [{g}] and [{bk}] instead of real details", avoid: "Names, phone numbers, email addresses and health details" },
        safety: "Tell me if anything could still identify a person.", keywords: "anonymise anonymize remove identifiers placeholder redact private" },
      { title: "Prepare a shift handover", icon: "clip", use: "Use at the end of a shift to brief the {team}.",
        text: "Help me write a short handover for the {team}. Group it under three headings: expected {visit}s, open requests, things to watch. Refer to {gs} as [{g} 1], [{g} 2] and so on, never by name or room number.\n\nMy notes: [your notes, without names]",
        checks: ["Add names and room numbers in your internal system, not in the AI tool.", "Read it once as if you were the {g}."],
        mine: { achieve: "Write a short handover for the {team}", who: "My colleagues on the {team}", include: "Expected {visit}s, open requests and things to watch", avoid: "Names, room numbers and private details" },
        safety: "Never use names or room numbers.", keywords: "handover shift colleague notes brief" }
    ]
  },
  tue: {
    guide: { title: "Give AI clear instructions", icon: "bubble", rule: "Say the goal, the facts and the limit.",
      checks: ["Say what the reply should achieve.", "Give the facts Sam can't know.", "Say what Sam must not promise."],
      keywords: "instructions prompt clear brief goal context limit write ask" },
    prompts: [
      { title: "Explain a cancellation policy", icon: "docx", use: "Use when a {g} asks what happens if they cancel.",
        text: "Explain our cancellation policy to a {g} in plain, friendly language. Use only these rules: [paste the policy]. If the {g}'s situation isn't covered by the rules, say a colleague will check. Don't offer exceptions. Leave the {g}'s name blank.",
        checks: ["Compare the reply with the policy, line by line.", "Exceptions are a manager's decision."],
        mine: { achieve: "Explain our cancellation policy", who: "{who}", include: "Only the rules I paste in, in plain language", avoid: "Offering exceptions or adding rules" },
        safety: "Use only the rules I give you. Leave names blank.", keywords: "cancel cancellation policy rules terms refund" },
      { title: "Answer {ag} complaint", icon: "chat", use: "Use when a {g} is unhappy and you need a calm first reply.",
        text: "Draft a reply to a {g} who complained about [the issue]. Goal: acknowledge the problem, say what we're doing and when they'll hear from us. Facts: [what you know]. Don't promise compensation or upgrades. Keep it under 120 words. Leave names blank.",
        checks: ["Agree what you can offer with your manager first.", "Make sure every fact in the reply is true today."],
        mine: { achieve: "Reply calmly to a complaint", who: "An unhappy {g}", include: "An acknowledgement, what we're doing and when they'll hear from us", avoid: "Promising compensation or upgrades" },
        safety: "Leave names blank.", keywords: "complaint complain unhappy angry upset problem issue" },
      { title: "Draft {visit} instructions", icon: "mail", use: "Use when a {g} asks how to find you or what to expect.",
        text: "Write clear {visit} instructions for a {g} coming on [day and time]. Include: opening times [times], parking [details] and how to reach {desk} after hours [details]. Use short numbered steps. Don't add any details I didn't give you.",
        checks: ["Check times and parking prices are current.", "Walk through the steps once yourself."],
        mine: { achieve: "Write {visit} instructions", who: "{who}", include: "Opening times, parking and how to reach {desk}", avoid: "Adding details I didn't give" },
        safety: "Don't add any details I didn't give you.", keywords: "arrival directions parking check in instructions visit welcome" }
    ]
  },
  wed: {
    guide: { title: "Check AI's answers", icon: "glass", rule: "Check what's specific before anyone relies on it.",
      checks: ["Mark times, prices, numbers and rules.", "Check those against a source you trust.", "If you can't check it, say so or leave it out."],
      keywords: "check verify fact true correct wrong mistake source accurate hallucination" },
    prompts: [
      { title: "Check {ag} email", icon: "mail", use: "Use before you send a reply that AI drafted.",
        text: "Here is a draft reply to a {g}: [paste the draft, without names]. List every specific claim in it, such as times, prices, dates, rules and promises, as a checklist I can verify. Don't rewrite the email.",
        checks: ["Tick each claim against your own source.", "Remove any promise you can't keep."],
        mine: { achieve: "Get a checklist of claims to verify", who: "Me, before I reply to {who}", include: "Every time, price, date, rule and promise", avoid: "Rewriting the email" },
        safety: "Don't rewrite the email.", keywords: "check email draft claims verify proofread review" },
      { title: "Verify a quoted {rate}", icon: "euro", use: "Use when a reply mentions a {rate} or a discount.",
        text: "Compare the {rate} in this draft with the information below. Draft: [paste the draft]. Our {rate} information: [{rate}s, dates and conditions]. Tell me if anything doesn't match and quote the exact line. If something can't be confirmed from the information, say so.",
        checks: ["Check the final {rate} in {sys} yourself.", "Watch for taxes, extras and seasonal conditions."],
        mine: { achieve: "Check a quoted {rate} against our information", who: "Me, before I reply to {who}", include: "Any line that doesn't match, quoted exactly", avoid: "Guessing when the information doesn't say" },
        safety: "If something can't be confirmed, say so.", keywords: "price rate cost quote discount fee tariff money" },
      { title: "Flag unsupported claims in {abk} summary", icon: "flag", use: "Use when AI summarises a {bk} or a conversation.",
        text: "Read this summary: [paste the summary]. Flag any statement that isn't supported by the {bk} details below: [the details, without names]. Mark each statement as supported, not supported or unclear.",
        checks: ["Look again at anything marked unclear.", "Fix the summary before you share it."],
        mine: { achieve: "Find claims in a summary that the details don't support", who: "Me and my colleagues", include: "A label per statement: supported, not supported or unclear", avoid: "Inventing details" },
        safety: "Use only the details I give you.", keywords: "summary unsupported claims facts booking details" }
    ]
  },
  thu: {
    guide: { title: "Spot unfair suggestions", icon: "scales", rule: "Judge people by what they did or asked for, not by who they are.",
      checks: ["Ask AI why it suggested this.", "Look for age, names, nationality or appearance in the reasons.", "Use the same criteria for everyone."],
      keywords: "fair unfair bias biased discrimination assumption equal prejudice stereotype" },
    prompts: [
      { title: "Check wording for assumptions", icon: "glass", use: "Use before you send or publish text about people.",
        text: "Review this text for assumptions about people, for example about age, gender, nationality, family or disability: [paste the text]. Quote each one and suggest neutral wording. Don't change anything else.",
        checks: ["Read the suggestions yourself; not every flag is a problem.", "Ask a colleague when you're unsure."],
        mine: { achieve: "Find assumptions about people in a text", who: "Anyone who will read it", include: "Each assumption quoted, with neutral wording", avoid: "Changing anything else" },
        safety: "Don't change anything else.", keywords: "wording assumptions neutral language inclusive tone" },
      { title: "Compare decisions against the same criteria", icon: "scales", use: "Use when several people ask for the same limited thing.",
        text: "Here are our criteria for {upg}: [your criteria]. Here are the requests: [requests, without names]. Apply the same criteria to each one and show your reasoning per request. Don't use any reason that isn't in the criteria.",
        checks: ["Check that the criteria themselves are fair.", "You make the final decision."],
        mine: { achieve: "Apply the same criteria to every request", who: "Everyone who asked for {upg}", include: "My criteria and the reasoning per request", avoid: "Any reason that isn't in the criteria" },
        safety: "Don't use any reason that isn't in the criteria. No names.", keywords: "compare criteria decisions upgrades choose select fairly" },
      { title: "Rewrite a biased recommendation", icon: "docx", use: "Use when a recommendation leans on unfair reasons.",
        text: "This recommendation uses reasons that aren't fair: [paste the recommendation]. Rewrite it using only these fair criteria: [your criteria]. List which reasons you removed and why.",
        checks: ["Check the new recommendation against the criteria.", "Tell your manager if an unfair rule keeps coming back."],
        mine: { achieve: "Rewrite a recommendation with fair reasons only", who: "The people affected by the decision", include: "Only my fair criteria, and a list of what was removed", avoid: "Age, names, nationality or appearance as reasons" },
        safety: "List which reasons you removed and why.", keywords: "rewrite biased recommendation unfair reasons" }
    ]
  },
  fri: {
    guide: { title: "Know when to take over", icon: "flagy", rule: "Let AI help with routine work. Take over when people, money or promises are at stake.",
      checks: ["Is someone upset, hurt or at risk?", "Is money, a promise or an exception to the rules involved?", "Do you know something the AI doesn't?"],
      keywords: "take over decide decision human judgment escalate when stop intervene responsibility" },
    prompts: [
      { title: "Flag a refund exception", icon: "euro", use: "Use when a refund request doesn't look standard.",
        text: "Here's a refund request and our refund rules. Request: [the request, without names]. Rules: [the rules]. Tell me whether it falls inside the rules. If it doesn't, or if you're unsure, say \"needs a person\" and explain why. Don't decide the refund.",
        checks: ["You or your manager decide the refund.", "Check the payment in your own system."],
        mine: { achieve: "Check whether a refund falls inside our rules", who: "Me and my manager", include: "A clear yes, no or \"needs a person\" with the reason", avoid: "Deciding the refund" },
        safety: "Don't decide the refund. No names.", keywords: "refund money back exception charge payment double charged" },
      { title: "Prepare a manager escalation", icon: "alert", use: "Use when a situation needs your manager's decision.",
        text: "Help me write a short escalation to my manager. Situation: [what happened, without names]. What has been done: [steps taken]. What I need: [the decision]. Keep it under 100 words and put the decision needed in the first line.",
        checks: ["Add names and details in your internal channel.", "Say what you recommend."],
        mine: { achieve: "Ask my manager for a decision", who: "My manager", include: "The decision needed first, then what happened and what's been done", avoid: "Names and long background" },
        safety: "No names.", keywords: "escalate escalation manager urgent decision report" },
      { title: "Review a final {g} response", icon: "check", use: "Use as the last check before an important reply goes out.",
        text: "Before I send this reply, check it: [paste the reply]. Does it promise anything we haven't confirmed? Does it include personal details that shouldn't be there? Is the tone right for an upset {g}? Give me a short list. Don't rewrite it.",
        checks: ["Sign the reply yourself.", "If it involves money or a promise, tell your manager."],
        mine: { achieve: "Do a last check on a reply", who: "An upset {g}", include: "Unconfirmed promises, personal details and tone", avoid: "Rewriting the reply" },
        safety: "Don't rewrite it.", keywords: "review final response reply send last check tone" }
    ]
  }
};

export const KIT_DAYS = ["mon", "tue", "wed", "thu", "fri"];
const cache = {};
// All templates for one pack, keyed by id.
export function kitFor(pack) {
  pack = VOCAB[pack] ? pack : "general";
  if (cache[pack]) return cache[pack];
  const v = VOCAB[pack], out = {};
  for (const day of KIT_DAYS) {
    const d = deep(DAYS[day], v), topic = T(TOPICS[day], v), gid = `${pack}.${day}_g`, pids = d.prompts.map((_, i) => `${pack}.${day}_p${i + 1}`);
    out[gid] = { ...d.guide, id: gid, kind: "guide", day, topic, prompt: pids[0], related: pids.slice(1), scenario: `#/week/${day}`, scenText: T("Revisit the {scen} scenario", v) };
    d.prompts.forEach((p, i) => out[pids[i]] = { ...p, id: pids[i], kind: "prompt", day, topic, guide: gid, lesson: true });
  }
  return cache[pack] = out;
}
export const kitItem = id => { const pack = String(id).split(".")[0]; return kitFor(pack)[id] || null };
export const dayKitIds = (pack, day) => { pack = VOCAB[pack] ? pack : "general"; return [`${pack}.${day}_g`, `${pack}.${day}_p1`, `${pack}.${day}_p2`, `${pack}.${day}_p3`] };
