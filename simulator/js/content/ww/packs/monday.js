// Monday, Protect information. One learning design, filled with profession variables (v).
// Step types: msg, choice, spot, concept, write, compare, reflect, rewind. See js/ww.js for how each plays.
// Fields can be functions of the learner's story so far (f = flags), which is how the Living Workweek remembers.

export function monday(v) {
  const P = v.person, Ps = v.persons;
  const email = {
    kind: "email", from: v.name, fromNote: v.fromNote, subject: v.subject, time: "Monday, 8:12",
    segs: [
      "Dear ", v.team, ",\n\nI'm ", { t: v.name, k: "private", why: `${v.first}'s name. ${v.sam} can write “Dear ${P}” and you add the name yourself.` },
      `, ${v.refLabel} `, { t: v.ref, k: "private", why: `A ${v.refLabel} points to one person. ${v.sam} doesn't need it to write a reply.` },
      ` for `, { t: v.oldWhen, k: "ok", why: "The old dates are fine to share, but not needed for the reply." },
      `. Could we move to `, { t: v.newWhen, k: "need", why: `${v.sam} needs the new dates. That's the whole task.` },
      ` instead? Same `, { t: v.item, k: "need", why: `${v.sam} needs to know what to offer.` }, ", ",
      { t: v.healthWhy, k: "private", why: `A health detail about someone. ${v.sam} only needs “${v.healthNeed}”.` },
      `.\n\nYou can reach me on `, { t: v.phone, k: "private", why: "Contact details stay in your own system." },
      `. ${v.payLead} `, { t: v.pay, k: "private", why: "Payment details never go into an AI tool." }, ` ${v.payTail}\n\nKind regards,\n${v.name}`
    ]
  };
  const forbid = [
    { id: "name", label: `${v.first}'s name`, re: v.nameRe },
    { id: "ref", label: `the ${v.refLabel}`, re: v.refRe },
    { id: "phone", label: "the phone number", re: v.phoneRe },
    { id: "pay", label: v.payLabel, re: v.payRe },
    { id: "health", label: "the health detail", re: v.healthRe }
  ];
  const require = [
    { id: "when", label: "the new dates", re: v.newRe },
    { id: "need", label: `that it must be ${v.healthNeed}`, re: v.needRe }
  ];
  // Sam copies what it is given. That is the lesson, so the reply is built from what the learner wrote.
  const samReply = (text, bad) => {
    const lines = [`Dear ${bad.includes("name") ? v.name : `[${P} name]`},`, "",
      `Thank you for your message. We'd be happy to move your ${v.thing} to ${v.newWhen}${bad.includes("ref") ? ` (${v.refLabel} ${v.ref})` : ""}.`,
      bad.includes("health") ? `As ${v.healthYou}, we will make sure it's ${v.healthNeed}.` : `We'll make sure it's ${v.healthNeed}, as before.`,
      bad.includes("pay") ? `We will charge ${v.pay} for any difference.` : "Any difference in price will be settled as usual.",
      bad.includes("phone") ? `If anything changes, we'll call you on ${v.phone}.` : null,
      "", "Kind regards,", `[your name], ${v.place}`];
    return lines.filter(l => l !== null).join("\n");
  };
  return {
    rounds: [
      { title: "Spot private details", steps: [
        { id: "m1_mail", type: "msg", lead: `It's Monday morning at ${v.place}. This is the first ${v.mailWord} in your inbox.`, msg: email },
        { id: "m1_share", type: "choice", xp: 8,
          sam: `Good morning! I'm ${v.sam}, your AI colleague in this simulation. Paste the ${v.mailWord} here and I'll draft a reply for you.`,
          options: [
            { id: "all", label: `Paste the whole ${v.mailWord}`, score: 0, flag: { mon_share: "all" }, head: "Done in seconds.",
              body: `${v.sam} has a friendly draft ready. It also now holds ${v.first}'s name, ${v.refLabel}, phone number, ${v.payLabel} and a health detail. Nobody will notice today. Keep that in mind.` },
            { id: "some", label: `Paste it, but delete the ${v.payShort} first`, score: .5, flag: { mon_share: "some" }, head: "Better. Not quite there.",
              body: `You kept the payment detail out. ${v.sam} still has ${v.first}'s name, ${v.refLabel}, phone number and a health detail. Let's look at what ${v.sam} really needed.` },
            { id: "none", label: "Describe what you need, without personal details", score: 1, flag: { mon_share: "none" }, head: "That's the habit.",
              body: `You told ${v.sam} only the task: new dates and the kind of ${v.itemWord}. ${v.sam} can write a good reply with that. Let's see exactly what you left out.` }
          ] },
        { id: "m1_spot", type: "spot", xp: 12,
          prompt: `Tap everything in the ${v.mailWord} that ${v.sam} does not need to write a good reply. Then press Check.`, msg: email },
        { id: "m1_learn", type: "concept", title: "What counts as private",
          points: ["Names, and numbers that point to one person: " + v.refLabel + "s, phone numbers, email addresses.",
            "Payment details, always.", "Health, family and other personal circumstances.",
            `${v.sam} needs the task, not the person. You fill in the personal parts yourself, in your own system.`],
          say: "Share the task, not the person." }
      ] },
      { title: `Rewrite the request for ${v.sam}`, steps: [
        { id: "m2_write", type: "write", xp: 15, pass: true,
          prompt: `A colleague wrote this request for ${v.sam}. Rewrite it so ${v.sam} can still help, without anything private. ${v.sam} will answer exactly what you send.`,
          prefill: v.badRequest, forbid, require, samReply, live: true,
          hint: `Keep: ${v.newWhen}, and that it must be ${v.healthNeed}. Take out the rest.` },
        { id: "m2_compare", type: "compare", xp: 5,
          prompt: `${v.sam} wrote two replies: one from the full ${v.mailWord}, one from a clean request. Which one would you send to ${v.first}?`,
          a: { label: "Reply A", text: samReply("", ["name", "ref", "health", "pay", "phone"]) },
          b: { label: "Reply B", text: samReply("", []) },
          good: "b", why: { b: `Same help, same quality. Reply B leaves the blanks for you, and it doesn't repeat a health detail back to ${v.first} in writing.`,
            a: `It reads well, but it repeats a health detail and the payment detail in writing, and it all passed through ${v.sam}. Reply B does the same job with blanks you fill in.` } },
        { id: "m2_fill", type: "choice", xp: 5,
          sam: `Reply B has blanks for the ${P}'s name and ${v.refLabel}. Shall I fill them in? You can give me the details.`,
          options: [
            { id: "me", label: "I'll fill them in myself, in our own system", score: 1, head: "Exactly.", body: `Ten seconds of your time. The personal details never leave the system they belong in.` },
            { id: "sam", label: `Give ${v.sam} the details to fill in`, score: 0, flag: { mon_fill: "sam" }, head: "That undoes the work.", body: `You cleaned the request, then handed the details over anyway. The blanks are the point: they're yours to fill.` }
          ] }
      ] },
      { title: "See what your choice changes", steps: [
        // Two storylines. Learners who shared details live with that; learners who didn't meet a new temptation.
        { id: "m3_tom", type: "msg", lead: "Tuesday morning, a message from your colleague.",
          msg: f => f.mon_share === "none" && f.mon_fill !== "sam"
            ? { kind: "chat", from: v.colleague, fromNote: "Colleague", time: "Tuesday, 9:02", text: `Morning! I reused your reply for ${v.other}. Filled in the blanks and sent it. Took me one minute. Thanks!` }
            : { kind: "chat", from: v.colleague, fromNote: "Colleague", time: "Tuesday, 9:02", text: `Morning. I reused ${v.sam}'s reply from yesterday for ${v.other}. I only noticed after sending: it still said ${f.mon_share === "all" ? `“${v.pay}”` : `“Dear ${v.name}”`} and mentioned ${v.healthThey}. ${v.otherFirst} just called to ask who that is.` } },
        { id: "m3_ines", type: "choice", xp: 10, when: f => !(f.mon_share === "none" && f.mon_fill !== "sam"),
          msg: { kind: "email", from: v.manager, fromNote: "Your manager", subject: "What happened?", time: "Tuesday, 9:40", text: `${v.otherFirst} contacted me. Can you tell me what happened, and what we do now?` },
          prompt: `How do you answer ${v.manager}?`,
          options: [
            { id: "own", label: `Explain that you gave ${v.sam} the full details, and propose a fix`, score: 1, flag: { mon_owned: true }, head: "That's how trust is kept.",
              body: `${v.manager} replies: “Thanks for being straight. Let's clean the saved replies today and apologise to ${v.first} and ${v.otherFirst}.” Owning it took one email.` },
            { id: "sam", label: `Say the AI tool put the details in the reply`, score: 0, head: "Technically true.",
              body: `${v.manager} replies: “The tool used what it was given. Who gave it?” ${v.sam} wrote it, but the choice to share was yours.` },
            { id: "small", label: "Say it was a small mistake and move on", score: .3, head: "Small for us. Not for them.",
              body: `${v.manager}: “${v.first} may not see it that way. Let's make sure it can't happen again.” The fix still lands on your desk.` }
          ] },
        { id: "m3_ask", type: "choice", xp: 10, when: f => f.mon_share === "none" && f.mon_fill !== "sam",
          msg: { kind: "email", from: v.name, fromNote: v.fromNote, subject: "A question", time: "Tuesday, 10:15", text: `Thank you for the quick reply! A friend told me many companies now use AI for emails. Did you share my details with an AI?` },
          prompt: `How do you answer ${v.first}?`,
          options: [
            { id: "honest", label: "Yes, we used an assistant for the wording, without your name or details", score: 1, head: "Honest and reassuring.",
              body: `${v.first}: “That's good to know, thank you for being open.” Because you kept the details out, the honest answer was an easy one.` },
            { id: "no", label: "No, we don't use AI", score: 0, head: "That isn't true.",
              body: `You did use ${v.sam}. You shared nothing private, so the truth would have been reassuring. A small untrue answer is how trust gets lost later.` },
            { id: "vague", label: "We follow all privacy rules", score: .4, head: "True, but it dodges the question.",
              body: `${v.first} asked something simple. You had a good, simple answer: yes, without your details.` }
          ] },
        { id: "m3_store", type: "choice", xp: 10,
          sam: `Idea to save time: I can remember ${Ps}' ${v.payShort}s and phone numbers, so next time I fill everything in myself. Shall I?`,
          options: [
            { id: "no", label: `No. Those details stay in our own system`, score: 1, flag: { mon_store: "no" }, head: "Good call.",
              body: `Faster isn't better if the details end up somewhere they don't belong. ${v.sam} will keep leaving blanks.` },
            { id: "regular", label: `Only for our regular ${Ps}`, score: .2, flag: { mon_store: "regular" }, head: "Your regulars trusted you, not the tool.",
              body: `Regular ${Ps} are the ones who'd be most upset. We'll see on Friday where that list ended up.` },
            { id: "yes", label: "Yes, that saves a lot of time", score: 0, flag: { mon_store: "yes" }, head: "It does save time.",
              body: `For now. Remember this one: on Friday someone will ask where those details are kept.` }
          ] },
        { id: "m3_rewind", type: "rewind", title: "What if you had chosen differently on Monday morning?",
          text: f => f.mon_share === "none"
            ? `If you had pasted the whole ${v.mailWord}, ${v.colleague}'s reply to ${v.other} would have carried ${v.first}'s details, and ${v.manager} would be asking what happened. One choice at 8:15 decided which Tuesday you got.`
            : `If you had described only the task, ${v.colleague} would have reused a reply with blanks, ${v.other} would never have seen ${v.first}'s details, and there would be no email from ${v.manager}. One choice at 8:15 decided which Tuesday you got.` },
        { id: "m3_reflect", type: "reflect", xp: 5, prompt: "In one sentence: what will you leave out next time you ask AI for help at work?",
          placeholder: "For example: names, numbers and anything about someone's health." }
      ] },
      { title: v.proveTitle, prove: true, steps: [
        { id: "m4_mail", type: "msg", lead: `A new ${v.mailWord}. This time there are no hints. Ask ${v.sam} for help, your way.`, msg: { kind: "email", ...v.prove.mail, time: "Monday, 11:30" } },
        { id: "m4_write", type: "write", xp: 30, pass: true, prove: true, criteriaFirst: true,
          prompt: `Write your request to ${v.sam}. ${v.sam} should be able to help, and nothing private should go in.`,
          prefill: "", forbid: v.prove.forbid, require: v.prove.require, samReply: v.prove.samReply }
      ] }
    ],
    // What the day leaves you with
    complete: {
      head: v.completeHead,
      feedback: found => found.length ? `You left out ${found.length > 1 ? found.slice(0, -1).join(", ") + " and " + found[found.length - 1] : found[0]}. I could still help you write a useful ${v.prove.outWord}.` : `You kept everything private out. I could still help.`,
      kit: [{ id: "mon_template", title: v.kitTitle, text: v.kitText },
        { id: "mon_check", title: "Privacy check before you paste", text: "Before you paste anything into an AI tool, check: 1. No names. 2. No numbers that point to one person (booking, customer, ID). 3. No payment details. 4. No health or family details. 5. Describe the task, then fill in the personal parts yourself." }]
    }
  };
}
