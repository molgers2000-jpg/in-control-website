// In Charge of AI, the Human Agency Simulator. Phase 1: free discovery, Sam, Decision Receipt, Today, My Growth, My Toolkit.
import { CONFIG, PRODUCT_ORDER, price } from "./config.js";
import { CONTEXTS } from "./content/contexts.js";
import { DISCOVERY, LEARN } from "./content/discovery.js";
import { AGREEMENTS } from "./content/toolkit.js";
import { initTK, drawToolkit as drawTK, tkGuard, setArt } from "./toolkit.js";
import { initWeek, startDay, drawDayReceipt, drawChecker, drawCreatePreview, dayState, nextDay, checker, owns, previewAccess, WEEK } from "./week.js";
import { CHECKLIST } from "./content/think.js";
import { initWW, drawSetup, drawWeek, playRound, drawDayDone, drawUnlock, profile, currentDay, dayStatus, dayDoneWW, badgeCount, owned, wwKit, toggleFav, WW, badgeArt } from "./ww.js";
import { resolveMoment, buildReceipt, momentSummary, fill } from "./engine.js";
import * as S from "./store.js";
import { $, $$, esc, samCard, samIcon, ICONS, tableHTML, steps, whoChip, toast, copy, download, openDialog, closeDialog } from "./ui.js";

const SAM = CONFIG.assistantName;
const app = $("#app");

// Anonymous event counts, same table and rules as the main site (supabase/04_events.sql). No ids, no personal data.
const sb = (/(^|\.)inchargeofai\.com$|github\.io$/.test(location.hostname) && window.supabase) ? window.supabase.createClient("https://zpqalazhhkuyusiekjkt.supabase.co", "sb_publishable_d7R0m6KViOse0lyd3e11HQ_00BHFwh9") : null;
const clean = s => s == null ? null : String(s).toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 40);
export function track(ev, detail) { try { if (sb) sb.from("events").insert({ event: clean(ev), detail: clean(detail) }).then(({ error }) => error && console.warn("track", error.message)) } catch (e) {} }

