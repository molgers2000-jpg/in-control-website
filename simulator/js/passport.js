// My Growth: the AI Skills Passport, and the Foundations certificate.
// Everything shown here is derived from what the learner actually did in the week (s.ww). Nothing is estimated or invented.
// The certificate lives in this browser; a signed-in learner can register it for online checks (supabase/09_certificates.sql).
import { CONFIG } from "./config.js";
import * as S from "./store.js";
import { $, $$, esc, samIcon, toast } from "./ui.js";
import { WW } from "./content/ww/week.js";
import { roleLabel } from "./content/ww/professions.js";
import { kitItem } from "./content/ww/kit.js";
import { dayGuideId } from "./toolkit.js";

let X, A; // X: { show, track, go }   A: { dayPts, totalPts, badgeArt, currentDay, checker, sb, user, login }
export const initPassport = (ctx, api) => { X = ctx; A = api };
const SAM = CONFIG.assistantName;
const ww = () => S.get().ww || { days: {}, badges: {}, history: [] };
const done = id => !!ww().days?.[id]?.done;
const fmt = iso => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const short = iso => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const certEligible = () => WW.days.every(d => done(d.id) && ww().badges?.[d.badge.id]);
const cert = () => ww().cert || null;
function ensureCert() {
  if (!certEligible()) return null;
  if (!cert()) S.update(s => { const ab = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = n => Array.from({ length: n }, () => ab[Math.floor(Math.random() * ab.length)]).join("");
    s.ww.cert = { id: `ICAI-F-${r(4)}-${r(4)}`, issued: s.ww.days.fri.done, name: "" } });
  return cert();
}
// How the Prove it round went: first attempt or after retries, taken from the step history before the day was completed.
function proveTries(id) {
  const end = ww().days[id]?.done, hist = (ww().history || []).filter(h => h.day === id && h.round === 4 && h.pts != null && (!end || h.at <= end));
  if (!hist.length) return null;
  const per = {}; hist.forEach(h => per[h.step] = (per[h.step] || 0) + 1);
  return Math.max(...Object.values(per));
}
const OUTCOME_NOW = {
  mon: "Get help from AI without sharing private details.",
  tue: "Give AI instructions with a goal, the facts and a limit.",
  wed: "Find what AI got wrong before anyone relies on it.",
  thu: "Spot unfair reasons in a suggestion and choose fair ones.",
  fri: "Decide when to let AI help, when to question it and when to take over."
};

