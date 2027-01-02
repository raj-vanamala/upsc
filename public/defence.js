/* Defence tab (sidebar "Defence"): data/defence.json built by tools/defence/build.py */
(function(){
let D=null,q="",svc="",org="",grp="",recall=false,shown=new Set(),pin="",ans={};
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const js=s=>h(JSON.stringify(s));
const TABS=[["def_org","Organisation"],["def_sys","Security systems"],["def_wpn","Weapons & platforms"],["def_mk","Who makes what"],["def_prod","Production & Atmanirbhar"],["def_rules","Rules & lists"],["def_exam","Exam practice"]];
const SV={A:"Army",N:"Navy",F:"Air Force",C:"Coast Guard",T:"Joint / strategic",P:"Police forces"};
const OG={IN:["Indian design, made in India","var(--c1)"],CO:["Joint venture / co-developed","var(--c3)"],LI:["Foreign design, made in India","var(--c2)"],IM:["Imported","var(--c4)"]};
const SRC={Y:"Ministry of Defence papers, 2026",A:"Ministry of Defence Annual Report 2025-26",N:"News reports and research sites, 2026"};
async function load(){if(D)return D;try{const r=await fetch("data/defence.json?v="+Date.now());if(!r.ok)throw 0;D=await r.json()}catch(e){D=null}return D}
window.defTabs=()=>TABS;window.defInit=async()=>{await load();return TABS};
const src=s=>s?`<span class="dfs ok" title="${h([...s].map(c=>SRC[c]).join("; "))}">${/[YA]/.test(s)?(s.includes("N")?"✓ official + news":"✓ official"):"news"}</span>`:`<span class="dfs" title="From standard knowledge; not checked against a source for this tab">general</span>`;
const ul=a=>`<ul>${a.map(x=>`<li>${h(x)}</li>`).join("")}</ul>`;
const btn=(on,fn,l)=>`<button type="button" class="${on?"on":""}" aria-pressed="${!!on}" onclick="${fn}">${l}</button>`;
const has=o=>!q.trim()||JSON.stringify(o).toLowerCase().includes(q.trim().toLowerCase());
const search=p=>`<input id="dfq" class="dfq" type="search" placeholder="${p}" value="${h(q)}" oninput="defQ(this.value)" aria-label="${p}">`;
const groups=L=>[...new Set(L.map(x=>x.g))];
const card=(t,b)=>`<div class="card dfc"><h3>${t}</h3>${b}</div>`;
const table=(hd,rows)=>`<div class="wrap"><table><tr>${hd.map(x=>`<th>${x}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
const key=()=>`<p class="mut dfkey">${Object.values(OG).map(([l,c])=>`<span><i style="background:${c}"></i>${l}</span>`).join("")}<span>${src("Y")} latest status and deal value checked in Ministry documents; ranges and older facts are general</span><span>${src("N")} 2026 reports</span><span>${src("")} standard knowledge, confirm before quoting a figure</span></p>`;
const flow=a=>`<div class="dff">${a.map((x,i)=>`<div><b>${i+1}</b>${h(x)}</div>`).join("")}</div>`;

/* ---------- organisation ---------- */
function vOrg(){
 const box=(t,s)=>`<button type="button" class="dfb" onclick="defGo(${js(s)})">${t}</button>`;
 const row=(l,c)=>`<div class="dfl"><span class="mut">${l}</span><div>${c}</div></div>`;
 const chart=`<div class="card dfc"><h3>The whole structure on one page</h3><p class="mut">Tap a box to jump to its details.</p>
 ${row("Supreme command",box("President","President"))}
 ${row("Decides",box("Cabinet Committee on Security<small>Prime Minister</small>","Cabinet Committee on Security (CCS)")+box("Nuclear Command Authority<small>Prime Minister authorises</small>","Nuclear Command Authority"))}
 ${row("Advises",box("National Security Council","National Security Council (NSC)")+box("National Security Adviser","National Security Adviser")+box("Defence Planning Committee","Defence Planning Committee (2018)"))}
 ${row("Ministry",box("Defence Minister","Defence Minister (Raksha Mantri)"))}
 ${row("Five departments",box("Defence<small>Defence Secretary</small>","Department of Defence")+box("Military Affairs<small>Chief of Defence Staff</small>","Department of Military Affairs (2019)")+box("Defence Production<small>16 companies</small>","Department of Defence Production")+box("Defence R&amp;D<small>DRDO</small>","Department of Defence Research and Development")+box("Ex-Servicemen Welfare","Department of Ex-Servicemen Welfare (2004)"))}
 ${row("Forces",box("Army<small>7 commands</small>","Indian Army")+box("Navy<small>3 commands</small>","Indian Navy")+box("Air Force<small>7 commands</small>","Indian Air Force")+box("Coast Guard<small>under Department of Defence</small>","Indian Coast Guard (1978)"))}
 ${row("Joint bodies",box("Integrated Defence Staff","Headquarters Integrated Defence Staff")+box("Andaman &amp; Nicobar Command","Andaman and Nicobar Command (2001)")+box("Strategic Forces Command","Strategic Forces Command (2003)")+box("Cyber","Defence Cyber Agency")+box("Space","Defence Space Agency")+box("Special Operations","Armed Forces Special Operations Division"))}
 ${row("Outside the Ministry",box("Central armed police<small>Home Ministry</small>","Central Armed Police Forces")+box("SPG<small>Cabinet Secretariat</small>","Special Protection Group"))}</div>`;
 const flows=`<div class="df3">${card("How force is used",flow(["Cabinet Committee on Security decides","Defence Minister directs","Service chiefs command their forces; the CDS advises","Commands and formations act"]))}${card("How a nuclear order moves",flow(["Political Council, led by the Prime Minister, authorises","Executive Council, led by the National Security Adviser, passes it on","Strategic Forces Command executes"]))}${card("How a weapon is bought",flow(D.steps.map(s=>s[0]+": "+s[1])))}</div>`;
 const L=D.org.filter(has);
 const det=groups(L).map(g=>`<h3 class="dfh">${h(g)}</h3><div class="df2">${L.filter(o=>o.g===g).map(o=>`<article class="card dfo" id="o-${h(o.n.replace(/\W+/g,"-"))}"><h4>${h(o.n)} ${src(o.src)}</h4>${o.head?`<div><b class="mut">Head</b> ${h(o.head)}</div>`:""}${o.hq?`<div><b class="mut">Base</b> ${h(o.hq)}</div>`:""}<p>${h(o.d)}</p>${o.trap?`<div class="dft"><b>Watch out</b> ${h(o.trap)}</div>`:""}</article>`).join("")}</div>`).join("")||'<p class="mut">Nothing matches.</p>';
 const labs=card("DRDO laboratories worth knowing",table(["Place","Laboratory","Work"],D.labs.map(r=>r.map(h))));
 const com=card("Committees behind the structure",table(["Committee","Head","What it led to"],D.comms.map(r=>r.map(h))));
 return (q.trim()?"":chart+flows)+`<div class="dfbar">${search("Search body, head or city")}<button type="button" class="seg" onclick="openPrelims&&openPrelims()">Ranks, corps and exercises are in Prelims › Govt &amp; Defence</button></div>`+det+(q.trim()?"":labs+com)}

/* ---------- security systems ---------- */
function vSys(){const L=D.sys.filter(has);
 return `<div class="dfbar">${search("Search system, maker or agency")}</div>${q.trim()?"":`<div class="dfjump">${D.sys.map(s=>`<button type="button" onclick="defJump('s-${s.id}')">${h(s.t)}</button>`).join("")}</div>`}${L.map(s=>`<section class="card dfc" id="s-${s.id}"><h3>${h(s.t)}</h3><p>${h(s.why)}</p>${flow(s.flow)}
 ${table(["Part","Role","Who makes or runs it",""],s.parts.map(p=>[`<b>${h(p[0])}</b>`,h(p[1]),h(p[2]),src(p[3])]))}
 <div class="df3"><div><b>Weak points</b>${ul(s.gaps)}</div><div><b>Way forward</b>${ul(s.way)}</div><div class="dft"><b>Prelims traps</b>${ul(s.traps)}</div></div>${s.pyq.length?`<p class="mut">Asked in: ${s.pyq.map(x=>x.startsWith("PYQ")?"Prelims "+x.split("-")[1]:x.replace("-"," ")).join(" · ")} (see Exam practice)</p>`:""}</section>`).join("")||'<p class="mut">Nothing matches.</p>'}`}

/* ---------- weapons ---------- */
const wl=()=>D.w.filter(w=>(!svc||w.svc.includes(svc))&&(!org||w.o===org)&&(!grp||w.g===grp)&&has({...w,o:OG[w.o][0]}));
function vWpn(){const L=wl();
 const cnt=k=>D.w.filter(w=>w.o===k).length;
 const wc=w=>{const id=w.n,hid=recall&&!shown.has(id);return `<article class="card dfw" style="--k:${OG[w.o][1]}"><h4>${h(w.n)} ${src(w.src)}</h4><div class="mut">${h(w.type)} · ${[...w.svc].map(c=>SV[c]).join(", ")}</div>
 ${hid?`<button type="button" class="dfrev" onclick="defShow(${js(id)})">Who makes it, and where? Tap to check</button>`:`<dl><dt>Origin</dt><dd><span class="dfor">${OG[w.o][0]}</span></dd><dt>Design</dt><dd>${h(w.d)}</dd><dt>Maker</dt><dd>${h(w.mk)}</dd>${w.loc.length?`<dt>Made at</dt><dd><b>${w.loc.map(h).join(", ")}</b></dd>`:""}</dl>`}
 <p><b class="mut">Status</b> ${h(w.st)}</p>${wFacts(w)}${w.trap&&!hid?`<div class="dft"><b>Watch out</b> ${h(w.trap)}</div>`:""}</article>`};
 return `<div class="dfbar">${search("Search weapon, company, city or country")}<select aria-label="Type of weapon" onchange="defGrp(this.value)"><option value="">All types</option>${groups(D.w).map(g=>`<option ${g===grp?"selected":""}>${h(g)}</option>`).join("")}</select><label class="chk"><input type="checkbox" ${recall?"checked":""} onchange="defRecall(this.checked)"> Recall mode: hide the maker</label></div>
 <div class="dfbar"><span class="seg">${btn(!svc,"defSvc('')","All forces")}${Object.entries(SV).map(([k,l])=>btn(svc===k,`defSvc('${k}')`,l)).join("")}</span></div>
 <div class="dfbar"><span class="seg">${btn(!org,"defOrg('')","Any origin")}${Object.entries(OG).map(([k,[l]])=>btn(org===k,`defOrg('${k}')`,`${l} (${cnt(k)})`)).join("")}</span></div>
 ${key()}<p class="mut">${L.length} of ${D.w.length} shown. Status as on 1 January 2027.</p>
 ${groups(L).map(g=>`<h3 class="dfh">${h(g)}</h3><div class="df2">${L.filter(w=>w.g===g).map(wc).join("")}</div>`).join("")||'<div class="card"><p class="mut">No weapon matches these filters.</p></div>'}`}
const wFacts=w=>w.f?`<p>${h(w.f)}</p>`:"";

/* ---------- makers ---------- */
function places(){const g={};D.w.forEach(w=>w.loc.forEach(c=>((g[c]??={w:[],m:[]}).w.push(w))));D.mk.forEach(m=>m.loc.forEach(c=>((g[c]??={w:[],m:[]}).m.push(m))));return g}
function map(){const g=places(),k=1,pts=Object.entries(g).map(([c,v])=>({c,v,x:(D.ll[c][1]-68)*30,y:(36-D.ll[c][0])*32}));
 pts.sort((a,b)=>b.v.w.length-a.v.w.length);const r=p=>5+Math.min(9,p.v.w.length*.5),taken=pts.map(p=>[p.x-r(p),p.y-r(p),p.x+r(p),p.y+r(p)]);
 const hit=b=>taken.some(t=>b[0]<t[2]&&b[2]>t[0]&&b[1]<t[3]&&b[3]>t[1]);
 const dots=pts.map(p=>{const w=p.c.length*7.1,ht=14;let b=null,far=false;
  for(let d=r(p)+4;d<170&&!b;d+=11)for(const [dx,dy] of [[1,0],[-1,0],[1,-1],[1,1],[-1,-1],[-1,1],[0,-1.3],[0,1.3]]){const lx=p.x+dx*d,ly=p.y+dy*d,x0=dx>0?lx:dx<0?lx-w:lx-w/2,bb=[x0,ly-ht/2,x0+w,ly+ht/2];if(!hit(bb)){b=bb;far=d>r(p)+5;break}}
  b??=[p.x+10,p.y-7,p.x+10+w,p.y+7];taken.push(b);const on=pin===p.c;
  return `<g class="dfp" role="button" tabindex="0" aria-label="${h(p.c)}" onclick="defPin(${js(p.c)})" onkeydown="if(event.key==='Enter')defPin(${js(p.c)})">${far?`<line x1="${p.x}" y1="${p.y}" x2="${Math.max(b[0],Math.min(p.x,b[2]))}" y2="${(b[1]+b[3])/2}" stroke="currentColor" stroke-opacity=".35"/>`:""}<circle cx="${p.x}" cy="${p.y}" r="${r(p)}" fill="var(--acc)" fill-opacity="${on?1:.55}" stroke="var(--card)" stroke-width="2"/><text x="${b[0]}" y="${b[3]-3}" font-size="13" font-weight="${on?700:500}" fill="currentColor">${h(p.c)}</text></g>`}).join("");
 const s=g[pin];
 return `<div class="dfm"><div class="card dfc"><h3>Where weapons are made</h3><p class="mut">A bigger dot means more items in this tab. Tap a place. Positions are approximate; no boundaries are drawn.</p><svg viewBox="20 130 660 800" style="width:100%;max-height:86vh;color:var(--text)">${dots}</svg></div>
 <div class="card dfc dfside">${s?`<h3>${h(pin)}</h3>${s.w.length?`<b class="mut">Weapons and platforms</b><ul>${s.w.map(w=>`<li><b>${h(w.n)}</b> <span class="mut">${h(w.mk)}</span></li>`).join("")}</ul>`:""}${s.m.length?`<b class="mut">Companies with a unit here</b><ul>${s.m.map(m=>`<li>${h(m.n)}</li>`).join("")}</ul>`:""}`:`<h3>Pick a place</h3><p class="mut">Start with the clusters: Hyderabad (missiles), Bengaluru (aircraft, electronics), Pune (guns), Nagpur (rockets, ammunition), Mumbai and Kolkata (warships), Avadi (tanks).</p>`}</div></div>`}
function vMk(){const L=D.mk.filter(has);
 return (q.trim()?"":map())+`<div class="dfbar">${search("Search company, product or city")}</div>`+(groups(L).map(g=>card(h(g),table(["Company","Head office","Status","Units","Makes","Remember",""],L.filter(m=>m.g===g).map(m=>[`<b>${h(m.n)}</b>`,h(m.hq),h(m.st)||"—",m.loc.map(h).join(", "),h(m.d),h(m.note)||"—",src(m.src)])))).join("")||'<p class="mut">Nothing matches.</p>')}

/* ---------- production ---------- */
const inr=n=>n.toLocaleString("en-IN");
function bars(t,rows,note){const mx=Math.max(...rows.map(r=>r[1]));
 return card(t,`<p class="mut">Rs crore</p><div class="dfch" role="table">${rows.map(r=>`<div role="row" title="${r[0]}: Rs ${inr(r[1])} crore${r[2]?" (Ministry of Defence)":" (general knowledge)"}"><span role="cell">${r[0]}</span><span class="tr" role="presentation"><i style="width:${Math.max(.6,r[1]/mx*100)}%"></i></span><b role="cell">${inr(r[1])}${r[2]?"":"*"}</b></div>`).join("")}</div><p class="mut">${note}</p>`)}
function vProd(){return `<div class="dfst">${D.stats.map(s=>`<div class="card"><b>${h(s[0])}</b><span>${h(s[1])}</span><small class="mut">${h(s[2])}</small>${src(s[3])}</div>`).join("")}</div>
 <div class="df2">${bars("Defence production",D.prod,"Years between 2013-14 and 2020-21 are skipped. * not checked in a Ministry document for this tab.")}${bars("Defence exports",D.exp,"Years between 2013-14 and 2020-21 are skipped. * not checked in a Ministry document for this tab.")}</div>
 <div class="df2">${card("Where the 2026-27 budget goes",table(["Head","Share or amount"],D.budget.map(r=>r.map(h))))}${card("Targets",table(["Goal","Target"],D.targets.map(r=>r.map(h)))+`<h4>What India sells, and to whom</h4>`+table(["Item","Buyer",""],D.exports.map(r=>[h(r[0]),h(r[1]),src(r[2])])))}</div>
 ${card("From Make in India to Atmanirbhar Bharat",`<ol class="dftl">${D.time.map(t=>`<li><b>${h(t[0])}</b><span>${h(t[1])} ${src(t[2])}</span></li>`).join("")}</ol>`)}
 ${card("Schemes and portals",table(["Scheme","What it does","Run by",""],D.schemes.map(s=>[`<b>${h(s[0])}</b>`,h(s[1]),h(s[2]),src(s[3])])))}
 <div class="df3">${D.impact.map(([t,a])=>card(h(t),ul(a))).join("")}</div>`}

/* ---------- rules ---------- */
function vRules(){const t=groups(D.laws.map(l=>({g:l[2]})));
 return `${card("Laws and manuals",t.map(g=>`<h4>${{Core:"Basic law",Forces:"Laws for the forces",Industry:"Laws for industry",Export:"Export control",Buying:"Buying rules"}[g]}</h4>${table(["Law or rule","What it does",""],D.laws.filter(l=>l[2]===g).map(l=>[`<b>${h(l[0])}</b>`,h(l[1]),src(l[3])]))}`).join(""))}
 ${card("DAP 2020 and the draft DAP 2026",`<p>The draft was published on 10 February 2026. No final version was found up to 1 January 2027, so DAP 2020 still applies.</p>`+table(["Point","DAP 2020 (in force)","Draft DAP 2026"],D.dapcmp.map(r=>[`<b>${h(r[0])}</b>`,h(r[1]),h(r[2])]))+`<p class="mut">IDDM = Indigenously Designed, Developed and Manufactured.</p>`)}
 <div class="df2">${card("Steps of a purchase",flow(D.steps.map(s=>s[0]+": "+s[1])))}${card("'Make' and innovation routes",table(["Route","Who pays","Used for"],D.make.map(r=>r.map(h)))+`<h4>Offset rules</h4>`+ul(D.offset))}</div>
 ${card("Positive Indigenisation Lists: two separate sets",`<div class="df2">${D.pil.map(([t,r,n,x])=>`<div><h4>${h(t)}</h4>${table(["List","Date","Items"],r.map(y=>y.map(h)).concat([["<b>Total</b>","",`<b>${n}</b>`]]))}<p class="mut">${h(x)}</p></div>`).join("")}</div>`)}
 <div class="df2">${card("Foreign investment in defence",table(["Route","Rule"],D.fdi.map(r=>r.map(h))))}${card("Arms control groups and treaties",table(["Body","Covers","India"],D.regimes.map(r=>r.map(h))))}</div>`}

/* ---------- exam ---------- */
function vExam(){
 const pq=D.pre.map(p=>{const a=ans[p.id];return `<article class="card dfc"><div class="mut">Prelims ${p.y}</div><p style="white-space:pre-line">${h(p.q)}</p><div class="dfopt">${Object.entries(p.o).map(([k,v])=>`<button type="button" ${a?"disabled":""} class="${a?(k===p.a?"good":k===a?"bad":""):""}" onclick="defAns('${p.id}','${k}')">(${k}) ${h(v)}${a&&k===p.a?" ✓":a===k?" ✗":""}</button>`).join("")}</div>${a?`<p style="white-space:pre-line"><b>Why</b> ${h(p.e)}</p>${p.un?'<p class="mut">Answer worked out for this app; check the official key.</p>':""}`:""}</article>`}).join("");
 return `${card("What the pattern shows",ul(["Prelims 2026 asked five defence questions in this bank: made-in-India hardware, Mission Sudarshan Chakra, drone swarms, Army corps headquarters and the bomb-disposal standard.","So learn four things for every weapon: type, country of design, place of manufacture, current status.","GS3 comes back to borders, maritime security, drones and technology. GS4 asked arms-export case studies in 2020 and 2026."]))}
 ${card("Traps to revise",table(["Pair","Difference"],D.traps.map(r=>[`<b>${h(r[0])}</b>`,h(r[1])])))}
 <h3 class="dfh">Mains answer frames</h3><div class="df2">${D.frames.map(f=>card(h(f[0]),`<ol>${f[1].map(x=>`<li>${h(x)}</li>`).join("")}</ol><p class="mut">${h(f[2])}</p>`)).join("")}</div>
 ${card("Mains questions asked",D.mains.map(m=>`<details><summary><b>${m.p} ${m.y}</b> · ${m.m} marks · ${h(m.q.slice(0,110))}${m.q.length>110?"…":""}</summary><p style="white-space:pre-line">${h(m.q)}</p></details>`).join(""))}
 <h3 class="dfh">Prelims questions asked</h3><div class="df2">${pq}</div>
 ${card("Sources used for this tab",`<ul>${D.links.map(l=>`<li><a href="${h(l[2])}" target="_blank" rel="noopener">${h(l[1])}</a></li>`).join("")}</ul>`)}`}

const CSS=`#def{width:0;min-width:100%}@media(max-width:860px){.app:has(#def:not(.hide)){grid-template-columns:minmax(0,1fr)}}#def .wrap{width:0;min-width:100%;overflow-x:auto}#def .wrap table{min-width:min(100%,520px)}#def .dfc{margin-bottom:14px}#def h3{margin:0 0 8px}#def h4{margin:12px 0 6px}#def article h4{margin:0 0 4px}#def .dfh{margin:22px 0 8px}#def ul,#def ol{margin:4px 0;padding-left:20px}#def table td,#def table th{text-align:left;vertical-align:top}
#def .df2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px;margin-bottom:14px;align-items:start}#def .df3{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;margin:10px 0 14px;align-items:start}#def .df2>.card,#def .df3>.card{margin:0;min-width:0}#def .df2>div,#def .df3>div{min-width:0}
#def .dfbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 10px}#def .dfbar .seg{flex-wrap:wrap;max-width:100%}#def .dfq,#def select{padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card)}#def .dfq{width:min(100%,340px)}#def select{width:auto;max-width:100%}
#def .dfs{font-size:.68rem;font-weight:500;padding:1px 7px;border-radius:99px;border:1px solid var(--line);color:var(--mut);white-space:nowrap}#def .dfs.ok{color:var(--text)}
#def .dfkey{display:flex;gap:6px 16px;flex-wrap:wrap;font-size:.8rem}#def .dfkey i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}
#def .dfl{display:grid;grid-template-columns:130px 1fr;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}#def .dfl>div{display:flex;flex-wrap:wrap;gap:8px}#def .dfb{border:1px solid var(--line);background:var(--soft);border-radius:9px;padding:7px 12px;cursor:pointer;font-weight:600;text-align:left}#def .dfb:hover{border-color:var(--acc)}#def .dfb small{display:block;font-weight:400;color:var(--mut)}@media(max-width:640px){#def .dfl{grid-template-columns:1fr}}
#def .dff{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}#def .dff div{background:var(--soft);border-radius:9px;padding:6px 11px;font-size:.88rem}#def .dff b{color:var(--acc);margin-right:7px}
#def .dft{background:var(--soft);border-radius:8px;padding:7px 10px;font-size:.88rem}#def .dfo p,#def .dfw p{margin:6px 0}#def .dfo.hl{outline:2px solid var(--acc)}
#def .dfw{border-left:5px solid var(--k);font-size:.92rem}#def .dfw dl{display:grid;grid-template-columns:70px 1fr;gap:3px 10px;margin:8px 0}#def dt{color:var(--mut)}#def dd{margin:0}#def .dfor{font-weight:600}#def .dfrev{width:100%;margin:8px 0;padding:12px;border:1px dashed var(--line);border-radius:9px;background:var(--soft);cursor:pointer}
#def .dfjump{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}#def .dfjump button{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:5px 12px;cursor:pointer;font-size:.84rem}
#def .dfm{display:grid;grid-template-columns:minmax(0,3fr) minmax(230px,2fr);gap:14px;align-items:start}#def .dfside{position:sticky;top:10px;max-height:90vh;overflow:auto}#def .dfp{cursor:pointer}@media(max-width:800px){#def .dfm{grid-template-columns:1fr}#def .dfside{position:static}}
#def .dfst{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:14px}#def .dfst .card{display:flex;flex-direction:column;gap:3px;align-items:flex-start;margin:0}#def .dfst .card>b{font-size:1.3rem}
#def .dfch>div{display:grid;grid-template-columns:62px 1fr 76px;gap:10px;align-items:center;padding:4px 0}#def .dfch>div:hover{background:var(--soft)}#def .dfch .tr{height:14px}#def .dfch i{display:block;height:100%;background:var(--acc);border-radius:0 4px 4px 0}#def .dfch b{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
#def .dftl{list-style:none;padding:0;margin:0}#def .dftl li{display:grid;grid-template-columns:80px 1fr;gap:12px;padding:7px 0;border-top:1px solid var(--line)}
#def .dfopt{display:grid;gap:6px}#def .dfopt button{text-align:left;border:1px solid var(--line);background:var(--card);border-radius:8px;padding:7px 10px;cursor:pointer}#def .dfopt .good{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,var(--card))}#def .dfopt .bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,var(--card))}#def details{padding:6px 0;border-top:1px solid var(--line)}#def summary{cursor:pointer}`;
const V={def_org:vOrg,def_sys:vSys,def_wpn:vWpn,def_mk:vMk,def_prod:vProd,def_rules:vRules,def_exam:vExam};let last="";
window.defView=async function(){await load();const r=document.getElementById("def");
 if(!document.getElementById("defcss")){const s=document.createElement("style");s.id="defcss";s.textContent=CSS;document.head.appendChild(s)}
 if(!D){r.innerHTML='<div class="card empty"><h3>Defence data did not load</h3><p class="mut">Run: python -X utf8 tools/defence/build.py, then reload the page.</p></div>';return}
 if(last!==TAB){q="";last=TAB}r.innerHTML=(V[TAB]||vOrg)()};
window.defQ=v=>{q=v;const p=document.getElementById("dfq").selectionStart;defView().then(()=>{const e=document.getElementById("dfq");if(e){e.focus();try{e.setSelectionRange(p,p)}catch(x){}}})};
window.defSvc=v=>{svc=v;defView()};window.defOrg=v=>{org=v;defView()};window.defGrp=v=>{grp=v==="All types"?"":v;defView()};
window.defRecall=v=>{recall=v;shown=new Set();defView()};window.defShow=id=>{shown.add(id);defView()};
window.defPin=c=>{pin=c;defView()};window.defAns=(i,k)=>{ans[i]=k;defView()};
window.defJump=id=>document.getElementById(id)?.scrollIntoView({behavior:"smooth"});
window.defGo=n=>{const e=document.getElementById("o-"+n.replace(/\W+/g,"-"));if(e){e.scrollIntoView({behavior:"smooth",block:"center"});e.classList.add("hl");setTimeout(()=>e.classList.remove("hl"),2000)}};
})();
