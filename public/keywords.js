/* Mains "Keywords" section: every keyword / case / scheme / organisation / Act ... found in GS1-GS4, Essay and PSIR I-II PYQs,
   viewed as patterns, year-wise, subject-wise, syllabus-wise, by type, or as one sortable table.
   Data: /data/mains_keywords.json (tools/mains_keywords/build_mains_keywords.py).
   Uses globals: $, esc, api, setPaper, practise. */
(function () {
const css = `
.kw-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px;position:sticky;top:0;z-index:4;background:var(--bg);padding:8px 0}
.kw-bar select,.kw-bar input{width:auto;min-width:0;max-width:220px}.kw-bar input[type=text]{flex:1;min-width:180px;max-width:none}
.kw-views{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.kw-sum{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-bottom:14px}
.kw-sum .card{padding:12px 14px}.kw-sum b{display:block;font-size:1.35rem}.kw-sum span{color:var(--mut);font-size:.8rem}
.kw-take{border-left:4px solid var(--acc)}.kw-take h3{margin:0 0 8px}.kw-take ol{margin:0;padding-left:20px}.kw-take li{margin:5px 0;line-height:1.5}
.kw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}
.kw-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.kw-card h4{margin:0 0 4px;font-size:.95rem;display:flex;gap:8px;align-items:baseline}.kw-card h4 small{margin-left:auto;color:var(--mut);font-weight:400}
.kw-card p{margin:0 0 8px;color:var(--mut);font-size:.8rem}
.kw-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:99px;font-size:.78rem;border:1px solid var(--line);background:var(--card);cursor:pointer;margin:0 6px 6px 0;max-width:100%;text-align:left}
.kw-chip:hover{border-color:var(--acc);color:var(--acc)}.kw-chip small{color:var(--mut);font-variant-numeric:tabular-nums}
.kw-chip.hot{border-color:color-mix(in srgb,var(--c4) 55%,var(--line))}.kw-chip.ever{border-color:color-mix(in srgb,var(--c0) 55%,var(--line))}
.kw-more{font-size:.78rem;color:var(--acc);cursor:pointer;background:none;border:0;padding:3px 4px}
.kw-sec{font-size:.75rem;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin:20px 0 8px;font-weight:600}
.kw-heat{border-collapse:collapse;font-size:.78rem;width:100%}.kw-heat th,.kw-heat td{padding:3px 4px;text-align:center;border-bottom:1px solid var(--line)}
.kw-heat td:first-child,.kw-heat th:first-child{text-align:left;white-space:nowrap;max-width:300px;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.kw-heat td.c{min-width:26px;font-variant-numeric:tabular-nums}.kw-heat td.z{color:transparent}
.kw-heat tr:hover td{background:var(--soft)}
.kw-tbl{width:100%;border-collapse:collapse;font-size:.84rem}.kw-tbl th{cursor:pointer;white-space:nowrap;text-align:left;background:var(--card)}.kw-tbl td{text-align:left}.kw-tbl td.ty{white-space:nowrap;font-size:.78rem}.kw-tbl td.pp{white-space:nowrap;font-size:.8rem}.kw-tbl td.sg{min-width:210px}.kw-tbl td:first-child{min-width:190px}
.kw-tbl th,.kw-tbl td{padding:6px 8px;border-bottom:1px solid var(--line)}.kw-tbl td.n{text-align:right;font-variant-numeric:tabular-nums}
.kw-tbl tr.r{cursor:pointer}.kw-tbl tr.r:hover td{background:var(--soft)}
.kw-tag{display:inline-block;font-size:.68rem;padding:0 7px;border-radius:99px;margin:0 3px 2px 0;color:#fff;white-space:nowrap}
.t-ever{background:var(--c0)}.t-rise{background:var(--c4)}.t-new{background:var(--c3)}.t-cross{background:var(--c5)}.t-dorm{background:#6f7a90}.t-now{background:var(--c1)}
.kw-unit{display:grid;grid-template-columns:minmax(200px,280px) 64px minmax(0,1fr);gap:12px;padding:9px 0;border-bottom:1px solid var(--line);align-items:start}
.kw-unit:last-child{border-bottom:0}.kw-unit b{font-size:.88rem}.kw-unit .n{color:var(--mut);font-size:.8rem;text-align:right}
@media(max-width:800px){.kw-unit{grid-template-columns:1fr}}
.kw-yr{display:grid;grid-template-columns:70px minmax(0,1fr);gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}
.kw-yr>b{font-size:1.05rem}.kw-yr .p{margin-bottom:4px}.kw-yr .p i{font-style:normal;font-size:.72rem;color:var(--mut);margin-right:6px;font-weight:600}
.kw-ov{position:fixed;inset:0;background:rgba(10,14,22,.45);z-index:50;display:flex;justify-content:flex-end}
.kw-pan{background:var(--bg);width:min(760px,100%);height:100%;overflow:auto;padding:18px 22px 40px;box-shadow:-8px 0 30px rgba(0,0,0,.2)}
.kw-pan h2{margin:0 0 4px;font-size:1.2rem}.kw-x{float:right;border:1px solid var(--line);background:var(--card);border-radius:8px;cursor:pointer;padding:4px 10px}
.kw-strip{display:flex;gap:3px;flex-wrap:wrap;margin:10px 0}.kw-strip span{display:flex;flex-direction:column;align-items:center;font-size:.68rem;color:var(--mut);min-width:28px}
.kw-strip b{display:block;width:100%;text-align:center;border-radius:5px;padding:1px 0;font-size:.78rem}
.kw-q{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:11px 14px;margin-bottom:8px}
.kw-q .m{font-size:.78rem;color:var(--mut);margin-bottom:4px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.kw-q .s{font-size:.9rem;line-height:1.5;white-space:pre-line}.kw-q .s.clip{max-height:9em;overflow:hidden}
.kw-q button{margin-left:auto}
.kw-how{border-left:4px solid var(--acc);margin-bottom:4px}.kw-how ol{margin:6px 0 0;padding-left:20px}.kw-how li{margin:4px 0;line-height:1.5;font-size:.9rem}
.kw-tier{border-top:4px solid var(--c)}.kw-th{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:8px}.kw-th h3{margin:0;color:var(--c)}.kw-th h3 small{color:var(--mut);font-weight:400;font-size:.8rem}.kw-th p{margin:2px 0 0;color:var(--mut);font-size:.84rem}
.kw-tp{min-width:180px;font-size:.82rem;color:var(--mut);text-align:right}.kw-tp b{color:var(--text)}.kw-pr{height:6px;background:var(--line);border-radius:4px;margin-top:4px;overflow:hidden}.kw-pr i{display:block;height:100%}
.kw-plan td{vertical-align:middle}.kw-plan td:first-child{min-width:0}.kw-plan td:nth-child(2){min-width:280px}.kw-plan tr.rd td{background:color-mix(in srgb,var(--ok) 7%,transparent)}.kw-go{padding:3px 9px;font-size:.76rem;margin:2px 4px 2px 0}
.kw-tick{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:3px 10px;cursor:pointer;font-size:.8rem;color:var(--mut)}.kw-tick.on{background:var(--ok);border-color:var(--ok);color:#fff}
.kw-pair{display:inline-flex;align-items:center;gap:2px;margin:0 12px 8px 0;color:var(--mut)}.kw-pair .kw-chip{margin:0 2px}.kw-pair small{margin-left:4px;font-weight:600}
.kw-note{font-size:.8rem;color:var(--mut);margin-top:12px}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

let ALLP = {}; /* keyword -> every paper it appears in (independent of the paper in view) */
let D = null, QT = {}, YEARS = [], MAXY = 0, PSTART = {};   // PSTART: first PYQ year loaded for each paper
const K = { view: "plan", paper: "", subject: "", unit: "", type: "", y1: "", y2: "", q: "", sort: "n", dir: -1, more: {} };
const PAPERS = ["GS1", "GS2", "GS3", "GS4", "ESSAY", "PSIR1", "PSIR2"];
// paper filter: "" = all, "GS" = GS1-GS4, "PSIR" = both optional papers, or one paper
const pin = p => !K.paper || p === K.paper || (K.paper === "GS" && /^GS\d/.test(p)) || (K.paper === "PSIR" && p.startsWith("PSIR"));
const one = () => PAPERS.includes(K.paper);
const PL = p => ({ ESSAY: "Essay", PSIR1: "PSIR-I", PSIR2: "PSIR-II" })[p] || p;
const NOPAT = new Set(["quote"]);                 // quoted phrases are one-offs; kept out of pattern lists

async function loadD() {
  if (D) return D;
  D = await (await fetch("/data/mains_keywords.json?" + Date.now())).json();
  const ys = Object.values(D.q).map(v => v[1]);
  const lo = Math.min(...ys); MAXY = Math.max(...ys); for (let y = lo; y <= MAXY; y++) YEARS.push(y);
  for (const v of Object.values(D.q)) { PSTART[v[0]] = Math.min(PSTART[v[0]] || 9999, v[1]); for (const e of v[4]) (ALLP[e] = ALLP[e] || new Set()).add(v[0]); }
  return D;
}
const uinfo = uid => D.units[uid] || ["", "(unmapped)", "(unmapped)"];
const tinfo = t => D.types[t] || { l: t, i: "•" };

/* ---------- filtering & stats ---------- */
function filteredQ() {
  const y1 = +K.y1 || 0, y2 = +K.y2 || 9999;
  return Object.entries(D.q).filter(([, v]) => pin(v[0]) && v[1] >= y1 && v[1] <= y2 &&
    (!K.subject || uinfo(v[2])[1] === K.subject) && (!K.unit || v[2] === K.unit));
}
// signals are judged only over the years in view AND the years the keyword's papers exist (PSIR/Essay start in 2016)
const rng = qs => { const ys = qs.map(([, v]) => v[1]); return ys.length ? { top: Math.max(...ys), bot: Math.min(...ys) } : { top: MAXY, bot: YEARS[0] }; };
function stats(qs, anyType, R) {
  const S = {};
  for (const [qid, v] of qs) for (const e of v[4]) {
    const ent = D.ents[e]; if (!ent || (!anyType && K.type && ent.t !== K.type)) continue;
    const s = S[e] || (S[e] = { id: e, t: ent.t, l: ent.l, n: 0, m: 0, yc: {}, p: new Set(), u: new Set(), q: [] });
    s.n++; s.m += v[3]; s.yc[v[1]] = (s.yc[v[1]] || 0) + 1; s.p.add(v[0]); s.u.add(v[2]); s.q.push(qid);
  }
  const { top, bot: bot0 } = R || rng(qs);
  for (const s of Object.values(S)) {
    const bot = Math.max(bot0, Math.min(...[...s.p].map(p => PSTART[p] || bot0))), span = top - bot + 1; s.span = span;
    const ys = Object.keys(s.yc).map(Number); s.yrs = ys.length; s.first = Math.min(...ys); s.last = Math.max(...ys);
    s.rec = ys.filter(y => y > top - 5).reduce((a, y) => a + s.yc[y], 0); s.old = s.n - s.rec;
    const rr = s.rec / Math.min(5, span), er = span > 5 ? s.old / (span - 5) : null;
    s.tags = [];
    if (s.yrs >= Math.max(5, Math.ceil(span * 0.4))) s.tags.push("ever");
    if (er !== null && s.rec >= 3 && rr >= 1.5 * er + 0.1) s.tags.push("rise");
    if (s.first > top - 3 && s.first > bot) s.tags.push("new");
    s.ap = ALLP[s.id] || s.p; if (s.ap.size >= 2) s.tags.push("cross");
    if (s.n >= 3 && s.last <= top - 5) s.tags.push("dorm");
    if (s.yc[top]) s.tags.push("now");
  }
  return S;
}
function entStats() {
  const qs = filteredQ(), S = stats(qs), q = K.q.trim().toLowerCase();
  let list = Object.values(S); if (q) list = list.filter(s => s.l.toLowerCase().includes(q) || tinfo(s.t).l.toLowerCase().includes(q));
  return { qs, S, list };
}
const TAGL = { ever: ["Evergreen", "t-ever", "asked in many different years"], rise: ["Rising", "t-rise", "asked more often in the last 5 years than before"],
  new: ["New", "t-new", "first asked in the last 3 years"], cross: ["Cross-paper", "t-cross", "appears in 2+ papers (GS, Essay, PSIR)"],
  dorm: ["Dormant 5y+", "t-dorm", "asked 3+ times but not in the last 5 years"], now: ["Asked latest year", "t-now", "appears in the latest year in view"] };
const tagH = (s, only) => s.tags.filter(t => !only || only.includes(t)).map(t => `<span class="kw-tag ${TAGL[t][1]}" title="${TAGL[t][2]}">${TAGL[t][0]}</span>`).join("");
const chip = (s, extra = "") => `<button class="kw-chip ${s.tags.includes("rise") ? "hot" : s.tags.includes("ever") ? "ever" : ""}" title="${esc(tinfo(s.t).l)} · ${s.n} Qs · ${s.yrs} yrs · last ${s.last}" onclick="kwOpen('${s.id}')">${tinfo(s.t).i} ${esc(s.l)} <small>${extra || s.n}</small></button>`;
function chips(list, key, max = 24, extra) {
  const open = K.more[key], shown = open ? list : list.slice(0, max);
  return shown.map(s => chip(s, extra && extra(s))).join("") + (list.length > max ? `<button class="kw-more" onclick="kwMore('${key}')">${open ? "show less" : `+${list.length - max} more`}</button>` : "");
}
const byN = (a, b) => b.n - a.n || b.yrs - a.yrs || a.l.localeCompare(b.l);

/* ---------- shell ---------- */
window.kwView = async function () {
  $("#kw").innerHTML = `<div class="mut">Loading keywords…</div>`;
  try { await loadD(); await loadNotes(); } catch (e) { $("#kw").innerHTML = `<div class="card empty"><h3>Keyword data missing</h3><p class="mut">Run <code>python -X utf8 tools/mains_keywords/build_mains_keywords.py</code>.</p></div>`; return; }
  const h = location.hash, hv = h.match(/[?&]view=(\w+)/), ho = h.match(/[?&]open=([^&]+)/);   // #keywords?view=syl&open=polity:federalism...
  if (hv && VIEWS.some(v => v[0] === hv[1])) K.view = hv[1];
  const hp = h.match(/[?&]paper=(\w+)/); if (hp && (PAPERS.includes(hp[1]) || hp[1] === "GS" || hp[1] === "PSIR")) K.paper = hp[1];
  if (typeof P !== "undefined" && PAPERS.includes(P) && K.paper !== P) { K.paper = P; K.subject = ""; K.unit = ""; K.more = {}; }
  render();
  if (ho) kwOpen(decodeURIComponent(ho[1]));
};
window.kwSet = (k, v) => { K[k] = v; if (k === "paper") { K.subject = ""; K.unit = ""; } if (k === "subject") K.unit = ""; K.more = {}; render(); };
window.kwMore = key => { K.more[key] = !K.more[key]; render(); };
window.kwSort = c => { K.dir = K.sort === c ? -K.dir : (c === "l" || c === "t" ? 1 : -1); K.sort = c; render(); };
let tmr; window.kwSearch = v => { clearTimeout(tmr); tmr = setTimeout(() => { K.q = v; render(true); }, 180); };

function bar() {
  const us = Object.entries(D.units).filter(([, u]) => pin(u[0]) && (!K.subject || u[1] === K.subject));
  const subs = [...new Set(Object.values(D.units).filter(u => pin(u[0])).map(u => (one() ? "" : PL(u[0]) + " · ") + u[1]))];
  const o = (v, l, cur) => `<option value="${esc(v)}" ${String(cur) === String(v) ? "selected" : ""}>${esc(l)}</option>`;
  return `<div class="kw-bar">
   <input type="text" id="kwq" placeholder="Find a keyword (e.g. federalism, NITI, Article 21, Gandhi)…" value="${esc(K.q)}" oninput="kwSearch(this.value)">
   <select onchange="kwSet('subject',this.value)">${o("", "All subjects", K.subject)}${subs.map(s => { const v = s.includes(" · ") ? s.split(" · ")[1] : s; return o(v, s, K.subject); }).join("")}</select>
   <select onchange="kwSet('unit',this.value)" style="max-width:260px">${o("", "All syllabus points", K.unit)}${us.map(([id, u]) => o(id, (one() ? "" : PL(u[0]) + " · ") + u[2], K.unit)).join("")}</select>
   <select onchange="kwSet('type',this.value)">${o("", "All keyword types", K.type)}${Object.entries(D.types).map(([t, v]) => o(t, v.i + " " + v.l, K.type)).join("")}</select>
   <select onchange="kwSet('y1',this.value)">${o("", "From " + YEARS[0], K.y1)}${YEARS.map(y => o(y, "From " + y, K.y1)).join("")}</select>
   <select onchange="kwSet('y2',this.value)">${o("", "To " + MAXY, K.y2)}${YEARS.map(y => o(y, "To " + y, K.y2)).join("")}</select>
   ${K.subject || K.unit || K.type || K.y1 || K.y2 || K.q ? `<button class="btn g" onclick="kwReset()">Clear</button>` : ""}</div>`;
}
window.kwReset = () => { Object.assign(K, { subject: "", unit: "", type: "", y1: "", y2: "", q: "", more: {} }); render(); };
const VIEWS = [["plan", "Prep plan"], ["pat", "Patterns"], ["year", "Year-wise"], ["syl", "Syllabus-wise"], ["all", "Table"]];

function render(keepFocus) {
  const E = entStats();
  const views = `<div class="kw-views"><span class="seg">${VIEWS.map(([k, l]) => `<button class="${K.view === k ? "on" : ""}" onclick="kwSet('view','${k}')">${l}</button>`).join("")}</span>
   <span class="mut" style="font-size:.82rem">${E.list.length} keywords · ${E.qs.length} questions in view</span></div>`;
  if (!VIEWS.some(v => v[0] === K.view)) K.view = "plan";
  const body = { plan: vPlan, pat: vPat, year: vYear, subj: vSubj, syl: vSyl, type: vType, all: vAll }[K.view](E);
  const pos = keepFocus && document.activeElement && document.activeElement.id === "kwq" ? document.activeElement.selectionStart : null;
  $("#kw").innerHTML = bar() + views + body;
  if (pos !== null) { const i = $("#kwq"); i.focus(); i.setSelectionRange(pos, pos); }
}

/* ---------- Prep plan: keywords as a prioritised, trackable checklist linked to notes ---------- */
let NIX = null, Q2N = {};                       // qid -> [{id,title,done}] from the notes index
async function loadNotes() {
  if (NIX) return; try { NIX = await (await fetch("/data/notes_index.json?v=" + Date.now())).json(); } catch (e) { NIX = { papers: [] }; }
  NIX.papers.forEach(pp => pp.subjects.forEach(s => s.themes.forEach(t => t.topics.forEach(x => x.pyqs.forEach(q => (Q2N[q] = Q2N[q] || []).push({ id: x.id, title: x.title, done: x.status === "done" }))))));
}
const noteFor = s => { const c = {}; s.q.forEach(q => (Q2N[q] || []).forEach(t => { const k = t.id; c[k] = c[k] || { ...t, n: 0 }; c[k].n++; })); return Object.values(c).sort((a, b) => (b.done - a.done) || b.n - a.n)[0]; };
const RDY = () => { try { return JSON.parse(localStorage.getItem("kwReady") || "{}"); } catch (e) { return {}; } };
window.kwReady = (eid, ev) => { if (ev) ev.stopPropagation(); const r = RDY(); if (r[eid]) delete r[eid]; else r[eid] = 1; try { localStorage.setItem("kwReady", JSON.stringify(r)); } catch (e) {} render(); const b = document.getElementById("kwrd-" + eid); if (b) b.textContent = r[eid] ? "✓ Ready" : "Mark ready"; };
window.kwNote = (id) => { document.querySelectorAll(".kw-ov").forEach(x => x.remove()); if (typeof goNote === "function") goNote(id); };
const short = t => { const s = t.split(/[:,(]/)[0].trim(); return s.length > 26 ? s.slice(0, 25) + "…" : s; };
function tiers(L) {
  const must = [], high = [], hook = [], light = []; let rest = 0;
  for (const s of L) {
    const g = t => s.tags.includes(t);
    if (g("ever") || (g("rise") && s.n >= 3)) must.push(s);
    else if (g("rise") || (g("cross") && s.n >= 2) || s.n >= 3) high.push(s);
    else if (g("new") || g("now")) hook.push(s);
    else if (g("dorm")) light.push(s);
    else rest++;
  }
  must.sort((a, b) => b.yrs - a.yrs || b.n - a.n); high.sort((a, b) => b.rec - a.rec || b.n - a.n); hook.sort((a, b) => b.last - a.last || b.n - a.n); light.sort(byN);
  return { must, high, hook, light, rest };
}
function planRows(list, key) {
  const r = RDY(), N = K.more[key] ? list.length : 25;
  return `<div class="wrap"><table class="kw-tbl kw-plan"><tr><th style="width:92px">Ready</th><th>Keyword</th><th>Qs</th><th>Years asked</th><th>Last</th><th>Signals</th><th>Go to</th></tr>
   ${list.slice(0, N).map(s => { const nt = noteFor(s); return `<tr class="r ${r[s.id] ? "rd" : ""}" onclick="kwOpen('${s.id}')">
    <td><button class="kw-tick ${r[s.id] ? "on" : ""}" onclick="kwReady('${s.id}',event)">${r[s.id] ? "✓ Ready" : "☐"}</button></td>
    <td><b>${esc(s.l)}</b><div class="mut" style="font-size:.74rem">${tinfo(s.t).i} ${esc(tinfo(s.t).l)}</div></td>
    <td class="n">${s.n}</td><td class="n">${s.yrs}</td><td class="n">${s.last}</td>
    <td class="sg">${tagH(s, ["ever", "rise", "new", "cross", "dorm"])}</td>
    <td onclick="event.stopPropagation()" style="white-space:nowrap">${nt ? `<button class="btn g kw-go" title="${esc(nt.title)}" onclick="kwNote('${nt.id}')">📘 ${esc(short(nt.title))}${nt.done ? "" : " (planned)"}</button>` : ""}<button class="btn g kw-go" onclick="kwOpen('${s.id}')">PYQs (${s.n})</button></td></tr>`; }).join("")}</table></div>
   ${list.length > 25 ? `<button class="kw-more" onclick="kwMore('${key}')">${K.more[key] ? "show top 25" : `show all ${list.length}`}</button>` : ""}`;
}
function clusters(L) {
  const set = new Set(L.map(s => s.id)), pc = {};
  for (const s of L) for (const q of s.q) { const v = D.q[q]; if (!v) continue; for (const e of v[4]) if (e > s.id && set.has(e)) { const k = s.id + "|" + e; pc[k] = (pc[k] || 0) + 1; } }
  return Object.entries(pc).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 12);
}
function vPlan(E) {
  const L = E.list.filter(s => !NOPAT.has(s.t)), T = tiers(L), r = RDY();
  const done = l => l.filter(s => r[s.id]).length;
  const bar = (l, c) => `<div class="kw-pr"><i style="width:${l.length ? 100 * done(l) / l.length : 0}%;background:${c}"></i></div>`;
  const tier = (key, title, why, l, c) => l.length ? `<div class="card sp kw-tier" style="--c:${c}"><div class="kw-th"><div><h3>${title} <small>${l.length}</small></h3><p>${why}</p></div><div class="kw-tp"><b>${done(l)}/${l.length}</b> ready${bar(l, c)}</div></div>${planRows(l, key)}</div>` : "";
  const cl = clusters(L);
  return `<div class="card kw-how"><b>How to use this tab (10 minutes a day)</b><ol>
    <li>Work down <b>Must know</b>. For each keyword, open <b>📘 Notes</b> or <b>PYQs</b>, then tick <b>Ready</b> once you can write 5 solid lines on it (definition, an example, a fact, a committee or case, a way forward).</li>
    <li>Then <b>High value</b>. These are rising or shared with other papers: one note serves several answers.</li>
    <li>In the last month, revise <b>Current hooks</b> with fresh examples; keep <b>Revise lightly</b> at one-line level.</li></ol></div>
   ${cl.length ? `<div class="card sp"><h3>Asked together <small class="mut" style="font-weight:400">prepare these pairs as one unit; number = questions that use both</small></h3><div>${cl.map(([k, n]) => { const [a, b] = k.split("|"); return `<span class="kw-pair"><button class="kw-chip" onclick="kwOpen('${a}')">${esc(D.ents[a].l)}</button>+<button class="kw-chip" onclick="kwOpen('${b}')">${esc(D.ents[b].l)}</button><small>${n}</small></span>`; }).join("")}</div></div>` : ""}
   ${tier("pm", "1 · Must know", "asked in many different years, or rising strongly: these carry the paper", T.must, "var(--c0)")}
   ${tier("ph", "2 · High value", "rising, repeated, or asked in more than one paper", T.high, "var(--c4)")}
   ${tier("pk", "3 · Current hooks", "new in the last 3 years or asked in the latest year: add fresh examples", T.hook, "var(--c3)")}
   ${tier("pl", "4 · Revise lightly", "asked 3+ times but quiet for 5+ years", T.light, "#6f7a90")}
   <p class="mut" style="font-size:.8rem">${T.rest} one-off keywords are not listed here; find them in the Table view or with the search box.</p>`;
}

/* ---------- Patterns & priorities ---------- */
function vPat(E) {
  const L = E.list.filter(s => !NOPAT.has(s.t)), tot = E.qs.length, marks = E.qs.reduce((a, [, v]) => a + v[3], 0) || 1;
  const pick = (tag, sort) => L.filter(s => s.tags.includes(tag)).sort(sort || byN);
  const ever = pick("ever", (a, b) => b.yrs - a.yrs || b.n - a.n), rise = pick("rise", (a, b) => b.rec - a.rec || b.n - a.n),
    neu = pick("new"), cross = pick("cross", (a, b) => b.p.size - a.p.size || b.n - a.n), dorm = pick("dorm", (a, b) => b.n - a.n);
  const ov = cross.filter(s => [...s.p].some(p => p.startsWith("PSIR")) && [...s.p].some(p => !p.startsWith("PSIR"))).sort(byN);
  // coverage of the 25 most-asked specific keywords (broad themes included: they are syllabus themes too)
  const top = L.slice().sort(byN).slice(0, 25), cov = new Set(top.flatMap(s => s.q)), covM = E.qs.filter(([id]) => cov.has(id)).reduce((a, [, v]) => a + v[3], 0);
  const top5 = (l, f) => l.slice(0, 5).map(s => `<b>${esc(s.l)}</b>${f ? ` (${f(s)})` : ""}`).join(", ") || "none in this view";
  return `<div class="kw-sum">
    <div class="card"><b>${L.length}</b><span>keywords (excl. quoted phrases)</span></div>
    <div class="card"><b>${ever.length}</b><span>evergreen (asked in ≥40% of the years, min 5)</span></div>
    <div class="card"><b>${rise.length}</b><span>rising in the last 5 years</span></div>
    <div class="card"><b>${cross.length}</b><span>cross-paper (2+ papers)</span></div>
    <div class="card"><b>${Math.round(100 * covM / marks)}%</b><span>of marks touch the top 25 keywords</span></div></div>
   <div class="card kw-take sp"><h3>What this means for your preparation</h3><ol>
    <li><b>Build your core on the evergreen list first.</b> These keywords recur year after year: ${top5(ever, s => s.yrs + " yrs")}. One good set of notes on each pays off in almost every paper.</li>
    <li><b>Rising areas are where UPSC is heading.</b> Asked more often in the last 5 years: ${top5(rise, s => s.rec + " Qs since " + ((+K.y2 || MAXY) - 4))}. Add current examples, data and committee/judgment references to these.</li>
    <li><b>Prepare cross-paper keywords once, then reuse them.</b> ${top5(cross, s => [...s.ap].sort().join("+"))} each show up in more than one paper, so one set of notes serves several answers.</li>
    ${ov.length ? `<li><b>PSIR ↔ GS/Essay overlap: study once, score twice.</b> ${top5(ov, s => [...s.ap].sort().map(PL).join("+"))} are asked in your optional <i>and</i> in GS or Essay. Write PSIR-depth notes for these and cut them down for GS2.</li>` : ""}
    <li><b>Top 25 keywords touch ${cov.size} of ${tot} questions (${Math.round(100 * covM / marks)}% of marks).</b> Use the <i>Syllabus-wise</i> view to see which syllabus points carry no repeating keyword: those are pure current-affairs slots, best covered by revision of the last 12–18 months of news.</li>
    ${dorm.length ? `<li><b>Dormant themes (asked 3+ times, quiet for 5+ years):</b> ${top5(dorm, s => "last " + s.last)}. Keep them at revision level, don't build deep notes.</li>` : ""}
   </ol><div class="kw-note">How to read this: keywords are matched on the question wording (case studies only on ethics, governance, polity, technology and security terms). Broad themes like “Health” or “Women” are deliberately wide; click any keyword to check the actual questions behind the number.</div></div>
   ${sec("Evergreen core", "asked in the most different years; number = years asked / years the paper was set", "ever", ever, s => s.yrs + "/" + s.span)}
   ${sec("Rising in the last 5 years", "number = questions in the last 5 years", "rise", rise, s => s.rec)}
   ${sec("Cross-paper keywords", "number = papers", "cross", cross, s => [...s.ap].sort().map(PL).join("·"))}
   ${ov.length ? sec("PSIR ↔ GS / Essay overlap", "asked in the optional and in GS or Essay; number = questions", "ov", ov) : ""}
   ${sec("New in the last 3 years", "first asked recently: UPSC's newest areas", "new", neu)}
   ${sec("Dormant for 5+ years", "number = last year asked", "dorm", dorm, s => s.last)}
   ${sec("Most asked overall", "number = questions", "most", L.slice().sort(byN))}`;
}
const sec = (t, d, key, list, extra) => `<div class="kw-sec">${t} <span style="text-transform:none;font-weight:400">· ${d} · ${list.length}</span></div><div>${list.length ? chips(list, key, 30, extra) : `<span class="mut">None in this view.</span>`}</div>`;

/* ---------- Year-wise ---------- */
function vYear(E) {
  const L = E.list.filter(s => !NOPAT.has(s.t)).sort(byN), years = YEARS.filter(y => (!K.y1 || y >= +K.y1) && (!K.y2 || y <= +K.y2));
  const N = K.more.heat ? 120 : 40, rows = L.slice(0, N), mx = Math.max(1, ...rows.flatMap(s => Object.values(s.yc)));
  const cell = v => v ? `<td class="c" style="background:color-mix(in srgb,var(--acc) ${20 + 60 * v / mx}%,transparent);color:${v / mx > .5 ? "#fff" : "inherit"}">${v}</td>` : `<td class="c z">0</td>`;
  const heat = `<div class="card sp"><h3>Keyword × year heatmap <span class="mut" style="font-weight:400">(top ${rows.length} by questions; click a row)</span></h3><div class="wrap"><table class="kw-heat">
    <tr><th>Keyword</th>${years.map(y => `<th>${String(y).slice(2)}</th>`).join("")}<th>Σ</th></tr>
    ${rows.map(s => `<tr onclick="kwOpen('${s.id}')"><td title="${esc(s.l)}">${tinfo(s.t).i} ${esc(s.l)} ${tagH(s, ["ever", "rise", "new", "dorm"])}</td>${years.map(y => cell(s.yc[y] || 0)).join("")}<td class="c"><b>${s.n}</b></td></tr>`).join("")}</table></div>
    ${L.length > 40 ? `<button class="kw-more" onclick="kwMore('heat')">${K.more.heat ? "show top 40" : "show top 120"}</button>` : ""}</div>`;
  const byYear = years.slice().reverse().map(y => {
    const per = PAPERS.filter(pin).map(p => {
      const ids = new Set(E.qs.filter(([, v]) => v[1] === y && v[0] === p).map(([id]) => id));
      const l = E.list.filter(s => s.q.some(id => ids.has(id))).map(s => ({ ...s, ny: s.q.filter(id => ids.has(id)).length })).sort((a, b) => b.ny - a.ny || b.n - a.n);
      return l.length ? `<div class="p"><i>${PL(p)}</i>${chips(l, "y" + y + p, 18, s => s.ny > 1 ? s.ny : "")}</div>` : "";
    }).join("");
    const nq = E.qs.filter(([, v]) => v[1] === y).length;
    return per ? `<div class="kw-yr"><b>${y}<br><small class="mut" style="font-size:.72rem;font-weight:400">${nq} Qs</small></b><div>${per}</div></div>` : "";
  }).join("");
  return heat + `<div class="card sp"><h3>Keywords asked in each year</h3>${byYear || `<span class="mut">Nothing in this view.</span>`}</div>`;
}

/* ---------- Subject-wise & Syllabus-wise ---------- */
function groupBy(E, keyFn) {
  const G = {};
  for (const [qid, v] of E.qs) { const k = keyFn(v); (G[k] = G[k] || { qs: new Set(), m: 0 }).qs.add(qid); G[k].m += v[3]; }
  return G;
}
function entsIn(E, ids) {
  return E.list.filter(s => s.q.some(id => ids.has(id))).map(s => ({ ...s, ng: s.q.filter(id => ids.has(id)).length })).sort((a, b) => b.ng - a.ng || b.n - a.n);
}
function vSubj(E) {
  const G = groupBy(E, v => uinfo(v[2])[0] + "|" + uinfo(v[2])[1]);
  return PAPERS.filter(pin).map(p => {
    const keys = Object.keys(G).filter(k => k.startsWith(p + "|")).sort((a, b) => G[b].m - G[a].m);
    if (!keys.length) return "";
    return `<div class="kw-sec">${PL(p)}</div><div class="kw-grid">${keys.map(k => {
      const l = entsIn(E, G[k].qs), sub = k.split("|")[1];
      return `<div class="kw-card"><h4>${esc(sub)}<small>${G[k].qs.size} Qs · ${G[k].m} marks</small></h4><p>${l.filter(s => s.tags.includes("ever")).length} evergreen · ${l.filter(s => s.tags.includes("rise")).length} rising keywords</p>${chips(l, "s" + k, 20, s => s.ng)}</div>`;
    }).join("")}</div>`;
  }).join("") || `<span class="mut">Nothing in this view.</span>`;
}
function vSyl(E) {
  const G = groupBy(E, v => v[2]);
  return PAPERS.filter(pin).map(p => {
    const subs = [...new Set(Object.entries(D.units).filter(([id, u]) => u[0] === p && G[id]).map(([, u]) => u[1]))];
    if (!subs.length) return "";
    return `<div class="kw-sec">${PL(p)}</div>` + subs.map(sub => `<div class="card sp"><h3>${esc(sub)}</h3>${Object.entries(D.units).filter(([id, u]) => u[0] === p && u[1] === sub && G[id]).map(([id, u]) => {
      const l = entsIn(E, G[id].qs), rep = l.filter(s => s.ng >= 2).length;
      return `<div class="kw-unit"><div><b>${esc(u[2])}</b><div class="mut" style="font-size:.76rem">${rep} repeating keyword${rep === 1 ? "" : "s"}${rep ? "" : " · mostly one-off / current-affairs questions"}</div></div><div class="n">${G[id].qs.size} Qs<br>${G[id].m} M</div><div>${chips(l, "u" + id, 16, s => s.ng)}</div></div>`;
    }).join("")}</div>`).join("");
  }).join("") || `<span class="mut">Nothing in this view.</span>`;
}

/* ---------- By type ---------- */
function vType(E) {
  const T = {}; for (const s of E.list) (T[s.t] = T[s.t] || []).push(s);
  const order = Object.keys(D.types).filter(t => T[t]).sort((a, b) => T[b].reduce((x, s) => x + s.n, 0) - T[a].reduce((x, s) => x + s.n, 0));
  return `<div class="kw-grid">${order.map(t => `<div class="kw-card"><h4>${tinfo(t).i} ${esc(tinfo(t).l)}<small>${T[t].length}</small></h4>${chips(T[t].sort(byN), "t" + t, 18)}</div>`).join("")}</div>`;
}

/* ---------- All keywords table ---------- */
function vAll(E) {
  const key = { l: s => s.l.toLowerCase(), t: s => tinfo(s.t).l, n: s => s.n, m: s => s.m, yrs: s => s.yrs, first: s => s.first, last: s => s.last, rec: s => s.rec, p: s => s.p.size }[K.sort];
  const l = E.list.slice().sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : 0) * K.dir || b.n - a.n; });
  const N = K.more.all ? l.length : 200, H = (c, t) => `<th onclick="kwSort('${c}')">${t}${K.sort === c ? (K.dir > 0 ? " ▲" : " ▼") : ""}</th>`;
  return `<div class="card"><div class="wrap"><table class="kw-tbl"><tr>${H("l", "Keyword")}${H("t", "Type")}${H("n", "Qs")}${H("m", "Marks")}${H("yrs", "Years asked")}${H("first", "First")}${H("last", "Last")}${H("rec", "Last 5 yrs")}${H("p", "Papers")}<th>Signals</th></tr>
   ${l.slice(0, N).map(s => `<tr class="r" onclick="kwOpen('${s.id}')"><td>${esc(s.l)}</td><td class="mut ty">${tinfo(s.t).i} ${esc(tinfo(s.t).l)}</td><td class="n">${s.n}</td><td class="n">${s.m}</td><td class="n">${s.yrs}</td><td class="n">${s.first}</td><td class="n">${s.last}</td><td class="n">${s.rec}</td><td class="pp">${[...s.ap].sort().map(PL).join(" ")}</td><td class="sg">${tagH(s, ["ever", "rise", "new", "dorm", "cross"])}</td></tr>`).join("")}</table></div>
   ${l.length > 200 ? `<button class="kw-more" onclick="kwMore('all')">${K.more.all ? "show first 200" : `show all ${l.length}`}</button>` : ""}</div>`;
}

