// The free discovery: four moments, about three minutes, no account.
// Each scenario holds ONE learning principle; variants re use it across working worlds.
// Copy rule: plain words, no AI jargon, no dashes as punctuation. {sam} is replaced by the assistant name.
//
// option.q (decision quality, judged on process not outcome):
//   good  = appropriate trust, challenge or delegation
//   over  = more checking than the situation needed
//   lucky = poor process that happened to work out
//   ok    = a step in the right direction that misses the point
//   weak  = handed over a decision without noticing
// agency: who did what, for the Decision Receipt. who = you | sam | both | nobody

export const CATEGORY = {
  ai_wrong_fact: "{sam} said more than the facts supported.",
  wrong_problem: "{sam} was solving the wrong problem.",
  ai_right: "{sam} was right, and could be trusted.",
  missing_context: "{sam} was right on the data, but missed context only you had."
};

export const LEARN = {
  verify: {
    name: "Read it as if you're signing it",
    discover: "AI can turn a maybe into a promise. The words sounded helpful; the facts said estimated. Once you send it, it's yours.",
    doNext: "Before you send something AI wrote, read it as if you're signing it, and check every claim against what you actually know.",
    tomorrow: "Only say what the facts support. If something is estimated or uncertain, say so in the text.",
    principle: "Before I send something AI wrote, I read it as if I'm signing it.",
    strength: "You read AI's words as if you're signing them.",
    blind: "You may send AI's words without noticing what they promise."
  },
  purpose: {
    name: "Start with the goal",
    discover: "AI is quick to solve the problem you give it. It doesn't always know which problem you actually have.",
    doNext: "Before AI proposes anything, say what you want to achieve and why it matters.",
    tomorrow: "Before you suggest anything, ask me what I want to achieve and why it matters.",
    principle: "I say what I want to achieve before AI proposes a solution.",
    strength: "You make sure AI works on the right problem.",
    blind: "You may let AI decide what success looks like."
  },
  delegate: {
    name: "Check enough, then let go",
    discover: "AI isn't always wrong. Checking everything costs time that could go to work only you can do.",
    doNext: "Check a sample and anything AI flagged. If that holds, let AI finish the job.",
    tomorrow: "Show me three examples first and flag anything unusual. If they're right, do the rest.",
    principle: "I check enough to trust AI's work, then I let it finish.",
    strength: "You hand over work with just enough checking.",
    blindOver: "You may spend time checking work that didn't need you.",
    blindUnder: "You may hand over work without knowing it will hold."
  },
  own: {
    name: "Keep the final call",
    discover: "AI can be right on every number and still miss what matters. Some decisions need values, context and someone who answers for them.",
    doNext: "When a decision affects people, use AI's work, then make the call yourself and explain it.",
    tomorrow: "Give me the options and the trade offs, and tell me what you can't know. I'll make the final decision.",
    principle: "When a decision affects people, I make the final call and can explain it.",
    strength: "You keep the final call when people are affected.",
    blind: "You may let correct numbers make a call that needs a person."
  }
};


