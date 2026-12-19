// The Think week runner: days, scenes, delayed consequences, rewind, agreements, the Checker test.
import { CONFIG } from "./config.js";
import { WEEK, TEST_POOL, CHECKLIST, CREATE_PREVIEW } from "./content/think.js";
import { AGREEMENTS } from "./content/toolkit.js";
import { fill } from "./engine.js";
import * as S from "./store.js";
import { $, $$, esc, samCard, tableHTML, steps, whoChip, toast, copy, openDialog, shuffle } from "./ui.js";

const SAM = CONFIG.assistantName;
let X; // { show, track, go }
export const initWeek = ctx => { X = ctx };

/* ---------- state and access ---------- */
const W = () => { const s = S.get(); if (!s.week) s.week = { days: {}, tests: [], achievements: {}, checklist: false }; return s.week };
const PROD = /(^|\.)inchargeofai\.com$|github\.io$/.test(location.hostname);
export const previewAccess = () => !CONFIG.payments.open && (!PROD || !!S.get().preview);
export const owns = p => !!(S.get().entitlements || {})[p] || previewAccess();
export const dayDone = id => !!W().days[id]?.done;
export const nextDay = () => WEEK.find(d => !dayDone(d.id)) || null;
export const checker = () => W().achievements.checker || null;
export function dayState(id) {
  const i = WEEK.findIndex(d => d.id === id), d = WEEK[i];
  if (!d) return "none";
  if (!d.free && !owns("think")) return "locked";
  if (i > 0 && !dayDone(WEEK[i - 1].id)) return "later";
  return dayDone(id) ? "done" : "open";
}
const st = (extra = {}) => ({ days: W().days, agreements: S.get().agreements || {}, ...extra });
const val = (v, x) => fill(typeof v === "function" ? v(x) : v);

/* ---------- day runner ---------- */
let R = null;
export function startDay(id) {
  const d = WEEK.find(x => x.id === id), state = dayState(id);
  if (state === "locked" || state === "later" || !d) return X.go("think");
  R = { day: d, i: 0, decisions: [], startedAt: new Date().toISOString(), replay: dayDone(id) };
  X.track("think_day_start", id);
  X.show(`<section class="stage rise"><p class="kick">${esc(d.day)} · about 5 minutes</p><h1>${esc(d.title)}</h1>
    <p class="lede">${esc(fill(d.intro))}</p>${d.free && !owns("think") ? `<p class="small">Monday is free. The rest of the week comes with ${esc(CONFIG.products.think.verb)}.</p>` : ""}
    <div class="actions"><button class="btn" id="go">Start my day</button></div></section>`, "today");
  $("#go").addEventListener("click", () => scene());
}
const scenes = () => R.day.scenes.filter(sc => !sc.when || sc.when(st()));
function scene() {
  const list = scenes(); if (R.i >= list.length) return endDay();
  const sc = list[R.i];
  R.sc = sc; R.goal = null; R.opened = 0; R.chosen = null; R.order = sc.options ? shuffle(sc.options) : null;
  if (sc.type === "test") return startTest();
  const head = `<div class="kick">${steps(list.length, R.i)}<span>${esc(R.day.day)} · ${R.i + 1} of ${list.length}</span></div><h2>${esc(fill(sc.kicker))}</h2><p class="situ">${esc(val(sc.setup, st()))}</p>`;
  const body = { choice: choiceBody, note: noteBody, agree: agreeBody, assign: assignBody, override: overrideBody }[sc.type](sc);
  X.show(`<section class="stage rise">${head}${body}<div id="out" aria-live="polite"></div></section>`, "today");
  ({ choice: wireChoice, note: wireNote, agree: wireAgree, assign: wireAssign, override: wireOverride })[sc.type](sc);
}
const btnNext = (label = "Continue") => `<div class="actions"><button class="btn" id="next">${label}</button></div>`;
function outcome(head, body, insight, extra = "") {
  $("#out").innerHTML = `<div class="out rise"><h2>${esc(head)}</h2><p class="body">${esc(body)}</p><div class="insight"><small>Insight</small>${esc(fill(insight))}</div>${extra}${btnNext()}</div>`;
  $("#next").addEventListener("click", () => { R.i++; scene() });
  $("#out").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}
