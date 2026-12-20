// My Toolkit: Quick Guides, My Prompts and Favourites, with search, Make it mine and personal prompts.
// Lesson templates live in content/ww/kit.js. The learner's unlocks, stars and own prompts live in the store
// under s.tk, separately, so templates can change without touching anyone's own work. Stored in this browser only.
import { CONFIG } from "./config.js";
import * as S from "./store.js";
import { $, $$, esc, samIcon, openDialog, closeDialog } from "./ui.js";
import { WW } from "./content/ww/week.js";
import { packFor } from "./content/ww/professions.js";
import { kitItem, dayKitIds, KIT_DAYS } from "./content/ww/kit.js";

let X; // { show, track, go }
export const initTK = ctx => { X = ctx };
const SAM = CONFIG.assistantName;
const LIST_N = 5;

/* ---------- storage ---------- */
const TK = () => { const s = S.get(); if (!s.tk) s.tk = { unlocked: {}, favs: {}, own: [] }; const t = s.tk; t.unlocked ||= {}; t.favs ||= {}; t.own ||= []; return t };
function persist(fn) {   // returns false when the browser refused to save, so the caller can keep the user's work on screen
  const snap = JSON.stringify(TK());
  S.update(s => { TK(); fn(s.tk) });
  try { const raw = localStorage.getItem("icSim"); if (raw && JSON.stringify(JSON.parse(raw).tk) === JSON.stringify(TK())) return true } catch (e) {}
  S.get().tk = JSON.parse(snap); return false;
}
// Each completed day adds its guide and three prompts for the learner's role. Ids are stable, so this is safe to repeat.
export function syncKit() {
  const s = S.get(), ww = s.ww; if (!ww) return 0;
  const pack = packFor(ww.profile); let added = 0;
  const todo = KIT_DAYS.filter(d => ww.days?.[d]?.done).flatMap(d => dayKitIds(pack, d).map(id => [id, ww.days[d].done])).filter(([id]) => !TK().unlocked[id]);
  if (todo.length) persist(t => todo.forEach(([id, at]) => { t.unlocked[id] = at; added++ }));
  return added;
}
export const dayGuideId = day => dayKitIds(packFor(S.get().ww?.profile), day)[0];

/* ---------- items ---------- */
const dayName = d => WW.days.find(x => x.id === d)?.day || "";
const own = () => TK().own;
const getItem = id => id?.startsWith("own_") ? (own().find(p => p.id === id) || null) : (TK().unlocked[id] ? kitItem(id) : null);
const isOwn = it => !!it && it.id.startsWith("own_");
const guides = () => Object.keys(TK().unlocked).map(kitItem).filter(x => x && x.kind === "guide").sort(byDay);
const lessonPrompts = () => Object.keys(TK().unlocked).map(kitItem).filter(x => x && x.kind === "prompt").sort(byDay);
const prompts = () => [...lessonPrompts(), ...[...own()].sort((a, b) => (b.at || "").localeCompare(a.at || ""))];
const byDay = (a, b) => KIT_DAYS.indexOf(a.day) - KIT_DAYS.indexOf(b.day) || a.id.localeCompare(b.id);
const isFav = id => !!TK().favs[id];
const favs = () => [...guides(), ...prompts()].filter(x => isFav(x.id));
const origin = it => isOwn(it) ? (it.src && kitItem(it.src) ? `My copy · from ${dayName(kitItem(it.src).day)}` : "My own prompt") : `${dayName(it.day)} · ${it.topic}`;
const guideOf = it => { const g = it.guide && kitItem(it.guide); return g && TK().unlocked[g.id] ? g : null };

