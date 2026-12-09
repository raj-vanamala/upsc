/* Mains "Notes" section: topic-wise multidimensional notes.
   Index: /data/notes_index.json (paper -> subject -> theme -> topic). A written topic has an HTML fragment in /notes/<paper>/<id>.html.
   The fragment's numbered <h3> sections (1-14) are grouped here into reading parts, with a sticky contents panel and scroll tracking.
   PYQ facts (count, marks, years, directives) come live from /api/questions.
   Uses globals: $, esc, api, setPaper, practise. Links: #notes (overview) · #notes?topic=<id> */
(function () {
const css = `
main.nb-main{max-width:1480px}
/* ---------- overview ---------- */
.nv-method{background:var(--card);border:1px solid var(--line);border-radius:14px;margin-bottom:16px;overflow:hidden}
.nv-method>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px}
.nv-method>summary::-webkit-details-marker{display:none}
.nv-method>summary span{display:flex;flex-direction:column}.nv-method>summary b{font-size:1.02rem}.nv-method>summary b::before{content:"▸ ";color:var(--acc)}
.nv-method[open]>summary b::before{content:"▾ "}.nv-method>summary small{color:var(--mut);font-size:.82rem;margin-top:2px}
.nv-mbody{padding:0 20px 18px;border-top:1px solid var(--line)}
.nv-mn{display:block;color:var(--mut);font-size:.74rem;margin-top:2px}.nv-mn .pr{font-style:normal;margin-right:6px}
.np-drill{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:10px;font-size:.86rem;color:var(--mut)}
.nv-themes+.nv-hero{margin-top:40px}.nv-themes{margin-bottom:8px}
.nv-tabs{display:flex;gap:8px;margin:0 0 14px}.nv-tabs button{border:1px solid var(--line,#d6dbe4);background:var(--card,#fff);color:inherit;border-radius:10px;padding:8px 18px;cursor:pointer;text-align:left;display:flex;flex-direction:column;font:inherit}.nv-tabs button b{font-size:1rem}.nv-tabs button small{font-size:.75rem;opacity:.7}.nv-tabs button.on{border-color:var(--acc);box-shadow:inset 0 -3px 0 var(--acc)}
.nv-hero{display:flex;gap:18px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 22px;margin-bottom:18px}
.nv-hero h3{margin:0;font-size:1.15rem}.nv-hero p{margin:3px 0 0;color:var(--mut);font-size:.88rem}
.nv-prog{margin-left:auto;min-width:220px}.nv-prog .t{height:8px;background:var(--soft);border-radius:5px;overflow:hidden;margin-top:6px}.nv-prog .t i{display:block;height:100%;background:var(--ok)}
.nv-prog span{font-size:.82rem;color:var(--mut)}
.nv-how{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:22px}
.nv-how div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;font-size:.84rem}
.nv-how b{display:block;font-size:.8rem;color:var(--acc);text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px}
.nv-themes{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:14px}
.nv-th{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.nv-th h4{margin:0 0 8px;font-size:.95rem;display:flex;align-items:baseline;gap:8px}.nv-th h4 small{margin-left:auto;color:var(--mut);font-weight:400;font-size:.76rem}
.nv-tp{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:none;border:1px solid transparent;border-radius:10px;padding:8px 10px;cursor:pointer;margin:2px 0}
.nv-tp:hover{background:var(--soft);border-color:var(--line)}
.nv-tp .tt{flex:1;font-size:.88rem;line-height:1.35}.nv-tp .mt{font-size:.74rem;color:var(--mut);white-space:nowrap;text-align:right}
.nv-tp .st{font-size:.7rem;border-radius:99px;padding:1px 8px;white-space:nowrap}
.st-d{background:rgba(19,160,90,.14);color:var(--ok)}.st-p{background:var(--soft);color:var(--mut)}
/* ---------- topic page ---------- */
.np-bar{position:sticky;top:0;z-index:6;background:var(--bg);display:flex;gap:8px;align-items:center;padding:8px 0 10px;border-bottom:1px solid var(--line);margin-bottom:16px;flex-wrap:wrap}
.np-bar .crumb{font-size:.82rem;color:var(--mut);flex:1;min-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.np-bar .crumb b{color:var(--text);font-weight:600}
.np-bar .btn{padding:6px 12px;font-size:.84rem}
.np-grid{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:26px;align-items:start}
@media(max-width:1150px){.np-grid{grid-template-columns:1fr}.np-toc{display:none}}
.np-head{margin-bottom:18px}
.np-head h2{margin:0 0 6px;font-size:1.5rem;line-height:1.25}
.np-meta{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:.86rem;color:var(--mut)}.np-meta b{color:var(--text)}
.np-years{display:flex;gap:3px;margin-top:10px;flex-wrap:wrap}
.np-years span{display:flex;flex-direction:column;align-items:center;font-size:.64rem;color:var(--mut);width:30px}
.np-years i{display:block;width:100%;height:18px;border-radius:4px;background:var(--soft);font-style:normal;font-size:.7rem;line-height:18px;text-align:center;color:#fff;font-weight:600}
.np-years i.h1{background:var(--acc)}.np-years i.h2{background:rgba(47,95,208,.35)}
.np-yl{font-size:.72rem;color:var(--mut);margin-top:4px}
.np-jump{display:none;margin-bottom:14px}@media(max-width:1150px){.np-jump{display:block}}
/* contents panel */
.np-toc{position:sticky;top:64px;max-height:calc(100vh - 80px);overflow-y:auto;font-size:.83rem;padding-left:4px}
.np-toc .ph{font-size:.7rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);margin:14px 0 4px;font-weight:700}
.np-toc .ph:first-child{margin-top:0}
.np-toc a{display:flex;gap:8px;color:var(--mut);text-decoration:none;padding:4px 8px;border-left:2px solid var(--line);line-height:1.3}
.np-toc a:hover{color:var(--text)}.np-toc a.on{color:var(--acc);border-left-color:var(--acc);font-weight:600;background:var(--accb)}
.np-toc a i{font-style:normal;min-width:16px;opacity:.75}
/* parts */
.np-part{display:flex;align-items:center;gap:12px;margin:34px 0 14px;scroll-margin-top:70px}
.np-part:first-child{margin-top:0}
.np-part .pl{background:var(--acc);color:#fff;border-radius:8px;padding:3px 10px;font-size:.74rem;font-weight:700;letter-spacing:.04em}
.np-part h3{margin:0;font-size:1.08rem}.np-part p{margin:0;color:var(--mut);font-size:.84rem}
.np-part::after{content:"";flex:1;height:1px;background:var(--line)}
/* the note */
.nt section{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 22px;margin-bottom:12px;scroll-margin-top:70px;line-height:1.6}
.nt > h2,.nt > .lede{display:none}
.nt h3{font-size:1.02rem;margin:0 0 12px;display:flex;gap:10px;align-items:center}
.nt h3 .n{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;border-radius:8px;background:var(--accb);color:var(--acc);font-size:.82rem;font-weight:700}
.nt h4{margin:16px 0 6px;font-size:.88rem;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}
.nt h4:first-of-type{margin-top:4px}
.nt ul,.nt ol{margin:4px 0 8px;padding-left:20px}.nt li{margin:4px 0}
.nt .nsyl{border-left:3px solid var(--acc);background:var(--soft);padding:10px 14px;border-radius:0 10px 10px 0;font-size:.88rem;margin:0 0 12px}
.nt .box{border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:12px 0 4px;background:var(--soft);font-size:.9rem}
.nt .box.warn{background:rgba(217,138,0,.09);border-color:rgba(217,138,0,.35)}
.nt .box.ok{background:rgba(19,160,90,.08);border-color:rgba(19,160,90,.35)}
.nt .g2,.nt .g3{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}
.nt .dim{border:1px solid var(--line);border-radius:10px;padding:10px 14px;border-left:4px solid var(--c,var(--acc));background:var(--card)}
.nt .dim>b{display:block;font-size:.9rem;margin-bottom:4px}.nt .dim ul{margin:0;padding-left:18px;font-size:.87rem}
.nt table{font-size:.86rem;margin:6px 0 4px;border:1px solid var(--line);border-radius:10px;border-collapse:separate;border-spacing:0;overflow:hidden}
.nt td,.nt th{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid var(--line)}
.nt tr:last-child td{border-bottom:0}.nt th{background:var(--soft);text-transform:none;letter-spacing:0;font-size:.78rem}
.nt tr:nth-child(even) td{background:color-mix(in srgb,var(--soft) 45%,transparent)}
.nt td:first-child{min-width:150px}
.nt .kw{display:inline-block;background:var(--accb);color:var(--acc);border-radius:99px;padding:2px 10px;font-size:.8rem;margin:0 5px 6px 0}
.nt .ans{border-left:3px solid var(--ok);padding:8px 14px;margin:8px 0;background:rgba(19,160,90,.07);border-radius:0 10px 10px 0;font-size:.9rem}
.nt .src{font-size:.76rem;color:var(--mut);margin:10px 0 0}.nt .src a{color:var(--mut)}
.nt figure{margin:10px 0 18px;text-align:center}.nt figure svg{max-width:100%;height:auto}.nt figure svg.sm{max-width:560px}
.nt figcaption{font-size:.8rem;color:var(--mut);margin-top:6px}
.nt svg text{fill:var(--text);font-family:inherit}.nt svg .mut{fill:var(--mut)}
.nt svg .bx{fill:var(--card);stroke:var(--line);stroke-width:1.5}.nt svg .ac{fill:var(--accb);stroke:var(--acc);stroke-width:1.5}
.nt svg .okb{fill:rgba(19,160,90,.12);stroke:var(--ok);stroke-width:1.5}.nt svg .bad{fill:rgba(212,68,42,.12);stroke:var(--bad);stroke-width:1.5}
.nt svg .wr{fill:rgba(217,138,0,.14);stroke:var(--warn);stroke-width:1.5}
.nt svg .ln{stroke:var(--mut);stroke-width:1.5;fill:none}.nt svg .nbar{fill:var(--acc)}.nt svg .nbar2{fill:var(--warn)}.nt svg .grid{stroke:var(--line)}
.np-q{border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:8px;background:var(--card);font-size:.9rem;line-height:1.5}
.np-q .m{font-size:.76rem;color:var(--mut);margin-bottom:4px;display:flex;gap:10px;align-items:center}
.np-q .m b{color:var(--text)}.np-q .m button{margin-left:auto;padding:3px 12px;font-size:.78rem}
.np-q.rel{background:transparent}
.np-pn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:26px 0 10px}
.np-pn button{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px;text-align:left;cursor:pointer;font-size:.88rem}
.np-pn button:hover{border-color:var(--acc)}.np-pn button small{display:block;color:var(--mut);font-size:.74rem;margin-bottom:2px}
.np-pn .nx{text-align:right}
/* thinking framework */
.nt .tk-lead{background:var(--accb);border-radius:10px;padding:9px 14px;margin:0 0 6px;font-size:.92rem}
.tk-chain{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 10px}
.tk-chain span{background:var(--card);border:1.5px solid var(--acc);color:var(--text);border-radius:9px;padding:6px 11px;font-size:.84rem;font-weight:600}
.tk-chain i{color:var(--acc);font-style:normal;font-weight:700}
.tk-mn{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin:6px 0}
.tk-mn div{border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-size:.85rem;line-height:1.4;background:var(--card)}
.tk-mn div b{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:var(--acc);color:#fff;font-size:1rem;margin-right:8px;float:left}
.tk-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;margin:6px 0}
.tk-steps div{border:1px solid var(--line);border-top:3px solid var(--ok);border-radius:10px;padding:8px 10px;font-size:.84rem;background:var(--card)}
.tk-steps div b{display:block;color:var(--ok);font-size:.8rem;margin-bottom:2px}
.nt ul.tk-no{list-style:none;padding-left:0}.nt ul.tk-no li{padding-left:24px;position:relative}.nt ul.tk-no li::before{content:"✕";position:absolute;left:4px;color:var(--bad);font-weight:700}
.nt #sec-11{border:2px solid var(--acc)}
.np-plan{background:var(--card);border:1px dashed var(--line);border-radius:14px;padding:22px}
@media print{
 aside,.top,.tabs,.np-bar,.np-toc,.np-jump,.np-noprint,.np-pn{display:none!important}
 .app{display:block}main{padding:0;max-width:none}.np-grid{display:block}
 .nt > h2{display:block}.nt > .lede{display:block}
 .nt section{border:0;padding:0;margin:0 0 10px}.nt h3{break-after:avoid}.nt .dim,.nt .box,.nt figure,.nt tr{break-inside:avoid}
 .np-part{margin:14px 0 6px}.np-part .pl{background:#000}
 body{background:#fff;color:#000}
}`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

/* Reading parts: the template's section numbers grouped into a flow */
const PARTS = [
  { k: "A", t: "Understand", d: "What UPSC asks, the concepts, the latest data", from: 1, to: 4 },
  { k: "B", t: "Analyse", d: "Dimensions and the core debate", from: 5, to: 6 },
  { k: "C", t: "Policy & institutions", d: "Schemes, committees, global and national frameworks", from: 7, to: 10 },
  { k: "D", t: "Answer writing", d: "Question shapes, a points framework and a model skeleton", from: 11, to: 11 },
  { k: "E", t: "Write the answer", d: "Way forward, ready lines, linkages, likely questions", from: 12, to: 15 },
];
const partOf = n => PARTS.find(p => n >= p.from && n <= p.to);

let IDX = null; const QS = {}, FRAG = {}; let OBS = null; let NP = null; /* paper shown on the overview */
const YEARS = []; for (let y = 2013; y <= 2026; y++) YEARS.push(y);
const allTopics = () => IDX.papers.flatMap(p => p.subjects.flatMap(s => s.themes.flatMap(t => t.topics.map(x => ({ ...x, paper: p.paper, subject: s.name, theme: t.title })))));
async function qsFor(paper) { if (!QS[paper]) { try { QS[paper] = await api("/api/questions?paper=" + paper + "&sort=oldest"); } catch (e) { QS[paper] = []; } } return QS[paper]; }
async function getQ(ids) { await Promise.all([...new Set(ids.map(i => i.split("-")[0]))].map(qsFor)); return ids.map(i => (QS[i.split("-")[0]] || []).find(q => q.qid === i) || { qid: i, text: "(question not in database)", year: +i.split("-")[1], marks: 0, paper: i.split("-")[0] }); }
const topicFromHash = () => { const m = location.hash.match(/[?&]topic=([^&]+)/); return m ? decodeURIComponent(m[1]) : null; };
const themeShort = t => t.replace(/^[A-Z]\.\s*/, "");

window.notesView = async function () {
  document.querySelector("main").classList.add("nb-main");
  const root = $("#notes");
  if (!IDX) { root.innerHTML = `<div class="card">Loading notes…</div>`; IDX = await (await fetch("/data/notes_index.json?v=" + Date.now())).json(); }
  const cur = (typeof P !== "undefined") ? P : null; if (cur && IDX.papers.some(x => x.paper === cur)) NP = cur;
  if (NP === "GS2" && window.AS) {
    await AS.ready();
    const m = {}; allTopics().forEach(t => { if (t.src) m[t.src] = t.id; }); AS.setIds(m);
    if (AS.wants()) { document.querySelector("main").classList.add("nb-main"); return AS.route(); }
  }
  const id = topicFromHash();
  const tt = id && allTopics().find(t => t.id === id);
  if (tt && typeof P !== "undefined" && tt.paper !== P && typeof setPaper === "function") { return setPaper(tt.paper); }
  if (tt) openTopic(id); else overview();
};
/* leaving the Notes tab: restore the normal page width */
const _show = window.show;
if (typeof _show === "function") window.show = function (t) { if (t !== "notes") document.querySelector("main").classList.remove("nb-main"); if (t !== "notes" && location.hash.startsWith("#notes")) history.replaceState(null, "", location.pathname); return _show.apply(this, arguments); };

window.nbOpen = id => { history.replaceState(null, "", id ? "#notes?topic=" + id : "#notes"); if (id) openTopic(id); else overview(); window.scrollTo(0, 0); };
window.nbTopicPaper = () => { const id = topicFromHash(); if (!id || !IDX) return null; const t = allTopics().find(x => x.id === id); return t ? t.paper : null; };
window.nbPaper = pp => { NP = pp; nbOpen(null); };

/* ---------- overview ---------- */
function overview() {
  if (OBS) { OBS.disconnect(); OBS = null; }
  if (!NP || !IDX.papers.some(x => x.paper === NP)) NP = IDX.papers[0].paper;
  const P0 = IDX.papers.find(x => x.paper === NP);
  const cnt = pp => { const t = pp.subjects.flatMap(s => s.themes.flatMap(th => th.topics)); return [t.filter(x => x.status === "done").length, t.length]; };
  const tabs = `<div class="nv-tabs">${IDX.papers.map(pp => { const [d, n] = cnt(pp); return `<button class="${pp.paper === NP ? "on" : ""}" onclick="nbPaper('${pp.paper}')"><b>${esc(pp.paper)}</b><small>${d} of ${n} written</small></button>`; }).join("")}</div>`;
  const gs2 = NP === "GS2" && window.AS && AS.topic; const think = P0.subjects.some(s => s.themes.some(th => th.topics.some(x => x.think)));
  const how = `<div class="nv-how">
      <div><b>A · Understand</b>The PYQ pattern, core concepts, verified data, diagrams</div>
      <div><b>B · Analyse</b>Multidimensional analysis and the core debate</div>
      <div><b>C · Policy</b>Laws, committees, cases, global and national frameworks</div>
     </div>`;
  const subs = P0.subjects.map(s => {
    const st = s.themes.flatMap(t => t.topics), sd = st.filter(t => t.status === "done").length;
    return `<div class="nv-hero"><div><h3>${esc(P0.paper)} · ${esc(s.name)}</h3><p>${esc(s.about || "")}</p></div>
      <div class="nv-prog"><span><b>${sd}</b> of ${st.length} topic notes written</span><div class="t"><i style="width:${100 * sd / st.length}%"></i></div></div></div>
     <div class="nv-themes">${s.themes.map(t => {
       const q = t.topics.reduce((a, x) => a + x.pyqs.length, 0);
       return `<div class="nv-th"><h4>${esc(t.title)}<small>${q} PYQs</small></h4>${t.topics.map(x => {
         const ys = x.pyqs.map(i => +i.split("-")[1]), last = ys.length ? Math.max(...ys) : "–";
         const sv = null; /* topic mnemonics hidden until a generic framework is built */
         return `<button class="nv-tp" onclick="nbOpen('${x.id}')"><span class="tt">${esc(x.title)}${sv ? `<small class="nv-mn"><i class="pr pr-${sv.priority}">${sv.priority}</i>${esc(sv.mn)} · ${AS.arrow(sv.trend)} ${esc(sv.trend)}</small>` : ""}</span><span class="mt">${x.pyqs.length} Q · last ${last}</span><span class="st ${x.status === "done" ? "st-d" : "st-p"}">${x.status === "done" ? "Ready" : "Planned"}</span></button>`; }).join("")}</div>`; }).join("")}</div>`;
  }).join("");
  const [d, n] = cnt(P0);
  const method = gs2 ? `<details class="nv-method"><summary><span><b>How to write a GS2 answer</b><small>4-step routine · word budget · the 11 question shapes · task words</small></span><button class="btn" onclick="event.preventDefault();asGo('#notes?drill=1')">Skeleton drill (3 min)</button></summary><div class="nv-mbody">${AS.method()}</div></details>` : (NP === "GS3" && window.TH ? TH.shell() : "");
  $("#notes").innerHTML = method + how + subs + `<p class="mut" style="font-size:.8rem;margin-top:16px">${esc(P0.paper)}: ${d} of ${n} topics written · updated ${esc(IDX.updated || "")}</p>`;
  if (NP === "GS3" && window.TH) TH.mount();
}

/* ---------- topic page ---------- */
async function openTopic(id) {
  if (OBS) { OBS.disconnect(); OBS = null; }
  const all = allTopics(), t = all.find(x => x.id === id); NP = t.paper; const tops = all.filter(x => x.paper === t.paper), i = tops.findIndex(x => x.id === id);
  const prev = tops[i - 1], next = tops[i + 1];
  const core = await getQ(t.pyqs), rel = await getQ(t.rel || []);
  const marks = core.reduce((a, q) => a + (+q.marks || 0), 0);
  const byY = {}; core.forEach(q => byY[q.year] = (byY[q.year] || 0) + (+q.marks || 0));
  const relY = {}; rel.forEach(q => relY[q.year] = 1);
  const last = core.length ? Math.max(...core.map(q => q.year)) : "–";
  const dirs = {}; core.forEach(q => { const d = q.directive || "Other"; dirs[d] = (dirs[d] || 0) + 1; });
  const topDir = Object.entries(dirs).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(k)} ×${v}`).join(", ");

  const qcard = (q, cls) => `<div class="np-q ${cls || ""}"><div class="m"><b>${esc(q.paper)} ${q.year}</b><span>${q.marks || "?"} marks${q.directive ? " · " + esc(q.directive) : ""}</span></div>${esc(q.text)}</div>`;
  let note = "", toc = "", jump = "";
  if (t.status === "done" && t.file) {
    if (!FRAG[t.file]) { try { FRAG[t.file] = await (await fetch("/" + t.file + "?v=" + Date.now())).text(); } catch (e) { FRAG[t.file] = `<p>Could not load ${esc(t.file)}.</p>`; } }
    let frag = FRAG[t.file];
    if (t.paper === "GS2" && t.src && window.AS && AS.topic(t.src) && !frag.includes('<span class="n">11</span>')) {
      const sec = '<h3><span class="n">11</span> Answer framework and model skeleton</h3>' + AS.framework(t.src);
      const at = frag.indexOf('<h3><span class="n">12</span>');
      frag = at > 0 ? frag.slice(0, at) + sec + frag.slice(at) : frag + sec;
    }
    const built = structure(frag);
    note = built.html; toc = built.toc; jump = built.jump;
  } else note = `<div class="np-plan"><h3 style="margin-top:0">Not written yet</h3><p class="mut">This note will follow the same format as the finished ones. Meanwhile, here are the ${core.length} PYQs it will be built from.</p></div>` + core.map(q => qcard(q)).join("");

  const pyqs = `<div class="np-part" id="part-F"><span class="pl">F</span><div><h3>Practise</h3><p>The PYQs this note is built from</p></div></div>
    <section class="np-noprint" style="border:0;padding:0;background:none">${t.paper === "GS2" && t.src && window.AS && AS.topic(t.src) ? `<div class="np-drill"><span>Open a question to see the parts it demands, its shape, a skeleton and the word budget.</span><button class="btn" onclick="asGo('#notes?drill=1&t=${encodeURIComponent(t.src)}')">Drill this topic (3 min)</button></div>` + AS.pyqs(t.src) : core.map(q => qcard(q)).join("")}
    ${rel.length ? `<h4 style="margin:16px 0 8px;font-size:.84rem;color:var(--mut);text-transform:uppercase;letter-spacing:.04em">Related questions this note also helps with</h4>` + rel.map(q => qcard(q, "rel")).join("") : ""}</section>`;
  const pn = `<div class="np-pn">${prev ? `<button onclick="nbOpen('${prev.id}')"><small>← Previous topic</small>${esc(prev.title)}</button>` : "<span></span>"}${next ? `<button class="nx" onclick="nbOpen('${next.id}')"><small>Next topic →</small>${esc(next.title)}</button>` : "<span></span>"}</div>`;

  $("#notes").innerHTML = `
   <div class="np-bar">
     <button class="btn g" onclick="nbOpen(null)">← All topics</button>
     <span class="crumb">${esc(t.paper)} › ${esc(t.subject)} › ${esc(themeShort(t.theme))} › <b>${esc(t.title)}</b></span>
     <button class="btn g" ${prev ? `onclick="nbOpen('${prev.id}')"` : "disabled"} title="Previous topic">‹ Prev</button>
     <button class="btn g" ${next ? `onclick="nbOpen('${next.id}')"` : "disabled"} title="Next topic">Next ›</button>
     ${t.status === "done" ? `<button class="btn" onclick="window.print()">Print / PDF</button>` : ""}
   </div>
   <div class="np-grid">
    <div>
     <div class="np-head">
      <h2>${esc(t.title)}</h2>
      <div class="np-meta"><span><b>${core.length}</b> PYQs</span><span><b>${marks}</b> marks</span><span>last asked <b>${last}</b></span><span>${rel.length} related</span><span>${topDir}</span>${(t.units || []).length ? `<span>${t.units.join(", ")}</span>` : ""}</div>
      <div class="np-years">${YEARS.map(y => `<span><i class="${byY[y] ? "h1" : relY[y] ? "h2" : ""}" title="${byY[y] ? byY[y] + " marks" : relY[y] ? "related question" : "not asked"}">${byY[y] ? byY[y] : ""}</i>${String(y).slice(2)}</span>`).join("")}</div>
      <div class="np-yl">Dark = marks asked on this topic · light = a related question · empty = not asked</div>
     </div>
     ${jump ? `<select class="np-jump" onchange="document.getElementById(this.value).scrollIntoView({behavior:'smooth'})"><option value="">Jump to section…</option>${jump}</select>` : ""}
     <article class="nt">${note}</article>
     ${pn}
    </div>
    <nav class="np-toc">${toc ? `<div class="ph" style="color:var(--text)">On this page</div>${toc}` : ""}</nav>
   </div>`;
  document.querySelectorAll(".np-toc a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); document.getElementById(a.dataset.t).scrollIntoView({ behavior: "smooth" }); }));
  spy();
  const sm = location.hash.match(/[?&]sec=(\d+)/); if (sm) { const el = document.getElementById("sec-" + sm[1]); if (el) setTimeout(() => el.scrollIntoView(), 50); }
}
window.nbPractise = async (paper, qid) => { await setPaper(paper); practise(qid); };

/* Split the fragment into one <section> per numbered h3 and insert part headers. */
const MAXSEC = 10; let SKIP = false;
function structure(html) {
  SKIP = false;
  const tmp = document.createElement("div"); tmp.innerHTML = html;
  const out = document.createElement("div"); let cur = null, lastPart = null; const toc = [], jump = [];
  [...tmp.childNodes].forEach(node => {
    const isH = node.nodeType === 1 && node.tagName === "H3" && node.querySelector(".n");
    if (isH) SKIP = +node.querySelector(".n").textContent > MAXSEC;
    if (SKIP) { if (node.nodeType === 1 && node.classList && node.classList.contains("src")) out.appendChild(node); return; }
    if (isH) {
      const n = +node.querySelector(".n").textContent, p = partOf(n);
      if (p && p !== lastPart) {
        const ph = document.createElement("div"); ph.className = "np-part"; ph.id = "part-" + p.k;
        ph.innerHTML = `<span class="pl">${p.k}</span><div><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></div>`;
        out.appendChild(ph); toc.push(`<div class="ph">${p.k} · ${esc(p.t)}</div>`); jump.push(`<optgroup label="${p.k} · ${esc(p.t)}">`); lastPart = p;
      }
      cur = document.createElement("section"); cur.id = "sec-" + n; out.appendChild(cur);
      const label = node.textContent.replace(/^\s*\d+\s*/, "").replace(/\s*\(.*\)\s*$/, "").trim();
      toc.push(`<a href="#" data-t="sec-${n}"><i>${n}</i>${esc(label)}</a>`); jump.push(`<option value="sec-${n}">${n}. ${esc(label)}</option>`);
    }
    if (!cur) { if (node.nodeType === 1 && node.classList && node.classList.contains("nsyl")) { cur = document.createElement("section"); cur.id = "sec-0"; out.appendChild(cur); } else { out.appendChild(node); return; } }
    if (node.nodeType === 1 && node.classList && node.classList.contains("src")) { out.appendChild(node); return; }
    cur.appendChild(node);
  });
  /* the syllabus box sits at the top of section 1 instead of alone */
  const s0 = out.querySelector("#sec-0"), s1 = out.querySelector("#sec-1");
  if (s0 && s1) { const h = s1.querySelector("h3"); [...s0.childNodes].forEach(c => s1.insertBefore(c, h.nextSibling)); s0.remove(); }
  const jumpHtml = jump.map((j, k) => j.startsWith("<optgroup") && k > 0 ? "</optgroup>" + j : j).join("") + "</optgroup>";
  return { html: out.innerHTML, toc: toc.join(""), jump: jumpHtml };
}

/* Highlight the contents entry for the section being read. */
function spy() {
  const links = [...document.querySelectorAll(".np-toc a")]; if (!links.length) return;
  const vis = new Map();
  OBS = new IntersectionObserver(es => {
    es.forEach(e => vis.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
    let best = null, bt = Infinity; vis.forEach((top, id) => { if (top != null && Math.abs(top - 80) < bt) { bt = Math.abs(top - 80); best = id; } });
    if (best) links.forEach(a => a.classList.toggle("on", a.dataset.t === best));
  }, { rootMargin: "-70px 0px -55% 0px" });
  links.forEach(a => { const el = document.getElementById(a.dataset.t); if (el) OBS.observe(el); });
}
})();