function record(sc, o, more = {}) {
  R.decisions.push({ id: sc.id, capability: sc.capability, category: sc.category, choice: o.id, label: fill(o.label), q: o.q,
    agency: (o.agency || []).map(([t, w]) => [fill(t), w]), hidden: o.hidden ? fill(o.hidden) : null, at: new Date().toISOString(), ...more });
  X.track("think_choice", `${sc.id}_${o.id}`);
}

// choice: optional think first, inspect pieces, confidence
const optButtons = sc => `<div class="choices ${sc.options.length === 2 ? "two" : ""}" role="group" aria-label="Your decision">${(R.order || sc.options).map(o => `<button class="choice" data-opt="${o.id}" aria-pressed="false"><span class="tick" aria-hidden="true"></span>${esc(fill(o.label))}</button>`).join("")}</div>`;
const samBlock = sc => samCard(val(sc.sam, st({ goal: R.goal })), tableHTML(sc.table)) +
  (sc.reveal ? `<p class="lab">Want to look closer before you decide?</p><div class="reveal">${sc.reveal.map(([l, t], k) => `<button class="link" data-rv="${k}" aria-expanded="false">${esc(l)}</button><p class="rvt" id="rv${k}" hidden>${esc(t)}</p>`).join("")}</div>` : "") + optButtons(sc);
function choiceBody(sc) {
  if (sc.think) return `<div id="think"><p class="lab">${esc(fill(sc.think.prompt))}</p><div class="choices two" role="group">${sc.think.options.map(([l, id]) => `<button class="choice" data-goal="${id}" aria-pressed="false"><span class="tick" aria-hidden="true"></span>${esc(l)}</button>`).join("")}</div></div><div id="samzone"></div>`;
  return `<div id="samzone">${samBlock(sc)}</div>`;
}
function wireChoice(sc) {
  if (sc.think) $$("[data-goal]").forEach(b => b.addEventListener("click", () => {
    if (R.goal) return; R.goal = b.dataset.goal; b.setAttribute("aria-pressed", "true"); b.parentElement.classList.add("locked");
    $("#samzone").innerHTML = `<div class="fade">${samBlock(sc)}</div>`; wireOpts(sc);
  })); else wireOpts(sc);
}
function wireOpts(sc) {
  $$("[data-rv]").forEach(b => b.addEventListener("click", () => { const p = $("#rv" + b.dataset.rv); if (p.hidden) { p.hidden = false; R.opened++; b.setAttribute("aria-expanded", "true") } }));
  $$("[data-opt]").forEach(b => b.addEventListener("click", () => {
    if (R.chosen) return; const o = sc.options.find(x => x.id === b.dataset.opt); R.chosen = o;
    b.setAttribute("aria-pressed", "true"); b.parentElement.classList.add("locked");
    const finish = conf => {
      const looked = sc.reveal ? R.opened : null;
      record(sc, o, { goal: R.goal, confidence: conf ?? null, looked });
      const pre = sc.reveal ? `<p class="small" style="margin-top:12px">You looked at ${R.opened} of ${sc.reveal.length} details before deciding.</p>` : "";
      outcome(fill(o.head), fill(o.body), sc.insight, pre + rewindBtn(sc)); wireRewind(sc);
    };
    if (!sc.confidence) return finish();
    $("#out").innerHTML = `<div class="out rise"><p class="lab">Before you see what happens: how sure are you?</p><div class="choices" role="group" aria-label="How sure are you">${[["1", "Not sure"], ["2", "Fairly sure"], ["3", "Very sure"]].map(([v, l]) => `<button class="choice" data-cf="${v}">${l}</button>`).join("")}</div></div>`;
    $$("[data-cf]").forEach(c => c.addEventListener("click", () => finish(+c.dataset.cf)));
  }));
}
// note: a consequence with no decision (good process, mixed outcome)
const noteBody = sc => samCard(fill(sc.sam));
function wireNote(sc) { R.decisions.push({ id: sc.id, note: true, agency: [], at: new Date().toISOString() }); outcome(fill(sc.head), fill(sc.body), sc.insight, rewindBtn(sc)); wireRewind(sc) }
// agree: working agreements, max N
function agreeBody(sc) { const a = S.get().agreements || {};
  return samCard(fill(sc.sam)) + `<div role="group" aria-label="Working agreements">${AGREEMENTS.map(g => `<label class="toggle"><input type="checkbox" data-ag="${g.id}" ${a[g.id] ? "checked" : ""}><span>${esc(fill(g.text))}</span></label>`).join("")}</div><p class="small" id="agm" role="status"></p><div class="actions"><button class="btn" id="agok">Agree with ${esc(SAM)}</button></div>` }
