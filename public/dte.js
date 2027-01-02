/* Down To Earth tab (sidebar "Down To Earth"): month tabs, data/dte.json built by tools/dte/build.py */
(function(){
let D=null,sv="notes",pap="",q="",pri=false,open=false;
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const MN=["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const PN={PRE:"Prelims",GS1:"GS1",GS2:"GS2",GS3:"GS3",GS4:"GS4",ESS:"Essay",P1:"PSIR-1",P2:"PSIR-2"};
const VIEWS=[["notes","Topic notes"],["pre","Prelims facts"],["qs","Practice questions"],["sp","Species"],["all","All articles"]];
const ul=a=>a&&a.length?`<ul>${a.map(x=>`<li>${h(x)}</li>`).join("")}</ul>`:"";
const dt=d=>d.length<8?MN[+d.slice(5,7)]+", day not confirmed":+d.slice(8)+" "+MN[+d.slice(5,7)];
const lnk=s=>`<a href="${h(s.u)}" target="_blank" rel="noopener">${h(s.t)}</a>`;
const pill=t=>`<span class="pill">${h(t)}</span>`;
async function load(){if(D)return D;try{const r=await fetch("data/dte.json?v="+Date.now());if(!r.ok)throw 0;D=await r.json()}catch(e){D={months:[]}}return D}
/* archive shared by topic notes (id "t:month:topic") and the Species Atlas (id "sp:name") */
let ARC=null,flt="act";
window.dteArc={load:async()=>{if(!ARC)ARC=await Arc.load("dte")},has:id=>!!ARC&&ARC.has(id),toggle:id=>{const on=!ARC.has(id);on?ARC.add(id):ARC.delete(id);Arc.save("dte",ARC,id,on);return on}};
const aid=t=>"t:"+cur().month+":"+t.id;
const abtn=t=>{const a=dteArc.has(aid(t));return `<button type="button" onclick="dteArchive('${t.id}',event)" title="${a?"Move back to the list":"Hide from the list"}" style="margin-left:8px;padding:2px 9px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--text);cursor:pointer;font-size:.78rem">${a?"Unarchive":"Archive"}</button>`};
window.dteMonths=()=>D?[["dte_species","🐾 Species Atlas"],["dte_revision","📌 Revision sheet"]].concat(D.months.map(m=>["dte_"+m.month,MN[+m.month.slice(5)]+" "+m.month.slice(0,4)])):[];
window.dteInit=async()=>{await load();return dteMonths()};
function cur(){const k=(typeof TAB==="string"&&TAB.startsWith("dte_"))?TAB.slice(4):"";return D.months.find(m=>m.month===k)||D.months[D.months.length-1]}
const star=t=>t.pri==="A"?'<span class="pill" style="background:var(--accb);color:var(--acc)">Study first</span>':"";
const hot=t=>t.pyq.some(p=>p.y===2026);
function card(t){const row=(l,b)=>b?`<b class="mut">${l}</b><div>${b}</div>`:"";
 return `<details id="dte-${t.id}"${open?" open":""}><summary><b>${h(t.t)}</b> ${star(t)}${pap&&pap!=="PRE"&&mainP(t)!==pap?pill("Main paper: "+PN[mainP(t)]):""}${hot(t)?pill("Theme in Mains 2026"):""}${t.pap.map(p=>pill(PN[p]||p)).join("")}${abtn(t)}</summary><p>${h(t.gist)}</p><div class="dteg">${
 row("Key facts",ul(t.facts))+row("Mains points",ul(t.mains))+row("Prelims traps",ul(t.trap))+row("Practice question",h(t.q))+row("Related PYQs",t.pyq.length?`<ul>${t.pyq.map(p=>`<li>${pill((PN[p.p]||p.p)+" "+p.y)} ${h(p.t)}</li>`).join("")}</ul>`:"")+row(cur().part?"Background, not from the sources":"Background, not from DTE",ul(t.bg))+row("Read the articles",`<ul>${t.src.map(s=>`<li>${lnk(s)} <span class="mut">${dt(s.d)}</span></li>`).join("")}</ul>`)}</div></details>`}
const hits=m=>{const a=m.topics.filter(t=>hot(t)&&!dteArc.has(aid(t)));return a.length&&flt==="act"&&!q&&!pap&&!pri?`<div class="card" style="margin-bottom:12px"><b>${a.length} topics from this month link to a Mains 2026 question</b><p class="mut" style="margin:4px 0">Matched by hand; some links are direct and some are only thematic. Open a topic to compare it with the question.</p>${a.map(t=>`<a href="#" class="pill" style="display:inline-block;margin:3px 4px 3px 0" onclick="dteGo('${t.id}');return false">${h(t.t)}</a>`).join("")}</div>`:""};
const ORD=["GS1","GS2","GS3","GS4","ESS","P1","P2"];
const mainP=t=>sv==="qs"?t.qp:t.pap[0];
/* group by syllabus unit of the chosen paper; "All papers" lists each topic once, under its main paper; Prelims uses Prelims subjects */
function group(L,fn){const pre=pap==="PRE"||sv==="pre";
 if(pre)return D.order.PRE.map(s=>{const a=L.filter(t=>t.pre===s);return a.length?`<h3 class="dteh">${h(s)} <span class="mut">${a.length}</span></h3>${fn(a)}`:""}).join("");
 const units=(a,p)=>{const by=D.order[p].map(u=>[u,a.filter(t=>t.unit[p][1]===u)]).filter(x=>x[1].length),bl=[...new Set(by.map(x=>x[1][0].unit[p][0]))];
  return bl.map(b=>`<h3 class="dteh">${h(b)}</h3>`+by.filter(x=>x[1][0].unit[p][0]===b).map(([u,x])=>`<div class="dteu">${h(u)} <span class="mut">${x.length}</span></div>${fn(x.sort((m,n)=>(mainP(n)===p)-(mainP(m)===p)))}`).join("")).join("")};
 if(pap)return units(L,pap);
 return ORD.map(p=>{const a=L.filter(t=>mainP(t)===p);return a.length?`<h2 class="dtep">${PN[p]} <span class="mut">${a.length}</span></h2>${units(a,p)}`:""}).join("")}
function articles(L){return [...new Set(L.map(a=>a.s))].sort().map(s=>{const a=L.filter(x=>x.s===s);return `<details${q?" open":""}><summary><b>${h(s[0].toUpperCase()+s.slice(1))}</b> <span class="mut">${a.length}</span></summary><ul>${a.map(x=>`<li><span class="mut">${dt(x.d)}</span> ${lnk(x)}${x.k?` <a href="#" class="pill" onclick="dteGo('${x.k}');return false">in notes</a>`:""}${x.w<60?' <span class="mut">(cartoon, photo or video)</span>':""}</li>`).join("")}</ul></details>`}).join("")}
function dteCss(){if(!document.getElementById("dtecss")){const st=document.createElement("style");st.id="dtecss";st.textContent="@media(max-width:860px){main:has(#dte){min-width:0}body:has(#dte) #tabs{overflow-x:auto;max-width:100%}body:has(#dte) #tabs button{flex:none}#dte .seg{flex-wrap:wrap;max-width:100%}}#dte details{border:1px solid var(--line);border-radius:10px;background:var(--card);margin:6px 0;padding:0 12px}#dte summary{cursor:pointer;padding:9px 0}#dte details[open]{padding-bottom:10px}#dte ul{margin:2px 0;padding-left:20px}#dte li{margin:3px 0}#dte .dteh{margin:18px 0 4px}#dte .dtep{margin:26px 0 0;padding-bottom:4px;border-bottom:2px solid var(--line);font-size:20px}#dte .dteu{font-weight:600;margin:10px 0 4px;color:var(--acc)}#dte .dteg{display:grid;grid-template-columns:130px minmax(0,1fr);gap:10px 12px}#dte .pill{margin-right:4px}@media(max-width:860px){#dte .seg{display:flex;flex-wrap:wrap}}@media(max-width:640px){#dte .dteg{grid-template-columns:minmax(0,1fr);gap:4px}}";document.head.appendChild(st)}}
window.dteView=async function(){
 if(TAB==="dte_species")return speciesView();
 if(TAB==="dte_revision")return revView();
 await load();await dteArc.load();const root=document.getElementById("dte");
 dteCss();
 if(!D.months.length){root.innerHTML='<div class="card empty"><h3>No Down To Earth notes yet</h3><p class="mut">Run: python -X utf8 tools/dte/build.py</p></div>';return}
 const m=cur(),qq=q.trim().toLowerCase(),all=sv==="all";
 const inP=(t,p)=>sv==="qs"?t.qp===p:t.pap.includes(p)&&(sv!=="pre"||!!t.pre);if(!all&&pap&&!m.topics.some(t=>inP(t,pap)))pap="";
 const isA=t=>dteArc.has(aid(t)),nArc=m.topics.filter(isA).length;
 const L=m.topics.filter(t=>(flt==="arc")===isA(t)&&(!pap||inP(t,pap))&&(sv!=="pre"||t.pre)&&(!pri||t.pri==="A")&&(!qq||JSON.stringify(t).toLowerCase().includes(qq)));
 const AL=m.articles.filter(a=>!qq||(a.t+" "+a.s).toLowerCase().includes(qq));
 const btn=(on,fn,l)=>`<button class="${on?"on":""}" onclick="${fn}">${l}</button>`;
 const bar=`<div class="dv" style="margin-bottom:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span class="seg">${VIEWS.map(([k,l])=>btn(sv===k,`dteSet('${k}')`,l)).join("")}</span>${all?"":`<span class="seg">${btn(flt==="act","dteFlt('act')",`Active (${m.topics.length-nArc})`)}${btn(flt==="arc","dteFlt('arc')",`Archived (${nArc})`)}</span><span class="seg">${[["","All papers"],...Object.entries(PN).filter(([k])=>m.topics.some(t=>inP(t,k)))].map(([k,l])=>btn(pap===k,`dtePap('${k}')`,l)).join("")}</span><span class="seg">${btn(pri,"dtePri()","Study first only")}${sv==="notes"?btn(open,"dteOpen()",open?"Close all":"Open all"):""}</span>`}<input id="dteq" type="text" placeholder="Search this month…" value="${h(q)}" oninput="dteQ(this.value)" style="width:220px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card)"><span class="mut">${all?AL.length+" articles":L.length+" topics"}</span></div>`;
 let b="";
 if(all)b=`<p class="mut">${m.part?"Only the reports used for this month's notes. This is not a full list of articles from this month.":`Every article published on the Down To Earth website this month, by section. "In notes" marks those used in a topic.`}</p>`+articles(AL);
 else if(!L.length)b=`<div class="card mut">${flt==="arc"&&!nArc?"Nothing archived in this month. Use the Archive button on a topic to hide it from the list.":flt==="act"&&nArc===m.topics.length?"Every topic in this month is archived. Open the Archived filter to restore them.":"No topics match these filters."}</div>`;
 else if(sv==="notes")b=`<p class="mut">${m.part?h(m.part):`Notes written from ${m.articles.filter(a=>a.k).length} of ${m.articles.length} articles. Many are opinion pieces, so quote the original report for data.`}</p>${hits(m)}`+group(L,a=>a.map(card).join(""));
 else if(sv==="pre")b=group(L,a=>a.map(t=>`<div class="card" style="margin-bottom:8px"><h4 style="margin:0 0 4px"><a href="#" onclick="dteGo('${t.id}');return false">${h(t.t)}</a>${abtn(t)}</h4>${ul(t.facts)}${t.trap.length?`<b class="mut">Traps</b>${ul(t.trap)}`:""}</div>`).join(""))||'<div class="card mut">No Prelims topics match these filters.</div>';
 else b=`<p class="mut">Practice questions written for these notes. They are not past UPSC questions.</p>`+group(L,a=>`<div class="card"><ol style="margin:0;padding-left:20px">${a.map(t=>`<li style="margin:6px 0">${h(t.q)} <a href="#" class="pill" onclick="dteGo('${t.id}');return false">notes</a>${abtn(t)}</li>`).join("")}</ol></div>`);
 root.innerHTML=bar+b};
/* Revision sheet: themes joined across months, data/dte_revision.json built by tools/dte/revision.py */
let RV=null,rq="",rpri=false,rhide=false,ropen=false;
const rt=s=>rhide?h(s).replace(/(Rs )?\d[\d,.]*\d%?|\d%?/g,x=>`<span class="rn" role="button" tabindex="0" title="Tap to show" onclick="this.classList.add('on')" onkeydown="if(event.key==='Enter')this.classList.add('on')">${x}</span>`):h(s);
async function revView(){
 await load();if(!RV)try{const r=await fetch("data/dte_revision.json?v="+Date.now());if(!r.ok)throw 0;RV=await r.json()}catch(e){RV=null}
 if(TAB!=="dte_revision")return;dteCss();const root=document.getElementById("dte");
 if(!document.getElementById("revcss")){const st=document.createElement("style");st.id="revcss";st.textContent="#dte .rvt{display:grid;grid-template-columns:52px minmax(0,1fr);gap:0 10px;margin:4px 0}#dte .rvt>b{color:var(--acc);padding:5px 0;text-align:right}#dte .rvt>div{border-left:2px solid var(--line);padding:5px 0 5px 12px}#dte .rvn{background:var(--accb);border-radius:8px;padding:8px 12px;margin:8px 0}#dte .rvh{font-weight:600;margin:10px 0 2px}#dte .rn{background:var(--line);color:transparent;border-radius:4px;cursor:pointer}#dte .rn.on{background:none;color:inherit}#dte details.rv{padding:0 14px}#dte .rvm{cursor:pointer;color:var(--acc);text-decoration:underline;white-space:nowrap}";document.head.appendChild(st)}
 if(!RV){root.innerHTML='<div class="card empty"><h3>No revision sheet yet</h3><p class="mut">Run: python -X utf8 tools/dte/revision.py</p></div>';return}
 const qq=rq.trim().toLowerCase(),L=RV.themes.filter(r=>(!rpri||r.pri==="A")&&(!qq||JSON.stringify(r).toLowerCase().includes(qq)));
 const btn=(on,fn,l)=>`<button class="${on?"on":""}" aria-pressed="${!!on}" onclick="${fn}">${l}</button>`;
 const one=r=>`<details class="rv" id="rv-${r.id}"${ropen||qq?" open":""}><summary><b>${h(r.t)}</b> ${star(r)}${r.pap.map(p=>pill(PN[p]||p)).join("")}</summary>
<div class="rvt">${r.steps.map(s=>`<b>${MN[+s.m.slice(5)]}</b><div>${rt(s.x)} <a href="#" class="rvm" onclick="dteJump('${s.m}','${s.id}');return false">open note</a></div>`).join("")}</div>
<div class="rvn"><b>Where it stands:</b> ${rt(r.now)}${r.watch?`<br><b>Watch:</b> ${h(r.watch)}`:""}</div>
<div class="rvh">Do not mix up</div><ul>${r.mix.map(x=>`<li>${rt(x)}</li>`).join("")}</ul>
<div class="rvh">Line for your answer</div><p style="margin:2px 0">${h(r.say)}</p>
${r.pyq.length?`<div class="rvh">Related PYQs</div><ul>${r.pyq.map(p=>`<li>${pill((PN[p.p]||p.p)+" "+p.y)} ${h(p.t)}</li>`).join("")}</ul>${r.npyq>r.pyq.length?`<p class="mut" style="margin:2px 0">${r.npyq-r.pyq.length} more in the month notes.</p>`:""}`:""}</details>`;
 root.innerHTML=`<div class="dv" style="margin-bottom:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span class="seg">${btn(rpri,"dteRev('pri')","Study first only")}${btn(ropen,"dteRev('open')",ropen?"Close all":"Open all")}${btn(rhide,"dteRev('hide')",rhide?"Show numbers":"Hide numbers")}</span><input id="revq" type="text" aria-label="Search themes" placeholder="Search themes…" value="${h(rq)}" oninput="dteRevQ(this.value)" style="width:220px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card)"><span class="mut">${L.length} themes</span></div>
<p class="mut">Topics that came back in more than one month, May to December 2026, joined into one story. Use "Hide numbers" to test yourself: tap a covered number to see it. The answer lines and "where it stands" are my summary of the notes.</p>`+([...new Set(L.map(r=>r.g))].map(g=>{const a=L.filter(r=>r.g===g);return `<h3 class="dteh">${h(g)} <span class="mut">${a.length}</span></h3>${a.map(one).join("")}`}).join("")||'<div class="card mut">No themes match this search.</div>')}
window.dteRev=k=>{const op=[...document.querySelectorAll("#dte details.rv[open]")].map(d=>d.id);if(k==="pri")rpri=!rpri;if(k==="open")ropen=!ropen;if(k==="hide")rhide=!rhide;revView().then(()=>{if(k!=="open")op.forEach(i=>{const d=document.getElementById(i);if(d)d.open=true})})};
window.dteRevQ=v=>{rq=v;revView().then(()=>{const e=document.getElementById("revq");if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}})};
window.dteJump=async(m,id)=>{await show("dte_"+m);dteGo(id)};
window.dteQ=v=>{q=v;dteView().then(()=>{const e=document.getElementById("dteq");if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}})};
window.dteSet=k=>{if(k==="sp")return speciesOpen(cur().month);sv=k;dteView()};window.dtePap=k=>{pap=k;dteView()};window.dtePri=()=>{pri=!pri;dteView()};window.dteOpen=()=>{open=!open;dteView()};
window.dteFlt=k=>{flt=k;dteView()};
window.dteArchive=(id,e)=>{if(e){e.preventDefault();e.stopPropagation()}dteArc.toggle("t:"+cur().month+":"+id);const root=document.getElementById("dte"),op=[...root.querySelectorAll("details[id]")].map(d=>[d.id,d.open]);dteView().then(()=>op.forEach(([i,o])=>{const d=document.getElementById(i);if(d)d.open=o}))};
window.dteGo=id=>{flt=dteArc.has("t:"+cur().month+":"+id)?"arc":"act";sv="notes";q="";pap="";pri=false;dteView().then(()=>{const e=document.getElementById("dte-"+id);if(e){e.open=true;e.scrollIntoView({behavior:"smooth"})}})};
})();