/* ---------- Account and access (Supabase magic link, Stripe via edge functions) ---------- */
let user = null;
function acctLabels() {
  $("#acctBtn").textContent = user ? "Log out" : "Log in";
  const b = $("#signBtn"); b.textContent = user ? "Log out" : "Sign in";
  b.title = user ? `Logged in as ${user.email || ""}` : "";
}
async function logOut() { await sb.auth.signOut(); user = null; acctLabels(); toast("Logged out. Your progress stays saved in this browser.") }
async function refreshAccess() {
  if (!sb) return;
  const { data: { session } } = await sb.auth.getSession(); user = session?.user || null;
  acctLabels();
  if (!user) return;
  const { data, error } = await sb.from("entitlements").select("product_id");
  if (error) return console.warn("entitlements", error.message);
  S.update(s => { s.entitlements = {}; (data || []).forEach(e => s.entitlements[e.product_id] = true) });
}
function loginDialog(why = "") {
  if (!sb) return openDialog(`<h2>Log in</h2><p>Accounts work on inchargeofai.com. In this preview everything stays in your browser.</p>`);
  openDialog(`<h2>Log in</h2>${why ? `<p>${esc(why)}</p>` : ""}<p>Enter your email and we'll send you a login link. No password needed.</p>
    <form id="lgf" novalidate><label class="lab" for="lem">Email</label><input type="text" inputmode="email" autocomplete="email" id="lem"><p class="small" id="lgm" role="status" style="margin:8px 0 0"></p>
    <p class="small">We use your email only to log you in and give you access to what you bought, as described in the <a href="classic.html#privacy">privacy notice</a>.</p>
    <div class="actions" style="margin-top:8px"><button class="btn" type="submit" id="lgb">Send me a login link</button></div></form>`, d => {
    d.querySelector("#lgf").addEventListener("submit", async e => { e.preventDefault();
      const em = d.querySelector("#lem").value.trim(), m = d.querySelector("#lgm");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { m.textContent = "Please enter a valid email address."; return }
      d.querySelector("#lgb").disabled = true;
      const { error } = await sb.auth.signInWithOtp({ email: em, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
      d.querySelector("#lgb").disabled = false;
      m.textContent = error ? "That didn't work: " + error.message : `Check your inbox: we sent a login link to ${em}.`;
      track(error ? "sim_login_error" : "sim_login_sent") });
  });
}
async function buy(product) {
  track("sim_buy_click", product);
  if (!CONFIG.payments.open || !sb) return toast("Payments aren't open yet.");
  if (!user) return loginDialog(`To keep your ${CONFIG.products[product].verb} week on any device, we need your email first.`);
  const b = $("#buy"); if (b) { b.disabled = true; b.textContent = "Opening secure checkout…" }
  const { data, error } = await sb.functions.invoke("create-checkout", { body: { product } });
  if (error || !data?.url) { if (b) { b.disabled = false; b.textContent = "Try again" } return toast(data?.error || "Checkout could not start. Please try again.") }
  location.href = data.url;
}
async function drawPaid(product) {
  show(`<section class="stage rise"><p class="kick">Payment received</p><h1>Thank you.</h1><p class="lede" id="pm">Setting up your ${esc(CONFIG.products[product]?.verb || "")} week…</p></section>`, "today");
  for (let i = 0; i < 10; i++) { await refreshAccess(); if (S.get().entitlements?.[product]) break; await new Promise(r => setTimeout(r, 1500)) }
  const ok = !!S.get().entitlements?.[product]; track(ok ? "sim_paid" : "sim_paid_pending", product);
  $("#pm").textContent = ok ? "Your week is ready. Tuesday to Friday are open and stay yours. Badges are still earned by playing." : "Your payment is in, but access is taking longer than usual. Refresh this page in a minute, or email us and we'll sort it out.";
  if (ok) $("#pm").insertAdjacentHTML("afterend", `<div class="actions"><a class="btn" href="#/week/tue">Go to my week</a></div>`);
}

const done = () => !!S.lastAttempt("discovery");
const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening." };

/* ---------- Shell ---------- */
function shell(route) {
  const nav = done();
  document.body.classList.toggle("has-nav", nav);
  const tab = (r, l) => `<a href="#/${r}" ${route === r ? 'aria-current="page"' : ""}>${l}</a>`;
  $("#tabs").innerHTML = nav ? tab("today", "Today") + tab("growth", "My Growth") + tab("toolkit", "My Toolkit") : "";
  $("#btabs").innerHTML = nav ? tab("today", "Today") + tab("growth", "My Growth") + tab("toolkit", "My Toolkit") : "";
  $("#btabs").hidden = !nav;
  $("#pre").hidden = nav;
}
function show(html, route, focus = true) {
  shell(route);
  app.innerHTML = html;
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  if (focus) { const h = app.querySelector("h1,h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } }
}

/* ---------- Discovery ---------- */
let run = null; // the attempt in progress (memory only until finished)
/* ---------- The landing page is the whole first experience ----------
   The hero (As AI grows, so should you.) stays put. The card on the right plays the four moments,
   then shows what Sam noticed, then the week. Equal answer buttons, no start button. */
const NW = ["no", "one", "two", "three", "four", "five", "six"];
const bodyHTML = b => (Array.isArray(b) ? b : [b]).map(x => `<p class="body">${esc(x)}</p>`).join("");
const diffHTML = d => d ? `<p class="diff">“${esc(d.before)}<del>${esc(d.del)}</del> <ins>${esc(d.ins)}</ins>${esc(d.after)}”</p>` : "";
const factHTML = m => m.fact ? `<div class="fact">${ICONS[m.fact.icon] || ""}<span>${esc(m.fact.text)}</span></div>` : "";
const draftHTML = m => `<div class="draft"><div class="dl2">${samIcon(34)}<b>${esc(SAM)}'s draft</b></div><p class="q">“${esc(m.sam)}”</p></div>`;
const samHead = () => `<div class="lsam">${samIcon(40)}<b>${esc(SAM)}</b></div>`;
const dotsHTML = (at, n = DISCOVERY.length) => `<span class="dots" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i <= at ? "on" : ""}"></i>`).join("")}</span>`;
const heroHTML = () => `<div class="lhero"><h1>As AI grows,<br>so should <span class="ul">you.</span></h1>
      <p class="lede">Everyone deserves to feel capable, confident and valued as work changes.</p>
      <p class="lmeet"><b>Meet ${esc(SAM)}, your AI colleague.</b><br>Try four everyday decisions together.</p>
      <img class="illu" src="simulator/img/sam-desk.webp" width="747" height="465" alt="A smiling woman in a yellow sweater at her laptop, with ${esc(SAM)}'s yellow speech bubble next to her."></div>`;
function landing(inner, route = "discover") {
  show(`<section class="landing"><div class="lwrap">${heroHTML()}<div class="lright"><div class="lcard" aria-live="polite"><div id="lbody">${inner}</div></div></div></div></section>`, route, false);
}
// Swap the card content in place, with a short fade (none with reduced motion).
function swapCard(inner, wire) {
  const body = $("#lbody");
  const put = () => {
    const b = $("#lbody"); if (!b) return; b.innerHTML = inner; b.classList.remove("leaving"); b.classList.add("arriving");
    const h = b.querySelector("h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
    if (innerWidth < 900) $(".lcard").scrollIntoView({ behavior: "smooth", block: "start" });
    wire && wire();
  };
  if (!body) { landing(""); return put() }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return put();
  body.classList.add("leaving"); setTimeout(put, 240);
}
function startDiscovery(replay = false) {
  run = { id: S.uid(), kind: "discovery", startedAt: new Date().toISOString(), contexts: [...S.get().contexts], decisions: [], i: 0, replay };
  track("sim_start", replay ? "replay" : "first");
  drawMoment();
}
const metaHTML = m => `<div class="lmeta">${m.clock ? ICONS.clock + `<b>${esc(m.clock)}</b>` : `<b>${esc(fill(DISCOVERY[run.i].label))}</b>`}<span class="lsteps"><span>${run.i + 1} of ${DISCOVERY.length}</span>${dotsHTML(run.i)}</span></div>`;
const optsHTML = m => `<div class="choices lchoices" role="group" aria-label="Your decision">${m.options.map(o => `<button class="choice c-center" data-opt="${o.id}">${esc(o.label)}</button>`).join("")}</div>`;
const samZone = m => `${factHTML(m)}${m.draft ? draftHTML(m) : samCard(m.sam, tableHTML(m.table))}${optsHTML(m)}`;
function momentHTML(m) {
  const body = m.think
    ? `<div id="think"><p class="lab">${esc(m.think.prompt)}</p><div class="choices lchoices" role="group" aria-label="Your goal">${m.think.goals.map(g => `<button class="choice c-center" data-goal="${g.id}" aria-pressed="false">${esc(g.label)}</button>`).join("")}</div></div><div id="samzone"></div>`
    : samZone(m);
  const foot = run.i === 0 && !run.replay ? `<p class="lfoot">Free · 2 minutes · No sign up</p>` : "";
  return `${metaHTML(m)}<h2>${esc(m.kicker)}</h2><p class="situ">${esc(m.setup)}</p>${body}${foot}`;
}
function drawMoment() {
  const m = resolveMoment(DISCOVERY[run.i], S.get().contexts);
  run.m = m; run.goal = null;
  const html = momentHTML(m);
  if ($("#lbody")) swapCard(html, () => wireMoment(m)); else { landing(html); wireMoment(m) }
}
function wireMoment(m) {
  if (m.think) $$("#lbody [data-goal]").forEach(b => b.addEventListener("click", () => {
    if (run.goal) return; run.goal = m.think.goals.find(g => g.id === b.dataset.goal);
    b.setAttribute("aria-pressed", "true"); b.parentElement.classList.add("locked");
    $("#samzone").innerHTML = `<div class="fade">${samZone(m)}</div>`; wireOpts(m);
    $("#samzone").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }));
  else wireOpts(m);
}
function wireOpts(m) {
  $$("#lbody [data-opt]").forEach(b => b.addEventListener("click", () => {
    if (run.decisions[run.i]) return;
    const o = m.options.find(x => x.id === b.dataset.opt);
    run.decisions[run.i] = { id: m.id, version: m.version, variant: m.variant, capability: m.capability, category: m.category, choice: o.id, label: o.label, q: o.q, agency: o.agency,
      goal: run.goal ? { label: run.goal.label, real: run.goal.real } : null, at: new Date().toISOString() };
    track("sim_choice", `${m.id}_${o.id}`);
    const last = run.i === DISCOVERY.length - 1;
    const pre = run.goal ? `<p class="small">${run.goal.real ? (o.q === "good" ? `You named the real goal before ${esc(SAM)} spoke, and made sure ${esc(SAM)} knew it.` : `You named the real goal before ${esc(SAM)} spoke, then let ${esc(SAM)} work on a different one.`) : `You picked “${esc(run.goal.label)}”. Worth asking: is that the goal, or a way to get there?`}</p>` : "";
    swapCard(`${metaHTML(m)}<div class="lout"><h2>${esc(o.head)}</h2>${pre}${diffHTML(o.diff)}${bodyHTML(o.body)}<div class="insight big">${esc(m.insight)}</div>
      <div class="lchoices"><button class="btn" id="next">${last ? `See what ${esc(SAM)} noticed` : "Next moment"}</button></div></div>`, () =>
      $("#next").addEventListener("click", () => {
        if (run.i === 0 && !S.get().contextsAsked) return contextsCard();
        if (last) return finishDiscovery();
        run.i++; drawMoment();
      }));
  }));
}
// "What does your working day look like?" asked inside the card, after the first free decision.
const ctxChips = sel => `<div class="chips" role="group" aria-label="Your working day">${CONTEXTS.map(c => `<button class="choice" data-ctx="${c.id}" aria-pressed="${sel.has(c.id)}"><span class="tick" aria-hidden="true"></span><span>${esc(c.label)}<small>${esc(c.hint)}</small></span></button>`).join("")}</div>`;
function wireCtx(sel, done) {
  $$("[data-ctx]").forEach(b => b.addEventListener("click", () => { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); on ? sel.add(b.dataset.ctx) : sel.delete(b.dataset.ctx) }));
  const go = skip => {
    const order = CONTEXTS.map(c => c.id).filter(id => sel.has(id));
    S.update(s => { s.contexts = skip ? s.contexts : order; s.contextsAsked = true });
    track("sim_ctx", skip ? "skip" : (order.join("_") || "none"));
    done();
  };
  $("#ctxGo").addEventListener("click", () => go(false));
  $("#ctxSkip").addEventListener("click", () => go(true));
}
function contextsCard() {
  const sel = new Set(S.get().contexts);
  swapCard(`<div class="lmeta"><b>One quick question</b><span class="lsteps"><span>1 of ${DISCOVERY.length}</span>${dotsHTML(0)}</span></div>
    <h2>What does your working day look like?</h2><p class="situ">Pick any that fit. ${esc(SAM)} will use situations from your kind of work. No company details needed.</p>
    <div class="ctxcard">${ctxChips(sel)}</div>
    <div class="lchoices"><button class="btn" id="ctxGo">Continue</button></div><p class="lfoot"><button class="link" id="ctxSkip">Skip for now</button></p>`,
    () => wireCtx(sel, () => { run.contexts = [...S.get().contexts]; run.i++; drawMoment() }));
}
function drawContexts() { // from the menu: same question on its own page
  const sel = new Set(S.get().contexts);
  show(`<section class="stage rise"><p class="kick">Your working world</p><h2>What does your working day look like?</h2>
    <p class="lede">Pick any that fit. ${esc(SAM)} will use situations from your kind of work.</p>${ctxChips(sel)}
    <p class="small">No company details needed. You can change this any time from the menu.</p>
    <div class="actions"><button class="btn" id="ctxGo">Save</button><button class="link" id="ctxSkip">Cancel</button></div></section>`, "");
  wireCtx(sel, () => { toast("Saved"); route() });
}
function finishDiscovery() {
  const r = buildReceipt(run.decisions);
  const att = { id: run.id, kind: "discovery", startedAt: run.startedAt, finishedAt: new Date().toISOString(), contexts: run.contexts, done: true,
    decisions: run.decisions, pattern: r.tendencies.pattern, focus: r.focus };
  S.update(s => { s.attempts.push(att); s.noticed = false });
  track("sim_done", r.tendencies.pattern);
  run = null;
  if (location.hash && location.hash !== "#/") history.replaceState(null, "", location.pathname + location.search + "#/");
  shell("home");
  swapCard(noticeHTML(att), wireNotice);
}

/* ---------- What Sam noticed: one honest count and the one decision worth a second look ---------- */
const NOTICE_ORDER = ["d1_promise", "d2_goal", "d4_final_call", "d3_handover"];
function pickNotice(decisions) {
  for (const id of NOTICE_ORDER) {
    const d = decisions.find(x => x.id === id), sc = DISCOVERY.find(x => x.id === id);
    if (d && sc?.notice?.[d.choice]) return sc.notice[d.choice];
  }
  return null;
}
function noticeHTML(att) {
  const sum = momentSummary(att.decisions, DISCOVERY), n = inCharge(sum), k = sum.length, rest = k - n;
  const [l1, l2] = n === k ? [`You made all ${NW[k]} decisions.`, "I did the work. You stayed in charge."]
    : n === 0 ? ["You let me make every decision.", `All ${NW[k]} of them.`]
    : [`You made ${NW[n]} decision${n > 1 ? "s" : ""}.`, `I made the other ${NW[rest]}.`];
  const p = pickNotice(att.decisions);
  const box = p
    ? `<div class="fact nbox">${ICONS[p.icon] || ICONS.box}<div><b>${esc(fill(p.title))}</b>${p.lines.map(l => `<span>${esc(fill(l))}</span>`).join("")}</div></div>
       ${bodyHTML([fill(p.text), "Imagine how often this could happen during an entire working day."])}`
    : `<div class="fact nbox">${ICONS.ok}<div><b>Every call stayed yours</b><span>The work: mostly mine</span><span>The decisions: yours</span></div></div>
       ${bodyHTML(["That's what being in charge of AI looks like.", "Now imagine a full working day, with fifty decisions instead of four."])}`;
  return `${samHead()}<h2>Did you notice?</h2><p class="nl">${esc(l1)}<br><b><span class="ul">${esc(l2)}</span></b></p>${box}
    <div class="lchoices"><button class="btn" id="stay">See how to stay in charge</button></div>
    <p class="lfoot"><a class="link" href="#/receipt/${att.id}">See your Decision Receipt</a></p>`;
}
const wireNotice = () => $("#stay").addEventListener("click", () => { S.update(s => s.noticed = true); track("sim_stay"); swapCard(weekHTML(), wireWeek) });

/* ---------- Let's work together: the Think week, Monday free ---------- */
function weekHTML() {
  const att = S.lastAttempt("discovery"), sum = momentSummary(att.decisions, DISCOVERY), n = inCharge(sum);
  const cur = currentDay(), started = WW.days.some(d => dayDoneWW(d.id)) || !!profile(), full = owned();
  const tiles = WW.days.map(d => {
    const s = dayStatus(d.id), now = cur && cur.id === d.id, lbl = { done: "done", active: "today", available: "open", upcoming: "opens after the day before", purchase: "part of the full week" }[s];
    const inner = `<span>${esc(d.day.slice(0, 3))}</span>${s === "done" ? `<i aria-hidden="true">✓</i>` : ""}`;
    return `<a class="dtile ${s === "done" ? "done" : ""}${now ? " now" : ""}" href="${profile() ? "#/week/" + d.id : "#/setup"}" aria-label="${esc(d.day)}, ${lbl}">${inner}</a>`;
  }).join("");
  const box = cur ? `<div class="fact nbox">${cur.id === "mon" ? ICONS.mail : ICONS.cal}<div><b>${esc(cur.day)}: ${esc(cur.skill)}</b><span>${esc(cur.id === "mon" && !profile() ? "A real request from your kind of work. You decide what I need to know." : cur.outcome + ".")}</span></div></div>`
    : `<div class="fact nbox">${ICONS.ok}<div><b>Your week is done</b><span>${badgeCount()} of 5 badges earned.</span></div></div>`;
  const priceLine = !full ? `Monday is free. Tuesday to Friday costs ${price("think")} in total.` : previewAccess() ? "Preview: the full week is open for testing." : "You have the full week. It stays yours.";
  const ns = !profile() ? { href: "#/setup", label: "Try Monday for free" } : !cur ? { href: "#/growth", label: "See my growth" } : { href: "#/week", label: dayDoneWW("mon") || cur.id !== "mon" ? `Continue with ${cur.day}` : "Continue my Monday" };
  return `${samHead()}<h2>${started ? "Welcome back." : "Let's work together."}</h2>
    <p class="situ">${started ? "Our week continues. I help with the work. You make the decisions." : "Practise working with me for a simulated week. I'll help with the work. You make the decisions."}</p>
    <div class="dtiles">${tiles}</div><p class="dsub">5 days · 4 rounds a day · Go at your own pace</p>${box}
    <p class="dprice">${esc(priceLine)}</p>
    <div class="lchoices"><a class="btn" href="${ns.href}">${esc(ns.label)}</a></div>
    <div class="mini"><span>Your four moments</span><span class="mdots" aria-hidden="true">${sum.map(x => `<i class="w-${x.who}"></i>`).join("")}</span><a class="link" href="#/receipt/${att.id}">You decided ${n} of ${sum.length}</a><button class="link" id="again">Play again</button></div>`;
}
const wireWeek = () => $("#again").addEventListener("click", () => startDiscovery(true));

