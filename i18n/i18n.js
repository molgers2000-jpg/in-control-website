/* In Charge of AI, language layer. English is written in the code; other languages are dictionaries
   in i18n/<lang>/*.json that map an English text to its translation. This script translates the page
   as it renders, so content files stay English and any text without a translation simply stays English.
   Placeholders: {0}, {1} stand for changing parts. {1|form one|form many} picks a form by that part.
   Find missing translations with: node tools/i18n/missing.mjs nl */
(function () {
  var LANGS = { en: "English", nl: "Nederlands" };
  var FILES = { nl: ["ui", "landing", "workweek", "toolkit", "receptionist", "general", "nurse", "teacher", "retail", "think", "pages", "rx"] };
  var KEY = "icLang";
  var me = document.currentScript, base = me ? me.src.replace(/[^\/]*$/, "") : "i18n/";
  var q = new URLSearchParams(location.search).get("lang"), lang;
  try { if (q && LANGS[q]) localStorage.setItem(KEY, q); lang = localStorage.getItem(KEY) } catch (e) {}
  if (!LANGS[lang]) lang = LANGS[q] ? q : ((navigator.languages || [navigator.language || ""]).some(function (l) { return /^nl\b/i.test(l) }) ? "nl" : "en");

  var dict = {}, pats = [], ready = lang === "en";
  var norm = function (s) { return s.replace(/\s+/g, " ").trim() };
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") }
  function compile() {
    pats = [];
    Object.keys(dict).forEach(function (k) {
      var rx = /^\/(.+)\/$/.exec(k); // a key written as /regex/ is a pattern with $1 style groups
      if (rx) { pats.push({ re: new RegExp("^" + rx[1] + "$"), raw: true, val: dict[k], len: 0 }); return }
      if (k.slice(0, 3) === "re:" || !/\{\d\}/.test(k)) return;
      var order = [], re = "^" + k.split(/(\{\d\})/).map(function (p) { var m = /^\{(\d)\}$/.exec(p); if (m) { order.push(+m[1]); return "(.+?)" } return esc(p) }).join("") + "$";
      pats.push({ re: new RegExp(re), order: order, val: dict[k], len: k.replace(/\{\d\}/g, "").length });
    });
    pats.sort(function (a, b) { return b.len - a.len });
  }
  function T(s) {
    if (ready && lang === "en" || s == null) return s;
    var k = norm(String(s)); if (!k) return s;
    var v = dict[k];
    if (v == null) for (var i = 0; i < pats.length; i++) {
      var m = pats[i].re.exec(k); if (!m) continue;
      if (pats[i].raw) { v = k.replace(pats[i].re, pats[i].val); break }
      var g = []; pats[i].order.forEach(function (n, j) { g[n] = m[j + 1] });
      v = pats[i].val.replace(/\{(\d)\|([^|}]*)\|([^}]*)\}/g, function (_, n, one, many) { var x = g[n]; return x === "" || x === "1" || x == null ? one : many })
        .replace(/\{(\d)\}/g, function (_, n) { var x = g[n]; return x == null ? "" : TL(x) });
      break;
    }
    if (v == null) { // text wrapped in quotes or brackets, or with extra punctuation around it
      var res = [/^([“"‘(]+)([\s\S]+?)([”"’)]*)$/, /^([“"‘(]*)([\s\S]+?)([”"’.,:;!?)]*)$/];
      for (var r = 0; r < res.length && v == null; r++) { var qm = res[r].exec(k); if (qm && (qm[1] || qm[3])) { var inner = T(qm[2]); if (inner !== qm[2]) v = qm[1] + inner + qm[3] } }
    }
    if (v == null || v === k) return s;
    var lead = /^\s*/.exec(s)[0], trail = /\s*$/.exec(s)[0];
    return lead + v + trail;
  }
  // Free text answers are checked with English patterns. rx() adds the translated pattern, so Dutch answers count too.
  var rxCache = {};
  function RX(re) {
    if (lang === "en" || !(re instanceof RegExp)) return re;
    var alt = dict["re:" + norm(re.source)]; if (!alt) return re;
    var key = re.source + "/" + re.flags;
    return rxCache[key] || (rxCache[key] = new RegExp("(?:" + re.source + ")|(?:" + alt + ")", re.flags));
  }
  // A changing part may be a list ("a, b and c"): translate each item.
  function TL(x) {
    var t = T(x); if (t !== x || !/, | and /.test(x)) return t;
    return x.split(/(, | and )/).map(function (p) { return p === " and " ? " " + (dict["and"] || "and") + " " : p === ", " ? p : T(p) }).join("");
  }
  // Copied and downloaded text: translate line by line, keeping list markers.
  function TT(text) {
    if (lang === "en") return text;
    return String(text).split("\n").map(function (l) { var m = /^(\s*(?:#+ |- |\d+\. |\* )?)(.*)$/.exec(l); var r = m[2].replace(/^"(.*)"$/, "$1"); var t = T(r); return t === r ? (T(l) === l ? l : T(l)) : m[1] + (r !== m[2] ? '"' + t + '"' : t) }).join("\n");
  }
  var SKIP = { SCRIPT: 1, STYLE: 1, INPUT: 1, CODE: 1, PRE: 1, NOSCRIPT: 0 };
  var ATTRS = ["aria-label", "title", "placeholder", "alt", "data-i18n-content"];
  function skip(el) { for (; el && el.nodeType === 1; el = el.parentNode) { if (SKIP[el.tagName] || el.getAttribute("translate") === "no" || el.hasAttribute("data-no-i18n")) return true } return false }
  function doText(n) { if (skip(n.parentNode)) return; var t = T(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t }
  function off(el) { for (; el && el.nodeType === 1; el = el.parentNode) { if (el.getAttribute("translate") === "no" || el.hasAttribute("data-no-i18n")) return true } return false }
  function doEl(el) {
    if (el.nodeType !== 1 || off(el)) return;
    for (var i = 0; i < ATTRS.length; i++) { var a = el.getAttribute(ATTRS[i]); if (a) { var t = T(a); if (t !== a) el.setAttribute(ATTRS[i], t) } }
    if (el.tagName === "META" && /^(description|og:title|og:description)$/.test(el.getAttribute("name") || el.getAttribute("property") || "")) { var c = el.content, tc = T(c); if (tc !== c) el.content = tc }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doEl(root);
    if (skip(root)) return;
    var w = document.createTreeWalker(root, 5), n; // elements and text
    while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doEl(n);
  }
  function all() { walk(document.documentElement); var t = T(document.title); if (t !== document.title) document.title = t }
  var obs = new MutationObserver(function (list) {
    if (!ready) return;
    list.forEach(function (m) {
      if (m.type === "characterData") doText(m.target);
      else if (m.type === "attributes") doEl(m.target);
      else m.addedNodes.forEach(walk);
    });
    var t = T(document.title); if (t !== document.title) document.title = t;
  });

  // Language switch: a small EN / NL control. Pages place <span data-lang-switch></span> where it should go.
  function switches() {
    document.querySelectorAll("[data-lang-switch]:not([data-ready])").forEach(function (el) {
      el.setAttribute("data-ready", ""); el.setAttribute("data-no-i18n", ""); el.classList.add("lang-sw");
      el.setAttribute("role", "group"); el.setAttribute("aria-label", lang === "nl" ? "Taal" : "Language");
      el.innerHTML = Object.keys(LANGS).map(function (l) { return '<button type="button" lang="' + l + '" data-l="' + l + '"' + (l === lang ? ' aria-pressed="true"' : ' aria-pressed="false"') + ' title="' + LANGS[l] + '">' + l.toUpperCase() + "</button>" }).join("");
      el.addEventListener("click", function (e) { var b = e.target.closest("[data-l]"); if (b && b.getAttribute("data-l") !== lang) setLang(b.getAttribute("data-l")) });
    });
  }
  function setLang(l) { try { localStorage.setItem(KEY, l) } catch (e) {} var u = new URL(location.href); u.searchParams.delete("lang"); location.replace(u.toString()) }
  window.IC_I18N = { lang: lang, t: T, text: TT, rx: RX, set: setLang, langs: LANGS };

  document.documentElement.lang = lang;
  var st = document.createElement("style");
  st.textContent = ".lang-sw{display:inline-flex;border:1.5px solid #101418;border-radius:999px;overflow:hidden;flex:none}.lang-sw button{font:inherit;font-size:12px;font-weight:700;letter-spacing:.04em;padding:5px 9px;border:0;background:transparent;color:#101418;cursor:pointer;min-height:30px}.lang-sw button[aria-pressed=true]{background:#101418;color:#fff}.lang-sw button:focus-visible{outline:3px solid #FFD84A;outline-offset:-3px}" + (ready ? "" : "html.i18n-wait body{visibility:hidden}");
  document.head.appendChild(st);
  var start = function () { obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); switches(); new MutationObserver(switches).observe(document.documentElement, { childList: true, subtree: true }) };
  if (ready) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", switches); else switches(); new MutationObserver(switches).observe(document.documentElement, { childList: true, subtree: true }); return }

  document.documentElement.classList.add("i18n-wait");
  var done = false, finish = function () { if (done) return; done = true; compile(); ready = true; all(); start(); document.documentElement.classList.remove("i18n-wait") };
  setTimeout(finish, 3500);
  Promise.all(FILES[lang].map(function (f) { return fetch(base + lang + "/" + f + ".json").then(function (r) { return r.ok ? r.json() : {} }).catch(function () { return {} }) }))
    .then(function (parts) { parts.forEach(function (p) { for (var k in p) if (p[k] && k.charAt(0) !== "_") dict[norm(k)] = p[k] });
      if (done) { compile(); all() } else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", finish); else finish() });
})();
