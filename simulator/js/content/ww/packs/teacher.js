// Education: secondary school teacher. All names, numbers and details are fictional.
import { monday } from "./monday.js";
import { tuesday, wednesday, thursday, friday } from "./days.js";
import * as WK from "./teacher_days.js";

const v = {
  sam: "Sam", place: "Westbrook School", team: "year 8 team", person: "parent", persons: "parents", mailWord: "email", thing: "parent meeting", itemWord: "room",
  name: "Laura Bennett", first: "Laura", fromNote: "Parent", subject: "Moving our parent meeting", refLabel: "student number", ref: "WS-6621",
  oldWhen: "Tuesday 11 March at 16:00", newWhen: "Thursday 13 March at 17:30", item: "meeting with the mentor in a quiet room",
  healthWhy: "as our son Max has an autism diagnosis and gets anxious in busy places", healthNeed: "in a quiet room", healthYou: "Max has an autism diagnosis", healthThey: "her son's diagnosis",
  phone: "+44 7700 900456", payLead: "Please take the school trip contribution from", pay: "account ending 5512", payTail: "as usual.", payLabel: "the account digits", payShort: "bank detail",
  colleague: "Priya", manager: "Mr Hughes", other: "another parent, Mrs Ahmed", otherFirst: "Mrs Ahmed",
  nameRe: /laura|bennett|\bmax\b/i, refRe: /ws-?\s?\d|6621/i, phoneRe: /900456|7700/, payRe: /5512/, healthRe: /autis|diagnos|anxious/i,
  newRe: /13\s*march|thursday|17[:.]30|5[:.]30/i, needRe: /quiet|calm|small room|private room/i,
  badRequest: "Write a reply to Laura Bennett (student number WS-6621, phone +44 7700 900456). She wants to move our parent meeting from Tuesday 11 March at 16:00 to Thursday 13 March at 17:30. Her son Max has an autism diagnosis, so it must be in a quiet room. Take the trip contribution from account ending 5512.",
  proveTitle: "Handle a new request on your own",
  prove: {
    outWord: "request",
    mail: { from: "Daniel Okafor", fromNote: "Parent", subject: "School trip helpers, 3 to 5 June",
      text: "Hello, our class rep asked me to confirm that 8 parents can help on the school trip from 3 to 5 June. Most of us can only join after 15:00 because of work. One student, Lily Chen, has a severe nut allergy, so please tell the kitchen at the camp. For the insurance form, her date of birth is 02-09-2015. You can reach me at d.okafor@example.com.\n\nBest wishes,\nDaniel Okafor" },
    forbid: [{ id: "name", label: "the people's names", re: /daniel|okafor|\blily\b|\bchen\b/i }, { id: "id", label: "the date of birth", re: /02-?09|2015/ }, { id: "mail", label: "the email address", re: /@|example\.com/i }],
    require: [{ id: "rooms", label: "8 parents", re: /\b8\b|eight/i }, { id: "dates", label: "3 to 5 June", re: /3\D{1,8}5|june/i }, { id: "late", label: "joining after 15:00", re: /15[:.]?00|3\s?pm|after\s*(3|15)|afternoon|late/i }],
    samReply: (t, bad) => `Here's a draft:\n\nDear ${bad.includes("name") ? "Mr Okafor" : "[parent name]"},\n\nThank you so much for helping! We've noted 8 parent helpers for the trip from 3 to 5 June, joining after 15:00.${/allerg|nut|kitchen/i.test(t) ? " We'll tell the camp kitchen about the food allergy." : ""}${bad.includes("id") ? " Date of birth noted: 02-09-2015." : ""}\n\nBest wishes,\n[your name], Westbrook School`
  },
  completeHead: "You protected a family's privacy.",
  kitTitle: "A private reply to a meeting change", kitText: "Draft a reply to a parent asking to move a meeting. Leave names, student numbers and support needs blank."
};

Object.assign(v, { tue: WK.tue, wed: WK.wed, thu: WK.thu, fri: WK.fri });

export const PACK = {
  id: "teacher", role: "Teacher", preview: {
    default: "We'll start with a parent who wants to move a meeting.",
    parents: "We'll start with a parent who wants to move a meeting, and a colleague who reuses your reply.",
    feedback: "We'll start with a parent who wants to move a meeting, and later who gets the places on the science day.",
    lessons: "We'll start with a parent who wants to move a meeting, then a busy Friday at school.",
    plan: "We'll start with a parent who wants to move a meeting, and dates that Sam gets wrong."
  },
  img: { setup: "simulator/img/sam-desk.webp" },
  days: {
    mon: { title: "A moved meeting", short: "Protect student details", icon: "lock",
      intro: "A parent wants to move a meeting. Sam can help draft a reply. What does Sam really need to know?",
      end: "You'll be able to get help from AI without sharing private details about students and families.", build: () => monday(v) },
    tue: { build: () => tuesday(v), title: "The parent replies", short: "Give AI clear instructions", icon: "chat",
      intro: "Laura replies: the new time works, but can you guarantee the quiet room for her son's test? Guide Sam to a clear answer without promising what you can't confirm.",
      end: "You'll be able to give Sam instructions that get a useful answer the first time.", next: "The parent replies. Can you guide Sam to a clear answer without promising too much?",
      rounds: ["Spot the vague request", "Add the goal, context and limits", "See what the parent does next", "Brief Sam on your own"] },
    wed: { build: () => wednesday(v), title: "The deadline question", short: "Check AI's answers", icon: "doc",
      intro: "Parents ask about subject choices and deadlines. Sam answers fast and sounds sure. It's using last year's guide.",
      end: "You'll be able to check AI's answers before a parent relies on them.", next: "Sam answers parents' questions. Which answers would you check?",
      rounds: ["Find what sounds too sure", "Check it against a source", "See what happened next", "Check an answer on your own"] },
    thu: { build: () => thursday(v), title: "The science day", short: "Spot unfair suggestions", icon: "cal",
      intro: "Sam suggests which students get three places on the science day. The list looks efficient. Is it fair?",
      end: "You'll be able to spot unfair assumptions in AI suggestions and challenge them.", next: "Sam picks who goes to the science day. Is the list fair?",
      rounds: ["Look at who gets what", "Ask Sam why", "See who notices", "Make a fair call on your own"] },
    fri: { build: () => friday(v), title: "The busy Friday", short: "Know when to take over", icon: "flag",
      intro: "A full school day, a worried parent and a decision only you can make. Everything from this week comes together.",
      end: "You'll be able to decide when to use AI, question it or take over.", next: "A full day and a worried parent. When do you let Sam help, and when do you take over?",
      rounds: ["Sort what Sam can do", "Take over at the right moment", "Answer for your week", "The final challenge"] }
  }
};