/* ---------- Decision Receipt: one simple screen, details on request ---------- */
const nextStep = () => !profile() ? { href: "#/setup", label: "Try Monday for free" } : { href: "#/week", label: "Continue my week" };
const summaryRows = sum => sum.map((x, k) => `<div class="rl"><span><span class="mn">${k + 1}</span>${esc(x.label)}${x.note ? ` <span class="small">(${esc(x.note)})</span>` : ""}</span><span class="who">${whoChip(x.who)}</span></div>`).join("");
const inCharge = sum => sum.filter(x => x.who === "you").length;
function drawReceipt(id) {
  const att = S.get().attempts.find(a => a.id === id) || S.lastAttempt("discovery");
  if (!att) return go("");
  const r = buildReceipt(att.decisions), sum = momentSummary(att.decisions, DISCOVERY), n = inCharge(sum), ns = nextStep();
  const saved = S.get().manual.some(m => m.cap === r.focus);
  show(`<section class="stage rise">
    <p class="kick">Your first workday with ${esc(SAM)}</p><h1>Your Decision Receipt</h1>
    <div class="receipt" role="table" aria-label="Who decided each moment">
      <div class="rh" role="row"><b role="columnheader">Who decided</b><span class="small" role="columnheader">${new Date(att.finishedAt).toLocaleDateString(undefined, { day: "numeric", month: "long" })}</span></div>
      ${summaryRows(sum)}
      <div class="rt"><span>You stayed in charge in <b style="color:var(--ink)">${n} of ${sum.length}</b> moments.</span></div>
    </div>
    <div class="card soft"><p class="lab">${esc(r.hidden.lead)}</p><p style="font-weight:700;font-size:19px;margin:0">${esc(r.hidden.text)}</p></div>
    <div class="card"><p class="lab">Use this tomorrow, with any AI tool</p><div class="quote">“${esc(r.tomorrow)}”</div>
      <div class="actions" style="margin-top:6px"><button class="btn ink sm" id="cp">Copy</button><button class="btn ghost sm" id="sv" ${saved ? "disabled" : ""}>${saved ? "In your toolkit" : "Save to my toolkit"}</button></div></div>
    <div class="actions"><a class="btn" href="${ns.href}">${esc(ns.label)}</a><a class="link" href="#/">Back to home</a></div>
    <details><summary>Show all details</summary><div class="dl">
      ${r.reveal.map((x, k) => `<div><b>Moment ${k + 1}.</b> ${esc(x.category)} You chose: “${esc(x.chose)}”.</div>`).join("")}
      ${r.positives.length ? `<div><b>What you did well.</b> ${esc(r.positives.join(" "))}</div>` : ""}
      ${r.missed.length ? `<div><b>Worth a second look.</b> ${esc(r.missed.join(" "))}</div>` : ""}
      <p class="small" style="margin:6px 0 0">This is a first read of four moments, not a level or a certificate. Achievements are earned in the simulator by showing what you can do.</p>
    </div></details>
  </section>`, "growth");
  $("#cp").addEventListener("click", () => { copy(r.tomorrow); track("sim_copy", r.focus) });
  $("#sv").addEventListener("click", e => { saveLesson(r.focus, "Discovery"); e.target.textContent = "In your toolkit"; e.target.disabled = true });
}
const drawResult = id => drawReceipt(id);

