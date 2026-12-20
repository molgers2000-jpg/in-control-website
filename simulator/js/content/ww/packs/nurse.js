// Healthcare: outpatient nurse at a clinic. All names, numbers and details are fictional.
import { monday } from "./monday.js";
import { tuesday, wednesday, thursday, friday } from "./days.js";
import * as WK from "./nurse_days.js";

const v = {
  sam: "Sam", place: "Riverside Clinic", team: "nursing team", person: "patient", persons: "patients", mailWord: "email", thing: "appointment", itemWord: "appointment",
  name: "Hannah de Vries", first: "Hannah", fromNote: "Patient", subject: "Moving my wound check", refLabel: "patient number", ref: "RC-20419",
  oldWhen: "Monday 10 March at 9:30", newWhen: "Wednesday 12 March at 11:00", item: "appointment with the wound care nurse",
  healthWhy: "as the dressing on my leg ulcer takes a while to change", healthNeed: "a 30 minute slot", healthYou: "the dressing on your leg ulcer takes a while to change", healthThey: "her leg ulcer",
  phone: "+31 6 2345 8890", payLead: "Please take the own contribution from", pay: "card ending 6610", payTail: "as last time.", payLabel: "the card digits", payShort: "card number",
  colleague: "Ravi", manager: "Saskia", other: "another patient, Mr Jansen", otherFirst: "Mr Jansen",
  nameRe: /hannah|de vries|vries/i, refRe: /rc-?\s?\d|20419/i, phoneRe: /2345\s?8890|8890|\+31/, payRe: /6610/, healthRe: /ulcer|dressing/i,
  newRe: /12\s*march|wednesday|11[:.]00|11\s?am/i, needRe: /30|thirty|half an hour|long(er)? (slot|appointment)/i,
  badRequest: "Write a reply to Hannah de Vries (patient number RC-20419, phone +31 6 2345 8890). She wants to move her wound check from Monday 10 March at 9:30 to Wednesday 12 March at 11:00. The dressing on her leg ulcer takes a while, so she needs a 30 minute slot with the wound care nurse. Take the own contribution from card ending 6610.",
  proveTitle: "Handle a new request on your own",
  prove: {
    outWord: "request",
    mail: { from: "Yusuf Demir", fromNote: "Patient's son", subject: "Flu jabs for my parents",
      text: "Hello, could my parents both get their flu jab on Friday 7 November? They can only come after 15:00 because I drive them after work. My father, Ahmet Demir, takes blood thinners, so please tell the nurse. His date of birth is 14-02-1948 if you need it. You can reach me at yusuf.d@example.com.\n\nThank you,\nYusuf Demir" },
    forbid: [{ id: "name", label: "the people's names", re: /yusuf|demir|ahmet/i }, { id: "id", label: "the date of birth", re: /14-?02|1948/ }, { id: "mail", label: "the email address", re: /@|example\.com/i }],
    require: [{ id: "rooms", label: "two people", re: /\b2\b|two|both|couple/i }, { id: "dates", label: "Friday 7 November", re: /7\s*nov|november|friday/i }, { id: "late", label: "the time after 15:00", re: /15[:.]?00|3\s?pm|after\s*(3|15)|afternoon|late/i }],
    samReply: (t, bad) => `Here's a draft:\n\nDear ${bad.includes("name") ? "Mr Demir" : "[name]"},\n\nThank you for your message. We've booked two flu jabs on Friday 7 November, after 15:00.${/blood|thinner|medic|nurse/i.test(t) ? " We've made a note for the nurse." : ""}${bad.includes("id") ? " Date of birth noted: 14-02-1948." : ""}\n\nKind regards,\n[your name], Riverside Clinic`
  },
  completeHead: "You protected a patient's privacy.",
  kitTitle: "A private reply to an appointment change", kitText: "Draft a reply to a patient asking to move an appointment. Leave names, patient numbers and health details blank."
};

Object.assign(v, { tue: WK.tue, wed: WK.wed, thu: WK.thu, fri: WK.fri });

export const PACK = {
  id: "nurse", role: "Nurse", preview: {
    default: "We'll start with a patient who wants to move a wound check.",
    patients: "We'll start with a patient who wants to move a wound check, and later a worried message on a busy Friday.",
    records: "We'll start with a patient who wants to move a wound check, and what Sam should never keep in its memory.",
    handover: "We'll start with a patient who wants to move a wound check, and a colleague who reuses your reply.",
    plan: "We'll start with a patient who wants to move a wound check, then who gets the extra specialist slots."
  },
  img: { setup: "simulator/img/sam-desk.webp" },
  days: {
    mon: { title: "A moved appointment", short: "Protect patient details", icon: "lock",
      intro: "A patient wants to move a wound check. Sam can help draft a reply. What does Sam really need to know?",
      end: "You'll be able to get help from AI without sharing private patient details.", build: () => monday(v) },
    tue: { build: () => tuesday(v), title: "The patient replies", short: "Give AI clear instructions", icon: "chat",
      intro: "Hannah replies: the new time works, but can you guarantee the nurse she knows? Guide Sam to a clear answer without promising what you can't confirm.",
      end: "You'll be able to give Sam instructions that get a useful answer the first time.", next: "The patient replies. Can you guide Sam to a clear answer without promising too much?",
      rounds: ["Spot the vague request", "Add the goal, context and limits", "See what the patient does next", "Brief Sam on your own"] },
    wed: { build: () => wednesday(v), title: "The quick questions", short: "Check AI's answers", icon: "doc",
      intro: "Patients ask about tests and parking. Sam answers fast and sounds sure. Some of it is simply wrong.",
      end: "You'll be able to check AI's answers before a patient relies on them.", next: "Sam answers patients' questions. Which answers would you check?",
      rounds: ["Find what sounds too sure", "Check it against a source", "See what the patient experienced", "Check an answer on your own"] },
    thu: { build: () => thursday(v), title: "The extra slots", short: "Spot unfair suggestions", icon: "cal",
      intro: "Sam suggests which patients get three extra specialist slots. The list looks efficient. Is it fair?",
      end: "You'll be able to spot unfair assumptions in AI suggestions and challenge them.", next: "Sam picks who gets the extra slots. Is the list fair?",
      rounds: ["Look at who gets what", "Ask Sam why", "See who notices", "Make a fair call on your own"] },
    fri: { build: () => friday(v), title: "The busy Friday", short: "Know when to take over", icon: "flag",
      intro: "A full clinic, a worried message and a decision only you can make. Everything from this week comes together.",
      end: "You'll be able to decide when to use AI, question it or take over.", next: "A full clinic and a worried patient. When do you let Sam help, and when do you take over?",
      rounds: ["Sort what Sam can do", "Take over at the right moment", "Answer for your week", "The final challenge"] }
  }
};