/* ---------- keyword detail panel ---------- */
async function qtext(paper) { if (!QT[paper]) { const r = await api("/api/questions?paper=" + paper); QT[paper] = Object.fromEntries((Array.isArray(r) ? r : r.items || []).map(q => [q.qid, q])); } return QT[paper]; }
window.kwOpen = async function (eid) {
  const ent = D.ents[eid]; if (!ent) return;
  // detail uses all questions for the keyword (filters only narrow the list below, shown with a note)
  const all = Object.entries(D.q).filter(([, v]) => v[4].includes(eid));
  const S = stats(all, true, rng(filteredQ()))[eid];
  const inView = new Set(filteredQ().map(([id]) => id));
  const yc = {}; all.forEach(([, v]) => yc[v[1]] = (yc[v[1]] || 0) + 1); const mx = Math.max(1, ...Object.values(yc));
  const strip = YEARS.map(y => { const v = yc[y] || 0; return `<span><b style="background:${v ? `color-mix(in srgb,var(--acc) ${35 + 65 * v / mx}%,transparent);color:#fff` : "var(--line)"}">${v}</b>${String(y).slice(2)}</span>`; }).join("");
  const units = {}; all.forEach(([, v]) => { const k = v[2]; units[k] = (units[k] || 0) + 1; });
  const other = {}; all.forEach(([, v]) => v[4].forEach(e => { if (e !== eid && D.ents[e] && D.ents[e].t !== "quote") other[e] = (other[e] || 0) + 1; }));
  const co = Object.entries(other).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const ov = document.createElement("div"); ov.className = "kw-ov"; ov.onclick = e => { if (e.target === ov) ov.remove(); };
  ov.innerHTML = `<div class="kw-pan"><button class="kw-x" onclick="this.closest('.kw-ov').remove()">✕ Close</button>
   <div class="mut" style="font-size:.78rem">${tinfo(ent.t).i} ${esc(tinfo(ent.t).l)}</div><h2>${esc(ent.l)}</h2>
   <div>${S ? tagH(S) : ""}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${(() => { const nt = noteFor({ q: all.map(([id]) => id) }); return nt ? `<button class="btn" onclick="kwNote('${nt.id}')">📘 Open notes: ${esc(short(nt.title))}${nt.done ? "" : " (planned)"}</button>` : ""; })()}<button class="btn g" id="kwrd-${eid}" onclick="kwReady('${eid}')">${RDY()[eid] ? "✓ Ready" : "Mark ready"}</button></div>
   <div class="mut" style="font-size:.85rem;margin-top:6px">${all.length} question${all.length > 1 ? "s" : ""} · ${all.reduce((a, [, v]) => a + v[3], 0)} marks · ${Object.keys(yc).length} different years · papers ${[...new Set(all.map(([, v]) => v[0]))].sort().map(PL).join(", ")}</div>
   <div class="kw-strip">${strip}</div>
   <div class="kw-sec">Syllabus points</div><div>${Object.entries(units).sort((a, b) => b[1] - a[1]).map(([u, n]) => `<span class="pill">${esc(PL(uinfo(u)[0]))} · ${esc(uinfo(u)[2])} · ${n}</span>`).join("")}</div>
   ${co.length ? `<div class="kw-sec">Usually asked together with</div><div>${co.map(([e, n]) => `<button class="kw-chip" onclick="this.closest('.kw-ov').remove();kwOpen('${e}')">${tinfo(D.ents[e].t).i} ${esc(D.ents[e].l)} <small>${n}</small></button>`).join("")}</div>` : ""}
   <div class="kw-sec">Questions (newest first)${inView.size < Object.keys(D.q).length ? " · ● = inside your current filters" : ""}</div><div id="kwql" class="mut">Loading questions…</div></div>`;
  document.body.appendChild(ov);
  const papers = [...new Set(all.map(([, v]) => v[0]))]; await Promise.all(papers.map(qtext)).catch(() => {});
  const rows = all.slice().sort((a, b) => b[1][1] - a[1][1] || a[1][0].localeCompare(b[1][0]));
  $("#kwql").outerHTML = `<div>${rows.map(([id, v]) => { const q = (QT[v[0]] || {})[id] || {}; const no = q.part === "B" ? "Case " + q.qno : "Q" + (id.split("-Q")[1] || q.qno || "");
    return `<div class="kw-q"><div class="m">${inView.has(id) && inView.size < Object.keys(D.q).length ? "● " : ""}<b>${v[1]} · ${PL(v[0])} · ${no}</b><span>${v[3]} marks</span><span>${esc(uinfo(v[2])[2])}</span></div>
     <div class="s ${q.part === "B" ? "clip" : ""}" ${q.part === "B" ? `onclick="this.classList.toggle('clip')" title="click to expand" style="cursor:pointer"` : ""}>${esc(q.text || id)}</div></div>`; }).join("")}</div>`;
};
window.kwPractise = async (paper, qid) => { document.querySelectorAll(".kw-ov").forEach(x => x.remove()); await setPaper(paper); practise(qid); };
document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".kw-ov").forEach(x => x.remove()); });
})();