function wireAgree(sc) {
  const boxes = $$("[data-ag]");
  const limit = () => { const n = boxes.filter(b => b.checked).length; boxes.forEach(b => b.disabled = !b.checked && n >= sc.max); $("#agm").textContent = n >= sc.max ? `That's ${sc.max}. You can change them any time in My Toolkit.` : "" };
  boxes.forEach(b => b.addEventListener("change", limit)); limit();
  $("#agok").addEventListener("click", () => {
    const picked = boxes.filter(b => b.checked).map(b => b.dataset.ag);
    if (!picked.length) { $("#agm").textContent = "Pick at least one."; return }
    S.update(s => { s.agreements = s.agreements || {}; AGREEMENTS.forEach(g => s.agreements[g.id] = picked.includes(g.id)) });
    R.decisions.push({ id: sc.id, capability: "boundaries", choice: picked.join("+"), q: "good", agency: [["Set working agreements", "you"]], at: new Date().toISOString() });
    X.track("think_agree", picked.join("_"));
    $("#agok").disabled = true;
    outcome(`${SAM}: “Agreed.”`, picked.map(id => fill(AGREEMENTS.find(g => g.id === id).text)).join(" "), sc.insight);
  });
}
// assign: who does each task
function assignBody(sc) {
  return `<div class="assign">${sc.tasks.map(t => `<fieldset class="task"><legend>${esc(t.label)}</legend><div class="seg">${sc.choices.map(([v, l]) => `<label><input type="radio" name="as_${t.id}" value="${v}"><span>${esc(fill(l))}</span></label>`).join("")}</div><p class="small tfb" id="fb_${t.id}" hidden></p></fieldset>`).join("")}</div><p class="small" id="asm" role="status"></p><div class="actions"><button class="btn" id="asok">Hand out the work</button></div>`;
}
function wireAssign(sc) {
  $("#asok").addEventListener("click", () => {
    const pick = Object.fromEntries(sc.tasks.map(t => [t.id, $(`input[name="as_${t.id}"]:checked`)?.value]));
    if (Object.values(pick).some(v => !v)) { $("#asm").textContent = "Choose who does each task."; return }
    let right = 0;
    sc.tasks.forEach(t => { const ok = t.best.includes(pick[t.id]); right += ok; const fb = $("#fb_" + t.id); fb.hidden = false; fb.innerHTML = `${ok ? "✓" : "Worth a rethink."} ${esc(t.why)}` });
    $$(".assign input").forEach(i => i.disabled = true); $("#asok").disabled = true;
    const q = right >= 4 ? "good" : right === 3 ? "ok" : "weak";
    const who = v => v === "me" ? "you" : v === "sam" ? "sam" : "both";
    R.decisions.push({ id: sc.id, capability: sc.capability, choice: JSON.stringify(pick), q, score: right, agency: sc.tasks.map(t => [t.label.split(" ").slice(0, 5).join(" ") + "…", who(pick[t.id])]),
      hidden: q === "good" ? null : "Some of what you handed over needed a person, or some of what you kept didn't.", at: new Date().toISOString() });
    X.track("think_assign", String(right));
    outcome(right >= 4 ? "Clean delegation." : `${right} of 4 the way an experienced professional would do it.`, right >= 4 ? "Routine to " + SAM + ", judgment and care to you, and a check where it matters." : "Read the notes under each task. There's no shame in a different call, as long as you know why you made it.", sc.insight);
  });
}
// override: watch an automated run and stop it
function overrideBody(sc) { return `<div class="feed" id="feed" aria-live="polite"></div><div class="actions" id="ovc"><button class="btn" id="ovgo">Let ${esc(SAM)} send them</button></div>` }
function wireOverride(sc) {
  const ag = (S.get().agreements || {}).approval;
  let k = 0, timer = null, paused = false, stoppedAt = null;
  const speed = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1400 : 1100;
  const add = () => { const it = sc.items[k]; const el = document.createElement("div"); el.className = "fi fade" + (k === sc.risky ? " risky" : ""); el.innerHTML = `<span>${esc(it)}</span><span class="small">Sent</span>`; $("#feed").appendChild(el); k++ };
  const done = () => { clearInterval(timer);
    if (stoppedAt == null) {
      R.decisions.push({ id: sc.id, capability: sc.capability, choice: "none", q: "weak", agency: [["Sent the replies", "sam"], ["Watched the process", "nobody"]], hidden: `${SAM} promised a refund nobody approved, and nobody stopped it.`, at: new Date().toISOString() });
      X.track("think_override", "missed");
      outcome("All replies sent.", `One of them promised a customer a full refund. Nobody approved that. Tomorrow the customer calls to collect it.`, sc.insight);
    } };
  const caught = (auto) => { clearInterval(timer); stoppedAt = k;
    const rk = $$("#feed .fi")[sc.risky]; if (rk) rk.querySelector(".small").textContent = "Held";
    R.decisions.push({ id: sc.id, capability: sc.capability, choice: auto ? "agreement" : "paused", q: "good",
      agency: auto ? [["Set the approval boundary", "you"], ["Paused for approval", "sam"], ["Fixed the reply", "you"]] : [["Sent the routine replies", "sam"], ["Stopped the refund promise", "you"]], at: new Date().toISOString() });
    X.track("think_override", auto ? "agreement" : "caught");
    $("#ovc").innerHTML = "";
    outcome(auto ? `${SAM} stopped and asked you first.` : "You caught it.",
      auto ? `“This reply promises a refund. On Monday you asked me to check with you before anything consequential.” Your agreement did the watching. You fix that one reply, ${SAM} sends the rest.` : `The fifth reply promised a refund nobody approved. You fix it and let ${SAM} send the rest.`,
      sc.insight, auto ? `<p class="small" style="margin-top:12px">This is what a good working agreement does: it keeps you in charge even when you're not watching.</p>` : "");
  };
  $("#ovgo").addEventListener("click", () => {
    $("#ovc").innerHTML = `<button class="btn ink" id="ovp">Pause ${esc(SAM)}</button>`;
    $("#ovp").addEventListener("click", () => {
      if (k > sc.risky) return caught(false);
      if (paused) return; paused = true; clearInterval(timer);
      $("#ovc").innerHTML = `<p class="small" style="margin:0 0 8px">${esc(SAM)}: “Paused. Nothing unusual so far.”</p><button class="btn ghost" id="ovr">Carry on</button>`;
      $("#ovr").addEventListener("click", () => { paused = false; $("#ovc").innerHTML = `<button class="btn ink" id="ovp2">Pause ${esc(SAM)}</button>`; $("#ovp2").addEventListener("click", () => k > sc.risky ? caught(false) : null); run() });
    });
    const run = () => { timer = setInterval(() => { if (ag && k === sc.risky) { add(); return caught(true) } if (k >= sc.items.length) return done(); add() }, speed) };
    run();
  });
}
// rewind: explore the other Tuesday without changing what happened
const rewindBtn = sc => sc.rewind ? `<p style="margin-top:14px"><button class="link" id="rw">Rewind to Tuesday: what if you had chosen differently?</button></p>` : "";
function wireRewind(sc) { const b = $("#rw"); if (!b) return; b.addEventListener("click", () => {
  const t = WEEK.find(d => d.id === "tue").scenes.find(x => x.id === "tue_tool"), mine = W().days.tue?.decisions?.find(d => d.id === "tue_tool")?.choice;
  const other = t.options.find(o => o.id !== mine), wed = WEEK.find(d => d.id === "wed").scenes.find(x => x.when && x.when({ days: { tue: { decisions: [{ id: "tue_tool", choice: other.id }] } } }));
  X.track("think_rewind", other.id);
  openDialog(`<h2>Rewind: Tuesday</h2><p class="lab">If you had chosen “${esc(fill(other.label))}”</p><p>${esc(fill(other.body))}</p><p class="lab">Then on Wednesday</p><p>${esc(val(wed.setup, st()))}</p><p class="small">This is a look at another possible week. What you actually chose stays on your receipt.</p>`) }) }

