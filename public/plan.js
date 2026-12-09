/* ---------- Plan tab: what to do today (revise -> learn -> write -> keywords) + answer-writing log ----------
   Unit status lives in MongoDB (/api/syllabus). Revision clock and answer log live in localStorage:
   planRev = {paper: {unitId: {d: "YYYY-MM-DD", n: stage}}}, ansLog = [{qid, paper, date, mins, words, sc[5], fix, marks, year, text}] */
const PL = { more: false, skip: {}, w: null, t0: null, tid: null, sc: [] };
const PL_GAPS = [3, 10, 30, 60];   // spaced revision: days after done, then after each revision
const PL_CRIT = [
  ["Directive", "answered what the question word asks", "Underline the question word first. 'Critically examine' needs both sides and a verdict; 'discuss' needs several angles."],
  ["Intro", "2 lines: context, definition or a fact", "Open with a definition, a data point or a recent event in under 30 words. No history lessons."],
  ["Dimensions", "body covers several angles, not one", "Before writing, jot 4-5 headings (constitutional, political, economic, social, administrative) and write 2 points under each."],
  ["Evidence", "examples, data, reports, cases", "Keep 2-3 facts per topic ready (reports, SC cases, committees, schemes). Put at least one in each paragraph."],
  ["Conclusion", "balanced way forward, tied to the question", "End with a forward-looking line linked to a constitutional value, SDG or a committee recommendation."]];
