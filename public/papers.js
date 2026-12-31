/* Papers tab: official UPSC question papers, year-wise. Files: public/papers/<KEY>/<year>.pdf; index: data/papers_index.json */
(function(){
let D=null,FOCUS=false,MODE=(()=>{try{return localStorage.getItem("ppmode")||"int"}catch(e){return"int"}})(),EXAM=false,TM=null,QC={};const SEL={};
try{SEL.__=JSON.parse(localStorage.getItem("ppsel")||"{}")}catch(e){SEL.__={}}
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const NAMES={GS1:"General Studies I",GS2:"General Studies II",GS3:"General Studies III",GS4:"General Studies IV",ESSAY:"Essay",PSIR1:"PSIR Paper I",PSIR2:"PSIR Paper II",PRE_GS:"General Studies Paper I",PRE_CSAT:"CSAT (Paper II)"};
const SUB={GS1:"History, culture, society, geography",GS2:"Polity, governance, social justice, IR",GS3:"Economy, S&T, environment, security",GS4:"Ethics, integrity and aptitude",ESSAY:"Two essays, 125 marks each",PSIR1:"Political theory and Indian politics",PSIR2:"Comparative politics and IR",PRE_GS:"100 questions, 200 marks",PRE_CSAT:"Qualifying paper, 80 questions"};
const MAINS=["GS1","GS2","GS3","GS4","ESSAY","PSIR1","PSIR2"];
const PYEARS=[2026,2025,2024,2023,2022,2021,2020,2019,2018,2017,2016,2015,2014,2013,2012,2011];
const YEARS=[2026,2025,2024,2023,2022,2021,2020,2019,2018,2017,2016];
const css=`.pp{--ac:#4f46e5;--ac2:#7c3aed;--rad:18px}
.pp .top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}
.pp .chips{display:flex;flex-wrap:wrap;gap:8px}
.pp .chip{border:1px solid var(--line);background:var(--card);color:inherit;border-radius:999px;padding:7px 16px;font:inherit;font-size:.85rem;cursor:pointer;transition:.15s}
.pp .chip:hover{border-color:var(--ac);color:var(--ac)}.pp .chip.on{background:linear-gradient(135deg,var(--ac),var(--ac2));color:#fff;border-color:transparent;box-shadow:0 6px 16px rgba(79,70,229,.28)}
.pp .hero{position:relative;overflow:hidden;background:linear-gradient(135deg,#1e1b4b,#4338ca 55%,#7c3aed);color:#fff;border-radius:var(--rad);padding:26px 30px;margin-bottom:20px;display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:space-between}
.pp .hero:after{content:"";position:absolute;right:-60px;top:-80px;width:260px;height:260px;border-radius:50%;background:rgba(255,255,255,.07)}
.pp .hero h2{margin:0;font-size:1.5rem;letter-spacing:.2px}.pp .hero p{margin:6px 0 0;opacity:.82;font-size:.92rem}
.pp .stats{display:flex;gap:12px;position:relative;z-index:1}.pp .stat{background:rgba(255,255,255,.14);backdrop-filter:blur(4px);border-radius:14px;padding:10px 18px;text-align:center;min-width:84px}
.pp .stat b{display:block;font-size:1.5rem;line-height:1.1}.pp .stat span{color:#fff;font-size:.72rem;opacity:.9;display:block;text-transform:uppercase;letter-spacing:.6px}
.pp .lay{display:grid;grid-template-columns:230px 1fr;gap:22px;align-items:start}.pp.focus .lay{grid-template-columns:1fr}.pp.focus .rail,.pp.focus .hero,.pp.focus .top{display:none}
.pp .rail{position:sticky;top:12px;background:var(--card);border:1px solid var(--line);border-radius:var(--rad);padding:14px}
.pp .rail h4{margin:0 0 10px;font-size:.72rem;letter-spacing:.8px;text-transform:uppercase;color:var(--mut)}
.pp .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pp .yr{border:1px solid var(--line);background:transparent;color:inherit;border-radius:12px;padding:12px 4px;text-align:center;cursor:pointer;font:inherit;font-weight:600;transition:.15s}
.pp .yr:hover{border-color:var(--ac);transform:translateY(-2px);box-shadow:0 6px 14px rgba(79,70,229,.15)}
.pp .yr.on{background:linear-gradient(135deg,var(--ac),var(--ac2));color:#fff;border-color:transparent;box-shadow:0 6px 16px rgba(79,70,229,.3)}
.pp .yr.off{opacity:.35;cursor:not-allowed;transform:none;box-shadow:none;text-decoration:line-through}
.pp .hint{margin:12px 2px 0;font-size:.75rem;color:var(--mut);line-height:1.5}.pp .hint kbd{border:1px solid var(--line);border-radius:5px;padding:0 5px;font-size:.72rem}
.pp .view{background:var(--card);border:1px solid var(--line);border-radius:var(--rad);overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.06)}
.pp .bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:14px 18px;background:var(--card);border-bottom:1px solid var(--line)}
.pp .bar .ttl{flex:1;min-width:200px}.pp .bar .ttl b{display:block;font-size:1.05rem}.pp .bar .ttl span{font-size:.78rem;color:var(--mut)}
.pp .btn2{border:1px solid var(--line);background:transparent;color:inherit;border-radius:10px;padding:7px 13px;font:inherit;font-size:.82rem;cursor:pointer;text-decoration:none;transition:.15s;white-space:nowrap}
.pp .btn2:hover{border-color:var(--ac);color:var(--ac)}.pp .btn2.pri{background:var(--ac);border-color:var(--ac);color:#fff}.pp .btn2.pri:hover{filter:brightness(1.12);color:#fff}.pp .btn2[disabled]{opacity:.35;pointer-events:none}
.pp .frame{position:relative;background:#3b3f45}.pp iframe{width:100%;height:calc(100vh - 150px);min-height:560px;border:0;display:block;position:relative;z-index:1}
.pp .load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#cbd5e1;font-size:.9rem;z-index:0}
.pp .miss{padding:80px 20px;text-align:center;color:var(--mut)}
.pp .ppq{padding:6px 22px 30px}
.pp .ph{text-align:center;padding:22px 10px 14px;border-bottom:2px solid var(--line);margin-bottom:6px}.pp .ph .u{font-size:.72rem;letter-spacing:2px;text-transform:uppercase;color:var(--mut)}
.pp .ph h3{margin:6px 0 2px;font-size:1.25rem}.pp .ph .tm{display:flex;justify-content:space-between;gap:10px;font-size:.84rem;margin-top:12px;color:var(--mut)}
.pp .ins{font-size:.84rem;color:var(--mut);line-height:1.6;background:rgba(99,102,241,.06);border-radius:12px;padding:10px 14px;margin:10px 0}
.pp .sec{margin:22px 0 8px;padding:7px 14px;border-radius:10px;background:linear-gradient(135deg,rgba(79,70,229,.12),rgba(124,58,237,.12));font-weight:700;letter-spacing:.4px}
.pp .qc{display:grid;grid-template-columns:54px 1fr;gap:6px 12px;padding:16px 4px;border-bottom:1px solid var(--line)}
.pp .qn{font-weight:800;color:var(--ac);font-size:1.02rem;padding-top:1px}.pp .qt{font-size:1.01rem;line-height:1.72}
.pp .qm{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}.pp .tag{font-size:.72rem;border:1px solid var(--line);border-radius:999px;padding:2px 10px;color:var(--mut)}
.pp .tag.mk{background:rgba(79,70,229,.1);border-color:transparent;color:var(--ac);font-weight:600}
.pp .qa{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}.pp .qa select{width:auto;min-width:0;border:1px solid var(--line);border-radius:9px;background:transparent;color:inherit;padding:5px 8px;font:inherit;font-size:.8rem}
.pp .ans{grid-column:2;margin-top:8px;display:none}.pp .qc.open .ans{display:block}
.pp .ans textarea{width:100%;min-height:150px;border:1px solid var(--line);border-radius:12px;padding:12px;background:transparent;color:inherit;font:inherit;line-height:1.6;resize:vertical}
.pp .wc{font-size:.78rem;color:var(--mut);margin-top:4px}.pp .wc.over{color:#dc2626;font-weight:600}
.pp .ppg{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:10px 18px;border-bottom:1px solid var(--line)}.pp .ppb{flex:1;min-width:140px;height:8px;border-radius:99px;background:var(--line);overflow:hidden}.pp .ppb i{display:block;height:100%;background:linear-gradient(90deg,var(--ac),var(--ac2));transition:.3s}
.pp .ppg .btn2{width:auto}.pp .clock{color:inherit;font-variant-numeric:tabular-nums;font-weight:700;font-size:1.05rem}
.pp .jump{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.pp .jump a{min-width:34px;text-align:center;border:1px solid var(--line);border-radius:8px;padding:3px 6px;font-size:.78rem;text-decoration:none;color:inherit}.pp .jump a.d{background:#16a34a;border-color:#16a34a;color:#fff}.pp .jump a.a{background:rgba(245,158,11,.25)}
.pp.exam .qm .tag:not(.mk){display:none}
.pp .op{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;border:1px solid var(--line);border-radius:12px;background:transparent;color:inherit;padding:10px 14px;margin:6px 0;font:inherit;cursor:pointer;transition:.15s}
.pp .op:hover{border-color:var(--ac);background:rgba(79,70,229,.05)}.pp .op b{min-width:22px;color:var(--ac)}
.pp .op.sel{border-color:var(--ac);background:rgba(79,70,229,.1)}.pp .op.good{border-color:#16a34a;background:rgba(22,163,74,.12)}.pp .op.bad{border-color:#dc2626;background:rgba(220,38,38,.1)}
.pp .stem{white-space:pre-line}.pp .exp{margin-top:8px;padding:10px 14px;border-radius:12px;background:rgba(99,102,241,.07);font-size:.9rem;line-height:1.65;white-space:pre-line}
.pp .sc{font-weight:700}
.pp .sbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 14px}.pp .sbar .chip{padding:5px 12px;font-size:.8rem}.pp .chip.on{background:var(--ac);color:#fff;border-color:var(--ac)}
@media(max-width:900px){.pp .lay{grid-template-columns:1fr}.pp .rail{position:static}.pp .grid{grid-template-columns:repeat(6,1fr)}.pp .hero{padding:20px}}
@media(max-width:520px){.pp .grid{grid-template-columns:repeat(4,1fr)}.pp iframe{height:72vh;min-height:420px}}`;
async function load(){if(!D){try{D=await (await fetch("data/papers_index.json?v="+Date.now())).json()}catch(e){D={}}}
 if(!document.getElementById("ppcss")){const s=document.createElement("style");s.id="ppcss";s.textContent=css;document.head.appendChild(s)}return D}
let CUR=null;
function keys(e){if(!CUR||!document.querySelector(".pp"))return;if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 const i=CUR.YS.indexOf(SEL.__[CUR.key]);const idx=D[CUR.key]||{};
 if(e.key==="ArrowLeft"){const y=CUR.YS.slice(i+1).find(CUR.ok);if(y)PP.pick(CUR.key,y)}
 if(e.key==="ArrowRight"){const y=CUR.YS.slice(0,i).reverse().find(CUR.ok);if(y)PP.pick(CUR.key,y)}
 if(e.key==="f"||e.key==="F")PP.focus()}
document.addEventListener("keydown",keys);
window.SELV=k=>SEL.__[k]||0;
window.PP={
 async view(key,root){await load();CUR={key,root};const idx=D[key]||{};const have=Object.keys(idx).map(Number);const pre=key.startsWith("PRE_");
  const PI=key==="PRE_GS"&&MODE==="int";const YS=PI?PYEARS:YEARS;const ok=y=>PI||!!idx[y];CUR.YS=YS;CUR.ok=ok;
  let cur=SEL.__[key];if(!cur||!ok(cur))cur=PI?2026:(have.length?Math.max(...have):null);SEL.__[key]=cur;
  const int=(!pre&&MODE==="int")||PI;const e=cur&&(idx[cur]||(PI?{f:"",u:""}:null));const i=YS.indexOf(cur);const prev=YS.slice(i+1).find(ok),next=YS.slice(0,i).reverse().find(ok);
  const chips=pre?["PRE_GS","PRE_CSAT"].map(k=>`<button class="chip ${k===key?"on":""}" onclick="PRE_PK='${k}';PP.pick('${k}',0)">${NAMES[k]}</button>`).join(""):MAINS.map(k=>`<button class="chip ${k===key?"on":""}" onclick="${k===key?"":`setPaper('${k}')`}">${NAMES[k]}</button>`).join("");
  const rail=YS.map(y=>ok(y)?`<button class="yr ${y===cur?"on":""}" onclick="PP.pick('${key}',${y})">${y}</button>`:`<button class="yr off" disabled title="Not published on the UPSC site">${y}</button>`).join("");
  root.innerHTML=`<div class="pp ${FOCUS?"focus":""} ${EXAM&&int?"exam":""}"><div class="top"><div class="chips">${chips}</div></div>
  <div class="hero"><div><h2>${h(NAMES[key]||key)}</h2><p>${pre?"Civil Services Preliminary":"Civil Services Main"} Examination · ${h(SUB[key]||"")}</p></div><div class="stats"><div class="stat" style="opacity:.8"><b>v4</b><span>${MODE==="int"?"interactive":"pdf"}</span></div><div class="stat"><b>${PI?YS.length:have.length}</b><span>papers</span></div><div class="stat"><b>${cur||"-"}</b><span>showing</span></div></div></div>
  <div class="lay"><aside class="rail"><h4>Year</h4><div class="grid">${rail}</div><p class="hint"><kbd>←</kbd> <kbd>→</kbd> change year<br><kbd>F</kbd> focus mode</p></aside>
  <section class="view">${e?`<div class="bar"><div class="ttl"><b>${h(NAMES[key])} · ${cur}</b><span>${PI?"Official UPSC paper":"Official UPSC question paper"}</span></div>
  <button class="btn2" ${prev?"":"disabled"} onclick="PP.pick('${key}',${prev||0})">← ${prev||""}</button><button class="btn2" ${next?"":"disabled"} onclick="PP.pick('${key}',${next||0})">${next||""} →</button>
  ${pre?"":`<button class="btn2" onclick="PP.pyq('${key}',${cur})">Questions</button>`}${pre&&key!=="PRE_GS"?"":`<button class="btn2" onclick="PP.mode()">${int?"View PDF":"Interactive"}</button>`}${int?`<button class="btn2" onclick="PP.exam()">${EXAM?"Exit exam mode":"Exam mode"}</button>`:""}<button class="btn2" onclick="PP.focus()">${FOCUS?"Exit focus":"Focus"}</button>
  ${e.f?`<a class="btn2" href="${h(e.f)}" target="_blank" rel="noopener">Full screen</a><a class="btn2" href="${h(e.f)}" download>Download</a><a class="btn2 pri" href="${h(e.u)}" target="_blank" rel="noopener">UPSC source</a>`:""}</div>
  ${int?`<div id="ppq"><div class="miss">Loading questions…</div></div>`:`<div class="frame"><div class="load">Loading paper…</div><iframe src="${h(e.f)}#view=FitH" title="${h(NAMES[key])} ${cur}"></iframe></div>`}`:`<div class="miss"><h3>No paper available</h3><p>This paper is not published on the UPSC site.</p></div>`}</section></div></div>`;
  try{localStorage.setItem("ppsel",JSON.stringify(SEL.__))}catch(x){}if(e&&int)(PI?PP.paintPre(cur):PP.paint(key,cur))},
 pick(k,y){if(y)SEL.__[k]=y;PP.view(k,k.startsWith("PRE_")?document.getElementById("pre"):document.getElementById("pp"))},
 async paintPre(year){const box=document.getElementById("ppq");if(!box)return;clearInterval(TM);TM=null;window.PPLEFT=undefined;
  let qs=[];try{const r=await api("/api/prelims/questions?exam="+encodeURIComponent("UPSC CSE")+"&year="+year+"&limit=500");qs=r.questions||[]}catch(e){}
  if(!qs.length){box.innerHTML=`<div class="miss"><h3>No questions for ${year}</h3></div>`;return}
  let OD=window.PPOD;if(!OD){try{OD=window.PPOD=await (await fetch("data/prelims_order.json")).json()}catch(e){OD=window.PPOD={}}}
  const od=OD[year];let miss=0,extra=[];
  if(od){const by=Object.fromEntries(qs.map(q=>[q.qid,q]));const L=[];od.items.forEach(it=>{if(it.missing){miss++;L.push({qid:"MISS-"+year+"-"+it.n,n:it.n,stem:it.stem,options:it.options,answer:null,missing:true})}else if(by[it.qid])L.push(Object.assign({},by[it.qid],{n:it.n}));else if(it.data)L.push(Object.assign({},it.data,{n:it.n}))});extra=qs.filter(q=>od.extra.includes(q.qid));qs=L}
  const ofc=year===2026||!!od;if(!od)qs.sort((a,b)=>ofc?a.n-b.n:(a.subject||"").localeCompare(b.subject||"")||a.n-b.n);
  const A=JSON.parse(localStorage.getItem("ppans")||"{}");window.PPPQ={qs,year,A};
  let last="",html=`<div class="ppq"><div class="ph"><div class="u">Union Public Service Commission</div><h3>General Studies (Paper I)</h3><div class="u">Civil Services (Preliminary) Examination, ${year}</div><div class="tm"><span>Time allowed: Two hours</span><span>Maximum marks: 200</span></div></div>
  <div class="ins">${qs.length} questions, 2 marks each, with one-third negative marking. ${od?`Official order and count (${qs.length}). ${miss?miss+" question"+(miss>1?"s are":" is")+" not in your database, so no answer key is shown for "+(miss>1?"them":"it")+". ":""}${extra.length?extra.length+" question"+(extra.length>1?"s":"")+" in your database for this year ("+extra.map(q=>q.qid).join(", ")+") do not appear in the official paper. ":""}`:ofc?"Questions are in the official order.":"This year's questions are grouped by subject, because the official order is not stored in the app."} ${EXAM?"Exam mode: answers are checked when you press Check answers.":"Pick an option to see the answer and the explanation."}</div>
  <div class="ppg"><span class="clock" id="ppclk">2:00:00</span><button class="btn2" onclick="PP.clock(7200)" id="ppclkb">Start timer</button><div class="ppb"><i id="ppbar"></i></div><span id="ppcnt" class="sc"></span>${EXAM?`<button class="btn2 pri" onclick="PP.check()">Check answers</button>`:""}</div><div class="sbar" id="ppsub"></div>`;
  const SJ=q=>q.missing?"Not in database":(q.subject||"Other");window.PPSJ=SJ;
  qs.forEach((q,i)=>{if(!ofc&&q.subject!==last){html+=`<div class="sec" data-s="${h(SJ(q))}">${h(q.subject||"")}</div>`;last=q.subject}
   html+=`<div class="qc" data-s="${h(SJ(q))}" id="pq-${q.qid}"><div class="qn">${ofc?q.n:i+1}.</div><div><div class="qt stem">${h(q.stem)}${q.missing?` <span class="tag">not in database</span>`:""}</div><div style="margin-top:8px" id="po-${q.qid}"></div><div id="pe-${q.qid}"></div></div></div>`});
  box.innerHTML=html+"</div>";qs.forEach(q=>PP.opts(q,false));PP.pscore();PP.sbar()},
 opts(q,reveal){const a=window.PPPQ.A[q.qid],el=document.getElementById("po-"+q.qid);if(!el)return;const show=reveal||(a&&!EXAM);
  el.innerHTML=Object.entries(q.options||{}).map(([k,v])=>`<button class="op ${show&&k===q.answer?"good":show&&a===k&&!q.dropped?"bad":a===k?"sel":""}" onclick="PP.pick1('${q.qid}','${k}')"><b>${k})</b><span>${h(v)}</span></button>`).join("");
  const ex=document.getElementById("pe-"+q.qid);if(ex)ex.innerHTML=show&&a?`<div class="exp"><b>${q.missing?"Answer key not in your database":q.dropped?"Dropped by UPSC, not scored":a===q.answer?"Correct":"Answer: "+String(q.answer).toUpperCase()}</b>${q.explanation?"\n"+h(q.explanation):""}</div>`:""},
 mbar(){const qs=window.PPM||[],a=document.getElementById("ppsub"),b=document.getElementById("ppsub2");if(!a)return;
  const S=window.PPMS=window.PPMS||new Set(),T=window.PPMT=window.PPMT||new Set(),cs={},ct={};
  qs.forEach(q=>{const k=q.block||"Other";cs[k]=(cs[k]||0)+1});[...S].forEach(c=>{if(!cs[c])S.delete(c)});
  qs.forEach(q=>{if(!S.size||S.has(q.block||"Other")){const k=q.topic||"Other";ct[k]=(ct[k]||0)+1}});[...T].forEach(c=>{if(!ct[c])T.delete(c)});
  const so=o=>Object.keys(o).sort((x,y)=>o[y]-o[x]||x.localeCompare(y)),btn=(f,k,n,on)=>`<button type="button" class="chip ${on?"on":""}" data-k="${h(k)}" onclick="PP.${f}(this.dataset.k)">${h(k)} (${n})</button>`;
  a.innerHTML=`<span class="mut">Subject:</span><button type="button" class="chip ${S.size?"":"on"}" onclick="PP.msub('')">All (${qs.length})</button>${so(cs).map(k=>btn("msub",k,cs[k],S.has(k))).join("")}${S.size||T.size?`<button type="button" class="chip" onclick="PP.msub('');PP.mtop('')">Clear</button><span class="mut" id="ppshow"></span>`:""}`;
  b.innerHTML=S.size&&so(ct).length>1?`<span class="mut">Topic:</span>${so(ct).map(k=>btn("mtop",k,ct[k],T.has(k))).join("")}`:"";
  let n=0;document.querySelectorAll("#ppq .qc").forEach(e=>{const on=(!S.size||S.has(e.dataset.s))&&(!T.size||T.has(e.dataset.t));e.style.display=on?"":"none";if(on)n++});
  document.querySelectorAll("#ppq .sec[data-sec]").forEach(sec=>{let e=sec.nextElementSibling,vis=false;while(e&&!e.classList.contains("sec")){if(e.classList.contains("qc")&&e.style.display!=="none")vis=true;e=e.nextElementSibling}sec.style.display=vis?"":"none"});
  document.querySelectorAll("#ppjump a").forEach((x,i)=>{const q=qs[i];if(q)x.style.display=((!S.size||S.has(q.block||"Other"))&&(!T.size||T.has(q.topic||"Other")))?"":"none"});
  const sh=document.getElementById("ppshow");if(sh)sh.textContent=n+" of "+qs.length+" shown"},
 msub(k){const S=window.PPMS=window.PPMS||new Set();if(!k){S.clear();(window.PPMT||new Set()).clear()}else if(S.has(k))S.delete(k);else S.add(k);PP.mbar()},
 mtop(k){const T=window.PPMT=window.PPMT||new Set();if(!k)T.clear();else if(T.has(k))T.delete(k);else T.add(k);PP.mbar()},
 sbar(){const el=document.getElementById("ppsub"),P=window.PPPQ;if(!el||!P)return;const cnt={};P.qs.forEach(q=>{const k=window.PPSJ(q);cnt[k]=(cnt[k]||0)+1});
  window.PPSUB=window.PPSUB||new Set();[...window.PPSUB].forEach(c=>{if(!cnt[c])window.PPSUB.delete(c)});
  const ks=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||a.localeCompare(b)),S=window.PPSUB;
  el.innerHTML=`<span class="mut">Subject:</span><button type="button" class="chip ${S.size?"":"on"}" onclick="PP.sub('')">All (${P.qs.length})</button>${ks.map(k=>`<button type="button" class="chip ${S.has(k)?"on":""}" data-k="${h(k)}" onclick="PP.sub(this.dataset.k)">${h(k)} (${cnt[k]})</button>`).join("")}${S.size?`<button type="button" class="chip" onclick="PP.sub('')">Clear</button><span class="mut" id="ppshow"></span>`:""}`;
  let n=0;document.querySelectorAll("#ppq [data-s]").forEach(e=>{const on=!S.size||S.has(e.dataset.s);e.style.display=on?"":"none";if(on&&e.classList.contains("qc"))n++});
  const sh=document.getElementById("ppshow");if(sh)sh.textContent=n+" of "+P.qs.length+" shown"},
 sub(k){const S=window.PPSUB=window.PPSUB||new Set();if(!k)S.clear();else if(S.has(k))S.delete(k);else S.add(k);PP.sbar()},
 pick1(id,k){const P=window.PPPQ;P.A[id]=k;localStorage.setItem("ppans",JSON.stringify(P.A));PP.opts(P.qs.find(x=>x.qid===id),false);PP.pscore()},
 check(){const P=window.PPPQ;P.qs.forEach(q=>PP.opts(q,true));PP.pscore(true)},
 pscore(final){const P=window.PPPQ;if(!P)return;const n=P.qs.filter(q=>P.A[q.qid]).length;const G=P.qs.filter(q=>!q.dropped&&!q.missing&&P.A[q.qid]);const c=G.filter(q=>P.A[q.qid]===q.answer).length;const w=G.length-c;
  document.getElementById("ppbar").style.width=Math.round(100*n/P.qs.length)+"%";
  document.getElementById("ppcnt").textContent=n+"/"+P.qs.length+" answered"+((!EXAM||final)&&n?` · ${c} right · score ${(c*2-w*2/3).toFixed(1)}`:"")},
 mode(){MODE=MODE==="int"?"pdf":"int";try{localStorage.setItem("ppmode",MODE)}catch(e){}if(CUR)PP.view(CUR.key,CUR.root)},
 exam(){EXAM=!EXAM;if(CUR)PP.view(CUR.key,CUR.root)},
 async paint(key,year){const box=document.getElementById("ppq");if(!box)return;clearInterval(TM);window.PPLEFT=undefined;
  if(!QC[key]){try{const r=await api("/api/questions?paper="+key);QC[key]=Array.isArray(r)?r:r.items||[]}catch(e){QC[key]=[]}}
  const ord=q=>{const m=/-Q(\d+)([a-z]*)$/.exec(q.qid||"");return m?[+m[1],m[2]]:[q.qno||0,""]};
  const qs=QC[key].filter(q=>q.year===year).sort((a,b)=>{const x=ord(a),y=ord(b);return x[0]-y[0]||x[1].localeCompare(y[1])});
  if(!qs.length){box.innerHTML=`<div class="miss"><h3>Interactive view not available for ${year}</h3><p>No questions for this year in the app. Use View PDF.</p></div>`;return}
  const PS=key==="PSIR1"||key==="PSIR2",ES=key==="ESSAY",G4=key==="GS4";
  const secOf=q=>{const n=ord(q)[0];if(PS||ES)return n<=4?"Section A":"Section B";if(G4)return q.part==="B"?"Section B":"Section A";return""};
  const total=qs.length,draft=JSON.parse(localStorage.getItem("ppdraft")||"{}");
  const ins=PS?"Q1 and Q5 are compulsory. Answer three more questions, choosing at least one from each section's remaining questions. Marks are shown against each question.":ES?"Write one essay from each section. Each essay carries 125 marks and has a limit of about 1,000 to 1,200 words.":G4?"Section A: ethics, integrity and aptitude (150 words, 10 marks each). Section B: case studies (250 words, 20 marks each).":"Answer every question. The word limit and marks are shown against each question; content, not length, earns marks.";
  let last="",html=`<div class="ppq"><div class="ph"><div class="u">Union Public Service Commission</div><h3>${h(NAMES[key])}</h3><div class="u">Civil Services (Main) Examination, ${year}</div><div class="tm"><span>Time allowed: Three hours</span><span>Maximum marks: 250</span></div></div><div class="ins">${ins}</div>
  <div class="ppg"><span class="clock" id="ppclk">3:00:00</span><button class="btn2" onclick="PP.clock()" id="ppclkb">Start timer</button><div class="ppb"><i id="ppbar"></i></div><span id="ppcnt" class="mut"></span></div><div class="sbar" id="ppsub"></div><div class="sbar" id="ppsub2"></div><div class="jump" id="ppjump"></div>`;
  qs.forEach(q=>{const sc=secOf(q);if(sc&&sc!==last){html+=`<div class="sec" data-sec="1">${sc}</div>`;last=sc}const m=/-Q(.+)$/.exec(q.qid||"");const no=m?m[1]:q.qno;const dr=draft[q.qid]||"";
   html+=`<div class="qc ${dr?"open":""}" data-s="${h(q.block||"Other")}" data-t="${h(q.topic||"Other")}" id="pq-${q.qid}"><div class="qn">Q${h(no)}</div><div><div class="qt">${h(q.text)}</div><div class="qm"><span class="tag mk">${q.marks} marks</span><span class="tag mk">${q.words} words</span><span class="tag">${h(q.topic||"")}</span><span class="tag">${h(q.directive||"")}</span>${window.DW?DW.tags(q.qid):""}</div>
   <div class="qa"><button class="btn2" onclick="PP.star('${q.qid}',this)">${q.bookmarked?"★ Saved":"☆ Save"}</button><select onchange="PP.stat('${q.qid}',this.value)">${["todo","attempted","revise","done"].map(x=>`<option ${q.status===x?"selected":""}>${x}</option>`).join("")}</select><button class="btn2" onclick="PP.write('${q.qid}')">Write answer</button><button class="btn2" onclick="PP.one('${q.qid}')">Open in PYQs</button></div></div>
   <div class="ans"><textarea id="pa-${q.qid}" placeholder="Write your answer here. It is saved in this browser." oninput="PP.draft('${q.qid}',${q.words},this)">${h(dr)}</textarea><div class="wc" id="pw-${q.qid}"></div></div></div>`});
  box.innerHTML=html+"</div>";window.PPM=qs;PP.prog(qs);box.querySelectorAll("textarea").forEach(t=>t.oninput&&t.oninput());window.PPQS=qs},
 prog(qs){const el=document.getElementById("ppjump");if(!el)return;const st=q=>q.status;const done=qs.filter(q=>q.status==="done").length;
  el.innerHTML=qs.map(q=>{const m=/-Q(.+)$/.exec(q.qid||"");return `<a href="#pq-${q.qid}" class="${q.status==="done"?"d":q.status==="attempted"||q.status==="revise"?"a":""}" onclick="document.getElementById('pq-${q.qid}').scrollIntoView({behavior:'smooth'});return false">${m?m[1]:q.qno}</a>`}).join("");
  document.getElementById("ppbar").style.width=Math.round(100*done/qs.length)+"%";document.getElementById("ppcnt").textContent=done+" of "+qs.length+" done";PP.mbar()},
 draft(id,w,t){const n=(t.value.trim().match(/\S+/g)||[]).length;const el=document.getElementById("pw-"+id);if(el){el.textContent=n+" / "+w+" words";el.className="wc"+(n>w*1.1?" over":"")}
  const d=JSON.parse(localStorage.getItem("ppdraft")||"{}");if(t.value)d[id]=t.value;else delete d[id];localStorage.setItem("ppdraft",JSON.stringify(d))},
 write(id){const c=document.getElementById("pq-"+id);c.classList.toggle("open");const t=document.getElementById("pa-"+id);if(c.classList.contains("open"))t.focus()},
 async stat(id,v){try{await api("/api/questions/"+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify({status:v})});const q=(window.PPQS||[]).find(x=>x.qid===id);if(q)q.status=v;PP.prog(window.PPQS)}catch(e){alert(e.message)}},
 async star(id,b){const q=(window.PPQS||[]).find(x=>x.qid===id);if(!q)return;q.bookmarked=!q.bookmarked;b.textContent=q.bookmarked?"★ Saved":"☆ Save";try{await api("/api/questions/"+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify({bookmarked:q.bookmarked})})}catch(e){alert(e.message)}},
 one(id){window.WQ={set:new Set([id]),label:id};show("bank")},
 clock(t){const b=document.getElementById("ppclkb"),c=document.getElementById("ppclk");if(TM){clearInterval(TM);TM=null;b.textContent="Resume";return}let left=window.PPLEFT??(t||10800);b.textContent="Pause";TM=setInterval(()=>{left--;window.PPLEFT=left;const a=Math.max(left,0);c.textContent=Math.floor(a/3600)+":"+String(Math.floor(a%3600/60)).padStart(2,"0")+":"+String(a%60).padStart(2,"0");if(left<=0){clearInterval(TM);TM=null;b.textContent="Time up"}},1000)},
 focus(){FOCUS=!FOCUS;if(CUR)PP.view(CUR.key,CUR.root)},
 pyq(k,y){if(typeof BANKF!=="undefined")BANKF={year:String(y)};window.WQ=null;show("bank")}
};
})();
