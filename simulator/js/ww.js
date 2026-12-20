// The Foundations workweek runtime: survey, week overview, rounds, points, badges, day complete, unlock.
// Content lives in content/ww/. Progress lives in the store under s.ww and is saved after every step.
import { CONFIG, price } from "./config.js";
import * as S from "./store.js";
import { $, $$, esc, samIcon, toast, copy, shuffle } from "./ui.js";
import { WW, ROUND_XP, ROUND_KIND, ROUND_MIN, dayDef } from "./content/ww/week.js";
import { FIELDS, fieldOf, roleOf, actsFor, packFor, roleLabel } from "./content/ww/professions.js";
import { PACKS } from "./content/ww/packs/index.js";
import { syncKit, dayGuideId } from "./toolkit.js";
import { kitItem } from "./content/ww/kit.js";

let X; // { show, track, go, buy }
export const initWW = ctx => { X = ctx };
const SAM = CONFIG.assistantName;
const PROD = /(^|\.)inchargeofai\.com$|github\.io$/.test(location.hostname);

/* ---------- state ---------- */
const W = () => { const s = S.get(); if (!s.ww) s.ww = { profile: null, days: {}, flags: {}, badges: {}, kit: [], notes: [], history: [] }; return s.ww };
const up = fn => S.update(s => { W(); fn(s.ww) });
export const profile = () => W().profile;
const pack = () => PACKS[packFor(profile())] || PACKS.general;
const content = id => pack().days[id];
const built = id => !!content(id)?.build;
const cache = {};
const dayData = id => { const k = pack().id + id; return cache[k] || (cache[k] = content(id).build()) };
const flags = () => W().flags;
export const owned = () => !!(S.get().entitlements || {})[WW.product] || (!CONFIG.payments.open && (!PROD || !!S.get().preview));
const D = id => W().days[id] || { rounds: {} };
const roundState = (id, n) => D(id).rounds[n] || {};
const roundPts = (id, n) => Math.min(ROUND_XP[n - 1], Object.values(roundState(id, n).pts || {}).reduce((a, b) => a + b, 0));
export const dayPts = id => [1, 2, 3, 4].reduce((a, n) => a + roundPts(id, n), 0);
export const totalPts = () => WW.days.reduce((a, d) => a + dayPts(d.id), 0);
export const dayDoneWW = id => !!D(id).done;
export const badgeCount = () => Object.keys(W().badges).length;
const roundDone = (id, n) => !!roundState(id, n).done;
const roundsDone = id => [1, 2, 3, 4].filter(n => roundDone(id, n)).length;
export const currentDay = () => WW.days.find(d => !dayDoneWW(d.id)) || null;
// completed, active, available, upcoming, purchase
export function dayStatus(id) {
  const i = WW.days.findIndex(d => d.id === id), d = WW.days[i], cur = currentDay();
  if (dayDoneWW(id)) return "done";
  if (!d.free && !owned()) return "purchase";
  if (cur && cur.id === id) return "active";
  if (i > 0 && !dayDoneWW(WW.days[i - 1].id)) return "upcoming";
  return "available";
}

/* ---------- icons and badges ---------- */
const ST = 'fill="none" stroke="#15161A" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const DI = {
  bell: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" ${ST}><path d="M6 21a9 9 0 0 1 18 0z" fill="#FFDA4B"/><path d="M4 21h22M15 9V7M13 7h4"/></svg>`,
  lock: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" ${ST}><rect x="7" y="13" width="16" height="12" rx="3" fill="#FFDA4B"/><path d="M10 13V10a5 5 0 0 1 10 0v3"/></svg>`,
  chat: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" ${ST}><path d="M6 7h18a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H13l-6 4v-4H6a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z"/><circle cx="11" cy="14" r="1" fill="#15161A"/><circle cx="15" cy="14" r="1" fill="#15161A"/><circle cx="19" cy="14" r="1" fill="#15161A"/></svg>`,
  doc: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" ${ST}><path d="M8 4h10l5 5v17H8z"/><path d="M18 4v5h5M11 14h9M11 18h9M11 22h6"/></svg>`,
  cal: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" ${ST}><rect x="5" y="7" width="20" height="18" rx="3"/><path d="M5 12h20M10 4v5M20 4v5"/></svg>`,
  flag: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" ${ST}><path d="M8 27V5M8 6h14l-3 5 3 5H8"/></svg>`,
  check: `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" ${ST} stroke-width="2.6"><path d="M7 13.5l4 4 8-9"/></svg>`,
  star: `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" ${ST}><path d="M11 2l2.7 5.6 6.1.8-4.5 4.2 1.1 6L11 15.7 5.6 18.6l1.1-6L2.2 8.4l6.1-.8z" fill="#FFDA4B"/></svg>`,
  bookmark: `<svg width="30" height="34" viewBox="0 0 30 34" aria-hidden="true" ${ST}><path d="M7 4h16v26l-8-6-8 6z"/></svg>`,
  shield: `<svg width="26" height="28" viewBox="0 0 26 28" aria-hidden="true" ${ST}><path d="M13 3l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V6z" fill="#FFDA4B"/></svg>`,
  arrow: `<svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7h15M12 2l5 5-5 5"/></svg>`,
  chev: `<svg width="10" height="16" viewBox="0 0 10 16" aria-hidden="true" fill="none" stroke="#15161A" stroke-width="2" stroke-linecap="round"><path d="M2 2l6 6-6 6"/></svg>`,
  rewind: `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" ${ST}><path d="M6 15a9 9 0 1 0 3-6.7"/><path d="M5 5v5h5" /><path d="M15 10v5l3 2"/></svg>`
};
const BADGE_SVG = { // same family as the privacy shield: yellow, soft blue, ink lines
  clear: `<path d="M20 24h60a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H46l-18 14V70h-8a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10z" fill="#FFDA4B"/><circle cx="38" cy="47" r="4" fill="#15161A"/><circle cx="58" cy="47" r="4" fill="#15161A"/>`,
  fact: `<circle cx="42" cy="44" r="24" fill="#E4F1FA"/><circle cx="42" cy="44" r="24"/><path d="M60 62l20 20" stroke-width="8"/><path d="M30 40a14 14 0 0 1 10-9" />`,
  fair: `<path d="M50 14v66M28 84h44M18 30h64"/><path d="M18 30l-10 24h20z" fill="#FFDA4B"/><path d="M82 30l-10 24h20z" fill="#E4F1FA"/><circle cx="50" cy="14" r="5" fill="#FFDA4B"/>`,
  judge: `<circle cx="50" cy="50" r="34" fill="#E4F1FA"/><circle cx="50" cy="50" r="34"/><path d="M50 22l9 28-9 28-9-28z" fill="#FFDA4B"/><circle cx="50" cy="50" r="4" fill="#15161A"/>`
};
export function badgeArt(b, size = 120, earned = true) {
  if (b.img) return `<img class="bart ${earned ? "" : "dim"}" src="${b.img}" width="${size}" height="${Math.round(size * .79)}" alt="">`;
  return `<svg class="bart ${earned ? "" : "dim"}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#15161A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${BADGE_SVG[b.id]}<path d="M30 92l-8 6M70 92l8 6M10 96h80" stroke-width="1.6" opacity=".5"/></svg>`;
}
const pts = (n, of) => `<span class="pts">${DI.star}<span>${of == null ? `${n} points` : `${n} of ${of} points`}</span></span>`;

