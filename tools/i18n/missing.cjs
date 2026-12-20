// Lists English texts in the site that have no translation yet.
// Usage (from the repo root):  npm i --no-save acorn acorn-walk  &&  node tools/i18n/missing.cjs nl
// Output: one line per missing text, with the file it comes from. Add the translation to the
// matching i18n/<lang>/*.json file as "English": "Translation". Texts in {braces} are changing parts.
const fs = require("fs"), path = require("path");
const acorn = require("acorn"), walk = require("acorn-walk");
const lang = process.argv[2] || "nl";
const root = path.resolve(__dirname, "../..");
const files = [];
(function scan(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) scan(p); else if (p.endsWith(".js")) files.push(p) } })(path.join(root, "simulator/js"));
["index.html", "for-employers.html", "ai-literacy-2032.html"].forEach(f => files.push(path.join(root, f)));
const norm = s => s.replace(/\s+/g, " ").trim();
const ent = s => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const found = new Map();
function add(s, f) {
  s = s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "");
  for (let p of s.split(/<[^>]*>/)) {
    p = norm(ent(p)); if (!p || !/[A-Za-z]{2}/.test(p.replace(/\u0001/g, ""))) continue;
    let i = 0; p = p.replace(/\u0001/g, () => "{" + (i++) + "}");
    if (!/[A-Za-z]{2}/.test(p.replace(/\{\d\}/g, ""))) continue;
    if (/^[a-z0-9_\-.:\/#?=&%,\[\]()"]+$/i.test(p) && !/^[A-Z][a-z]+$/.test(p)) continue;
    if (/^(\.|#|@|[a-z-]+:)/.test(p) && /[;{}]/.test(p) && !/^\{\w+\}/.test(p)) continue;
    if (/^https?:/.test(p)) continue;
    if (!found.has(p)) found.set(p, path.relative(root, f));
  }
}
for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  if (f.endsWith(".html")) { add(src, f); continue }
  walk.full(acorn.parse(src, { ecmaVersion: "latest", sourceType: "module" }), n => {
    if (n.type === "Literal" && typeof n.value === "string") add(n.value, f);
    if (n.type === "TemplateLiteral") add(n.quasis.map((q, i) => (q.value.cooked ?? q.value.raw) + (i < n.quasis.length - 1 ? "\u0001" : "")).join(""), f);
  });
}
const have = new Set();
const dir = path.join(root, "i18n", lang);
for (const f of fs.readdirSync(dir)) Object.keys(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))).forEach(k => have.add(norm(k)));
const named = k => { k = k.replace(/\{sam\}/g, "Sam"); let b = Math.max(-1, ...(k.match(/\{(\d)\}/g) || []).map(x => +x[1])) + 1; const m = {}; return k.replace(/\{([a-z]\w*)\}/g, (x, n) => { if (!(n in m)) m[n] = b++; return "{" + m[n] + "}" }) };
let n = 0;
for (const [s, f] of found) if (!have.has(s) && !have.has(named(s))) { console.log(f + "\t" + s); n++ }
console.error(n + " texts without a " + lang + " translation (some are names, codes or search keywords that can stay as they are).");
