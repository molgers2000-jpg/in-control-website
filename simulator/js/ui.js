import { CONFIG } from "./config.js";
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const samIcon = (w = 30) => `<svg class="sam-ico" width="${w}" height="${Math.round(w * .8)}" viewBox="0 0 40 32" aria-hidden="true"><path d="M8 2h24a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H16l-8 6v-6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6z" fill="#FFD84A" stroke="#101418" stroke-width="2.2" stroke-linejoin="round"/><circle cx="15" cy="13" r="2.6" fill="#101418"/><circle cx="25" cy="13" r="2.6" fill="#101418"/></svg>`;
export const samCard = (text, extra = "") => `<div class="sam" role="group" aria-label="${esc(CONFIG.assistantName)}, simulated AI colleague">
  <div class="who">${samIcon(28)}${esc(CONFIG.assistantName)} <small>simulated AI colleague</small></div>
  <p>${esc(text)}</p>${extra}</div>`;
export const tableHTML = t => t ? `<table><thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table>` : "";
export const steps = (n, at) => `<div class="steps" role="img" aria-label="Moment ${at + 1} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < at ? "on" : i === at ? "now" : ""}"></i>`).join("")}</div>`;
export const whoChip = w => `<span class="chip c-${w}">${{ you: "You", sam: esc(CONFIG.assistantName), both: "Together", nobody: "Nobody" }[w]}</span>`;
export function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200) }
export async function copy(text) { text = window.IC_I18N ? window.IC_I18N.text(text) : text; try { await navigator.clipboard.writeText(text); toast("Copied") } catch (e) { toast("Copy didn't work here. Select the text instead.") } }
export function download(name, text, type = "text/plain") { if (window.IC_I18N && /^text\//.test(type)) text = window.IC_I18N.text(text); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 500) }
const dlg = () => $("#dlg");
export function openDialog(html, onOpen) {
  const d = dlg(); d.innerHTML = `<div class="in">${html}<div class="actions" style="margin-top:20px"><button class="btn ghost sm" data-close>Close</button></div></div>`;
  d.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => d.close()));
  const h = d.querySelector("h2"); if (h) { h.id = "dlgT"; d.setAttribute("aria-labelledby", "dlgT") }
  d.showModal(); onOpen && onOpen(d);
}
export const closeDialog = () => dlg().open && dlg().close();
export const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b };
export const ICONS = {
  box: `<svg width="58" height="50" viewBox="0 0 58 50" aria-hidden="true" fill="none" stroke="#101418" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M6 17l20-8 20 8-20 8z" fill="#fff"/><path d="M6 17v18l20 8V25z" fill="#fff"/><path d="M46 17v18l-20 8V25z" fill="#F4F1EA"/><path d="M14 13.8l20 8v6" stroke="#E0B21C" stroke-width="3.2"/><path d="M50 6l3-4M52 12h5M50 17l4 2"/></svg>`,
  clock: `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" fill="#FFD84A" stroke="#101418" stroke-width="2"/><path d="M13 7v6l4 2" stroke="#101418" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  mail: `<svg width="58" height="50" viewBox="0 0 58 50" aria-hidden="true" fill="none" stroke="#101418" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M5 18l30-8 8 28-30 8z" fill="#FFD84A"/><path d="M5 18l21 13 17-21"/><path d="M13 46l9-13M43 38l-13-6"/><path d="M44 6l2-4M49 11l5-2M47 17h5"/></svg>`,
  target: `<svg width="58" height="50" viewBox="0 0 58 50" aria-hidden="true" fill="none" stroke="#101418" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><circle cx="26" cy="27" r="18" fill="#fff"/><circle cx="26" cy="27" r="11" fill="#FFD84A"/><circle cx="26" cy="27" r="4" fill="#fff"/><path d="M26 27l20-20M40 7h6v6"/></svg>`,
  stack: `<svg width="58" height="50" viewBox="0 0 58 50" aria-hidden="true" fill="none" stroke="#101418" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M12 14h26v30H12z" fill="#F4F1EA"/><path d="M17 9h26v30H17z" fill="#fff"/><path d="M22 4h26v30H22z" fill="#fff"/><path d="M28 13h14M28 19h14M28 25h8" stroke="#E0B21C" stroke-width="3"/></svg>`,
  scale: `<svg width="58" height="50" viewBox="0 0 58 50" aria-hidden="true" fill="none" stroke="#101418" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M29 6v38M17 44h24M9 14h40"/><path d="M9 14l-6 14h12z" fill="#FFD84A"/><path d="M49 14l-6 14h12z" fill="#fff"/><circle cx="29" cy="6" r="3" fill="#fff"/></svg>`,
  cal: `<svg width="58" height="50" viewBox="0 0 58 50" aria-hidden="true" fill="none" stroke="#101418" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><rect x="8" y="9" width="42" height="36" rx="5" fill="#fff"/><path d="M8 19h42" /><path d="M8 14a5 5 0 0 1 5-5h32a5 5 0 0 1 5 5v5H8z" fill="#FFD84A"/><path d="M18 4v9M40 4v9M17 28h6M28 28h6M39 28h6M17 36h6M28 36h6"/></svg>`,
  ok: `<svg width="58" height="50" viewBox="0 0 58 50" aria-hidden="true" fill="none" stroke="#101418" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><circle cx="27" cy="26" r="19" fill="#FFD84A"/><path d="M18 26l6 6 12-13" stroke-width="3"/><path d="M48 6l3-4M51 12h5"/></svg>`,
  lock: `<svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true" fill="none" stroke="#4A535C" stroke-width="1.8"><rect x="2" y="9" width="14" height="10" rx="2.5"/><path d="M5 9V6a4 4 0 0 1 8 0v3"/><circle cx="9" cy="14" r="1.2" fill="#4A535C"/></svg>`
};