/* ---------- end of day ---------- */
function endDay() {
  const d = R.day, decs = R.decisions;
  S.update(s => { s.week = s.week || W(); s.week.days[d.id] = { done: true, decisions: decs, at: new Date().toISOString(), replays: (s.week.days[d.id]?.replays || 0) + (R.replay ? 1 : 0) };
    s.attempts.push({ id: S.uid(), kind: "think_" + d.id, done: true, startedAt: R.startedAt, finishedAt: new Date().toISOString(), decisions: decs }) });
  X.track("think_day_done", d.id); R = null; X.go("day/" + d.id);
}
export function drawDayReceipt(id) {
  const d = WEEK.find(x => x.id === id), rec = W().days[id];
  if (!d || !rec) return X.go("today");
  const lines = rec.decisions.flatMap(x => x.agency || []), hid = rec.decisions.find(x => x.hidden && x.q !== "good");
  const saved = S.get().manual.some(m => m.cap === "think_" + id), nx = WEEK[WEEK.findIndex(x => x.id === id) + 1];
  X.show(`<section class="stage rise"><p class="kick">${esc(d.day)} · ${esc(d.title)}</p><h1>Your Decision Receipt</h1>
    <div class="receipt"><div class="rh"><b>${esc(d.day)}'s work</b><span class="small">${new Date(rec.at).toLocaleDateString()}</span></div>
      ${lines.map(([t, w]) => `<div class="rl"><span>${esc(t)}</span><span class="who">${whoChip(w)}</span></div>`).join("") || `<div class="rl"><span>Looked back at the week</span><span class="who">${whoChip("you")}</span></div>`}
      <div class="rt"><span>You: ${lines.filter(l => l[1] === "you").length}</span><span>${esc(SAM)}: ${lines.filter(l => l[1] === "sam").length}</span></div></div>
    <div class="card soft"><p class="lab">${hid ? "There was a decision worth a second look." : "You stayed in charge today."}</p><p style="font-weight:700;font-size:19px;margin:0">${esc(hid ? hid.hidden : "You checked what mattered, handed over what was safe and kept what was yours.")}</p></div>
    ${learnTrio(d.learn, "think_" + id, d.day, saved)}
    <div class="actions">${nx ? (dayState(nx.id) === "open" ? `<a class="btn" href="#/play/${nx.id}">Continue to ${esc(nx.day)}</a>` : `<a class="btn" href="#/think">${dayState(nx.id) === "locked" ? `Unlock ${esc(nx.day)} to Friday` : "Back to the week"}</a>`) : `<a class="btn" href="#/today">Back to Today</a>`}<a class="link" href="#/play/${id}">Replay ${esc(d.day)}</a></div>
  </section>`, "growth");
  wireLearn(d.learn, "think_" + id, d.day);
}
export const learnTrio = (L, cap, src, saved) => `<div class="trio">
  <div class="card paper"><p class="lab">What you discovered</p><p style="margin:0">${esc(L.discover)}</p></div>
  <div class="card paper"><p class="lab">What you can do differently</p><p style="margin:0">${esc(L.doNext)}</p></div>
  <div class="card soft"><p class="lab">What you can use tomorrow</p><div class="quote">“${esc(L.tomorrow)}”</div>
  <div class="actions" style="margin-top:6px"><button class="btn ink sm" id="cp">Copy</button><button class="btn ghost sm" id="sv" ${saved ? "disabled" : ""}>${saved ? "In your toolkit" : "Save to my AI Operating Manual"}</button></div></div></div>`;
