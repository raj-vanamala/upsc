// Study order grouped by subject; "When it is asked" full width
const fs = require("fs"), p = require("path");
const f = p.join(__dirname, "..", "..", "public/index.html");
let h = fs.readFileSync(f, "utf8");
const rep = (a, b) => { if (!h.includes(a)) throw new Error("missing: " + a.slice(0, 80)); h = h.replace(a, b); };

// 1. grouped list: subjects by share of marks, units inside by weight (or syllabus order)
rep('const list=SORT==="weight"?units.slice().sort((a,b)=>(b.marks||0)-(a.marks||0)):units;',
 `const groups=(have?S.subjects.slice().sort((a,b)=>b.marks-a.marks):S.subjects).map(s=>({s,us:SORT==="weight"?units.filter(u=>u.subj===s.name).sort((a,b)=>(b.marks||0)-(a.marks||0)):units.filter(u=>u.subj===s.name)}));`);
rep('${list.map((u,i)=>{const tr=',
 '${groups.map(({s,us})=>`<tr class="ov-g"><td colspan="8" style="--c:${bc(s.name)}"><b>${esc(s.name)}</b><span>${have?s.sharePct+"% of marks · "+f1(s.perYear)+" Qs/paper · ":""}${us.length} unit${us.length>1?"s":""} · ${us.filter(u=>u.status==="done"||u.status==="revised").length} done</span></td></tr>`+us.map((u,i)=>{const tr=');
// the subject line under the unit name is now redundant
rep('${SORT==="weight"?`<div class="mut" style="font-size:.74rem;color:${bc(u.subj)}">${esc(u.subj)}</div>`:""}', '');
// close the nested map: find the end of the per-unit template inside the study table
rep('}).join("")}</tbody></table></div></div>`;', '}).join("")).join("")}</tbody></table></div></div>`;');
rep('Highest weight first</button>', 'Highest weight first (within subject)</button>');

// 2. heatmap full width, task words below it
rep('h+=`<div class="grid g2 sp"><div class="card"><div class="ov-h"><h3>When it is asked</h3>', 'h+=`<div class="card sp"><div class="ov-h"><h3>When it is asked</h3>');
rep('<div class="wrap"><table><tr><th></th>${A.byYear.map(r=>`<th style="text-align:center">${String(r.year).slice(2)}</th>`).join("")}</tr>',
    '<table class="ov-hm"><tr><th></th>${A.byYear.map(r=>`<th>${r.year}</th>`).join("")}</tr>');
rep('</tr>`).join("")}</table></div></div>\n   <div class="card"><div class="ov-h"><h3>How it is asked</h3>',
    '</tr>`).join("")}</table></div>\n   <div class="card sp"><div class="ov-h"><h3>How it is asked</h3>');
rep('${bars(A.directives.slice(0,8))}</div></div>`}', '<div class="ov-dir">${bars(A.directives.slice(0,8))}</div></div>`}');
// css
rep('.ov-t td{vertical-align:middle}', `.ov-g td{background:var(--soft);border-left:4px solid var(--c);padding:9px 12px!important;text-align:left!important}.ov-g b{color:var(--c);font-size:.95rem;margin-right:12px}.ov-g span{color:var(--mut);font-size:.8rem}
.ov-hm{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:3px}.ov-hm th{font-size:.72rem;text-align:center;color:var(--mut);font-weight:600}.ov-hm th:first-child,.ov-hm td:first-child{width:170px;text-align:left;font-size:.82rem}
.ov-hm .hm{width:100%;min-width:0;height:28px;line-height:28px;border-radius:6px;font-size:.8rem;text-align:center}
.ov-dir{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:0 28px}
.ov-t td{vertical-align:middle}`);
fs.writeFileSync(f, h);
console.log("patched");
