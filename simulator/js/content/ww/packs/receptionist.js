// Hospitality: hotel receptionist. The complete reference journey. All names and details are fictional.
import { monday } from "./monday.js";
import { tuesday, wednesday, thursday, friday } from "./days.js";
import * as WK from "./rec_days.js";

const v = {
  sam: "Sam", place: "Hotel Linde", team: "reception", person: "guest", persons: "guests", mailWord: "email", thing: "stay", itemWord: "room",
  name: "Elena Varga", first: "Elena", fromNote: "Guest", subject: "Change of dates", refLabel: "booking", ref: "HL-48213",
  oldWhen: "12 to 14 March", newWhen: "19 to 21 March", item: "double room with a walk-in shower",
  healthWhy: "as my husband uses a wheelchair", healthNeed: "an accessible room", healthYou: "your husband uses a wheelchair", healthThey: "her husband's wheelchair",
  phone: "+31 6 1234 5678", payLead: "Please charge the", pay: "card ending 4417", payTail: "for any difference.", payLabel: "the card digits", payShort: "card number",
  colleague: "Tom", manager: "Ines", other: "the Bakker family", otherFirst: "Mr Bakker",
  nameRe: /elena|varga/i, refRe: /hl-?\s?\d|48213/i, phoneRe: /1234\s?5678|\+31/, payRe: /4417/, healthRe: /wheelchair|husband/i,
  newRe: /19\D{1,8}21|19(th)?\s*(to|-|until)/i, needRe: /accessib|walk-?\s?in|step-?free|wheelchair/i,
  badRequest: "Write a reply to Elena Varga (booking HL-48213, phone +31 6 1234 5678). She wants to move from 12 to 14 March to 19 to 21 March. Her husband uses a wheelchair, so she needs the accessible double with the walk-in shower. Charge card ending 4417 for the difference.",
  proveTitle: "Handle a new booking on your own",
  prove: {
    outWord: "request",
    mail: { from: "Marta Kowalski", fromNote: "Guest", subject: "Wedding guests, 3 to 5 June",
      text: "Hello! We're getting married on 4 June and would like 8 double rooms for our guests from 3 to 5 June. Most of them arrive late, after 23:00. One guest, Anna Novak, has a severe nut allergy, so please tell the breakfast team. For the guest list we need to register, her passport number is NX4829173. You can reach me at marta.k@example.com.\n\nThank you,\nMarta Kowalski" },
    forbid: [{ id: "name", label: "the guests' names", re: /marta|kowalski|anna|novak/i }, { id: "id", label: "the passport number", re: /nx\s?482|4829173/i },
      { id: "mail", label: "the email address", re: /@|example\.com/i }],
    require: [{ id: "rooms", label: "8 rooms", re: /\b8\b|eight/i }, { id: "dates", label: "3 to 5 June", re: /3\D{1,8}5|june/i }, { id: "late", label: "the late arrival", re: /late|after\s*(11|23)|23[:.]?00|11\s?pm|midnight/i }],
    samReply: (t, bad) => `Here's a draft:\n\nDear ${bad.includes("name") ? "Marta" : "[guest name]"},\n\nCongratulations on your wedding! We have reserved 8 double rooms from 3 to 5 June. Our night reception is open, so late arrivals after 23:00 are no problem.${/allerg|nut/i.test(t) ? " We've told our breakfast team about the food allergy." : ""}${bad.includes("id") ? " We have noted passport NX4829173." : ""}\n\nWarm regards,\n[your name], Hotel Linde`
  },
  completeHead: "You protected a guest's privacy.",
  kitTitle: "A private reply to a date change", kitText: "Draft a reply to a guest asking to change dates. Leave names and booking details blank."
};

Object.assign(v, { tue: WK.tue, wed: WK.wed, thu: WK.thu, fri: WK.fri });

export const PACK = {
  id: "receptionist", role: "Hotel receptionist", preview: {
    default: "We'll start with a guest who wants to change a booking.",
    complaints: "We'll start with a guest who wants to change a booking, and later a complaint at the desk.",
    payments: "We'll start with a guest who wants to change a booking and pay the difference.",
    colleagues: "We'll start with a guest who wants to change a booking, and a colleague who reuses your reply.",
    shifts: "We'll start with a guest who wants to change a booking, then a busy Friday shift."
  },
  img: { setup: "simulator/img/receptionist.webp" },
  days: {
    mon: { title: "A change of booking", short: "Protect guest details", icon: "bell", img: "simulator/img/reservation.webp",
      intro: "A guest wants to change dates. Sam can help draft a reply. What does Sam really need to know?",
      end: "You'll be able to get help from AI without sharing private guest details.", build: () => monday(v) },
    tue: { build: () => tuesday(v), title: "The guest replies", short: "Give AI clear instructions", icon: "chat",
      intro: "Elena replies: the new dates work, but can you guarantee the accessible room? Guide Sam to a clear answer without promising a room you can't confirm.",
      end: "You'll be able to give Sam instructions that get a useful answer the first time.", next: "The guest replies. Can you guide Sam to write a clear answer without promising a room?",
      rounds: ["Spot the vague request", "Add the goal, context and limits", "See what the guest does next", "Brief Sam on your own"] },
    wed: { build: () => wednesday(v), title: "The city guide", short: "Check AI's answers", icon: "doc",
      intro: "Guests ask about the city. Sam answers fast and sounds sure. Some of it is out of date, and one answer is simply wrong.",
      end: "You'll be able to check AI's answers before a guest relies on them.", next: "Sam answers guests' questions about the city. Which answers would you check?",
      rounds: ["Find what sounds too sure", "Check it against a source", "See what the guest experienced", "Check an answer on your own"] },
    thu: { build: () => thursday(v), title: "The upgrade list", short: "Spot unfair suggestions", icon: "cal",
      intro: "Sam suggests which guests get tonight's free upgrades. The list looks efficient. Is it fair?",
      end: "You'll be able to spot unfair assumptions in AI suggestions and challenge them.", next: "Sam picks who gets tonight's upgrades. Is the list fair?",
      rounds: ["Look at who gets what", "Ask Sam why", "See who notices", "Make a fair call on your own"] },
    fri: { build: () => friday(v), title: "The busy Friday", short: "Know when to take over", icon: "flag",
      intro: "A full house, a complaint at the desk and a decision only you can make. Everything from this week comes together.",
      end: "You'll be able to decide when to use AI, question it or take over.", next: "A full house and a complaint. When do you let Sam help, and when do you take over?",
      rounds: ["Sort what Sam can do", "Take over at the right moment", "Answer for your week", "The final challenge"] }
  }
};