const plLS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const plSV = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const plDay = (o = 0) => { const d = new Date(Date.now() + o * 864e5); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const plGap = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
const plTarget = m => P === "ESSAY" ? { w: 1100, t: 90 } : m >= 20 ? { w: 300, t: 15 } : m >= 15 ? { w: 250, t: 11 } : { w: 150, t: 7 };
const plUnits = () => SY.subjects.flatMap(s => s.units.map(u => ({ ...u, subj: s.name })));
const plWt = u => +(u.marksPerYear || 0);
const plDone = u => u.status === "done" || u.status === "revised";

function plStreak(LOG) {
  const ds = new Set(LOG.map(x => x.date)); let o = ds.has(plDay()) ? 0 : -1, n = 0;
  while (ds.has(plDay(o))) { n++; o--; } return n;
}

async function planView() {
  const el = $("#plan"); if (!SY) return el.innerHTML = "";
  if (!el.innerHTML) el.innerHTML = `<div class="card mut">Loading…</div>`;
  if (!BANKALL || BANKP !== P) await fetchBank();
  const nm = await noteMap(), td = plDay();
  const U = plUnits(), totW = U.reduce((a, u) => a + plWt(u), 0) || 1;
  const cov = Math.round(100 * U.filter(plDone).reduce((a, u) => a + plWt(u), 0) / totW);
  const RV = plLS("planRev", {}), R = RV[P] = RV[P] || {};
  U.filter(plDone).forEach(u => { if (!R[u.id]) R[u.id] = { d: td, n: u.status === "revised" ? 1 : 0 }; }); plSV("planRev", RV);
  const due = U.filter(plDone).map(u => { const r = R[u.id], g = PL_GAPS[Math.min(r.n, PL_GAPS.length - 1)]; return { u, r, over: plGap(r.d, td) - g }; })
    .filter(x => x.over >= 0).sort((a, b) => b.over - a.over || plWt(b.u) - plWt(a.u));
  const nextU = U.filter(u => !plDone(u)).sort((a, b) => (b.status === "reading") - (a.status === "reading") || plWt(b) - plWt(a)).slice(0, 3);
  const LOG = plLS("ansLog", []), mine = LOG.filter(x => x.paper === P), logged = new Set(mine.map(x => x.qid));
  const usec = Object.fromEntries(U.map(u => [u.section, u]));
  const pool = BANKALL.filter(q => !PL.skip[q.qid] && ((q.status === "revise") || ((q.status || "todo") === "todo" && !logged.has(q.qid))))
    .map(q => { const u = usec[q.section]; return { q, k: (q.status === "revise" ? 1e6 : 0) + (u && u.status !== "todo" ? 1e5 : 0) + (u ? plWt(u) * 100 : 0) + (+q.year || 0) / 100 }; })
    .sort((a, b) => b.k - a.k).map(x => x.q);
  const nW = P === "ESSAY" ? 1 : 2, write = pool.slice(0, PL.more ? 6 : nW);
  const wk = mine.filter(x => plGap(x.date, td) < 7).length, streak = plStreak(LOG);
  const kwN = Object.keys(plLS("kwReady", {})).length;
  const note = u => { const n = (nm[u.section] || [])[0]; return n ? `<button class="btn g pl-b" title="${esc(n.title)}" onclick="goNote('${n.id}')">📘 ${esc(nshort(n.title))}</button>` : ""; };
  const pyq = u => `<button class="btn g pl-b" onclick="openBank(${esc(JSON.stringify(u.section))})">PYQs</button>`;

  const kpi = (v, l, s) => `<div class="pl-kc"><b>${v}</b><span>${l}</span>${s || ""}</div>`;
  let h = `<div class="pl-k">
   ${kpi(cov + "%", "of the paper's marks studied", `<div class="pl-bar"><i style="width:${cov}%"></i></div>`)}
   ${kpi(due.length, "units due for revision")}
   ${kpi(mine.length, `answers written · ${wk} this week`)}
   ${kpi(streak + (streak === 1 ? " day" : " days"), "writing streak (all papers)")}</div>`;

  h += `<div class="card sp pl-step" style="--c:var(--c3)"><h3><span>1</span>Revise <small>${due.length ? `${due.length} due · spaced at ${PL_GAPS.join(" / ")} days` : "nothing due today"}</small></h3>
   ${due.length ? `<table class="pl-t">${due.slice(0, 5).map(({ u, r, over }) => `<tr><td><b>${esc(u.title)}</b><div class="mut">${esc(u.subj)} · revision ${Math.min(r.n + 1, 4)} of 4${over ? ` · ${over} day${over > 1 ? "s" : ""} late` : ""}</div></td>
     <td class="pl-go">${note(u)}${pyq(u)}<button class="btn pl-b" onclick="plRevised('${u.id}')">✓ Revised</button></td></tr>`).join("")}</table>${due.length > 5 ? `<p class="mut">+${due.length - 5} more; clear these first tomorrow.</p>` : ""}`
     : `<p class="mut">Units you mark <b>done</b> come back here after 3, 10, 30 and 60 days. Revise from your notes, then skim the unit's PYQs.</p>`}</div>`;

  h += `<div class="card sp pl-step" style="--c:var(--c0)"><h3><span>2</span>Learn next <small>highest marks first among units not done</small></h3>
   ${nextU.length ? `<table class="pl-t">${nextU.map(u => `<tr><td><b>${esc(u.title)}</b><div class="mut">${esc(u.subj)} · ${f1(plWt(u))} marks per paper${u.lastAsked ? " · last asked " + u.lastAsked : ""}${u.status === "reading" ? " · <b>in progress</b>" : ""}</div></td>
     <td class="pl-go">${note(u)}${pyq(u)}${u.status === "todo" ? `<button class="btn g pl-b" onclick="plUnit('${u.id}','reading')">Start</button>` : ""}<button class="btn pl-b" onclick="plUnit('${u.id}','done')">✓ Done</button></td></tr>`).join("")}</table>`
     : `<p class="mut">Every unit is done. Keep revising and writing.</p>`}</div>`;

  h += `<div class="card sp pl-step" style="--c:var(--c4)"><h3><span>3</span>Write <small>${nW} PYQ${nW > 1 ? "s" : ""} a day, timed · questions marked <i>revise</i> come back first</small></h3>
   ${write.length ? `<table class="pl-t">${write.map(q => { const t = plTarget(+q.marks); return `<tr><td><div class="mut">${q.year} · ${q.marks} marks · ${t.w} words in ${t.t} min${q.status === "revise" ? " · <b>rewrite</b>" : ""}</div>${esc(q.text)}</td>
     <td class="pl-go"><button class="btn pl-b" onclick="planWrite('${q.qid}')">✍ Write now</button><button class="btn g pl-b" onclick="plSkip('${q.qid}')">Skip</button></td></tr>`; }).join("")}</table>
     <button class="kw-more" onclick="PL.more=!PL.more;planView()">${PL.more ? "show fewer" : "show more options"}</button>`
     : `<p class="mut">No unwritten PYQs left for ${P}.</p>`}</div>`;

  h += `<div class="card sp pl-step" style="--c:var(--c1)"><h3><span>4</span>Keywords <small>10 minutes</small></h3>
   <p class="mut">Tick off a few <b>Must know</b> keywords in the Keywords tab: you can write 5 lines on each. ${kwN} ticked ready so far.</p><button class="btn g pl-b" onclick="show('kw')">Open Keywords → Prep plan</button></div>`;

  h += plLogHTML(mine);
  el.innerHTML = h;
}

function plLogHTML(mine) {
  if (!mine.length) return `<div class="card sp"><h3>Answer log</h3><p class="mut">Every answer you write with <b>✍ Write now</b> is scored on 5 checks and saved here. After a few answers you'll see your weakest habit and how to fix it.</p></div>`;
  const avg = i => mine.reduce((a, x) => a + x.sc[i], 0) / mine.length;
  const tot = mine.reduce((a, x) => a + x.sc.reduce((b, c) => b + c, 0), 0) / mine.length;
  const late = mine.filter(x => x.mins > plTarget(+x.marks).t).length;
  const cr = PL_CRIT.map((c, i) => ({ c, i, v: avg(i) })), weak = cr.slice().sort((a, b) => a.v - b.v)[0];
  const rows = mine.slice().reverse().slice(0, 30);
  return `<div class="card sp"><h3>Answer log <small class="mut" style="font-weight:400">${P} · ${mine.length} answers</small></h3>
   <div class="pl-lg"><div><div class="pl-big">${tot.toFixed(1)}<small>/10</small></div><div class="mut">average self-score</div><div class="mut" style="margin-top:6px">${late} of ${mine.length} over time</div></div>
    <div>${cr.map(x => `<div class="bar"><span class="l" title="${esc(x.c[1])}">${x.c[0]}</span><span class="t"><i style="width:${50 * x.v}%"></i></span><span class="n">${x.v.toFixed(1)}/2</span></div>`).join("")}</div>
    <div class="pl-fix"><b>Fix next: ${weak.c[0]}</b><p>${weak.c[2]}</p></div></div>
   <div class="wrap"><table class="pl-t pl-lt"><tr><th>Date</th><th>Question</th><th>Marks</th><th>Time</th><th>Score</th><th>Fix next time</th><th></th></tr>
   ${rows.map(x => { const s = x.sc.reduce((a, b) => a + b, 0), t = plTarget(+x.marks).t; return `<tr><td class="n">${x.date.slice(5)}</td><td>${x.year || ""} · ${esc((x.text || x.qid).slice(0, 90))}${(x.text || "").length > 90 ? "…" : ""}</td><td class="n">${x.marks || ""}</td>
     <td class="n ${x.mins > t ? "pl-over" : ""}">${x.mins || "–"}/${t}m</td><td class="n"><b class="${s < 6 ? "pl-over" : ""}">${s}</b>/10</td><td>${esc(x.fix || "")}</td>
     <td><button class="btn g pl-b" title="Write again" onclick="planWrite('${x.qid}')">↻</button><button class="btn g pl-b" title="Delete" onclick="plDel(${x.ts})">×</button></td></tr>`; }).join("")}</table></div></div>`;
}

/* ---------- writing panel ---------- */
window.planWrite = async id => {
  let q = (BANKALL || []).find(x => x.qid === id); if (!q) try { q = await api("/api/questions/" + encodeURIComponent(id)); } catch (e) { return alert(e.message); }
  PL.w = q; PL.sc = PL_CRIT.map(() => -1); PL.t0 = null; clearInterval(PL.tid);
  const t = plTarget(+q.marks);
  document.querySelectorAll(".pl-ov").forEach(x => x.remove());
  const d = document.createElement("div"); d.className = "pl-ov"; d.onclick = e => { if (e.target === d) plClose(); };
  d.innerHTML = `<div class="card pl-m"><button class="pl-x" onclick="plClose()">×</button>
   <div class="mut">${esc(q.paper || P)} · ${q.year} · ${q.marks} marks · ${esc(q.directive || "")}</div><h3 style="margin:6px 0 10px">${esc(q.text)}</h3>
   <div class="pl-tm"><span>Target <b>${t.w} words</b> in <b>${t.t} min</b></span><span id="pl-clock" class="pl-clock">0:00</span>
    <button class="btn" id="pl-go" onclick="plClock()">▶ Start timer</button></div>
   <p class="mut" style="font-size:.82rem">Write on paper. 1 min: underline the question word, jot 4-5 headings. Then write. Stop the timer when done.</p>
   <div id="pl-chk" class="hide"><h4 style="margin:14px 0 6px">Score yourself honestly (0 = missing, 1 = weak, 2 = good)</h4>
    ${PL_CRIT.map((c, i) => `<div class="pl-cr"><span><b>${c[0]}</b> <small class="mut">${c[1]}</small></span><span>${[0, 1, 2].map(v => `<button class="kw-tick" id="pl-s${i}${v}" onclick="plScore(${i},${v})">${v}</button>`).join("")}</span></div>`).join("")}
    <div class="pl-row"><label>Minutes <input id="pl-min" type="number" min="1" style="width:70px"></label><label>Words (approx) <input id="pl-wd" type="number" min="0" style="width:80px"></label></div>
    <input id="pl-fix" placeholder="One thing to fix next time (e.g. 'add an SC case', 'shorter intro')" style="width:100%;margin-top:8px">
    <div style="margin-top:12px;display:flex;gap:8px"><button class="btn" onclick="plSave()">Save to answer log</button><button class="btn g" onclick="plClose()">Cancel</button></div></div>
   <button class="btn g" id="pl-skipt" style="margin-top:8px" onclick="plClock(true)">Already written? Score it now</button></div>`;
  document.body.appendChild(d);
};
window.plClock = (skip) => {
  const show = () => { $("#pl-chk").classList.remove("hide"); const s = $("#pl-skipt"); if (s) s.remove(); };
  if (skip) { clearInterval(PL.tid); return show(); }
  if (!PL.t0) {
    PL.t0 = Date.now(); const lim = plTarget(+PL.w.marks).t * 60; $("#pl-go").textContent = "■ Stop";
    PL.tid = setInterval(() => { const s = Math.round((Date.now() - PL.t0) / 1000), c = $("#pl-clock"); if (!c) return clearInterval(PL.tid);
      c.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); c.classList.toggle("pl-over", s > lim); }, 1000);
  } else {
    clearInterval(PL.tid); $("#pl-min").value = Math.max(1, Math.round((Date.now() - PL.t0) / 60000)); $("#pl-go").disabled = true; show();
  }
};
window.plScore = (i, v) => { PL.sc[i] = v; [0, 1, 2].forEach(k => $("#pl-s" + i + k).classList.toggle("on", k === v)); };
window.plClose = () => { clearInterval(PL.tid); document.querySelectorAll(".pl-ov").forEach(x => x.remove()); };
window.plSave = async () => {
  if (PL.sc.some(v => v < 0)) return alert("Score all 5 checks first.");
  const q = PL.w, s = PL.sc.reduce((a, b) => a + b, 0), LOG = plLS("ansLog", []);
  LOG.push({ ts: Date.now(), qid: q.qid, paper: q.paper || P, date: plDay(), mins: +$("#pl-min").value || 0, words: +$("#pl-wd").value || 0, sc: PL.sc.slice(), fix: $("#pl-fix").value.trim(), marks: q.marks, year: q.year, text: q.text });
  plSV("ansLog", LOG); plClose();
  const st = s < 6 ? "revise" : "attempted"; await patch(q.qid, { status: st }, true);
  const b = (BANKALL || []).find(x => x.qid === q.qid); if (b) b.status = st;
  if (TAB === "plan") planView();
};
window.plDel = ts => { if (!confirm("Delete this log entry?")) return; plSV("ansLog", plLS("ansLog", []).filter(x => x.ts !== ts)); planView(); };
window.plSkip = id => { PL.skip[id] = 1; planView(); };
window.plRevised = id => {
  const RV = plLS("planRev", {}), R = RV[P] = RV[P] || {}, r = R[id] || { n: 0 }; R[id] = { d: plDay(), n: r.n + 1 }; plSV("planRev", RV);
  const u = SY.subjects.flatMap(s => s.units).find(x => x.id === id);
  if (u && u.status === "done") return plUnit(id, "revised", true); planView();
};
window.plUnit = async (id, st, keepClock) => {
  try {
    await api("/api/syllabus/" + id, { method: "PATCH", body: JSON.stringify({ status: st }) });
    const u = SY.subjects.flatMap(s => s.units).find(x => x.id === id); if (u) u.status = st;
    if (st === "done" && !keepClock) { const RV = plLS("planRev", {}); (RV[P] = RV[P] || {})[id] = { d: plDay(), n: 0 }; plSV("planRev", RV); }
    OV = await api("/api/overview"); side(); planView();
  } catch (e) { alert(e.message); }
};
/* the old Practice tab is gone: send PYQ-bank "Practise" buttons to the timed writing panel */
window.practise = id => planWrite(id);