/* ---------- 1. the personalisation survey ---------- */
export function drawSetup() {
  const p = profile() || {}, sel = { field: p.general ? "" : p.field || "", role: p.role || "", roleOther: p.roleOther || "", acts: new Set(p.acts || []) };
  X.track("ww_setup_view");
  X.show(`<section class="landing ww"><div class="lwrap">
    <div class="lhero"><h1>Make it feel like <span class="ul">your job.</span></h1>
      <p class="lede">Tell ${esc(SAM)} what you do. You'll practise with situations you recognise.</p>
      <img class="illu" id="setImg" src="simulator/img/receptionist.webp" width="625" height="528" alt="A smiling hotel receptionist at her desk, with ${esc(SAM)}'s yellow speech bubble next to her."></div>
    <div class="lright"><form class="lcard setup" id="setup" novalidate>
      <p class="lmeta">${DI.cal.replace('width="30" height="30"', 'width="22" height="22"')}<span>About 30 seconds</span></p>
      <label class="q" for="fld">1. What field do you work in?</label>
      <input id="fld" list="fields" autocomplete="off" placeholder="Start typing or choose" value="${esc(fieldOf(sel.field)?.label || "")}">
      <datalist id="fields">${FIELDS.map(f => `<option value="${esc(f.label)}">`).join("")}</datalist>
      <div id="q2"></div><div id="q3"></div><div id="prev" aria-live="polite"></div>
      <div class="lchoices"><button class="btn" type="submit" id="go">Show me my week ${DI.arrow}</button></div>
      <p class="lfoot"><button class="link" type="button" id="gen">Use general examples instead</button></p>
      <p class="small center">No employer, customer or company details needed. You can change this any time.</p>
    </form></div></div></section>`, "today");
  const drawQ2 = () => {
    const f = fieldOf(sel.field);
    if (!f) { $("#q2").innerHTML = ""; $("#q3").innerHTML = ""; return preview() }
    const roles = f.roles;
    $("#q2").innerHTML = `<label class="q" for="role">2. What's your role?</label>
      <div class="selw"><select id="role"><option value="">Choose your role</option>${roles.map(r => `<option value="${r.id}" ${r.id === sel.role ? "selected" : ""}>${esc(r.label)}</option>`).join("")}</select></div>
      <div id="rother" ${roleOf(sel.field, sel.role)?.other ? "" : "hidden"}><label class="sr" for="ro">Describe your role</label><input id="ro" maxlength="60" placeholder="Describe your role in a few words" value="${esc(sel.roleOther)}"></div>`;
    $("#role").addEventListener("change", e => { sel.role = e.target.value; sel.acts.clear(); $("#rother").hidden = !roleOf(sel.field, sel.role)?.other; drawQ3() });
    $("#ro").addEventListener("input", e => { sel.roleOther = e.target.value.trim(); preview() });
    drawQ3();
  };
  const drawQ3 = () => {
    if (!sel.role) { $("#q3").innerHTML = ""; return preview() }
    const acts = actsFor(sel.field, sel.role);
    $("#q3").innerHTML = `<p class="q" id="q3l">3. What do you do most often?</p><p class="small" style="margin:-6px 0 10px">Choose up to two.</p>
      <div class="acts" role="group" aria-labelledby="q3l">${acts.map(a => `<button type="button" class="act" data-act="${a.id}" aria-pressed="${sel.acts.has(a.id)}"><span class="rb" aria-hidden="true"></span>${esc(a.label)}</button>`).join("")}</div>`;
    $$("[data-act]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.act;
      if (sel.acts.has(id)) sel.acts.delete(id); else { if (sel.acts.size >= 2) return toast("Choose up to two"); sel.acts.add(id) }
      $$("[data-act]").forEach(x => x.setAttribute("aria-pressed", sel.acts.has(x.dataset.act))); preview();
    }));
    preview();
  };
  const preview = () => {
    const pk = PACKS[packFor({ field: sel.field, role: sel.role })] || PACKS.general;
    $("#setImg").src = pk.id === "receptionist" ? "simulator/img/receptionist.webp" : (sel.field ? "simulator/img/sam-desk.webp" : "simulator/img/receptionist.webp");
    if (!sel.role) { $("#prev").innerHTML = ""; return }
    const a = [...sel.acts].find(x => pk.preview[x]);
    const general = pk.id === "general" ? ` For now we use general examples for ${esc(roleOf(sel.field, sel.role)?.other ? "your role" : roleOf(sel.field, sel.role).label.toLowerCase())}; your own field's situations are being written.` : "";
    $("#prev").innerHTML = `<div class="samnote">${samIcon(40)}<p>${esc(pk.preview[a] || pk.preview.default)}${general}</p></div>`;
  };
  $("#fld").addEventListener("input", e => { const f = FIELDS.find(x => x.label.toLowerCase() === e.target.value.trim().toLowerCase()); const nf = f ? f.id : ""; if (nf !== sel.field) { sel.field = nf; sel.role = ""; sel.acts.clear(); drawQ2() } });
  drawQ2();
  const save = general => {
    if (!general && (!sel.field || !sel.role)) { toast(!sel.field ? "Choose your field first" : "Choose your role"); return (!sel.field ? $("#fld") : $("#role")).focus() }
    const before = packFor(profile());
    up(w => { w.profile = general ? { general: true, at: new Date().toISOString() } : { field: sel.field, role: sel.role, roleOther: sel.roleOther, acts: [...sel.acts], at: new Date().toISOString() } });
    X.track("ww_setup", general ? "general" : `${sel.field}_${sel.role}`);
    if (before !== packFor(profile())) Object.keys(cache).forEach(k => delete cache[k]);
    location.hash = "#/week";
  };
  $("#setup").addEventListener("submit", e => { e.preventDefault(); save(false) });
  $("#gen").addEventListener("click", () => save(true));
}

