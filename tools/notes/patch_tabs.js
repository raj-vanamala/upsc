// notes.js: paper tabs on the overview, remember paper, safe units, fix sec= deep link
const fs = require("fs"), p = require("path");
const f = p.join(__dirname, "..", "..", "public/notes.js");
let h = fs.readFileSync(f, "utf8");
const rep = (a, b) => { if (!h.includes(a)) throw new Error("missing: " + a.slice(0, 80)); h = h.replace(a, b); };

rep('let IDX = null; const QS = {}, FRAG = {}; let OBS = null;', 'let IDX = null; const QS = {}, FRAG = {}; let OBS = null; let NP = null; /* paper shown on the overview */');
rep('window.nbOpen = id => { history.replaceState(null, "", id ? "#notes?topic=" + id : "#notes"); if (id) openTopic(id); else overview(); window.scrollTo(0, 0); };',
    'window.nbOpen = id => { history.replaceState(null, "", id ? "#notes?topic=" + id : "#notes" + (NP ? "?paper=" + NP : "")); if (id) openTopic(id); else overview(); window.scrollTo(0, 0); };\nwindow.nbPaper = pp => { NP = pp; nbOpen(null); };');

// overview: tabs + one "how" strip per paper
const a = h.indexOf("function overview() {"), b = h.indexOf("/* ---------- topic page ---------- */", a);
h = h.slice(0, a) + `function overview() {
  if (OBS) { OBS.disconnect(); OBS = null; }
  const pm = location.hash.match(/[?&]paper=(\\w+)/); if (pm) NP = pm[1];
  if (!NP || !IDX.papers.some(x => x.paper === NP)) NP = IDX.papers[0].paper;
  const P0 = IDX.papers.find(x => x.paper === NP);
  const cnt = pp => { const t = pp.subjects.flatMap(s => s.themes.flatMap(th => th.topics)); return [t.filter(x => x.status === "done").length, t.length]; };
  const tabs = \`<div class="nv-tabs">\${IDX.papers.map(pp => { const [d, n] = cnt(pp); return \`<button class="\${pp.paper === NP ? "on" : ""}" onclick="nbPaper('\${pp.paper}')"><b>\${esc(pp.paper)}</b><small>\${d} of \${n} written</small></button>\`; }).join("")}</div>\`;
  const think = P0.subjects.some(s => s.themes.some(th => th.topics.some(x => x.think)));
  const how = \`<div class="nv-how">
      <div><b>A · Understand</b>The PYQ pattern, core concepts, verified data, diagrams</div>
      <div><b>B · Analyse</b>Multidimensional analysis and the core debate</div>
      <div><b>C · Policy</b>Laws, committees, cases, global and national frameworks</div>
      \${think ? \`<div><b>D · How to think</b>4 simple steps in 1 minute: Read, Match, Fill, Finish</div>\` : ""}
      <div><b>E · Write</b>Way forward, ready intros and conclusions, likely questions</div>
     </div>\`;
  const subs = P0.subjects.map(s => {
    const st = s.themes.flatMap(t => t.topics), sd = st.filter(t => t.status === "done").length;
    return \`<div class="nv-hero"><div><h3>\${esc(P0.paper)} · \${esc(s.name)}</h3><p>\${esc(s.about || "")}</p></div>
      <div class="nv-prog"><span><b>\${sd}</b> of \${st.length} topic notes written</span><div class="t"><i style="width:\${100 * sd / st.length}%"></i></div></div></div>
     <div class="nv-themes">\${s.themes.map(t => {
       const q = t.topics.reduce((a, x) => a + x.pyqs.length, 0);
       return \`<div class="nv-th"><h4>\${esc(t.title)}<small>\${q} PYQs</small></h4>\${t.topics.map(x => {
         const ys = x.pyqs.map(i => +i.split("-")[1]), last = ys.length ? Math.max(...ys) : "–";
         return \`<button class="nv-tp" onclick="nbOpen('\${x.id}')"><span class="tt">\${esc(x.title)}</span><span class="mt">\${x.pyqs.length} Q · last \${last}</span><span class="st \${x.status === "done" ? "st-d" : "st-p"}">\${x.status === "done" ? "Ready" : "Planned"}</span></button>\`; }).join("")}</div>\`; }).join("")}</div>\`;
  }).join("");
  const [d, n] = cnt(P0);
  $("#notes").innerHTML = tabs + how + subs + \`<p class="mut" style="font-size:.8rem;margin-top:16px">\${esc(P0.paper)}: \${d} of \${n} topics written · updated \${esc(IDX.updated || "")}</p>\`;
}

` + h.slice(b);

rep('const tops = allTopics(), i = tops.findIndex(x => x.id === id), t = tops[i];', 'const tops = allTopics(), i = tops.findIndex(x => x.id === id), t = tops[i]; NP = t.paper;');
rep('<span>${t.units.join(", ")}</span>', '${(t.units || []).length ? `<span>${t.units.join(", ")}</span>` : ""}');
rep('/[?&]sec=(d+)/', '/[?&]sec=(\\d+)/');

// css for tabs: append to the first style block marker used by notes.js
rep('.nv-hero', '.nv-tabs{display:flex;gap:8px;margin:0 0 14px}.nv-tabs button{border:1px solid var(--line,#d6dbe4);background:var(--card,#fff);color:inherit;border-radius:10px;padding:8px 18px;cursor:pointer;text-align:left;display:flex;flex-direction:column;font:inherit}.nv-tabs button b{font-size:1rem}.nv-tabs button small{font-size:.75rem;opacity:.7}.nv-tabs button.on{border-color:var(--acc);box-shadow:inset 0 -3px 0 var(--acc)}\n.nv-hero');
fs.writeFileSync(f, h);
console.log("patched");
