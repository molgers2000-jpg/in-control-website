// Retail: shop assistant at a home furnishing store. All names, numbers and details are fictional.
import { monday } from "./monday.js";
import { tuesday, wednesday, thursday, friday } from "./days.js";
import * as WK from "./retail_days.js";

const v = {
  sam: "Sam", place: "Hartman Home", team: "Hartman Home team", person: "customer", persons: "customers", mailWord: "email", thing: "delivery", itemWord: "delivery",
  name: "Peter Visser", first: "Peter", fromNote: "Customer", subject: "Moving my sofa delivery", refLabel: "order number", ref: "HH-55120",
  oldWhen: "Saturday 8 March", newWhen: "Saturday 15 March", item: "delivery by two people, carried up to the second floor",
  healthWhy: "as I've just had a hip replacement and can't help carry", healthNeed: "a two person delivery", healthYou: "you've just had a hip replacement", healthThey: "his hip replacement",
  phone: "+31 6 4455 7788", payLead: "Please charge the", pay: "card ending 8840", payTail: "for the extra floor fee.", payLabel: "the card digits", payShort: "card number",
  colleague: "Sem", manager: "Carla", other: "another customer, Mrs Dijkstra", otherFirst: "Mrs Dijkstra",
  nameRe: /peter|visser/i, refRe: /hh-?\s?\d|55120/i, phoneRe: /4455|7788|\+31/, payRe: /8840/, healthRe: /\bhip\b|replacement|surgery|operation/i,
  newRe: /15\s*march|15(th)?\b/i, needRe: /two (person|people|men)|2 (person|people)|carr(y|ied)|second floor|upstairs/i,
  badRequest: "Write a reply to Peter Visser (order number HH-55120, phone +31 6 4455 7788). He wants to move his sofa delivery from Saturday 8 March to Saturday 15 March. He's just had a hip replacement, so it must be a two person delivery up to the second floor. Charge card ending 8840 for the floor fee.",
  proveTitle: "Handle a new order on your own",
  prove: {
    outWord: "order",
    mail: { from: "Jasmin Kaya", fromNote: "Customer", subject: "8 chairs, delivery 3 to 5 June",
      text: "Hello! We'd like 8 dining chairs delivered some time between 3 and 5 June. We're only home after 17:00 because of work. My partner, Tim Bos, uses a wheelchair, so the driver should use the side entrance. For the invoice, my VAT number is NL001234567B01. You can reach me at jasmin.k@example.com.\n\nThanks,\nJasmin Kaya" },
    forbid: [{ id: "name", label: "the people's names", re: /jasmin|kaya|tim bos/i }, { id: "id", label: "the VAT number", re: /nl00|1234567|b01/i }, { id: "mail", label: "the email address", re: /@|example\.com/i }],
    require: [{ id: "rooms", label: "8 chairs", re: /\b8\b|eight/i }, { id: "dates", label: "3 to 5 June", re: /3\D{1,8}5|june/i }, { id: "late", label: "delivery after 17:00", re: /17[:.]?00|5\s?pm|after\s*(5|17)|evening|late/i }],
    samReply: (t, bad) => `Here's a draft:\n\nDear ${bad.includes("name") ? "Ms Kaya" : "[customer name]"},\n\nThank you for your order. We'll deliver your 8 dining chairs between 3 and 5 June, after 17:00.${/side|entrance|wheelchair|step/i.test(t) ? " The driver will use the side entrance." : ""}${bad.includes("id") ? " VAT number noted: NL001234567B01." : ""}\n\nKind regards,\n[your name], Hartman Home`
  },
  completeHead: "You protected a customer's privacy.",
  kitTitle: "A private reply to a delivery change", kitText: "Draft a reply to a customer asking to move a delivery. Leave names and order numbers blank."
};

Object.assign(v, { tue: WK.tue, wed: WK.wed, thu: WK.thu, fri: WK.fri });

export const PACK = {
  id: "retail", role: "Shop assistant", preview: {
    default: "We'll start with a customer who wants to move a delivery.",
    customers: "We'll start with a customer who wants to move a delivery, and a colleague who reuses your reply.",
    stock: "We'll start with a customer who wants to move a delivery, and answers about returns that Sam gets wrong.",
    plan: "We'll start with a customer who wants to move a delivery, then a busy Friday at the start of the sale.",
    complaints: "We'll start with a customer who wants to move a delivery, and later a complaint about a double charge."
  },
  img: { setup: "simulator/img/sam-desk.webp" },
  days: {
    mon: { title: "A moved delivery", short: "Protect customer details", icon: "lock",
      intro: "A customer wants to move a sofa delivery. Sam can help draft a reply. What does Sam really need to know?",
      end: "You'll be able to get help from AI without sharing private customer details.", build: () => monday(v) },
    tue: { build: () => tuesday(v), title: "The customer replies", short: "Give AI clear instructions", icon: "chat",
      intro: "Peter replies: the new date works, but can you guarantee a morning delivery? Guide Sam to a clear answer without promising what you can't confirm.",
      end: "You'll be able to give Sam instructions that get a useful answer the first time.", next: "The customer replies. Can you guide Sam to a clear answer without promising a time?",
      rounds: ["Spot the vague request", "Add the goal, context and limits", "See what the customer does next", "Brief Sam on your own"] },
    wed: { build: () => wednesday(v), title: "The returns question", short: "Check AI's answers", icon: "doc",
      intro: "Customers ask about returns and warranties. Sam answers fast and sounds sure. Some answers are simply wrong.",
      end: "You'll be able to check AI's answers before a customer relies on them.", next: "Sam answers customers' questions. Which answers would you check?",
      rounds: ["Find what sounds too sure", "Check it against a source", "See what the customer experienced", "Check an answer on your own"] },
    thu: { build: () => thursday(v), title: "The workshop places", short: "Spot unfair suggestions", icon: "cal",
      intro: "Sam suggests which customers get three free places at the styling workshop. The list looks efficient. Is it fair?",
      end: "You'll be able to spot unfair assumptions in AI suggestions and challenge them.", next: "Sam picks who gets the workshop places. Is the list fair?",
      rounds: ["Look at who gets what", "Ask Sam why", "See who notices", "Make a fair call on your own"] },
    fri: { build: () => friday(v), title: "The busy Friday", short: "Know when to take over", icon: "flag",
      intro: "The first day of the sale, a worried customer and a decision only you can make. Everything from this week comes together.",
      end: "You'll be able to decide when to use AI, question it or take over.", next: "The sale starts and a customer is worried. When do you let Sam help, and when do you take over?",
      rounds: ["Sort what Sam can do", "Take over at the right moment", "Answer for your week", "The final challenge"] }
  }
};
