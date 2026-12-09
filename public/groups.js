/* Prelims: global keyword search + entity Groups tab + group chips on question cards.
   Data: /data/groups.json (tools/prelims/groups/build_groups.py), /api/prelims/search.
   Uses globals: $, esc, api, show, window.preQCard, window.preCreateTest. */
(function () {
const css = `
.ps-bar{display:flex;align-items:center;gap:8px;margin-left:auto;padding:0 2px 6px 12px;flex:0 0 auto}
.ps-bar input{width:300px;padding:7px 12px 7px 32px;border-radius:99px;background:var(--card) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23889' stroke-width='2'%3E%3Ccircle cx='7' cy='7' r='5'/%3E%3Cpath d='m11 11 4 4'/%3E%3C/svg%3E") no-repeat 11px 50%}
@media(max-width:1100px){.ps-bar input{width:200px}}
.gp-wrap{max-width:1280px}
.gp-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:16px}
.gp-head input[type=text]{flex:1;min-width:240px}
.gp-head select{width:auto}
.gp-two{display:grid;grid-template-columns:260px minmax(0,1fr);gap:20px;align-items:start}
@media(max-width:1000px){.gp-two{grid-template-columns:1fr}}
.gp-list{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px;position:sticky;top:12px;max-height:calc(100vh - 40px);overflow:auto}
.gp-li{display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:8px;cursor:pointer;font-size:.87rem}
.gp-li:hover{background:var(--soft)}.gp-li.on{background:var(--accb);color:var(--acc);font-weight:600}
.gp-li span{flex:1}.gp-li small{color:var(--mut);font-variant-numeric:tabular-nums}
.gp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.gp-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer;display:flex;flex-direction:column;gap:6px}
.gp-card:hover{border-color:var(--acc)}
.gp-card b{font-size:.92rem;line-height:1.3}
.gp-card .meta{display:flex;justify-content:space-between;color:var(--mut);font-size:.78rem}
.gp-card .yrs{display:flex;gap:2px;align-items:flex-end;height:18px}.gp-card .yrs i{flex:1;background:var(--acc);opacity:.75;border-radius:2px 2px 0 0;min-height:2px}
.gp-sec{font-size:.75rem;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin:18px 0 8px;font-weight:600}
.gp-title{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}.gp-title h2{margin:0;font-size:1.25rem}.gp-title .mut{font-size:.85rem}
.gp-q{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin-bottom:8px;cursor:pointer}
.gp-q:hover{border-color:var(--acc)}
.gp-q .m{font-size:.78rem;color:var(--mut);margin-bottom:4px;display:flex;gap:8px;flex-wrap:wrap}
.gp-q .s{font-size:.9rem;line-height:1.5;white-space:pre-line;max-height:7.5em;overflow:hidden}
.gp-q mark{background:color-mix(in srgb,var(--warn) 35%,transparent);color:inherit;border-radius:3px;padding:0 1px}
.gp-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:99px;font-size:.78rem;border:1px solid var(--line);background:var(--card);cursor:pointer;margin:0 6px 6px 0;white-space:nowrap}
.gp-chip:hover{border-color:var(--acc);color:var(--acc)}
.gp-chip small{color:var(--mut)}
.gp-chips{margin-top:10px}.gp-chips h4{margin:0 0 6px;font-size:.8rem;color:var(--mut)}
.gp-empty{color:var(--mut);padding:10px 0}
.gp-more{display:flex;justify-content:center;margin:10px 0}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

let G = null, GT = null, GSEL = null, GQ = "", GEX = "UPSC CSE";
let S = { q: "", subject: "", exam: "UPSC CSE", yearFrom: "", yearTo: "", group: "", skip: 0 };
async function loadG() { if (!G) G = await (await fetch("/data/groups.json?" + Date.now())).json(); return G; }
const ename = eid => G?.ents[eid]?.l || eid;
const tinfo = t => G?.types[t] || { l: t, i: "•" };

/* ---------- global search bar (injected into the Prelims tab row) ---------- */
window.preSearchBar = () => `<span class="ps-bar"><input type="text" id="psq" placeholder="Search questions… (Enter)" title="Words in any order; use quotes for an exact phrase" value="${esc(S.q)}" onkeydown="if(event.key==='Enter'){preSearchGo(this.value)}"></span>`;
window.preSearchGo = q => { S.q = q.trim(); S.skip = 0; S.group = ""; show("p_search"); };

window.searchView = async function () {
  const hq = location.hash.match(/[?&]q=([^&]*)/); if (hq && !S.q) S.q = decodeURIComponent(hq[1]);
  await loadG().catch(() => {});
  const M = await api("/api/prelims/meta?exam=").catch(() => ({ years: [], exams: [] }));
  const years = (M.years || []).slice().sort((a, b) => b - a), exams = (M.exams || []).map(e => e.exam);
  $("#pre").innerHTML = `<div class="gp-wrap">
   <div class="gp-head"><input type="text" id="sq" value="${esc(S.q)}" placeholder="Words in any order; use &quot;quotes&quot; for an exact phrase" onkeydown="if(event.key==='Enter')preSF('q',this.value)">
    <select onchange="preSF('exam',this.value)"><option value="">All exams</option>${["UPSC CSE", ...exams.filter(e => e !== "UPSC CSE")].map(e => `<option ${S.exam === e ? "selected" : ""}>${esc(e)}</option>`).join("")}</select>
    <select id="ssub" onchange="preSF('subject',this.value)"><option value="">All subjects</option></select>
    <select onchange="preSF('yearFrom',this.value)"><option value="">From year</option>${years.map(y => `<option ${+S.yearFrom === y ? "selected" : ""}>${y}</option>`).join("")}</select>
    <select onchange="preSF('yearTo',this.value)"><option value="">To year</option>${years.map(y => `<option ${+S.yearTo === y ? "selected" : ""}>${y}</option>`).join("")}</select>
    <button class="btn" onclick="preSF('q',document.getElementById('sq').value)">Search</button></div>
   <div id="sgrp"></div><div id="sres"><div class="gp-empty">Searching…</div></div></div>`;
  document.getElementById("sq").focus();
  // group suggestions
  const words = S.q.toLowerCase().replace(/"/g, "").split(/\s+/).filter(w => w.length >= 2);
  if (G && words.length) {
    const has = (e, w) => new RegExp("(^|[^a-z0-9])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(e.l);
    const sug = Object.entries(G.ents).filter(([, e]) => words.every(w => has(e, w))).sort((a, b) => b[1].n - a[1].n).slice(0, 10);
    if (sug.length) document.getElementById("sgrp").innerHTML = `<div class="gp-sec" style="margin-top:0">Matching groups</div><div>${sug.map(([id, e]) => `<span class="gp-chip" onclick="preOpenGroup('${id}')">${tinfo(e.t).i} ${esc(e.l)} <small>${e.n}</small></span>`).join("")}</div>`;
  }
  loadResults(false);
};
window.preSF = (k, v) => { S[k] = k === "q" ? v.trim() : v; S.skip = 0; if (k === "q") { const b = document.getElementById("psq"); if (b) b.value = S.q; return searchView(); } loadResults(false); };
async function loadResults(append) {
  const box = document.getElementById("sres"); if (!box) return;
  if (!S.q && !S.group) { box.innerHTML = `<div class="gp-empty">Type keywords above. Words can be in any order and match the start of words ("scheme" also finds "schemes"); put a phrase in quotes for an exact match.</div>`; return; }
  const qs = new URLSearchParams({ q: S.q, exam: S.exam, subject: S.subject, yearFrom: S.yearFrom, yearTo: S.yearTo, group: S.group, skip: S.skip, limit: 40 });
  const r = await api("/api/prelims/search?" + qs).catch(e => ({ error: e.message }));
  if (r.error) { box.innerHTML = `<div class="gp-empty">${esc(r.error)}</div>`; return; }
  const sel = document.getElementById("ssub");
  if (sel && !append) sel.innerHTML = `<option value="">All subjects (${r.subjects.reduce((a, s) => a + s.n, 0)})</option>` + r.subjects.map(s => `<option value="${esc(s.subject)}" ${S.subject === s.subject ? "selected" : ""}>${esc(s.subject)} (${s.n})</option>`).join("") + (S.subject && !r.subjects.some(s => s.subject === S.subject) ? `<option selected>${esc(S.subject)}</option>` : "");
  const html = r.items.map(q => qCard(q, r.terms)).join("");
  const head = `<div class="gp-title"><h2>${r.total} question${r.total === 1 ? "" : "s"}</h2><span class="mut">for ${esc(S.q || ename(S.group))}</span>${r.total ? `<button class="btn g s" onclick="preSearchTest()">Practise these (${Math.min(r.total, 200)})</button>` : ""}</div>`;
  const more = r.total > S.skip + r.items.length ? `<div class="gp-more"><button class="btn g" onclick="preSMore()">Show more</button></div>` : "";
  if (append) { box.querySelector(".gp-more")?.remove(); box.insertAdjacentHTML("beforeend", html + more); }
  else box.innerHTML = head + (html || `<div class="gp-empty">No questions match. Try fewer words or a different exam filter.</div>`) + more;
}
window.preSMore = () => { S.skip += 40; loadResults(true); };
window.preSearchTest = async () => {
  const qs = new URLSearchParams({ q: S.q, exam: S.exam, subject: S.subject, yearFrom: S.yearFrom, yearTo: S.yearTo, group: S.group, limit: 200 });
  const r = await api("/api/prelims/search?" + qs);
  window.preCreateTest({ qids: r.items.map(q => q.qid), order: "year", title: "Search: " + (S.q || ename(S.group)) });
};
const hl = (s, terms) => {
  let out = esc(s);
  (terms || []).forEach(t => { if (t.length < 2) return; out = out.replace(new RegExp("(" + esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>"); });
  return out;
};
function qCard(q, terms) {
  const opts = Object.entries(q.options || {}).map(([k, v]) => `(${k}) ${v}`).join("   ");
  const grp = G?.q[q.qid]?.[3] || [];
  return `<div class="gp-q" onclick="preOpenQ('${q.qid}')"><div class="m"><b>${q.year || ""}</b><span>${esc(q.examTag || q.exam)}</span><span>${esc(q.subject)} › ${esc(q.theme || "")}</span><span>${q.qid}</span></div>
   <div class="s">${hl(q.stem, terms)}</div><div class="s mut" style="font-size:.82rem;margin-top:4px">${hl(opts, terms)}</div>
   ${grp.length ? `<div style="margin-top:6px">${grp.slice(0, 5).map(e => `<span class="gp-chip" onclick="event.stopPropagation();preOpenGroup('${e}')">${tinfo(G.ents[e]?.t).i} ${esc(ename(e))}</span>`).join("")}</div>` : ""}</div>`;
}
window.preOpenQ = async qid => {
  const q = await api("/api/prelims/questions/" + qid);
  let m = document.getElementById("gpModal");
  if (!m) { m = document.createElement("div"); m.id = "gpModal"; m.className = "tp-modal"; m.onclick = e => { if (e.target === m) m.remove(); }; document.body.appendChild(m); }
  m.innerHTML = `<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>${esc(qid)}</b><button class="btn g s" onclick="document.getElementById('gpModal').remove()">Close ✕</button></div>${window.preQCard ? window.preQCard(q) : esc(q.stem)}</div>`;
  m.scrollTop = 0;
};
document.addEventListener("keydown", e => { if (e.key === "Escape") document.getElementById("gpModal")?.remove(); });

/* ---------- Groups tab ---------- */
window.preOpenGroup = eid => { document.getElementById("gpModal")?.remove(); document.getElementById("tpModal")?.remove(); GSEL = eid; GT = G?.ents[eid]?.t || GT; show("p_group"); };
function counts() {
  const ex = GEX ? G.exams.indexOf(GEX) : -1, c = {};
  for (const [, [e, , , ids]] of Object.entries(G.q)) { if (ex >= 0 && e !== ex) continue; for (const id of ids) c[id] = (c[id] || 0) + 1; }
  return c;
}
window.groupView = async function () {
  $("#pre").innerHTML = `<div class="gp-empty">Loading groups…</div>`;
  try { await loadG(); } catch (e) { $("#pre").innerHTML = `<div class="card">Groups not built yet. Run <code>python -X utf8 tools/prelims/groups/build_groups.py</code>.</div>`; return; }
  if (TS === null) try { TS = await (await fetch("/data/tested.json?" + Date.now())).json(); } catch (e) { TS = {}; }
  if (GSEL) return entityView(GSEL);
  const c = counts();
  const types = Object.entries(G.types).map(([t, v]) => [t, v, Object.keys(G.ents).filter(id => G.ents[id].t === t && c[id]).length]).filter(x => x[2]);
  if (!GT || !types.some(x => x[0] === GT)) GT = types[0]?.[0];
  const list = Object.keys(G.ents).filter(id => c[id] && (GQ ? G.ents[id].l.toLowerCase().includes(GQ) : G.ents[id].t === GT)).sort((a, b) => c[b] - c[a]);
  $("#pre").innerHTML = `<div class="gp-wrap"><div class="gp-head"><input type="text" placeholder="Find a group… e.g. NATO, Article 21, Ujjwala, Sarkaria" value="${esc(GQ)}" oninput="preGFind(this.value)">
    <select onchange="preGEx(this.value)">${[["UPSC CSE", "UPSC CSE only"], ["", "All exams"]].map(([v, l]) => `<option value="${v}" ${GEX === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
   <div class="gp-two"><div class="gp-list">${types.map(([t, v, n]) => `<div class="gp-li ${!GQ && t === GT ? "on" : ""}" onclick="preGType('${t}')"><span>${v.i} ${esc(v.l)}</span><small>${n}</small></div>`).join("")}</div>
   <div><div class="gp-title"><h2>${GQ ? `Groups matching “${esc(GQ)}”` : `${tinfo(GT).i} ${esc(tinfo(GT).l)}`}</h2><span class="mut">${list.length} groups · click one to see its questions</span></div>
    ${!GQ ? testedHTML(GT) : ""}<div class="gp-grid">${list.map(id => card(id, c[id])).join("") || `<div class="gp-empty">No groups.</div>`}</div></div></div></div>`;
  const inp = document.querySelector(".gp-head input"); if (GQ && inp) { inp.focus(); inp.setSelectionRange(GQ.length, GQ.length); }
};
function card(id, n) {
  const ex = GEX ? G.exams.indexOf(GEX) : -1, ys = {};
  for (const [, [e, y, , ids]] of Object.entries(G.q)) if ((ex < 0 || e === ex) && ids.includes(id) && y) ys[y] = (ys[y] || 0) + 1;
  const yk = Object.keys(ys).map(Number), lo = Math.min(...yk), hi = Math.max(...yk), span = [];
  const from = Math.max(lo, hi - 15); for (let y = from; y <= hi; y++) span.push(ys[y] || 0);
  const mx = Math.max(1, ...span);
  return `<div class="gp-card" onclick="preOpenGroup('${id}')"><b>${esc(G.ents[id].l)}</b>
   <div class="meta"><span>${n} question${n === 1 ? "" : "s"}</span><span>${yk.length ? (lo === hi ? lo : lo + "–" + hi) : ""}</span></div>
   ${span.length > 1 ? `<div class="yrs" title="questions per year, ${from}–${hi}">${span.map(v => `<i style="height:${100 * v / mx}%"></i>`).join("")}</div>` : ""}</div>`;
}
let TS = null;
const FMT = { code: "select using code", single: "single answer", "how-many": "how many correct", pairs: "pairs", "stmt-i-ii": "statement I / II", match: "match lists" };
/* "What UPSC tests" for a group type (UPSC CSE only, hand-read tagging in tools/prelims/groups/tested_spec.js) */
function testedHTML(t) {
  const d = TS && TS[t]; if (!d) return "";
  return `<div class="card" style="margin-bottom:14px"><h3 style="margin-top:0">What UPSC tests <small class="mut" style="font-weight:400">UPSC CSE 2011–2026 · ${d.used} of ${d.total} questions (loosely related ones left out)</small></h3>
   <p><b>Learn for every item:</b> ${esc(d.checklist)}</p>
   <p class="mut">Question styles: ${d.fmt.map(([f, n]) => `${FMT[f] || f} ${n}`).join(" · ")}</p>
   <div class="tree">${d.angles.map(a => `<details class="node"><summary><b>${esc(a.name)}</b><span class="cnt" style="margin-left:auto">${a.n} Qs · ${a.recent} since 2022</span></summary><div class="kids">
     <p><b>Tested:</b> ${esc(a.tested)}</p><p><b>Learn:</b> ${esc(a.learn)}</p>
     ${a.traps.length ? `<p class="mut"><b>How wrong statements are made:</b> ${a.traps.map(([l, n]) => `${esc(l.toLowerCase())} (${n})`).join(", ")}</p>` : ""}
     <p><button class="btn s" onclick='preCreateTest(${JSON.stringify({ qids: a.q.map(q => q.id), order: "year", title: "Tested angle" })})'>Practice these ${a.n}</button></p>
     ${a.q.map(q => `<div class="leaf" style="cursor:pointer" onclick="preOpenQ('${q.id}')"><span class="cnt">${q.y}</span><span class="grow">${esc(q.s)}…</span></div>`).join("")}</div></details>`).join("")}</div>
   ${d.items.length ? `<p style="margin-bottom:0"><b>Most asked:</b> ${d.items.map(([l, n, y]) => `${esc(l)} (${n}: ${y.map(v => String(v).slice(2)).join(", ")})`).join(" · ")}</p>` : ""}</div>`;
}
window.preGType = t => { GT = t; GQ = ""; groupView(); };
window.preGFind = v => { GQ = v.toLowerCase().trim(); groupView(); };
window.preGEx = v => { GEX = v; groupView(); };
window.preGBack = () => { GSEL = null; groupView(); };
async function entityView(id) {
  const e = G.ents[id]; if (!e) { GSEL = null; return groupView(); }
  S = { ...S, q: "", group: id, skip: 0, exam: GEX, subject: "", yearFrom: "", yearTo: "" };
  const c = counts(), sib = Object.keys(G.ents).filter(x => G.ents[x].t === e.t && x !== id && c[x]).sort((a, b) => c[b] - c[a]).slice(0, 12);
  $("#pre").innerHTML = `<div class="gp-wrap"><div class="gp-head"><button class="btn g" onclick="preGBack()">← All groups</button>
    <span class="mut">${tinfo(e.t).i} ${esc(tinfo(e.t).l)}</span><span style="flex:1"></span>
    <select onchange="preGEx(this.value)">${[["UPSC CSE", "UPSC CSE only"], ["", "All exams"]].map(([v, l]) => `<option value="${v}" ${GEX === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
   <div id="sres"><div class="gp-empty">Loading…</div></div>
   ${sib.length ? `<div class="gp-sec">Related groups</div><div>${sib.map(x => `<span class="gp-chip" onclick="preOpenGroup('${x}')">${esc(G.ents[x].l)} <small>${c[x]}</small></span>`).join("")}</div>` : ""}</div>`;
  await loadResults(false);
}

/* ---------- chips on question review cards ---------- */
window.groupChips = function (q) {
  if (!G) { loadG().then(() => { const el = document.getElementById("gc-" + q.qid); if (el) el.outerHTML = groupChips(q); }).catch(() => {}); return `<div id="gc-${esc(q.qid)}"></div>`; }
  const ids = G.q[q.qid]?.[3] || [];
  if (!ids.length) return "";
  return `<div class="gp-chips"><h4>Groups this question belongs to</h4>${ids.map(id => `<span class="gp-chip" onclick="preOpenGroup('${id}')">${tinfo(G.ents[id]?.t).i} ${esc(ename(id))} <small>${G.ents[id]?.n || ""}</small></span>`).join("")}</div>`;
};
})();
