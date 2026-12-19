import { CONFIG } from "./config.js";
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const samCard = (text, extra = "") => `<div class="sam" role="group" aria-label="${esc(CONFIG.assistantName)}, simulated AI colleague">
  <div class="who"><span class="sam-mark" aria-hidden="true"></span>${esc(CONFIG.assistantName)} <small>simulated AI colleague</small></div>
  <p>${esc(text)}</p>${extra}</div>`;
export const tableHTML = t => t ? `<table><thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table>` : "";
export const steps = (n, at) => `<div class="steps" role="img" aria-label="Moment ${at + 1} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < at ? "on" : i === at ? "now" : ""}"></i>`).join("")}</div>`;
export const whoChip = w => `<span class="chip c-${w}">${{ you: "You", sam: esc(CONFIG.assistantName), both: "Together", nobody: "Nobody" }[w]}</span>`;
export function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200) }
export async function copy(text) { try { await navigator.clipboard.writeText(text); toast("Copied") } catch (e) { toast("Copy didn't work here. Select the text instead.") } }
export function download(name, text, type = "text/plain") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 500) }
const dlg = () => $("#dlg");
export function openDialog(html, onOpen) {
  const d = dlg(); d.innerHTML = `<div class="in">${html}<div class="actions" style="margin-top:20px"><button class="btn ghost sm" data-close>Close</button></div></div>`;
  d.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => d.close()));
  const h = d.querySelector("h2"); if (h) { h.id = "dlgT"; d.setAttribute("aria-labelledby", "dlgT") }
  d.showModal(); onOpen && onOpen(d);
}
export const closeDialog = () => dlg().open && dlg().close();
export const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b };