/* ---------- search: ordinary questions, common synonyms ---------- */
const STOP = new Set("a an the and or but to of in on at for with from by about into onto is are be can could should would will i me my we our you your it its this that these those do does how what when where which who why help make get use using ai put give tell want need please there here have has just some any".split(" "));
const GROUPS = {
  privacy: "privacy private personal information info data detail details name names gdpr confidential sensitive identify identifiers anonymise anonymize redact secret",
  booking: "booking book bookings reservation reservations reserve appointment appointments stay",
  change: "change changes changing move moving reschedule amend modify postpone switch",
  person: "guest guests customer customers client clients visitor visitors",
  complaint: "complaint complaints complain complained unhappy angry upset annoyed",
  refund: "refund refunds reimburse money",
  price: "price prices rate rates cost costs quote quoted fee fees tariff charge charged discount",
  cancel: "cancel cancellation cancelling canceling",
  check: "check checking verify verification fact facts true correct wrong mistake mistakes accurate proofread",
  fair: "fair unfair bias biased discrimination discriminate assumption assumptions stereotype prejudice equal",
  handover: "handover shift colleague colleagues team",
  escalate: "escalate escalation manager boss urgent",
  instruct: "instruction instructions prompt prompts brief clear clearly",
  arrival: "arrival arrive arriving directions parking visit"
};
const CANON = {}; Object.entries(GROUPS).forEach(([g, ws]) => ws.split(" ").forEach(w => CANON[w] = g));
const stem = w => w.length > 4 && w.endsWith("ies") ? w.slice(0, -3) + "y" : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
const terms = txt => [...new Set(String(txt).toLowerCase().replace(/[’']/g, "").split(/[^a-z0-9€à-ÿ]+/).filter(w => w && !STOP.has(w)).map(w => CANON[w] || CANON[stem(w)] || stem(w)))];
// In another language the search also matches the translated text, so people can search in their own words.
const tr = s => window.IC_I18N && window.IC_I18N.lang !== "en" ? s + " " + window.IC_I18N.t(s) : s;
const fields = it => [it.title, it.use, it.rule, it.text, ...(it.checks || []), it.keywords, it.topic].filter(Boolean).map(tr).join(" ");
function search(q, pool) {
  const qt = terms(q); if (!qt.length) return pool;
  const idx = pool.map(it => ({ it, all: new Set(terms(fields(it))), title: new Set(terms(tr(it.title))) }));
  const df = t => idx.filter(x => x.all.has(t)).length, N = idx.length;
  const scored = idx.map(x => ({ it: x.it, s: qt.reduce((a, t) => a + (x.all.has(t) ? Math.log(1 + N / df(t)) * (x.title.has(t) ? 1.6 : 1) : 0), 0) })).filter(x => x.s > 0);
  const top = Math.max(0, ...scored.map(x => x.s));
  return scored.filter(x => x.s >= top * .5).sort((a, b) => b.s - a.s).map(x => x.it);
}

/* ---------- view state (memory only, restored by Back) ---------- */
const V = { tab: "guides", q: "", sel: null, mode: "view", all: false, detail: false, scroll: 0, dirty: false, prev: null, form: null };
const narrow = () => matchMedia("(max-width: 899px)").matches;
const live = msg => { const l = $("#tklive"); if (l) { l.textContent = ""; setTimeout(() => l.textContent = msg, 30) } };
const setHash = () => { const h = V.sel ? `#/toolkit/${V.tab === "favs" ? "favs" : V.tab}/${encodeURIComponent(V.sel)}` : `#/toolkit/${V.tab}`; if (location.hash !== h) history.replaceState(null, "", h) };

/* ---------- icons (ink line, yellow accents) ---------- */
const SV = (b, w = 40) => `<svg class="tkico" width="${w}" height="${w}" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="#15161A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const ICO = {
  shield: SV(`<path d="M20 5l12 4v9c0 8-5 13-12 17C13 31 8 26 8 18V9z" fill="#FFDA4B"/>`),
  bubble: SV(`<path d="M8 9h24a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H18l-7 6v-6H8a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z" fill="#E4F1FA"/><circle cx="15" cy="18" r="1.4" fill="#15161A"/><circle cx="25" cy="18" r="1.4" fill="#15161A"/>`),
  glass: SV(`<circle cx="17" cy="17" r="9" fill="#E4F1FA"/><path d="M24 24l9 9" stroke-width="3.4"/>`),
  scales: SV(`<path d="M20 7v26M12 33h16M9 11h22"/><path d="M9 11l-5 10h10zM31 11l-5 10h10z" fill="#FFDA4B"/>`),
  flagy: SV(`<path d="M10 35V6"/><path d="M10 7h20l-4 6 4 6H10z" fill="#FFDA4B"/>`),
  cal: SV(`<rect x="6" y="9" width="28" height="25" rx="3" fill="#E4F1FA"/><path d="M6 16h28M13 5v7M27 5v7"/><rect x="24" y="24" width="5" height="4" fill="#FFDA4B"/>`),
  doc: SV(`<path d="M10 5h15l6 6v24H10z" fill="#fff"/><path d="M14 16h12M14 21h12M14 26h7"/><circle cx="29" cy="30" r="6" fill="#FFDA4B"/><path d="M26.5 30h5"/>`),
  docx: SV(`<path d="M9 5h15l6 6v24H9z" fill="#fff"/><path d="M13 15h12M13 20h12M13 25h6"/><circle cx="28" cy="29" r="6" fill="#FFDA4B"/><path d="M26 27l4 4M30 27l-4 4"/>`),
  chat: SV(`<path d="M7 11h22a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H17l-6 5v-5H7a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3z" fill="#E4F1FA"/><circle cx="12" cy="19" r="1.3" fill="#15161A"/><circle cx="18" cy="19" r="1.3" fill="#15161A"/><circle cx="24" cy="19" r="1.3" fill="#15161A"/>`),
  clip: SV(`<rect x="9" y="8" width="22" height="27" rx="2" fill="#fff"/><rect x="15" y="5" width="10" height="6" rx="1.5" fill="#FFDA4B"/><path d="M13 19l2 2 3-4M21 19h6M13 28l2 2 3-4M21 28h6"/>`),
  mail: SV(`<rect x="5" y="11" width="30" height="20" rx="2" fill="#E4F1FA"/><path d="M5 12l15 11 15-11"/>`),
  euro: SV(`<circle cx="20" cy="20" r="14" fill="#FFDA4B"/><path d="M25 14a7 7 0 1 0 0 12M11 18h10M11 22h10"/>`),
  flag: SV(`<path d="M10 35V6"/><path d="M10 7h20l-4 6 4 6H10z" fill="#E4F1FA"/>`),
  alert: SV(`<path d="M20 6l15 26H5z" fill="#FFDA4B"/><path d="M20 16v8M20 28v.5"/>`),
  check: SV(`<circle cx="20" cy="20" r="14" fill="#E4F1FA"/><path d="M13 20l5 5 9-10"/>`),
  pen: SV(`<path d="M8 32l3-9 16-16 6 6-16 16z" fill="#FFDA4B"/><path d="M24 10l6 6"/>`)
};
const icon = it => ICO[it.icon] || (isOwn(it) ? ICO.pen : ICO.doc);
const I = {
  search: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/></svg>`,
  chev: `<svg width="10" height="16" viewBox="0 0 10 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l6 6-6 6"/></svg>`,
  star: on => `<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="${on ? "#FFDA4B" : "none"}" stroke="#15161A" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>`,
  bm: `<svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true" fill="none" stroke="#15161A" stroke-width="2" stroke-linejoin="round"><path d="M4 2h14v22l-7-5-7 5z"/></svg>`,
  dl: `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#15161A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 19h16"/></svg>`,
  copy: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>`,
  wand: `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20L15 9M13 7l4 4"/><path d="M18 2v3M21 5h-3M20 9l1 1M11 3l1 1"/></svg>`,
  pencil: `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>`,
  back: `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>`,
  rewind: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5v5h5"/><path d="M5 10a8 8 0 1 1 2 6"/></svg>`,
  x: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>`,
  tick: `<span class="tktick" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#15161A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7"/></svg></span>`
};
const badgeFor = day => { const d = WW.days.find(x => x.id === day); return d ? d.badge : null };
let ART = () => "";
export const setArt = fn => { ART = fn };

/* ---------- page ---------- */
export function drawToolkit(rest = []) {
  syncKit();
  const [tab, id] = rest;
  if (["guides", "prompts", "favs"].includes(tab)) { V.tab = tab; if (id) { const it = getItem(decodeURIComponent(id)); if (it) { V.sel = it.id; V.detail = true; V.mode = "view" } } }
  if (V.sel && !getItem(V.sel)) V.sel = null;
  render(true);
}
function pool() { return V.tab === "favs" ? favs() : V.q ? [...guides(), ...prompts()] : V.tab === "guides" ? guides() : prompts() }
function listItems() { return V.q ? search(V.q, pool()) : pool() }
function ensureSel() {
  const items = listItems();
  if (V.mode !== "view") return;
  if (!V.sel || !getItem(V.sel) || (!V.q && !items.some(x => x.id === V.sel) && V.tab !== "favs")) V.sel = items[0]?.id || null;
  if (V.tab === "favs" && V.sel && !isFav(V.sel)) V.sel = items[0]?.id || null;
}
function render(first = false) {
  ensureSel();
  const showList = !narrow() || !V.detail, showDetail = !narrow() || V.detail;
  X.show(`<section class="tkpage"><div class="tkwrap ${narrow() ? (V.detail ? "m-detail" : "m-list") : ""}">
    ${showList ? `<aside class="tklist" aria-label="My Toolkit collection">${listHTML()}</aside>` : ""}
    ${showDetail ? `<article class="tkdetail" id="tkd" aria-live="off">${detailHTML()}</article>` : ""}
  </div><p class="sr" id="tklive" aria-live="polite"></p></section>`, "toolkit", first && !V.detail);
  wire();
  setHash();
  if (narrow() && !V.detail && V.scroll) window.scrollTo(0, V.scroll);
}
function listHTML() {
  const items = listItems(), n = items.length;
  const tabs = [["guides", "Quick Guides"], ["prompts", "My Prompts"], ["favs", "Favourites"]];
  const label = V.q ? `${n} ${n === 1 ? "match" : "matches"}` : V.tab === "guides" ? `${n} ${n === 1 ? "guide" : "guides"}` : V.tab === "prompts" ? `${n} ${n === 1 ? "prompt" : "prompts"}` : `${n} ${n === 1 ? "favourite" : "favourites"}`;
  return `<h1 class="tkh1">My Toolkit</h1><p class="tksub">Your guides and prompts, ready for work.</p>
    <form class="tksearch" role="search" id="tksf"><label class="sr" for="tkq">Search my toolkit</label>${I.search}<input id="tkq" type="search" autocomplete="off" placeholder="Search my toolkit" value="${esc(V.q)}">${V.q ? `<button type="button" class="tkclr" id="tkclr" aria-label="Clear search">${I.x}</button>` : ""}</form>
    <div class="tktabs" role="tablist" aria-label="Toolkit sections">${tabs.map(([k, l]) => `<button role="tab" id="tab-${k}" data-tab="${k}" aria-selected="${V.tab === k}" tabindex="${V.tab === k ? 0 : -1}">${k === "favs" ? `<span class="tkfavtab">${l}</span>` : l}</button>`).join("")}</div>
    <div class="tkcount" id="tkcount"><b>${label}</b><button class="btn ghost sm tknew" id="tknew">+ New prompt</button></div>
    <div id="tkitems" role="tabpanel" aria-labelledby="tab-${V.tab}">${itemsHTML(items)}</div>
    <p class="tkfoot small">Saved in this browser on this device. <a class="link" href="#/manual">My AI Operating Manual and agreements</a></p>`;
}
function rowHTML(it, typeLabel) {
  return `<li><button class="tkrow" data-sel="${esc(it.id)}" ${V.sel === it.id ? 'aria-current="true"' : ""}>${icon(it)}<span class="tkrt"><b>${esc(it.title)}</b>${typeLabel || isOwn(it) ? `<small>${typeLabel ? `${typeLabel} · ` : ""}${esc(origin(it))}</small>` : ""}</span>${isFav(it.id) && V.tab !== "favs" ? `<span class="tkstar" aria-label="Favourite">${I.star(true).replace('width="28" height="28"', 'width="16" height="16"')}</span>` : ""}${I.chev}</button></li>`;
}
function itemsHTML(items) {
  if (!items.length) return emptyHTML();
  const typed = V.tab === "favs" || !!V.q;
  if (V.q) {
    const g = items.filter(x => x.kind === "guide"), p = items.filter(x => x.kind !== "guide");
    return [["Guides", g, "Guide"], ["Prompts", p, "Prompt"]].filter(([, a]) => a.length).map(([h, a, t]) => `<p class="tkgrp">${h} (${a.length})</p><ul class="tkul">${a.map(x => rowHTML(x, t)).join("")}</ul>`).join("");
  }
  let shown = items;
  if (!V.all && items.length > LIST_N) { const si = items.findIndex(x => x.id === V.sel); shown = items.slice(0, Math.max(LIST_N, si + 1)) }
  const more = shown.length < items.length ? `<button class="link tkall" id="tkall">View all ${items.length} ${V.tab === "guides" ? "guides" : V.tab === "prompts" ? "prompts" : "favourites"}</button>` : "";
  return `<ul class="tkul">${shown.map(x => rowHTML(x, typed ? (x.kind === "guide" ? "Guide" : "Prompt") : "")).join("")}</ul>${more}`;
}
function emptyHTML() {
  if (V.q) return `<div class="tkempty"><p><b>Nothing found for “${esc(V.q)}”.</b></p><p class="small">Try simpler words, like booking, complaint, refund or privacy.</p><div class="lchoices"><button class="btn ghost sm" id="tkclr2">Clear search</button></div></div>`;
  const started = !!S.get().ww?.profile, start = started ? `<a class="btn sm" href="#/week/mon">Go to Monday</a>` : `<a class="btn sm" href="#/setup">Start my week</a>`;
  if (V.tab === "guides") return `<div class="tkempty"><p><b>Your first guide arrives when you finish Monday.</b></p><p class="small">Every workday you complete adds one quick guide and three prompts for your role.</p><div class="lchoices">${start}</div></div>`;
  if (V.tab === "prompts") return `<div class="tkempty"><p><b>No prompts yet.</b></p><p class="small">Finish Monday for three ready to use prompts, or write your own now.</p><div class="lchoices">${start}<button class="btn ghost sm" id="tknew2">+ New prompt</button></div></div>`;
  return `<div class="tkempty"><p><b>No favourites yet.</b></p><p class="small">Tap the star on any guide or prompt to keep it here. Removing a star never deletes anything.</p></div>`;
}

/* ---------- detail panes ---------- */
const backBtn = () => narrow() ? `<button class="link tkback" id="tkback">${I.back} Back to My Toolkit</button>` : "";
const starBtn = it => `<button class="ibtn tkfav" id="tkfav" aria-pressed="${isFav(it.id)}" aria-label="${isFav(it.id) ? "Remove from favourites" : "Add to favourites"}">${I.star(isFav(it.id))}</button>`;
const checksHTML = c => c?.length ? `<ul class="tkchecks">${c.map(x => `<li>${I.tick}<span>${esc(x)}</span></li>`).join("")}</ul>` : "";
const promptBox = (head, text, edit) => `<div class="tkprompt">${samIcon(54)}<div class="tkpb"><div class="tkph"><h3>${esc(head)}</h3>${edit ? `<button class="link tkedit" id="tkedit">${I.pencil} Edit</button>` : ""}</div><p class="tkptext" id="tkptext">${esc(text).replace(/\n/g, "<br>")}</p></div></div>`;
function detailHTML() {
  if (V.mode === "mine") return mineHTML();
  if (V.mode === "edit" || V.mode === "new") return formHTML();
  const it = getItem(V.sel);
  if (!it) return `${backBtn()}<div class="tkwelcome">${samIcon(70)}<h2>Your toolkit fills up as you work</h2><p>Each workday you finish adds one quick guide and three prompts you can use tomorrow. You can also write your own prompts any time.</p></div>`;
  return it.kind === "guide" ? guideHTML(it) : promptHTML(it);
}
function guideHTML(g) {
  const p = kitItem(g.prompt), rel = g.related.map(kitItem).filter(Boolean), b = badgeFor(g.day);
  return `${backBtn()}<div class="tkmeta">${I.bm}<span><b>${esc(dayName(g.day))}</b> · ${esc(g.topic)}</span><span class="tkacts">${starBtn(g)}<button class="ibtn" id="tkprint" aria-label="Print or save as PDF">${I.dl}</button></span></div>
    <div class="tkhead"><div><h2>${esc(g.title)}</h2><p class="tkrule">${esc(g.rule)}</p></div>${b ? `<div class="tkart">${ART(b)}</div>` : ""}</div>
    <h3 class="tkh3">Before you ask AI</h3>${checksHTML(g.checks)}
    ${p ? `<div class="tkprompt try">${samIcon(54)}<div class="tkpb"><h3>Try this prompt</h3><p class="tkptext">${esc(p.text).replace(/\n/g, "<br>")}</p><button class="btn tkcopy" data-copy="${esc(p.id)}">${I.copy}<span>Copy prompt</span></button><div class="tkfall" hidden></div></div></div>` : ""}
    <div class="tklinks">${p ? `<button class="link" data-open="${esc(p.id)}">Open “${esc(p.title)}”</button>` : ""}${rel.map(r => `<button class="link" data-open="${esc(r.id)}">${esc(r.title)}</button>`).join("")}</div>
    <p class="tkrev"><a class="link" href="${g.scenario}">${I.rewind} ${esc(g.scenText)}</a></p>`;
}
function promptHTML(p) {
  const g = guideOf(p) || (p.src && guideOf(kitItem(p.src) || {}));
  return `${backBtn()}<div class="tkmeta">${I.bm}<span>${esc(origin(p))}</span><span class="tkacts">${starBtn(p)}</span></div>
    <div class="tkhead"><div><h2>${esc(p.title)}</h2>${p.use ? `<p class="tkrule">${esc(p.use)}</p>` : ""}</div></div>
    ${promptBox("Your prompt", p.text, true)}<div class="tkfall" hidden></div>
    ${p.checks?.length ? `<h3 class="tkh3">Before you send</h3>${checksHTML(p.checks)}` : ""}
    <div class="tkbtns"><button class="btn tkcopy" data-copy="${esc(p.id)}">${I.copy}<span>Copy prompt</span></button><button class="btn ghost" id="tkmine">${I.wand}<span>Make it mine</span></button></div>
    ${isOwn(p) ? `<div class="tkown"><button class="link" id="tkren">Rename or edit</button><button class="link" id="tkdup">Duplicate</button><button class="link danger" id="tkdel">Delete</button></div>` : ""}
    ${g ? `<p class="tkrev"><button class="link" data-open="${esc(g.id)}">Open the guide: ${esc(g.title)}</button></p>` : ""}`;
}

/* ---------- Make it mine (local, no AI service, drafts never sent anywhere) ---------- */
const lc = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const uc = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const dot = s => /[.!?]$/.test(s) ? s : s + ".";
function compose(a, safety) {
  const out = [];
  if (a.achieve) out.push(dot(uc(a.achieve.trim()) + (a.who ? ` for ${lc(a.who.trim())}` : "")));
  else if (a.who) out.push(dot(`This is for ${lc(a.who.trim())}`));
  if (a.include) out.push(dot(`Include ${lc(a.include.trim())}`));
  if (a.avoid) out.push(dot(`Avoid ${lc(a.avoid.trim())}`));
  if (safety) out.push(safety);
  return out.join(" ");
}
function openMine(it) {
  const tpl = isOwn(it) ? (it.src ? kitItem(it.src) : null) : it, m = (tpl && tpl.mine) || {};
  const a = { achieve: uc(m.achieve || ""), who: uc(m.who || ""), include: uc(m.include || ""), avoid: uc(m.avoid || "") };
  const safety = (tpl && tpl.safety) || "Leave names and personal details out.";
  V.prev = it.id; V.mode = "mine"; V.dirty = false;
  V.form = { from: it, a, safety, text: compose(a, safety), manual: false, title: `${it.title.replace(/ \(my version\)$/, "")} (my version)`, init: null };
  V.form.init = JSON.stringify([V.form.a, V.form.text, V.form.title]);
  V.detail = true; render();
}
function mineHTML() {
  const f = V.form, q = [["achieve", "What do you want to achieve?"], ["who", "Who is it for?"], ["include", `What should ${SAM} include?`], ["avoid", `What should ${SAM} avoid?`]];
  return `${backBtn()}<div class="tkminehead">${samIcon(64)}<div><h2>Make it mine</h2><p>Use examples only. Leave out personal details.</p></div><button class="ibtn tkx" id="tkcancel" aria-label="Close without saving">${I.x}</button></div>
    <form id="tkmf" class="tkform">${q.map(([k, l]) => `<label for="m-${k}">${esc(l)}</label><input id="m-${k}" data-a="${k}" maxlength="200" value="${esc(f.a[k])}">`).join("")}
      <div class="tkprompt"><div class="tkpb"><div class="tkph"><h3><label for="m-text">Your prompt</label></h3><span class="small">You can edit it directly</span></div>
        <textarea id="m-text" rows="4">${esc(f.text)}</textarea><div id="tkregen" class="tkregen" hidden role="alert"><span>You changed the prompt yourself. Update it from your answers?</span><button type="button" class="btn sm" id="tkre-yes">Update it</button><button type="button" class="btn ghost sm" id="tkre-no">Keep my edits</button></div></div></div>
      <label for="m-title">Name your prompt</label><input id="m-title" maxlength="80" value="${esc(f.title)}">
      <p class="tkerr" id="tkerr" role="alert" hidden></p>
      <div class="tkbtns"><button class="btn" type="submit">${I.copy}<span>Save as new prompt</span></button><button class="link" type="button" id="tkcancel2">Cancel</button></div>
    </form>`;
}
function wireMine() {
  const f = V.form, ta = $("#m-text"), dirty = () => { V.dirty = JSON.stringify([f.a, f.text, f.title]) !== f.init };
  let pending = false;
  $$("[data-a]").forEach(inp => inp.addEventListener("input", () => {
    f.a[inp.dataset.a] = inp.value; dirty();
    if (f.manual) { if (!pending) { pending = true; $("#tkregen").hidden = false } return }
    f.text = compose(f.a, f.safety); ta.value = f.text;
  }));
  ta.addEventListener("input", () => { f.text = ta.value; f.manual = true; dirty() });
  $("#tkre-yes").addEventListener("click", () => { f.manual = false; pending = false; f.text = compose(f.a, f.safety); ta.value = f.text; $("#tkregen").hidden = true; dirty(); live("Prompt updated from your answers") });
  $("#tkre-no").addEventListener("click", () => { pending = false; $("#tkregen").hidden = true; ta.focus() });
  $("#m-title").addEventListener("input", e => { f.title = e.target.value; dirty() });
  $("#tkmf").addEventListener("submit", e => {
    e.preventDefault();
    const text = ta.value.trim(), title = $("#m-title").value.trim() || f.title;
    if (text.length < 10) { showErr("Write a few words of the prompt first."); return ta.focus() }
    const src = isOwn(f.from) ? f.from.src : f.from.id, tpl = src ? kitItem(src) : null;
    saveNew({ title, text, use: f.from.use || "", checks: [...(f.from.checks || [])], src: src || null, guide: tpl?.guide || f.from.guide || null }, "Saved to My Prompts");
  });
}

/* ---------- create and edit ---------- */
function openForm(mode, it) {
  V.prev = V.sel; V.mode = mode; V.dirty = false;
  const base = it || { title: "", text: "", use: "", checks: [] };
  V.form = { from: it || null, title: mode === "edit" && it && !isOwn(it) ? `${it.title} (my version)` : base.title, text: base.text, use: base.use || "", checks: (base.checks || []).join("\n") };
  V.form.init = JSON.stringify([V.form.title, V.form.text, V.form.use, V.form.checks]);
  V.detail = true; render();
}
function formHTML() {
  const f = V.form, own = f.from && isOwn(f.from), lesson = f.from && !own;
  const head = V.mode === "new" ? "New prompt" : own ? "Edit your prompt" : "Edit a copy";
  const note = lesson ? `<p class="small">The lesson prompt stays as it is. Saving makes your own copy.</p>` : `<p class="small">Use examples only. Leave out personal details.</p>`;
  return `${backBtn()}<div class="tkminehead">${samIcon(56)}<div><h2>${head}</h2>${note}</div><button class="ibtn tkx" id="tkcancel" aria-label="Close without saving">${I.x}</button></div>
    <form id="tkef" class="tkform">
      <label for="e-title">Title</label><input id="e-title" maxlength="80" required value="${esc(f.title)}" placeholder="For example: Reply to a late arrival">
      <label for="e-text">Prompt</label><textarea id="e-text" rows="6" required placeholder="What should ${esc(SAM)} do? Leave names and details blank.">${esc(f.text)}</textarea>
      <label for="e-use">When to use it <span class="opt">(optional)</span></label><input id="e-use" maxlength="140" value="${esc(f.use)}" placeholder="For example: Use when a guest arrives after midnight.">
      <label for="e-checks">Checks before you use it <span class="opt">(optional, one per line)</span></label><textarea id="e-checks" rows="3" placeholder="For example: Check the night code is still valid.">${esc(f.checks)}</textarea>
      <p class="tkerr" id="tkerr" role="alert" hidden></p>
      <div class="tkbtns"><button class="btn" type="submit">${own ? "Save changes" : V.mode === "new" ? "Save prompt" : "Save as my copy"}</button><button class="link" type="button" id="tkcancel2">Cancel</button></div>
    </form>`;
}
function wireForm() {
  const f = V.form, vals = () => [$("#e-title").value, $("#e-text").value, $("#e-use").value, $("#e-checks").value];
  $$("#tkef input, #tkef textarea").forEach(el => el.addEventListener("input", () => { [f.title, f.text, f.use, f.checks] = vals(); V.dirty = JSON.stringify(vals()) !== f.init }));
  $("#tkef").addEventListener("submit", e => {
    e.preventDefault();
    const [title, text, use, checks] = vals().map(x => x.trim()), list = checks.split("\n").map(x => x.trim()).filter(Boolean);
    if (!title) { showErr("Give your prompt a title."); return $("#e-title").focus() }
    if (text.length < 10) { showErr("Write the prompt itself, at least a short sentence."); return $("#e-text").focus() }
    if (f.from && isOwn(f.from)) {
      const id = f.from.id;
      if (!persist(t => { const p = t.own.find(x => x.id === id); Object.assign(p, { title, text, use, checks: list, updated: new Date().toISOString() }) })) return showErr("This browser didn't save it. Your text is still here; copy it somewhere safe and try again.");
      V.dirty = false; V.mode = "view"; V.sel = id; X.track("tk_edit"); render(); live("Changes saved"); flash("Changes saved");
    } else saveNew({ title, text, use, checks: list, src: f.from ? f.from.id : null, guide: f.from?.guide || null }, f.from ? "Saved as your copy in My Prompts" : "Saved to My Prompts");
  });
}
function saveNew(p, msg) {
  const id = "own_" + S.uid() + Date.now().toString(36).slice(-3);
  if (!persist(t => t.own.push({ id, ...p, at: new Date().toISOString() }))) return showErr("This browser didn't save it. Your text is still here; copy it somewhere safe and try again.");
  V.dirty = false; V.mode = "view"; V.sel = id; V.q = ""; if (V.tab !== "prompts") V.tab = "prompts";
  X.track(p.src ? "tk_save_copy" : "tk_new");
  render(); live(msg); flash(msg);
}
const showErr = m => { const e = $("#tkerr"); if (e) { e.textContent = m; e.hidden = false } };
function flash(m) { const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2400) }

/* ---------- copy, with a manual fallback ---------- */
async function copyText(btn, text) {
  const done = () => { const s = btn.querySelector("span"); const old = s.textContent; s.textContent = "Copied"; btn.classList.add("ok"); live("Copied"); setTimeout(() => { s.textContent = old; btn.classList.remove("ok") }, 1800) };
  try { if (!navigator.clipboard?.writeText) throw new Error("no clipboard"); await navigator.clipboard.writeText(text); done(); X.track("tk_copy") }
  catch (e) {
    const fb = btn.closest(".tkpb")?.querySelector(".tkfall") || $("#tkd .tkfall");
    if (!fb) return;
    fb.hidden = false; fb.innerHTML = `<p class="small"><b>Copy didn't work here.</b> The text is selected below: press Ctrl+C (or Cmd+C), or press and hold to copy.</p><label class="sr" for="tkfb">Prompt text</label><textarea id="tkfb" readonly rows="4">${esc(text)}</textarea>`;
    const ta = $("#tkfb"); ta.focus(); ta.select(); live("Copy didn't work. The text is selected so you can copy it yourself.");
  }
}

/* ---------- leaving with unsaved work ---------- */
function confirmLeave(then) {
  if (!V.dirty) return then();
  openDialog(`<h2>Leave without saving?</h2><p>Your changes to this prompt aren't saved yet.</p><div class="actions"><button class="btn" id="lv-keep">Keep editing</button><button class="btn ghost" id="lv-go">Discard changes</button></div>`, d => {
    d.querySelector("#lv-keep").addEventListener("click", () => closeDialog());
    d.querySelector("#lv-go").addEventListener("click", () => { closeDialog(); V.dirty = false; V.mode = "view"; then() });
  });
}
// Called by the router before it leaves the toolkit. Returns true when it should stay.
export function tkGuard(target) {
  if (!V.dirty) return false;
  history.replaceState(null, "", "#/toolkit/" + V.tab);
  confirmLeave(() => { location.hash = target });
  return true;
}
window.addEventListener("beforeunload", e => { if (V.dirty) { e.preventDefault(); e.returnValue = "" } });
const cancelEdit = () => confirmLeave(() => { V.mode = "view"; V.dirty = false; V.sel = V.prev && getItem(V.prev) ? V.prev : V.sel; render() });

/* ---------- events ---------- */
function select(id) {
  confirmLeave(() => {
    const it = getItem(id); if (!it) return;
    if (!V.q && V.tab !== "favs") V.tab = it.kind === "guide" ? "guides" : "prompts";
    V.sel = id; V.mode = "view";
    if (narrow()) { V.scroll = window.scrollY; V.detail = true }
    render();
    if (!narrow()) $(`[data-sel="${CSS.escape(id)}"]`)?.focus({ preventScroll: true }); else $("#tkd h2")?.focus();
  });
}
function wireList() {
  $$("[data-sel]").forEach(b => b.addEventListener("click", () => select(b.dataset.sel)));
  $("#tkall")?.addEventListener("click", () => { V.all = true; refreshList(); live("Showing all") });
  $("#tknew2")?.addEventListener("click", () => confirmLeave(() => openForm("new")));
  $("#tkclr2")?.addEventListener("click", clearSearch);
}
function refreshList() {
  const box = $("#tkitems"); if (!box) return;
  const items = listItems(); box.innerHTML = itemsHTML(items);
  const n = items.length;
  $("#tkcount b").textContent = V.q ? `${n} ${n === 1 ? "match" : "matches"}` : V.tab === "guides" ? `${n} ${n === 1 ? "guide" : "guides"}` : V.tab === "prompts" ? `${n} ${n === 1 ? "prompt" : "prompts"}` : `${n} ${n === 1 ? "favourite" : "favourites"}`;
  wireList();
}
function clearSearch() { V.q = ""; render(); $("#tkq")?.focus(); live("Search cleared") }
function wire() {
  const q = $("#tkq");
  if (q) {
    let tm;
    q.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(() => {
      V.q = q.value.trim(); refreshList();
      const n = listItems().length; live(V.q ? `${n} ${n === 1 ? "match" : "matches"}` : "Search cleared");
      if (!V.q) { const c = $("#tkclr"); c && c.remove() } else if (!$("#tkclr")) { q.insertAdjacentHTML("afterend", `<button type="button" class="tkclr" id="tkclr" aria-label="Clear search">${I.x}</button>`); $("#tkclr").addEventListener("click", clearSearch) }
    }, 120) });
    $("#tksf").addEventListener("submit", e => { e.preventDefault(); const first = $("[data-sel]"); if (first) select(first.dataset.sel) });
    $("#tkclr")?.addEventListener("click", clearSearch);
  }
  const tabs = $$("[data-tab]");
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => confirmLeave(() => { V.tab = b.dataset.tab; V.all = false; V.mode = "view"; if (!narrow()) V.sel = null; render(); $(`[data-tab="${V.tab}"]`)?.focus() }));
    b.addEventListener("keydown", e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); tabs[(i + k + tabs.length) % tabs.length].click() } });
  });
  $("#tknew")?.addEventListener("click", () => confirmLeave(() => openForm("new")));
  wireList();
  $("#tkback")?.addEventListener("click", () => confirmLeave(() => { V.detail = false; V.mode = "view"; render(); const r = $(`[data-sel="${CSS.escape(V.sel || "")}"]`); r && r.focus({ preventScroll: true }) }));
  if (V.mode === "mine") { wireMine(); $("#tkcancel").addEventListener("click", cancelEdit); $("#tkcancel2").addEventListener("click", cancelEdit); return }
  if (V.mode === "edit" || V.mode === "new") { wireForm(); $("#tkcancel").addEventListener("click", cancelEdit); $("#tkcancel2").addEventListener("click", cancelEdit); return }
  const it = getItem(V.sel); if (!it) return;
  $("#tkfav")?.addEventListener("click", () => {
    const on = !isFav(it.id); persist(t => { if (on) t.favs[it.id] = new Date().toISOString(); else delete t.favs[it.id] });
    const b = $("#tkfav"); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "Remove from favourites" : "Add to favourites"); b.innerHTML = I.star(on);
    live(on ? "Added to favourites" : "Removed from favourites"); refreshList();
  });
  $$("[data-copy]").forEach(b => b.addEventListener("click", () => { const p = getItem(b.dataset.copy) || kitItem(b.dataset.copy); copyText(b, p.text) }));
  $$("[data-open]").forEach(b => b.addEventListener("click", () => { const t = getItem(b.dataset.open); if (!t) return; V.q = ""; V.tab = t.kind === "guide" ? "guides" : "prompts"; V.sel = t.id; V.all = true; render(); $("#tkd h2")?.focus() }));
  $("#tkprint")?.addEventListener("click", () => { document.body.classList.add("tkprinting"); const off = () => { document.body.classList.remove("tkprinting"); removeEventListener("afterprint", off) }; addEventListener("afterprint", off); window.print(); setTimeout(off, 1500) });
  $("#tkmine")?.addEventListener("click", () => openMine(it));
  $("#tkedit")?.addEventListener("click", () => openForm("edit", it));
  $("#tkren")?.addEventListener("click", () => openForm("edit", it));
  $("#tkdup")?.addEventListener("click", () => saveNew({ title: `${it.title} (copy)`, text: it.text, use: it.use || "", checks: [...(it.checks || [])], src: it.src || null, guide: it.guide || null }, "Duplicated in My Prompts"));
  $("#tkdel")?.addEventListener("click", () => openDialog(`<h2>Delete “${esc(it.title)}”?</h2><p>This removes your prompt from My Toolkit. You can undo it straight after.</p><div class="actions"><button class="btn" id="dl-yes">Delete</button><button class="btn ghost" id="dl-no">Keep it</button></div>`, d => {
    d.querySelector("#dl-no").addEventListener("click", () => closeDialog());
    d.querySelector("#dl-yes").addEventListener("click", () => { closeDialog(); remove(it) });
  }));
}
function remove(it) {
  const at = own().findIndex(x => x.id === it.id), copyOf = JSON.parse(JSON.stringify(it)), fav = isFav(it.id);
  persist(t => { t.own.splice(at, 1); delete t.favs[it.id] });
  V.sel = null; render(); live("Prompt deleted");
  $(".tkundo")?.remove();
  const bar = document.createElement("div"); bar.className = "toast tkundo"; bar.setAttribute("role", "status");
  bar.innerHTML = `<span>Prompt deleted.</span><button class="link" id="tkundo">Undo</button>`; document.body.appendChild(bar);
  const tm = setTimeout(() => bar.remove(), 7000);
  bar.querySelector("#tkundo").addEventListener("click", () => { clearTimeout(tm); bar.remove(); persist(t => { t.own.splice(Math.min(at, t.own.length), 0, copyOf); if (fav) t.favs[copyOf.id] = new Date().toISOString() }); V.sel = copyOf.id; V.tab = "prompts"; render(); live("Prompt restored") });
}
// test helper on local hosts only
if (/^(localhost|127\.)/.test(location.hostname)) window.__tk = { V, TK, search: q => search(q, [...guides(), ...prompts()]).map(x => x.id) };
