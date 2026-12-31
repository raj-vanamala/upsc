/* Prelims: year -> subject -> theme and subject -> theme practice, test runner, result + review, analysis, bank, history.
   Uses globals from index.html: $, esc, api, P, TAB, PREMETA, side, head, show, COL. */
(function () {
const css = `
.pre-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.pre-bar select{width:auto}
.tree .node{border:1px solid var(--line);border-radius:var(--r);background:var(--card);margin-bottom:8px}
.tree .node>summary{list-style:none;cursor:pointer;padding:11px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.tree .node>summary::-webkit-details-marker{display:none}
.tree .node>summary:before{content:"▸";color:var(--mut);transition:transform .15s}.tree .node[open]>summary:before{transform:rotate(90deg)}
.tree .kids{padding:0 12px 10px 26px}
.tree .leaf{display:flex;gap:10px;align-items:center;padding:6px 8px;border-radius:8px}.tree .leaf .r{display:flex;gap:8px;align-items:center;flex-wrap:nowrap;white-space:nowrap}.tree .leaf:hover{background:var(--soft)}
.tree .grow{flex:1;min-width:0}.tree .cnt{color:var(--mut);font-size:.82rem;font-variant-numeric:tabular-nums}
.mini{height:6px;width:90px;background:var(--soft);border-radius:4px;overflow:hidden;display:inline-block;vertical-align:middle}.mini i{display:block;height:100%;background:var(--ok)}
.btn.s{padding:4px 10px;font-size:.8rem}
.ychips{display:flex;gap:4px;flex-wrap:wrap}.ychips span{font-size:.72rem;padding:0 6px;border-radius:6px;background:var(--soft);color:var(--mut)}
/* runner */
.run{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:16px;align-items:start}
@media(max-width:900px){.run{grid-template-columns:1fr}}
.run-top{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:12px;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:4}
.run-top .timer{font-size:1.5rem}
.qtext{font-size:1.02rem;white-space:pre-line;margin:6px 0 14px}
.opt{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:11px 14px;margin-bottom:8px;cursor:pointer}
.opt:hover{border-color:var(--acc)}.opt b{min-width:22px;color:var(--mut)}
.opt.sel{border-color:var(--acc);background:var(--accb)}.opt.sel b{color:var(--acc)}
.opt.right{border-color:var(--ok);background:rgba(19,160,90,.12)}.opt.wrongpick{border-color:var(--bad);background:rgba(221,68,68,.12)}
.orow{display:flex;gap:8px;align-items:stretch;margin-bottom:8px}.orow .opt{margin-bottom:0;flex:1}.xbtn{flex:none;width:44px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--mut);cursor:pointer;font-size:1rem}.xbtn:hover{border-color:var(--bad);color:var(--bad)}.xbtn.on{background:rgba(221,68,68,.12);border-color:var(--bad);color:var(--bad)}.opt.struck{opacity:.45}.opt.struck span{text-decoration:line-through}.elim{border:1px dashed var(--line);border-radius:10px;padding:9px 12px;margin:2px 0 10px;font-size:.86rem;color:var(--mut)}.elim b{color:var(--text)}
.opt .tag{margin-left:auto;font-size:.75rem;font-weight:600;white-space:nowrap}
.pal{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:6px}
.pal button{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:6px 0;cursor:pointer;font-variant-numeric:tabular-nums;font-size:.85rem}
.pal .ans{background:var(--acc);color:#fff;border-color:transparent}.pal .mk{box-shadow:inset 0 -3px 0 var(--warn)}
.pal .cur{outline:2px solid var(--text);outline-offset:1px}
.pal .ok{background:var(--ok);color:#fff;border-color:transparent}.pal .bad{background:var(--bad);color:#fff;border-color:transparent}.pal .skip{background:var(--soft);color:var(--mut)}
.legend{display:flex;flex-wrap:wrap;gap:10px;font-size:.75rem;color:var(--mut);margin-top:10px}.legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
/* result */
.score{display:flex;gap:26px;align-items:center;flex-wrap:wrap}.score .big{font-size:2.6rem;font-weight:800;line-height:1}
.an{border-left:3px solid var(--acc);padding:8px 12px;margin:10px 0;background:var(--soft);border-radius:0 9px 9px 0}
.an h4{margin:0 0 4px;font-size:.78rem;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}
.an.trap{border-color:var(--bad)}.an.tip{border-color:var(--ok)}.an.auto{border-color:var(--c3)}.an.exp{border-color:var(--acc)}
.an p{margin:4px 0}.an ul{margin:4px 0;padding-left:18px}
.expl{white-space:pre-line}
.rv-filter{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.chip{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:3px 11px;font-size:.8rem;cursor:pointer;color:var(--mut)}.chip.on{background:var(--accb);color:var(--acc);border-color:transparent;font-weight:600}
.warnq{font-size:.78rem;color:var(--warn)}
.kbd{font:11px/1 ui-monospace,monospace;border:1px solid var(--line);border-bottom-width:2px;border-radius:4px;padding:1px 4px;color:var(--mut)}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

const PRE_TABS = [["p_tree", "Practice"], ["p_trap", "Trap patterns"], ["p_group", "Groups"], ["p_bank", "Question bank"], ["p_hist", "Tests & scores"], ["p_papers", "Papers"]];
let SUBJ = localStorage.getItem("preSubj") || "", EXAM = localStorage.getItem("preExam") ?? "UPSC CSE", VIEW = localStorage.getItem("preView") || "year";
let TEST = null, CURQ = 0, RESP = {}, TSTART = 0, QSTART = 0, TICK = null, REVIEW = null, RVF = "all";
const pct = (a, b) => (b ? Math.round(100 * a / b) : 0);
const L = { a: "A", b: "B", c: "C", d: "D" };
const prog = (x) => x.attempted ? `<span class="mini" title="${x.correct}/${x.attempted} correct on last try"><i style="width:${pct(x.correct, x.n)}%"></i></span> <span class="cnt">${x.attempted}/${x.n} done · ${pct(x.correct, x.attempted)}% right</span>` : `<span class="cnt">${x.n} Qs · not started</span>`;
const fmtT = s => { s = Math.max(0, Math.round(s)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

window.openPrelims = async function () {
  P = "PRE"; try { localStorage.setItem("paper", "PRE") } catch (e) {}
  if (!TAB.startsWith("p_")) TAB = "p_tree";
  const m = location.hash.match(/^#prelims\/test\/(\w+)/);
  if (m) { TAB = "p_hist"; show(TAB); return preOpen(m[1]); }
  show(TAB);
};
window.preHead = function () {
  $("#ttl").textContent = "Prelims · GS Paper I";
  $("#sub").textContent = "Previous-year MCQs by year → subject → topic, timed tests with UPSC marking (+2 / −0.66), and a review of every question's traps.";
  $("#tabs").classList.remove("hide");
  $("#tabs").innerHTML = PRE_TABS.map(([k, l]) => `<button class="${k === TAB || (TAB === "p_run" && k === "p_tree") ? "on" : ""}" onclick="show('${k}')">${l}</button>`).join("") + (window.preSearchBar ? preSearchBar() : "");
};
window.preShow = async function (t) {
  try { localStorage.setItem("tab", t === "p_run" ? "p_tree" : t) } catch (e) {}
  if (t !== "p_run") clearInterval(TICK);
  if (t === "p_tree") return treeView();
  if (t === "p_ana") return treeView();
  if (t === "p_trap") return window.trapView ? trapView() : null;
  if (t === "p_group") return window.groupView ? groupView() : null;
  if (t === "p_org") return treeView();
  if (t === "p_search") return window.searchView ? searchView() : null;
  if (t === "p_bank") return bankView();
  if (t === "p_papers") { $("#pre").innerHTML = ""; return window.PP && PP.view(window.PRE_PK || "PRE_GS", $("#pre")); }
  if (t === "p_hist") return histView();
};
const subjSel = () => (PREMETA?.subjects?.length > 1) ? `<label class="chk">Subject <select onchange="preSetSubj(this.value)"><option value="">All subjects</option>${PREMETA.subjects.map(s => `<option ${s === SUBJ ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></label>` : "";
const examBar = (extra = "", withSubj = false) => `<div class="pre-bar">${withSubj ? subjSel() : ""}<label class="chk">Exam
  <select onchange="preSetExam(this.value)">${[["UPSC CSE", "UPSC CSE only"], ["", "All exams"]].concat((PREMETA?.exams || []).filter(e => e.exam !== "UPSC CSE").map(e => [e.exam, e.exam])).map(([v, l]) => {
    const n = v === "" ? PREMETA?.exams.reduce((s, e) => s + e.n, 0) : PREMETA?.exams.find(e => e.exam === v)?.n;
    return `<option value="${esc(v)}" ${v === EXAM ? "selected" : ""}>${esc(l)}${n ? " (" + n + ")" : ""}</option>`; }).join("")}</select></label>${extra}</div>`;
window.preSetSubj = v => { SUBJ = v; localStorage.setItem("preSubj", v); preShow(TAB); };
window.preSetExam = v => { EXAM = v; localStorage.setItem("preExam", v); preShow(TAB); };

/* ---------------- Practice tree ---------------- */
async function treeView() {
  const M = await api("/api/prelims/meta?exam=" + encodeURIComponent(EXAM));
  const node = (label, x, filters, inner, open = false) => `<details class="node" ${open ? "open" : ""}><summary><b>${label}</b>${prog(x)}<span style="margin-left:auto;display:flex;gap:6px">${practiceBtns(filters, x.n)}</span></summary><div class="kids">${inner}</div></details>`;
  const leaf = (t, filters) => `<div class="leaf"><span class="grow">${esc(t.theme)}${t.years ? `<span class="ychips" style="margin-top:3px">${t.years.slice(0, 10).map(y => `<span>${String(y).slice(2)}</span>`).join("")}${t.years.length > 10 ? `<span>+${t.years.length - 10}</span>` : ""}</span>` : ""}</span><span class="r">${prog(t)}${practiceBtns(filters, t.n)}</span></div>`;
  let body;
  if (VIEW === "year") body = M.byYear.map((y, i) => node(`${y.year}`, y, { year: y.year },
    y.subjects.map(s => node(esc(s.subject), s, { year: y.year, subject: s.subject }, s.themes.map(t => leaf({ ...t, years: null }, { year: y.year, subject: s.subject, theme: t.theme })).join(""))).join(""))).join("");
  else body = M.bySubject.map(s => node(esc(s.subject), s, { subject: s.subject },
    `<div class="seg" style="margin:4px 0 8px"><span class="mut" style="padding:6px 10px">Topics grouped by book unit</span></div>` +
    s.units.map(u => node(esc(u.unit), u, { subject: s.subject, unit: u.unit }, u.themes.map(t => leaf(t, { subject: s.subject, theme: t.theme })).join(""))).join(""))).join("");
  $("#pre").innerHTML = examBar(`<span class="seg"><button class="${VIEW === "year" ? "on" : ""}" onclick="preView('year')">Year → Subject → Topic</button><button class="${VIEW === "subject" ? "on" : ""}" onclick="preView('subject')">Subject → Topic (all years)</button></span>`) +
    `<div class="grid g4"><div class="card stat"><b>${M.total}</b><span>questions${EXAM ? " · " + esc(EXAM) : " · all exams"}</span></div>
     <div class="card stat"><b>${M.years.length}</b><span>years · ${M.years[M.years.length - 1] || "–"}–${M.years[0] || "–"}</span></div>
     <div class="card stat"><b>${M.overall.attempted}</b><span>attempted at least once</span><div class="prog"><i style="width:${pct(M.overall.attempted, M.total)}%"></i></div></div>
     <div class="card stat"><b>${pct(M.overall.correct, M.overall.attempted)}%</b><span>right on your latest attempt</span></div></div>
     <div class="tree sp">${body || `<div class="card empty"><h3>No questions</h3><p class="mut">Run <code>npm run seed</code> to load the prelims data.</p></div>`}</div>`;
}
/* accordion: everything in Prelims starts closed; opening one section closes its siblings (and what was open inside them) */
document.addEventListener("toggle", e => {
  const d = e.target; if (!d.open || !d.closest || !d.closest("#pre")) return;
  [...d.parentElement.children].forEach(s => { if (s !== d && s.tagName === "DETAILS" && s.open) { s.querySelectorAll("details[open]").forEach(x => x.open = false); s.open = false; } });
}, true);
window.preView = v => { VIEW = v; localStorage.setItem("preView", v); treeView(); };
function practiceBtns(filters, n) {
  const f = esc(JSON.stringify(filters));
  return `<button class="btn s" onclick='event.preventDefault();event.stopPropagation();preStart(${f},${n})'>Practice ${n}</button>` +
    (n > 10 ? `<button class="btn g s" title="10 random questions from here" onclick='event.preventDefault();event.stopPropagation();preStart(${f},10,"random")'>10 random</button>` : "");
}
window.preStart = async function (filters, n, order = "year") {
  const f = { exam: EXAM || undefined, ...filters };
  const title = [filters.year, filters.subject, filters.unit, filters.theme].filter(Boolean).join(" → ") + (order === "random" ? " · random " + n : "");
  await createTest({ filters: f, count: n, order, title: title || "Practice" });
};
window.preCreateTest = body => createTest(body);
async function createTest(body) {
  try { TEST = await api("/api/prelims/tests", { method: "POST", body: JSON.stringify(body) }); } catch (e) { return alert(e.message); }
  RESP = {}; CURQ = 0; TSTART = Date.now(); saveLocal(); runView();
}
const saveLocal = () => { try { localStorage.setItem("preRun", JSON.stringify({ id: TEST.id, RESP, CURQ, TSTART })); } catch (e) {} };

/* ---------------- Test runner ---------------- */
function runView() {
  TAB = "p_run"; SECTIONS.forEach(s => $("#" + s).classList.add("hide")); $("#pre").classList.remove("hide"); head(); window.scrollTo(0, 0);
  QSTART = Date.now(); clearInterval(TICK);
  $("#pre").innerHTML = `<div class="run-top"><b style="flex:1;min-width:200px">${esc(TEST.title)}</b><span class="mut" id="rAns"></span><span class="timer" id="rTm"></span>
    <button class="btn g" onclick="preAbandon()">Save &amp; exit</button><button class="btn" onclick="preSubmit()">Submit test</button></div>
    <div class="run"><div class="card" id="rQ"></div><div class="card" style="position:sticky;top:64px"><h3>Questions</h3><div class="pal" id="rPal"></div>
    <div class="legend"><span><i style="background:var(--acc)"></i>Answered</span><span><i style="background:var(--soft);box-shadow:inset 0 -3px 0 var(--warn)"></i>Marked</span><span><i style="background:var(--soft)"></i>Not answered</span></div>
    <p class="mut" style="font-size:.8rem">Marking: +${TEST.marking.right} right, ${TEST.marking.wrong} wrong, 0 skipped.</p></div></div>`;
  drawQ(); const tick = () => { const left = TEST.minutes * 60 - (Date.now() - TSTART) / 1000; const el = $("#rTm"); if (!el) return clearInterval(TICK);
    el.textContent = TEST.minutes ? (left < 0 ? "+" : "") + fmtT(Math.abs(left)) : fmtT((Date.now() - TSTART) / 1000); el.classList.toggle("over", TEST.minutes && left < 0); };
  tick(); TICK = setInterval(tick, 1000);
}
function track() { const id = TEST.questions[CURQ]?.qid; if (!id) return; const r = RESP[id] || (RESP[id] = { ans: null, flag: false, secs: 0 }); r.secs += (Date.now() - QSTART) / 1000; QSTART = Date.now(); }
function drawQ() {
  const q = TEST.questions[CURQ], r = RESP[q.qid] || {};
  $("#rQ").innerHTML = `<div class="meta mut">Q${CURQ + 1} of ${TEST.questions.length} · ${esc(q.examTag || q.exam)} · ${esc(q.theme)} · <i>${esc(q.pattern?.qtype || "")}</i></div>
   <div class="qtext">${esc(q.stem)}</div>
   ${["a", "b", "c", "d"].map(k => { const st = (r.struck || []).includes(k); return `<div class="orow"><button class="opt ${r.ans === k ? "sel" : ""} ${st ? "struck" : ""}" onclick="prePick('${k}')"><b>(${k})</b><span>${esc(q.options?.[k] || "—")}</span></button><button class="xbtn ${st ? "on" : ""}" title="${st ? "Bring this option back" : "Strike this option out"} (Shift+${k.toUpperCase()})" onclick="preStrike('${k}')">${st ? "↺" : "✕"}</button></div>`; }).join("")}
   ${elimNote(r)}
   ${q.needsReview ? `<div class="warnq">⚠ This question came from an OCR scan and may contain a typo. Check the explanation after you submit.</div>` : ""}
   <div class="acts"><button class="btn g" onclick="preGo(${CURQ - 1})" ${CURQ ? "" : "disabled"}>← Prev</button>
   <button class="btn g" onclick="preMark()">${r.flag ? "★ Marked for review" : "☆ Mark for review"}</button><button class="btn g" onclick="prePick(null)">Clear</button>
   <button class="btn" onclick="preGo(${CURQ + 1})" ${CURQ < TEST.questions.length - 1 ? "" : "disabled"}>Next →</button></div>`;
  const answered = TEST.questions.filter(x => RESP[x.qid]?.ans).length;
  $("#rAns").textContent = `${answered}/${TEST.questions.length} answered`;
  $("#rPal").innerHTML = TEST.questions.map((x, i) => { const s = RESP[x.qid] || {}; return `<button class="${s.ans ? "ans" : ""} ${s.flag ? "mk" : ""} ${i === CURQ ? "cur" : ""}" onclick="preGo(${i})">${i + 1}</button>`; }).join("");
}
function elimNote(r) {
  const n = 4 - (r.struck || []).length, R = TEST.marking?.right ?? 2, W = Math.abs(TEST.marking?.wrong ?? -0.66), ev = R / n - W * (1 - 1 / n);
  const adv = n === 1 ? "Only one left: answer it." : n === 4 ? "Nothing struck yet. Strike any option you are sure is wrong. A blind guess earns about nothing." : ev > 0.05 ? `Worth a guess: about ${ev >= 0 ? "+" : ""}${ev.toFixed(2)} marks per attempt.` : "Not worth guessing yet.";
  return `<div class="elim">Options left: <b>${n}</b> of 4 · ${adv} <span style="float:right">Strike with ✕ or Shift + A–D</span></div>`;
}
window.preStrike = k => { const q = TEST.questions[CURQ]; track(); const r = RESP[q.qid], a = r.struck || (r.struck = []), i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else { a.push(k); if (r.ans === k) r.ans = null; } saveLocal(); drawQ(); };
window.prePick = k => { const q = TEST.questions[CURQ]; track(); RESP[q.qid].ans = RESP[q.qid].ans === k ? null : k; saveLocal(); drawQ(); };
window.preMark = () => { const q = TEST.questions[CURQ]; track(); RESP[q.qid].flag = !RESP[q.qid].flag; saveLocal(); drawQ(); };
window.preGo = i => { if (i < 0 || i >= TEST.questions.length) return; track(); CURQ = i; saveLocal(); drawQ(); window.scrollTo({ top: 0 }); };
window.preAbandon = () => { track(); saveLocal(); clearInterval(TICK); show("p_hist"); };
window.preSubmit = async function () {
  track();
  const un = TEST.questions.filter(x => !RESP[x.qid]?.ans).length;
  if (!confirm(un ? `${un} question(s) unanswered (scored 0). Submit now?` : "Submit the test?")) return;
  clearInterval(TICK);
  REVIEW = await api(`/api/prelims/tests/${TEST.id}/submit`, { method: "POST", body: JSON.stringify({ responses: RESP, seconds: Math.round((Date.now() - TSTART) / 1000) }) });
  try { localStorage.removeItem("preRun"); } catch (e) {}
  PREMETA = await api("/api/prelims/meta?exam="); RVF = "all"; CURQ = 0; resultView();
};
document.addEventListener("keydown", e => {
  if (TAB !== "p_run" || !TEST || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if (e.shiftKey && "abcd".includes(k) && k.length === 1) { e.preventDefault(); preStrike(k); return; }
  if ("abcd".includes(k) && k.length === 1) prePick(k); else if (k >= "1" && k <= "4") prePick("abcd"[+k - 1]);
  else if (e.key === "ArrowRight") preGo(CURQ + 1); else if (e.key === "ArrowLeft") preGo(CURQ - 1);
  else if (k === "m") preMark(); else if (k === "x") prePick(null);
});

/* ---------------- Result + review ---------------- */
function outcome(q) { if (q.dropped) return "drop"; const a = REVIEW.responses?.[q.qid]?.ans; return !a ? "skip" : a === q.answer ? "ok" : "bad"; }
function resultView() {
  TAB = "p_run"; head(); const R = REVIEW.result, qs = REVIEW.questions;
  const risky = qs.filter(q => outcome(q) === "bad").length;
  const tbl = (obj, label) => `<table><tr><th>${label}</th><th>Qs</th><th>Right</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th><th>Net marks</th></tr>${Object.entries(obj).sort((a, b) => b[1].n - a[1].n).map(([k, v]) =>
    `<tr><td>${esc(k)}</td><td>${v.n}</td><td style="color:var(--ok)">${v.correct}</td><td style="color:var(--bad)">${v.wrong}</td><td>${v.skipped}</td><td>${v.correct + v.wrong ? pct(v.correct, v.correct + v.wrong) + "%" : "–"}</td><td>${(v.correct * 2 - v.wrong * 0.66).toFixed(2)}</td></tr>`).join("")}</table>`;
  const flags = qs.filter(q => REVIEW.responses?.[q.qid]?.flag);
  const flagOk = flags.filter(q => outcome(q) === "ok").length, flagBad = flags.filter(q => outcome(q) === "bad").length;
  $("#pre").innerHTML = `<div class="run-top"><b style="flex:1">${esc(REVIEW.title)} · result</b><button class="btn g" onclick="show('p_hist')">All tests</button><button class="btn g" onclick="preRetry('wrong')">Retake wrong + skipped</button><button class="btn" onclick="show('p_tree')">New test</button></div>
  <div class="card"><div class="score"><div><div class="big">${R.score}</div><div class="mut">out of ${R.max}</div></div>
   <div class="grid g4" style="flex:1"><div class="stat"><b style="color:var(--ok)">${R.correct}</b><span>correct (+${(R.correct * REVIEW.marking.right).toFixed(2)})</span></div>
   <div class="stat"><b style="color:var(--bad)">${R.wrong}</b><span>wrong (${R.negative})</span></div><div class="stat"><b>${R.skipped}</b><span>skipped</span></div>
   <div class="stat"><b>${R.accuracy}%</b><span>accuracy on attempted · ${fmtT(REVIEW.seconds || 0)} total</span></div></div></div>
   <div class="prog" style="height:10px;display:flex"><i style="width:${pct(R.correct, R.n)}%;background:var(--ok)"></i><i style="width:${pct(R.wrong, R.n)}%;background:var(--bad)"></i></div>
   <div class="note">${insight(R, risky, flags.length, flagOk, flagBad)}</div></div>
  <div class="grid g2 sp"><div class="card"><h3>By topic</h3><div class="wrap">${tbl(R.byTheme, "Topic")}</div></div><div class="card"><h3>By question type</h3><div class="wrap">${tbl(R.byType, "Type")}</div></div></div>
  <div class="card sp" id="rv"><h3>Review every question</h3><div class="rv-filter">${[["all", "All"], ["bad", "Wrong"], ["skip", "Skipped"], ["ok", "Correct"], ["flag", "Marked"], ...(qs.some(q => q.dropped) ? [["drop", "Dropped by UPSC"]] : [])].map(([k, l]) => `<button class="chip ${RVF === k ? "on" : ""}" onclick="preRvf('${k}')">${l} (${k === "all" ? qs.length : k === "flag" ? flags.length : qs.filter(q => outcome(q) === k).length})</button>`).join("")}</div>
  <div class="pal" id="rvPal" style="margin-bottom:14px"></div><div id="rvQ"></div></div>`;
  drawReview();
}
function insight(R, risky, nflag, flagOk, flagBad) {
  const out = [];
  const net = R.correct * 2 - R.wrong * 0.66;
  if (R.wrong) out.push(`Negative marking cost you <b>${(R.wrong * 0.66).toFixed(2)}</b> marks. Leaving all ${R.wrong} wrong answers blank would have scored ${(R.correct * 2).toFixed(2)}.`);
  const be = R.correct + R.wrong ? R.correct / (R.correct + R.wrong) : 0;
  out.push(`Your hit rate on attempted questions is <b>${Math.round(be * 100)}%</b>. Under UPSC marking, a guess pays off only when your chance of being right is above 25%. If you can eliminate one option, a blind pick among the remaining three is still worth taking (33% > 25%).`);
  if (nflag) out.push(`Marked-for-review questions: ${flagOk} right, ${flagBad} wrong. ${flagBad > flagOk ? "Your doubtful picks mostly went wrong, so skip more of them." : "Your doubtful picks mostly went right, so trusting your instinct is paying off."}`);
  return out.join("<br>");
}
window.preRvf = k => { RVF = k; CURQ = 0; resultView(); document.getElementById("rv").scrollIntoView(); };
function rvList() { return REVIEW.questions.filter(q => RVF === "all" || (RVF === "flag" ? REVIEW.responses?.[q.qid]?.flag : outcome(q) === RVF)); }
function drawReview() {
  const list = rvList(); if (!list.length) { $("#rvPal").innerHTML = ""; $("#rvQ").innerHTML = `<p class="mut">Nothing here.</p>`; return; }
  CURQ = Math.min(CURQ, list.length - 1);
  $("#rvPal").innerHTML = list.map((q, i) => `<button class="${outcome(q)} ${i === CURQ ? "cur" : ""}" onclick="preRvGo(${i})" title="${esc(q.theme)}">${REVIEW.questions.indexOf(q) + 1}</button>`).join("");
  const q = list[CURQ], r = REVIEW.responses?.[q.qid] || {};
  $("#rvQ").innerHTML = qReviewCard(q, r.ans, r) + `<div class="acts"><button class="btn g" onclick="preRvGo(${CURQ - 1})" ${CURQ ? "" : "disabled"}>← Prev</button><button class="btn" onclick="preRvGo(${CURQ + 1})" ${CURQ < list.length - 1 ? "" : "disabled"}>Next →</button></div>`;
}
window.preRvGo = i => { const n = rvList().length; if (i < 0 || i >= n) return; CURQ = i; drawReview(); document.getElementById("rvQ").scrollIntoView({ block: "nearest" }); };
window.preRetry = async function (which) {
  const ids = REVIEW.questions.filter(q => !["ok", "drop"].includes(outcome(q))).map(q => q.qid);
  if (!ids.length) return alert("Nothing to retake: everything was correct.");
  await createTest({ qids: ids, order: "random", title: "Retake: " + REVIEW.title });
};

// Shared question card with answer, explanation and analysis (used in review + bank)
function qReviewCard(q, picked, r = {}) {
  const res = q.dropped ? "Dropped by UPSC, not scored" : !picked ? "Skipped" : picked === q.answer ? "Correct" : "Wrong";
  const col = q.dropped || !picked ? "var(--mut)" : picked === q.answer ? "var(--ok)" : "var(--bad)";
  const A = q.analysis || {};
  return `<div class="meta mut"><b style="color:${col}">${picked !== undefined ? res : ""}</b> ${picked !== undefined ? "·" : ""} ${esc(q.examTag || q.exam)} · ${esc(q.unit)} → <b>${esc(q.theme)}</b> · <i>${esc(q.pattern?.qtype || "")}</i>${r.secs ? ` · ${Math.round(r.secs)}s spent` : ""}${q.stats?.attempts ? ` · your record ${q.stats.correct}/${q.stats.attempts}` : ""}</div>
  <div class="qtext">${esc(q.stem)}</div>
  ${["a", "b", "c", "d"].map(k => `<div class="opt ${k === q.answer ? "right" : ""} ${k === picked && k !== q.answer && !q.dropped ? "wrongpick" : ""}"><b>(${k})</b><span>${esc(q.options?.[k] || "—")}</span>
   ${k === q.answer ? `<span class="tag" style="color:var(--ok)">${q.dropped ? "Likely intended answer (question dropped by UPSC)" : "✓ Correct answer"}</span>` : k === picked ? `<span class="tag" style="color:var(--bad)">✗ Your answer</span>` : ""}</div>`).join("")}
  ${(r.struck || []).length ? `<div class="elim">Your eliminations: <b>${r.struck.map(k => "(" + k + ")").join(", ")}</b> · ${r.struck.includes(q.answer) ? `<b style="color:var(--bad)">You struck the correct answer (${q.answer}).</b> Strike only options you are sure are wrong.` : `<b style="color:var(--ok)">The correct answer stayed in.</b>${picked && picked !== q.answer ? " You narrowed it down, then picked the wrong survivor: re-check the statements that separate the options left." : ""}`}</div>` : ""}
  ${A.trap ? `<div class="an trap"><h4>The trap in this question</h4><p>${esc(A.trap)}</p></div>` : ""}
  ${A.concept ? `<div class="an exp"><h4>Concept: what makes the answer right</h4><p>${esc(A.concept)}</p></div>` : ""}
  ${A.approach ? `<div class="an tip"><h4>How to crack it in the exam</h4><p>${esc(A.approach)}</p></div>` : ""}
  ${A.tip ? `<div class="an tip"><h4>Tip for similar questions</h4><p>${esc(A.tip)}</p></div>` : ""}
  ${window.trapCard ? trapCard(q) : ""}
  ${window.groupChips ? groupChips(q) : ""}
  ${framingNotes(q)}
  ${q.explanation ? `<div class="an exp"><h4>Explanation (from the source book${q.needsReview ? ", OCR text" : ""})</h4><div class="expl">${esc(q.explanation)}</div></div>` : ""}
  <div class="acts"><button class="btn g s" onclick="preBm('${q.qid}',${!q.bookmarked},this)">${q.bookmarked ? "★ Bookmarked" : "☆ Bookmark"}</button>
  <input type="text" style="flex:1;min-width:220px" placeholder="Your note for this question…" value="${esc(q.note || "")}" onchange="preNote('${q.qid}',this.value)"></div>`;
}
window.preBm = async (id, v, el) => { await api("/api/prelims/questions/" + id, { method: "PATCH", body: JSON.stringify({ bookmarked: v }) }); el.textContent = v ? "★ Bookmarked" : "☆ Bookmark"; el.setAttribute("onclick", `preBm('${id}',${!v},this)`); };
window.preNote = (id, v) => api("/api/prelims/questions/" + id, { method: "PATCH", body: JSON.stringify({ note: v }) });

// Automatic framing analysis derived from the option structure (works for every question)
function framingNotes(q) {
  const p = q.pattern || {}, out = [];
  const T = p.qtype || "";
  if (p.notes && p.notes.length) out.push(...p.notes);
  if (!out.length) {
    if (p.minKnowledge && p.statements) {
      if (p.minKnowledge.length < p.statements) out.push(`<b>Elimination shortcut:</b> knowing only statement${p.minKnowledge.length > 1 ? "s" : ""} ${p.minKnowledge.join(" & ")} was enough to pin down (${q.answer}). The other statement${p.statements - p.minKnowledge.length > 1 ? "s were" : " was"} not needed, given how the four options are built.`);
      else out.push(`<b>No shortcut:</b> the options are built so that you had to judge all ${p.statements} statements to reach (${q.answer}).`);
      if (p.stmtFrequency) { const f = Object.entries(p.stmtFrequency).sort((a, b) => b[1] - a[1]); const all4 = f.filter(x => x[1] >= 3).map(x => x[0]); if (all4.length) out.push(`Statement${all4.length > 1 ? "s" : ""} ${all4.join(", ")} appear${all4.length > 1 ? "" : "s"} in 3+ options. The setter assumes most aspirants know ${all4.length > 1 ? "them" : "it"}; the real test is in the remaining statements.`); }
      if (p.extremeOptionCorrect) out.push(`The answer is the extreme option (all or none). Aspirants tend to avoid extremes, and UPSC uses that hesitation.`);
    }
    if (/How-many/.test(T)) out.push(`<b>"How many" format:</b> no elimination is possible. You must judge every statement independently, and a single wrong verdict changes the count. Guess only if you are sure of all but one statement.`);
    if (/Pairs|Match/.test(T)) out.push(`<b>Pairs/match:</b> treat each pair as its own True/False. Setters often swap two items that belong together in the same theme (same era, same article range) to catch partial recall.`);
    if (/Assertion|Statement I-II/.test(T)) out.push(`<b>Assertion/Statement-I-II:</b> judge each statement independently first. The usual trap is two true statements where the second does not actually explain the first.`);
    if (p.negativeStem) out.push(`<b>Negative stem (NOT / incorrect):</b> three options are true, so read each option as T/F and pick the odd one. Under time pressure people answer the positive version of the question.`);
    if (p.absoluteWords) out.push(`<b>Absolute qualifiers</b> in ${Object.entries(p.absoluteWords).map(([k, w]) => `statement ${k} (“${w.join("”, “")}”)`).join("; ")}. Words like “only”, “all” or “cannot” make a statement false if there is even one exception, so test each one against the exceptions you know.`);
    if (p.stmtTruth && Object.keys(p.stmtTruth).length) out.push(`Statement verdicts: ${Object.entries(p.stmtTruth).map(([k, v]) => `${k} ${v ? "✓" : "✗"}`).join(" · ")}.`);
  }
  return out.length ? `<div class="an auto"><h4>Framing analysis: how the options are built</h4><ul>${out.map(x => `<li>${x}</li>`).join("")}</ul></div>` : "";
}
window.preQCard = qReviewCard;

/* ---------------- Analysis ---------------- */
async function anaView() {
  const A = await api("/api/prelims/analysis?exam=" + encodeURIComponent(EXAM) + "&subject=" + encodeURIComponent(SUBJ)), F = A.framing;
  const years = A.years, recent = years.slice(-12);
  const mx = Math.max(1, ...A.themes.flatMap(t => recent.map(y => t.years[y] || 0)));
  const types = A.qtypes.map(x => x[0]);
  $("#pre").innerHTML = examBar("", true) + `<div class="grid g4"><div class="card stat"><b>${A.totals.questions}</b><span>questions · ${A.totals.from}–${A.totals.to}</span></div>
   <div class="card stat"><b>${(A.totals.questions / Math.max(1, A.totals.years)).toFixed(1)}</b><span>questions per year (avg)</span></div>
   <div class="card stat"><b>${A.themes.length}</b><span>topics</span></div><div class="card stat"><b>${A.totals.attempted}</b><span>you've attempted · ${pct(A.totals.correctLast, A.totals.attempted)}% right last time</span></div></div>
  <div class="card sp"><h3>Framing intelligence: patterns in how the setter builds options</h3>
   <div class="grid g4">
    <div class="stat"><b>${F.partialKnowledgePct ?? "–"}%</b><span>of code-style statement questions can be solved without knowing every statement (avg ${F.avgMinKnowledge} of ${F.avgStatements} needed)</span></div>
    <div class="stat"><b>${F.extremeCorrectPct ?? "–"}%</b><span>of code questions have the extreme option (“all”/“none”/“1,2,3 and 4”) as the answer</span></div>
    <div class="stat"><b>${F.longestCorrectPct ?? "–"}%</b><span>of the time the longest option is correct (random = 25%)</span></div>
    <div class="stat"><b>${F.stmtTruePct ?? "–"}%</b><span>of ${F.stmtTotal} individually judged statements were TRUE</span></div></div>
   ${F.absolute.length ? `<h3 style="margin-top:18px">Absolute words in statements: how often the statement was actually TRUE</h3>${F.absolute.map(w => `<div class="bar"><span class="l">“${esc(w.word)}” (${w.n})</span><span class="t"><i style="width:${pct(w.true, w.n)}%;background:${pct(w.true, w.n) < 40 ? "var(--bad)" : "var(--ok)"}"></i></span><span class="n">${pct(w.true, w.n)}% true</span></div>`).join("")}<p class="mut">The base rate is ${F.stmtTruePct}% true. A word whose bar is well below that is a real “falsifier”; one near or above it is a myth to unlearn.</p>` : ""}
   ${F.hedge.length ? `<h3 style="margin-top:14px">Soft words (may / can / subject to)</h3>${F.hedge.map(w => `<div class="bar"><span class="l">“${esc(w.word)}” (${w.n})</span><span class="t"><i style="width:${pct(w.true, w.n)}%"></i></span><span class="n">${pct(w.true, w.n)}% true</span></div>`).join("")}` : ""}
   <p class="mut">Answer-key spread: ${["a", "b", "c", "d"].map(k => `(${k}) ${pct(A.keyDist[k] || 0, A.totals.questions)}%`).join(" · ")}. There is no position bias worth gaming. ${F.negativeStems} questions have a NOT/incorrect stem.</p></div>
  <div class="card sp"><h3>Question type by year (how UPSC changed the format)</h3><div class="wrap"><table><tr><th>Type</th>${recent.map(y => `<th style="text-align:center">${String(y).slice(2)}</th>`).join("")}<th>Σ</th></tr>
   ${types.map(t => `<tr><td>${esc(t)}</td>${recent.map(y => { const v = A.qtypeByYear[y]?.[t] || 0; return `<td style="text-align:center">${v ? `<div class="hm" style="background:rgba(138,79,208,${.3 + .7 * v / 10})">${v}</div>` : '<span class="mut">·</span>'}</td>`; }).join("")}<td><b>${A.qtypes.find(x => x[0] === t)[1]}</b></td></tr>`).join("")}</table></div></div>
  <div class="card sp"><h3>Topic × year heatmap (last ${recent.length} exam years)</h3><div class="wrap"><table><tr><th>Topic</th>${recent.map(y => `<th style="text-align:center">${String(y).slice(2)}</th>`).join("")}<th>Total</th><th>Last 5 yrs</th><th>Your accuracy</th></tr>
   ${A.themes.map(t => `<tr><td title="${esc(t.unit)}">${esc(t.theme)}</td>${recent.map(y => { const v = t.years[y] || 0; return `<td style="text-align:center">${v ? `<div class="hm" style="background:rgba(47,95,208,${.25 + .75 * v / mx})">${v}</div>` : '<span class="mut">·</span>'}</td>`; }).join("")}<td><b>${t.n}</b></td><td>${t.recent}</td><td>${t.att ? pct(t.cor, t.att) + "% of " + t.att : "–"}</td></tr>`).join("")}</table></div></div>`;
}

/* ---------------- Bank ---------------- */
let BANK = { q: "", theme: "", year: "", qtype: "", status: "" };
async function bankView() {
  const M = await api("/api/prelims/meta?exam=" + encodeURIComponent(EXAM));
  const themes = [...new Set(M.bySubject.filter(s => !SUBJ || s.subject === SUBJ).flatMap(s => s.themes.map(t => t.theme)))].sort();
  $("#pre").innerHTML = examBar("", true) + `<div class="filters"><input type="text" id="kq" class="wide" placeholder="Search question & option text…" value="${esc(BANK.q)}">
   <select id="kt"><option value="">All topics</option>${themes.map(t => `<option ${BANK.theme === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>
   <select id="ky"><option value="">All years</option>${M.years.map(y => `<option ${+BANK.year === y ? "selected" : ""}>${y}</option>`).join("")}</select>
   <select id="kp"><option value="">All types</option>${M.qtypes.map(t => `<option ${BANK.qtype === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>
   <select id="ks"><option value="">Any status</option>${[["new", "Not attempted"], ["wrong", "Wrong last time"], ["everWrong", "Ever wrong"], ["correct", "Right last time"], ["bookmarked", "Bookmarked"]].map(([v, l]) => `<option value="${v}" ${BANK.status === v ? "selected" : ""}>${l}</option>`).join("")}</select>
   <button class="btn" onclick="preBankTest()">Practise these</button></div><div id="kl"></div>`;
  ["kq", "kt", "ky", "kp", "ks"].forEach(i => $("#" + i).addEventListener(i === "kq" ? "input" : "change", loadBank));
  loadBank();
}
function bankFilters() {
  BANK = { q: $("#kq").value, theme: $("#kt").value, year: $("#ky").value, qtype: $("#kp").value, status: $("#ks").value };
  const f = { exam: EXAM || undefined, subject: SUBJ || undefined, q: BANK.q || undefined, theme: BANK.theme || undefined, year: BANK.year || undefined, qtype: BANK.qtype || undefined };
  if (BANK.status === "bookmarked") f.bookmarked = 1; else if (BANK.status) f.status = BANK.status;
  return f;
}
let bankT;
async function loadBank() {
  clearTimeout(bankT); bankT = setTimeout(async () => {
    const f = bankFilters(), p = new URLSearchParams(Object.entries(f).filter(([, v]) => v != null));
    const d = await api("/api/prelims/questions?limit=150&" + p);
    $("#kl").innerHTML = `<p class="mut">${d.count} questions${d.count > 150 ? " (showing first 150)" : ""}. Click a question to see the answer and analysis.</p>` +
      d.questions.map(q => `<details class="q"><summary style="cursor:pointer"><span class="meta">${esc(q.examTag || q.exam)} · ${esc(q.theme)} · <i>${esc(q.pattern?.qtype || "")}</i>${q.stats?.attempts ? ` · ${q.stats.last === "correct" ? "✓" : q.stats.last === "wrong" ? "✗" : "–"} last try` : ""}${q.analysis ? " · 🔍 deep analysis" : ""}</span><div style="white-space:pre-line">${esc(q.stem)}</div></summary>${qReviewCard(q, undefined)}</details>`).join("");
  }, 200);
}
window.preBankTest = async () => { const f = bankFilters(); await createTest({ filters: f, count: 50, order: "random", title: "Bank selection" + (f.theme ? " · " + f.theme : "") }); };

/* ---------------- History ---------------- */
async function histView() {
  const list = await api("/api/prelims/tests");
  let resume = null; try { resume = JSON.parse(localStorage.getItem("preRun") || "null"); } catch (e) {}
  const done = list.filter(t => t.submittedAt), open = list.filter(t => !t.submittedAt);
  const avg = done.length ? Math.round(done.reduce((s, t) => s + (t.result?.accuracy || 0), 0) / done.length) : 0;
  $("#pre").innerHTML = `<div class="grid g4"><div class="card stat"><b>${done.length}</b><span>tests submitted</span></div><div class="card stat"><b>${done.reduce((s, t) => s + t.n, 0)}</b><span>questions answered in tests</span></div>
   <div class="card stat"><b>${avg}%</b><span>average accuracy</span></div><div class="card stat"><b>${done.length ? Math.max(...done.map(t => pct(t.result.score, t.result.max))) + "%" : "–"}</b><span>best score (% of max)</span></div></div>
   ${open.length ? `<div class="card sp"><h3>Unfinished tests</h3>${open.map(t => `<div class="leaf" style="display:flex;gap:10px;align-items:center;padding:6px 0"><span style="flex:1">${esc(t.title)} · ${t.n} Qs · ${new Date(t.createdAt).toLocaleString()}</span><button class="btn s" onclick="preResume('${t.id}')">${resume && resume.id === t.id ? "Resume" : "Start"}</button><button class="btn g s" onclick="preDel('${t.id}')">Delete</button></div>`).join("")}</div>` : ""}
   <div class="card sp"><h3>Submitted tests</h3>${done.length ? `<div class="wrap"><table><tr><th>Test</th><th>When</th><th>Qs</th><th>Score</th><th>Right</th><th>Wrong</th><th>Skipped</th><th>Accuracy</th><th>Time</th><th></th></tr>
   ${done.map(t => `<tr><td>${esc(t.title)}</td><td>${new Date(t.submittedAt).toLocaleDateString()}</td><td>${t.n}</td><td><b>${t.result.score}</b> / ${t.result.max}</td><td style="color:var(--ok)">${t.result.correct}</td><td style="color:var(--bad)">${t.result.wrong}</td><td>${t.result.skipped}</td><td>${t.result.accuracy}%</td><td>${fmtT(t.seconds || 0)}</td><td><button class="btn g s" onclick="preOpen('${t.id}')">Review</button></td></tr>`).join("")}</table></div>
   <h3 style="margin-top:16px">Accuracy trend</h3><div style="display:flex;gap:4px;align-items:flex-end;height:120px">${done.slice().reverse().slice(-40).map(t => `<div title="${esc(t.title)}: ${t.result.accuracy}%" style="flex:1;max-width:26px;height:${Math.max(4, t.result.accuracy)}%;background:${t.result.accuracy >= 60 ? "var(--ok)" : t.result.accuracy >= 40 ? "var(--warn)" : "var(--bad)"};border-radius:4px 4px 0 0"></div>`).join("")}</div>` : `<p class="mut">No tests yet. Start one from the Practice tab.</p>`}</div>`;
}
window.preOpen = async id => { REVIEW = await api("/api/prelims/tests/" + id); RVF = "all"; CURQ = 0; resultView(); };
window.preResume = async id => {
  TEST = await api("/api/prelims/tests/" + id); let s = null; try { s = JSON.parse(localStorage.getItem("preRun") || "null"); } catch (e) {}
  if (s && s.id === id) { RESP = s.RESP || {}; CURQ = s.CURQ || 0; TSTART = s.TSTART || Date.now(); } else { RESP = {}; CURQ = 0; TSTART = Date.now(); }
  saveLocal(); runView();
};
window.preDel = async id => { if (!confirm("Delete this unfinished test?")) return; await api("/api/prelims/tests/" + id, { method: "DELETE" }); histView(); };
})();
