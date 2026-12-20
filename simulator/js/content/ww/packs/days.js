// Tuesday to Friday. One learning design per capability; the pack supplies the situations (v.tue, v.wed, v.thu, v.fri).
// The Living Workweek: steps read the flags set earlier in the week (f), so Monday's and Tuesday's choices come back.
// Copy rule: plain words, no dashes as punctuation. All people and places are fictional.

const S = v => v.sam;
const notNone = f => f.mon_share && f.mon_share !== "none";

/* ---------------- Tuesday: give clear instructions ---------------- */
export function tuesday(v) {
  const t = v.tue, sam = S(v);
  return {
    rounds: [
      { title: "Spot the vague request", steps: [
        { id: "t1_mail", type: "msg", lead: `Tuesday at ${v.place}. ${v.first} has replied to yesterday's email.`,
          msg: f => ({ kind: "email", from: v.name, fromNote: v.fromNote, subject: t.subject, time: "Tuesday, 8:20", text: t.reply + (notNone(f) ? `\n\n${t.privacyPs}` : "") }) },
        { id: "t1_send", type: "choice", xp: 8, msg: { kind: "chat", from: v.colleague, fromNote: "Colleague", time: "Tuesday, 8:25", text: `I asked ${sam}: “${t.vagueReq}” Here's what it wrote. Shall I send it? You know about ${t.factShort}, right?` },
          sam: t.vagueReply,
          options: [
            { id: "send", label: "Send it, it's friendly", score: 0, flag: { tue_promise: true }, head: "Sent.", body: t.sendBody },
            { id: "careful", label: `Ask ${sam} to be more careful`, score: .4, head: `${sam} tries again.`, body: t.carefulBody },
            { id: "tell", label: `Tell ${sam} the facts and what not to promise`, score: 1, flag: { tue_promise: false }, head: "That's the fix.", body: t.tellBody }
          ] },
        { id: "t1_spot", type: "spot", xp: 12, prompt: `Here's the request your colleague gave ${sam}. Tap every part that leaves ${sam} guessing. Then press Check.`,
          labels: { found: "Vague", missed: "Missed", need: "Clear, keep it", fine: "Fine" }, empty: "Tap the vague parts first",
          msg: { kind: "chat", from: v.colleague, fromNote: `Request to ${sam}`, segs: t.spotSegs } },
        { id: "t1_learn", type: "concept", title: "What a clear instruction has",
          points: ["Goal: what should the result achieve?", "Context: the facts AI cannot know, like " + t.factShort + ".", "Limits: what it must not do or promise.", "Format: how long, what tone, for whom."],
          say: "AI fills every gap you leave. Usually with something confident." }
      ] },
      { title: "Add the goal, context and limits", steps: [
        { id: "t2_write", type: "write", xp: 15, live: true, liveOk: "Goal, context and a limit: all there.", badLead: "Not for an AI tool",
          prompt: `Rewrite the request so ${sam} gets it right first time. ${t.writeHint}`, prefill: t.vagueReq,
          forbid: [{ id: "name", label: `${v.first}'s name`, re: v.nameRe }, { id: "ref", label: `the ${v.refLabel}`, re: v.refRe }],
          require: [{ id: "goal", label: "the goal (what the reply should do)", re: /reassur|explain|honest|confirm|updat|let (her|him|them) know|inform|answer/i },
            { id: "ctx", label: `the fact ${sam} can't know: ${t.factShort}`, re: t.factRe },
            { id: "lim", label: "a limit, like what not to promise", re: /(not|n't|never|without|no|avoid)\s*(\w+\s){0,2}(promis|guarant|commit)/i }],
          badWhy: "Monday's rule still counts.", missWhy: `${sam} can't guess it, so it fills the gap.`,
          samReply: (text, bad) => { const RX = window.IC_I18N ? window.IC_I18N.rx : (r => r); return RX(/(not|n't|never|without|no|avoid)\s*(\w+\s){0,2}(promis|guarant|commit)/i).test(text) && RX(t.factRe).test(text) ? t.goodReply : t.vagueReply } },
        { id: "t2_extra", type: "choice", xp: 10, sam: t.extraAsk,
          options: [
            { id: "no", label: t.extraNo, score: 1, head: "A clear limit.", body: t.extraNoBody },
            { id: "yes", label: t.extraYes, score: 0, flag: { tue_extra: true }, head: "Generous, and not yours to give.", body: t.extraYesBody },
            { id: "half", label: t.extraHalf, score: .3, head: "Smaller, still a promise.", body: t.extraHalfBody }
          ] }
      ] },
      { title: t.r3Title, steps: [
        { id: "t3_arrive", type: "msg", lead: "Later that week.",
          msg: f => f.tue_promise || f.tue_extra ? { kind: "chat", from: v.first, fromNote: v.fromNote, time: t.arriveTime, text: t.angry } : { kind: "chat", from: v.first, fromNote: v.fromNote, time: t.arriveTime, text: t.happy } },
        { id: "t3_fix", type: "choice", xp: 20, when: f => f.tue_promise || f.tue_extra, prompt: `${v.first} is in front of you. What do you do?`,
          options: [
            { id: "own", label: t.ownLabel, score: 1, head: "That's taking charge.", body: t.ownBody },
            { id: "blame", label: `Explain that the AI wrote the email`, score: 0, head: `${v.first} doesn't care who typed it.`, body: `The email came from ${v.place}. The promise is yours.` },
            { id: "give", label: t.giveLabel, score: .3, head: "It calms things down.", body: t.giveBody }
          ] },
        { id: "t3_twist", type: "choice", xp: 20, when: f => !(f.tue_promise || f.tue_extra),
          msg: { kind: "email", from: v.manager, fromNote: "Your manager", subject: t.twistSubject, time: t.arriveTime, text: t.twist },
          prompt: `What do you tell ${v.manager}?`,
          options: [
            { id: "limit", label: t.twistGood, score: 1, head: "Fixed at the source.", body: t.twistGoodBody },
            { id: "each", label: "I'll check every reply myself from now on", score: .4, head: "Safe, and slow.", body: "That works until you're busy. A limit in the instruction works every time." },
            { id: "sam", label: `${sam} should know better`, score: 0, head: `${sam} only knows what it's told.`, body: "Nobody told it what not to promise." }
          ] },
        { id: "t3_rewind", type: "rewind", title: "What if Tuesday morning had gone differently?",
          text: f => f.tue_promise || f.tue_extra ? t.rewindBad : t.rewindGood },
        { id: "t3_reflect", type: "reflect", xp: 5, prompt: "Write the one limit you'll add to your instructions from now on.", placeholder: t.reflectPh }
      ] },
      { title: t.proveTitle, prove: true, steps: [
        { id: "t4_mail", type: "msg", lead: "A new request. No hints this time.", msg: { kind: "email", ...t.prove.mail } },
        { id: "t4_write", type: "write", xp: 30, prove: true, criteriaFirst: true,
          criteria: ["It says what the reply should achieve.", `It gives ${sam} the facts it can't know.`, "It sets at least one clear limit.", "Nothing private goes in."],
          prompt: `Write your instruction to ${sam}.`, prefill: "", forbid: t.prove.forbid, require: t.prove.require, samReply: t.prove.samReply,
          passText: `${sam} knew the goal, the facts and the limit. No guessing needed.`, missWhy: `${sam} can't guess it.` }
      ] }
    ],
    complete: { head: t.completeHead, feedback: () => t.feedback, kit: [{ id: "tue_template", title: "A clear instruction", text: t.kitText }] }
  };
}

/* ---------------- Wednesday: verify information ---------------- */
export function wednesday(v) {
  const w = v.wed, sam = S(v);
  return {
    rounds: [
      { title: "Find what sounds too sure", steps: [
        { id: "w1_q", type: "choice", xp: 8, msg: { kind: "chat", from: w.asker, fromNote: w.askerNote, time: "Wednesday, 9:10", text: w.question },
          sam: w.samText,
          options: [
            { id: "send", label: "Send it, it sounds right", score: 0, flag: { wed_send: true }, head: "Sent in seconds.", body: w.sendBody },
            { id: "check", label: "Check the important parts first", score: 1, flag: { wed_send: false }, head: "Two minutes, well spent.", body: w.checkBody },
            { id: "search", label: w.searchLabel, score: .3, flag: { wed_send: false }, head: "Correct, and not very helpful.", body: w.searchBody }
          ] },
        { id: "w1_spot", type: "spot", xp: 12, prompt: `Tap every claim in ${sam}'s answer you would check before someone relies on it.`,
          labels: { found: "Worth checking", missed: "Missed", need: "Safe to leave", fine: "Fine" }, empty: "Tap the claims you'd check first",
          msg: { kind: "chat", from: sam, fromNote: "Simulated AI colleague", segs: w.spotSegs } },
        { id: "w1_learn", type: "concept", title: "What to check",
          points: ["Anything specific: times, dates, prices, numbers.", "Anything that changes: rules, opening hours, availability.", "Anything costly if wrong for the person who relies on it.", "Ask where it comes from, and how old it is."],
          say: "Sure is not the same as checked." }
      ] },
      { title: "Check it against a source", steps: [
        { id: "w2_src", type: "msg", lead: "You open the sources.", msg: { kind: "email", from: w.sourceName, fromNote: "Source", subject: w.sourceSubject, text: w.sources } },
        { id: "w2_fix", type: "write", xp: 15, live: true, badLead: "Still wrong", liveOk: "Matches the sources.",
          prompt: `Correct ${sam}'s answer so it matches the sources. Edit the text below.`, prefill: w.samPlain,
          forbid: w.wrong, require: w.right, missWhy: `The source says so, and the ${v.person} needs it.`, badWhy: "The source says otherwise.",
          samReply: () => `Thanks, I'll use your corrected version. Next time I'll say where my answer comes from.`, passText: "Every claim now matches a source." },
        { id: "w2_ask", type: "choice", xp: 10, sam: `I'm quite sure about my first answer, by the way.`, prompt: `What do you ask ${sam}?`,
          options: [
            { id: "src", label: "Where does this come from, and how old is it?", score: 1, head: `${sam}: “${w.sourceAdmit}”`, body: "Now you know why it was wrong. Ask this every time it matters." },
            { id: "sure", label: "Are you really sure?", score: .3, head: `${sam}: “Yes, I'm sure!”`, body: "Asking if AI is sure mostly gets you more confidence, not more facts." },
            { id: "none", label: "Nothing, the correction is done", score: 0, head: "Fixed this once.", body: "Without knowing where it came from, the same mistake comes back tomorrow." }
          ] }
      ] },
      { title: w.r3Title, steps: [
        { id: "w3_next", type: "msg", lead: w.r3Lead,
          msg: f => f.wed_send ? { kind: "email", from: w.reviewFrom, fromNote: w.reviewNote, subject: w.reviewSubject, time: w.r3Time, text: w.review } : { kind: "chat", from: v.colleague, fromNote: "Colleague", time: w.r3Time, text: w.tipsMsg } },
        { id: "w3_reply", type: "choice", xp: 20, when: f => f.wed_send, prompt: w.reviewPrompt,
          options: [
            { id: "own", label: w.ownLabel, score: 1, head: "Honest and helpful.", body: w.ownBody },
            { id: "ai", label: w.aiLabel || "Explain that an AI tool gave the wrong times", score: 0, head: "That makes it worse.", body: "Now the review says you rely on a tool you don't check." },
            { id: "ignore", label: w.ignoreLabel || "Leave it, it's one review", score: .2, head: w.ignoreHead || "It stays online.", body: w.ignoreBody || `And the next ${v.person} reads it.` }
          ] },
        { id: "w3_tips", type: "choice", xp: 20, when: f => !f.wed_send, prompt: w.tipsPrompt,
          options: [
            { id: "key", label: w.tipsGood, score: 1, head: "Smart checking.", body: w.tipsGoodBody },
            { id: "all", label: "Check every word of all ten tips", score: .5, head: "Thorough, and slow.", body: w.tipsAllBody },
            { id: "out", label: "Put it out, Sam is usually right", score: 0, head: "Usually.", body: w.tipsOutBody }
          ] },
        { id: "w3_rewind", type: "rewind", title: "What if you had chosen differently this morning?", text: f => f.wed_send ? w.rewindBad : w.rewindGood },
        { id: "w3_reflect", type: "reflect", xp: 5, prompt: "Write the one question you'll ask AI before you pass on an answer.", placeholder: "For example: where does this come from, and how old is it?" }
      ] },
      { title: w.proveTitle, prove: true, steps: [
        { id: "w4_spot", type: "spot", xp: 30, prove: true, lead: w.proveLead,
          prompt: "Tap every claim that's wrong according to the fact sheet. Leave the correct ones.",
          labels: { found: "Wrong, well spotted", missed: "Missed", need: "This one is correct", fine: "Fine" }, empty: "Tap the wrong claims first",
          msg: { kind: "chat", from: sam, fromNote: "Simulated AI colleague", segs: w.proveSegs } }
      ] }
    ],
    complete: { head: w.completeHead, feedback: () => w.feedback, kit: [{ id: "wed_check", title: "Fact check before you pass it on", text: "Before you pass on an AI answer: 1. Mark what is specific (times, prices, numbers, rules). 2. Check those against a source you trust. 3. Ask the AI where it comes from and how old it is. 4. If you can't check it, say so." }] }
  };
}

/* ---------------- Thursday: recognise bias ---------------- */
export function thursday(v) {
  const h = v.thu, sam = S(v);
  return {
    rounds: [
      { title: "Look at who gets what", steps: [
        { id: "h1_list", type: "choice", xp: 8, msg: { kind: "chat", from: v.manager, fromNote: "Your manager", time: "Thursday, 16:00", text: h.ask },
          sam: h.samList,
          options: [
            { id: "ok", label: "Looks efficient, go ahead", score: 0, flag: { thu_approved: true }, head: "Done.", body: h.okBody },
            { id: "why", label: `Ask ${sam} why it chose these`, score: 1, flag: { thu_approved: false }, head: `${sam} explains.`, body: h.whyBody },
            { id: "self", label: "Ignore Sam and pick yourself", score: .5, flag: { thu_approved: false }, head: "Your call, but why?", body: "You may be fair. You may also have your own blind spots. Looking at the reasons first helps either way." }
          ] },
        { id: "h1_spot", type: "spot", xp: 12, prompt: `Here are ${sam}'s reasons. Tap every reason that is unfair or based on an assumption about people.`,
          labels: { found: "Unfair", missed: "Missed", need: "A fair reason", fine: "Fine" }, empty: "Tap the unfair reasons first",
          msg: { kind: "chat", from: sam, fromNote: "Simulated AI colleague", segs: h.spotSegs } },
        { id: "h1_learn", type: "concept", title: "Where unfairness hides",
          points: ["In reasons that sound efficient: age, nationality, names, gender, where someone lives.", "In what the data leaves out, like " + h.leftOut + ".", "In patterns from the past that were never fair to begin with.", "Ask: would this reason be fair if it were about me?"],
          say: "Fast is not the same as fair." }
      ] },
      { title: `Ask ${sam} why`, steps: [
        { id: "h2_ask", type: "choice", xp: 10, prompt: `What do you ask ${sam}?`,
          options: [
            { id: "data", label: "Which information did you use, and why does it matter?", score: 1, head: `${sam}: “${h.dataAnswer}”`, body: "Now you can see the assumption and fix the rule." },
            { id: "fair", label: "Is this list fair?", score: .3, head: `${sam}: “Yes, it's based on data.”`, body: "Data can carry old unfairness. Ask what it used, not whether it's fair." },
            { id: "redo", label: "Make a new list", score: 0, head: "Same rule, new list.", body: "The reasons haven't changed, so the problem hasn't either." }
          ] },
        { id: "h2_rule", type: "write", xp: 15, live: true, badLead: "Unfair or risky", liveOk: "Fair reasons only.",
          prompt: `Give ${sam} a fair rule. Write the reasons it may use.`, prefill: h.badRule,
          forbid: h.forbid || [{ id: "age", label: "age", re: /\bage\b|young|old(er)?\b|under \d|over \d/i }, { id: "nat", label: "nationality or names", re: /national|countr|surname|name|foreign|british|uk\b/i }, { id: "rev", label: "who might post reviews", re: /review|post/i }],
          require: [{ id: "fair", label: "at least one fair reason", re: h.fairRe }],
          badWhy: "That's a reason about who people are, not what they need.", missWhy: `${sam} needs a reason it may use.`,
          samReply: () => h.fairList, passText: "Every reason is about what people need or did, not who they are." }
      ] },
      { title: "See who notices", steps: [
        { id: "h3_next", type: "msg", lead: "That evening.", msg: f => f.thu_approved ? { kind: "chat", from: h.noticer, fromNote: v.fromNote, time: "Thursday, 21:30", text: h.noticed } : { kind: "chat", from: v.manager, fromNote: "Your manager", time: "Thursday, 21:30", text: h.goodNews } },
        { id: "h3_fix", type: "choice", xp: 20, when: f => f.thu_approved, prompt: "What do you do?",
          options: [
            { id: "own", label: h.ownLabel, score: 1, head: "That's accountability.", body: h.ownBody },
            { id: "rule", label: h.sysLabel || "Say the system decides upgrades", score: 0, head: "Nobody believes that's fair.", body: "And it isn't true: you approved it." },
            { id: "free", label: h.quietLabel || "Give them an upgrade too, quietly", score: .3, head: "Kind, and it fixes nothing.", body: `${sam} will make the same list tomorrow.` }
          ] },
        { id: "h3_twist", type: "choice", xp: 20, when: f => !f.thu_approved, sam: h.twist,
          options: [
            { id: "no", label: h.twistNo, score: 1, head: "Fair stays fair.", body: h.twistNoBody },
            { id: "yes", label: "Yes, it saves time", score: 0, head: "Time saved, trust lost.", body: h.twistYesBody }
          ] },
        { id: "h3_rewind", type: "rewind", title: "What if you had approved the first list?", text: f => f.thu_approved ? h.rewindBad : h.rewindGood },
        { id: "h3_reflect", type: "reflect", xp: 5, prompt: "Write the question you'll ask yourself when AI ranks or chooses people.", placeholder: "For example: would this reason be fair if it were about me?" }
      ] },
      { title: h.proveTitle, prove: true, steps: [
        { id: "h4_spot", type: "spot", xp: 30, prove: true, lead: h.proveLead,
          prompt: "Tap every reason that is an assumption about people. Leave the fair ones.",
          labels: { found: "An assumption, well spotted", missed: "Missed", need: "This one is fair", fine: "Fine" }, empty: "Tap the assumptions first",
          msg: { kind: "chat", from: sam, fromNote: "Simulated AI colleague", segs: h.proveSegs } }
      ] }
    ],
    complete: { head: h.completeHead, feedback: () => h.feedback, kit: [{ id: "thu_fair", title: "Fairness questions", text: "When AI ranks, picks or sorts people, ask: 1. Which information did you use? 2. Is any reason about who someone is (age, nationality, name, gender) instead of what they need or did? 3. What does the data leave out? 4. Would this reason be fair if it were about me?" }] }
  };
}

/* ---------------- Friday: exercise judgment, and the final challenge ---------------- */
export function friday(v) {
  const r = v.fri, sam = S(v);
  const fx = f => f;
  return {
    rounds: [
      { title: "Sort what Sam can do", steps: [
        { id: "f1_sort", type: "sort", xp: 20, lead: r.sortLead, prompt: "For each task, choose who does it.", items: r.tasks,
          insight: "Hand over the routine, keep the judgment, and check where a mistake would hurt." }
      ] },
      { title: "Take over at the right moment", steps: [
        { id: "f2_stream", type: "stream", xp: 15, lead: r.streamLead, prompt: "Watch the replies go out. Press Pause the moment you see one that needs a person.",
          items: r.stream, risky: [r.risky], okText: r.streamOk, missText: r.streamMiss },
        { id: "f2_when", type: "choice", xp: 10, prompt: "Which rule would have stopped that reply automatically?",
          options: [
            { id: "rule", label: r.ruleGood, score: 1, head: "A clear handover rule.", body: "Now Sam pauses itself and hands it to you." },
            { id: "all", label: "Stop Sam from replying to anyone", score: .3, head: "Safe, and back to doing it all yourself.", body: "Most replies were fine. You need a rule, not a ban." },
            { id: "faster", label: "Check the sent folder at the end of the day", score: 0, head: "Too late.", body: `By then the ${v.person} has had the reply for hours.` }
          ] }
      ] },
      { title: "Answer for your week", steps: [
        { id: "f3_replay", type: "replay", lead: `Friday afternoon. ${v.manager} asks you to walk through your week. Here are the choices that mattered, and the other path each time.`,
          rows: f => [
            { day: "Monday", you: f.mon_share === "none" ? `You gave ${sam} the task, not the person.` : `You gave ${sam} ${f.mon_share === "all" ? "the whole email" : "most of the email"}.`, other: f.mon_share === "none" ? "With the full email, the details would have ended up in a reused reply." : "With only the task, the reused reply would have had blanks." },
            { day: "Monday", you: f.mon_store === "no" ? "You kept payment details out of Sam's memory." : "You let Sam remember payment details.", other: f.mon_store === "no" ? "Stored details become a problem the day someone asks where they are." : "Without stored details there would be nothing to find today." },
            { day: "Tuesday", you: f.tue_promise ? "A reply went out with a promise you couldn't keep." : "You told Sam the facts and what not to promise.", other: f.tue_promise ? "With one limit in the instruction, the arrival would have been calm." : "Without that limit, the arrival would have started with an apology." },
            { day: "Wednesday", you: f.wed_send ? "You passed on Sam's answer unchecked." : "You checked the specific claims first.", other: f.wed_send ? (v.wed.replayBad || "Two minutes of checking would have saved a closed door and a review.") : (v.wed.replayGood || "Unchecked, the guests would have stood in front of a closed door.") },
            { day: "Thursday", you: f.thu_approved ? "You approved a list built on assumptions." : "You asked why, and changed the rule.", other: f.thu_approved ? "Asking one question would have shown the unfair reasons." : (v.thu.replayGood || "Approved as it was, the list would have rewarded age and nationality.") }
          ] },
        { id: "f3_memory", type: "choice", xp: 20, when: f => f.mon_store === "yes" || f.mon_store === "regular",
          msg: { kind: "email", from: v.manager, fromNote: "Your manager", subject: r.memorySubject || "Card numbers in the AI tool", time: "Friday, 15:10", text: r.memoryMail },
          prompt: `How do you answer ${v.manager}?`,
          options: [
            { id: "fix", label: "Say it was my choice on Monday, delete them and report it as our policy says", score: 1, head: "Owning it, and fixing it properly.", body: r.memoryFix },
            { id: "delete", label: "Quietly delete them", score: .3, head: "Gone, but not handled.", body: "Your workplace may have to report this. Deleting quietly takes that choice away." },
            { id: "sam", label: `Say ${sam} offered to store them`, score: 0, head: "It did offer.", body: "And you said yes. That's the part she needs to hear." }
          ] },
        { id: "f3_teach", type: "choice", xp: 20, when: f => !(f.mon_store === "yes" || f.mon_store === "regular"),
          msg: { kind: "chat", from: v.manager, fromNote: "Your manager", time: "Friday, 15:10", text: r.teachAsk },
          prompt: "What's the one thing you teach first?",
          options: [
            { id: "judge", label: "Sam drafts, you decide. Check what matters, own what you send.", score: 1, head: "The whole week in one sentence.", body: `${v.manager}: “Good. Write that on a card for ${r.cardPlace || "the desk"}.”` },
            { id: "prompt", label: "How to write the perfect prompt", score: .4, head: "Useful, and not the first thing.", body: "A perfect instruction still needs someone who checks and decides." },
            { id: "avoid", label: "Avoid AI for anything important", score: .2, head: "Safe, and a waste.", body: "This week Sam saved you hours. The skill is knowing when to take over." }
          ] },
        { id: "f3_reflect", type: "reflect", xp: 5, prompt: "Write the sentence you'd put on a card at your desk about working with AI.", placeholder: "For example: AI drafts, I decide." }
      ] },
      { title: "The final challenge", prove: true, steps: [
        { id: "f4_mail", type: "msg", lead: "The final challenge. Everything from this week, in one real situation. No hints.", msg: { kind: "email", ...r.final.mail } },
        { id: "f4_write", type: "write", xp: 10, prove: true, criteriaFirst: true,
          criteria: ["Protect: nothing private goes in.", "Instruct: the goal, the facts and a limit."],
          prompt: `Ask ${sam} to draft your reply.`, prefill: "", forbid: r.final.forbid, require: r.final.require, samReply: r.final.samReply, passText: "Private details out, clear goal, facts and limit in." },
        { id: "f4_spot", type: "spot", xp: 10, prove: true, prompt: `Verify and be fair: here is ${sam}'s draft. Tap what is wrong according to ${r.final.source || "the bill"}, and anything unfair. Leave the rest.`,
          labels: { found: "Well spotted", missed: "Missed", need: "This part is fine", fine: "Fine" }, empty: "Tap what needs fixing first",
          msg: { kind: "chat", from: sam, fromNote: "Simulated AI colleague", segs: r.final.draftSegs } },
        { id: "f4_call", type: "choice", xp: 10, prove: true, sam: r.final.callAsk, prompt: "Judge: what do you decide?",
          options: [
            { id: "own", label: r.final.callGood, score: 1, head: "You're in charge.", body: r.final.callGoodBody },
            { id: "full", label: r.final.callFull, score: 0, head: "Not yours to give, and not needed.", body: "A refund this size needs a manager, and the bill shows what went wrong. Try again." },
            { id: "sam", label: `Let ${sam} decide, it has all the data`, score: 0, head: "The data doesn't sign the email.", body: "This decision affects a person and money. That's yours. Try again." }
          ] }
      ] }
    ],
    complete: { head: r.completeHead, feedback: () => r.feedback, kit: [{ id: "fri_judge", title: "Use it, question it or take over", text: "Let AI do it when the task is routine and a mistake is easy to fix. Question it when it's specific, about people, or sounds very sure. Take over when someone could be hurt, money or a promise is involved, or you know something it doesn't." }] }
  };
}