document.head.insertAdjacentHTML("beforeend", `<style>
.pl-k{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px}.pl-kc{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.pl-kc b{display:block;font-size:1.5rem}.pl-kc span{color:var(--mut);font-size:.82rem}.pl-bar{height:6px;background:var(--line);border-radius:4px;margin-top:6px;overflow:hidden}.pl-bar i{display:block;height:100%;background:var(--ok)}
.pl-step{border-left:4px solid var(--c)}.pl-step h3{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.pl-step h3>span{background:var(--c);color:#fff;border-radius:50%;width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;font-size:.85rem}
.pl-step h3 small,.pl-lt small{color:var(--mut);font-weight:400;font-size:.8rem}
.pl-t{width:100%;border-collapse:collapse}.pl-t td,.pl-t th{padding:8px 6px;border-top:1px solid var(--line);vertical-align:middle;text-align:left;font-size:.9rem}.pl-t .mut{font-size:.78rem}
.pl-go{white-space:nowrap;text-align:right!important;width:1%}.pl-b{padding:3px 10px;font-size:.78rem;margin:2px 0 2px 6px}
.pl-over{color:#d64545!important}.pl-lg{display:grid;grid-template-columns:150px 1fr 1fr;gap:20px;align-items:start;margin-bottom:12px}.pl-big{font-size:2.2rem;font-weight:700}.pl-big small{font-size:1rem;color:var(--mut)}
.pl-fix{background:color-mix(in srgb,var(--acc) 8%,transparent);border-radius:10px;padding:10px 12px}.pl-fix p{margin:4px 0 0;font-size:.86rem;line-height:1.5}
.pl-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:999;display:flex;align-items:flex-start;justify-content:center;padding:6vh 16px;overflow:auto}
.pl-m{max-width:760px;width:100%;position:relative}.pl-x{position:absolute;right:10px;top:8px;border:0;background:none;font-size:1.4rem;cursor:pointer;color:var(--mut)}
.pl-tm{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.pl-clock{font:700 1.6rem monospace}
.pl-cr{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:5px 0;border-top:1px solid var(--line)}.pl-cr .kw-tick{margin-left:4px;min-width:34px}
.pl-row{display:flex;gap:16px;margin-top:10px;font-size:.86rem;color:var(--mut)}
@media(max-width:800px){.pl-k{grid-template-columns:1fr 1fr}.pl-lg{grid-template-columns:1fr}}
</style>`);
