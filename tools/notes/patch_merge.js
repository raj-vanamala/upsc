// Merge GS2 answer structure into the Notes tab
const fs = require("fs"), p = require("path");
const f = p.join(__dirname, "..", "..", "public/notes.js");
let h = fs.readFileSync(f, "utf8");
const rep = (a, b) => { if (!h.includes(a)) throw new Error("missing: " + a.slice(0, 80)); h = h.replace(a, b); };

// part D name
rep('{ k: "D", t: "How to think", d: "4 simple steps before you write: Read, Match, Fill, Finish", from: 11, to: 11 }',
    '{ k: "D", t: "Answer writing", d: "Question shapes, a points framework and a model skeleton", from: 11, to: 11 }');

// load answer data for GS2 and route shape/drill views
rep('  const id = topicFromHash();\n',
`  if (NP === "GS2" && window.AS) {
    await AS.ready();
    const m = {}; allTopics().forEach(t => { if (t.src) m[t.src] = t.id; }); AS.setIds(m);
    if (AS.wants()) { document.querySelector("main").classList.add("nb-main"); return AS.route(); }
  }
  const id = topicFromHash();
`);

// overview: method panel + richer topic buttons + D card
rep('${think ? `<div><b>D · How to think</b>4 simple steps in 1 minute: Read, Match, Fill, Finish</div>` : ""}',
    '${think || gs2 ? `<div><b>D · Answer writing</b>Question shape, points framework, model skeleton</div>` : ""}');
rep('  const think = P0.subjects', '  const gs2 = NP === "GS2" && window.AS && AS.topic; const think = P0.subjects');
rep('return `<button class="nv-tp" onclick="nbOpen(\'${x.id}\')"><span class="tt">${esc(x.title)}</span>',
    'const sv = gs2 && x.src ? AS.topic(x.src) : null;\n         return `<button class="nv-tp" onclick="nbOpen(\'${x.id}\')"><span class="tt">${esc(x.title)}${sv ? `<small class="nv-mn"><i class="pr pr-${sv.priority}">${sv.priority}</i>${esc(sv.mn)} · ${AS.arrow(sv.trend)} ${esc(sv.trend)}</small>` : ""}</span>');
rep('$("#notes").innerHTML = how + subs',
    `const method = gs2 ? \`<details class="nv-method"><summary><span><b>How to write a GS2 answer</b><small>4-step routine · word budget · the 11 question shapes · task words</small></span><button class="btn" onclick="event.preventDefault();asGo('#notes?drill=1')">Skeleton drill (3 min)</button></summary><div class="nv-mbody">\${AS.method()}</div></details>\` : "";
  $("#notes").innerHTML = method + how + subs`);

// topic page: inject part D for GS2 notes, structured PYQ cards in Practise
rep('    const built = structure(FRAG[t.file]);',
`    let frag = FRAG[t.file];
    if (t.paper === "GS2" && t.src && window.AS && AS.topic(t.src) && !frag.includes('<span class="n">11</span>')) {
      const sec = '<h3><span class="n">11</span> Answer framework and model skeleton</h3>' + AS.framework(t.src);
      const at = frag.indexOf('<h3><span class="n">12</span>');
      frag = at > 0 ? frag.slice(0, at) + sec + frag.slice(at) : frag + sec;
    }
    const built = structure(frag);`);
rep('<section class="np-noprint" style="border:0;padding:0;background:none">${core.map(q => qcard(q)).join("")}',
    '<section class="np-noprint" style="border:0;padding:0;background:none">${t.paper === "GS2" && t.src && window.AS && AS.topic(t.src) ? `<div class="np-drill"><span>Open a question to see the parts it demands, its shape, a skeleton and the word budget.</span><button class="btn" onclick="asGo(\'#notes?drill=1&t=${encodeURIComponent(t.src)}\')">Drill this topic (3 min)</button></div>` + AS.pyqs(t.src) : core.map(q => qcard(q)).join("")}');

// css
rep('.nv-tabs{', `.nv-method{background:var(--card);border:1px solid var(--line);border-radius:14px;margin-bottom:16px;overflow:hidden}
.nv-method>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px}
.nv-method>summary::-webkit-details-marker{display:none}
.nv-method>summary span{display:flex;flex-direction:column}.nv-method>summary b{font-size:1.02rem}.nv-method>summary b::before{content:"▸ ";color:var(--acc)}
.nv-method[open]>summary b::before{content:"▾ "}.nv-method>summary small{color:var(--mut);font-size:.82rem;margin-top:2px}
.nv-mbody{padding:0 20px 18px;border-top:1px solid var(--line)}
.nv-mn{display:block;color:var(--mut);font-size:.74rem;margin-top:2px}.nv-mn .pr{font-style:normal;margin-right:6px}
.np-drill{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:10px;font-size:.86rem;color:var(--mut)}
.nv-tabs{`);
fs.writeFileSync(f, h);
console.log("patched");