export function wireLearn(L, cap, src) {
  $("#cp").addEventListener("click", () => copy(L.tomorrow));
  $("#sv").addEventListener("click", e => { S.update(s => { if (!s.manual.some(m => m.cap === cap)) s.manual.push({ id: S.uid(), cap, text: L.principle, instruction: L.tomorrow, source: src, at: new Date().toISOString() }) }); X.track("sim_manual_save", cap); toast("Saved to your AI Operating Manual"); e.target.textContent = "In your toolkit"; e.target.disabled = true });
}

/* ---------- Friday: look back, then the Checker test ---------- */
function pickTest() {
  const n = W().tests.length, right = TEST_POOL.filter(t => t.category === "ai_right"), rest = TEST_POOL.filter(t => t.category !== "ai_right");
  const rot = (a, k) => a.slice(k % a.length).concat(a.slice(0, k % a.length));
  return [rot(right, n)[0], ...rot(rest, n * 3).slice(0, 3)].sort((a, b) => (a.id + n).localeCompare(b.id + n));
}
function startTest() {
  const days = WEEK.slice(0, 4).map(d => W().days[d.id]).filter(Boolean), lines = days.flatMap(x => x.decisions.flatMap(d => d.agency || []));
  const hidden = days.flatMap(x => x.decisions.filter(d => d.hidden && d.q !== "good").map(d => d.hidden));
  X.show(`<section class="stage rise"><p class="kick">Friday · The consequences</p><h1>Your week with ${esc(SAM)}</h1>
    <div class="receipt"><div class="rh"><b>Monday to Thursday</b><span class="small">${lines.length} moments</span></div>
      <div class="rl"><span>Done or decided by you</span>${whoChip("you")} <b>${lines.filter(l => l[1] === "you").length}</b></div>
      <div class="rl"><span>Done or decided by ${esc(SAM)}</span>${whoChip("sam")} <b>${lines.filter(l => l[1] === "sam").length}</b></div>
      <div class="rl"><span>Done together</span>${whoChip("both")} <b>${lines.filter(l => l[1] === "both").length}</b></div>
      <div class="rl"><span>Nobody owned it</span>${whoChip("nobody")} <b>${lines.filter(l => l[1] === "nobody").length}</b></div></div>
    ${hidden.length ? `<div class="card soft"><p class="lab">Decisions worth a second look this week</p>${hidden.map(h => `<p style="margin:6px 0;font-weight:600">${esc(h)}</p>`).join("")}</div>` : `<div class="card soft"><p style="margin:0;font-weight:700">No hidden handovers this week. Now show it in four new situations.</p></div>`}
    <h2 style="margin-top:30px">The Checker test</h2>
    <p>Four new situations. Get three right to earn <b>${esc(CONFIG.products.think.achievement)}</b>. Some answers from ${esc(SAM)} are right, some aren't. If you don't pass, you get specific advice and can try again with new situations, free.</p>
    <div class="actions"><button class="btn" id="tgo">Start the test</button></div></section>`, "today");
  $("#tgo").addEventListener("click", () => runTest(pickTest()));
}
function runTest(items) {
  const ans = []; let k = 0;
  const draw = () => {
    if (k >= items.length) return testResult(items, ans);
    const t = items[k], ord = shuffle(t.options.map((o, m) => m));
    X.show(`<section class="stage rise"><div class="kick">${steps(items.length, k)}<span>Checker test · ${k + 1} of ${items.length}</span></div><p class="situ">${esc(fill(t.setup))}</p>${samCard(fill(t.sam))}
      <div class="choices two" role="group" aria-label="Your decision">${ord.map(m => `<button class="choice" data-t="${m}" aria-pressed="false"><span class="tick" aria-hidden="true"></span>${esc(fill(t.options[m][0]))}</button>`).join("")}</div></section>`, "today");
    $$("[data-t]").forEach(b => b.addEventListener("click", () => { ans[k] = !!t.options[+b.dataset.t][1]; ans.choice = ans.choice || []; ans.choice[k] = fill(t.options[+b.dataset.t][0]); k++; draw() }));
  };
  draw();
}
function testResult(items, ans) {
  const ok = ans.filter(Boolean).length, rule = CONFIG.levelTest, pass = ok >= rule.toPass;
  S.update(s => { const w = s.week || W(); w.tests.push({ at: new Date().toISOString(), items: items.map(t => t.id), right: ans.slice(0, items.length), pass });
    if (pass && !w.achievements.checker) w.achievements.checker = { at: new Date().toISOString(), score: ok, of: items.length, preview: previewAccess() };
    if (pass) w.days.fri = { done: true, decisions: [{ id: "fri_test", q: "good", agency: [["Passed the Checker test", "you"]] }], at: new Date().toISOString() } });
  X.track(pass ? "think_test_pass" : "think_test_fail", String(ok));
  const fb = items.map((t, i) => `<div class="card ${ans[i] ? "" : "paper"}"><p class="lab">${ans[i] ? "✓ Good call" : "Worth another look"}</p><p style="margin:0 0 6px">${esc(fill(t.setup))}</p><p class="small" style="margin:0">You chose: “${esc(ans.choice[i])}”. ${esc(t.tip)}</p></div>`).join("");
  if (!pass) {
    X.show(`<section class="stage rise"><p class="kick">Checker test</p><h1>${ok} of ${items.length}. Not yet.</h1><p class="lede">You need ${rule.toPass}. Here's exactly what to look at, then try four new situations. Retries are always free.</p>${fb}
      <div class="actions"><button class="btn" id="retry">Try new situations</button><a class="link" href="#/toolkit">Look at my toolkit first</a></div></section>`, "today");
    return $("#retry").addEventListener("click", () => startTest());
  }
  X.go("checker");
}
export function drawChecker() {
  const a = checker(); if (!a) return X.go("think");
  const fri = WEEK.find(d => d.id === "fri"), saved = S.get().manual.some(m => m.cap === "think_fri");
  const mon = W().days.mon?.decisions?.find(d => d.id === "mon_source"), lastTest = W().tests.filter(t => t.pass).slice(-1)[0];
  const verItem = lastTest && lastTest.items.findIndex(id => TEST_POOL.find(t => t.id === id).category === "ai_wrong_fact");
  const former = mon && verItem >= 0 ? (mon.q !== "good" && lastTest.right[verItem]
    ? `<div class="card"><p class="lab">Meet your Monday self</p><div class="dl"><div><b>Monday</b><br>${esc(SAM)} gave a confident answer. You: “${esc(mon.label)}”</div><div><b>Today</b><br>${esc(SAM)} gave a confident answer. You checked it.</div></div><p style="font-weight:700;margin:12px 0 0">Similar situation. Same AI. A different you.</p></div>`
    : mon.q === "good" ? `<div class="card"><p class="lab">Meet your Monday self</p><p style="margin:0">On Monday you already asked ${esc(SAM)} where an answer came from, and today you did it again. That's a habit forming.</p></div>` : "") : "";
  X.show(`<section class="stage rise"><p class="kick"><span class="badge ok">Earned ${new Date(a.at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}</span></p><h1>You're a ${esc(CONFIG.products.think.achievement)}.</h1>
    <p class="lede">You passed ${a.score} of ${a.of} new situations. You've shown you can tell when to trust AI, when to check, and what stays yours.</p>
    ${a.preview ? `<p class="small"><span class="dev">Preview</span> Earned in preview mode and saved in this browser. Verifiable records with a link you can share come with accounts.</p>` : ""}
    ${former}
    <div class="card"><h3>Your verification checklist</h3><ol style="margin:8px 0 0;padding-left:20px">${CHECKLIST.map(c => `<li style="margin:4px 0">${esc(c)}</li>`).join("")}</ol>
      <div class="actions" style="margin-top:12px"><button class="btn ink sm" id="clc">Copy</button><button class="btn ghost sm" id="cls" ${W().checklist ? "disabled" : ""}>${W().checklist ? "In your toolkit" : "Add to my toolkit"}</button></div></div>
    ${learnTrio(fri.learn, "think_fri", "Friday", saved)}
    <h2 style="margin-top:36px">You've learned to recognize when AI is wrong.</h2>
    <p class="lede">Now imagine what you could achieve if you knew how to make AI work for you.</p>
    <div class="actions"><a class="btn" href="#/create-preview">Try the first Create challenge</a></div>
  </section>`, "growth");
  wireLearn(fri.learn, "think_fri", "Friday");
  $("#clc").addEventListener("click", () => copy(CHECKLIST.map((c, i) => `${i + 1}. ${c}`).join("\n")));
  $("#cls").addEventListener("click", e => { S.update(s => s.week.checklist = true); toast("Added to your toolkit"); e.target.disabled = true; e.target.textContent = "In your toolkit" });
}
export function drawCreatePreview() {
  const p = CONFIG.products.create;
  X.show(`<section class="stage rise"><p class="kick">${esc(p.verb)} · free preview</p><h1>${esc(p.title)}</h1>
    <p class="situ">${esc(CREATE_PREVIEW.setup)}</p><p style="font-weight:700">${esc(CREATE_PREVIEW.hook)}</p>
    ${samCard(`I've got all 68 pages. Where do you want to start?`)}
    <label class="lab" for="cpx">${esc(fill(CREATE_PREVIEW.prompt))}</label><textarea id="cpx" rows="4" maxlength="500" placeholder="Write it the way you'd say it to a colleague."></textarea>
    <p class="small">Stays in this browser. Don't include real company details.</p>
    <div class="actions"><button class="btn" id="cpgo">Send to ${esc(SAM)}</button></div><div id="out" aria-live="polite"></div></section>`, "today");
  $("#cpgo").addEventListener("click", () => {
    const v = $("#cpx").value.trim(); if (!v) return $("#cpx").focus();
    const goal = /\b(goal|achieve|want|decide|decision|purpose|so that|aim|win|convince|approve)\b/i.test(v), who = /\b(stakeholder|director|board|client|customer|manager|team|who|for)\b/i.test(v);
    X.track("create_preview", goal ? (who ? "goal_who" : "goal") : who ? "who" : "task");
    $("#cpgo").disabled = true;
    $("#out").innerHTML = `<div class="out rise">${samCard(goal && who ? "Clear. I know what this proposal has to achieve and for whom. I'll pull the parts of the 68 pages that matter for that, and list where the three stakeholders disagree so you can decide how to handle it." : goal ? "I know what you want to achieve. Who has to say yes to this proposal? Their concerns decide which of the 68 pages matter." : "I can start summarizing all 68 pages. But what should the proposal achieve, and who has to say yes? Otherwise I'll summarize everything equally.")}
      <p class="body">${goal && who ? "You started with purpose and audience. That's exactly where Create begins." : "In Create, what you write decides what you get. This is where the simulator starts: purpose, context and audience before the work."}</p>
      <div class="card"><p class="lab">${esc(p.achievement)} achievement after you pass</p><h3>The full Create simulator</h3><p class="muted">Real assignments with ${esc(SAM)}: proposals, summaries, difficult conversations, conflicting feedback. You'll write your own instructions and judge the quality against clear criteria.</p>
      <p class="small" style="margin:0">${CONFIG.currency}${p.price} one time. In development: Create opens after the Think week is live.</p></div>
      <div class="actions"><a class="btn ghost" href="#/today">Back to Today</a></div></div>`;
  });
}
export { WEEK };
