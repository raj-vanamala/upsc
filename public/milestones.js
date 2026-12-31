/* Global Milestones tab (sidebar "Milestones"): month tabs, data/milestones.json built by tools/milestones/build.py */
(function(){
let D=null,sv="glance",q="",flt="act",SUB=new Set();
let ARC=new Set(),ARCL=false;const SC="ms";
const abtn=i=>`<button type="button" onclick="msArc('${i.id}',event)" title="${ARC.has(i.id)?"Move back to the list":"Hide from the list"}" style="margin-left:8px;padding:2px 9px;border:1px solid var(--line);border-radius:999px;background:var(--card);cursor:pointer;font-size:.78rem">${ARC.has(i.id)?"Unarchive":"Archive"}</button>`;
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const MN=["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const ul=a=>a&&a.length?`<ul>${a.map(x=>`<li>${h(x)}</li>`).join("")}</ul>`:"";
const link=(t,u)=>u?`<a href="${h(u)}" target="_blank" rel="noopener">${h(t||u)}</a>`:h(t);
const VIEWS=[["glance","At a glance"],["dos","Dossiers"],["pyq","PYQ map"],["mains","Mains & Essay"]];
const PO=["GS1","GS2","GS3","GS4","ESSAY","PSIR1","PSIR2","PRELIMS"];
function grp(items,fn){const g={};items.forEach(i=>{const p=(i.link&&i.link.papers&&i.link.papers[0])||"Other";((g[p]=g[p]||{})[i.cat]=g[p][i.cat]||[]).push(i)});
 return Object.keys(g).sort((a,b)=>(PO.indexOf(a)+99)%99-(PO.indexOf(b)+99)%99).map(p=>`<h3 style="margin:18px 0 6px">${h(p)}</h3>`+Object.keys(g[p]).sort().map(c=>`<h4>${h(c)}</h4>`+fn(g[p][c].slice().sort((a,c2)=>a.date.slice(5).localeCompare(c2.date.slice(5))))).join("")).join("")}
window.msMonths=()=>D?D.months.map(m=>[ "ms_"+m.month, MN[+m.month.slice(5)]+" "+m.month.slice(0,4)]):[];
async function load(){if(D)return D;try{D=await (await fetch("data/milestones.json?v="+Date.now())).json()}catch(e){D={months:[]}}return D}
window.msInit=async()=>{await load();return msMonths()};
function cur(){const k=(typeof TAB==="string"&&TAB.startsWith("ms_"))?TAB.slice(3):"";return D.months.find(m=>m.month===k)||D.months[0]}

window.msView=async function(){
 await load();const root=document.getElementById("ms");if(!ARCL){ARC=await Arc.load(SC);ARCL=true}
 if(!document.getElementById("mscss")){const st=document.createElement("style");st.id="mscss";st.textContent="#ms table td,#ms table th{text-align:left;vertical-align:top}#ms details{border:1px solid var(--line);border-radius:10px;background:var(--card);margin:6px 0;padding:0 12px}#ms summary{cursor:pointer;padding:9px 0}#ms details[open]{padding-bottom:10px}#ms ul,#ms ol{margin:4px 0;padding-left:20px}#ms h4{margin:10px 0 4px}";document.head.appendChild(st)}
 if(!D.months.length){root.innerHTML='<div class="card empty"><h3>No milestone data yet</h3><p class="mut">Run: python -X utf8 tools/milestones/build.py</p></div>';return}
 const mAll=cur();{const pc=new Set(mAll.items.map(i=>i.cat));[...SUB].forEach(c=>{if(!pc.has(c))SUB.delete(c)})}
 const nArc=mAll.items.filter(i=>ARC.has(i.id)).length,m0={...mAll,items:mAll.items.filter(i=>(flt==="arc")===ARC.has(i.id))},qq=q.trim().toLowerCase(),m1=SUB.size?{...m0,items:m0.items.filter(i=>SUB.has(i.cat))}:m0,m=qq?{...m1,items:m1.items.filter(i=>JSON.stringify(i).toLowerCase().includes(qq))}:m1,cnt={},by=Object.fromEntries(m.items.map(i=>[i.id,i]));
 const seg=`<div class="dv" style="margin-bottom:14px"><span class="seg">${VIEWS.map(([k,l])=>`<button class="${sv===k?"on":""}" onclick="msSet('${k}')">${l}</button>`).join("")}</span> <span class="seg"><button class="${flt==="act"?"on":""}" onclick="msFlt('act')">Active (${mAll.items.length-nArc})</button><button class="${flt==="arc"?"on":""}" onclick="msFlt('arc')">Archived (${nArc})</button></span> <input id="msq" type="text" placeholder="Search this month…" value="${h(q)}" oninput="msQ(this.value)" style="width:260px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card)"> <span class="mut">${m.items.length}${qq||SUB.size?" of "+m0.items.length:""} items</span></div>`;
 m0.items.forEach(i=>cnt[i.cat]=(cnt[i.cat]||0)+1);
 const subs=Object.keys(cnt).sort((a,c)=>cnt[c]-cnt[a]||a.localeCompare(c));
 const sbar=`<div style="margin:-4px 0 14px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="mut" style="font-size:.85rem">Subject:</span><button type="button" class="chip ${SUB.size?"":"on"}" onclick="msSub('')">All (${m0.items.length})</button>${subs.map(c=>`<button type="button" class="chip ${SUB.has(c)?"on":""}" onclick="msSub('${h(c).replace(/'/g,"\'")}')">${h(c)} (${cnt[c]})</button>`).join("")}${SUB.size?`<button type="button" class="chip" onclick="msSub('')">Clear</button>`:""}</div>`;
 let b="";
 if(sv==="glance")b=`<div class="card">${grp(m.items,L=>`<div class="wrap"><table><tr><th>Date</th><th>Event</th><th>Age</th><th>Milestone</th><th>Papers</th><th></th></tr>${L.map(i=>`<tr><td style="white-space:nowrap">${h(i.date.slice(8)+" "+MN[+i.date.slice(5,7)]+" "+i.year)}</td><td><a href="#" onclick="msGo('${i.id}');return false"><b>${h(i.title)}</b></a>${i.unverified?' <span class="pill">unverified</span>':""}</td><td>${h(i.age)}</td><td>${h(i.label)}</td><td>${(i.link&&i.link.papers||[]).map(p=>`<span class="pill">${h(p)}</span>`).join("")}</td><td style="white-space:nowrap">${abtn(i)}</td></tr>`).join("")}</table></div>`)}</div>`;
 if(sv==="dos")b=grp(m.items,L=>L.map(dossier).join(""));
 if(sv==="pyq"){const rows=m.items.flatMap(i=>(i.pyq||[]).map(q=>({...q,t:i.title})));b=rows.length?`<div class="card"><div class="wrap"><table><tr><th>Event</th><th>Year</th><th>Paper</th><th>Question / theme</th><th>Link</th><th>What UPSC tested</th></tr>${rows.sort((a,c)=>c.y-a.y).map(q=>`<tr><td>${h(q.t)}</td><td>${h(q.y)}</td><td>${h(q.paper)}</td><td>${h(q.theme)}</td><td><span class="pill ${q.kind==="direct"?"A":""}">${h(q.kind)}</span></td><td>${h(q.note)}</td></tr>`).join("")}</table></div></div>`:'<div class="card mut">No genuine PYQ connection found for this month.</div>'}
 if(sv==="mains")b=`<div class="card"><h3>Mains and PSIR themes</h3>${(m.themes||[]).map(t=>`<h4>${h(t.theme)}</h4>${ul(t.qs)}`).join("")||'<p class="mut">None.</p>'}</div><div class="card sp"><h3>Question angles from the events</h3>${ul(m.items.flatMap(i=>(i.angles||[]).map(a=>a+"  ["+i.title+"]")))}</div><div class="card sp"><h3>Essay themes</h3>${ul(m.essay)}</div>`;
 root.innerHTML=seg+sbar+(!m.items.length&&(qq||SUB.size||flt==="arc"||nArc)?`<div class="card mut">${qq||SUB.size?"No items match your search or subject filter.":flt==="arc"?"Nothing archived in this month. Use the Archive button on an item to hide it from the list.":"Every item in this month is archived. Open the Archived filter to restore them."}</div>`:b);if(qq){const e=document.getElementById("msq");if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}};
window.msQ=v=>{q=v;msView()};
window.msFlt=k=>{flt=k;msView()};
window.msSub=c=>{if(!c)SUB.clear();else if(SUB.has(c))SUB.delete(c);else SUB.add(c);msView()};
window.msArc=(id,e)=>{if(e){e.preventDefault();e.stopPropagation()}const on=!ARC.has(id);on?ARC.add(id):ARC.delete(id);Arc.save(SC,ARC,id,on);msView()};
window.msSet=k=>{sv=k;msView()};
window.msGo=id=>{sv="dos";msView().then(()=>{const e=document.getElementById("ms-"+id);if(e){e.open=true;e.scrollIntoView({behavior:"smooth"})}})};
function mcq(q,i){return `<details><summary>${h(q.q)} <span class="mut">· ${h(i.title)}</span></summary><ol type="A">${(q.opts||[]).map(o=>`<li>${h(o)}</li>`).join("")}</ol><p><b>Answer: ${h(q.ans)}.</b> ${h(q.exp)}</p></details>`}
function dossier(i){const L=i.link||{};
 return `<details id="ms-${i.id}"><summary><b>${h(i.date.slice(8)+" "+MN[+i.date.slice(5,7)]+" "+i.year)}</b> · ${h(i.title)} <span class="pill">${h(i.age)} yrs · ${h(i.label)}</span><span class="pill">${h(i.cat)}</span>${i.unverified?'<span class="pill">unverified</span>':""}${abtn(i)}</summary>
 <div class="kv" style="display:grid;grid-template-columns:130px 1fr;gap:6px 12px;font-size:.9rem">
 <b class="mut">Background</b><span>${h(i.bg)}</span><b class="mut">Facts</b><div>${ul(i.facts)}</div><b class="mut">Why it matters now</b><span>${h(i.present)}</span>
 <b class="mut">Syllabus link</b><span>${(L.papers||[]).map(p=>`<span class="pill">${h(p)}</span>`).join("")} ${h((L.micro||[]).join("; "))} ${L.psir&&L.psir.length?"· PSIR: "+h(L.psir.join("; ")):""}</span>
 <b class="mut">PYQs</b><div>${(i.pyq||[]).length?`<ul>${i.pyq.map(q=>`<li><b>${h(q.y)} ${h(q.paper)}</b> <span class="pill ${q.kind==="direct"?"A":""}">${h(q.kind)}</span> ${h(q.theme)} <span class="mut">${h(q.note)}</span></li>`).join("")}</ul>`:'<span class="mut">No genuine PYQ link.</span>'}</div>
 <b class="mut">Prelims</b><div>${ul(i.pre&&i.pre.facts)}${ul((i.pre&&i.pre.traps||[]).map(x=>"Trap: "+x))}</div>
 <b class="mut">Mains</b><div>${ul(i.mains&&i.mains.dims)}${(i.mains&&i.mains.way||[]).length?"<b>Way forward</b>"+ul(i.mains.way):""}</div>
 <b class="mut">Data</b><div>${(i.data||[]).length?`<ul>${i.data.map(d=>`<li><b>${link(d.title,d.src)}</b> (${h(d.type)}) ${h(d.body)}</li>`).join("")}</ul>`:'<span class="mut">None attached.</span>'}</div>
 <b class="mut">Examples & data points</b><div>${ul(i.examples)}</div>
 <b class="mut">Questions</b><div>${(i.mcq||[]).map(q=>mcq(q,i)).join("")}${ul(i.angles)}</div>
 <b class="mut">Sources</b><span>${(i.src||[]).map(s=>link(s.t,s.u)).join(" · ")}</span></div></details>`}
})();
