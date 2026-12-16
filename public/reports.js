/* Subject-wise Reports tab (sidebar "Reports"): data/reports.json built by tools/reports/build.py */
(function(){
let D=null,view="subj",scope="",q="",open=false;
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const MN=["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const VIEWS=[["subj","By subject"],["syl","Syllabus map"],["pyq","Asked in exam"],["data","Data bank"],["cal","Release calendar"]];
const pl=t=>`<span class="pill">${h(t)}</span>`;
const pn=c=>(D.papers.find(x=>x[0]===c)||[c,c])[1];
async function load(){if(D)return D;try{D=await (await fetch("data/reports.json?v="+Date.now())).json()}catch(e){D={items:[],papers:[],subjects:[],syl:{}}}return D}
window.rpInit=async()=>{await load();return rpTabs()};
window.rpTabs=()=>D?[["rp_all","All papers"],...D.papers.map(([c,l])=>["rp_"+c,l])]:[];
function cur(){return (typeof TAB==="string"&&TAB.startsWith("rp_"))?TAB.slice(3):"all"}
function pool(){const c=cur(),qq=q.trim().toLowerCase();
 return D.items.filter(r=>(c==="all"||r.pap.includes(c))&&(!scope||r.sc===scope)&&(!qq||(r.n+" "+r.by+" "+r.what+" "+r.data.join(" ")+" "+r.subj+" "+r.kind).toLowerCase().includes(qq)))}
const ul=a=>a&&a.length?`<ul>${a.map(x=>`<li>${h(x)}</li>`).join("")}</ul>`:'<span class="mut">—</span>';
function when(r){return h(r.when)}
function card(r){
 return `<details class="rpc"${open?" open":""}><summary><b>${h(r.n)}</b> ${pl(r.sc==="N"?"National":"International")}${pl(r.kind)}${r.pyq.length?`<span class="pill" style="background:var(--accb);color:var(--acc)">PYQ ${r.pyq.length}</span>`:""}${r.v?'<span class="pill" title="Some figures need checking against the primary source">verify</span>':""} <span class="mut">· ${h(r.by)}</span></summary>
 <div class="rpg"><b class="mut">What it is</b><span>${h(r.what)}</span>
 <b class="mut">When</b><span>${when(r)}</span>
 <b class="mut">Data points</b><div>${ul(r.data)}</div>
 <b class="mut">Asked in exam</b><div>${ul(r.pyq)}</div>
 ${r.trap?`<b class="mut">Prelims trap</b><span>${h(r.trap)}</span>`:""}
 <b class="mut">Subject</b><span>${h(r.subj)}</span>
 <b class="mut">Papers</b><span>${r.pap.map(p=>pl(pn(p))).join("")}</span>
 <b class="mut">Syllabus</b><span>${r.syl.map(s=>h((D.syl[s]||{}).l||s)).join(" · ")}</span></div></details>`}
function bySubject(L){return D.subjects.map(s=>{const a=L.filter(r=>r.subj===s);return a.length?`<h3 class="rph">${h(s)} <span class="mut">${a.length}</span></h3>${a.map(card).join("")}`:""}).join("")}
function bySyl(L){const c=cur();
 return Object.keys(D.syl).filter(k=>c==="all"||D.syl[k].p===c).map(k=>{const a=L.filter(r=>r.syl.includes(k));return a.length?`<h3 class="rph">${pl(pn(D.syl[k].p))} ${h(D.syl[k].l)} <span class="mut">${a.length}</span></h3>${a.map(card).join("")}`:""}).join("")||'<p class="mut">Nothing for this paper yet.</p>'}
function byPyq(L){const a=L.filter(r=>r.pyq.length).sort((x,y)=>y.pyq.length-x.pyq.length);
 return `<p class="mut">${a.length} reports have appeared (directly or as a data point) in a UPSC Prelims or Mains question. Entries come from the PYQ banks in this app.</p><div class="card"><div class="wrap"><table><tr><th>Report</th><th>Question evidence</th><th>Subject</th></tr>${a.map(r=>`<tr><td><b>${h(r.n)}</b><br><span class="mut">${h(r.by)}</span></td><td>${ul(r.pyq)}</td><td>${h(r.subj)}</td></tr>`).join("")}</table></div></div>`}
function byData(L){return `<p class="mut">One-line data points to drop into Mains answers, Essay and the interview. Every figure carries its year: quote the year, and check any "verify" item against the source first.</p>`+D.subjects.map(s=>{const a=L.filter(r=>r.subj===s&&r.data.length);return a.length?`<div class="card" style="margin-bottom:12px"><h3>${h(s)}</h3>${a.map(r=>`<h4 style="margin:10px 0 2px">${h(r.n)} <span class="mut">· ${h(r.by)}</span></h4>${ul(r.data)}`).join("")}</div>`:""}).join("")}
function byCal(L){const mon=L.filter(r=>r.mo.length>=10),sp=L.filter(r=>!r.mo.length);
 const m=[];for(let i=1;i<=12;i++){const a=L.filter(r=>r.mo.length<10&&r.mo.includes(i));if(a.length)m.push(`<div class="card" style="margin-bottom:12px"><h3>${MN[i]}</h3><div class="wrap"><table><tr><th>Report</th><th>Issuer</th><th>Scope</th><th>When</th></tr>${a.map(r=>`<tr><td><b>${h(r.n)}</b></td><td>${h(r.by)}</td><td>${r.sc==="N"?"National":"Intl"}</td><td>${when(r)}</td></tr>`).join("")}</table></div></div>`)}
 const list=(t,a)=>a.length?`<div class="card" style="margin-bottom:12px"><h3>${t}</h3>${a.map(r=>`<div>• <b>${h(r.n)}</b> <span class="mut">· ${h(r.by)} · ${when(r)}</span></div>`).join("")}</div>`:"";
 return `<p class="mut">Use this to plan current-affairs reading: what lands in each month. Release months shift by a few weeks each year.</p>`+list("Monthly / continuous data",mon)+m.join("")+list("Irregular or historic (committees, one-off surveys)",sp)}
window.rpView=async function(){
 await load();const root=document.getElementById("rp");
 if(!document.getElementById("rpcss")){const st=document.createElement("style");st.id="rpcss";st.textContent="#rp details.rpc{border:1px solid var(--line);border-radius:10px;background:var(--card);margin:6px 0;padding:0 12px}#rp summary{cursor:pointer;padding:9px 0}#rp details[open]{padding-bottom:10px}#rp .rpg{display:grid;grid-template-columns:110px 1fr;gap:6px 12px;font-size:.9rem}#rp ul{margin:2px 0;padding-left:20px}#rp .rph{margin:20px 0 6px}#rp table td,#rp table th{text-align:left;vertical-align:top}#rp .rpq{padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card);min-width:240px}";document.head.appendChild(st)}
 if(!D.items.length){root.innerHTML='<div class="card empty"><h3>No reports data</h3><p class="mut">Run: python -X utf8 tools/reports/build.py</p></div>';return}
 const L=pool(),nN=L.filter(r=>r.sc==="N").length;
 const bar=`<div class="dv" style="margin-bottom:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span class="seg">${VIEWS.map(([k,l])=>`<button class="${view===k?"on":""}" onclick="rpSet('${k}')">${l}</button>`).join("")}</span><span class="seg">${[["","Both"],["N","National"],["I","International"]].map(([k,l])=>`<button class="${scope===k?"on":""}" onclick="rpScope('${k}')">${l}</button>`).join("")}</span><input id="rpq" class="rpq" placeholder="Search name, issuer, data point…" value="${h(q)}" onkeydown="if(event.key==='Enter')rpSearch(this.value)"><button class="seg" onclick="rpSearch(document.getElementById('rpq').value)">Search</button>${view==="subj"||view==="syl"?`<button class="seg" onclick="rpOpen()">${open?"Collapse all":"Expand all"}</button>`:""}<span class="mut">${L.length} reports · ${nN} national · ${L.length-nN} international</span></div>
 <div class="mut" style="margin-bottom:12px;font-size:.85rem">All figures were written from memory (up to mid-2026) and not checked against live sources; each carries its year. Items tagged <span class="pill">verify</span> contain numbers I am least sure of. Check any number against the primary report before you quote it in the exam or interview.</div>`;
 const body=L.length?(view==="subj"?bySubject(L):view==="syl"?bySyl(L):view==="pyq"?byPyq(L):view==="data"?byData(L):byCal(L)):'<div class="card empty"><p class="mut">No reports match.</p></div>';
 root.innerHTML=bar+body};
window.rpSet=k=>{view=k;rpView()};window.rpScope=k=>{scope=k;rpView()};window.rpSearch=v=>{q=v;rpView()};window.rpOpen=()=>{open=!open;rpView()};
})();
