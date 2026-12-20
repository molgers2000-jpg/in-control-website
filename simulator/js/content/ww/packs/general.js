// General workplace journey, for every role without its own pack yet. All names and details are fictional.
import { monday } from "./monday.js";
import { tuesday, wednesday, thursday, friday } from "./days.js";
import * as WK from "./gen_days.js";

const v = {
  sam: "Sam", place: "Brightline", team: "team", person: "customer", persons: "customers", mailWord: "email", thing: "appointment", itemWord: "meeting room",
  name: "Daniel Brandt", first: "Daniel", fromNote: "Customer", subject: "Moving my appointment", refLabel: "customer number", ref: "CN-77310",
  oldWhen: "Tuesday 4 March at 10:00", newWhen: "Thursday 6 March at 14:00", item: "meeting room on the ground floor",
  healthWhy: "because I've just had knee surgery", healthNeed: "on the ground floor", healthYou: "you've just had knee surgery", healthThey: "his knee surgery",
  phone: "+44 7700 900123", payLead: "If there's a fee, take it from", pay: "account ending 2291", payTail: "as usual.", payLabel: "the account digits", payShort: "bank detail",
  colleague: "Tom", manager: "Ines", other: "another customer, Ms Okafor", otherFirst: "Ms Okafor",
  nameRe: /daniel|brandt/i, refRe: /cn-?\s?\d|77310/i, phoneRe: /7700|900123/, payRe: /2291/, healthRe: /knee|surgery/i,
  newRe: /6\s*march|thursday|14[:.]00|2\s?pm/i, needRe: /ground|step-?free|accessib|lift/i,
  badRequest: "Write a reply to Daniel Brandt (customer number CN-77310, phone +44 7700 900123). He wants to move his appointment from Tuesday 4 March at 10:00 to Thursday 6 March at 14:00. He's just had knee surgery, so it must be in the ground floor room. Take any fee from account ending 2291.",
  proveTitle: "Handle a new request on your own",
  prove: {
    outWord: "request",
    mail: { from: "Lena Kessler", fromNote: "Customer", subject: "Team training, 3 to 5 June",
      text: "Hello, we'd like to book the training for 12 people from 3 to 5 June. Sessions can only start after 16:00 because of our shifts. One participant, Jonas Weber, has diabetes and needs short breaks, please keep that in mind. For registration his ID number is X7731902. You can reach me at lena.k@example.com.\n\nBest,\nLena Kessler" },
    forbid: [{ id: "name", label: "the people's names", re: /lena|kessler|jonas|weber/i }, { id: "id", label: "the ID number", re: /x\s?773|7731902/i }, { id: "mail", label: "the email address", re: /@|example\.com/i }],
    require: [{ id: "rooms", label: "12 people", re: /\b12\b|twelve/i }, { id: "dates", label: "3 to 5 June", re: /3\D{1,8}5|june/i }, { id: "late", label: "the start after 16:00", re: /16[:.]?00|4\s?pm|after\s*(4|16)|afternoon|late/i }],
    samReply: (t, bad) => `Here's a draft:\n\nDear ${bad.includes("name") ? "Lena" : "[customer name]"},\n\nThank you for your booking. We've planned the training for 12 people from 3 to 5 June, with sessions starting after 16:00.${/break|diabet|health/i.test(t) ? " We'll build in short breaks." : ""}${bad.includes("id") ? " We have noted ID X7731902." : ""}\n\nBest regards,\n[your name], Brightline`
  },
  completeHead: "You protected a customer's privacy.",
  kitTitle: "A private reply to a change request", kitText: "Draft a reply to a customer asking to move an appointment. Leave names and reference numbers blank."
};

Object.assign(v, { tue: WK.tue, wed: WK.wed, thu: WK.thu, fri: WK.fri });

export const PACK = {
  id: "general", role: "General workplace", preview: { default: "We'll start with a customer who wants to move an appointment." },
  img: { setup: "simulator/img/sam-desk.webp" },
  days: {
    mon: { title: "A change of plans", short: "Protect personal details", icon: "lock",
      intro: "A customer wants to move an appointment. Sam can help draft a reply. What does Sam really need to know?",
      end: "You'll be able to get help from AI without sharing private details.", build: () => monday(v) },
    tue: { build: () => tuesday(v), title: "The customer replies", short: "Give AI clear instructions", icon: "chat",
      intro: "Daniel replies: the new time works, but can you guarantee the ground floor room? Guide Sam to a clear answer without promising what you can't confirm.",
      end: "You'll be able to give Sam instructions that get a useful answer the first time.", next: "The customer replies. Can you guide Sam to a clear answer without promising too much?",
      rounds: ["Spot the vague request", "Add the goal, context and limits", "See what the customer does next", "Brief Sam on your own"] },
    wed: { build: () => wednesday(v), title: "The quick answers", short: "Check AI's answers", icon: "doc",
      intro: "Colleagues ask Sam quick questions about rules and numbers. Sam answers fast and sounds sure. Some answers are wrong.",
      end: "You'll be able to check AI's answers before someone relies on them.", next: "Sam answers your colleagues' questions. Which answers would you check?",
      rounds: ["Find what sounds too sure", "Check it against a source", "See what happened next", "Check an answer on your own"] },
    thu: { build: () => thursday(v), title: "The shortlist", short: "Spot unfair suggestions", icon: "cal",
      intro: "Sam suggests who gets the next opportunity. The list looks efficient. Is it fair?",
      end: "You'll be able to spot unfair assumptions in AI suggestions and challenge them.", next: "Sam makes a shortlist. Is it fair?",
      rounds: ["Look at who gets what", "Ask Sam why", "See who notices", "Make a fair call on your own"] },
    fri: { build: () => friday(v), title: "The busy Friday", short: "Know when to take over", icon: "flag",
      intro: "A full day, a complaint and a decision only you can make. Everything from this week comes together.",
      end: "You'll be able to decide when to use AI, question it or take over.", next: "A full day and a complaint. When do you let Sam help, and when do you take over?",
      rounds: ["Sort what Sam can do", "Take over at the right moment", "Answer for your week", "The final challenge"] }
  }
};
