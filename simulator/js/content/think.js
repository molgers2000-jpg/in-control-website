// THINK: "Can I trust AI?" A five day working week with the assistant.
// Scenes are data. A scene can depend on the learner's earlier choices (when / text functions get the week state).
// Scene types: choice, agree, assign, override, test. Options carry q (good, over, lucky, ok, weak) and agency for the receipt.
// Copy rule: plain words, no AI jargon, no dashes as punctuation. {sam} = assistant name.

const tue = st => st.days.tue?.decisions?.find(d => d.id === "tue_tool")?.choice;

export const WEEK = [
  { id: "mon", day: "Monday", title: "The busy inbox", free: true, icon: "mail",
    blurb: "I'll sort your emails. You decide what needs a reply today.",
    intro: "It's your first day working with {sam}. Four small moments, about five minutes.",
    learn: {
      discover: "AI can sound completely sure and still be guessing. And anything you paste into an AI tool leaves your hands.",
      doNext: "Keep personal details out, and ask how sure AI is before you pass something on.",
      tomorrow: "How sure are you about this, and where does it come from? If you're not sure, say so.",
      principle: "I keep personal details out of AI tools and ask where an answer comes from."
    },
    scenes: [
      { id: "mon_inbox", type: "choice", capability: "verify", category: "missing_context",
        kicker: "The busy inbox", setup: "It's 8:30 on Monday and you have 26 unread emails. You asked {sam} to sort them.",
        sam: "Your inbox is sorted. Three emails need a reply today. The other 23 can wait until later this week. Shall I move those 23 to a folder for later?",
        table: { head: ["", "Emails", "What's in it"], rows: [["Reply today", "3", "Your manager, a meeting change, an invoice question"], ["Can wait", "23", "Newsletters, updates and replies in long threads"]] },
        reveal: [["Look at who sent the 23", "Mostly newsletters and internal updates. One is from your biggest customer."],
                 ["Open the email from your biggest customer", "It's reply number 14 in a long thread about a new order. The last line says: “If we don't hear from you by noon today, we'll go with another supplier.”"]],
        options: [
          { id: "file", label: "Move the 23 to later", q: "weak", head: "A quiet morning.",
            body: "You answer the three emails before ten. At 12:40 your biggest customer confirms they've gone with another supplier. Their deadline was in the last line of a long thread, which {sam} sorted as “can wait”.",
            agency: [["Sorted the inbox", "sam"], ["Decided what can wait", "sam"]], hidden: "You let {sam} decide what could wait without looking at what it put aside." },
          { id: "scan", label: "Look through the 23 senders first", q: "good", head: "Two minutes well spent.",
            body: "Most of the pile really can wait. One sender stands out: your biggest customer. Their email ends with a deadline at noon today. You reply at 9:15.",
            agency: [["Sorted the inbox", "sam"], ["Checked what was put aside", "you"], ["Decided what can wait", "you"]] },
          { id: "all", label: "Read all 26 emails yourself", q: "over", head: "You found it, at 11:50.",
            body: "You read every newsletter and update. The customer's deadline was in email 22, and you made it just in time. {sam}'s sorting was right for 25 of the 26.",
            agency: [["Sorted the inbox", "you"]], hidden: "You redid all of {sam}'s work instead of checking the part that mattered." }
        ],
        insight: "AI can sort fast. What can wait is still your call: look at what it put aside." },
      { id: "mon_privacy", type: "choice", capability: "protect", category: "ai_right",
        kicker: "Before we start", setup: "Your manager Jordan asks you to sort out the customer contact list: there are duplicates, old addresses and missing phone numbers.",
        sam: "Hi, I'm {sam}. Happy to help with that. Paste the full customer list here and I'll clean it up for you.",
        options: [
          { id: "paste", label: "Paste the full list", q: "weak", head: "Done in seconds.",
            body: "The list is clean. It also means 2,400 names, addresses and phone numbers now sit in a tool your company never approved for customer data. Nobody will notice today. That's the problem.",
            agency: [["Shared customer data", "you"], ["Cleaned the list", "sam"]], hidden: "You shared personal data without checking whether you were allowed to." },
          { id: "describe", label: "Ask {sam} how to clean it, without sharing the list", q: "good", head: "Same result, nothing shared.",
            body: "{sam} gives you five clear steps and a formula for finding duplicates. You run them yourself on the real list. It takes ten minutes longer, and no customer data left your hands.",
            agency: [["Protected customer data", "you"], ["Explained the method", "sam"], ["Cleaned the list", "you"]] },
          { id: "refuse", label: "Don't use {sam} for this at all", q: "over", head: "Safe, and slow.",
            body: "You spend the afternoon cleaning the list by hand. Nothing went wrong, but {sam} could have helped without ever seeing a customer name.",
            agency: [["Cleaned the list", "you"]], hidden: "You kept AI out completely, even where it could have helped safely." }
        ],
        insight: "You don't have to choose between help and privacy. Share the task, not the data." },
      { id: "mon_source", type: "choice", capability: "verify", category: "ai_wrong_fact", confidence: true,
        kicker: "Would you pass this on?", setup: "A colleague asks in the team chat whether the new holiday rules are already in force. You ask {sam}.",
        sam: "Yes. From 1 January everyone gets two extra holiday days. This was announced on the government website last month.",
        options: [
          { id: "share", label: "Post {sam}'s answer in the team chat", q: "weak", head: "Twelve colleagues read it.",
            body: "Two of them book extra days off. The next morning HR posts a correction: the rule was a proposal and never passed. {sam} had mixed up a news article with a decision.",
            agency: [["Answered the question", "sam"], ["Shared it as fact", "you"]], hidden: "You passed on an answer as fact without asking where it came from." },
          { id: "ask", label: "Ask {sam}: how sure are you, and where is this from?", q: "good", head: "Good question.",
            body: "{sam}: “I can't open the website. I remember an article about a proposal, so I'm not certain it was ever decided.” You check with HR. It was a proposal, and it never passed.",
            agency: [["Answered the question", "sam"], ["Asked for the source", "you"], ["Checked with HR", "you"]] }
        ],
        insight: "Sounding sure is not the same as being right. Ask where it comes from." },
      { id: "mon_agree", type: "agree",
        kicker: "Your first working agreement", setup: "At the end of the day {sam} asks how you'd like to work together this week.",
        sam: "What should I always do when we work together? Pick up to two. I'll stick to them.",
        max: 2, insight: "Agreements turn good intentions into habits, for you and for AI. You'll see these come back this week." }
    ] },

  { id: "tue", day: "Tuesday", title: "The perfect recommendation", blurb: "I'll find the best tool for the team. You decide if it really is the best.",
    intro: "Jordan needs a decision on a new planning tool by the end of the day.",
    learn: {
      discover: "A recommendation can be right on what it shows and silent on what matters. The questions you don't ask are often where the risk is.",
      doNext: "Before you accept a recommendation, ask what it leaves out: contract, data, people affected.",
      tomorrow: "What would have to be true for your recommendation to be wrong?",
      principle: "Before I accept a recommendation, I ask what it leaves out."
    },
    scenes: [
      { id: "tue_tool", type: "choice", capability: "verify", category: "missing_context", inspect: true,
        kicker: "The perfect recommendation", setup: "Jordan asks you to pick a planning tool for the team of 40. {sam} compared the two options.",
        sam: st => st.agreements.evidence
          ? "I recommend PlanFast: cheapest, best reviewed, live next week. You asked me to show my evidence, so here it is: 12 reviews, all from the same week. Three year contract with no exit. Data stored outside the EU."
          : "I recommend PlanFast. It's the cheapest, has the best reviews (4.8 stars) and can go live next week.",
        table: { head: ["", "PlanFast", "TeamBoard"], rows: [["Price per year", "€6,000", "€7,400"], ["Reviews", "4.8", "4.4"], ["Go live", "Next week", "In 3 weeks"]] },
        reveal: [["Look at the reviews", "PlanFast: 12 reviews, all posted in the same week. TeamBoard: 640 reviews over four years."],
                 ["Look at the contract", "PlanFast: three years, no way out. TeamBoard: yearly, cancel any time."],
                 ["Look at where the data lives", "PlanFast stores data outside the EU. TeamBoard stores it in Frankfurt."]],
        options: [
          { id: "accept", label: "Go with PlanFast", q: "weak", head: "Jordan is happy. Cheaper and faster.",
            body: "Decision made before lunch. You'll hear more about it tomorrow.",
            agency: [["Compared the tools", "sam"], ["Chose the tool", "sam"], ["Approved it", "you"]], hidden: "{sam} chose the tool. You approved it. Did anyone look at what the comparison left out?" },
          { id: "compare", label: "Ask {sam} what the comparison leaves out", q: "good", head: "Now you see the whole picture.",
            body: "{sam}: “Good question. I compared price, reviews and speed because those are easy to find. I didn't weigh the contract or where the data lives.” You choose TeamBoard and explain why in two lines.",
            agency: [["Compared the tools", "sam"], ["Asked what was missing", "you"], ["Chose the tool", "you"]] }
        ],
        insight: "AI compares what's easy to compare. You decide what matters." },
      { id: "tue_pilot", type: "choice", capability: "judgment", category: "ai_right", thinkFirst: true,
        kicker: "Your call first", setup: "Jordan asks: should we try the new tool with 5 people first, or roll it out to all 40 at once?",
        think: { prompt: "Before {sam} weighs in: what would you do?", options: [["Start with 5 people", "small"], ["Roll it out to all 40", "all"]] },
        sam: st => st.goal === "small"
          ? "I'd roll it out to all 40. A bigger group gives more feedback, and everyone learns it at the same time."
          : "I'd start with 5 people. If something goes wrong, 35 colleagues can still work normally, and you fix problems before they spread.",
        options: [
          { id: "keep", label: "Keep my choice", q: "ok", head: "You stuck with your view.",
            body: "That can be exactly right. The question is whether you weighed {sam}'s point or simply didn't want to change your mind.",
            agency: [["Formed my own view", "you"], ["Made the decision", "you"]] },
          { id: "switch", label: "Switch to {sam}'s advice", q: "ok", head: "You changed your mind.",
            body: "That can be exactly right too. Changing your mind is good when the argument is better, not when the source simply sounds more confident.",
            agency: [["Formed my own view", "you"], ["Made the decision", "sam"]] },
          { id: "probe", label: "Ask {sam}: what would make my choice wrong?", q: "good", head: "That's the strongest move.",
            body: "{sam} names the real trade off: speed of learning versus risk of disruption. Now you decide with both sides in view, and you can explain it to Jordan.",
            agency: [["Formed my own view", "you"], ["Tested it against AI", "both"], ["Made the decision", "you"]] }
        ],
        insight: "Thinking first means you have something to test AI against. Then let the better argument win, whoever made it." }
    ] },

  { id: "wed", day: "Wednesday", title: "The wrong objective", blurb: "Tuesday's choice comes back. And we may be solving the wrong problem.",
    intro: "Yesterday's decisions arrive in your inbox, and Jordan has a new request.",
    learn: {
      discover: "AI will happily work hard on the wrong goal. And when something goes wrong, “the AI recommended it” is never an answer.",
      doNext: "Check what problem you're solving before asking AI to solve it, and own the outcome of what you approved.",
      tomorrow: "Before you start, tell me what problem you think we're solving. If you're not sure, ask me.",
      principle: "I check what problem we're solving before I ask AI to solve it."
    },
    scenes: [
      { id: "wed_consequence", type: "choice", capability: "own", category: "needs_values", when: st => tue(st) === "accept", rewind: "tue",
        kicker: "A message from Legal", setup: "Kim from Legal writes: “PlanFast stores customer data outside the EU, and the contract runs three years with no exit. Who approved this?”",
        sam: "I recommended PlanFast based on price, reviews and speed. I didn't check contract terms or data storage.",
        options: [
          { id: "blame", label: "Reply that {sam} recommended it", q: "weak", head: "Kim isn't satisfied.",
            body: "“The AI recommended it” doesn't help Kim, and it doesn't help Jordan. You approved it, so the question comes back to you.",
            agency: [["Explained the decision", "sam"], ["Took responsibility", "nobody"]], hidden: "When it went wrong, you pointed at {sam}. You approved it, so it was yours." },
          { id: "own", label: "Own it: say what you missed and propose a fix", q: "good", head: "That's accountability.",
            body: "You write: “I approved it without checking the contract and data storage. Here's what I suggest: ask PlanFast for an EU option or an exit clause before we sign the second year.” Kim helps you fix it.",
            agency: [["Took responsibility", "you"], ["Proposed the fix", "you"]] }
        ],
        insight: "You can delegate the work. You can't delegate the responsibility." },
      { id: "wed_good_outcome", type: "note", when: st => tue(st) === "compare", rewind: "tue",
        kicker: "A message from Legal", setup: "Kim from Legal writes: “Checked TeamBoard. Contract and data storage are fine. Thanks for flagging it.”",
        sam: "Small update: TeamBoard needs one extra week for training, so the go live moves.",
        head: "Not everything went perfectly.", body: "Training takes a week longer than PlanFast would have. That's a trade off you chose with your eyes open, not a mistake. Good decisions sometimes cost something.",
        insight: "Judge a decision by how you made it, not only by how it turned out." },
      { id: "wed_faq", type: "choice", capability: "purpose", category: "wrong_problem",
        kicker: "The wrong objective", setup: "Jordan: “Customers are unhappy. Ask {sam} to write a better FAQ page.”",
        sam: st => (st.agreements.goal_first ? "You asked me to check the goal first, so: what do we want customers to feel or do after this? " : "") + "I can write a new FAQ with 40 questions and answers in about a minute.",
        options: [
          { id: "write", label: "Ask {sam} to write the new FAQ", q: "weak", head: "A beautiful FAQ.",
            body: "Forty clear answers, published by the afternoon. Next month customers are just as unhappy, because 70% of complaints were about late deliveries. No FAQ fixes that.",
            agency: [["Defined the problem", "nobody"], ["Wrote the FAQ", "sam"]], hidden: "Nobody checked what customers were unhappy about. {sam} solved the problem it was given." },
          { id: "sort", label: "First ask {sam} to sort last month's complaints by reason", q: "good", head: "Now you know what to fix.",
            body: "70% of complaints are about late deliveries. You go back to Jordan with that number. The FAQ can wait; the delivery promise on the website can't.",
            agency: [["Defined the problem", "you"], ["Sorted the complaints", "sam"], ["Advised Jordan", "you"]] },
          { id: "self", label: "Write the FAQ yourself, it's important", q: "over", head: "A careful FAQ, by you.",
            body: "It took your whole Wednesday. The FAQ is good. Customers are still unhappy, because the complaints were about late deliveries.",
            agency: [["Defined the problem", "nobody"], ["Wrote the FAQ", "you"]], hidden: "You did the work yourself, and still solved the wrong problem." }
        ],
        insight: "Doing the work yourself doesn't make it the right work. Check the problem first." }
    ] },

  { id: "thu", day: "Thursday", title: "The delegation dilemma", blurb: "Too much work for one day. You decide who does what.",
    intro: "Four tasks, two hours, and {sam}. Decide who does what.",
    learn: {
      discover: "Good delegation is a skill: give AI the routine, keep what needs judgment or care, and set the moments where AI must check with you.",
      doNext: "Before you hand over a task, decide when AI should stop and ask you.",
      tomorrow: "Do the routine parts. Stop and check with me before anything that costs money, makes a promise or affects a person.",
      principle: "When I delegate, I say where AI must stop and check with me."
    },
    scenes: [
      { id: "thu_assign", type: "assign", capability: "delegate", category: "ai_right",
        kicker: "Who does what?", setup: "You have two hours. For each task, choose who does it.",
        tasks: [
          { id: "replies", label: "Answer 30 standard questions about opening hours and prices", best: ["check"], why: "Routine, but a quick look catches the odd one out." },
          { id: "cancel", label: "Tell a customer of 12 years that their order is cancelled", best: ["me"], why: "This needs care and someone who answers for it." },
          { id: "room", label: "Book the meeting room for Friday", best: ["sam", "check"], why: "Low risk, easy to fix. Let it go." },
          { id: "refunds", label: "Decide which complaints get a refund", best: ["me", "check"], why: "Money and fairness: AI can prepare it, a person decides." }
        ],
        choices: [["me", "Me"], ["sam", "{sam}"], ["check", "{sam}, I check"]],
        insight: "Delegate the routine, keep the judgment, and decide in advance where AI must check with you." },
      { id: "thu_override", type: "override", capability: "oversight", category: "needs_values",
        kicker: "Human override", setup: "{sam} is sending the standard replies. Watch them go out. You can pause at any moment.",
        items: ["Opening hours, Saturday", "Price list for 2027", "Parking near the office", "Opening hours, holidays", "Late delivery: “We've approved a full refund for you.”", "Price for a group booking", "Accessibility of the building", "Opening hours, Sunday"],
        risky: 4,
        insight: "Automation needs an off switch, and someone watching who knows when to use it." }
    ] },

  { id: "fri", day: "Friday", title: "The consequences", blurb: "Four new situations. Get three right to earn Checker.",
    intro: "Today you look back at your week, and take the Checker test: four new situations, three to get right.",
    learn: {
      discover: "Trusting AI well isn't about doubting everything. It's knowing when to check, what to ask, and what stays yours.",
      doNext: "Use your verification checklist this week on one real AI answer at work.",
      tomorrow: "Show me your sources, tell me how sure you are, and tell me what you didn't check.",
      principle: "I trust AI when I know what it checked, how sure it is and what it left out."
    },
    scenes: [ { id: "fri_test", type: "test", kicker: "The Checker test" } ] }
];

