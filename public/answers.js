/* Mains "Answer Structure" section (GS2): how to structure any GS2 answer.
   Data: /data/gs2_structure.json, built by tools/answer_structure/build_gs2_structure.py
   (11 question shapes, 30 topic frameworks, every PYQ tagged with shape, parts and word budget).
   Views: overview (#notes) · topic (#notes?topic=) · shape list (#notes?shape=) · skeleton drill (#notes?drill=1)
   Uses globals: $, esc, setPaper, practise. */
(function () {
const css = `
main.as-main{max-width:1380px}
#notes .as-hero{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 22px;margin-bottom:16px}
#notes .as-hero h3{margin:0 0 4px;font-size:1.15rem}#notes .as-hero p{margin:0;color:var(--mut);font-size:.88rem}
#notes .as-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:14px 0 4px}
#notes .as-tile{background:var(--soft);border-radius:12px;padding:10px 14px}
#notes .as-tile b{display:block;font-size:1.35rem;line-height:1.2}#notes .as-tile span{font-size:.8rem;color:var(--mut)}
#notes h4.as-h{margin:22px 0 10px;font-size:1rem;display:flex;align-items:center;gap:10px}
#notes h4.as-h small{color:var(--mut);font-weight:400;font-size:.8rem}
#notes .as-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
#notes .as-step{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:.86rem;line-height:1.45}
#notes .as-step b{display:block;color:var(--acc);font-size:.78rem;text-transform:uppercase;letter-spacing:.05em;margin-bottom:3px}
#notes .as-step i{font-style:normal;color:var(--mut)}
#notes .as-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
#notes .as-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:.86rem}
#notes .as-card.click{cursor:pointer}#notes .as-card.click:hover{border-color:var(--acc)}
#notes .as-card h5{margin:0 0 4px;font-size:.93rem;display:flex;gap:8px;align-items:baseline}
#notes .as-card h5 small{margin-left:auto;color:var(--mut);font-weight:400}
#notes .as-spot{color:var(--mut);font-size:.8rem;margin-bottom:6px}
#notes ol.as-sk{margin:4px 0 6px;padding-left:20px}#notes ol.as-sk li{margin:2px 0}
#notes .as-tip{border-left:3px solid var(--warn);padding:3px 0 3px 9px;font-size:.8rem;color:var(--mut);margin-top:6px}
#notes .as-blocks{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px}
#notes .as-tp{display:flex;gap:8px;align-items:center;width:100%;text-align:left;background:none;border:1px solid transparent;border-radius:9px;padding:6px 8px;cursor:pointer;color:var(--text);font:inherit;font-size:.85rem}
#notes .as-tp:hover{background:var(--soft);border-color:var(--line)}
#notes .as-tp .nm{flex:1;line-height:1.3}#notes .as-tp .mn{font-size:.72rem;color:var(--acc);font-weight:600;white-space:nowrap}
#notes .as-tp .ct{font-size:.74rem;color:var(--mut);white-space:nowrap;min-width:64px;text-align:right}
#notes .pr{font-size:.68rem;font-weight:700;border-radius:6px;padding:1px 6px}
#notes .pr-A{background:rgba(212,68,68,.14);color:var(--bad)}#notes .pr-B{background:rgba(217,138,0,.15);color:var(--warn)}#notes .pr-C{background:var(--soft);color:var(--mut)}
#notes .tr-rising{color:var(--ok)}#notes .tr-falling{color:var(--mut)}#notes .tr-steady{color:var(--mut)}
#notes table.as-t{width:100%;border-collapse:collapse;font-size:.84rem;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
#notes table.as-t td,#notes table.as-t th{padding:7px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
#notes table.as-t th{background:var(--soft);font-size:.78rem;color:var(--mut);font-weight:600}
#notes .as-first{background:var(--accb);border:1px solid var(--line);border-radius:12px;padding:12px 16px;font-size:.87rem;line-height:1.5}
#notes .as-first ol{margin:6px 0 0;padding-left:20px}
#notes .as-bar{position:sticky;top:0;z-index:5;background:var(--bg);display:flex;gap:8px;align-items:center;padding:8px 0 10px;border-bottom:1px solid var(--line);margin-bottom:14px;flex-wrap:wrap}
#notes .as-bar .cr{flex:1;font-size:.84rem;color:var(--mut);min-width:200px}#notes .as-bar .cr b{color:var(--text)}
#notes .as-bar .btn{padding:6px 12px;font-size:.84rem}
#notes .as-yr{display:flex;gap:3px;flex-wrap:wrap;margin:8px 0}
#notes .as-yr span{display:flex;flex-direction:column;align-items:center;font-size:.64rem;color:var(--mut);width:30px}
#notes .as-yr i{display:block;width:100%;height:16px;border-radius:4px;background:var(--soft);margin-bottom:2px}
#notes .as-yr i.h1{background:rgba(47,95,208,.45)}#notes .as-yr i.h2{background:var(--acc)}
#notes .chips{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0}
#notes .chip{font-size:.74rem;background:var(--soft);border-radius:99px;padding:2px 9px;color:var(--text)}
#notes .chip.sh{background:var(--accb);color:var(--acc)}
#notes .as-mn{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}
#notes .as-mn .big{font-size:1.6rem;font-weight:800;color:var(--acc);letter-spacing:.04em;line-height:1}
#notes .as-mn .full{color:var(--mut);font-size:.84rem;margin-top:4px}
#notes .as-ang{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin-top:10px}
#notes .as-ang div{background:var(--soft);border-radius:10px;padding:8px 11px;font-size:.84rem;line-height:1.4}
#notes .as-ang b{display:block;font-size:.8rem;margin-bottom:2px}
#notes .as-vb{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
#notes .as-vb ul{margin:4px 0 0;padding-left:18px;font-size:.83rem;line-height:1.45}#notes .as-vb li{margin:2px 0}
#notes .as-model{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--ok);border-radius:12px;padding:14px 16px;font-size:.87rem;line-height:1.5}
#notes .as-model .qq{font-style:italic;color:var(--mut);margin-bottom:8px}
#notes .as-model .lab{font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;color:var(--ok);font-weight:700;margin-top:8px}
#notes .as-model ul{margin:2px 0 4px;padding-left:20px}
#notes details.as-q{background:var(--card);border:1px solid var(--line);border-radius:12px;margin-bottom:8px}
#notes details.as-q summary{cursor:pointer;padding:10px 14px;font-size:.87rem;line-height:1.45;list-style:none}
#notes details.as-q summary::-webkit-details-marker{display:none}
#notes details.as-q summary .m{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:.74rem;color:var(--mut);margin-bottom:3px}
#notes details.as-q .in{padding:0 14px 12px;font-size:.85rem}
#notes .as-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:900px){#notes .as-two{grid-template-columns:1fr}}
#notes .as-bud{display:flex;height:22px;border-radius:6px;overflow:hidden;font-size:.7rem;color:#fff;margin:6px 0}
#notes .as-bud div{display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden}
#notes .as-parts{margin:4px 0;padding-left:20px}#notes .as-parts li{margin:3px 0}
#notes .as-drill textarea{min-height:170px;font:inherit;font-size:.9rem;line-height:1.5}
#notes .as-timer{font-size:1.4rem;font-weight:700;font-variant-numeric:tabular-nums}
#notes .as-timer.over{color:var(--bad)}
#notes .as-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
#notes .as-f select{width:auto}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

let D = null, TMR = null;
const SHAPE_ORDER = ["statement", "institution", "bilateral", "concept", "measures", "legal", "federal", "grouping", "compare", "evaluate", "impact"];
const hashArg = k => { const m = location.hash.match(new RegExp("[?&]" + k + "=([^&]+)")); return m ? decodeURIComponent(m[1]) : null; };
const pct = (a, b) => Math.round(100 * a / b);
const go = h => { history.replaceState(null, "", h); route(); window.scrollTo(0, 0); };
const root = () => $("#notes");
const short = t => t.replace(/ \(.*\)$/, "");

/* The answer-writing material now lives inside the Notes tab. This file supplies building blocks to notes.js. */
window.ansView = async function () { try { history.replaceState(null, "", "#notes"); } catch (e) {} if (typeof show === "function") show("notes"); };
const _show = window.show;
if (typeof _show === "function") window.show = function (t) { if (t !== "notes") clearInterval(TMR); return _show.apply(this, arguments); };
window.asGo = go;
window.asPractise = async qid => { await setPaper("GS2"); practise(qid); };
const NID = {}; /* structure topic name -> notes topic id */
const noteLink = k => "#notes?topic=" + encodeURIComponent(NID[k] || k);

function route() {
  clearInterval(TMR);
  const t = hashArg("topic"), s = hashArg("shape"), d = hashArg("drill");
  if (s && D.archetypes[s]) return shapeView(s);
  if (d) return drillView();
  if (typeof nbOpen === "function") return nbOpen(t ? (NID[t] || t) : null);
}

window.AS = {
  ready: async () => { if (!D) D = await (await fetch("/data/gs2_structure.json?v=" + Date.now())).json(); return D; },
  setIds: m => Object.assign(NID, m),
  wants: () => !!(hashArg("shape") || hashArg("drill")),
  route: () => route(),
  topic: k => D && D.topics[k],
  method: () => methodHTML(),
  framework: k => frameworkHTML(k),
  pyqs: k => D.topics[k].qids.map(id => D.questions.find(q => q.qid === id)).filter(Boolean).map(q => qCard(q)).join(""),
  arrow: t => arrow(t)
};

/* ---------------- the answer method (shown at the top of GS2 notes) ---------------- */
function methodHTML() {
  const m = D.meta, N = m.total, ac = Object.fromEntries(m.arch);
  return `
  <div class="as-tiles" style="margin-top:4px">
    <div class="as-tile"><b>${pct(m.multi, N)}%</b><span>multi-part questions. Answer every part, in order</span></div>
    <div class="as-tile"><b>${pct(m.quote, N)}%</b><span>start from a quote or statement. Take a stance</span></div>
    <div class="as-tile"><b>${m.cases}</b><span>need case law</span></div>
    <div class="as-tile"><b>${m.measures}</b><span>ask for measures or suggestions</span></div>
    <div class="as-tile"><b>11</b><span>question shapes cover all ${N} PYQs</span></div>
  </div>
  <h4 class="as-h">The 4-step routine <small>the first 60–90 seconds, before you write</small></h4>
  <div class="as-steps">
   <div class="as-step"><b>1 · Read</b>Underline the task word and <u>count the parts</u>. A missed part costs about 40% of the marks.</div>
   <div class="as-step"><b>2 · Match the shape</b>Which of the 11 shapes is it? The shape gives your <u>headings</u>.</div>
   <div class="as-step"><b>3 · Fill</b>Under each heading, cover the relevant dimensions. Every 2nd–3rd point: an Article, case, committee or data point.</div>
   <div class="as-step"><b>4 · Finish</b>3 way-forward points (cite a committee) + a 1-line conclusion tied to a constitutional value.</div>
  </div>
  <h4 class="as-h">Word and time budget</h4>
  <table class="as-t"><tr><th>Marks</th><th>Words</th><th>Time</th><th>Intro</th><th>Body</th><th>Way forward + conclusion</th><th>Headings</th></tr>
   <tr><td>10</td><td>150</td><td>7 min</td><td>15–20 (1 hook)</td><td>~100 · 8–10 points</td><td>~30</td><td>2–3</td></tr>
   <tr><td>15</td><td>250</td><td>11 min</td><td>25–30</td><td>~170 · 12–15 points</td><td>~50</td><td>3–4</td></tr></table>
  <h4 class="as-h">The 11 question shapes <small>click a shape to see every PYQ of that shape</small></h4>
  <div class="as-grid">${SHAPE_ORDER.map(k => shapeCard(k, ac[k] || 0)).join("")}</div>
  <h4 class="as-h">Task words: what each one demands</h4>
  <table class="as-t"><tr><th>Directive</th><th>PYQs</th><th>What the examiner wants</th></tr>
   ${m.dir.map(([d, n]) => `<tr><td><b>${esc(d)}</b></td><td>${n}</td><td>${esc(D.directives[d] || "")}</td></tr>`).join("")}</table>`;
}

/* ---------------- per-topic framework + model skeleton (part D of a topic note) ---------------- */
function frameworkHTML(k) {
  const v = D.topics[k]; if (!v) return "";
  const md = v.model, mq = md && D.questions.find(q => q.qid === md.qid);
  return `
  <h4>Shapes UPSC uses for this topic</h4>
  <div class="chips">${v.arch.map(([a, n]) => `<span class="chip sh">${esc(D.archetypes[a].name)} · ${n}</span>`).join("")}${v.dir.map(([d, n]) => `<span class="chip">${esc(d)} · ${n}</span>`).join("")}</div>
  <h4>Points generator: <span style="color:var(--acc)">${esc(v.mn)}</span> <small class="mut" style="font-weight:400">(${esc(v.mnFull)})</small></h4>
  <div class="as-ang">${v.angles.map(([h, p]) => `<div><b>${esc(h)}</b>${esc(p)}</div>`).join("")}</div>
  <p class="mut" style="font-size:.85rem;margin:8px 0 0">The question's <b>shape</b> gives the headings; <b>${esc(v.mn)}</b> gives the points under them.</p>
  ${mq ? `<h4>Model skeleton on a real PYQ <small class="mut" style="font-weight:400">copy the structure, not the words</small></h4>
  <div class="as-model"><div class="qq">${mq.year} · ${mq.marks} marks: ${esc(mq.text)}</div>
   <div class="lab">Intro</div>${esc(md.intro)}
   ${md.body.map(([h, pts]) => `<div class="lab">${esc(h)}</div><ul>${pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`).join("")}
   ${md.wf && md.wf.length ? `<div class="lab">Way forward</div><ul>${md.wf.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
   <div class="lab">Conclusion</div>${esc(md.concl)}</div>` : ""}`;
}
const arrow = t => t === "rising" ? "▲" : t === "falling" ? "▼" : "▬";
const trendTxt = t => t === "rising" ? "<span class='tr-rising'>rising</span>" : t === "falling" ? "falling" : "steady";

function shapeCard(k, n, noClick) {
  const a = D.archetypes[k];
  return `<div class="as-card ${noClick ? "" : "click"}" ${noClick ? "" : `onclick="asGo('#notes?shape=${k}')"`}><h5>${esc(a.name)}<small>${n} PYQs</small></h5>
   <div class="as-spot">Spot it: ${esc(a.spot)}</div><ol class="as-sk">${a.headings.map(h => `<li>${esc(h)}</li>`).join("")}</ol><div class="as-tip">${esc(a.tip)}</div></div>`;
}

/* ---------------- one PYQ card ---------------- */
function budgetBar(b) {
  return `<div class="as-bud"><div style="width:${100 * b.intro / b.words}%;background:#8a96b3">Intro ${b.intro}</div><div style="width:${100 * b.body / b.words}%;background:var(--acc)">Body ${b.body}</div><div style="width:${100 * b.close / b.words}%;background:var(--ok)">WF + concl ${b.close}</div></div>`;
}
function skeletonFor(q) {
  const a = D.archetypes[q.arch]; let hs = a.headings.slice();
  if (q.also.includes("measures") && !hs.some(h => /measure|way forward|reform/i.test(h))) hs.push("Measures / way forward (the question asks for it: give it equal weight)");
  return hs;
}
function qCard(q, open) {
  const t = D.topics[q.topic], hs = skeletonFor(q), multi = q.parts.length > 1;
  return `<details class="as-q" ${open ? "open" : ""}><summary><div class="m"><b>${q.year}</b> · ${q.marks} marks · ${esc(q.directive)} <span class="chip sh">${esc(D.archetypes[q.arch].name)}</span>${multi ? `<span class="chip">${q.parts.length} parts</span>` : ""}${q.quote ? `<span class="chip">quote-led</span>` : ""}${q.also.includes("cases") ? `<span class="chip">case law</span>` : ""}</div>${esc(q.text)}</summary>
   <div class="in"><div class="as-two">
    <div><b>What it demands</b><ol class="as-parts">${q.parts.map(p => `<li>${esc(p)}</li>`).join("")}</ol>
     ${q.quote ? `<div class="as-tip">Quote-led: decode the claim in the intro and give your stance in the conclusion.</div>` : ""}
     <b style="display:block;margin-top:8px">Budget: ${q.budget.words} words · ${q.budget.mins} min</b>${budgetBar(q.budget)}</div>
    <div><b>Skeleton (${esc(D.archetypes[q.arch].name)})</b><ol class="as-sk">${hs.map(h => `<li>${esc(h)}</li>`).join("")}</ol>
     <div class="as-tip">Fill with <b>${esc(t.mn)}</b> (${esc(t.mnFull)}). ${multi ? "Give each demanded part its own heading, in the question's order." : ""}</div></div>
   </div>
   <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">${location.hash.includes("topic=") ? "" : `<button class="btn g" onclick="asGo('${noteLink(q.topic)}')">Topic framework: ${esc(short(q.topic))}</button>`}</div></div></details>`;
}

/* ---------------- topic ---------------- */
function topicView(k) {
  const v = D.topics[k], m = D.meta, qs = v.qids.map(id => D.questions.find(q => q.qid === id));
  const ys = []; for (let y = m.years[0]; y <= m.years[1]; y++) ys.push(y);
  const all = Object.keys(D.topics).sort((a, b) => D.topics[b].n - D.topics[a].n), i = all.indexOf(k);
  const md = v.model, mq = D.questions.find(q => q.qid === md.qid);
  const list = (h, arr) => arr && arr.length ? `<div class="as-card"><h5>${h}</h5><ul>${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
  root().innerHTML = `
  <div class="as-bar"><button class="btn g" onclick="asGo('#notes')">← All topics</button><span class="cr">${esc(v.block)} · <b>${esc(k)}</b></span>
   <button class="btn g" onclick="asGo('#notes?drill=1&t=${encodeURIComponent(k)}')">Drill this topic</button>
   <button class="btn g" ${i > 0 ? `onclick="asGo('#notes?topic=${encodeURIComponent(all[i - 1])}')"` : "disabled"}>‹ Prev</button><button class="btn g" ${i < all.length - 1 ? `onclick="asGo('#notes?topic=${encodeURIComponent(all[i + 1])}')"` : "disabled"}>Next ›</button></div>
  <div class="as-hero"><h3><span class="pr pr-${v.priority}">${v.priority}</span> ${esc(k)}</h3>
   <p>${v.n} PYQs · ${v.marks} marks · asked in ${v.yearsHit} of ${ys.length} years · ${v.recent} since ${m.recentFrom} · trend ${trendTxt(v.trend)} · last asked ${v.lastAsked}</p>
   <div class="as-yr">${ys.map(y => { const c = v.years[y] || 0; return `<span title="${c} PYQs"><i class="${c >= 2 ? "h2" : c ? "h1" : ""}"></i>${String(y).slice(2)}</span>`; }).join("")}</div>
   <div class="chips">${v.arch.map(([a, n]) => `<span class="chip sh">${esc(D.archetypes[a].name)} · ${n}</span>`).join("")}</div>
   <div class="chips">${v.dir.map(([d, n]) => `<span class="chip">${esc(d)} · ${n}</span>`).join("")}</div>
   <p style="margin-top:10px;color:var(--text)"><b>Pattern:</b> ${esc(v.pat)}</p></div>

  <h4 class="as-h">1 · Framework: your points generator</h4>
  <div class="as-card"><div class="as-mn"><div><div class="big">${esc(v.mn)}</div><div class="full">${esc(v.mnFull)}</div></div></div>
   <div class="as-ang">${v.angles.map(([h, p]) => `<div><b>${esc(h)}</b>${esc(p)}</div>`).join("")}</div>
   <div class="as-tip">Use it inside the question's shape. The shape gives the headings; ${esc(v.mn)} gives the points under them.</div></div>

  <h4 class="as-h">2 · Model skeleton <small>a real PYQ, structured: copy the shape, not the words</small></h4>
  <div class="as-model"><div class="qq">${mq.year} · ${mq.marks} marks: ${esc(mq.text)}</div>
   <div class="lab">Intro</div>${esc(md.intro)}
   ${md.body.map(([h, pts]) => `<div class="lab">${esc(h)}</div><ul>${pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`).join("")}
   ${md.wf && md.wf.length ? `<div class="lab">Way forward</div><ul>${md.wf.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
   <div class="lab">Conclusion</div>${esc(md.concl)}</div>

  <h4 class="as-h">3 · Value-add bank <small>drop 4–5 of these into any answer on this topic</small></h4>
  <div class="as-vb">${list("Articles / laws", v.arts)}${list("Cases", v.cases)}${list("Committees / reports", v.comm)}${list("Data <small style='font-weight:400;color:var(--mut)'>(check the latest figures before the exam)</small>", v.data)}</div>

  <h4 class="as-h">4 · Ready lines</h4>
  <div class="as-vb">${list("Intro hooks", v.intro)}${list("Way forward", v.wf)}${list("Conclusion lines", v.concl)}</div>

  <h4 class="as-h">5 · Every PYQ on this topic <small>${qs.length} · click to see its parts, skeleton and budget</small></h4>
  ${qs.map(q => qCard(q)).join("")}`;
}

/* ---------------- shape ---------------- */
function shapeView(k) {
  const qs = D.questions.filter(q => q.arch === k).sort((a, b) => b.year - a.year);
  const byT = {}; qs.forEach(q => byT[q.topic] = (byT[q.topic] || 0) + 1);
  root().innerHTML = `<div class="as-bar"><button class="btn g" onclick="asGo('#notes')">← Notes</button><span class="cr">Question shape · <b>${esc(D.archetypes[k].name)}</b> · ${qs.length} PYQs</span></div>
   ${shapeCard(k, qs.length, true)}
   <div class="chips" style="margin:12px 0">${Object.entries(byT).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<span class="chip">${esc(short(t))} · ${n}</span>`).join("")}</div>
   ${qs.map(q => qCard(q)).join("")}`;
}

/* ---------------- drill ---------------- */
const DONE = () => { try { return JSON.parse(localStorage.getItem("asDrill") || "{}"); } catch (e) { return {}; } };
function drillView() {
  const ft = hashArg("t") || "", fb = hashArg("b") || "", fr = hashArg("r") || "";
  const done = DONE();
  let pool = D.questions.filter(q => (!ft || q.topic === ft) && (!fb || q.block === fb) && (!fr || q.year >= +fr));
  const fresh = pool.filter(q => !done[q.qid]); if (fresh.length) pool = fresh;
  const q = pool[Math.floor(Math.random() * pool.length)];
  const sel = (id, opts, cur, lab) => `<select id="${id}" onchange="asDrillF()"><option value="">${lab}</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  root().innerHTML = `<div class="as-bar"><button class="btn g" onclick="asGo('#notes')">← Notes</button><span class="cr"><b>Skeleton drill</b>: write only the headings and one-word points in 3 minutes, then compare · ${Object.keys(done).length}/${D.meta.total} PYQs drilled</span></div>
   <div class="as-f">${sel("asfb", D.blocks.map(b => [b.name, b.name]), fb, "All blocks")}${sel("asft", Object.keys(D.topics).sort().map(t => [t, short(t)]), ft, "All topics")}${sel("asfr", [["2020", "2020+ only"], ["2023", "2023+ only"]], fr, "All years")}</div>
   ${q ? `<div class="as-card as-drill"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><span class="as-spot" style="margin:0">${q.year} · ${q.marks} marks · ${esc(q.directive)} · ${esc(short(q.topic))}</span><span id="astm" class="as-timer" style="margin-left:auto">3:00</span></div>
     <div style="font-size:.95rem;line-height:1.5;margin-bottom:10px">${esc(q.text)}</div>
     <textarea id="asta" placeholder="Shape: …\nPart 1 heading: point · point · point\nPart 2 heading: …\nValue-adds: Art …, case …, committee …\nWay forward: …"></textarea>
     <div style="display:flex;gap:8px;margin-top:8px"><button class="btn" onclick="asReveal('${q.qid}')">Reveal the suggested skeleton</button><button class="btn g" onclick="route_()">Next question</button></div>
     <div id="asrv"></div></div>` : `<div class="card">No PYQs match these filters.</div>`}`;
  if (q) { let s = 180; const el = $("#astm"); TMR = setInterval(() => { s--; el.textContent = (s < 0 ? "-" : "") + Math.floor(Math.abs(s) / 60) + ":" + String(Math.abs(s) % 60).padStart(2, "0"); if (s < 0) el.classList.add("over"); }, 1000); }
}
window.route_ = () => route();
window.asDrillF = () => { const b = $("#asfb").value, t = $("#asft").value, r = $("#asfr").value; go("#notes?drill=1" + (b ? "&b=" + encodeURIComponent(b) : "") + (t ? "&t=" + encodeURIComponent(t) : "") + (r ? "&r=" + r : "")); };
window.asReveal = qid => {
  clearInterval(TMR);
  const q = D.questions.find(x => x.qid === qid), t = D.topics[q.topic], d = DONE(); d[qid] = (d[qid] || 0) + 1;
  try { localStorage.setItem("asDrill", JSON.stringify(d)); } catch (e) {}
  const isModel = t.model.qid === qid;
  $("#asrv").innerHTML = `<div style="margin-top:12px">${qCard(q, true)}</div>
   <div class="as-card"><h5>Points from ${esc(t.mn)}</h5><div class="as-ang">${t.angles.map(([h, p]) => `<div><b>${esc(h)}</b>${esc(p)}</div>`).join("")}</div>
   <div class="as-tip">Check yourself: did you (1) answer every part, (2) use the shape's headings, (3) include at least 3 value-adds, (4) write a way forward and a conclusion with a value line? ${isModel ? "This PYQ has a full model skeleton on its topic page." : ""}</div>
   <div style="margin-top:8px"><button class="btn g" onclick="asGo('${noteLink(q.topic)}')">Open topic framework${isModel ? " + model skeleton" : ""}</button></div></div>`;
};
})();
