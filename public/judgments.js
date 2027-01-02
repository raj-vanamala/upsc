/* Judgments & Reports tab (sidebar "Judgments"): month tabs, data/judgments.json built by tools/judgments/build.py */
(function(){
let D=null,sv="glance",q="",flt="act",sec="j";
let ARC=new Set(),ARCL=false;const SC="jr";
const abtn=i=>`<button type="button" onclick="jrArc('${i.id}',event)" title="${ARC.has(i.id)?"Move back to the list":"Hide from the list"}" style="margin-left:8px;padding:2px 9px;border:1px solid var(--line);border-radius:999px;background:var(--card);cursor:pointer;font-size:.78rem">${ARC.has(i.id)?"Unarchive":"Archive"}</button>`;
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const MN=["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const ul=a=>a&&a.length?`<ul>${a.map(x=>`<li>${h(x)}</li>`).join("")}</ul>`:"";
const link=(t,u)=>u?`<a href="${h(u)}" target="_blank" rel="noopener">${h(t||u)}</a>`:h(t);
const VIEWS=[["glance","At a glance"],["det","Details"],["pre","Prelims"],["mains","Mains & Essay"]];
const PO=["GS1","GS2","GS3","GS4","ESSAY","PSIR1","PSIR2","PRELIMS"];
const dt=i=>h(i.date.slice(8)+" "+MN[+i.date.slice(5,7)]+" "+i.date.slice(0,4));
/* Two sections inside each month: Judgments (cat "SC judgment") and Reports (everything else, split by type) */
const isJ=i=>i.cat==="SC judgment";
const RT=[["International report","International reports"],["Indian report","Indian reports"],["Other","Other indices, surveys and developments"]];
function grp(items,fn){if(sec==="r")return RT.map(([c,l])=>{const L=items.filter(i=>(RT.some(r=>r[0]===i.cat)?i.cat:"Other")===c);return L.length?`<h3 style="margin:18px 0 6px">${h(l)} <span class="mut">${L.length}</span></h3>`+fn(L.sort((a,b)=>a.date.localeCompare(b.date))):""}).join("");const g={};items.forEach(i=>{const p=(i.link&&i.link.papers&&i.link.papers[0])||"Other";((g[p]=g[p]||{})[i.subject]=g[p][i.subject]||[]).push(i)});
 return Object.keys(g).sort((a,b)=>(PO.indexOf(a)+99)%99-(PO.indexOf(b)+99)%99).map(p=>`<h3 style="margin:18px 0 6px">${h(p)}</h3>`+Object.keys(g[p]).sort().map(c=>`<h4>${h(c)}</h4>`+fn(g[p][c].slice().sort((a,b)=>a.date.localeCompare(b.date)))).join("")).join("")}
window.jrMonths=()=>D?D.months.map(m=>["jr_"+m.month,MN[+m.month.slice(5)]+" "+m.month.slice(0,4)]):[];
async function load(){if(D)return D;try{D=await (await fetch("data/judgments.json?v="+Date.now())).json()}catch(e){D={months:[]}}return D}
window.jrInit=async()=>{await load();return jrMonths()};
function cur(){const k=(typeof TAB==="string"&&TAB.startsWith("jr_"))?TAB.slice(3):"";return D.months.find(m=>m.month===k)||D.months[D.months.length-1]}
window.jrView=async function(){
 await load();const root=document.getElementById("jr");if(!ARCL){ARC=await Arc.load(SC);ARCL=true}
 if(!document.getElementById("jrcss")){const st=document.createElement("style");st.id="jrcss";st.textContent="#jr table td,#jr table th{text-align:left;vertical-align:top}#jr details{border:1px solid var(--line);border-radius:10px;background:var(--card);margin:6px 0;padding:0 12px}#jr summary{cursor:pointer;padding:9px 0}#jr details[open]{padding-bottom:10px}#jr ul{margin:4px 0;padding-left:20px}#jr h4{margin:10px 0 4px}";document.head.appendChild(st)}
 if(!D.months.length){root.innerHTML='<div class="card empty"><h3>No judgments or reports yet</h3><p class="mut">The monthly cloud task prepares each month on the 1st. Save its output as JSON under tools/judgments/raw/YYYY-MM/ (see SPEC.md), then run: python -X utf8 tools/judgments/build.py</p></div>';return}
 const mon=cur(),nJ=mon.items.filter(isJ).length,mAll={...mon,items:mon.items.filter(i=>isJ(i)===(sec==="j"))},nArc=mAll.items.filter(i=>ARC.has(i.id)).length,m0={...mAll,items:mAll.items.filter(i=>(flt==="arc")===ARC.has(i.id))},qq=q.trim().toLowerCase(),m=qq?{...m0,items:m0.items.filter(i=>JSON.stringify(i).toLowerCase().includes(qq))}:m0;
 const seg=`<div class="dv" style="margin-bottom:10px"><span class="seg">${[["j","Judgments",nJ],["r","Reports",mon.items.length-nJ]].map(([k,l,n])=>`<button class="${sec===k?"on":""}" onclick="jrSec('${k}')"><b>${l}</b> (${n})</button>`).join("")}</span></div><div class="dv" style="margin-bottom:14px"><span class="seg">${VIEWS.map(([k,l])=>`<button class="${sv===k?"on":""}" onclick="jrSet('${k}')">${l}</button>`).join("")}</span> <span class="seg"><button class="${flt==="act"?"on":""}" onclick="jrFlt('act')">Active (${mAll.items.length-nArc})</button><button class="${flt==="arc"?"on":""}" onclick="jrFlt('arc')">Archived (${nArc})</button></span> <input id="jrq" type="text" placeholder="Search ${sec==="j"?"judgments":"reports"} of this month…" value="${h(q)}" oninput="jrQ(this.value)" style="width:260px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card)"> <span class="mut">${m.items.length}${qq?" of "+m0.items.length:""} items</span></div>`;
 let b="";
 if(sv==="glance")b=`<div class="card">${grp(m.items,L=>`<div class="wrap"><table><tr><th>Date</th><th>Item</th><th>Type</th><th>Issuer</th><th>Papers</th><th></th></tr>${L.map(i=>`<tr><td style="white-space:nowrap">${dt(i)}</td><td><a href="#" onclick="jrGo('${i.id}');return false"><b>${h(i.title)}</b></a>${i.status==="context"?' <span class="pill">context</span>':""}${i.unverified?' <span class="pill">unverified</span>':""}</td><td>${h(i.cat)}</td><td>${h(i.issuer)}</td><td>${(i.link&&i.link.papers||[]).map(p=>`<span class="pill">${h(p)}</span>`).join("")}</td><td style="white-space:nowrap">${abtn(i)}</td></tr>`).join("")}</table></div>`)}</div>`;
 if(sv==="det")b=grp(m.items,L=>L.map(det).join(""));
 if(sv==="pre")b=`<div class="grid g2"><div class="card"><h3>Prelims facts</h3>${ul(m.items.flatMap(i=>(i.pre&&i.pre.facts)||[]))}</div><div class="card"><h3>Traps and distinctions</h3>${ul(m.items.flatMap(i=>(i.pre&&i.pre.traps)||[]))}</div></div><div class="card sp"><h3>Likely Prelims questions</h3>${m.items.flatMap(i=>(i.mcq||[]).map(q=>mcq(q,i))).join("")||'<p class="mut">None.</p>'}</div>`;
 if(sv==="mains")b=`<div class="card"><h3>Question angles</h3>${ul(m.items.flatMap(i=>(i.angles||[]).map(a=>a+"  ["+i.title+"]")))}</div><div class="card sp"><h3>Dimensions and way forward</h3>${m.items.filter(i=>i.mains).map(i=>`<h4>${h(i.title)}</h4>${ul(i.mains.dims)}${ul(i.mains.way)}`).join("")||'<p class="mut">None.</p>'}</div>`;
 root.innerHTML=seg+(!mAll.items.length?`<div class="card mut">No ${sec==="j"?"judgments":"reports"} recorded for this month.</div>`:!m.items.length&&(qq||flt==="arc"||nArc)?`<div class="card mut">${qq?"No items match your search.":flt==="arc"?"Nothing archived in this section. Use the Archive button on an item to hide it from the list.":"Every item in this section is archived. Open the Archived filter to restore them."}</div>`:b);if(qq){const e=document.getElementById("jrq");if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}};
window.jrSec=k=>{sec=k;q="";jrView()};
window.jrQ=v=>{q=v;jrView()};
window.jrFlt=k=>{flt=k;jrView()};
window.jrArc=(id,e)=>{if(e){e.preventDefault();e.stopPropagation()}const on=!ARC.has(id);on?ARC.add(id):ARC.delete(id);Arc.save(SC,ARC,id,on);jrView()};
window.jrSet=k=>{sv=k;jrView()};
window.jrGo=id=>{sv="det";jrView().then(()=>{const e=document.getElementById("jr-"+id);if(e){e.open=true;e.scrollIntoView({behavior:"smooth"})}})};
function mcq(q,i){return `<details><summary>${h(q.q)} <span class="mut">· ${h(i.title)}</span></summary><ol type="A">${(q.opts||[]).map(o=>`<li>${h(o)}</li>`).join("")}</ol><p><b>Answer: ${h(q.ans)}.</b> ${h(q.exp)}</p></details>`}
function det(i){const L=i.link||{};
 return `<details id="jr-${i.id}"><summary><b>${dt(i)}</b> · ${h(i.title)} <span class="pill">${h(i.cat)}</span>${i.status==="context"?'<span class="pill">context</span>':""}${i.unverified?'<span class="pill">unverified</span>':""}${abtn(i)}</summary>
 <div style="display:grid;grid-template-columns:130px 1fr;gap:6px 12px;font-size:.9rem">
 <b class="mut">Issuer</b><span>${h(i.issuer)}${i.bench?" · "+h(i.bench):""}</span><b class="mut">Summary</b><span>${h(i.summary)}</span><b class="mut">Key figures</b><div>${ul(i.figures)}</div><b class="mut">Why it matters</b><span>${h(i.why)}</span>
 <b class="mut">Syllabus link</b><span>${(L.papers||[]).map(p=>`<span class="pill">${h(p)}</span>`).join("")} ${h((L.micro||[]).join("; "))}</span>
 <b class="mut">Sources</b><div>${(i.src||[]).map(s=>link(s.t,s.u)).join(" · ")}</div></div></details>`}
})();
