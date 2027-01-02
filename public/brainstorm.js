/* Brainstorm modal for Mains PYQs. Data: public/data/brainstorm/<paper>.json, built by tools/brainstorm/build.js */
(()=>{
const css=`
#bsm{width:min(860px,96vw);max-width:none;max-height:92vh;padding:0;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--text);overflow:hidden}
#bsm[open]{display:flex;flex-direction:column}#bsm::backdrop{background:rgba(10,14,22,.55)}
#bsm .bh{padding:14px 18px 12px;border-bottom:1px solid var(--line)}#bsm .bh .r{display:flex;gap:10px;align-items:center;justify-content:space-between}
#bsm .bh .tx{margin:8px 0 0;max-height:7.6em;overflow:auto;font-weight:600;white-space:pre-line}
#bsm .bn{display:flex;gap:6px;padding:8px 18px;border-bottom:1px solid var(--line);overflow-x:auto;flex:none}
#bsm .bn button{border:0;background:var(--soft);border-radius:99px;padding:5px 12px;font-size:.82rem;cursor:pointer;white-space:nowrap}#bsm .bn button:hover{color:var(--acc)}
#bsm .bb{overflow:auto;padding:4px 18px 24px;flex:1;min-height:0}
#bsm section{padding:16px 0;border-bottom:1px solid var(--line);scroll-margin-top:4px}#bsm section:last-child{border:0}
#bsm h3{margin:0 0 8px;font-size:1.02rem}#bsm h3 span{font-weight:400;color:var(--mut);font-size:.82rem;margin-left:6px}
#bsm h4{margin:12px 0 4px;font-size:.93rem}#bsm ul,#bsm ol{margin:4px 0;padding-left:20px}#bsm li{margin:4px 0}
#bsm .how{background:var(--accb);border-radius:9px;padding:9px 12px;margin:0 0 10px}#bsm .how b{display:block;font-size:.78rem;color:var(--acc)}
#bsm .kv{display:grid;grid-template-columns:130px 1fr;gap:6px 12px;margin:0}#bsm .kv dt{color:var(--mut)}#bsm .kv dd{margin:0}
#bsm .lens{border:1px solid var(--line);border-radius:9px;padding:9px 12px;margin:7px 0}#bsm .lens i{display:block;color:var(--mut);font-style:normal;margin-top:3px}
#bsm .smp{border:1px solid var(--line);border-radius:9px;padding:9px 12px;margin:7px 0}#bsm .smp small,#bsm .src{color:var(--mut);font-size:.8rem}#bsm .smp small{display:block}
#bsm .ans{display:none}#bsm .open>.ans{display:block}#bsm .open>.rv{display:none}
#bsm .rv{border:1px dashed var(--acc);background:none;color:var(--acc);border-radius:9px;padding:9px 14px;cursor:pointer;width:100%}
#bsm table{margin:6px 0}#bsm th,#bsm td{text-align:left;text-transform:none;font-size:.86rem;letter-spacing:0;vertical-align:top}
#bsm .flow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}#bsm .flow span{border:1px solid var(--acc);border-radius:8px;padding:6px 10px;font-size:.86rem}
#bsm .vf{color:var(--warn);font-size:.8rem;font-weight:600}
.qx{cursor:pointer}.qx:hover{color:var(--acc)}.qx:focus-visible{outline:2px solid var(--acc);outline-offset:3px;border-radius:4px}
@media(max-width:600px){#bsm{width:calc(100vw - 12px);margin:6px;max-height:calc(100dvh - 12px)}#bsm .bh,#bsm .bn,#bsm .bb{padding-left:12px;padding-right:12px}#bsm .kv{grid-template-columns:1fr;gap:0}#bsm .kv dd{margin-bottom:8px}}`;
document.head.insertAdjacentHTML("beforeend",`<style>${css}</style>`);
const D={};
const load=async p=>{if(D[p])return D[p];try{const r=await fetch(`/data/brainstorm/${p.toLowerCase()}.json?v=`+Date.now());D[p]=r.ok?await r.json():{}}catch(e){return{}}return D[p]};
const how=(t,x)=>`<div class="how"><b>${t}</b>${esc(x)}</div>`;
const hide=(label,html)=>`<div class="bx"><button class="rv">${label}</button><div class="ans">${html}</div></div>`;
const ul=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;
const dia=d=>{const t=`<h4>${esc(d.t)}</h4>`,tip=`<div class="src">${esc(d.tip)}</div>`;
 if(d.k==="table")return t+`<div class="wrap"><table>${d.r.map((r,i)=>`<tr>${r.map(c=>i?`<td>${esc(c)}</td>`:`<th>${esc(c)}</th>`).join("")}</tr>`).join("")}</table></div>`+tip;
 if(d.k==="hub")return t+`<div class="flow"><span><b>${esc(d.r[0])}</b></span>→ ${d.r.slice(1).map(x=>`<span>${esc(x)}</span>`).join("")}</div>`+tip;
 return t+`<div class="flow">${d.r.map(x=>`<span>${esc(x)}</span>`).join("→")}</div>`+tip};
let DT={directives:{},labels:{}};
const dirCard=([k,w,share,st,line,alt],i,n)=>{const t=DT.directives[k]||{};return `<div class="smp"><small>${n>1?"Task "+(i+1)+" of "+n+" · ":""}${esc(share)}</small><h4 style="margin-top:2px">“${esc(w)}”</h4>
 <dl class="kv"><dt>What it asks</dt><dd>${esc(t.asks)}</dd><dt>How to approach</dt><dd>${esc(t.approach)}</dd><dt>Common mistake</dt><dd>${esc(t.trap)}</dd></dl>
 <h4>Ask yourself</h4><ol>${st.map(x=>`<li>${esc(x[0])}</li>`).join("")}</ol>
 ${hide("Show how it works for this question",`<ol>${st.map(x=>`<li><b>${esc(x[0])}</b> ${esc(x[1])}</li>`).join("")}</ol><h4>A line that shows you followed it</h4><p style="margin:4px 0">${esc(line)}</p><h4>If the word were “${esc(alt[0])}”</h4><p style="margin:4px 0">${esc(alt[1][0].toUpperCase()+alt[1].slice(1))}</p><h4>General order of the answer</h4>${ul(t.write||[])}`)}</div>`};
const SEC=[["dec","Decode"],["dir","Directive"],["thk","Brainstorm"],["int","Intro"],["bod","Body"],["wfd","Way forward"],["con","Conclusion"],["bst","Score boosters"]];
function body(g,q){const b=g.boost,hi=g.limit>150;
 const split=g.limit===200?"Intro 25 · Body 125 · Way forward 25 · Conclusion 25":hi?"Intro 30 · Body 160 · Way forward 35 · Conclusion 25":"Intro 25 · Body 85 · Way forward 20 · Conclusion 20";
 return `<section id="bs-dec"><h3>1. Decode the question<span>30 seconds</span></h3><dl class="kv">
 <dt>Task</dt><dd><b>${esc(g.task[0])}.</b> ${esc(g.task[1])}</dd><dt>Parts to answer</dt><dd><ol style="margin:0">${g.parts.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></dd>
 <dt>What they really want</dt><dd>${esc(g.hidden)}</dd><dt>Avoid</dt><dd>${esc(g.trap)}</dd><dt>Word split (${g.limit})</dt><dd>${split}</dd></dl></section>
 <section id="bs-dir"><h3>2. Understand the directive<span>what the task word wants from you</span></h3>${g.dir.map((x,i)=>dirCard(x,i,g.dir.length)).join("")}</section>
 <section id="bs-thk"><h3>3. Brainstorm<span>60 seconds: answer each in a word or two on paper</span></h3>
 ${g.think.map(([m,x])=>`<div class="lens"><b>${esc(m)}${/[?]$/.test(m)?"":":"}</b> ${esc(x)}</div>`).join("")}
 ${hide("Show quick answers",g.think.map(([m,,a])=>`<div class="lens"><b>${esc(m)}</b><i>${esc(a)}</i></div>`).join(""))}</section>
 <section id="bs-int"><h3>4. Introduction</h3>${how("How to think",g.intro.how)}${hide("Show sample intros",g.intro.s.map(([t,x])=>`<div class="smp"><small>${esc(t)}</small>${esc(x)}</div>`).join(""))}</section>
 <section id="bs-bod"><h3>5. Body</h3>${how("How to find your headings",g.heads)}${hide("Show headings and points",g.body.map(([h,p])=>`<h4>${esc(h)}</h4>${ul(p)}`).join("")+`<h4>Spare points</h4><div class="src">Use these to replace a point you cannot recall.</div>${ul(g.spare)}`)}</section>
 <section id="bs-wfd"><h3>6. Way forward</h3>${how("How to think",g.wf.how)}${hide("Show points",`<table><tr><th>Problem</th><th>What to write</th></tr>${g.wf.p.map(([a,c])=>`<tr><td>${esc(a)}</td><td>${esc(c)}</td></tr>`).join("")}</table>`)}</section>
 <section id="bs-con"><h3>7. Conclusion</h3>${how("How to think",g.con.how)}${hide("Show sample conclusions",g.con.s.map(x=>`<div class="smp">${esc(x)}</div>`).join(""))}</section>
 <section id="bs-bst"><h3>8. Score boosters<span>pick 2 or 3, not all</span></h3>${hide("Show data, cases and diagram",`<h4>Data and facts</h4><ul>${b.data.map(([x,s,v])=>`<li>${esc(x)}${v?' <span class="vf">(verify)</span>':""} <span class="src">${esc(s)}</span></li>`).join("")}</ul><h4>Articles, cases and names</h4>${ul(b.names)}${b.line?`<h4>Line to use</h4><p style="margin:4px 0">${esc(b.line)}</p>`:""}${dia(b.dia)}`)}</section>`}
const SECK={case:[["dec","The case"],["dir","What is asked"],["ppl","People"],["iss","Ethical issues"],["opt","Options"],["ans","Write the answer"],["wfd","Way forward and close"],["bst","Score boosters"]],
 essay:[["dec","Read the line"],["ask","Find your stand"],["ang","Angles"],["int","Intro"],["pln","Body plan"],["oth","Other side"],["con","Conclusion"],["bst","Score boosters"]]};
const sec=(k,t,note,h)=>`<section id="bs-${k}"><h3>${t}${note?`<span>${note}</span>`:""}</h3>${h}</section>`;
const tbl=(h,r)=>`<div class="wrap"><table><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${r.map(a=>`<tr>${a.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div>`;
const facts=a=>`<ul>${a.map(([x,c,v])=>`<li>${esc(x)}${v?' <span class="vf">(verify)</span>':""} <span class="src">${esc(c)}</span></li>`).join("")}</ul>`;
const smp=a=>a.map(([t,x])=>`<div class="smp"><small>${esc(t)}</small>${esc(x)}</div>`).join("");
const kv=a=>`<dl class="kv">${a.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
function caseBody(g){const r=g.read,b=g.boost;return sec("dec","1. Read the case","60 seconds",kv([["Who you are",esc(r.role)],["Facts that matter",ul(r.facts)],["Avoid",esc(r.trap)],[`Word limit`,`${g.limit} for all parts together`]])+`<h4>Say it in one line</h4><div class="src">What is pulling against what? Try it before you look.</div>`+hide("Show the conflict and what they really test",`<p style="margin:4px 0">${esc(r.core)}</p><p style="margin:4px 0">${esc(r.hidden)}</p>`))
 +sec("dir","2. What each part asks","answer every part under its own heading",g.dir.map((x,i)=>dirCard(x,i,g.dir.length)).join(""))
 +sec("ppl","3. Who is affected","name 4 or 5 on paper first",hide("Show people and what they stand to lose",tbl(["Who","What they want","What they may lose"],g.people)))
 +sec("iss","4. Ethical issues","",how("How to think",g.issues.how)+hide("Show the conflicts",tbl(["This v that","Where the case shows it"],g.issues.v)))
 +sec("opt","5. Options","",how("How to think",g.opts.how)+hide("Show options and the choice",tbl(["Option","Good side","Bad side","Choose?"],g.opts.r)))
 +sec("ans","6. Write the answer","",how("How to open",g.intro.how)+hide("Show sample intros",smp(g.intro.s))+g.ans.map(([h,w,p])=>`<h4>${esc(h)}</h4>${how("How to think",w)}${hide("Show points",ul(p))}`).join(""))
 +sec("wfd","7. Way forward and conclusion","",how("Way forward",g.wf.how)+hide("Show points",tbl(["Gap","What to write"],g.wf.p))+`<div style="height:10px"></div>`+how("Conclusion",g.con.how)+hide("Show sample conclusion",g.con.s.map(x=>`<div class="smp">${esc(x)}</div>`).join("")))
 +sec("bst","8. Score boosters","pick 2 or 3, not all",hide("Show laws, thinkers and diagram",`<h4>Laws and facts</h4>${facts(b.data)}<h4>Thinkers and principles</h4>${ul(b.names)}${b.line?`<h4>Line to use</h4><p style="margin:4px 0">${esc(b.line)}</p>`:""}${dia(b.dia)}`))}
function essayBody(g){const r=g.read,b=g.boost,n=g.plan.r.reduce((a,x)=>a+x[3],0);return sec("dec","1. Read the line","5 minutes",`<div class="src">Say it in your own plain words first.</div>`+hide("Show meaning, key words and source",kv([["In plain words",esc(r.plain)],...r.words.map(([a,c])=>[esc(a),esc(c)]),["Source",esc(r.source)]]))+`<h4>Avoid</h4><p style="margin:4px 0">${esc(r.trap)}</p>`)
 +sec("ask","2. Find your stand","ask these, then write one sentence you can defend",`<ol>${g.ask.map(x=>`<li>${esc(x[0])}</li>`).join("")}</ol>`+hide("Show quick answers and a sample stand",`<ol>${g.ask.map(x=>`<li><b>${esc(x[0])}</b> ${esc(x[1])}</li>`).join("")}</ol><h4>Sample stand</h4><div class="smp">${esc(g.stand)}</div>`))
 +sec("ang","3. Angles","one idea or example for each; keep the best 6",`<ul>${g.angles.map(x=>`<li><b>${esc(x[0])}:</b> ${esc(x[1])}</li>`).join("")}</ul>`+hide("Show ideas and examples",tbl(["Angle","Ideas and examples"],g.angles.map(x=>[x[0],x[2]]))))
 +sec("int","4. Introduction","about 100 words",how("How to think",g.intro.how)+hide("Show sample intros",smp(g.intro.s)))
 +sec("pln","5. Body plan",`about ${n} words in all`,how("How to order your paragraphs",g.plan.how)+hide("Show paragraph plan",tbl(["Paragraph","What it argues","Example","Words"],g.plan.r)+`<h4>Lines that join paragraphs</h4>${ul(g.plan.links)}`))
 +sec("oth","6. The other side","",how("How to think",g.other.how)+hide("Show objections and replies",tbl(["Objection","Your reply"],g.other.p)))
 +sec("con","7. Conclusion","about 100 words",how("How to think",g.con.how)+hide("Show sample conclusion",g.con.s.map(x=>`<div class="smp">${esc(x)}</div>`).join("")))
 +sec("bst","8. Score boosters","2 quotes and 4 or 5 examples are enough",hide("Show quotes, facts and shape",`<h4>Quotes</h4>${facts(b.quotes)}<h4>Facts</h4>${facts(b.data)}<h4>Thinkers and names</h4>${ul(b.names)}${dia(b.dia)}`))}
const bodyOf=(g,q)=>g.kind==="case"?caseBody(g):g.kind==="essay"?essayBody(g):body(g,q);
let dlg;
function make(){dlg=document.createElement("dialog");dlg.id="bsm";dlg.setAttribute("aria-label","Brainstorm this question");document.body.append(dlg);
 dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest(".x"))return dlg.close();
  const r=e.target.closest(".rv");if(r){r.parentElement.classList.add("open");sync();return}
  const n=e.target.closest("[data-go]");if(n){dlg.querySelector("#bs-"+n.dataset.go).scrollIntoView({block:"start"});return}
  if(e.target.closest(".all")){const bx=[...dlg.querySelectorAll(".bx")],on=bx.some(x=>!x.classList.contains("open"));bx.forEach(x=>x.classList.toggle("open",on));sync()}});
 dlg.addEventListener("close",()=>{document.body.style.overflow=""})}
function sync(){const a=dlg.querySelector(".all");if(a)a.textContent=[...dlg.querySelectorAll(".bx")].some(x=>!x.classList.contains("open"))?"Show all":"Hide all"}
async function open(qid){if(!dlg)make();const q=await api("/api/questions/"+encodeURIComponent(qid));if(!q)return;const g=(await load(q.paper))[qid];if(g&&!DT.ok)try{DT={...await (await fetch("/data/directives.json")).json(),ok:1}}catch(e){}
 dlg.innerHTML=`<div class="bh"><div class="r"><span class="mut">${esc(q.paper)} · ${q.year} · ${q.marks} marks · ${esc(q.topic)}</span><span style="display:flex;gap:8px;flex:none">${g?'<button class="btn g all">Show all</button>':""}<button class="btn g x" aria-label="Close">✕</button></span></div><div class="tx">${esc(q.text)}</div></div>
 ${g?`<div class="bn">${(SECK[g.kind]||SEC).map(([k,t])=>`<button data-go="${k}">${t}</button>`).join("")}</div>`:""}<div class="bb">${g?bodyOf(g,q):`<p style="margin:18px 0">The brainstorm guide for this question is not written yet.</p>`}</div>`;
 document.body.style.overflow="hidden";if(!dlg.open)dlg.showModal();dlg.querySelector(".bb").scrollTop=0}
async function ready(p){const d=await load(p),ids=Object.keys(d);window.WQ={set:new Set(ids),label:"brainstorm guide ready"};await bankUI()}
const has=qid=>!!(D[qid.split("-")[0]]||{})[qid];
window.BS={open,load,ready,has,count:p=>Object.keys(D[p]||{}).length};
})();