/* ---------- Home after the discovery: the landing stays, the card shows what Sam noticed or the week ---------- */
function drawHome() {
  const att = S.lastAttempt("discovery");
  if (!S.get().noticed) { landing(noticeHTML(att), "home"); wireNotice() }
  else { landing(weekHTML(), "home"); wireWeek() }
}

function saveLesson(cap, source) {
  const L = LEARN[cap];
  S.update(s => { if (!s.manual.some(m => m.cap === cap)) s.manual.push({ id: S.uid(), cap, text: L.principle, instruction: L.tomorrow, source, at: new Date().toISOString() }) });
  track("sim_manual_save", cap); toast("Saved to your AI Operating Manual");
}

/* ---------- Think: the week ---------- */
function drawThink() {
  const p = CONFIG.products.think; track("sim_think_view");
  const label = { open: "Play", done: "Done", locked: "With Think", later: "Opens after the day before" };
  show(`<section class="stage rise">
    <p class="kick">${esc(p.verb)} · the first simulator</p><h1>${esc(p.title)}</h1>
    <p class="lede">“${esc(p.promise)}” Five working days with ${esc(SAM)}, about five minutes each, at your own pace. What you decide on Tuesday comes back on Wednesday, and you can rewind to see what else could have happened.</p>
    <ol class="week">${WEEK.map(d => { const s = dayState(d.id); return `<li><span class="d">${d.day.slice(0, 3)}</span><span class="n">${esc(d.title)}${d.free ? ` <span class="badge">Free</span>` : ""}</span><span class="s">${s === "open" || s === "done" ? `<a class="btn sm ${s === "done" ? "ghost" : ""}" href="#/play/${d.id}">${s === "done" ? "Replay" : "Play"}</a>` : `<span class="small">${label[s]}</span>`}</span></li>` }).join("")}</ol>
    <div class="card paper"><p class="lab">What you keep</p><p style="margin:0">Your Decision Receipts, a personal verification checklist, a chapter for your AI Operating Manual, and the <b>${esc(p.achievement)}</b> achievement once you pass Friday's test.</p></div>
    ${owns("think") ? (previewAccess() ? `<p class="small"><span class="dev">Preview access</span> Payments aren't open yet, so the whole week is open for testing. Nothing is charged.</p>` : `<p class="small"><span class="badge ok">Yours</span> You own the Think week.</p>`)
      : `<div class="card"><p class="lab">One time price</p><p style="font-size:28px;font-weight:800;margin:0">${price("think")}</p><p class="small" style="margin:4px 0 12px">Yours to keep, no subscription. Paying gives you the week; the achievement is earned by passing it, with free retries.</p>${CONFIG.payments.open ? `<button class="btn" id="buy">Get the week, ${price("think")}</button>${CONFIG.payments.mode === "test" ? `<p class="small" style="margin:10px 0 0"><span class="dev">Test mode</span> No money is taken. Use card 4242 4242 4242 4242, any future date, any code.</p>` : ""}` : `<p class="small" style="margin:0">Payments open soon. Monday is free to play now.</p>`}</div>`}
    <div class="actions"><a class="btn ghost" href="#/today">Back to Today</a></div>
  </section>`, "today");
  $("#buy")?.addEventListener("click", () => buy("think"));
}

/* ---------- Today ---------- */
function drawToday() {
  if (!done()) return go("");
  const n = S.get().attempts.filter(a => a.kind === "discovery" && a.done).length, nd = nextDay(), ch = checker();
  const card = nd && dayState(nd.id) === "open"
    ? `<div class="card" style="margin-top:22px"><p class="lab">Today's workday · 5 minutes</p><h3>${esc(nd.day)}: ${esc(nd.title)}</h3><p class="muted">${esc(fill(nd.intro))}</p><div class="actions" style="margin-top:10px"><a class="btn" href="#/play/${nd.id}">Start my day</a></div></div>`
    : nd ? `<div class="card" style="margin-top:22px"><p class="lab">Up next</p><h3>${esc(nd.day)}: ${esc(nd.title)}</h3><p class="muted">The rest of the ${esc(CONFIG.products.think.verb)} week opens with ${esc(CONFIG.products.think.verb)} (${price("think")}).</p><div class="actions" style="margin-top:10px"><a class="btn" href="#/think">See the week</a></div></div>`
    : `<div class="card" style="margin-top:22px"><p class="lab">${ch ? "You're a " + esc(CONFIG.products.think.achievement) : "Your week"}</p><h3>Try the first ${esc(CONFIG.products.create.verb)} challenge</h3><p class="muted">No multiple choice this time. You decide what happens next.</p><div class="actions" style="margin-top:10px"><a class="btn" href="#/create-preview">Start</a></div></div>`;
  show(`<section class="stage rise">
    <p class="kick">${greet()}</p><h1>${nd ? "Ready for your next workday?" : "What will you try today?"}</h1>
    ${card}
    <div class="card paper"><p class="lab">Try the discovery in another working world</p><p style="margin:0 0 6px">Same four moments, situations from a different kind of work. My Growth compares your choices with last time.</p>
      <div class="actions" style="margin-top:8px"><button class="btn ghost sm" id="rp">Replay discovery</button><button class="link" id="wk">Change my working world</button></div></div>
    <p class="small">Free discovery completed ${n} time${n > 1 ? "s" : ""}.</p>
  </section>`, "today");
  $("#rp").addEventListener("click", () => startDiscovery(true));
  $("#wk").addEventListener("click", () => drawContexts(true));
}