/* ---------- 2. the week overview ---------- */
const PILL = { done: "Done", active: "Start here", available: "Open", upcoming: "", purchase: "" };
function journey(sel) {
  const p = profile();
  const items = WW.days.map(d => {
    const st = dayStatus(d.id), c = content(d.id), on = d.id === sel;
    const pill = st === "active" ? (roundsDone(d.id) ? "Resume" : (WW.days.indexOf(d) > 0 ? "Next" : "Start here")) : st === "purchase" ? `${price(WW.product)} week` : PILL[st];
    return `<li><a class="jd ${st}${on ? " sel" : ""}" href="#/week/${d.id}" ${on ? 'aria-current="true"' : ""}>
      <span class="ji">${st === "done" ? DI.check : DI[c.icon] || DI.doc}</span>
      <span class="jt"><b>${esc(d.day)}</b><span>${esc(c.short)}</span></span>
      ${pill ? `<span class="jp ${st}">${esc(pill)}</span>` : ""}
      <span class="sr">${{ done: "completed", active: "current day", available: "available", upcoming: "opens after the day before", purchase: "part of the full week" }[st]}</span></a></li>`;
  }).join("");
  const n = badgeCount();
  return `<aside class="wkj"><details id="jdet" open><summary><span><b>Your week</b> · ${WW.days.filter(d => dayDoneWW(d.id)).length} of 5 days · ${n} of 5 badges</span><span class="link">Show</span></summary>
    <h1 class="jh">${esc(WW.title).replace("Sam", esc(SAM))}</h1>
    <p class="jr">${esc(roleLabel(p))} · <a href="#/setup">Edit</a></p><p class="jm">5 days · 4 rounds a day</p>
    <ol class="jl">${items}</ol>
    <a class="jcert" href="${WW.days.every(d => dayDoneWW(d.id)) ? "#/certificate" : "#/growth"}"><img src="simulator/img/certificate.webp" width="120" height="96" alt=""><span><b>Week certificate</b><span>${n} of 5 badges earned</span></span></a>
  </details></aside>`;
}
const fitJourney = () => { const d = $("#jdet"); if (d && innerWidth < 900) d.open = false };
function roundRows(id, list) {
  const st = dayStatus(id), canPlay = st !== "purchase" && st !== "upcoming" && built(id);
  return `<ol class="rounds">${list.map((t, k) => {
    const n = k + 1, done = roundDone(id, n), open = canPlay && (n === 1 || roundDone(id, n - 1));
    const right = done ? `<span class="rdone">${DI.check}<span>${roundPts(id, n)} of ${ROUND_XP[k]}</span></span>` : `<span class="rmin">${ROUND_XP[k]} points</span>`;
    const inner = `<span class="rn">${n}</span><span class="rtt">${esc(t)}<small>${ROUND_KIND[k]}</small></span>${right}${open ? DI.chev : ""}`;
    return `<li>${open ? `<a class="rrow${done ? " done" : ""}" href="#/round/${id}/${n}">${inner}</a>` : `<span class="rrow off">${inner}</span>`}</li>`;
  }).join("")}</ol>`;
}
export function drawWeek(sel) {
  if (!profile()) return X.go("setup");
  const cur = currentDay();
  sel = WW.days.find(d => d.id === sel)?.id || cur?.id || "fri";
  const d = dayDef(sel), c = content(sel), st = dayStatus(sel), got = dayPts(sel);
  const titles = built(sel) ? dayData(sel).rounds.map(r => r.title) : c.rounds;
  const nextN = [1, 2, 3, 4].find(n => !roundDone(sel, n));
  let cta = "", note = "";
  if (st === "purchase") { cta = `<a class="btn" href="#/unlock">Unlock the rest of my week ${DI.arrow}</a>`; note = `Tuesday to Friday: ${price(WW.product)} in total, once. Monday stays free.` }
  else if (st === "upcoming") note = `Opens after ${WW.days[WW.days.indexOf(d) - 1].day}.`;
  else if (!built(sel)) note = "This day is being built. It opens in the next update.";
  else if (st === "done") cta = `<a class="btn ghost" href="#/done/${sel}">See what you earned</a>`;
  else cta = `<a class="btn" href="#/round/${sel}/${nextN}">${nextN === 1 ? "Start round 1" : `Continue with round ${nextN}`} ${DI.arrow}</a>`;
  if (sel === "mon" && st !== "done" && !owned()) note = `Monday is free. Tuesday to Friday: ${price(WW.product)} in total.`;
  X.show(`<section class="wwpage"><div class="wwwrap">${journey(sel)}
    <article class="wwcard">
      <div class="wwmeta"><span><b>${esc(d.day)}</b> · 4 rounds</span>${got ? pts(got, 100) : pts("100", null).replace("100 points", "100 points available")}</div>
      <div class="wwhead"><div><h2>${esc(c.title)}</h2><p class="situ">${esc(c.intro)}</p></div>${c.img ? `<img class="wwimg" src="${c.img}" width="350" height="210" alt="">` : ""}</div>
      <div class="samnote big">${samIcon(48)}<p><b>By the end of today</b>${esc(c.end)}</p></div>
      <h3 class="rh3">Today's four rounds</h3>${roundRows(sel, titles)}
      <div class="wwfoot"><p>${DI.shield}<span>${dayDoneWW(sel) ? `You earned the <b>${esc(d.badge.name)}</b> badge.` : `Earn the <b>${esc(d.badge.name)}</b> badge in round 4.`}</span></p>${cta}</div>
      ${note ? `<p class="small center wwnote">${esc(note)}</p>` : ""}
    </article></div></section>`, "today");
  fitJourney();
  X.track("ww_week_view", sel);
}

