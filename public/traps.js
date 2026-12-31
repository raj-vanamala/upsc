/* Trap Patterns: how UPSC frames options and sets traps (UPSC CSE 2011-2026).
   Data: /data/traps.json (built by tools/prelims/traps/build_traps.py).
   Uses globals from index.html / prelims.js: $, esc, api, window.preQCard. */
(function () {
const css = `
.tp-wrap{--fact:#2f5fd0;--scope:#d98a00;--logic:#8b5cf6;--lure:#13a05a;max-width:1280px}
.tp-head{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:18px}
.tp-seg{display:inline-flex;background:var(--soft);border-radius:10px;padding:3px;gap:2px;flex-wrap:wrap}
.tp-seg button{border:0;background:none;padding:8px 14px;border-radius:8px;color:var(--mut);cursor:pointer;font-size:.88rem;white-space:nowrap}
.tp-seg button.on{background:var(--card);color:var(--text);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.tp-intro{color:var(--mut);font-size:.88rem;margin:-4px 0 16px;line-height:1.5}
.tp-sec{margin-bottom:18px}
.tp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:18px}
@media(max-width:800px){.tp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
.tp-kpi{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.tp-kpi b{display:block;font-size:1.6rem;line-height:1.15;font-variant-numeric:tabular-nums}.tp-kpi span{color:var(--mut);font-size:.8rem}
.tp-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:16px;margin-bottom:18px;align-items:start}
.tp-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:18px 20px;min-width:0}
.tp-card>h3{margin:0 0 4px;font-size:1rem}.tp-card>.sub{color:var(--mut);font-size:.8rem;margin:0 0 14px;line-height:1.45}
.tp-card h4{margin:20px 0 8px;font-size:.72rem;color:var(--mut);text-transform:uppercase;letter-spacing:.05em}
.tp-finds{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:10px}
.tp-find{display:flex;gap:12px;padding:12px 14px;background:var(--soft);border-radius:10px;font-size:.88rem;line-height:1.5}
.tp-find i{font-style:normal;font-size:1.15rem;line-height:1.35;flex:none}
.tp-bar{display:grid;grid-template-columns:minmax(150px,220px) minmax(60px,1fr) 78px;gap:12px;align-items:center;font-size:.85rem;padding:5px 0}
.tp-bar.c{cursor:pointer}.tp-bar.c:hover .l{color:var(--acc)}
.tp-bar .l{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tp-bar .t{height:8px;background:var(--soft);border-radius:6px;overflow:hidden}.tp-bar .t i{display:block;height:100%;border-radius:6px;min-width:3px}
.tp-bar .n{text-align:right;color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap}.tp-bar .n b{color:var(--text);font-weight:600}
.tp-more summary{cursor:pointer;color:var(--acc);font-size:.82rem;padding:8px 0 0;list-style:none}.tp-more summary::-webkit-details-marker{display:none}
.tp-two{display:grid;grid-template-columns:270px minmax(0,1fr);gap:20px;align-items:start}
@media(max-width:1000px){.tp-two{grid-template-columns:1fr}.tp-list{position:static!important;max-height:320px!important}}
.tp-two .tp-row{grid-template-columns:repeat(auto-fit,minmax(380px,1fr))}
.tp-list{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px;max-height:calc(100vh - 40px);overflow:auto;position:sticky;top:12px}
.tp-list input{margin-bottom:8px}
.tp-li{display:flex;gap:8px;align-items:center;padding:7px 10px;border-radius:8px;cursor:pointer;font-size:.86rem}
.tp-li:hover{background:var(--soft)}.tp-li.on{background:var(--accb);color:var(--acc);font-weight:600}
.tp-li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tp-li small{color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap}
.tp-grp{font-size:.7rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);padding:14px 10px 5px;font-weight:600}
.tp-title{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 14px}.tp-title h2{margin:0;font-size:1.2rem}.tp-title span{color:var(--mut);font-size:.85rem}
.tp-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:99px;font-size:.75rem;border:1px solid var(--line);margin:0 4px 4px 0;white-space:nowrap}
.tp-chip .dot{width:7px;height:7px;border-radius:50%}
.tp-ok{color:var(--ok);border-color:color-mix(in srgb,var(--ok) 40%,transparent)}
.tp-q{border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin-bottom:8px;cursor:pointer;background:var(--card)}
.tp-q:hover{border-color:var(--acc)}
.tp-q .m{font-size:.78rem;color:var(--mut);margin-bottom:4px}
.tp-st{display:grid;grid-template-columns:34px 1fr;gap:6px 8px;font-size:.84rem;margin-top:6px}
.tp-st b{color:var(--mut)}
.tp-rule{border-left:3px solid var(--acc);background:var(--card);padding:12px 16px;border-radius:0 10px 10px 0;margin:0 0 16px;font-size:.9rem;line-height:1.5}
.tp-cols{display:grid;grid-template-columns:repeat(var(--n),minmax(0,90px));gap:10px;align-items:end;height:90px;margin-top:4px;max-width:520px}
.tp-cols div{background:var(--acc);border-radius:6px 6px 0 0;min-height:3px;opacity:.85}
.tp-cols-l{display:grid;grid-template-columns:repeat(var(--n),minmax(0,90px));gap:10px;font-size:.75rem;color:var(--mut);text-align:center;margin-top:6px;max-width:520px}
.tp-cols-l b{display:block;color:var(--text);font-size:.88rem}
.tp-legend{display:flex;gap:14px;flex-wrap:wrap;font-size:.76rem;color:var(--mut);margin:0 0 12px}
.tp-legend span{display:inline-flex;gap:6px;align-items:center;white-space:nowrap}.tp-legend i{width:9px;height:9px;border-radius:3px;display:inline-block;flex:none}
.tp-tbl{width:100%;border-collapse:collapse;font-size:.85rem}
.tp-scroll{overflow-x:auto}.tp-tt th,.tp-tt td{padding:7px 6px}
.tp-tbl th{font-size:.7rem;text-transform:uppercase;letter-spacing:.04em;color:var(--mut);font-weight:600;padding:8px 10px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap}
.tp-tbl td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:center;font-variant-numeric:tabular-nums}
.tp-tbl th:first-child,.tp-tbl td:first-child{text-align:left;white-space:nowrap}
.tp-tbl tr:last-child td{border-bottom:0}
.tp-words{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
.tp-word{border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.tp-word .w{display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-size:.9rem}.tp-word .w small{color:var(--mut);font-size:.72rem;white-space:nowrap}
.tp-word .p{font-size:1.25rem;font-weight:700;margin:2px 0 6px}.tp-word .p span{font-size:.75rem;font-weight:400;color:var(--mut)}
.tp-word .t{height:6px;background:color-mix(in srgb,var(--bad) 25%,transparent);border-radius:4px;overflow:hidden}.tp-word .t i{display:block;height:100%;background:var(--ok)}
.tp-subs{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.tp-sub{border:1px solid var(--line);border-radius:10px;padding:12px 14px;cursor:pointer}.tp-sub:hover{border-color:var(--acc)}
.tp-sub b{display:block;font-size:.92rem}.tp-sub span{color:var(--mut);font-size:.8rem}
.tp-sub .pg{height:5px;background:var(--soft);border-radius:4px;margin-top:8px;overflow:hidden}.tp-sub .pg i{display:block;height:100%;background:var(--ok)}
.tp-modal{position:fixed;inset:0;background:rgba(10,14,22,.55);z-index:50;display:flex;justify-content:center;align-items:flex-start;overflow:auto;padding:30px 12px}
.tp-modal>div{background:var(--bg);border-radius:14px;max-width:880px;width:100%;padding:20px 22px}
.tp-empty{color:var(--mut);font-size:.88rem;padding:6px 0}
.tp-tag{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:10px;background:var(--card)}
.tp-tag h4{margin:0 0 6px;font-size:.85rem}
.tp-heat{width:auto;min-width:420px}.tp-heat td:first-child .tp-legend{font-size:.85rem;color:var(--text)}.tp-heat th:not(:first-child),.tp-heat td:not(:first-child){width:96px;white-space:normal}.tp-heat th{white-space:normal;line-height:1.25}
.tp-lib h3.g{margin:22px 0 10px;font-size:1rem}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

let D = null, WIN = "all", VIEW = "overview", SEL = null, LISTQ = "";
const GC = { fact: "var(--fact)", scope: "var(--scope)", logic: "var(--logic)", lure: "var(--lure)" };
const FMT = { code: "Multi-statement (code options)", "how-many": "How many correct", single: "Single correct answer", pairs: "Pairs (code options)", match: "Match the list", "stmt-i-ii": "Statement I-II (explains?)", "best-fit": "Best-fit / conceptual", conclusion: "Conclusion count (2026)", relationship: "Relationship between statements", assertion: "Assertion-Reason" };
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const P = (a, b) => b ? `${pct(a, b)}%` : "–";
const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);

async function load() { if (!D) D = await (await fetch("/data/traps.json?" + Date.now())).json(); return D; }
const tx = c => D.taxonomy.traps[c] || { label: c, g: "logic" };
const S = (grp, key) => { const g = D.agg[grp]?.[key]; return g ? (WIN === "recent" ? g.recent : g.all) : null; };

window.trapView = async function () {
  $("#pre").innerHTML = `<div class="card">Loading trap analysis…</div>`;
  const hv = location.hash.split("/")[2]; if (["overview", "elim", "numbers", "topic", "format", "options", "library"].includes(hv)) VIEW = hv;
  try { await load(); } catch (e) { $("#pre").innerHTML = `<div class="card">Trap data not built yet. Run <code>python tools/prelims/traps/build_traps.py</code>.</div>`; return; }
  draw();
};
function draw() {
  const views = [["overview", "How to score"], ["elim", "Option elimination"], ["topic", "By topic"], ["library", "Trap library"]];
  $("#pre").innerHTML = `<div class="tp-wrap">
   <div class="tp-head"><span class="tp-seg">${views.map(([k, l]) => `<button class="${VIEW === k ? "on" : ""}" onclick="tpView('${k}')">${l}</button>`).join("")}</span>
   <span style="flex:1"></span><span class="tp-seg">${[["all", "2011–2026"], ["recent", `Since ${D.recent}`]].map(([k, l]) => `<button class="${WIN === k ? "on" : ""}" onclick="tpWin('${k}')">${l}</button>`).join("")}</span></div>
   <div id="tpBody"></div></div>`;
  ({ overview, elim: elimView, numbers: allNumbers, topic, format: formatView, options, library })[VIEW]();
}
window.tpView = v => { VIEW = v; SEL = null; draw(); };
window.tpWin = w => { WIN = w; draw(); };
window.tpGo = (v, sel) => { VIEW = v; SEL = sel; draw(); window.scrollTo(0, 0); };

/* ---------- shared pieces ---------- */
function trapBars(st, field = "traps") {
  if (!st || !st[field]) return `<div class="tp-empty">No hand-tagged ${field === "traps" ? "statements" : "single-answer options"} in this group yet.</div>`;
  const tot = sum(st[field]);
  const rows = Object.entries(st[field]).sort((a, b) => b[1] - a[1]);
  const one = ([c, n]) => `<div class="tp-bar c" onclick="tpTrap('${c}')" title="${esc(tx(c).label + ": " + (tx(c).desc || ""))}"><span class="l">${esc(tx(c).label)}</span><span class="t"><i style="width:${pct(n, rows[0][1])}%;background:${GC[tx(c).g]}"></i></span><span class="n"><b>${pct(n, tot)}%</b> · ${n}</span></div>`;
  const rest = rows.slice(8);
  return rows.slice(0, 8).map(one).join("") + (rest.length ? `<details class="tp-more"><summary>Show ${rest.length} more</summary>${rest.map(one).join("")}</details>` : "");
}
const legend = () => `<div class="tp-legend">${Object.entries(D.taxonomy.trapGroups).map(([k, l]) => `<span><i style="background:${GC[k]}"></i>${esc(l.replace(" (single-answer options)", ""))}</span>`).join("")}</div>`;
function mini(obj, order, label = x => x) {
  const keys = order.filter(k => obj && obj[k] != null); if (!keys.length) return `<div class="tp-empty">No data.</div>`;
  const max = Math.max(1, ...keys.map(k => obj[k])), tot = keys.reduce((a, k) => a + obj[k], 0);
  return `<div class="tp-cols" style="--n:${keys.length}">${keys.map(k => `<div title="${esc(label(k))}: ${obj[k]} (${pct(obj[k], tot)}%)" style="height:${100 * obj[k] / max}%"></div>`).join("")}</div><div class="tp-cols-l" style="--n:${keys.length}">${keys.map(k => `<span><b>${pct(obj[k], tot)}%</b>${esc(label(k))}</span>`).join("")}</div>`;
}
/* code questions: rows = number of statements, cells = how many of them were true */
function trueTable(nTrue) {
  const by = {}; for (const [k, v] of Object.entries(nTrue || {})) { const [t, n] = k.split("/").map(Number); if (t <= n) (by[n] = by[n] || {})[t] = v; }
  const ns = Object.keys(by).map(Number).filter(n => n >= 2 && n <= 4 && sum(by[n]) >= 3);
  if (!ns.length) return `<div class="tp-empty">No data.</div>`;
  const maxT = Math.max(...ns);
  return `<div class="tp-scroll"><table class="tp-tbl tp-tt"><tr><th>Statements</th>${Array.from({ length: maxT + 1 }, (_, t) => `<th>${t === 0 ? "None" : t} true</th>`).join("")}</tr>${ns.map(n => { const tot = sum(by[n]), mx = Math.max(...Object.values(by[n])); return `<tr><td>${n} <span class="mut">(${tot} Qs)</span></td>${Array.from({ length: maxT + 1 }, (_, t) => t > n ? `<td></td>` : `<td style="${by[n][t] === mx ? "font-weight:700;background:var(--accb)" : ""}">${by[n][t] ? pct(by[n][t], tot) + "%" : "–"}</td>`).join("")}</tr>`; }).join("")}</table></div>`;
}
function wordTable(st) {
  const rows = [];
  for (const [kind, key] of [["absolute", "abs"], ["hedge", "hedge"]]) for (const [w, [t, n]] of Object.entries(st?.[key] || {})) if (n >= 3) rows.push({ kind, w, t, n });
  if (!rows.length) return `<div class="tp-empty">Not enough statements with these words in this group.</div>`;
  rows.sort((a, b) => b.n - a.n);
  return `<div class="tp-words">${rows.slice(0, 12).map(r => { const p = pct(r.t, r.n); return `<div class="tp-word"><div class="w"><b>“${esc(r.w)}”</b><small>${r.kind} · ${r.n} stmts</small></div><div class="p" style="color:${p < 45 ? "var(--bad)" : p > 60 ? "var(--ok)" : "var(--text)"}">${p}% <span>true</span></div><div class="t"><i style="width:${p}%"></i></div></div>`; }).join("")}</div>`;
}
const hmLabel = v => ({ "0": "none", all: "all", "1": "one", "2": "two", "3": "three", "4": "four" })[v] || v;

/* rules engine: plain-language findings from the numbers */
function rules(st) {
  const out = [];
  if (!st) return out;
  const L = st.letters || {}, nL = sum(L);
  if (st.traps) {
    const tot = sum(st.traps), top = Object.entries(st.traps).sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (tot >= 4) out.push(["🎯", `Most false statements are <b>${top.map(([c, n]) => `${esc(tx(c).label.toLowerCase())} (${pct(n, tot)}%)`).join("</b>, <b>")}</b>. Check these details first.`]);
    const [ok, all] = st.stmts || [0, 0]; if (all >= 8) out.push(["⚖️", `<b>${pct(ok, all)}% of ${all}</b> tagged statements were true. ${pct(ok, all) >= 55 ? "Setters lean on true statements here, so don't hunt for a trap in every line." : "Most lines carry a trap, so a single doubt is usually justified."}`]);
  }
  if (st.lures) { const lt = sum(st.lures), top = Object.entries(st.lures).sort((a, b) => b[1] - a[1]).slice(0, 2); if (lt >= 6) out.push(["🪤", `Wrong options in single-answer questions are mostly <b>${top.map(([c, n]) => `${esc(tx(c).label.toLowerCase())} (${pct(n, lt)}%)`).join("</b> and <b>")}</b>. Name the category, then ask why the obvious member isn't the answer.`]); }
  if (st.code && st.code.n >= 5) {
    const c = st.code, k12 = (c.minK["1"] || 0) + (c.minK["2"] || 0);
    out.push(["✂️", `<b>${pct(k12, c.n)}%</b> of ${c.n} statement-code questions could be solved by knowing just 1–2 statements. Find the statement that splits the options.`]);
    if (c.n >= 8) out.push(["🧩", `The answer was the option with the <b>most statements ${P(c.ansLargest, c.n)}</b> of the time and the <b>fewest ${P(c.ansSmallest, c.n)}</b>. All/none was correct ${P(c.extreme, c.n)}.`]);
    if (c.n >= 8) out.push(["🔁", `The statement repeated in the most options was true <b>${P(c.mostFreqTrue, c.n)}</b> of the time. ${pct(c.mostFreqTrue, c.n) >= 60 ? "The trap usually sits in the rarer statements." : "Don't assume the common statement is safe."}`]);
    const fp = Object.entries(c.falsePos || {}).sort((a, b) => b[1] - a[1])[0]; if (fp && c.n >= 10) out.push(["📍", `The false statement was most often <b>statement ${fp[0]}</b> (${fp[1]} times).`]);
  }
  if (st.howmany) { const h = st.howmany, t = sum(h); if (t >= 4) { const top = Object.entries(h).sort((a, b) => b[1] - a[1])[0]; out.push(["🔢", `How-many answer was <b>"${hmLabel(top[0])}" ${pct(top[1], t)}%</b> of the time; all ${P(h.all || 0, t)}, none ${P(h["0"] || 0, t)}.`]); } }
  if (st.longest && st.longest[1] >= 8) out.push(["📏", `The <b>longest option was correct ${P(st.longest[0], st.longest[1])}</b> (chance 25%). ${pct(st.longest[0], st.longest[1]) > 33 ? "Detailed options deserve a second look." : "Length is not a useful signal."}`]);
  const abs = Object.entries(st.abs || {}).reduce((a, [, [t, n]]) => [a[0] + t, a[1] + n], [0, 0]);
  if (abs[1] >= 6) out.push(["⚠️", `Statements with absolute words were <b>false ${pct(abs[1] - abs[0], abs[1])}%</b> of the time (${abs[1]} cases). ${pct(abs[1] - abs[0], abs[1]) >= 60 ? "A strong red flag, but check for the exception." : "Not a reliable signal: test the word against the real rule."}`]);
  if (nL >= 15) { const top = Object.entries(L).sort((a, b) => b[1] - a[1])[0]; if (pct(top[1], nL) >= 31) out.push(["🔤", `Option <b>(${top[0]})</b> was correct ${pct(top[1], nL)}% of the time. A mild skew; never answer by letter.`]); }
  return out;
}

function groupCard(st) {
  if (!st) return `<div class="tp-card tp-sec"><div class="tp-empty">No questions in this window.</div></div>`;
  const R = rules(st);
  const k12 = st.code ? pct((st.code.minK["1"] || 0) + (st.code.minK["2"] || 0), st.code.n) + "%" : "–";
  return `<div class="tp-kpis">
    <div class="tp-kpi"><b>${st.n}</b><span>questions · ${st.tagged} hand-tagged</span></div>
    <div class="tp-kpi"><b>${st.stmts ? pct(st.stmts[0], st.stmts[1]) + "%" : "–"}</b><span>of tagged statements were true</span></div>
    <div class="tp-kpi"><b>${k12}</b><span>code Qs solvable with 1–2 facts</span></div>
    <div class="tp-kpi"><b>${st.neg}</b><span>negative-stem questions</span></div></div>
   <div class="tp-card tp-sec"><h3>Strategy card</h3><p class="sub">Rules written from the numbers for this group.</p>${R.length ? `<div class="tp-finds">${R.map(([i, t]) => `<div class="tp-find"><i>${i}</i><div>${t}</div></div>`).join("")}</div>` : `<div class="tp-empty">Too few questions for reliable rules.</div>`}</div>
   ${st.tagged ? `<div class="tp-row">
    <div class="tp-card"><h3>How false statements are built</h3><p class="sub">Multi-statement, pairs and how-many questions. Click a row for examples.</p>${legend()}${trapBars(st)}</div>
    <div class="tp-card"><h3>How wrong options are built</h3><p class="sub">Distractors in single-answer questions. Click a row for examples.</p>${trapBars(st, "lures")}</div>
   </div>` : `<div class="tp-rule tp-sec">Trap tags for this group are not done yet, so the trap breakdown is hidden. The option-framing numbers below already cover every question.</div>`}
   <div class="tp-row">
    <div class="tp-card"><h3>Answer-option profile</h3><p class="sub">Which letter was correct and how many statements were true.</p>
      <h4 style="margin-top:0">Correct letter</h4>${mini(st.letters, ["a", "b", "c", "d"], k => `(${k})`)}
      ${st.howmany ? `<h4>How-many: correct count</h4>${mini(st.howmany, ["1", "2", "3", "4", "all", "0"], hmLabel)}` : ""}
      ${st.code ? `<h4>Code questions: statements that were true</h4>${trueTable(st.code.nTrue)}` : ""}</div>
    <div class="tp-card"><h3>Question formats</h3><p class="sub">Share of questions in this group.</p>${Object.entries(st.fmt).sort((a, b) => b[1] - a[1]).map(([f, n]) => `<div class="tp-bar"><span class="l" title="${esc(FMT[f] || f)}">${esc(FMT[f] || f)}</span><span class="t"><i style="width:${pct(n, st.n)}%;background:var(--acc)"></i></span><span class="n"><b>${pct(n, st.n)}%</b> · ${n}</span></div>`).join("")}</div>
   </div>
   <div class="tp-card tp-sec"><h3>Word signals</h3><p class="sub">How often statements containing each word turned out true (green part of the bar).</p>${wordTable(st)}</div>`;
}

/* ---------- views ---------- */


/* ---------- "Option elimination": how options are framed and how to strike them (data: /data/elim.json, built by tools/prelims/traps/build_elim.py) ---------- */
let E = null;
const evK = k => 2 / k - 0.66 * (1 - 1 / k);
const evTxt = k => k === 1 ? "answer it" : k === 2 ? "guess: worth it" : k === 3 ? "guess: still pays" : "skip: a blind guess earns nothing";
const LURE_HOW = {
  category: "Four items from one family. Recall the one feature that defines the right item, then strike members that fail it.",
  sibling: "Right fact, wrong item (UNCAC vs UNTOC). Ask whether the fact belongs to this item or to its twin.",
  invented: "Sounds official but does not exist. If you cannot place it anywhere in the topic, be suspicious.",
  famous: "The best-known name used as bait. Do not pick the first familiar name.",
  irrelevant: "True, but it does not answer what was asked. Re-read the question's ask.",
  half: "A half-true compound. In an 'X and Y' option both halves must hold, so one wrong half kills it."
};
async function elimView() {
  $("#tpBody").innerHTML = `<div class="tp-empty">Loading…</div>`;
  try { if (!E) E = await (await fetch("/data/elim.json?" + Date.now())).json(); } catch (e) { $("#tpBody").innerHTML = `<div class="tp-card">Not built yet. Run <code>python -X utf8 tools/prelims/traps/build_elim.py</code>.</div>`; return; }
  const c = E.code, st = S("overall", "All subjects") || {}, lures = Object.entries(st.lures || {}).sort((a, b) => b[1] - a[1]), lt = sum(st.lures);
  const noneR = E.noneOptionRight, allR = E.allOptionRight;
  const byN = ["2", "3", "4"].filter(n => E.byN[n]).map(n => { const b = E.byN[n], na = E.noneAll[n]; return `<tr><td>${n}</td><td>${b.n}</td><td>${b.left1_random}</td><td>${b.left2_random}</td><td>${b.near_miss_1}%</td><td>${na.none}%</td><td>${na.all}%</td></tr>`; }).join("");
  const walk = (x, i) => {
    const keys = Object.keys(x.stmts), sv = x.stmts[x.sure], kill = x.kill.map(k => `(${k})`).join(", "), left = x.left.map(k => `(${k})`).join(", ");
    return `<details class="tp-more" ${i === 0 ? "open" : ""} style="margin:0 0 10px"><summary style="font-size:.95rem;color:var(--text);font-weight:600">Example ${i + 1}: ${esc(x.label)} <span class="mut" style="font-weight:400">· UPSC ${x.year}</span></summary>
     <div class="tp-card" style="margin-top:8px"><div style="white-space:pre-line;font-size:.9rem;line-height:1.55">${esc(x.stem)}</div>
      <div style="margin:10px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:6px;font-size:.88rem">${Object.entries(x.options).map(([k, v]) => `<div class="tp-chip" style="border-radius:8px;white-space:normal">(${k}) ${esc(v)}</div>`).join("")}</div>
      <div class="tp-rule"><b>Say you are sure of only one thing:</b> statement ${x.sure} is <b>${x.sureTrue ? "true" : "false"}</b>.<br>
       Strike every option that ${x.sureTrue ? `leaves out statement ${x.sure}` : `contains statement ${x.sure}`}: ${kill}.<br>
       Left: <b>${left}</b> · <b>${x.left.length}</b> option${x.left.length > 1 ? "s" : ""} ${x.left.length === 1 ? "(done)" : ""} → ${esc(evTxt(x.left.length))} (${evK(x.left.length) >= 0 ? "+" : ""}${evK(x.left.length).toFixed(2)} marks per attempt).</div>
      <details><summary class="mut" style="cursor:pointer">Show the answer and why</summary><p style="margin:8px 0">Answer: <b>(${x.answer}) ${esc(x.options[x.answer])}</b></p>
       <ul style="margin:0;padding-left:18px;font-size:.88rem;line-height:1.6">${keys.map(k => `<li>Statement ${k}: <b style="color:${x.stmts[k].true ? "var(--ok)" : "var(--bad)"}">${x.stmts[k].true ? "true" : "false"}</b>${x.stmts[k].note ? ` <span class="mut">· ${esc(x.stmts[k].note)}</span>` : ""}</li>`).join("")}</ul></details></div></details>`;
  };
  const steps = [
    ["Read the ask", `About 1 question in 10 is a negative stem ("NOT correct", "incorrect"). Underline it first, because the answer is then the false statement.`],
    ["Mark what you are sure of", `Tick a statement you know is true, cross one you know is false. You need only one: that alone usually leaves about two options.`],
    ["Strike the dead options", `If statement 2 is false, strike every option containing 2. If statement 1 is true, strike every option without 1.`],
    ["Look at pairs of options that differ by one statement", `Wrong options are near-misses: about half differ from the right answer by a single statement. When two options are left, find the statement that separates them and spend your time there.`],
    ["Count the survivors, then decide", `One left: answer. Two or three left: guess. Four left: skip. (The table in "How to score" shows why.)`]
  ].map(([h2, t], i) => `<div class="tp-find"><i>${i + 1}</i><div><b>${h2}</b><br><span class="mut">${t}</span></div></div>`).join("");
  const lureRows = lures.filter(([code]) => LURE_HOW[code]).slice(0, 6).map(([code, n]) => `<tr><td style="text-align:left;white-space:nowrap"><b>${esc(tx(code).label)}</b><br><span class="mut">${pct(n, lt)}% of wrong options</span></td><td style="text-align:left">${LURE_HOW[code]}</td></tr>`).join("");
  $("#tpBody").innerHTML = `<p class="tp-intro">Most marks are lost not by not knowing, but by not using what you know. UPSC builds every question so that <b>one fact you are sure of removes options</b>. Numbers below come from ${c.n} statement questions (2011–2026) plus every single-answer question.</p>

   <div class="tp-card tp-sec"><h3>1 · How the options are built</h3>
    <div class="tp-finds">
     <div class="tp-find"><i>🔗</i><div><b>Options overlap.</b> Each statement sits in some options and not in others, so every statement you are sure of strikes options. Sure of <b>one</b> statement: about <b>${c.left1_random}</b> of 4 options left. Sure of <b>two</b>: about <b>${c.left2_random}</b>. In <b>${c.pct_some_single_leaves_le2}%</b> of questions there is some single statement that leaves two or fewer.</div></div>
     <div class="tp-find"><i>🎯</i><div><b>Wrong options are near-misses.</b> <b>${c.near_miss_1}%</b> of wrong options differ from the right answer by just one statement, ${c.near_miss_2}% by two, ${c.near_miss_3plus}% by three or more. So a decoy is built from your most likely single mistake.</div></div>
     <div class="tp-find"><i>🚫</i><div><b>Some options are almost never right.</b> In questions with three or more statements, "none correct" was the answer only <b>${noneR[1]} of ${noneR[0]}</b> times it appeared (0% for 3 and 4 statements, see the table). "All" was right <b>${pct(allR[1], allR[0])}%</b> of the times it appeared, which is chance level, so never choose it by default.</div></div>
    </div>
    <div class="tp-scroll" style="margin-top:14px"><table class="tp-tbl"><tr><th>Statements</th><th>Questions</th><th>Left if sure of 1</th><th>Left if sure of 2</th><th>Wrong options 1 away</th><th>"None" right</th><th>"All" right</th></tr>${byN}</table></div></div>

   <div class="tp-card tp-sec"><h3>2 · The elimination routine</h3><p class="sub">Five steps, under a minute per question.</p><div class="tp-finds">${steps}</div></div>

   <div class="tp-card tp-sec"><h3>3 · Try it on real UPSC questions</h3><p class="sub">Each example is a real prelims question. Pretend you know only the one statement shown, and see how far that takes you.</p>${(E.examples || []).map(walk).join("") || `<div class="tp-empty">No examples built.</div>`}</div>

   <div class="tp-card tp-sec"><h3>4 · Single-answer questions: how wrong options are built</h3><p class="sub">There are no statements to strike, so look at what kind of wrong option each choice is and strike it by type.</p>
    <div class="tp-scroll"><table class="tp-tbl"><tr><th style="text-align:left">Type of wrong option</th><th style="text-align:left">How to cross it out</th></tr>${lureRows}</table></div>
    <p class="mut" style="font-size:.85rem;margin:12px 0 0">Length and absolute words are weak signals here: the longest option was right only 23% of the time (chance is 25%), so never choose or reject an option by its length alone.</p></div>

   <p class="tp-intro">Practise it: in a <a href="#" onclick="show('p_tree');return false">Practice</a> test every option has a ✕ button (or Shift + A–D). Strike options, see how many are left and what to do, and the review afterwards tells you whether you struck the right answer. Check the traps behind each answer in <a href="#" onclick="tpView('library');return false">Trap library</a>.</p>`;
}

/* ---------- "How to score": the simple front page. Every number is computed from the tagged data ---------- */
function howToScore() {
  const st = S("overall", "All subjects"); if (!st) { $("#tpBody").innerHTML = `<div class="tp-empty">No data for this window.</div>`; return; }
  const win = WIN === "recent" ? `${D.recent}–2026` : "2011–2026";
  const c = st.code || { n: 0, minK: {} };
  const k12 = c.n ? pct((c.minK["1"] || 0) + (c.minK["2"] || 0), c.n) : 0;
  const trueShare = st.stmts && st.stmts[1] ? pct(st.stmts[0], st.stmts[1]) : 0;
  const nFmt = k => st.fmt?.[k] || 0, fmtShare = k => pct(nFmt(k), st.n);
  const ev = k => { const p = 1 / k; return 2 * p - 0.66 * (1 - p); };
  const evRow = (k, note) => `<tr><td>${k} option${k > 1 ? "s" : ""} left</td><td>${Math.round(100 / k)}%</td><td style="color:${ev(k) > 0.05 ? "var(--ok)" : "var(--mut)"}"><b>${ev(k) >= 0 ? "+" : ""}${ev(k).toFixed(2)}</b></td><td style="text-align:left">${note}</td></tr>`;
  /* trap checklist: top false-statement builds */
  const tr = Object.entries(st.traps || {}).sort((a, b) => b[1] - a[1]), trTot = sum(st.traps);
  const check = tr.slice(0, 5).map(([code, n], i) => `<div class="tp-find" style="cursor:pointer" onclick="tpTrap('${code}')"><i>${i + 1}</i><div><b>${esc(tx(code).label)}</b> <span class="mut">· ${pct(n, trTot)}% of false statements</span><br><span class="mut">${esc(tx(code).desc || "")}</span></div></div>`).join("");
  /* word signals */
  const words = [];
  for (const [kind, key] of [["absolute", "abs"], ["hedge", "hedge"]]) for (const [w, [t, n]] of Object.entries(st[key] || {})) if (n >= 10) words.push({ kind, w, n, p: pct(t, n) });
  const sus = words.filter(x => x.kind === "absolute").sort((a, b) => a.p - b.p).slice(0, 5);
  const safe = words.filter(x => x.kind === "hedge" && x.p >= 60).sort((a, b) => b.p - a.p).slice(0, 5);
  const wl = (a, col) => a.length ? a.map(x => `<span class="tp-chip" style="border-color:${col};color:${col}"><b>“${esc(x.w)}”</b>&nbsp;${x.p}% true</span>`).join("") : `<span class="mut">Not enough data.</span>`;
  const absAll = Object.values(st.abs || {}).reduce((a, [t, n]) => [a[0] + t, a[1] + n], [0, 0]);
  const absFalse = absAll[1] ? pct(absAll[1] - absAll[0], absAll[1]) : 0;
  /* subject table: two biggest traps each */
  const subs = Object.keys(D.agg.subject).map(sn => ({ sn, t: S("subject", sn)?.traps || {} })).filter(r => sum(r.t) >= 10);
  const top2 = t => Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([code, n]) => `${esc(tx(code).label)} <span class="mut">${pct(n, sum(t))}%</span>`).join("<br>");
  const subRows = subs.map(r => `<tr><td style="text-align:left;white-space:nowrap"><b>${esc(r.sn)}</b></td><td style="text-align:left">${top2(r.t)}</td></tr>`).join("");
  const fmtCard = (title, share, lines) => `<div class="tp-card"><h3>${title} <span class="mut" style="font-weight:400;font-size:.85rem">· ${share}% of the paper</span></h3><ul style="margin:8px 0 0;padding-left:18px;line-height:1.6;font-size:.9rem">${lines.filter(Boolean).map(l => `<li>${l}</li>`).join("")}</ul></div>`;
  const lures = Object.entries(st.lures || {}).sort((a, b) => b[1] - a[1]), lTot = sum(st.lures);
  const hm = st.howmany || {}, hmT = sum(hm), hmTop = Object.entries(hm).sort((a, b) => b[1] - a[1])[0];
  $("#tpBody").innerHTML = `<p class="tp-intro">Built from every UPSC CSE prelims question ${win} (${st.n} questions, each read statement by statement). It answers one thing: <b>how to pick up more marks in the paper</b>. Click a number or a trap to see real questions.</p>

   <div class="tp-card tp-sec"><h3>1 · Decide when to guess (the marks maths)</h3>
    <p class="sub">Marking is +2 for a right answer and −0.66 for a wrong one, so one wrong answer cancels about a third of a right one. Guessing pays off once your chance is above <b>25%</b>.</p>
    <div class="tp-scroll"><table class="tp-tbl"><tr><th>If you can cross out…</th><th>Chance</th><th>Marks per guess</th><th style="text-align:left">What to do</th></tr>
     ${evRow(4, "Skip. A blind guess earns nothing on average.")}${evRow(3, "Guess. Removing even one option makes it pay.")}${evRow(2, "Guess. Clearly worth it.")}${evRow(1, "Answer.")}</table></div>
    <div class="tp-rule" style="margin:14px 0 0"><b>Rule:</b> never guess blind, always guess after you have crossed out at least one option you are sure about.</div></div>

   <div class="tp-card tp-sec"><h3>2 · What to do for each type of question</h3>
    <p class="sub">The three formats that carry most of the paper.</p>
    <div class="tp-row" style="margin:0">
     ${fmtCard("Statements with code options", fmtShare("code"), [
       c.n ? `<b>${k12}%</b> of them can be solved by knowing just <b>1 or 2</b> statements. Find the statement that splits the options, then stop.` : "",
       trueShare ? `<b>${trueShare}%</b> of statements were true. Do not hunt for a trap in every line.` : "",
       c.n >= 8 ? `The statement repeated in the most options was true only <b>${P(c.mostFreqTrue, c.n)}</b> of the time, so do not treat it as safe.` : ""])}
     ${fmtCard("Single correct answer", fmtShare("single"), [
       lures[0] && lTot >= 6 ? `The commonest wrong option is a <b>${esc(tx(lures[0][0]).label.toLowerCase())}</b> (${pct(lures[0][1], lTot)}%). Name the category, then ask why the obvious member is not the answer.` : "",
       lures[1] && lTot >= 6 ? `Next is a <b>${esc(tx(lures[1][0]).label.toLowerCase())}</b> (${pct(lures[1][1], lTot)}%).` : "",
       "Cross out options you know are wrong first, then apply the guess rule above."])}
     ${fmtCard("How many are correct", fmtShare("how-many"), [
       hmT >= 4 && hmTop ? `The answer was “<b>${hmLabel(hmTop[0])}</b>” ${pct(hmTop[1], hmT)}% of the time, all ${P(hm.all || 0, hmT)}, none ${P(hm["0"] || 0, hmT)}.` : "",
       hmT >= 4 && hmTop ? `Even the commonest answer was wrong <b>${100 - pct(hmTop[1], hmT)}%</b> of the time, so judge every statement on its own. Do not answer by pattern.` : "Judge every statement on its own. Do not answer by pattern."])}
    </div></div>

   <div class="tp-card tp-sec"><h3>3 · Words that give a statement away</h3>
    <p class="sub">${absAll[1] >= 6 ? `Statements with absolute words (all, only, never…) were <b>false ${absFalse}%</b> of the time.` : ""} Check the exception before you reject one.</p>
    <h4 style="margin-top:0">Be suspicious</h4><div>${wl(sus, "var(--bad)")}</div>
    <h4>Usually safe</h4><div>${wl(safe, "var(--ok)")}</div></div>

   <div class="tp-card tp-sec"><h3>4 · What to check first in a statement</h3>
    <p class="sub">The five most common ways UPSC makes a statement false, in order. Click one for real questions.</p>
    <div class="tp-finds">${check || `<div class="tp-empty">Not enough tagged statements.</div>`}</div></div>

   <div class="tp-card tp-sec"><h3>5 · Where the traps hide, subject by subject</h3>
    <p class="sub">The two commonest traps in each subject. Revise those details more carefully.</p>
    <div class="tp-scroll"><table class="tp-tbl"><tr><th style="text-align:left">Subject</th><th style="text-align:left">Biggest traps</th></tr>${subRows}</table></div></div>

   <p class="tp-intro">Next: learn <a href="#" onclick="tpView('elim');return false">how the options are built and how to strike them</a>, or see traps subject by subject in <a href="#" onclick="tpView('topic');return false">By topic</a>.</p>`;
}