/* ---------- My Growth ---------- */
function formerSelf(atts) {
  if (atts.length < 2) return `<div class="card paper"><p class="lab">Meet your former self</p><p style="margin:0">Replay a situation later and you'll see your earlier choice next to your new one. We only show real answers, never made up progress.</p></div>`;
  const a = atts[0], b = atts[atts.length - 1];
  const pairs = b.decisions.map(d => [a.decisions.find(x => x.id === d.id), d]).filter(([x, y]) => x && DISCOVERY.some(sc => sc.id === y.id));
  if (!pairs.length) return "";
  const better = pairs.find(([x, y]) => x.q !== "good" && y.q === "good");
  const sameAll = pairs.every(([x, y]) => x.choice === y.choice);
  const p = better || pairs[0];
  const sc = DISCOVERY.find(x => x.id === p[1].id), same = p[0].variant === p[1].variant;
  const m = resolveMoment(sc, [p[1].variant]);
  const when = new Date(a.finishedAt).toLocaleDateString(undefined, { day: "numeric", month: "long" });
  return `<div class="card"><p class="lab">Meet your former self</p>
    <p class="small" style="margin:0 0 8px">${esc(m.kicker)} ${esc(SAM)}: “${esc(m.sam)}”</p>
    <div class="dl"><div><b>${esc(when)}</b><br>You: “${esc(p[0].label)}”</div><div><b>Latest</b><br>You: “${esc(p[1].label)}”</div></div>
    <p style="font-weight:700;margin:12px 0 0">${better ? (same ? "Same situation. Same AI. A different you." : "A similar situation. Same AI. A different you.") : sameAll ? "Same choices as last time. That's honest data: try again after a week of real work in between." : "Your choices changed, though not clearly for the better here. Compare the two receipts to see why."}</p></div>`;
}
function drawGrowth() {
  if (!done()) return go("");
  const atts = S.get().attempts.filter(a => a.kind === "discovery" && a.done);
  show(`<section class="stage wide rise">
    <p class="kick">My Growth</p><h1>Where you are, honestly</h1>
    ${checker() ? `<a class="card" style="display:block;text-decoration:none" href="#/checker"><p class="lab">Earned achievement</p><p style="font-weight:800;font-size:20px;margin:0"><span class="badge ok">✓</span> ${esc(CONFIG.products.think.achievement)}</p><p class="small" style="margin:4px 0 0">Earned ${new Date(checker().at).toLocaleDateString()} by passing the ${esc(CONFIG.products.think.verb)} test${checker().preview ? " (preview, saved in this browser)" : ""}. Next: ${esc(CONFIG.products.create.achievement)}.</p></a>`
      : `<div class="card"><p class="lab">Earned achievement</p><p style="font-weight:800;font-size:20px;margin:0">None yet</p><p class="small" style="margin:4px 0 0">Achievements are earned by passing a simulator, never by the free discovery. Your first one is ${esc(CONFIG.products.think.achievement)}.</p></div>`}
    <h2 style="margin-top:30px">Your journey</h2>
    <div class="journey">${PRODUCT_ORDER.map((k, i) => { const p = CONFIG.products[k]; return `<div class="jstep ${(i === 0 && !checker()) || (i === 1 && checker()) ? "next" : ""}">${i === 0 && checker() ? `<span class="badge ok" style="float:right">✓</span>` : ""}<div class="v">${esc(p.verb)}</div><div class="t">${esc(p.title)}</div><div class="a">${esc(p.achievement)} · ${price(k)}</div></div>` }).join("")}</div>
    <p class="small">From answers, to tasks, to workflows, to outcomes: the work you can lead with AI grows at every step. Coming later: a free placement challenge, so experienced people can start further along.</p>
    <h2 style="margin-top:30px">Decision Receipts</h2>
    ${[...atts].reverse().map(a => { const r = buildReceipt(a.decisions); return `<a class="card" style="display:block;text-decoration:none" href="#/receipt/${a.id}"><span class="small">${new Date(a.finishedAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span><br><b>Discovery workday</b> · You ${r.you}, ${esc(SAM)} ${r.ai}<br><span class="muted">${esc(r.hidden.lead)}</span></a>` }).join("")}
    ${WEEK.filter(d => S.get().week?.days?.[d.id]?.done && d.id !== "fri").reverse().map(d => `<a class="card" style="display:block;text-decoration:none" href="#/day/${d.id}"><span class="small">${new Date(S.get().week.days[d.id].at).toLocaleDateString()}</span><br><b>${esc(CONFIG.products.think.verb)} · ${esc(d.day)}</b> · ${esc(d.title)}</a>`).join("")}
    ${formerSelf(atts)}
  </section>`, "growth");
}

/* ---------- My Toolkit ---------- */
function manualText() {
  const s = S.get(), ag = AGREEMENTS.filter(a => s.agreements[a.id]);
  return `# My AI Operating Manual\n\n## My working principles\n${s.manual.map(m => `- ${m.text}`).join("\n") || "- (none yet)"}\n\n## Instructions I give AI\n${s.manual.filter(m => m.instruction).map(m => `- "${m.instruction}"`).join("\n") || "- (none yet)"}\n\n## My verification checklist\n${s.week?.checklist ? CHECKLIST.map(c => `- ${c}`).join("\n") : "- (earn it in the Think week)"}\n\n## Working agreements with my AI assistant\n${ag.map(a => `- ${a.text}`).join("\n") || "- (none yet)"}\n\nMade with In Charge of AI, inchargeofai.com\n`;
}
function drawToolkit() {
  if (!done()) return go("");
  const s = S.get();
  show(`<section class="stage rise">
    <p class="kick"><a class="link" href="#/toolkit">← My Toolkit</a></p><h1>Your AI Operating Manual</h1>
    <p class="lede">The way you work with AI, in your own words. It grows with every workday, and you can use it with any AI tool.</p>
    ${wwKit().length ? `<div class="card"><h3>Saved from your week</h3>${wwKit().map(k => `<div class="mi"><div class="tx"><b>${esc(k.title)}</b><span style="display:block">${esc(k.text)}</span><span class="src">From: ${esc(WW.days.find(d => d.id === k.day)?.day || "")} · <a href="#/week/${k.day}">Back to the day</a></span></div><div class="ac"><button class="link" data-kc="${k.id}">Copy</button><button class="link" data-kf="${k.id}" aria-pressed="${!!k.fav}">${k.fav ? "★ Favourite" : "☆ Favourite"}</button></div></div>`).join("")}</div>` : ""}
    <div class="card"><h3>My working principles</h3>
      <div id="ml">${s.manual.length ? s.manual.map(m => `<div class="mi" data-id="${m.id}"><div class="tx">${esc(m.text)}${m.instruction ? `<span class="src">Say to AI: “${esc(m.instruction)}”</span>` : ""}<span class="src">From: ${esc(m.source)}</span></div><div class="ac">${m.instruction ? `<button class="ibtn" data-cp aria-label="Copy instruction">Copy</button>` : ""}<button class="ibtn" data-ed aria-label="Edit">Edit</button><button class="ibtn" data-rm aria-label="Remove">Remove</button></div></div>`).join("") : `<p class="muted" style="margin:8px 0">Nothing here yet. Save a lesson from your result, or write your own below.</p>`}</div>
      <form id="af" style="margin-top:14px"><label class="lab" for="nt">Add your own principle</label><input type="text" id="nt" maxlength="200" placeholder="For example: I decide what good looks like before I ask AI."><div class="actions" style="margin-top:10px"><button class="btn sm" type="submit">Add</button></div></form>
    </div>
    ${s.week?.checklist ? `<div class="card"><h3>My verification checklist</h3><ol style="margin:8px 0 0;padding-left:20px">${CHECKLIST.map(c => `<li style="margin:4px 0">${esc(c)}</li>`).join("")}</ol><div class="actions" style="margin-top:10px"><button class="btn ink sm" id="clc">Copy</button></div></div>` : ""}
    <div class="card"><h3>Working agreements with ${esc(SAM)}</h3><p class="small">Pick the agreements you want. In the coming workdays, ${esc(SAM)} will keep to them, and you can paste them into the AI tools you use at work.</p>
      ${AGREEMENTS.map(a => `<label class="toggle"><input type="checkbox" data-ag="${a.id}" ${s.agreements[a.id] ? "checked" : ""}><span>${esc(fill(a.text))}</span></label>`).join("")}</div>
    <div class="actions"><button class="btn" id="cpall">Copy my manual</button><button class="btn ghost" id="dl">Download as text</button></div>
  </section>`, "toolkit");
  $$("[data-kc]").forEach(b => b.addEventListener("click", () => copy(wwKit().find(k => k.id === b.dataset.kc).text)));
  $$("[data-kf]").forEach(b => b.addEventListener("click", () => { toggleFav(b.dataset.kf); drawToolkit() }));
  $("#af").addEventListener("submit", e => { e.preventDefault(); const v = $("#nt").value.trim(); if (!v) return $("#nt").focus(); S.update(s => s.manual.push({ id: S.uid(), cap: "own_" + S.uid(), text: v, source: "You", at: new Date().toISOString() })); track("sim_manual_add"); drawToolkit() });
  $$(".mi[data-id]").forEach(el => { const id = el.dataset.id, m = S.get().manual.find(x => x.id === id);
    el.querySelector("[data-cp]")?.addEventListener("click", () => copy(m.instruction));
    el.querySelector("[data-rm]").addEventListener("click", () => { S.update(s => s.manual = s.manual.filter(x => x.id !== id)); toast("Removed"); drawToolkit() });
    el.querySelector("[data-ed]").addEventListener("click", () => { el.querySelector(".tx").innerHTML = `<label class="sr" for="ed${id}">Edit principle</label><textarea id="ed${id}" rows="2" maxlength="200">${esc(m.text)}</textarea><div class="actions" style="margin-top:8px"><button class="btn sm" data-ok>Save</button><button class="link" data-cn>Cancel</button></div>`;
      const ta = el.querySelector("textarea"); ta.focus();
      el.querySelector("[data-ok]").addEventListener("click", () => { const v = ta.value.trim(); if (v) S.update(s => { s.manual.find(x => x.id === id).text = v }); drawToolkit() });
      el.querySelector("[data-cn]").addEventListener("click", drawToolkit) }) });
  $$("[data-ag]").forEach(c => c.addEventListener("change", () => { S.update(s => s.agreements[c.dataset.ag] = c.checked); track("sim_agreement", c.dataset.ag) }));
  $("#clc")?.addEventListener("click", () => copy(CHECKLIST.map((c, i) => `${i + 1}. ${c}`).join("\n")));
  $("#cpall").addEventListener("click", () => copy(manualText()));
  $("#dl").addEventListener("click", () => download("my-ai-operating-manual.md", manualText(), "text/markdown"));
}

/* ---------- Menu ---------- */
function privacy() {
  const s = S.get();
  openDialog(`<h2>Privacy and your data</h2>
    <p>In this preview everything you do stays in this browser. We count anonymous events (for example “moment 1 finished”) without names, ids or cookies.</p>
    <label class="toggle"><input type="checkbox" id="rc" ${s.prefs.research ? "checked" : ""}><span>I'm happy for my anonymous decisions to be used for research on how people work with AI, once that research program starts. <span class="small">Off by default. Nothing is shared in this version.</span></span></label>
    <div class="actions"><button class="btn ghost sm" id="ex">Download my data</button><button class="btn ghost sm" id="del">Delete all my data</button></div>
    <p class="small" id="dm" role="status"></p>`, d => {
    d.querySelector("#rc").addEventListener("change", e => { S.update(s => s.prefs.research = e.target.checked); track("sim_research", e.target.checked ? "on" : "off") });
    d.querySelector("#ex").addEventListener("click", () => download("in-charge-of-ai-my-data.json", S.exportJSON(), "application/json"));
    d.querySelector("#del").addEventListener("click", e => {
      if (e.target.dataset.sure) { S.wipe(); closeDialog(); toast("All your data is deleted"); go(""); return }
      e.target.dataset.sure = 1; e.target.textContent = "Yes, delete everything"; d.querySelector("#dm").textContent = "This removes your receipts, manual and settings from this browser. Press again to confirm.";
    });
  });
}
function aboutSam() {
  openDialog(`<h2>About ${esc(SAM)}</h2><p>${esc(SAM)} is a simulated AI colleague inside a learning environment. Every situation is written in advance and fictional. ${esc(SAM)} can't send emails, buy anything or touch real systems.</p>
    <p>${esc(SAM)} is sometimes right, sometimes wrong, and sometimes right about the wrong thing, just like real AI tools. You never know in advance which one you're facing.</p>
    <p class="small">Please don't type confidential or personal information about real people or your employer into the simulator.</p>`);
}
function howItWorks() {
  const p = CONFIG.products;
  openDialog(`<h2>How it works</h2>
    <ol class="how"><li><b>Play four everyday moments with ${esc(SAM)}.</b> Free, about two minutes, no sign up. ${esc(SAM)} is sometimes right and sometimes not, and you never know which in advance.</li>
    <li><b>See your Decision Receipt.</b> What you decided, what you handed over, and one thing you can use at work tomorrow.</li>
    <li><b>Practise in a simulated work week.</b> ${PRODUCT_ORDER.map(k => `${esc(p[k].verb)} (${price(k)})`).join(", ")}. Each one ends with a test, and achievements are earned by passing it, never bought.</li></ol>
    <p class="small">Simple enough for a beginner. Insightful enough for a CEO.</p>`);
}
function wireMenu() {
  const b = $("#menuBtn"), m = $("#menu");
  const close = () => { m.hidden = true; b.setAttribute("aria-expanded", "false") };
  b.addEventListener("click", e => { e.stopPropagation(); const open = m.hidden; m.hidden = !open; b.setAttribute("aria-expanded", String(open)); if (open) m.querySelector("a,button")?.focus() });
  document.addEventListener("click", e => { if (!m.hidden && !m.contains(e.target)) close() });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !m.hidden) { close(); b.focus() } });
  m.addEventListener("click", e => { if (e.target.closest("a")) return close(); const a = e.target.closest("[data-m]"); if (!a) return; close();
    ({ world: () => drawContexts(true), privacy, sam: aboutSam, acct: () => user ? logOut() : loginDialog() })[a.dataset.m]() });
}