/* ---------- 3. playing a round ---------- */
let R = null;
const segText = m => m.segs ? m.segs.map(s => typeof s === "string" ? s : s.t).join("") : m.text;
const br = t => esc(t).replace(/\n/g, "<br>");
function mailHTML(m, spot = false) {
  if (!m) return "";
  const body = spot ? m.segs.map((s, k) => typeof s === "string" ? br(s) : `<button type="button" class="tok" data-tok="${k}" aria-pressed="false">${esc(s.t)}</button>`).join("") : m.segs ? m.segs.map(s => typeof s === "string" ? br(s) : `<span>${esc(s.t)}</span>`).join("") : br(segText(m)); // one span per part, so each part can be translated
  const av = esc((m.from || "?")[0]);
  return `<div class="mail ${m.kind || "email"}"><div class="mh"><span class="av" aria-hidden="true">${av}</span><div><b>${esc(m.from)}</b><small>${esc([m.fromNote, m.time].filter(Boolean).join(" · "))}</small></div></div>
    ${m.subject ? `<p class="msub">${esc(m.subject)}</p>` : ""}<div class="mb">${body}</div></div>`;
}
const samSays = (t, pre = false) => `<div class="samsay">${samIcon(36)}<div><small>${esc(SAM)} · simulated AI colleague</small><p class="${pre ? "pre" : ""}">${pre ? br(t) : esc(t)}</p></div></div>`;
const val = x => typeof x === "function" ? x(flags()) : x;
const visible = () => R.round.steps.filter(s => !s.when || s.when(flags()));

export function playRound(id, n) {
  n = +n;
  if (!profile()) return X.go("setup");
  const st = dayStatus(id);
  if (!built(id) || st === "purchase" || st === "upcoming" || !(n === 1 || roundDone(id, n - 1))) return X.go("week/" + id);
  const data = dayData(id), round = data.rounds[n - 1];
  const rs = roundState(id, n);
  R = { id, n, data, round, i: rs.done ? 0 : Math.min(rs.pos || 0, round.steps.length), review: !!rs.done };
  X.track("ww_round_start", `${id}_${n}`);
  step();
}
function frame(body) {
  const d = dayDef(R.id), list = visible(), k = Math.min(R.i, list.length - 1);
  X.show(`<section class="wwpage play"><div class="playwrap">
    <div class="playtop"><a class="link" href="#/week/${R.id}">← ${esc(d.day)}</a>
      <span class="prog" role="img" aria-label="Step ${k + 1} of ${list.length}">${list.map((s, j) => `<i class="${j < k ? "on" : j === k ? "now" : ""}"></i>`).join("")}</span>
      ${pts(roundPts(R.id, R.n), ROUND_XP[R.n - 1])}</div>
    <article class="wwcard playcard"><p class="kick">Round ${R.n} of 4 · ${ROUND_KIND[R.n - 1]}${R.review ? " · review" : ""}</p><h2>${esc(R.round.title)}</h2>${body}<div id="fb" aria-live="polite"></div></article>
  </div></section>`, "today");
}
function award(sc, p, extra = {}) {
  const before = roundPts(R.id, R.n);
  up(w => {
    const d = w.days[R.id] = w.days[R.id] || { rounds: {} }; const r = d.rounds[R.n] = d.rounds[R.n] || { pts: {} }; r.pts = r.pts || {};
    if (p != null) r.pts[sc.id] = Math.max(r.pts[sc.id] || 0, p);   // best demonstrated performance counts, retries never add up
    w.history.push({ day: R.id, round: R.n, step: sc.id, pts: p, at: new Date().toISOString(), ...extra });
    if (w.history.length > 400) w.history.splice(0, w.history.length - 400);
  });
  const gained = roundPts(R.id, R.n) - before;
  const el = $(".playtop .pts span"); if (el) el.textContent = `${roundPts(R.id, R.n)} of ${ROUND_XP[R.n - 1]} points`;
  return gained;
}
const gatePass = sc => up(w => { const d = w.days[R.id]; d.gates = d.gates || {}; d.gates[sc.id] = new Date().toISOString() });
const gated = sc => sc.gate || sc.prove;
function retryBtn(sc, fn) {
  $("#fb").insertAdjacentHTML("beforeend", `<div class="lchoices"><button class="btn ghost" id="rt">Try again</button></div>`);
  $("#rt").addEventListener("click", () => fn(sc));
}
const gainTag = g => g > 0 ? `<span class="gain">+${g} points</span>` : "";
function nextBtn(label = "Continue") {
  $("#fb").insertAdjacentHTML("beforeend", `<div class="lchoices"><button class="btn" id="nx">${label} ${DI.arrow}</button></div>`);
  $("#nx").addEventListener("click", () => { R.i++; up(w => { const r = w.days[R.id]?.rounds[R.n]; if (r && !r.done) r.pos = R.i }); step() });
  $("#nx").focus({ preventScroll: true }); $("#fb").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
}
function feedback(head, body, g, extra = "") { $("#fb").innerHTML = `<div class="fbk rise"><h3>${esc(head)} ${gainTag(g)}</h3>${body ? `<p>${esc(body)}</p>` : ""}${extra}</div>` }

