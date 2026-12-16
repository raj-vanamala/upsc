/* Directives tab: per paper, per subject, per theme. Data: data/directives.json (tools/directives/build.py) */
(function(){
let D=null,view="pat",sub="",theme="",PP=null,lastP="";
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pct=(n,d)=>d?Math.round(100*n/d):0;
const count=(arr,f)=>{const m=new Map();arr.forEach(x=>[].concat(f(x)).forEach(k=>m.set(k,(m.get(k)||0)+1)));return [...m].sort((a,b)=>b[1]-a[1])};
const uniq=a=>[...new Set(a)];
const dirsOf=q=>uniq(q.a.map(a=>a.d)), typesOf=q=>uniq(q.a.map(a=>a.t));
const L=k=>D.labels[k]||k, T=k=>D.types[k]||k, isE=()=>lastP==="ESSAY";
const el=()=>document.getElementById("dir");

const css=`
#dir .dv{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
#dir h3{margin:0 0 8px;font-size:1rem}#dir h4{margin:12px 0 4px;font-size:.86rem}
#dir ul,#dir ol{margin:4px 0;padding-left:20px}#dir li{margin:3px 0}
#dir table td,#dir table th{text-align:left;vertical-align:top}#dir td.num,#dir th.num{text-align:right;white-space:nowrap}
#dir .cl{cursor:pointer}#dir .cl:hover{background:var(--soft)}
#dir .cell{display:block;min-width:30px;text-align:center;border-radius:5px;padding:2px 4px;cursor:pointer}
#dir details{border:1px solid var(--line);border-radius:10px;background:var(--card);margin:6px 0;padding:0 12px}
#dir summary{cursor:pointer;padding:9px 0}#dir details[open]{padding-bottom:10px}
#dir .ask{border-left:3px solid var(--acc);padding:2px 0 2px 10px;margin:8px 0;font-size:.88rem}
#dir .kv{display:grid;grid-template-columns:130px 1fr;gap:6px 12px;font-size:.9rem}#dir .kv b{color:var(--mut);font-weight:600}
@media(max-width:700px){#dir .kv{grid-template-columns:1fr}}
#dir .chips button{margin:0 6px 6px 0}#dir .chips button.on{background:var(--accb);color:var(--acc);border-color:var(--acc)}`;

async function dirView(){
 if(!document.getElementById("dircss")){const s=document.createElement("style");s.id="dircss";s.textContent=css;document.head.appendChild(s)}
 if(!D){el().innerHTML='<p class="mut">Loading…</p>';try{D=await (await fetch("data/directives.json?v="+Date.now())).json()}catch(e){el().innerHTML='<div class="note">Could not load data/directives.json. Run: python -X utf8 tools/directives/build.py</div>';return}}
 if(lastP!==P){lastP=P;sub="";theme="";}
 PP=D.papers[P];
 if(!PP){el().innerHTML='<div class="card">No directive analysis for this paper.</div>';return}
 render();
}
window.dirView=dirView;

function render(){
 const tabs=[["pat",isE()?"Topic patterns":"Patterns"],["th","Theme by theme"],["fw",isE()?"How to approach each form":"How to answer each directive"]];
 el().innerHTML=`<div class="dv"><span class="seg">${tabs.map(([k,l])=>`<button data-view="${k}" class="${view===k?"on":""}">${l}</button>`).join("")}</span></div><div id="dirb"></div>`;
 document.getElementById("dirb").innerHTML=view==="pat"?patterns():view==="th"?themes():framework();
}

/* ---- shared ---- */
function paperHead(){return `<div class="card"><h3>${h(PP.head)}</h3><ul>${PP.points.map(p=>`<li>${h(p)}</li>`).join("")}</ul></div>`}
function split(q){const b=D.budget[String(q.m)]||D.budget[q.m<=10?"10":q.m<=12.5?"12.5":"15"];
 const w=q.a.map(a=>["crit","evaluate","discuss","analyse","examine","extent","opinion"].includes(a.d)?1.5:["list","what","clarify"].includes(a.d)?0.8:1);
 const s=w.reduce((x,y)=>x+y,0);return {b,w:w.map(x=>Math.round(b.body*x/s/5)*5)}}
function decode(q){
 if(isE()){const f=D.essayForms[q.form];return `<div class="ask"><b>Form:</b> ${h(f.name)}. <b>It asks you to:</b> ${h(f.demand)} ${h(f.approach)}</div><ol>${f.write.map(x=>`<li>${h(x)}</li>`).join("")}</ol><p class="mut">Avoid: ${h(f.trap)}</p>`}
 const {b,w}=split(q),n=PP.notes[q.th];
 return `<p class="mut">${q.m} marks · ${b.words} words · ${b.time} · intro ~${b.intro}, body ~${b.body}, close ~${b.end} · ${b.points}</p>
 ${q.st?'<div class="ask"><b>There is a statement.</b> Say how far it is true, even if the directive does not ask.</div>':""}
 ${q.a.map((a,i)=>{const d=D.directives[a.d];return `<div class="ask"><b>Demand ${i+1} of ${q.a.length}: ${h(L(a.d))}</b> · ${h(T(a.t))} · ~${w[i]} words<br><i>${h(a.c)}</i><br><b>Do:</b> ${h(d.approach)}${PP.dirs[a.d]?` <b>In ${h(P)}:</b> ${h(PP.dirs[a.d])}`:""}<br><b>Body must have:</b> ${h(D.typeHow[a.t])}</div>`}).join("")}
 ${q.dm.length?`<p><b>The question also asks for:</b> ${q.dm.map(x=>`<span class="pill">${h(x)}</span>`).join("")}</p>`:""}
 <p style="margin:6px 0"><b>In this theme:</b> ${h(n.write)}<br><span class="mut">Avoid: ${h(n.trap)}</span></p>`}
function qRow(q){return `<details data-q="${q.id}"><summary><b>${q.y}</b> · ${isE()?"":q.m+"M · "}${h(q.q)} ${isE()?`<span class="pill">${h(D.essayForms[q.form].name)}</span>`:q.a.map(a=>`<span class="pill">${h(L(a.d))}</span>`).join("")}</summary><div class="dec"></div></details>`}
const qList=qs=>qs.slice().sort((a,b)=>b.y-a.y).map(qRow).join("");

/* ---- patterns ---- */
function patterns(){
 const Q=PP.q,N=Q.length,years=uniq(Q.map(q=>q.y)).sort(),recent=new Set(years.slice(-5));
 const R=Q.filter(q=>recent.has(q.y)),O=Q.filter(q=>!recent.has(q.y));
 if(isE())return essayPatterns();
 const dirs=count(Q,dirsOf),asks=Q.reduce((s,q)=>s+q.a.length,0),askR=R.reduce((s,q)=>s+q.a.length,0),askO=O.reduce((s,q)=>s+q.a.length,0);
 const st=Q.filter(q=>q.st||q.a[0].d==="statement").length;
 const marks=uniq(Q.map(q=>q.m)).sort((a,b)=>a-b).slice(0,3);
 let out=`<div class="ov-k"><div><b>${N}</b><span>PYQs, ${years[0]}–${years[years.length-1]}</span></div>
 <div><b>${(asks/N).toFixed(2)}</b><span>demands per question (last 5 yrs ${(askR/R.length).toFixed(2)}, earlier ${(askO/O.length).toFixed(2)})</span></div>
 <div><b>${pct(st,N)}%</b><span>questions built on a statement or claim</span></div>
 <div><b>${pct(Q.filter(q=>q.a.length>1).length,N)}%</b><span>questions with two or more demands</span></div></div><div class="sp">${paperHead()}</div>`;
 /* frequency */
 out+=`<div class="card sp"><h3>Which directives, and what they are used for</h3><p class="mut">% = share of questions containing it. A question with two directives counts under both.</p><div class="wrap"><table><tr><th>Directive</th><th class="num">Qs</th><th class="num">All</th>${marks.map(m=>`<th class="num">${m}M</th>`).join("")}<th class="num">Earlier → last 5 yrs</th><th>Mostly used for</th></tr>
 ${dirs.map(([d,n])=>{const has=q=>dirsOf(q).includes(d),o=pct(O.filter(has).length,O.length),r=pct(R.filter(has).length,R.length),tr=r>=o+3?"tr-down":r<=o-3?"tr-up":"tr-flat";
  const ty=count(Q.flatMap(q=>q.a.filter(a=>a.d===d)),a=>a.t),tot=ty.reduce((s,x)=>s+x[1],0);
  return `<tr class="cl" data-list="d:${d}"><td><b>${h(L(d))}</b></td><td class="num">${n}</td><td class="num">${pct(n,N)}%</td>${marks.map(m=>{const s=Q.filter(q=>q.m===m);return `<td class="num">${pct(s.filter(has).length,s.length)}%</td>`}).join("")}<td class="num">${o}% → ${r}% ${r>=o+3?"▲":r<=o-3?"▼":""}</td><td>${ty.slice(0,3).map(([t,c])=>`${h(T(t))} ${pct(c,tot)}%`).join(" · ")}</td></tr>`}).join("")}</table></div><div id="dirl"></div></div>`;
 /* matrix type x directive */
 const cols=dirs.slice(0,9).map(x=>x[0]),types=count(Q,q=>q.a.map(a=>a.t));
 const M={};Q.forEach(q=>q.a.forEach(a=>{const k=a.t+"|"+a.d;M[k]=(M[k]||0)+1}));const mx=Math.max(1,...types.flatMap(([t])=>cols.map(d=>M[t+"|"+d]||0)));
 out+=`<div class="card sp"><h3>What kind of question gets which directive</h3><p class="mut">Each cell counts demands. Click a number to see those questions.</p><div class="wrap"><table><tr><th>Question wants</th>${cols.map(d=>`<th>${h(L(d))}</th>`).join("")}<th>Most likely wording</th></tr>
 ${types.map(([t,n])=>{const best=count(Q.flatMap(q=>q.a.filter(a=>a.t===t)),a=>a.d).slice(0,3);return `<tr><td><b>${h(T(t))}</b> <span class="mut">${n}</span></td>${cols.map(d=>{const v=M[t+"|"+d]||0;return `<td>${v?`<span class="cell" data-list="m:${t}|${d}" style="background:rgba(47,95,208,${(.1+.55*v/mx).toFixed(2)})">${v}</span>`:""}</td>`}).join("")}<td>${best.map(([d,c])=>`${h(L(d))} ${pct(c,n)}%`).join(" · ")}</td></tr>`}).join("")}</table></div><div id="dirm"></div></div>`;
 /* subject */
 const subs=count(Q,q=>q.sub),c2=dirs.slice(0,8).map(x=>x[0]);
 out+=`<div class="card sp"><h3>Subject-wise</h3><div class="wrap"><table><tr><th>Subject</th><th class="num">Qs</th>${c2.map(d=>`<th class="num">${h(L(d))}</th>`).join("")}<th>Leaning (compared with the whole paper)</th><th>Usual question</th></tr>
 ${subs.map(([s,n])=>{const S=Q.filter(q=>q.sub===s);return `<tr><td><b>${h(s)}</b></td><td class="num">${n}</td>${c2.map(d=>{const v=pct(S.filter(q=>dirsOf(q).includes(d)).length,n);return `<td class="num" style="background:rgba(47,95,208,${Math.min(.5,v/90).toFixed(2)})">${v}%</td>`}).join("")}<td>${h(lean(S,Q))}</td><td>${count(S,q=>q.a.map(a=>a.t)).slice(0,2).map(([t])=>h(T(t))).join(", ")}</td></tr>`}).join("")}</table></div></div>`;
 /* theme */
 out+=`<div class="card sp"><h3>Paper → syllabus → theme</h3><p class="mut">Click a theme for how to answer it.</p><div class="wrap"><table><tr><th>Theme</th><th class="num">Qs</th><th>Top directives</th><th>Question usually wants</th><th class="num">Statement-led</th><th class="num">Demands/Q</th></tr>${tree(Q).map(([s,units])=>`<tr><td colspan="6" class="ov-g" style="--c:${bc(s)};background:var(--soft)"><b>${h(s)}</b></td></tr>`+units.map(([u,ths])=>`${ths.length===1&&ths[0][0]===u?"":`<tr><td colspan="6" class="mut" style="font-size:.78rem;text-transform:uppercase">${h(u)}</td></tr>`}`+ths.map(([t,S])=>`<tr class="cl" data-theme="${h(t)}" data-sub="${h(s)}"><td>${h(t)}</td><td class="num">${S.length}</td><td>${count(S,dirsOf).slice(0,3).map(([d,c])=>`${h(L(d))} ${c}`).join(" · ")}</td><td>${count(S,q=>q.a.map(a=>a.t)).slice(0,2).map(([t])=>h(T(t))).join(", ")}</td><td class="num">${pct(S.filter(q=>q.st||q.a[0].d==="statement").length,S.length)}%</td><td class="num">${(S.reduce((x,q)=>x+q.a.length,0)/S.length).toFixed(1)}</td></tr>`).join("")).join("")).join("")}</table></div></div>`;
 return out;
}
function lean(S,Q){if(S.length<6)return "Too few questions to say";
 const xs=count(S,dirsOf).filter(([,c])=>c>=3).map(([d,c])=>({d,s:pct(c,S.length),p:pct(Q.filter(q=>dirsOf(q).includes(d)).length,Q.length)})).filter(x=>x.s-x.p>=5).sort((a,b)=>(b.s-b.p)-(a.s-a.p)).slice(0,2);
 return xs.length?xs.map(x=>`more ${L(x.d)} (${x.s}% vs ${x.p}%)`).join("; "):"Close to the paper average"}
/* subject -> syllabus unit -> theme; a theme sits under the unit holding most of its questions */
function tree(Q){const by={};Q.forEach(q=>(by[q.th]=by[q.th]||[]).push(q));const t={};
 Object.entries(by).forEach(([th,S])=>{const s=count(S,q=>q.sub)[0][0],u=count(S.filter(q=>q.sub===s),q=>q.unit)[0][0];((t[s]=t[s]||{})[u]=t[s][u]||[]).push([th,S])});
 return Object.entries(t).map(([s,u])=>[s,Object.entries(u).map(([u,a])=>[u,a.sort((x,y)=>y[1].length-x[1].length)]),Object.values(u).flat().reduce((n,[,S])=>n+S.length,0)]).sort((a,b)=>b[2]-a[2]).map(x=>[x[0],x[1]])}

/* ---- essay patterns ---- */
function essayPatterns(){const Q=PP.q,N=Q.length,forms=count(Q,q=>q.form),themes=count(Q,q=>q.th),years=uniq(Q.map(q=>q.y)).sort(),recent=new Set(years.slice(-5));
 const R=Q.filter(q=>recent.has(q.y)),O=Q.filter(q=>!recent.has(q.y));
 return `${paperHead()}<div class="card sp"><h3>Form of the topic = its hidden directive</h3><div class="wrap"><table><tr><th>Form</th><th class="num">Topics</th><th class="num">Earlier → last 5 yrs</th><th>Treat it as</th></tr>${forms.map(([f,n])=>`<tr class="cl" data-list="f:${f}"><td><b>${h(D.essayForms[f].name)}</b></td><td class="num">${n} (${pct(n,N)}%)</td><td class="num">${pct(O.filter(q=>q.form===f).length,O.length)}% → ${pct(R.filter(q=>q.form===f).length,R.length)}%</td><td>${h(D.essayForms[f].demand)}</td></tr>`).join("")}</table></div><div id="dirl"></div></div>
 <div class="card sp"><h3>Theme × form</h3><div class="wrap"><table><tr><th>Theme</th><th class="num">Topics</th>${forms.map(([f])=>`<th>${h(D.essayForms[f].name)}</th>`).join("")}</tr>${themes.map(([t,n])=>`<tr class="cl" data-theme="${h(t)}" data-sub=""><td>${h(t)}</td><td class="num">${n}</td>${forms.map(([f])=>`<td>${Q.filter(q=>q.th===t&&q.form===f).length||""}</td>`).join("")}</tr>`).join("")}</table></div></div>`}

/* ---- theme view ---- */
function themes(){const Q=PP.q,all=tree(Q);
 if(!all.some(([s])=>s===sub))sub=theme&&all.find(([,u])=>u.some(([,a])=>a.some(([t])=>t===theme)))?.[0]||all[0][0];
 const units=all.find(([s])=>s===sub)[1],list=units.flatMap(([u,a])=>a.map(([t,S])=>({t,S,u})));
 let cur=list.find(x=>x.t===theme);if(!cur){cur=list[0];theme=cur.t}
 const S=cur.S,n=PP.notes[theme];
 let out=`${all.length>1?`<div class="chips">${all.map(([s])=>`<button class="btn g ${s===sub?"on":""}" data-pick="${h(s)}">${h(s)}</button>`).join("")}</div>`:""}
 <div class="chips" style="margin-top:6px">${list.map(x=>`<button class="btn g ${x.t===theme?"on":""}" data-th="${h(x.t)}">${h(x.t)} <span class="mut">${x.S.length}</span></button>`).join("")}</div>
 <p class="mut">${h(P)} › ${h(sub)} › ${h(cur.u)} › <b>${h(theme)}</b></p>`;
 const st=S.filter(q=>q.st||(q.a[0]||{}).d==="statement").length;
 let facts=[];
 if(isE())facts=count(S,q=>q.form).map(([f,c])=>`${D.essayForms[f].name}: ${c} of ${S.length}`);
 else{facts.push(`Directives: ${count(S,dirsOf).slice(0,4).map(([d,c])=>`${L(d)} in ${c} of ${S.length} (${pct(c,S.length)}%; paper ${pct(Q.filter(q=>dirsOf(q).includes(d)).length,Q.length)}%)`).join("; ")}.`);
  facts.push(`What is wanted: ${count(S,q=>q.a.map(a=>a.t)).slice(0,3).map(([t,c])=>`${T(t)} (${c})`).join(", ")}.`);
  facts.push(`${st} of ${S.length} start from a statement; ${S.filter(q=>q.a.length>1).length} have two or more demands.`);
  const dm=count(S,q=>q.dm).filter(([,c])=>c>=2).slice(0,4);if(dm.length)facts.push(`Often asked for explicitly: ${dm.map(([d,c])=>`${d} (${c})`).join(", ")}.`)}
 out+=`<div class="card"><h3>${h(theme)}</h3><ul>${facts.map(f=>`<li>${h(f)}</li>`).join("")}</ul>
 <div class="kv"><b>What is asked</b><span>${h(n.asks)}</span><b>How to write it</b><span>${h(n.write)}</span><b>Trap</b><span>${h(n.trap)}</span></div></div>`;
 if(isE()){out+=`<div class="sp"><h3>Topics</h3><p class="mut">Open a topic for its plan.</p>${qList(S)}</div>`;return out}
 out+=`<div class="sp"><h3>Directive by directive, in this theme</h3><p class="mut">Open a question for its demand-by-demand plan and word split.</p>`+count(S,dirsOf).map(([k,c])=>{const d=D.directives[k],qs=S.filter(q=>dirsOf(q).includes(k)),ty=count(qs.flatMap(q=>q.a.filter(a=>a.d===k)),a=>a.t);
  return `<div class="card sp"><h3>${h(L(k))} <span class="mut">· ${c} question${c>1?"s":""}</span></h3>
  <div class="kv"><b>Used here for</b><span>${ty.map(([t,n])=>`${h(T(t))} (${n})`).join(", ")}</span><b>Approach</b><span>${h(d.approach)}${PP.dirs[k]?" "+h(PP.dirs[k]):""}</span><b>Body</b><span>${ty.slice(0,2).map(([t])=>h(D.typeHow[t])).join(" ")}</span></div>${qList(qs)}</div>`}).join("")+"</div>";
 return out}

/* ---- framework ---- */
function framework(){const Q=PP.q;
 if(isE())return `<div class="card"><h3>Routine for any essay topic (no directive is given)</h3><ol><li>Name the form of the sentence; that decides what you must do.</li><li>Write your thesis in one line before anything else.</li><li>Choose 4–6 domains; give each an example and link it to the next.</li><li>Include the strongest counter-view, then resolve it.</li><li>Return to the opening image in the last paragraph.</li></ol></div>`+
  count(Q,q=>q.form).map(([k,n])=>{const f=D.essayForms[k];return `<div class="card sp"><h3>${h(f.name)} <span class="mut">· ${n} topics</span></h3><div class="kv"><b>It asks you to</b><span>${h(f.demand)}</span><b>Approach</b><span>${h(f.approach)}</span><b>What to write</b><ol>${f.write.map(x=>`<li>${h(x)}</li>`).join("")}</ol><b>Trap</b><span>${h(f.trap)}</span></div>${qList(Q.filter(q=>q.form===k))}</div>`}).join("");
 const ms=uniq(Q.map(q=>q.m<=10?"10":q.m<=12.5?"12.5":q.m<=15?"15":"20")).sort((a,b)=>a-b);
 let out=`<div class="card"><h3>Five steps for every question</h3><ol>${D.routine.map(([a,b])=>`<li><b>${h(a)}.</b> ${h(b)}</li>`).join("")}</ol>
 <div class="wrap"><table><tr><th>Marks</th><th>Words</th><th>Time</th><th>Intro</th><th>Body</th><th>Close</th><th>Points</th></tr>${ms.map(m=>{const b=D.budget[m];return `<tr><td>${m}</td><td>${b.words}</td><td>${b.time}</td><td>${b.intro}</td><td>${b.body}</td><td>${b.end}</td><td>${b.points}</td></tr>`}).join("")}</table></div></div>
 <p class="mut sp">Every directive found in ${h(P)}, most frequent first. Open one.</p>`;
 out+=count(Q,dirsOf).map(([k,n],i)=>{const d=D.directives[k],qs=Q.filter(q=>dirsOf(q).includes(k)),ex=qs.slice().sort((a,b)=>b.y-a.y).slice(0,3),ty=count(qs.flatMap(q=>q.a.filter(a=>a.d===k)),a=>a.t),th=count(qs,q=>q.th).slice(0,4);
  return `<details ${i?"":"open"}><summary><b>${h(L(k))}</b> <span class="mut">· ${n} questions (${pct(n,Q.length)}%)</span></summary>
  <div class="kv"><b>What it asks</b><span>${h(d.asks)}</span><b>How to approach</b><span>${h(d.approach)}</span>${PP.dirs[k]?`<b>In ${h(P)}</b><span>${h(PP.dirs[k])}</span>`:""}<b>What to write</b><ol>${d.write.map(x=>`<li>${h(x)}</li>`).join("")}</ol><b>How to write</b><span>${h(d.style)}</span><b>Trap</b><span>${h(d.trap)}</span>
  <b>Used for</b><span>${ty.slice(0,4).map(([t,c])=>`${h(T(t))} (${c})`).join(", ")}</span><b>Most in</b><span>${th.map(([t,c])=>`<a href="#" data-goth="${h(t)}">${h(t)}</a> (${c})`).join(", ")}</span></div><h4>Recent questions</h4>${qList(ex)}</details>`}).join("");
 out+=`<div class="card sp"><h3>By what the question wants: what goes in the body</h3><table>${count(Q,q=>q.a.map(a=>a.t)).map(([t,n])=>`<tr><td><b>${h(T(t))}</b> <span class="mut">${n}</span></td><td>${h(D.typeHow[t])}</td></tr>`).join("")}</table></div>`;
 return out}

function listFor(spec){const [k,v]=spec.split(":");const Q=PP.q;
 if(k==="d")return [L(v),Q.filter(q=>dirsOf(q).includes(v))];
 if(k==="f")return [D.essayForms[v].name,Q.filter(q=>q.form===v)];
 const [t,d]=v.split("|");return [`${T(t)} × ${L(d)}`,Q.filter(q=>q.a.some(a=>a.t===t&&a.d===d))]}

document.addEventListener("click",e=>{const box=el();if(!box||!box.contains(e.target)||!PP)return;const t=e.target;
 const v=t.closest("[data-view]");if(v){view=v.dataset.view;return render()}
 const ls=t.closest("[data-list]");if(ls){const [title,qs]=listFor(ls.dataset.list),to=document.getElementById(ls.dataset.list[0]==="m"?"dirm":"dirl");
  to.innerHTML=`<h4>${h(title)} · ${qs.length} questions</h4>${qList(qs)}`;return to.scrollIntoView({behavior:"smooth",block:"nearest"})}
 const go=t.closest("[data-theme],[data-goth]");if(go){e.preventDefault();theme=go.dataset.theme||go.dataset.goth;sub=go.dataset.sub||"";view="th";render();return window.scrollTo(0,0)}
 const pk=t.closest("[data-pick]");if(pk){sub=pk.dataset.pick;theme="";return render()}
 const th=t.closest("[data-th]");if(th){theme=th.dataset.th;return render()}
});
/* build a question's plan only when it is opened */
document.addEventListener("toggle",e=>{const d=e.target;if(!d.dataset||!d.dataset.q||!d.open||!PP)return;const box=d.querySelector(".dec");if(box&&!box.innerHTML){const q=PP.q.find(x=>x.id===d.dataset.q);box.innerHTML=decode(q)}},true);
})();