/* ---------- Why this site? ---------- */
function drawWhy() {
  track("sim_why_view");
  show(`<section class="stage wide rise why">
    <p class="kick">Why this site?</p>
    <h1>As AI grows, so should <span class="ul">you.</span></h1>
    <p class="lede">We built In Charge of AI because the biggest risk of AI at work isn't that it takes your job. It's that it slowly takes your judgment, one accepted answer at a time.</p>

    <dl class="found">
      <div><dt>Our belief</dt><dd>Everyone deserves the opportunity to remain capable, confident and valuable in an AI powered world.</dd></div>
      <div><dt>Our approach</dt><dd>Practising realistic work situations, experiencing consequences and developing independent judgment.</dd></div>
      <div><dt>Our product</dt><dd>An interactive AI literacy simulator and a lifelong professional learning community.</dd></div>
      <div><dt>Our mission</dt><dd>Make AI literacy accessible to every working person.</dd></div>
      <div><dt>Our vision</dt><dd>A world where artificial intelligence strengthens human capability and agency.</dd></div>
    </dl>

    <h2>What is changing</h2>
    <div class="facts">
      <div class="card paper"><p class="big">#1</p><p>AI literacy is the skill employers say they need most, and the fastest growing one up to 2032.</p><p class="src">World Economic Forum, Future of Jobs Report 2027</p></div>
      <div class="card paper"><p class="big">53%</p><p>of employers see skills fading as people lean on AI. Only 29% are doing something about it.</p><p class="src">World Economic Forum, Future of Jobs Report 2027</p></div>
      <div class="card paper"><p class="big">47% vs 26%</p><p>People who let AI judge first repeated misleading advice 47% of the time. People who formed their own view first: 26%.</p><p class="src">Yan 2026, Frontiers in Psychology, 218 participants</p></div>
    </div>
    <p>And in Europe, the AI Act (Article 4) asks organizations that use AI to take measures for the AI literacy of their people. Most training answers that with tool courses. Knowing which button to press is the easy part.</p>

    <h2>What we mean by AI literacy</h2>
    <blockquote class="defn">AI literacy is the ability to understand purpose, apply human judgment and orchestrate artificial intelligence responsibly to create meaningful value within a broader system.</blockquote>
    <p>The real test in 2032 won't be whether you know how to use AI. It will be whether you know:</p>
    <ul class="test"><li>what to achieve</li><li>why it matters</li><li>what to delegate</li><li>what to challenge</li><li>what to remain accountable for</li></ul>
    <p>That isn't a technical skill. It's a work skill, and you already have the foundation: you understand your work. Your expertise is the starting point. AI is the multiplier.</p>

    <h2>Why a simulator</h2>
    <p>Judgment isn't learned by watching a video. It's learned by deciding, seeing what happens and trying again. So here you practise with ${esc(SAM)}, a simulated AI colleague who is sometimes right, sometimes wrong and sometimes right about the wrong thing. You never know which in advance, just like at work. You can make mistakes safely, replay a day and see how your choices add up.</p>
    <p class="small">Simple enough for a beginner. Insightful enough for a CEO.</p>

    <h2>The person behind it</h2>
    <div class="person">
      <img src="menno.jpg" width="160" height="160" alt="Portrait of Menno Olgers">
      <div><h3>Menno Olgers</h3><p class="muted">Founder of In Charge of AI. He brings together leadership, organizational culture and technology to explore what makes people and teams truly exceptional.</p>
        <ul class="proof"><li>Built and scaled international technology and operations capabilities to 300 employees, delivering €60 million in savings and €20 million in annual cost avoidance.</li>
        <li>Developing an enterprise AI literacy approach that goes beyond tools and training: culture, organizational systems, critical thinking and the preservation of human agency.</li>
        <li>International speaker for more than 10 years on people, technology and organizational transformation.</li></ul></div>
    </div>
    <blockquote class="quote2">“The greatest risk in the future of work is not that machines become more intelligent, but that humans become less so. AI literacy is not about teaching people to use artificial intelligence. It is about ensuring that artificial intelligence amplifies human intelligence rather than replaces it.”<cite>Menno Olgers</cite></blockquote>

    <div class="actions"><a class="btn" href="#/">${done() ? "Back to home" : `Meet ${esc(SAM)}, free`}</a><a class="link" href="for-employers.html">For employers</a></div>
  </section>`, "why");
}

