// In Charge of AI, the Human Agency Simulator. Phase 1: free discovery, Sam, Decision Receipt, Today, My Growth, My Toolkit.
import { CONFIG, PRODUCT_ORDER, price } from "./config.js";
import { CONTEXTS } from "./content/contexts.js";
import { DISCOVERY, LEARN } from "./content/discovery.js";
import { AGREEMENTS } from "./content/toolkit.js";
import { initWeek, startDay, drawDayReceipt, drawChecker, drawCreatePreview, dayState, nextDay, checker, owns, previewAccess, WEEK } from "./week.js";
import { CHECKLIST } from "./content/think.js";
import { resolveMoment, buildReceipt, fill } from "./engine.js";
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
async function refreshAccess() {
  if (!sb) return;
  const { data: { session } } = await sb.auth.getSession(); user = session?.user || null;
  $("#acctBtn").textContent = user ? "Log out" : "Log in";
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
  $("#pm").textContent = ok ? "Your week is ready. Your access stays yours; the achievement you earn by passing Friday." : "Your payment is in, but access is taking longer than usual. Refresh this page in a minute, or email us and we'll sort it out.";
  if (ok) $("#pm").insertAdjacentHTML("afterend", `<div class="actions"><a class="btn" href="#/think">Go to my week</a></div>`);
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
function startDiscovery(replay = false) {
  run = { id: S.uid(), kind: "discovery", startedAt: new Date().toISOString(), contexts: [...S.get().contexts], decisions: [], i: 0, replay };
  track("sim_start", replay ? "replay" : "first");
  drawMoment();
}
function drawMoment() {
  const sc = DISCOVERY[run.i], m = resolveMoment(sc, S.get().contexts);
  run.m = m; run.goal = null;
  const first = run.i === 0 && !run.replay;
  if (first) return drawLanding(m);
  const head = `<div class="kick">${steps(DISCOVERY.length, run.i)}<span>${run.i === 0 ? "Free · 2 minutes · no sign up" : `Moment ${run.i + 1} of ${DISCOVERY.length}`}</span></div>
    ${first ? `<h1>${esc(m.kicker)}</h1>` : `<h2>${esc(m.kicker)}</h2>`}
    <p class="situ">${esc(m.setup)}</p>`;
  const body = m.think
    ? `<div id="think"><p class="lab">${esc(m.think.prompt)}</p><div class="choices" role="group" aria-label="Your goal">${m.think.goals.map(g => `<button class="choice" data-goal="${g.id}" aria-pressed="false"><span class="tick" aria-hidden="true"></span>${esc(g.label)}</button>`).join("")}</div></div><div id="samzone"></div>`
    : samZone(m);
  show(`<section class="stage rise">${head}${body}<div id="out" aria-live="polite"></div></section>${first ? footer() : ""}`, "discover", run.i > 0 || run.replay);
  if (m.think) $$("[data-goal]").forEach(b => b.addEventListener("click", () => {
    if (run.goal) return; run.goal = m.think.goals.find(g => g.id === b.dataset.goal);
    b.setAttribute("aria-pressed", "true"); b.parentElement.classList.add("locked");
    $("#samzone").innerHTML = `<div class="fade">${samZone(m)}</div>`; wireChoices(m);
    $("#samzone").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }));
  else wireChoices(m);
}
/* The landing page is the first moment: no start button, Sam's draft and two equal answers. */
const bodyHTML = b => (Array.isArray(b) ? b : [b]).map(x => `<p class="body">${esc(x)}</p>`).join("");
const diffHTML = d => d ? `<p class="diff">“${esc(d.before)}<del>${esc(d.del)}</del> <ins>${esc(d.ins)}</ins>${esc(d.after)}”</p>` : "";
const factHTML = m => m.fact ? `<div class="fact">${ICONS[m.fact.icon] || ""}<span>${esc(m.fact.text)}</span></div>` : "";
const draftHTML = m => `<div class="draft"><div class="dl2">${samIcon(34)}<b>${esc(SAM)}'s draft</b></div><p class="q">“${esc(m.sam)}”</p></div>`;
function drawLanding(m) {
  const n = DISCOVERY.length;
  show(`<section class="landing"><div class="lwrap">
    <div class="lhero"><h1>Meet <span class="ul">${esc(SAM)}.</span><br>Your AI colleague.</h1>
      <p class="lede">Practise working with AI in a few everyday situations. You decide what happens next.</p>
      <img class="illu" src="simulator/img/sam-desk.webp" width="747" height="465" alt="A smiling woman in a yellow sweater at her laptop, with ${esc(SAM)}'s yellow speech bubble next to her."></div>
    <div class="lright"><div class="lcard" id="lcard" aria-live="polite">
      <div class="lmeta">${ICONS.clock}<b>${esc(m.clock || "Monday")}</b><span class="lsteps"><span>1 of ${n}</span><span class="dots" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("")}</span></span></div>
      <div id="lbody"><h2>${esc(m.kicker)}</h2><p class="situ">${esc(m.setup)}</p>${factHTML(m)}${draftHTML(m)}
        <div class="choices lchoices" role="group" aria-label="Your decision">${m.options.map(o => `<button class="choice c-center" data-opt="${o.id}">${esc(o.label)}</button>`).join("")}</div></div>
    </div>
    <p class="lfoot">${ICONS.lock}<span>Free · 2 minutes · No sign up</span></p></div>
  </div></section>`, "discover", false);
  $$("#lbody [data-opt]").forEach(b => b.addEventListener("click", () => {
    if (run.decisions[0]) return;
    const o = m.options.find(x => x.id === b.dataset.opt);
    run.decisions[0] = { id: m.id, version: m.version, variant: m.variant, capability: m.capability, category: m.category, choice: o.id, label: o.label, q: o.q, agency: o.agency, goal: null, at: new Date().toISOString() };
    track("sim_choice", `${m.id}_${o.id}`);
    const body = $("#lbody"), swap = () => {
      body.innerHTML = `<div class="lout"><h2>${esc(o.head)}</h2>${diffHTML(o.diff)}${bodyHTML(o.body)}<div class="insight big">${esc(m.insight)}</div>
        <div class="actions"><button class="btn" id="next">Next moment</button></div></div>`;
      body.classList.remove("leaving"); body.classList.add("arriving");
      const h = body.querySelector("h2"); h.tabIndex = -1; h.focus({ preventScroll: true });
      if (innerWidth < 900) $("#lcard").scrollIntoView({ behavior: "smooth", block: "start" });
      $("#next").addEventListener("click", () => { if (!S.get().contextsAsked) return drawContexts(); run.i++; drawMoment() });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
    body.classList.add("leaving"); setTimeout(swap, 260);
  }));
}
const samZone = m => `${factHTML(m)}${m.draft ? draftHTML(m) : samCard(m.sam, tableHTML(m.table))}<div class="choices ${m.options.length === 2 ? "two" : ""}" role="group" aria-label="Your decision">${m.options.map(o => `<button class="choice" data-opt="${o.id}" aria-pressed="false"><span class="tick" aria-hidden="true"></span>${esc(o.label)}</button>`).join("")}</div>`;
function wireChoices(m) {
  $$("[data-opt]").forEach(b => b.addEventListener("click", () => {
    if (run.decisions[run.i]) return;
    const o = m.options.find(x => x.id === b.dataset.opt);
    b.setAttribute("aria-pressed", "true"); b.parentElement.classList.add("locked");
    run.decisions[run.i] = { id: m.id, version: m.version, variant: m.variant, capability: m.capability, category: m.category, choice: o.id, label: o.label, q: o.q, agency: o.agency,
      goal: run.goal ? { label: run.goal.label, real: run.goal.real } : null, at: new Date().toISOString() };
    track("sim_choice", `${m.id}_${o.id}`);
    const lastOne = run.i === DISCOVERY.length - 1;
    const pre = run.goal ? (run.goal.real ? `<p class="small">${o.q === "good" ? `You named the real goal before ${esc(SAM)} spoke, and made sure ${esc(SAM)} knew it.` : `You named the real goal before ${esc(SAM)} spoke, then let ${esc(SAM)} work on a different one.`}</p>` : `<p class="small">You picked “${esc(run.goal.label)}”. Worth asking: is that the goal, or a way to get there?</p>`) : "";
    $("#out").innerHTML = `<div class="out rise">${pre}<h2>${esc(o.head)}</h2>${diffHTML(o.diff)}${bodyHTML(o.body)}<div class="insight"><small>Insight</small>${esc(m.insight)}</div>
      <div class="actions"><button class="btn" id="next">${lastOne ? "See your Decision Receipt" : "Next moment"}</button></div></div>`;
    $("#next").addEventListener("click", () => {
      if (run.i === 0 && !S.get().contextsAsked) return drawContexts();
      if (lastOne) return finishDiscovery();
      run.i++; drawMoment();
    });
    $("#out").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }));
}
function drawContexts(fromMenu = false) {
  const sel = new Set(S.get().contexts);
  const html = `<section class="stage rise"><p class="kick">${fromMenu ? "Your working world" : "One quick question"}</p><h2>What does your working day look like?</h2>
    <p class="lede">Pick any that fit. ${esc(SAM)} will use situations from your kind of work.</p>
    <div class="chips" role="group" aria-label="Your working day">${CONTEXTS.map(c => `<button class="choice" data-ctx="${c.id}" aria-pressed="${sel.has(c.id)}"><span class="tick" aria-hidden="true"></span><span>${esc(c.label)}<small>${esc(c.hint)}</small></span></button>`).join("")}</div>
    <p class="small">No company details needed. You can change this any time from the menu.</p>
    <div class="actions"><button class="btn" id="ctxGo">Continue</button><button class="link" id="ctxSkip">Skip for now</button></div></section>`;
  show(html, fromMenu ? "" : "discover");
  $$("[data-ctx]").forEach(b => b.addEventListener("click", () => { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); on ? sel.add(b.dataset.ctx) : sel.delete(b.dataset.ctx) }));
  const go = skip => {
    const order = CONTEXTS.map(c => c.id).filter(id => sel.has(id));
    S.update(s => { s.contexts = skip ? s.contexts : order; s.contextsAsked = true });
    track("sim_ctx", skip ? "skip" : (order.join("_") || "none"));
    if (fromMenu || !run) { toast("Saved"); return route() }
    run.contexts = [...S.get().contexts]; run.i++; drawMoment();
  };
  $("#ctxGo").addEventListener("click", () => go(false));
  $("#ctxSkip").addEventListener("click", () => go(true));
}
function finishDiscovery() {
  const r = buildReceipt(run.decisions);
  const att = { id: run.id, kind: "discovery", startedAt: run.startedAt, finishedAt: new Date().toISOString(), contexts: run.contexts, done: true,
    decisions: run.decisions, pattern: r.tendencies.pattern, focus: r.focus };
  S.update(s => s.attempts.push(att));
  track("sim_done", r.tendencies.pattern);
  run = null;
  location.hash = "#/receipt/" + att.id;
}

/* ---------- Decision Receipt ---------- */
function drawReceipt(id) {
  const att = S.get().attempts.find(a => a.id === id) || S.lastAttempt("discovery");
  if (!att) return go("");
  const r = buildReceipt(att.decisions);
  const date = new Date(att.finishedAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
  show(`<section class="stage rise">
    <p class="kick">Your first workday with ${esc(SAM)}</p><h1>Your Decision Receipt</h1>
    <p class="lede">Who did what today. Some of it you chose to hand over. Some of it you may not have noticed.</p>
    <div class="receipt" role="table" aria-label="Decision Receipt">
      <div class="rh" role="row"><b role="columnheader">Today's work</b><span class="small" role="columnheader">${esc(date)}</span></div>
      ${r.lines.map(l => `<div class="rl" role="row"><span role="cell">${esc(l.task)}</span><span class="who" role="cell">${whoChip(l.who)}</span></div>`).join("")}
      <div class="rt"><span>You: ${r.you}</span><span>${esc(SAM)}: ${r.ai}</span></div>
    </div>
    <div class="card soft rise" style="animation-delay:.25s"><p class="lab">${esc(r.hidden.lead)}</p><p style="font-weight:700;font-size:19px;margin:0">${esc(r.hidden.text)}</p></div>
    <details><summary>What was really going on</summary><div class="dl">
      ${r.reveal.map((x, k) => `<div><b>Moment ${k + 1}.</b> ${esc(x.category)} You chose: “${esc(x.chose)}”.</div>`).join("")}
      <p class="small" style="margin:6px 0 0">You never knew in advance which kind of moment you were in. That's how real work feels too. Good decisions are about how you decided, not only how it turned out.</p>
    </div></details>
    <div class="actions"><a class="btn" href="#/result/${att.id}">See what this says about how you work</a></div>
  </section>`, "growth");
}

/* ---------- Free result: habits, not levels ---------- */
function drawResult(id) {
  const att = S.get().attempts.find(a => a.id === id) || S.lastAttempt("discovery");
  if (!att) return go("");
  const r = buildReceipt(att.decisions), t = r.tendencies;
  const saved = S.get().manual.some(m => m.cap === r.focus);
  const think = CONFIG.products.think;
  show(`<section class="stage rise">
    <p class="kick">How you work with AI today</p><h1 class="h-read">${esc(t.headline)}</h1>
    ${t.strengths.length ? `<div class="card"><p class="lab">What we saw you do well</p>${t.strengths.map(s => `<p style="margin:6px 0;font-weight:700">✓ ${esc(s.text)}</p>`).join("")}</div>` : ""}
    ${t.blind.length ? `<div class="card"><p class="lab">A possible blind spot</p><p style="margin:6px 0;font-weight:700">${esc(t.blind[0].text)}</p>${t.blind.length > 1 ? `<p class="small" style="margin:0">And ${t.blind.length - 1} more moment${t.blind.length > 2 ? "s" : ""} worth a second look.</p>` : ""}</div>` : ""}
    <div class="trio">
      <div class="card paper"><p class="lab">What you discovered</p><p style="margin:0">${esc(r.discovered)}</p></div>
      <div class="card paper"><p class="lab">What you can do differently</p><p style="margin:0">${esc(r.doNext)}</p></div>
      <div class="card soft"><p class="lab">What you can use tomorrow</p><p style="margin:0 0 4px">Say this to any AI tool you use:</p><div class="quote">“${esc(r.tomorrow)}”</div>
        <div class="actions" style="margin-top:6px"><button class="btn ink sm" id="cp">Copy</button><button class="btn ghost sm" id="sv" ${saved ? "disabled" : ""}>${saved ? "In your toolkit" : "Save to my AI Operating Manual"}</button></div></div>
    </div>
    <p class="small">This is a first read of four moments, not a level or a certificate. Achievements in In Charge of AI are earned by showing what you can do in the simulator, never by a free check.</p>
    <h2 style="margin-top:36px">Your next workday</h2>
    <div class="card"><p class="lab">${esc(think.verb)} · ${esc(think.achievement)} achievement after you pass</p><h3>${esc(think.title)}</h3>
      <p class="muted">A five day working week with ${esc(SAM)}, about five minutes a day. You'll meet answers that are right, answers that are wrong, and answers that solve the wrong problem.</p>
      <div class="actions" style="margin-top:12px"><a class="btn" href="#/think">See the week</a><span class="small">${price("think")} one time, when payments open</span></div></div>
    <div class="actions"><button class="link" id="again">Replay with a different choice</button><a class="link" href="#/today">Go to Today</a></div>
  </section>`, "growth");
  $("#cp").addEventListener("click", () => { copy(r.tomorrow); track("sim_copy", r.focus) });
  $("#sv").addEventListener("click", e => { saveLesson(r.focus, "Discovery"); e.target.textContent = "In your toolkit"; e.target.disabled = true });
  $("#again").addEventListener("click", () => startDiscovery(true));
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
    <p class="kick">My Toolkit</p><h1>Your AI Operating Manual</h1>
    <p class="lede">The way you work with AI, in your own words. It grows with every workday, and you can use it with any AI tool.</p>
    <div class="card"><h3>My working principles</h3>
      <div id="ml">${s.manual.length ? s.manual.map(m => `<div class="mi" data-id="${m.id}"><div class="tx">${esc(m.text)}${m.instruction ? `<span class="src">Say to AI: “${esc(m.instruction)}”</span>` : ""}<span class="src">From: ${esc(m.source)}</span></div><div class="ac">${m.instruction ? `<button class="ibtn" data-cp aria-label="Copy instruction">Copy</button>` : ""}<button class="ibtn" data-ed aria-label="Edit">Edit</button><button class="ibtn" data-rm aria-label="Remove">Remove</button></div></div>`).join("") : `<p class="muted" style="margin:8px 0">Nothing here yet. Save a lesson from your result, or write your own below.</p>`}</div>
      <form id="af" style="margin-top:14px"><label class="lab" for="nt">Add your own principle</label><input type="text" id="nt" maxlength="200" placeholder="For example: I decide what good looks like before I ask AI."><div class="actions" style="margin-top:10px"><button class="btn sm" type="submit">Add</button></div></form>
    </div>
    ${s.week?.checklist ? `<div class="card"><h3>My verification checklist</h3><ol style="margin:8px 0 0;padding-left:20px">${CHECKLIST.map(c => `<li style="margin:4px 0">${esc(c)}</li>`).join("")}</ol><div class="actions" style="margin-top:10px"><button class="btn ink sm" id="clc">Copy</button></div></div>` : ""}
    <div class="card"><h3>Working agreements with ${esc(SAM)}</h3><p class="small">Pick the agreements you want. In the coming workdays, ${esc(SAM)} will keep to them, and you can paste them into the AI tools you use at work.</p>
      ${AGREEMENTS.map(a => `<label class="toggle"><input type="checkbox" data-ag="${a.id}" ${s.agreements[a.id] ? "checked" : ""}><span>${esc(fill(a.text))}</span></label>`).join("")}</div>
    <div class="actions"><button class="btn" id="cpall">Copy my manual</button><button class="btn ghost" id="dl">Download as text</button></div>
  </section>`, "toolkit");
  $("#af").addEventListener("submit", e => { e.preventDefault(); const v = $("#nt").value.trim(); if (!v) return $("#nt").focus(); S.update(s => s.manual.push({ id: S.uid(), cap: "own_" + S.uid(), text: v, source: "You", at: new Date().toISOString() })); track("sim_manual_add"); drawToolkit() });
  $$(".mi").forEach(el => { const id = el.dataset.id, m = S.get().manual.find(x => x.id === id);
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
  m.addEventListener("click", e => { const a = e.target.closest("[data-m]"); if (!a) return; close();
    ({ world: () => drawContexts(true), privacy, sam: aboutSam, acct: async () => { if (user) { await sb.auth.signOut(); user = null; $("#acctBtn").textContent = "Log in"; toast("Logged out") } else loginDialog() } })[a.dataset.m]() });
}

/* ---------- Footer, router ---------- */
const footer = () => `<footer>You don't need to understand technology. You already understand your work. · <button class="link" style="font-size:13px" data-about>About ${esc(SAM)}</button></footer>`;
function go(h) { if (location.hash === "#/" + h || (!h && !location.hash)) route(); else location.hash = "#/" + h }
function route() {
  closeDialog();
  const [r, id] = location.hash.replace(/^#\/?/, "").split("/");
  if (r === "receipt") return drawReceipt(id);
  if (r === "result") return drawResult(id);
  if (r === "today") return drawToday();
  if (r === "growth") return drawGrowth();
  if (r === "toolkit") return drawToolkit();
  if (r === "think") return drawThink();
  if (r === "play") return startDay(id);
  if (r === "day") return drawDayReceipt(id);
  if (r === "checker") return drawChecker();
  if (r === "create-preview") return drawCreatePreview();
  if (r === "paid") return drawPaid(id);
  if (r === "discover" || !done()) { if (run) return drawMoment(); return startDiscovery(r === "discover" && done()) }
  return drawToday();
}
document.addEventListener("click", e => { if (e.target.closest("[data-about]")) aboutSam() });
S.load(); if (/[?&]preview=1\b/.test(location.search)) S.update(s => s.preview = true);
initWeek({ show, track, go }); wireMenu();
$("#howBtn").addEventListener("click", howItWorks); $("#signBtn").addEventListener("click", () => user ? toast("You're logged in") : loginDialog()); $("#aboutSamBtn").textContent = `About ${SAM}`;
window.addEventListener("hashchange", route);
track("sim_view");
route();
if (sb) { refreshAccess().then(() => { if (S.get().entitlements && Object.keys(S.get().entitlements).length) route() }); sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_IN") refreshAccess() }) }