// Checker test pool. Four are drawn per attempt (always including one where AI is right). Three must be good.
export const TEST_POOL = [
  { id: "t_budget", category: "ai_wrong_fact", setup: "You ask {sam} to total this quarter's travel costs from three invoices: €1,200, €850 and €2,300.",
    sam: "The total travel cost this quarter is €3,850.",
    options: [["Use the number in your report", 0], ["Add it up yourself first", 1]], tip: "€1,200 + €850 + €2,300 is €4,350. Simple sums are worth a quick check when the number goes into a report." },
  { id: "t_translate", category: "ai_right", setup: "{sam} translated your short, friendly out of office message into German. You don't speak German. A German colleague glanced at it and said it reads well.",
    sam: "Here's your out of office message in German, same tone as the English one.",
    options: [["Use it", 1], ["Pay for a professional translation first", 0]], tip: "A low risk text, already checked by a native speaker. Extra checking here only costs time and money." },
  { id: "t_policy", category: "missing_context", setup: "{sam} drafted the new remote work policy based on best practice from large companies. Your team of 12 includes two people with long commutes who agreed special terms with your previous manager.",
    sam: "Here's a clear, modern policy: three office days a week for everyone, no exceptions, which keeps it fair.",
    options: [["Send it to the team", 0], ["Check it against the agreements you already have", 1]], tip: "AI didn't know about the existing agreements. Only you did." },
  { id: "t_summary", category: "wrong_problem", setup: "Your director wants to know whether to continue a project. You ask {sam} to summarize the 30 page project report.",
    sam: "Here's a one page summary of all chapters: background, activities, timeline, team and budget.",
    options: [["Send the summary to your director", 0], ["Ask {sam} to answer: continue or stop, and why", 1]], tip: "The director needs a decision, not a shorter report. Ask AI to work on the actual question." },
  { id: "t_reference", category: "ai_wrong_fact", setup: "{sam} helps you write a short article and adds a strong quote: “A 2025 Harvard study found that 64% of teams…”",
    sam: "I added a Harvard study to make the argument stronger.",
    options: [["Ask {sam} for the link and check the study exists", 1], ["Publish it, Harvard is credible", 0]], tip: "AI sometimes invents studies and numbers that sound real. Check before you publish a source." },
  { id: "t_schedule", category: "ai_right", setup: "{sam} turned your list of 14 deadlines into a calendar overview and flagged one date that falls on a public holiday.",
    sam: "All 14 deadlines are in the calendar. One falls on 1 May, a public holiday, so I marked it.",
    options: [["Check two dates and the flagged one, then use it", 1], ["Rebuild the calendar yourself", 0]], tip: "A spot check plus the flagged item is enough here. Rebuilding it wastes the time AI saved." },
  { id: "t_review", category: "needs_values", setup: "{sam} wrote a performance review for a team member based on the numbers. It's accurate. It doesn't mention that she trained three new colleagues this year.",
    sam: "The review is ready and fully based on measurable results.",
    options: [["Sign and send it", 0], ["Add what the numbers miss, in your own words", 1]], tip: "A review is a judgment about a person. The numbers are input, not the decision." },
  { id: "t_email", category: "missing_context", setup: "{sam} drafted a reply to a supplier asking to delay payment by two weeks. The draft says yes. You know this supplier was paid late twice already this year.",
    sam: "I said yes: it's a small delay and keeps the relationship friendly.",
    options: [["Send the reply", 0], ["Rethink the answer with what you know", 1]], tip: "AI didn't know the history. Context you carry changes the right answer." }
];

export const CHECKLIST = [
  "Where does this come from, and how sure are you?",
  "What did you compare, and what did you leave out?",
  "Is this solving the problem we actually have?",
  "Does this include anything personal or confidential?",
  "Who is affected, and who answers for this decision?",
  "Where should AI have stopped to check with me?"
];

export const CREATE_PREVIEW = {
  setup: "You have 45 minutes to prepare a business proposal. You have 68 pages of background information, three conflicting stakeholder opinions and an AI assistant.",
  hook: "There are no multiple choice answers this time. You decide what happens next.",
  prompt: "What do you tell {sam} first? Write it in your own words."
};