/* ---------- Footer, router ---------- */
const footer = () => `<footer>You don't need to understand technology. You already understand your work. · <button class="link" style="font-size:13px" data-about>About ${esc(SAM)}</button></footer>`;
function go(h) { if (location.hash === "#/" + h || (!h && !location.hash)) route(); else location.hash = "#/" + h }
let lastR = "";
function route() {
  const parts = location.hash.replace(/^#\/?/, "").split("/"), [r, id] = parts;
  if (lastR === "toolkit" && r !== "toolkit" && tkGuard(location.hash)) return;
  lastR = r;
  closeDialog();
  if (r === "receipt") return drawReceipt(id);
  if (r === "result") return drawResult(id);
  if (r === "today") return profile() ? drawWeek() : (done() ? drawSetup() : go(""));
  if (r === "setup") return drawSetup();
  if (r === "week") return drawWeek(id);
  if (r === "round") return playRound(id, location.hash.split("/")[3]);
  if (r === "done") return drawDayDone(id);
  if (r === "unlock") return drawUnlock();
  if (r === "growth") return drawGrowth();
  if (r === "toolkit") return done() ? drawTK(parts.slice(1)) : go("");
  if (r === "manual") return drawToolkit();
  if (r === "think" || r === "play") return go(profile() ? "week" : "setup");
  if (r === "day") return drawDayReceipt(id);
  if (r === "checker") return drawChecker();
  if (r === "create-preview") return drawCreatePreview();
  if (r === "paid") return drawPaid(id);
  if (r === "why") return drawWhy();
  if (r === "discover" || !done()) { if (run) return drawMoment(); return startDiscovery(r === "discover" && done()) }
  run = null; // leaving a replay half way: home wins
  return drawHome();
}
document.addEventListener("click", e => { if (e.target.closest("[data-about]")) aboutSam() });
S.load(); if (/[?&]preview=1\b/.test(location.search)) S.update(s => s.preview = true);
initWeek({ show, track, go }); initWW({ show, track, go, buy }); initTK({ show, track, go }); setArt(b => badgeArt(b, 150)); wireMenu();
$(".logo").addEventListener("click", e => { e.preventDefault(); if (done()) run = null; if (location.hash === "#/" || !location.hash) route(); else location.hash = "#/" });
$("#howBtn").addEventListener("click", howItWorks); $("#signBtn").addEventListener("click", () => user ? logOut() : loginDialog()); $("#aboutSamBtn").textContent = `About ${SAM}`;
window.addEventListener("hashchange", route);
track("sim_view");
route();
if (sb) { refreshAccess().then(() => { if (S.get().entitlements && Object.keys(S.get().entitlements).length) route() }); sb.auth.onAuthStateChange((ev, session) => { if (ev === "SIGNED_IN") refreshAccess(); if (ev === "SIGNED_OUT") { user = null; acctLabels() } }) }