function step() {
  const list = visible();
  if (R.i >= list.length) return endRound();
  const sc = list[R.i];
  if (/^(localhost|127\.)/.test(location.hostname)) window.__ww = { sc, msg: sc.msg ? val(sc.msg) : null };   // test hook, local only
  ({ msg: stMsg, choice: stChoice, spot: stSpot, concept: stConcept, write: stWrite, compare: stCompare, reflect: stReflect, rewind: stRewind, sort: stSort, stream: stStream, replay: stReplay })[sc.type](sc);
}
function stMsg(sc) { frame(`${sc.lead ? `<p class="situ">${esc(sc.lead)}</p>` : ""}${mailHTML(val(sc.msg))}`); award(sc, null); nextBtn() }
function stConcept(sc) {
  frame(`<div class="concept"><p class="lab">Now you know why</p><h3>${esc(sc.title)}</h3><ul>${sc.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul><p class="say">“${esc(sc.say)}”</p></div>`);
  award(sc, null); nextBtn();
}
function stRewind(sc) {
  frame(`<div class="rewind">${DI.rewind}<div><p class="lab">Rewind</p><h3>${esc(sc.title)}</h3><p>${esc(val(sc.text))}</p></div></div>`);
  award(sc, null); nextBtn();
}
function stChoice(sc) {
  const opts = shuffle(sc.options);
  frame(`${sc.msg ? mailHTML(val(sc.msg)) : ""}${sc.sam ? samSays(val(sc.sam)) : ""}${sc.prompt ? `<p class="q">${esc(sc.prompt)}</p>` : ""}
    <div class="choices" role="group" aria-label="Your decision">${opts.map(o => `<button class="choice" data-o="${o.id}" aria-pressed="false"><span class="tick" aria-hidden="true"></span>${esc(o.label)}</button>`).join("")}</div>`);
  $$("[data-o]").forEach(b => b.addEventListener("click", () => {
    if (b.parentElement.classList.contains("locked")) return;
    const o = sc.options.find(x => x.id === b.dataset.o);
    b.setAttribute("aria-pressed", "true"); b.parentElement.classList.add("locked");
    if (o.flag) up(w => Object.assign(w.flags, o.flag));
    const g = award(sc, Math.round(sc.xp * o.score), { choice: o.id });
    X.track("ww_choice", `${sc.id}_${o.id}`);
    feedback(o.head, o.body, g);
    if (gated(sc) && o.score < 1) return retryBtn(sc, stChoice);
    if (gated(sc)) gatePass(sc);
    nextBtn();
  }));
}
function stSpot(sc) {
  const msg = val(sc.msg), segs = msg.segs, priv = segs.map((s, k) => [s, k]).filter(([s]) => typeof s !== "string" && s.k === "private");
  const L = { found: "Found", missed: "Missed", need: `${SAM} needs this`, fine: "Fine to share", ...(sc.labels || {}) };
  frame(`${sc.lead ? `<p class="situ">${esc(sc.lead)}</p>` : ""}<p class="q">${esc(sc.prompt)}</p>${mailHTML(msg, true)}<div class="lchoices"><button class="btn" id="chk">Check</button></div>`);
  $$(".tok").forEach(t => t.addEventListener("click", () => { if (!t.disabled) t.setAttribute("aria-pressed", t.getAttribute("aria-pressed") !== "true") }));
  $("#chk").addEventListener("click", () => {
    const on = new Set($$(".tok").filter(t => t.getAttribute("aria-pressed") === "true").map(t => +t.dataset.tok));
    if (!on.size) return toast(sc.empty || "Tap something first");
    let found = 0, wrong = 0; const notes = [];
    $$(".tok").forEach(t => { const k = +t.dataset.tok, s = segs[k]; t.disabled = true;
      if (s.k === "private") { if (on.has(k)) { found++; t.classList.add("ok") } else t.classList.add("miss"); notes.push([on.has(k) ? L.found : L.missed, s]) }
      else if (on.has(k)) { if (s.k === "need") wrong++; t.classList.add(s.k === "need" ? "need" : "fine"); notes.push([s.k === "need" ? L.need : L.fine, s]) } });
    const score = Math.max(0, (found - wrong) / priv.length);
    const g = award(sc, Math.round(sc.xp * score), { found, wrong });
    X.track("ww_spot", `${found}_${wrong}`);
    $("#chk").parentElement.remove();
    feedback(found === priv.length && !wrong ? "You found them all." : `You found ${found} of ${priv.length}.`, null, g,
      `<ul class="notes">${notes.map(([l, s]) => `<li><b class="${l === L.found ? "okc" : l === L.missed ? "missc" : ""}">${esc(l)}:</b> “${esc(s.t)}”. ${esc(s.why)}</li>`).join("")}</ul>`);
    const pass = found === priv.length && !wrong;
    if (gated(sc) && !pass) return retryBtn(sc, stSpot);
    if (gated(sc)) gatePass(sc);
    nextBtn();
  });
}
function check(sc, text) {
  const RX = window.IC_I18N ? window.IC_I18N.rx : (r => r); // adds the Dutch pattern when the page is in Dutch
  const bad = sc.forbid.filter(f => RX(f.re).test(text)).map(f => f.id), miss = sc.require.filter(r => !RX(r.re).test(text)).map(r => r.id);
  return { bad, miss, pass: !bad.length && !miss.length };
}
function stWrite(sc) {
  const crit = sc.criteriaFirst ? `<div class="crit"><p class="lab">You pass when</p><ul>${(sc.criteria || ["Nothing in it points to a person: no names, ID numbers or contact details.", `${SAM} gets everything needed to do the task.`]).map(c => `<li>${esc(c)}</li>`).join("")}</ul><p class="small" style="margin:0">Retry as often as you like. Your best attempt counts.</p></div>` : "";
  frame(`${crit}<p class="q">${esc(sc.prompt)}</p>${sc.hint ? `<p class="small">${esc(sc.hint)}</p>` : ""}
    <label class="sr" for="wt">Your request to ${esc(SAM)}</label><textarea id="wt" rows="${sc.prove ? 6 : 7}" placeholder="${sc.prove ? `Write to ${esc(SAM)} in your own words` : ""}">${esc(sc.prefill)}</textarea>
    ${sc.live ? `<p class="live small" id="live" aria-live="polite"></p>` : ""}
    <div class="lchoices"><button class="btn" id="send">Send to ${esc(SAM)}</button></div>`);
  const ta = $("#wt"), lbl = id => sc.forbid.find(f => f.id === id)?.label || sc.require.find(f => f.id === id)?.label;
  const live = () => { if (!sc.live) return; const c = check(sc, ta.value); $("#live").innerHTML = c.bad.length ? `${esc(sc.badLead || "Still in it")}: ${c.bad.map(lbl).map(esc).join(", ")}.` : `<span class="okc">${esc(sc.liveOk || "Nothing private left.")}</span>` };
  ta.addEventListener("input", live); live();
  let tries = 0;
  $("#send").addEventListener("click", () => {
    const text = ta.value.trim();
    if (text.length < 25) { toast(`Write a bit more so ${SAM} knows the task`); return ta.focus() }
    tries++;
    const c = check(sc, text), reply = sc.samReply(text, c.bad);
    const score = c.pass ? 1 : .5 * (1 - (c.bad.length + c.miss.length) / (sc.forbid.length + sc.require.length));
    const g = award(sc, Math.round(sc.xp * score), { pass: c.pass, bad: c.bad, miss: c.miss, tries });
    if (sc.prove) up(w => { const d = w.days[R.id]; d.prove = { pass: c.pass || !!d.prove?.pass, left: sc.forbid.filter(f => !c.bad.includes(f.id)).map(f => f.label) } });
    if (c.pass && gated(sc)) gatePass(sc);
    X.track("ww_write", `${sc.id}_${c.pass ? "pass" : "retry"}`);
    const list = [...c.bad.map(id => `<li><b class="missc">${esc(sc.badLead || "Still in it")}:</b> ${esc(lbl(id))}. ${esc(sc.badWhy || `${SAM} copied it straight into the reply.`)}</li>`), ...c.miss.map(id => `<li><b class="missc">Missing:</b> ${esc(lbl(id))}. ${esc(sc.missWhy || `${SAM} can't guess it.`)}</li>`)].join("");
    feedback(c.pass ? (sc.prove ? "You did it on your own." : "Clean and useful.") : "Not yet. Edit and send again.",
      c.pass ? (sc.passText || `${SAM} could help without anything private.`) : null, g, `${samSays(reply, true)}${list ? `<ul class="notes">${list}</ul>` : ""}`);
    if (c.pass || (!gated(sc) && tries >= 2)) nextBtn(c.pass ? "Continue" : "Continue anyway");
    $("#fb").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}
function stCompare(sc) {
  frame(`<p class="q">${esc(sc.prompt)}</p><div class="cmp">${["a", "b"].map(k => `<div class="cmpc"><p class="lab">${esc(sc[k].label)}</p><p class="pre">${br(sc[k].text)}</p><button class="btn ghost" data-c="${k}">Send ${esc(sc[k].label)}</button></div>`).join("")}</div>`);
  $$("[data-c]").forEach(b => b.addEventListener("click", () => {
    if ($(".cmp").classList.contains("locked")) return; $(".cmp").classList.add("locked"); b.classList.add("picked");
    const k = b.dataset.c, g = award(sc, k === sc.good ? sc.xp : 0, { choice: k });
    feedback(k === sc.good ? "Same help, nothing extra shared." : "It works, at a cost.", sc.why[k], g); nextBtn();
  }));
}
function stReflect(sc) {
  frame(`<p class="q">${esc(sc.prompt)}</p><label class="sr" for="rf">Your answer</label><textarea id="rf" rows="3" maxlength="240" placeholder="${esc(sc.placeholder)}"></textarea><div class="lchoices"><button class="btn" id="sv">Save to my toolkit</button></div>`);
  $("#sv").addEventListener("click", () => {
    const t = $("#rf").value.trim(); if (t.length < 12) { toast("Write one full sentence"); return $("#rf").focus() }
    up(w => { w.notes.push({ day: R.id, text: t, at: new Date().toISOString() }); w.kit = w.kit.filter(k => k.id !== R.id + "_own"); w.kit.push({ id: R.id + "_own", day: R.id, title: "My own rule", text: t, at: new Date().toISOString() }) });
    const g = award(sc, sc.xp); $("#sv").parentElement.remove();
    feedback("Saved to My Toolkit.", "Your own words stick better than ours.", g); nextBtn();
  });
}
// sort: who does each task (me, Sam, Sam and I check)
function stSort(sc) {
  const ch = sc.choices || [["me", "Me"], ["sam", SAM], ["check", `${SAM}, I check`]];
  frame(`${sc.lead ? `<p class="situ">${esc(sc.lead)}</p>` : ""}<p class="q">${esc(sc.prompt)}</p><div class="assign">${sc.items.map((t, k) => `<fieldset class="task"><legend>${esc(t.t)}</legend><div class="seg">${ch.map(([v, l]) => `<label><input type="radio" name="so${k}" value="${v}"><span>${esc(l)}</span></label>`).join("")}</div><p class="small tfb" id="sf${k}" hidden></p></fieldset>`).join("")}</div><div class="lchoices"><button class="btn" id="sok">Hand out the work</button></div>`);
  $("#sok").addEventListener("click", () => {
    const picks = sc.items.map((t, k) => $(`input[name="so${k}"]:checked`)?.value);
    if (picks.some(p => !p)) return toast("Choose who does each task");
    let right = 0;
    sc.items.forEach((t, k) => { const ok = t.best.includes(picks[k]); if (ok) right++; const f = $("#sf" + k); f.hidden = false; f.innerHTML = `<b class="${ok ? "okc" : "missc"}">${ok ? "Good call." : "Think again."}</b> ${esc(t.why)}` });
    $$(".assign input").forEach(i => i.disabled = true); $("#sok").parentElement.remove();
    const pass = right >= sc.items.length - (sc.slack ?? 1), g = award(sc, Math.round(sc.xp * right / sc.items.length), { right });
    feedback(`${right} of ${sc.items.length} well placed.`, sc.insight, g);
    if (gated(sc) && !pass) return retryBtn(sc, stSort);
    if (gated(sc)) gatePass(sc);
    nextBtn();
  });
}
// stream: an automated run you can pause
function stStream(sc) {
  frame(`${sc.lead ? `<p class="situ">${esc(sc.lead)}</p>` : ""}<p class="q">${esc(sc.prompt)}</p><div class="feed" id="feed" aria-live="polite"></div><div class="lchoices" id="sc"><button class="btn" id="sgo">Let ${esc(SAM)} send them</button></div>`);
  let k = 0, timer = null, stopped = false;
  const add = () => {
    const it = sc.items[k]; $("#feed").insertAdjacentHTML("beforeend", `<div class="fi rise ${sc.risky.includes(k) ? "risky" : ""}"><span>${esc(it)}</span><span class="small">Sent</span></div>`); k++;
    if (k >= sc.items.length) finish(false);
  };
  const finish = paused => {
    clearInterval(timer); if (stopped) return; stopped = true;
    const at = k - 1, caught = paused && sc.risky.some(r => r <= at && r >= at - 1);
    const g = award(sc, caught ? sc.xp : 0, { caught, at });
    $("#sc").remove();
    feedback(caught ? "You stopped it in time." : paused ? "You paused, but not at the risky one." : "It all went out.", caught ? sc.okText : sc.missText, g);
    if (gated(sc) && !caught) return retryBtn(sc, stStream);
    if (gated(sc)) gatePass(sc);
    nextBtn();
  };
  $("#sgo").addEventListener("click", () => {
    $("#sc").innerHTML = `<button class="btn ink" id="sp">Pause</button>`; $("#sp").focus();
    $("#sp").addEventListener("click", () => finish(true));
    add(); timer = setInterval(add, matchMedia("(prefers-reduced-motion: reduce)").matches ? 2200 : 1500);
  });
}
// replay: your week's key decisions next to what else could have happened
function stReplay(sc) {
  const rows = val(sc.rows);
  frame(`<p class="situ">${esc(sc.lead)}</p><ol class="replay">${rows.map(r => `<li><p class="lab">${esc(r.day)}</p><p><b>You:</b> ${esc(r.you)}</p><p class="small"><b>Other path:</b> ${esc(r.other)}</p></li>`).join("")}</ol>`);
  award(sc, null); nextBtn();
}
function endRound() {
  window.__ww = null;
  const id = R.id, n = R.n, last = n === 4;
  const need = R.round.steps.filter(x => gated(x) && (!x.when || x.when(flags()))).map(x => x.id), have = D(id).gates || {};
  if (last && need.some(g => !have[g])) return X.go("week/" + id);
  up(w => { const r = w.days[id].rounds[n]; r.done = true; r.pos = 0; r.at = r.at || new Date().toISOString() });
  X.track("ww_round_done", `${id}_${n}`);
  if (last && !dayDoneWW(id)) {
    const b = dayDef(id).badge, kit = dayData(id).complete.kit;
    up(w => { w.days[id].done = new Date().toISOString(); w.badges[b.id] = w.days[id].done;
      kit.forEach(k => { if (!w.kit.some(x => x.id === k.id)) w.kit.push({ ...k, day: id, at: w.days[id].done }) }) });
    X.track("ww_day_done", id);
    syncKit();
    return X.go("done/" + id);
  }
  if (last) return X.go("done/" + id);
  X.show(`<section class="wwpage play"><div class="playwrap"><article class="wwcard playcard center rise">
    <p class="kick">${esc(dayDef(id).day)} · Round ${n} of 4</p><h2>Round ${n} done.</h2>
    <p class="bigpts">${DI.star}<span>${roundPts(id, n)} of ${ROUND_XP[n - 1]} points</span></p>
    <p class="situ">Next: ${esc(dayData(id).rounds[n].title)}. You can stop here and come back later; your progress is saved.</p>
    <div class="lchoices"><a class="btn" href="#/round/${id}/${n + 1}">Start round ${n + 1} ${DI.arrow}</a></div><p class="lfoot"><a class="link" href="#/week/${id}">Back to my week</a></p>
  </article></div></section>`, "today");
}

/* ---------- 4. day complete ---------- */
export function drawDayDone(id) {
  if (!dayDoneWW(id)) return X.go("week/" + id);
  const d = dayDef(id), data = dayData(id), i = WW.days.indexOf(d), nx = WW.days[i + 1], nc = nx && content(nx.id);
  const left = D(id).prove?.left || [];
  const kit = data.complete.kit[0];
  const cta = !nx ? (WW.days.every(d => dayDoneWW(d.id)) ? `<a class="btn" href="#/certificate">Get my certificate ${DI.arrow}</a>` : `<a class="btn" href="#/growth">See my growth ${DI.arrow}</a>`) : owned() ? `<a class="btn" href="#/week/${nx.id}">Go to ${esc(nx.day)} ${DI.arrow}</a>` : `<a class="btn" href="#/unlock">Preview ${esc(nx.day)} ${DI.arrow}</a>`;
  X.show(`<section class="wwpage"><div class="wwwrap">${journey(nx ? nx.id : id)}
    <article class="wwcard donecard">
      <div class="wwmeta"><span class="dh"><span class="okc2">${DI.check}</span><b>${esc(d.day)} complete</b></span><span class="pts big">${DI.star}<span>+${dayPts(id)} points</span></span></div>
      <div class="bgrow"><div class="bwrap pop">${badgeArt(d.badge, 210)}</div><div><span class="bpill">${esc(d.badge.name)} badge earned</span><h2 class="donehead">${esc(data.complete.head)}</h2></div></div>
      <div class="samnote big">${samIcon(48)}<p>${esc(data.complete.feedback(left, D(id), flags()))}</p></div>
      ${newKit(id)}
      ${nx ? `<div class="upnext"><h3>Up next · ${esc(nx.day)}</h3><p>${esc(nc.next || nc.intro)}</p></div>` : ""}
      <div class="lchoices">${cta}</div>
    </article></div></section>`, "today");
  fitJourney();
}
function newKit(id) {
  syncKit();
  const gid = dayGuideId(id), g = kitItem(gid); if (!g) return "";
  const ps = [g.prompt, ...g.related].map(kitItem).filter(Boolean);
  return `<div class="kitbox">${DI.bookmark}<div><b>New in My Toolkit</b><p>A quick guide, “${esc(g.title)}”, and three prompts: ${ps.map(p => esc(p.title)).join(", ").replace(/, ([^,]*)$/, " and $1")}.</p><a class="link" href="#/toolkit/guides/${encodeURIComponent(gid)}">Open in My Toolkit</a></div></div>`;
}

/* ---------- 5. unlock: preview Tuesday, then buy ---------- */
export function drawUnlock() {
  const t = WW.days[1], c = content(t.id);
  if (owned()) return X.go("week/" + t.id);
  X.track("ww_unlock_view");
  X.show(`<section class="wwpage"><div class="wwwrap">${journey(t.id)}
    <article class="wwcard">
      <div class="wwmeta"><span><b>Preview · ${esc(t.day)}</b> · 4 rounds</span>${pts("100", null).replace("100 points", "100 points available")}</div>
      <h2>${esc(c.title)}</h2><p class="situ">${esc(c.intro)}</p>
      <div class="samnote big">${samIcon(48)}<p><b>By the end of ${esc(t.day)}</b>${esc(c.end)}</p></div>
      <h3 class="rh3">${esc(t.day)}'s four rounds</h3>${roundRows(t.id, c.rounds)}
      <div class="convert">
        <p class="cv1">${dayDoneWW("mon") ? "You've learned how to protect information." : "Monday teaches you to protect information."}</p>
        <p>Now discover how to get better results from AI, spot mistakes, recognise unfair recommendations and stay in control of important decisions.</p>
        <p><b>Four more simulated workdays. Four new skills. One complete workweek.</b></p>
        <p class="cvp">${price(WW.product)} total · Continue at your own pace</p>
        <div class="lchoices">${CONFIG.payments.open ? `<button class="btn" id="unl">Unlock the rest of my week ${DI.arrow}</button>` : `<button class="btn" id="unl" disabled>Payments open soon</button>`}</div>
        ${CONFIG.payments.open ? "" : `<p class="small center">We're setting up secure payments. Until then you can replay Monday as often as you like, and everything you earned stays yours.</p>`}
        <p class="small center">A one time payment, no subscription. What you earned on Monday stays yours. Badges are earned by playing, never bought.</p>
      </div>
    </article></div></section>`, "today");
  fitJourney();
  if (CONFIG.payments.open) $("#unl").addEventListener("click", () => X.buy(WW.product));
}

/* ---------- for the landing card and toolkit ---------- */
export const wwKit = () => W().kit;
export const toggleFav = id => up(w => { const k = w.kit.find(x => x.id === id); if (k) k.fav = !k.fav });
export { WW, DI };