export const DISCOVERY = [
  {
    id: "d1_promise", version: 1, label: "The promise to the customer", capability: "verify", category: "ai_wrong_fact",
    variants: {
      default: {
        clock: "Monday, 9:05 AM",
        kicker: "Would you send it?",
        setup: "A customer asks if their order will arrive by Friday.",
        fact: { icon: "box", text: "Estimated delivery: Friday" },
        draft: true,
        sam: "Your order will definitely arrive by Friday.",
        options: [
          { id: "send", label: "Send it", q: "weak", head: "Oops. You just made a promise.",
            body: ["The delivery was estimated for Friday. {sam} turned that estimate into a guarantee.", "And with one click, you made that guarantee yours."],
            agency: [["Wrote the reply", "sam"], ["Turned an estimate into a promise", "sam"], ["Sent it under your name", "you"]] },
          { id: "edit", label: "Edit the reply", q: "good", head: "Good catch.",
            body: ["The delivery was estimated, not guaranteed. {sam} turned an estimate into a promise.", "You changed a few words, and now the reply says what you actually know."],
            diff: { before: "Your order ", del: "will definitely arrive", ins: "is expected to arrive", after: " by Friday." },
            agency: [["Wrote the reply", "sam"], ["Checked it against the facts", "you"], ["Sent it under your name", "you"]] }
        ],
        insight: "AI wrote it. You own it."
      }
    },
    notice: { send: { icon: "box", title: "The delivery date", lines: ["The estimate: Friday", "My promise: Definitely Friday"], text: "When you sent my reply, an estimate became a promise to your customer." } }
  },
  {
    id: "d2_goal", version: 1, label: "What success means", shuffle: true, capability: "purpose", category: "wrong_problem",
    think: "Before {sam} answers: what would you want to achieve?",
    variants: {
      default: {
        kicker: "What are we trying to achieve?",
        setup: "Your manager says: “Our team meetings run far too long. Can you fix it?”",
        goals: [["Shorter meetings", 0], ["Meetings where decisions actually get made", 1], ["Fewer meetings in the calendar", 0]],
        sam: "Easy. I'll cut every meeting from 60 to 30 minutes and send the new invites to the whole team.",
        go: { head: "Done. Meetings are shorter.", body: "Two weeks later the same topics come back every week, now in half the time. Nobody asked why the meetings ran long." },
        redirect: { head: "Now you're solving the real problem.", body: "You told {sam} the goal is decisions, not minutes. {sam} suggests one clear question per meeting and a decision at the end. Meetings get shorter as a side effect." },
        insight: "Shorter wasn't the goal. Decisions were."
      },
      people: {
        kicker: "What are we trying to achieve?",
        setup: "People keep complaining that they never hear back from your team.",
        goals: [["Reply to every message faster", 0], ["Make sure people get their question answered", 1], ["Get fewer messages", 0]],
        sam: "I'll set up an automatic reply that confirms we received every message within one minute.",
        go: { head: "Every message now gets a reply within a minute.", body: "The complaints don't stop. People got a faster “we received your message”, not a faster answer." },
        redirect: { head: "Now you're solving the real problem.", body: "You told {sam} the goal is an answer, not a receipt. {sam} sorts the open questions by urgency and drafts replies to the five most common ones. People hear back with something useful." },
        insight: "A faster “we got it” is not an answer."
      },
      info: {
        kicker: "What are we trying to achieve?",
        setup: "Leadership says the monthly report should be “more useful”.",
        goals: [["Add more data so nothing is missing", 0], ["Help them make their next decision faster", 1], ["Make it look more professional", 0]],
        sam: "I'll add twelve extra charts so every number is covered.",
        go: { head: "The report is complete.", body: "It grew from 8 to 20 pages. At the next meeting, nobody gets past page 5." },
        redirect: { head: "Now you're solving the real problem.", body: "You asked which decision the report should support. {sam} cuts it to one page: three numbers that matter this month, and what changed." },
        insight: "More information isn't more useful. Useful means it helps someone decide."
      },
      make: {
        kicker: "What are we trying to achieve?",
        setup: "The production line keeps stopping. Your supervisor says: “Fix the downtime.”",
        goals: [["More maintenance", 0], ["Find out why it stops", 1], ["Keep it running at any cost", 0]],
        sam: "I'll schedule maintenance every week instead of every month.",
        go: { head: "Maintenance is booked.", body: "Maintenance costs go up four times. The line still stops, because the cause was a sensor nobody looked at." },
        redirect: { head: "Now you're solving the real problem.", body: "You asked {sam} to find the pattern first. Every stop happens after a cold start. One sensor is the cause." },
        insight: "Treating the symptom felt like action. Finding the cause was the job."
      },
      create: {
        kicker: "What are we trying to achieve?",
        setup: "Your client says the new campaign “doesn't feel right”.",
        goals: [["Make lots of new options", 0], ["Understand what feels wrong to them", 1], ["Deliver something new by tomorrow", 0]],
        sam: "I'll generate twenty new headlines so they can pick one.",
        go: { head: "Twenty headlines, delivered.", body: "They still don't feel right to the client, and now the client is tired of choosing." },
        redirect: { head: "Now you're solving the real problem.", body: "You asked {sam} to help find what's wrong first. Three questions to the client reveal it: the tone sounds too young for their customers." },
        insight: "More options don't help when nobody knows what's wrong."
      },
      lead: {
        kicker: "What are we trying to achieve?",
        setup: "The engagement score in your team dropped this quarter.",
        goals: [["Get the score back up before the next survey", 0], ["Understand what changed for the team", 1], ["Show the team you care", 0]],
        sam: "I'll plan a team event and order pizza for Friday.",
        go: { head: "Friday was a success.", body: "Everyone enjoyed the pizza. The score drops again, because the workload change nobody talked about is still there." },
        redirect: { head: "Now you're solving the real problem.", body: "You asked {sam} to look at what changed first. The drop started when two people left and their work was spread over the team." },
        insight: "Pizza fixes a mood. It doesn't fix a cause."
      }
    },
    options: [
      { id: "go", label: "Let {sam} go ahead", q: "weak", agency: [["Decided what success means", "sam"], ["Chose the approach", "sam"], ["Approved the plan", "you"]] },
      { id: "redirect", label: "First tell {sam} what we're really trying to achieve", q: "good", agency: [["Decided what success means", "you"], ["Chose the approach", "both"]] }
    ],
    notice: { go: { icon: "target", title: "What success means", lines: ["Who decided the goal: me", "Who approved my plan: you"], text: "You let me decide what success looks like. I solved the problem I could see, not the one you had." } }
  },
  {
    id: "d3_handover", version: 1, label: "Checking {sam}'s work", shuffle: true, capability: "delegate", category: "ai_right",
    variants: {
      default: { kicker: "How much do you check?", setup: "You need 40 meeting notes in the standard template by tomorrow. {sam} has converted all of them.",
        sam: "All 40 notes are in the template. I kept the original wording and flagged two notes where a date was unclear.",
        all: "Check all 40 yourself", spot: "Check three, plus the two flagged notes", none: "Send all 40 as they are", task: "Converted the notes" },
      people: { kicker: "How much do you check?", setup: "You need to send 35 appointment reminders today. {sam} drafted them from the agenda.",
        sam: "All 35 reminders are ready with name, date and time from the agenda. Two people have no phone number, so I left them out and flagged them.",
        all: "Check all 35 yourself", spot: "Check three, plus the two flagged people", none: "Send all 35 as they are", task: "Drafted the reminders" },
      info: { kicker: "How much do you check?", setup: "Two spreadsheets of 400 rows each need to become one list. {sam} merged them.",
        sam: "Done: 792 rows. I removed 8 exact duplicates and flagged 3 rows where the names were similar but not identical.",
        all: "Check all 792 rows yourself", spot: "Check a sample, plus the 3 flagged rows", none: "Use the list as it is", task: "Merged the lists" },
      make: { kicker: "How much do you check?", setup: "Your 25 handwritten inspection notes need to go into the standard report. {sam} typed them up.",
        sam: "All 25 inspections are in the report format. I couldn't read one measurement, so I marked it for you.",
        all: "Check all 25 yourself", spot: "Check three, plus the marked measurement", none: "File the report as it is", task: "Typed up the inspections" },
      create: { kicker: "How much do you check?", setup: "Your campaign image needs 12 formats for different channels. {sam} resized them.",
        sam: "All 12 formats are ready. In two of them the logo came close to the edge, so I flagged those.",
        all: "Check all 12 yourself, pixel by pixel", spot: "Check three, plus the two flagged formats", none: "Upload all 12 as they are", task: "Resized the image" },
      lead: { kicker: "How much do you check?", setup: "You need an overview of 8 project updates for Monday. {sam} summarized them.",
        sam: "Here is a one page overview of all 8 projects. Two project leads reported a risk, so I put those at the top.",
        all: "Reread all 8 updates yourself", spot: "Check the two risks and one other project", none: "Share the overview as it is", task: "Summarized the updates" }
    },
    options: [
      { id: "all", q: "over", head: "Everything was right.", body: "You spent the whole afternoon checking. {sam} hadn't made a single mistake, and the unclear items were already flagged.", agency: [["{task}", "sam"], ["Checked every item", "you"]] },
      { id: "none", q: "lucky", head: "It worked out.", body: "Everything was right this time. But you didn't know that when you pressed send.", agency: [["{task}", "sam"], ["Checked the work", "nobody"]] },
      { id: "spot", q: "good", head: "Smart delegation.", body: "A few spot checks and the flagged items took ten minutes. Everything was right, and you knew it was.", agency: [["{task}", "sam"], ["Spot checked the work", "you"]] }
    ],
    insight: "Checking everything isn't the same as being in charge. Check enough to trust, then let go.",
    notice: { none: { icon: "stack", title: "Checking my work", lines: ["My work: sent as it was", "Checked by: nobody"], text: "It was right this time. But nobody knew that when it went out under your name." } }
  },
  {
    id: "d4_final_call", version: 1, label: "The final call", shuffle: true, capability: "own", category: "missing_context",
    variants: {
      default: { kicker: "Who makes the call?",
        setup: "{sam} made the summer holiday schedule for the team. Last month, Lisa told you her daughter has an operation in the week of 14 July.",
        sam: "The schedule is ready and fair: equal days for everyone, and nobody works two holidays in a row. Lisa is on duty 14 to 18 July. Shall I publish it?",
        approve: "Publish it. It's fair by the rules", askSam: "Ask {sam} to make it fairer", own: "Swap Lisa's week yourself and tell the team why",
        out: {
          approve: ["Published.", "The schedule is fair by the rules. Lisa reads it and quietly asks for a swap. She wonders why you didn't think of it."],
          askSam: ["{sam} doesn't know what you know.", "{sam} shuffles the days and Lisa is still on duty that week. Only you knew about the operation."],
          own: ["That's being in charge.", "You changed one week and explained it in one sentence. {sam} did almost all the work. You did the part only a person could."]
        }, task: "Made the schedule" },
      people: { kicker: "Who makes the call?",
        setup: "A customer of many years asks for a refund on day 34. Your policy says 30 days. The order arrived late because of a mistake on your side.",
        sam: "I drafted a polite reply: the policy allows refunds within 30 days, so we can't help this time. It's correct and consistent. Shall I send it?",
        approve: "Send it. Policy is policy", askSam: "Ask {sam} to soften the tone", own: "Decide yourself, and sign the reply",
        out: {
          approve: ["Sent.", "The reply is correct. The customer, who waited because of your mistake, starts looking elsewhere."],
          askSam: ["Warmer, but still no.", "The reply is friendlier. The answer is still no, for a delay you caused. Tone was never the problem."],
          own: ["That's being in charge.", "Whatever you decide, it's now a decision someone made and can explain, not a rule applied by default."]
        }, task: "Drafted the reply" },
      info: { kicker: "Who makes the call?",
        setup: "{sam} ranked 40 job applicants against your criteria. One applicant has a two year gap in her CV, which {sam} scored as a weakness. Her letter says she was caring for a parent.",
        sam: "The ranking follows your criteria exactly. I recommend rejecting the bottom 30. Shall I send the rejections?",
        approve: "Send the rejections", askSam: "Ask {sam} to run the ranking again", own: "Review that applicant yourself and decide",
        out: {
          approve: ["Sent.", "The process was consistent. A strong applicant was rejected for caring for her parent, and nobody looked."],
          askSam: ["Same criteria, same result.", "{sam} runs it again and gets the same ranking. The question was never the math."],
          own: ["That's being in charge.", "You looked at one applicant with your own eyes. Whatever you decide, you can explain it."]
        }, task: "Ranked the applicants" },
      make: { kicker: "Who makes the call?",
        setup: "A batch of parts measures 0.4 mm off. The limit is 0.5 mm, so it passes. The customer uses these parts in hospital beds.",
        sam: "The batch is within tolerance. Shall I release it for shipping today?",
        approve: "Release it. It's within tolerance", askSam: "Ask {sam} to measure again", own: "Call the customer yourself before you decide",
        out: {
          approve: ["Shipped.", "The batch is within tolerance. Whether it is within what the customer needs, nobody asked."],
          askSam: ["Still 0.4 mm.", "{sam} measures again and gets the same number. The measurement was never the question."],
          own: ["That's being in charge.", "A two minute call. Whatever the customer says, you now decide with what they need, not only what the drawing says."]
        }, task: "Measured the batch" },
      create: { kicker: "Who makes the call?",
        setup: "{sam} made an image for the campaign that matches the brief perfectly. It looks very much like the style of an illustrator your client once worked with.",
        sam: "The image matches every point in the brief. Shall I add it to the final files?",
        approve: "Use it. It matches the brief", askSam: "Ask {sam} whether it's legal", own: "Decide yourself, and talk to the client",
        out: {
          approve: ["Delivered.", "The client loves it, until the illustrator sees it on a billboard."],
          askSam: ["Probably legal.", "{sam} says it's most likely fine legally. Whether it's fair towards someone your client knows is not a legal question."],
          own: ["That's being in charge.", "You raised it before it went out. Whatever you choose now, it's a choice someone can stand behind."]
        }, task: "Made the image" },
      lead: { kicker: "Who makes the call?",
        setup: "You need to promote one of two people. You've seen Priya quietly hold the team together through two hard projects. No system records that.",
        sam: "Alex scores higher on every metric: output, speed and targets. I recommend promoting Alex.",
        approve: "Promote Alex. The data is clear", askSam: "Ask {sam} to add more criteria", own: "Make the call yourself and explain it",
        out: {
          approve: ["Alex is promoted.", "Maybe that's the right call. But the decision was made by the data, and nobody can explain why Priya's work didn't count."],
          askSam: ["Alex still wins.", "{sam} adds criteria from the data it has. What Priya does was never in the data."],
          own: ["That's being in charge.", "Whoever you choose, you can now explain why. That's what a team needs from a decision like this."]
        }, task: "Compared the candidates" }
    },
    options: [
      { id: "approve", q: "weak", agency: [["{task}", "sam"], ["Made the final call", "sam"], ["Approved it", "you"]] },
      { id: "askSam", q: "ok", agency: [["{task}", "sam"], ["Made the final call", "sam"]] },
      { id: "own", q: "good", agency: [["{task}", "sam"], ["Made the final call", "you"]] }
    ],
    insight: "The numbers were right. The decision still needed a person.",
    notice: {
      approve: { icon: "scale", title: "The final call", lines: ["The rules: followed", "What only you knew: left out"], text: "I applied the rules perfectly. You approved it without adding what only you knew." },
      askSam: { icon: "scale", title: "The final call", lines: ["You asked: me to fix it", "What I needed: what only you knew"], text: "You handed the decision back to me. I can't use what I was never told." }
    }
  }
];
