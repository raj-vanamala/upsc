/* Demand words tab: words like challenges, limitations, scope, significance, per Mains paper. Data: data/demand_words.json (tools/demand/build.py) */
(function(){
let D=null,MAP=null,open=new Set(),qf="";
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
async function load(){if(D)return D;try{D=await (await fetch("data/demand_words.json?v="+Date.now())).json()}catch(e){D={words:[],papers:{}}}return D}
function map(){if(MAP)return MAP;MAP={};const pp=D.papers[P]||{rows:[]};pp.rows.forEach(r=>r.qids.forEach(q=>(MAP[q]=MAP[q]||[]).push(r.i)));return MAP}
window.DW={
 load:async()=>{await load();MAP=null},
 tags(qid){if(!D)return"";const m=map()[qid];return m?m.map(i=>`<a href="#" class="pill" title="${h(D.words[i].write)}" onclick="DW.go(${i});return false">${h(D.words[i].w)}</a>`).join(""):""},
 go(i){const r=(D.papers[P]||{rows:[]}).rows.find(x=>x.i===i);if(!r)return;window.WQ={set:new Set(r.qids),label:D.words[i].w};show("bank")},
 one(qid){window.WQ={set:new Set([qid]),label:qid};show("bank")},
 tog(i){open.has(i)?open.delete(i):open.add(i);DW.view()},
 find(v){qf=v.toLowerCase();DW.view(true)},
 async view(keep){await load();MAP=null;const root=document.getElementById("dw");const pp=D.papers[P];
  if(!pp){root.innerHTML='<div class="card empty"><h3>No Mains questions for this paper</h3></div>';return}
  const rows=pp.rows.filter(r=>{if(!qf)return true;const w=D.words[r.i];return(w.w+" "+w.meaning+" "+w.write).toLowerCase().includes(qf)});
  const body=rows.map(r=>{const w=D.words[r.i];return `<tr><td><b>${h(w.w)}</b></td><td>${h(w.meaning)}</td><td>${h(w.write)}</td><td style="white-space:nowrap"><a href="#" onclick="DW.go(${r.i});return false" title="Open these questions in the PYQs tab"><b>${r.n}</b> questions</a><br><span class="mut">${r.y[0]}-${r.y[1]}</span> · <a href="#" onclick="DW.tog(${r.i});return false">${open.has(r.i)?"hide":"list"}</a></td></tr>${open.has(r.i)?`<tr><td colspan="4">${r.qids.map(q=>`<a href="#" class="pill" onclick="DW.one('${q}');return false">${h(q.replace(/^[A-Z0-9]+-/,"").replace("-Q"," Q"))}</a>`).join(" ")}</td></tr>`:""}`}).join("");
  const html=`<div class="dv" style="margin-bottom:12px"><input type="text" id="dwq" class="wide" placeholder="Search words, meanings or what to write…" value="${h(qf)}" oninput="DW.find(this.value)"> <span class="mut">${rows.length} words · ${pp.total} ${h(P)} questions scanned</span></div><div class="card"><div class="wrap"><table style="text-align:left"><tr><th>Word</th><th>Meaning</th><th>What to write</th><th>Questions</th></tr>${body||'<tr><td colspan="4" class="mut">No match.</td></tr>'}</table></div></div>`;
  root.innerHTML=html;if(keep){const e=document.getElementById("dwq");if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}}}
};
})();
