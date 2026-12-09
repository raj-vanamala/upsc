/* ---------- Overview: one screen for "what matters, in what order" (replaces Syllabus weightage + Dashboard) ---------- */
let NMAP={};/* paper -> {section: [{id,title}]} links syllabus units to note topics */
async function noteMap(){if(NMAP[P])return NMAP[P];NMAP[P]={};
 try{const ix=await (await fetch("/data/notes_index.json?v="+Date.now())).json();const pp=ix.papers.find(x=>x.paper===P);if(!pp)return NMAP[P];
  if(!BANKALL||BANKP!==P)await fetchBank();const sec=Object.fromEntries(BANKALL.map(q=>[q.qid,q.section]));
  pp.subjects.forEach(s=>s.themes.forEach(t=>t.topics.forEach(x=>{if(x.status!=="done")return;const c={};x.pyqs.forEach(id=>{const k=sec[id];if(k)c[k]=(c[k]||0)+1});
   Object.entries(c).forEach(([k,n])=>{(NMAP[P][k]=NMAP[P][k]||[]).push({id:x.id,title:x.title,n})})})));
  Object.values(NMAP[P]).forEach(a=>a.sort((x,y)=>y.n-x.n))}catch(e){}
 return NMAP[P]}
function goNote(id){try{history.replaceState(null,"","#notes?topic="+id)}catch(e){}show("notes")}
const ARW={up:"▲",down:"▼",flat:"●","–":"–"};
async function sylView(){const S=SY,T=S.totals,have=T.questions>0;
 if(SORT==="syllabus"||SORT==="weight"){}else SORT="weight";
 const NM=have?await noteMap():{};
 const units=S.subjects.flatMap(s=>s.units.map(u=>({...u,subj:s.name})));
 const done=units.filter(u=>u.status==="done"||u.status==="revised").length;
 const prog=A&&A.progress?Object.fromEntries(A.progress.map(p=>[p.s,p.n])):{};
 const mx=Math.max(1,...units.map(u=>u.sharePct||0));
 let h=`<div class="ov-k">
  <div><b>${have?f1(T.perYear):"–"}</b><span>questions per paper</span></div>
  <div><b>${have?f1(T.marks/T.years):"–"}</b><span>marks per paper (of ${S.maxMarks})</span></div>
  <div><b>${have?T.questions:"–"}</b><span>PYQs · ${have?T.from+"–"+T.to:"none yet"}</span></div>
  <div><b>${done}/${units.length}</b><span>syllabus units done${have?` · ${prog.done||0} PYQs done`:""}</span><div class="prog"><i style="width:${100*done/units.length}%"></i></div></div></div>`;
 if(!have){h+=`<div class="note">No PYQs for ${P} yet. The syllabus units below are ready to track.</div>`}
 else h+=`<div class="card sp"><div class="ov-h"><h3>Where the marks are</h3><span class="mut">share of marks, ${T.from}–${T.to}</span></div>
  <div class="stack">${S.subjects.map(s=>`<i title="${esc(s.name)} ${s.sharePct}%" style="width:${s.sharePct}%;background:${bc(s.name)}"></i>`).join("")}</div>
  <div class="ov-sub">${S.subjects.slice().sort((a,b)=>b.marks-a.marks).map(s=>{const r=s.recentPerYear,a=s.perYear,tr=r>a*1.15?"up":r<a*0.85?"down":"flat";
   return `<div><i style="background:${bc(s.name)}"></i><b>${esc(s.name)}</b><span>${s.sharePct}%</span><span class="mut">${f1(s.perYear)} Qs/paper</span><span class="tr-${tr}">${ARW[tr]} ${f1(r)} recently</span></div>`}).join("")}</div></div>`;
 /* study order */
 const list=SORT==="weight"?units.slice().sort((a,b)=>(b.marks||0)-(a.marks||0)):units;
 h+=`<div class="card sp"><div class="ov-h"><h3>Study order</h3><span class="seg"><button class="${SORT==="weight"?"on":""}" onclick="SORT='weight';sylView()">Highest weight first</button><button class="${SORT==="syllabus"?"on":""}" onclick="SORT='syllabus';sylView()">Syllabus order</button></span></div>
  <p class="mut" style="margin:2px 0 10px;font-size:.84rem">Click a unit for its official syllabus text and year-by-year hits. Jump straight to its notes or its PYQs.</p>
  <div class="wrap"><table class="ov-t"><thead><tr><th>#</th><th>Syllabus unit</th><th>Weight</th><th>Qs / paper (last 5 yrs)</th><th>Trend</th><th>Last asked</th><th>Status</th><th>Go to</th></tr></thead><tbody>
  ${list.map((u,i)=>{const tr=TR[u.trend]||TR["–"],nt=NM[u.section]||[],id=u.id;
   return `<tr class="u" onclick="det('${id}')"><td class="mut">${i+1}</td><td><b>${esc(u.title)}</b>${SORT==="weight"?`<div class="mut" style="font-size:.74rem;color:${bc(u.subj)}">${esc(u.subj)}</div>`:""}</td>
   <td>${have?`<div class="shr"><span class="t"><i style="width:${100*(u.sharePct||0)/mx}%;background:${bc(u.subj)}"></i></span><span>${f1(u.sharePct)}%</span></div>`:"–"}</td>
   <td>${have?f1(u.recentPerYear):"–"}</td><td class="${tr[1]}">${have?tr[0]:"–"}</td><td>${u.lastAsked||"–"}</td>
   <td onclick="event.stopPropagation()"><select onchange="setUnit('${id}',{status:this.value})">${["todo","reading","done","revised"].map(s=>`<option ${u.status===s?"selected":""}>${s}</option>`).join("")}</select></td>
   <td onclick="event.stopPropagation()" class="ov-go">${nt.slice(0,2).map(x=>`<button class="btn g" title="${esc(x.title)}" onclick="goNote('${x.id}')">Notes${nt.length>1?": "+esc(x.title.split(/[:,(]/)[0].slice(0,22)):""}</button>`).join("")}${have&&u.questions?`<button class="btn g" onclick="openBank('${esc(u.section)}')">PYQs (${u.questions})</button>`:""}</td></tr>
   <tr class="det hide" id="d-${id}"><td colspan="8"><div class="mut" style="font-size:.72rem;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Official syllabus text${u.ref?" · "+esc(u.ref):""}</div><div class="official">${esc(u.syllabus)}</div>
   ${have&&SY.totals.from?`<div class="yrs">${yearStrip(u)}</div>`:""}
   <div class="acts"><input type="text" style="flex:1;min-width:200px" placeholder="Your note for this unit (sources, revision plan)…" value="${esc(u.note)}" onchange="setUnit('${id}',{note:this.value})"></div></td></tr>`}).join("")}</tbody></table></div></div>`;
 /* when and how it is asked */
 if(have&&A&&A.byYear){const bmx=Math.max(1,...A.byYear.flatMap(r=>Object.values(r.blocks)));
  h+=`<div class="grid g2 sp"><div class="card"><div class="ov-h"><h3>When it is asked</h3><span class="mut">questions per subject per year</span></div><div class="wrap"><table><tr><th></th>${A.byYear.map(r=>`<th style="text-align:center">${String(r.year).slice(2)}</th>`).join("")}</tr>
   ${A.blockSummary.map(b=>`<tr><td style="color:${bc(b.block)};white-space:nowrap">${esc(b.block)}</td>${A.byYear.map(r=>{const v=r.blocks[b.block]||0;return`<td style="text-align:center"><div class="hm" style="background:rgba(47,95,208,${.08+.92*v/bmx})">${v||""}</div></td>`}).join("")}</tr>`).join("")}</table></div></div>
   <div class="card"><div class="ov-h"><h3>How it is asked</h3><span class="mut">task words across all PYQs</span></div>${bars(A.directives.slice(0,8))}</div></div>`}
 if(S.unmapped.length)h+=`<div class="note">${S.unmapped.map(u=>esc(u.section)+" ("+u.questions+")").join(", ")} not mapped to a syllabus unit.</div>`;
 $("#syl").innerHTML=h}