/* ---------- the Passport ---------- */
export function drawPassport(extraHTML = "") {
  const w = ww(), earned = WW.days.filter(d => done(d.id)), n = earned.length, pts = A.totalPts(), c = certEligible() ? ensureCert() : null;
  const cls = c || A.checker() ? CONFIG.products.think.achievement : null;
  const tries = Object.fromEntries(earned.map(d => [d.id, proveTries(d.id)]));
  const strong = earned.filter(d => tries[d.id] === 1), grow = earned.filter(d => tries[d.id] > 1 || A.dayPts(d.id) < 100);
  const next = A.currentDay();
  const can = WW.days.map(d => done(d.id)
    ? `<li class="pcan on"><span class="pcb">${A.badgeArt(d.badge, 56)}</span><div><b>${esc(OUTCOME_NOW[d.id])}</b><small>${esc(d.badge.name)} · shown on ${short(w.days[d.id].done)} in ${esc(d.day)}'s Prove it round${tries[d.id] === 1 ? ", first time" : ""}</small></div></li>`
    : `<li class="pcan"><span class="pcb">${A.badgeArt(d.badge, 56, false)}</span><div><b>${esc(d.skill)}</b><small>Not shown yet · ${esc(d.day)}</small></div></li>`).join("");
  const history = earned.map(d => ({ at: w.days[d.id].done, t: `${d.day} complete: ${d.badge.name} badge, ${A.dayPts(d.id)} points`, link: `#/done/${d.id}` }))
    .concat(earned.map(d => { const g = kitItem(dayGuideId(d.id)); return g ? { at: w.days[d.id].done, t: `New in My Toolkit: “${g.title}” and three prompts`, link: `#/toolkit/guides/${encodeURIComponent(g.id)}` } : null }).filter(Boolean))
    .concat(c ? [{ at: c.issued, t: `Certificate earned: ${WW.certificate}`, link: "#/certificate" }] : [])
    .sort((a, b) => b.at.localeCompare(a.at));
  X.show(`<section class="ppage"><div class="pwrap rise">
    <header class="phead"><div><p class="kick">My Growth</p><h1>Your AI Skills Passport</h1><p class="lede">${esc(roleLabel(w.profile))}${n ? ` · ${n} of 5 days` : ""}</p></div>
      <div class="pclass ${cls ? "on" : ""}"><span class="lab">Classification</span><b>${cls ? esc(cls) : "None yet"}</b><small>${cls ? "Earned by passing the assessed workweek." : "Earned by finishing the workweek. Never by the free check."}</small></div></header>
    <div class="pstats"><div><b>${pts}</b><span>of 500 points</span></div><div><b>${A.badgeCount ? A.badgeCount() : Object.keys(w.badges || {}).length}</b><span>of 5 badges</span></div><div><b>${c ? 1 : 0}</b><span>${c ? "workweek completed" : "workweeks completed"}</span></div></div>
    <article class="pcard"><h2>What you can do now that you couldn't before</h2>
      ${n ? "" : `<p class="muted">Nothing shown yet, and that's honest: this list only fills up when you prove a skill in a Prove it round.</p>`}
      <ul class="pcans">${can}</ul></article>
    ${c ? `<a class="pcert on" href="#/certificate"><img src="simulator/img/certificate.webp" width="132" height="106" alt=""><div><b>${esc(WW.certificate)}</b><span>Earned ${fmt(c.issued)} · ${esc(c.id)}</span><span class="link">View, download or share</span></div></a>`
      : `<div class="pcert"><img src="simulator/img/certificate.webp" width="132" height="106" alt=""><div><b>${esc(WW.certificate)}</b><span>${n} of 5 badges. Earn all five and pass Friday's final challenge to unlock it.</span><span class="pbar" role="img" aria-label="${n} of 5 badges"><i style="width:${n * 20}%"></i></span></div></div>`}
    ${n >= 2 ? `<div class="pgrid"><article class="pcard"><h2>Strengths</h2>${strong.length ? `<ul class="plist">${strong.map(d => `<li><b>${esc(d.skill)}</b><span>You passed ${esc(d.day)}'s Prove it round on your first attempt.</span></li>`).join("")}</ul>` : `<p class="muted">None stood out yet: every Prove it round took more than one attempt. That's how practice works.</p>`}</article>
      <article class="pcard"><h2>Worth practising</h2>${grow.length ? `<ul class="plist">${grow.map(d => `<li><b>${esc(d.skill)}</b><span>${tries[d.id] > 1 ? `Prove it took ${tries[d.id]} attempts.` : `${A.dayPts(d.id)} of 100 points.`} <a class="link" href="#/week/${d.id}">Replay ${esc(d.day)}</a></span></li>`).join("")}</ul>` : `<p class="muted">Nothing showed up as weak in the simulator. The real test is your own work: use the guides in My Toolkit tomorrow.</p>`}</article></div>` : ""}
    <article class="pcard"><h2>Next</h2>${next ? `<p><b>${esc(next.day)}: ${esc(next.skill)}.</b> ${esc(next.outcome)}.</p><a class="btn" href="#/week/${next.id}">Go to ${esc(next.day)}</a>`
      : `<p>You've finished the Foundations workweek. The next experience, ${esc(CONFIG.products.create.verb)} (“${esc(CONFIG.products.create.title)}”), is being designed. Until then, replay any day, or use your guides and prompts at work.</p><div class="actions"><a class="btn" href="#/toolkit">Open My Toolkit</a><a class="btn ghost" href="#/week">Replay a day</a></div>`}</article>
    ${history.length ? `<article class="pcard"><h2>Learning history</h2><ol class="phist">${history.map(h => `<li><time>${short(h.at)}</time><a href="${h.link}">${esc(h.t)}</a></li>`).join("")}</ol></article>` : ""}
    ${extraHTML}
  </div></section>`, "growth");
}

/* ---------- online verification ---------- */
const verifyUrl = id => `https://www.inchargeofai.com/#/verify/${id}`;
function verifyBlock(c, vurl) {
  if (c.registered) return `<div class="cver on"><b>Verifiable online</b><p>Anyone with this link can check your certificate: <a href="#/verify/${esc(c.id)}">${esc(vurl.replace("https://", ""))}</a></p><button class="link" id="cvc">Copy link</button></div>`;
  if (!A.sb) return `<div class="cver"><b>Online verification</b><p class="small">Works on inchargeofai.com, where you can log in. In this preview your certificate stays in your browser.</p></div>`;
  return `<div class="cver"><b>Make it verifiable online</b><p class="small">Log in with your email and we register the ID, your name and the completion date, so an employer can check it. Nothing else from your week leaves this browser.</p><button class="btn ghost sm" id="creg">Make it verifiable online</button></div>`;
}
async function register() {
  const c = cert();
  try {
    const { data, error } = await A.sb.rpc("issue_certificate", { p_id: c.id, p_name: c.name, p_completed: c.issued.slice(0, 10), p_points: A.totalPts() });
    if (error || !data) { console.warn("issue_certificate", error?.message); return /needs the full week/.test(error?.message || "") ? "unpaid" : false }
    S.update(s => { s.ww.cert.id = data; s.ww.cert.registered = new Date().toISOString() });   // an earlier registration on another device keeps its id
    return true;
  } catch (e) { return false }
}
export async function drawVerify(id) {
  const q = (id || "").toUpperCase().trim();
  const form = `<form class="cname" id="vf"><label for="vid">Certificate ID</label><div><input id="vid" maxlength="16" placeholder="ICAI-F-XXXX-XXXX" value="${esc(q)}" autocapitalize="characters"><button class="btn sm" type="submit">Check</button></div></form>`;
  const page = body => { X.show(`<section class="ppage"><div class="pwrap rise" style="max-width:720px"><p class="kick">Certificate check</p><h1 class="ch1">Check a certificate</h1>${form}<div aria-live="polite">${body}</div>
    <p class="small">In Charge of AI certificates are issued for completing assessed simulations. They are not accredited or formal professional qualifications. The simulation runs in the learner's browser; this check confirms that a signed-in account registered the certificate on the date shown.</p></div></section>`, "verify");
    $("#vf").addEventListener("submit", e => { e.preventDefault(); const v = $("#vid").value.trim().toUpperCase(); if (v) X.go("verify/" + v) }) };
  if (!q) return page("");
  if (!/^ICAI-F-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(q)) return page(`<div class="cver bad"><b>That doesn't look like a certificate ID.</b><p class="small">IDs look like ICAI-F-ABCD-1234.</p></div>`);
  if (!A.sb) return page(`<div class="cver"><b>Checking works on inchargeofai.com.</b><p class="small">This preview can't reach the certificate register.</p></div>`);
  page(`<p class="muted">Checking…</p>`);
  let res; try { res = await A.sb.rpc("verify_certificate", { p_id: q }) } catch (e) { res = { error: e } }
  X.track("cert_verify", res?.data?.length ? "found" : "none");
  if (res.error) return page(`<div class="cver bad"><b>The check didn't work just now.</b><p class="small">Please try again in a moment.</p></div>`);
  const r = (res.data || [])[0];
  if (!r) return page(`<div class="cver bad"><b>No certificate found with ID ${esc(q)}.</b><p class="small">Check the ID for typos. A certificate only appears here after its holder has registered it.</p></div>`);
  page(`<div class="cver on"><b>Valid certificate</b><dl class="cvd"><dt>Holder</dt><dd>${esc(r.holder_name)}</dd><dt>Certificate</dt><dd>${esc(r.title)}</dd><dt>Classification</dt><dd>${esc(r.classification)}</dd><dt>Completed</dt><dd>${fmt(r.completed_on)}</dd><dt>Registered</dt><dd>${fmt(r.registered_at)}</dd><dt>ID</dt><dd>${esc(r.id)}</dd></dl></div>`);
}

/* ---------- the certificate ---------- */
export function drawCertificate() {
  if (!certEligible()) return X.go("growth");
  const c = ensureCert(), caps = WW.days.map(d => ({ b: d.badge, t: OUTCOME_NOW[d.id] }));
  const name = c.name, yr = new Date(c.issued).getFullYear(), mo = new Date(c.issued).getMonth() + 1;
  const vurl = verifyUrl(c.id);
  const li = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(WW.certificate)}&organizationName=${encodeURIComponent("In Charge of AI")}&issueYear=${yr}&issueMonth=${mo}&certId=${encodeURIComponent(c.id)}${c.registered ? `&certUrl=${encodeURIComponent(vurl)}` : ""}`;
  const share = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent("https://www.inchargeofai.com/")}`;
  X.show(`<section class="ppage"><div class="pwrap rise">
    <p class="kick"><a class="link" href="#/growth">← My Growth</a></p>
    <h1 class="ch1">Your certificate</h1>
    <form class="cname" id="cnf"><label for="cn">Name on your certificate</label><div><input id="cn" maxlength="60" autocomplete="name" value="${esc(name)}" placeholder="Your full name"><button class="btn sm" type="submit">${name ? "Update" : "Add my name"}</button></div><p class="small">Saved in this browser only. We don't send it anywhere.</p></form>
    <div class="certwrap"><div class="cert" id="cert" aria-label="Certificate">
      <div class="ctop"><span class="logo"><span class="sw" aria-hidden="true"></span>In Charge <b>of AI</b></span><span class="cid">${esc(c.id)}</span></div>
      <p class="ckick">${esc(WW.certificate.replace(": Foundations", ""))}</p><p class="clevel">Foundations</p>
      <p class="cfor">This certifies that</p><p class="cnm ${name ? "" : "empty"}">${name ? esc(name) : "Add your name above"}</p>
      <p class="cfor">completed the simulated workweek <b>“Your week with ${esc(SAM)}”</b> and demonstrated, in assessed Prove it rounds, that they can:</p>
      <ul class="ccaps">${caps.map(x => `<li>${A.badgeArt(x.b, 46)}<span><b>${esc(x.b.name)}</b>${esc(x.t)}</span></li>`).join("")}</ul>
      <div class="cfoot"><div><span class="lab">Completed</span><b>${fmt(c.issued)}</b></div><div><span class="lab">Learning</span><b>5 simulated workdays, 20 rounds, ${A.totalPts()} of 500 points</b></div><div><span class="lab">Classification</span><b>${esc(CONFIG.products.think.achievement)}</b></div></div>
      <p class="cnote">Issued by In Charge of AI on the basis of simulated, assessed tasks. This is not an accredited or formal professional qualification. Certificate ID ${esc(c.id)}. ${c.registered ? `Check it at ${esc(vurl.replace("https://", ""))}` : "Not yet registered for online verification."}</p>
    </div></div>
    ${verifyBlock(c, vurl)}
    <div class="actions cacts"><button class="btn" id="cpdf">Download PDF</button><a class="btn ghost" href="${li}" target="_blank" rel="noopener">Add to LinkedIn profile</a><a class="btn ghost" href="${share}" target="_blank" rel="noopener">Share on LinkedIn</a></div>
    <p class="small">Download PDF opens your browser's print window. Choose “Save as PDF”. LinkedIn opens in a new tab with the certificate name, issuer, date and ID filled in; you check it before anything is saved.</p>
  </div></section>`, "growth");
  $("#cnf").addEventListener("submit", async e => { e.preventDefault(); const v = $("#cn").value.trim().replace(/\s+/g, " ");
    if (cert().registered && v.length < 2) { toast("A verified certificate needs a name"); return $("#cn").focus() }
    S.update(s => s.ww.cert.name = v); X.track("cert_name");
    if (cert().registered && A.sb && A.user()) { const ok = await register(); toast(ok === true ? "Name updated, also online" : "Name updated here. Online update didn't work, try again later.") } else toast(v ? "Name added" : "Name removed");
    drawCertificate() });
  $("#creg")?.addEventListener("click", async () => {
    if (!cert().name || cert().name.length < 2) { toast("Add your name first"); return $("#cn").focus() }
    if (!A.user()) return A.login("Log in to register your certificate, so others can check it online. We only use your email to log you in.", "certificate");
    const b = $("#creg"); b.disabled = true; b.textContent = "Registering…";
    const ok = await register(); X.track(ok === true ? "cert_registered" : "cert_register_error");
    if (ok === "unpaid") { b.disabled = false; b.textContent = "Make it verifiable online"; return toast("This account doesn't own the full week yet. Log in with the email you paid with.") }
    if (!ok) { b.disabled = false; b.textContent = "Make it verifiable online"; return toast("That didn't work. Please try again in a moment.") }
    drawCertificate(); toast("Your certificate can now be checked online");
  });
  $("#cvc")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(verifyUrl(cert().id)); toast("Link copied") } catch (e) { toast("Copy didn't work. Select the link instead.") } });
  $("#cpdf").addEventListener("click", () => {
    if (!cert().name) { toast("Add your name first"); return $("#cn").focus() }
    document.body.classList.add("certprinting"); const off = () => { document.body.classList.remove("certprinting"); removeEventListener("afterprint", off) };
    addEventListener("afterprint", off); X.track("cert_pdf"); window.print(); setTimeout(off, 1500);
  });
  $$(".cacts a").forEach(a => a.addEventListener("click", () => X.track("cert_linkedin")));
}