const overview = howToScore;
function allNumbers() {
  const st = S("overall", "All subjects");
  const subs = Object.keys(D.agg.subject).sort((a, b) => (S("subject", b)?.n || 0) - (S("subject", a)?.n || 0));
  const heat = subs.map(s => { const t = S("subject", s)?.traps || {}; return { s, t, tot: sum(t) }; }).filter(r => r.tot >= 10);
  const tsum = c => heat.reduce((x, r) => x + (r.t[c] || 0), 0);
  const used = Object.keys(D.taxonomy.traps).filter(c => tsum(c)).sort((a, b) => tsum(b) - tsum(a));
  $("#tpBody").innerHTML = `<p class="tp-intro">UPSC CSE prelims ${WIN === "recent" ? `${D.recent}–2026` : "2011–2026"}. All ${D.n} questions are analysed automatically (format, option build, word signals). ${D.tagged === D.n ? "every one is also hand-tagged statement by statement (trap type and the exact detail that makes it wrong)." : D.tagged + " are hand-tagged statement by statement so far."}</p>
   ${groupCard(st)}
   ${heat.length ? `<div class="tp-card tp-sec"><h3>Trap mix by subject</h3><p class="sub">Share of each subject's false statements built with each trap. Darker means more common.</p><div style="overflow-x:auto"><table class="tp-tbl tp-heat"><tr><th>Trap</th>${heat.map(r => `<th>${esc(r.s)}</th>`).join("")}</tr>${used.map(c => `<tr><td><span class="tp-legend" style="margin:0"><span><i style="background:${GC[tx(c).g]}"></i>${esc(tx(c).label)}</span></span></td>${heat.map(r => { const v = pct(r.t[c] || 0, r.tot); return `<td style="background:color-mix(in srgb,${GC[tx(c).g]} ${Math.min(55, v * 2.5)}%,transparent)">${r.t[c] ? v + "%" : ""}</td>`; }).join("")}</tr>`).join("")}</table></div></div>` : ""}
   <div class="tp-card tp-sec"><h3>Subjects</h3><p class="sub">The green bar shows how much is hand-tagged. Click a subject to drill in.</p><div class="tp-subs">${subs.map(s => { const x = S("subject", s); return x ? `<div class="tp-sub" onclick="tpGo('topic','subject::${esc(s)}')"><b>${esc(s)}</b><span>${x.n} questions · ${x.tagged} tagged</span><div class="pg"><i style="width:${pct(x.tagged, x.n)}%"></i></div></div>` : ""; }).join("")}</div></div>`;
}

function topic() {
  const subs = Object.keys(D.agg.subject).sort();
  if (!SEL || SEL.startsWith("format::")) SEL = "subject::" + subs.slice().sort((a, b) => (S("subject", b)?.tagged || 0) - (S("subject", a)?.tagged || 0))[0];
  const AR = D.taxonomy.archetypes;
  const li = (key, l, x) => `<div class="tp-li ${SEL === key ? "on" : ""}" onclick="tpSel('${esc(key)}')"><span title="${esc(l)}">${esc(l)}</span><small>${x.n}</small></div>`;
  const list = subs.map(s => {
    const th = Object.keys(D.agg.theme).filter(k => k.startsWith(s + " › ")).sort((a, b) => (S("theme", b)?.n || 0) - (S("theme", a)?.n || 0));
    const items = [["subject::" + s, "All " + s, S("subject", s)]].concat(th.map(k => ["theme::" + k, k.split(" › ")[1], S("theme", k)])).filter(([, l, x]) => x && (!LISTQ || l.toLowerCase().includes(LISTQ)));
    return items.length ? `<div class="tp-grp">${esc(s)}</div>` + items.map(([k, l, x]) => li(k, l, x)).join("") : "";
  }).join("");
  const archItems = Object.keys(D.agg.archetype || {}).sort((a, b) => (S("archetype", b)?.n || 0) - (S("archetype", a)?.n || 0)).map(a => [a, S("archetype", a)]).filter(([a, x]) => x && (!LISTQ || (AR[a] || a).toLowerCase().includes(LISTQ)));
  const arch = archItems.length ? `<div class="tp-grp">By archetype (what is asked)</div>` + archItems.map(([a, x]) => li("archetype::" + a, AR[a] || a, x)).join("") : "";
  const [grp, key] = SEL.split("::");
  const st = S(grp, key), title = grp === "archetype" ? (AR[key] || key) : grp === "theme" ? key.split(" › ")[1] : key;
  const kind = grp === "archetype" ? "archetype · tagged questions only" : grp === "subject" ? "subject" : key.split(" › ")[0];
  const pred = grp === "subject" ? r => r.sub === key : grp === "archetype" ? r => r.a === key : r => `${r.sub} › ${r.th}` === key;
  $("#tpBody").innerHTML = `<div class="tp-two"><div class="tp-list"><input type="text" placeholder="Filter topics…" value="${esc(LISTQ)}" oninput="tpFilter(this.value)">${list}${arch}</div>
   <div><div class="tp-title"><h2>${esc(title)}</h2><span>${esc(kind)}</span></div>${groupCard(st)}${qList(pred)}</div></div>`;
}
window.tpSel = k => { SEL = k; draw(); window.scrollTo(0, 0); };
window.tpFilter = v => { LISTQ = v.toLowerCase(); const p = document.activeElement?.selectionStart; draw(); const i = document.querySelector(".tp-list input"); if (i) { i.focus(); i.setSelectionRange(p, p); } };

function formatView() {
  const fm = Object.keys(D.agg.format).sort((a, b) => (S("format", b)?.n || 0) - (S("format", a)?.n || 0));
  if (!SEL || !SEL.startsWith("format::")) SEL = "format::" + fm[0];
  const key = SEL.split("::")[1], st = S("format", key);
  $("#tpBody").innerHTML = `<div class="tp-two"><div class="tp-list"><div class="tp-grp" style="padding-top:4px">Formats</div>${fm.map(f => { const x = S("format", f); return x ? `<div class="tp-li ${key === f ? "on" : ""}" onclick="tpSel('format::${f}')"><span title="${esc(FMT[f] || f)}">${esc(FMT[f] || f)}</span><small>${x.n}</small></div>` : ""; }).join("")}
   <div class="tp-grp">How-many share by year</div>${yearFmt()}</div>
   <div><div class="tp-title"><h2>${esc(FMT[key] || key)}</h2><span>question format</span></div>${fmtTips(key)}${groupCard(st)}${qList(r => r.fmt === key)}</div></div>`;
}
function yearFmt() {
  return Object.keys(D.agg.year).sort().reverse().map(y => { const f = D.agg.year[y].all.fmt, n = D.agg.year[y].all.n; return `<div class="tp-li" style="cursor:default" title="${esc(Object.entries(f).map(([k, v]) => `${FMT[k] || k}: ${v}`).join(", "))}"><span>${y}</span><small>${f["how-many"] || 0} of ${n}</small></div>`; }).join("");
}
function fmtTips(f) {
  const T = {
    code: "Judge each statement True/False, then use the codes: one sure statement usually removes two options. Hunt for the statement that differs between the two surviving options.",
    "how-many": "No elimination possible: every statement must be judged. One wrong verdict changes the count, so attempt only when you're sure of all but one.",
    pairs: "Treat each pair as its own True/False. Look for rotation (every item shifted by one) and two-item swaps.",
    match: "Lock in the two pairs you're surest of; that usually leaves one option.",
    "stmt-i-ii": "Decide the truth of each statement first. The common trap is a true Statement II that doesn't explain Statement I, or one that reverses the mechanism.",
    single: "Name the category of the answer, then ask why each other option is a decoy (famous name, sibling, filler).",
    "best-fit": "Several options are partly true; pick the one that covers the core idea, not a side effect.",
    conclusion: "Count true statements exactly; options also pin which statement must be included.",
    relationship: "New 2026 format: judge support, contradiction and extension between statements, not just truth."
  };
  return T[f] ? `<div class="tp-rule"><b>How to attack it:</b> ${T[f]}</div>` : "";
}

function options() {
  const st = S("overall", "All subjects");
  const subs = Object.keys(D.agg.subject).sort((a, b) => (S("subject", b)?.n || 0) - (S("subject", a)?.n || 0));
  const row = (s, x) => { const c = x.code || { n: 0, minK: {} }; return `<tr><td>${esc(s)}</td><td>${x.n}</td>${["a", "b", "c", "d"].map(k => `<td>${pct(x.letters[k] || 0, x.n)}%</td>`).join("")}<td>${c.n ? pct((c.minK["1"] || 0) + (c.minK["2"] || 0), c.n) + "%" : "–"}</td><td>${c.n ? pct(c.extreme, c.n) + "%" : "–"}</td><td>${c.n ? pct(c.mostFreqTrue, c.n) + "%" : "–"}</td><td>${x.longest ? pct(x.longest[0], x.longest[1]) + "%" : "–"}</td></tr>`; };
  $("#tpBody").innerHTML = `<div class="tp-row">
   <div class="tp-card"><h3>Which letter is correct</h3><p class="sub">Expected 25% each. UPSC rotates; never answer by letter.</p>${mini(st.letters, ["a", "b", "c", "d"], k => `(${k})`)}</div>
   <div class="tp-card"><h3>Facts needed to pin the answer</h3><p class="sub">The minimum number of statements you must judge, given how the four codes are built.</p>${st.code ? mini(st.code.minK, ["1", "2", "3", "4"], k => k + (k > 1 ? " facts" : " fact")) : ""}</div>
  </div>
  <div class="tp-row">
   <div class="tp-card"><h3>How-many: correct count</h3><p class="sub">Which count was the answer.</p>${st.howmany ? mini(st.howmany, ["1", "2", "3", "4", "all", "0"], hmLabel) : ""}</div>
   <div class="tp-card"><h3>Code questions: statements that were true</h3><p class="sub">Highlighted cell is the most common outcome.</p>${st.code ? trueTable(st.code.nTrue) : ""}</div>
  </div>
  <div class="tp-card tp-sec"><h3>Word signals across all statements</h3><p class="sub">How often statements with each word were true.</p>${wordTable(st)}</div>
  <div class="tp-card tp-sec"><h3>Option profile by subject</h3><p class="sub">Correct-letter share and elimination signals for each subject.</p><div style="overflow-x:auto"><table class="tp-tbl"><tr><th>Subject</th><th>Qs</th><th>(a)</th><th>(b)</th><th>(c)</th><th>(d)</th><th>1–2 facts enough</th><th>All / none correct</th><th>Repeated stmt true</th><th>Longest option correct</th></tr>${row("All subjects", st)}${subs.map(s => S("subject", s) ? row(s, S("subject", s)) : "").join("")}</table></div></div>`;
}

function library() {
  const st = S("overall", "All subjects") || {};
  $("#tpBody").innerHTML = `<div class="tp-lib">${Object.entries(D.taxonomy.trapGroups).map(([g, gl]) => `<h3 class="g" style="color:${GC[g]}">${esc(gl)}</h3><div class="tp-row">${Object.entries(D.taxonomy.traps).filter(([, t]) => t.g === g).map(([c, t]) => {
    const n = (st.traps?.[c] || 0) + (st.lures?.[c] || 0), ex = st.ex?.[c] || [];
    return `<div class="tp-card"><h3>${esc(t.label)} <span class="tp-chip" style="margin-left:6px;vertical-align:2px"><span class="dot" style="background:${GC[g]}"></span>${n} tagged</span></h3><p class="sub">${esc(t.desc)}</p>${ex.slice(0, 3).map(([qid, lab, det]) => `<div class="tp-q" onclick="tpOpen('${qid}')"><div class="m">${qid} · ${esc(lab)}</div>${esc(det)}</div>`).join("") || `<div class="tp-empty">No examples tagged yet.</div>`}${n > 3 ? `<button class="btn g s" onclick="tpTrap('${c}')">All ${n} examples</button>` : ""}</div>`;
  }).join("")}</div>`).join("")}</div>`;
}

/* ---------- questions ---------- */
function qList(pred) {
  const rows = D.questions.filter(r => (WIN === "all" || r.y >= D.recent) && pred(r) && r.s).sort((a, b) => b.y - a.y);
  if (!rows.length) return `<div class="tp-card tp-sec"><h3>Tagged questions</h3><div class="tp-empty">Hand tags for this group are coming. The automatic option analysis above already covers every question.</div></div>`;
  return `<div class="tp-card tp-sec"><h3>Tagged questions (${rows.length})</h3><p class="sub">Click a question to open its full review card.</p>${rows.slice(0, 60).map(qRow).join("")}${rows.length > 60 ? `<p class="mut">Showing the 60 most recent.</p>` : ""}</div>`;
}
function qRow(r) {
  return `<div class="tp-q" onclick="tpOpen('${r.qid}')"><div class="m">${r.y} · ${esc(FMT[r.fmt] || r.fmt)} · ${esc(D.taxonomy.archetypes[r.a] || r.a || "")}</div><b style="font-size:.9rem">${esc(r.k || "")}</b>
   <div style="margin-top:8px">${Object.entries(r.s).map(([lab, [c, det]]) => c === "ok" ? `<span class="tp-chip tp-ok" title="${esc(det)}">${esc(lab)} ✓</span>` : `<span class="tp-chip" title="${esc(det)}"><span class="dot" style="background:${GC[tx(c).g]}"></span>${esc(lab)} · ${esc(tx(c).label)}</span>`).join("")}</div></div>`;
}
window.tpTrap = c => {
  const rows = D.questions.filter(r => (WIN === "all" || r.y >= D.recent) && r.s && Object.values(r.s).some(([x]) => x === c)).sort((a, b) => b.y - a.y);
  modal(`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3 style="margin:0">${esc(tx(c).label)} <span class="mut" style="font-weight:400">(${rows.length} questions)</span></h3><button class="btn g s" onclick="tpClose()">Close ✕</button></div><p class="mut">${esc(tx(c).desc)}</p>${rows.map(r => `<div class="tp-q" onclick="tpOpen('${r.qid}')"><div class="m">${r.qid} · ${r.y} · ${esc(r.sub)} › ${esc(r.th)}</div>${Object.entries(r.s).filter(([, [x]]) => x === c).map(([lab, [, det]]) => `<div><b>${esc(lab)}:</b> ${esc(det)}</div>`).join("")}</div>`).join("")}`);
};
window.tpOpen = async qid => {
  modal(`<div class="mut">Loading ${qid}…</div>`);
  try { const q = await api("/api/prelims/questions/" + qid); modal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>${esc(qid)}</b><button class="btn g s" onclick="tpClose()">Close ✕</button></div>${window.preQCard ? window.preQCard(q) : esc(q.stem)}`); }
  catch (e) { modal(`<div class="tp-empty">Could not load ${qid}: ${esc(e.message)}</div>`); }
};
function modal(html) { let m = document.getElementById("tpModal"); if (!m) { m = document.createElement("div"); m.id = "tpModal"; m.className = "tp-modal"; m.onclick = e => { if (e.target === m) tpClose(); }; document.body.appendChild(m); } m.innerHTML = `<div>${html}</div>`; m.scrollTop = 0; }
window.tpClose = () => document.getElementById("tpModal")?.remove();
document.addEventListener("keydown", e => { if (e.key === "Escape") tpClose(); });

/* ---------- per-question block used inside the review card ---------- */
window.trapCard = function (q) {
  if (!D) { load().then(() => { const el = document.getElementById("tc-" + q.qid); if (el) el.outerHTML = trapCard(q); }).catch(() => {}); return `<div id="tc-${esc(q.qid)}"></div>`; }
  const r = D.questions.find(x => x.qid === q.qid);
  if (!r || !r.s) return "";
  return `<div class="tp-tag"><h4>Trap tags: ${esc(D.taxonomy.archetypes[r.a] || "")}${r.k ? ` · tests <i>${esc(r.k)}</i>` : ""}</h4><div class="tp-st">${Object.entries(r.s).map(([lab, [c, det]]) => `<b>${esc(lab)}</b><div>${c === "ok" ? `<span class="tp-chip tp-ok">true</span>` : `<span class="tp-chip"><span class="dot" style="background:${GC[tx(c).g]}"></span>${esc(tx(c).label)}</span>`} ${esc(det)}</div>`).join("")}</div></div>`;
};
})();
