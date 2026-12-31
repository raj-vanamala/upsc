/* PSIR 2 > IR tab: month-wise tables, May-Dec 2026. Data: data/psir2_ir.json, built by tools/ir/build.py */
(function(){
let D=null,mon="",typ="",unit="",q="",open=new Set();
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const MN=["","January","February","March","April","May","June","July","August","September","October","November","December"];
const mname=m=>MN[+m.slice(5)]+" "+m.slice(0,4);
const el=()=>document.getElementById("ir");
const CSS="#ir table{min-width:980px;width:100%;table-layout:fixed}#ir td,#ir th{text-align:left;vertical-align:top;white-space:normal;overflow-wrap:break-word}#ir .d{width:92px}#ir .t{width:92px}#ir .e{width:28%}#ir .w{width:19%}#ir .u{width:14%}#ir .p{line-height:1.45}#ir .ti{font-weight:600;display:block;margin-bottom:3px}#ir .fl{color:var(--mut);font-size:.8rem;display:block;margin-top:4px}#ir .src{font-size:.8rem;margin-top:5px}#ir .pq{display:inline-block;margin:0 6px 4px 0;padding:1px 8px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:inherit;cursor:pointer;font-size:.8rem}#ir .pq[aria-expanded=true]{border-color:var(--acc);color:var(--acc)}#ir .pt{font-size:.85rem;margin:2px 0 6px;padding-left:8px;border-left:3px solid var(--acc)}#ir .bar1{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}#ir .bar1 select{width:auto;max-width:290px}#ir .seg{flex-wrap:wrap}#ir h3{margin:0 0 8px}";
async function load(){if(!D){const r=await fetch("data/psir2_ir.json?v="+Date.now());if(!r.ok)throw new Error("HTTP "+r.status);D=await r.json();D.items.forEach(i=>i._s=[i.title,i.what,i.why,i.concept,i.q,i.type,i.when,i.units.join(" "),i.pyq.map(p=>p+" "+D.pyqs[p].t).join(" ")].join(" ").toLowerCase())}return D}
const pass=i=>(!typ||i.type===typ)&&(!unit||i.units.includes(unit))&&q.trim().toLowerCase().split(/\s+/).every(w=>i._s.includes(w));
function row(i){return `<tr><td><b>${h(i.when)}</b></td><td><span class="pill">${h(i.type)}</span></td>
<td class="p"><span class="ti">${h(i.title)}</span>${h(i.what)}${i.flag?`<span class="fl">⚠ ${h(i.flag)}</span>`:""}<div class="src">${i.src.map(s=>`<a href="${h(s[1])}" target="_blank" rel="noopener">${h(s[0])}</a>`).join(" · ")}</div></td>
<td class="p">${h(i.why)}<span class="fl"><b>Use:</b> ${h(i.concept)}</span></td><td class="p">${i.units.map(h).join("<br>")}</td>
<td class="p">${i.pyq.map(p=>{const k=i.id+"|"+p,o=open.has(k);return `<button type="button" class="pq" aria-expanded="${o}" onclick="irP('${k}')">${D.pyqs[p].y} ${h(D.pyqs[p].n)}</button>${o?`<div class="pt">${h(D.pyqs[p].t)}${D.pyqs[p].m?` <span class="mut">(${h(D.pyqs[p].m)} marks)</span>`:""}</div>`:""}`}).join("")}<span class="fl"><b>Practice:</b> ${h(i.q)}</span></td></tr>`}
function body(){const L=D.items.filter(i=>(!mon||i.date.startsWith(mon))&&pass(i)),ms=D.months.filter(m=>L.some(i=>i.date.startsWith(m)));
 const c=document.getElementById("irc");if(c)c.textContent=L.length+(L.length===1?" row":" rows");
 return ms.map(m=>{const R=L.filter(i=>i.date.startsWith(m));return `<div class="card" style="margin-bottom:14px"><h3>${mname(m)} <span class="mut" style="font-weight:400;font-size:.85rem">${R.length}</span></h3><div class="wrap"><table><thead><tr><th class="d">Date</th><th class="t">Type</th><th class="e">What happened</th><th class="w">Why it matters for India / IR</th><th class="u">Syllabus unit</th><th>PYQs and practice question</th></tr></thead><tbody>${R.map(row).join("")}</tbody></table></div></div>`}).join("")||'<div class="card mut">No rows match. Clear the search or filters.</div>'}
const paint=()=>{document.getElementById("irb").innerHTML=body()};
async function view(){const r=el();try{await load()}catch(e){r.innerHTML=`<div class="card empty"><h3>IR data did not load</h3><p class="mut">${h(e.message)}. Run: python -X utf8 tools/ir/build.py</p></div>`;return}
 if(!document.getElementById("ircss")){const s=document.createElement("style");s.id="ircss";s.textContent=CSS;document.head.appendChild(s)}
 const sel=(id,all,a,v,f)=>`<select id="${id}" aria-label="${all}" onchange="${f}(this.value)"><option value="">${all}</option>${a.map(x=>`<option ${x===v?"selected":""}>${h(x)}</option>`).join("")}</select>`;
 r.innerHTML=`<div class="bar1"><span class="seg">${[["","All"],...D.months.map(m=>[m,MN[+m.slice(5)].slice(0,3)])].map(([k,l])=>`<button type="button" class="${mon===k?"on":""}" onclick="irM('${k}')">${l}</button>`).join("")}</span>${sel("irt","All types",D.types,typ,"irT")}${sel("iru","All syllabus units",D.units,unit,"irU")}<input type="text" id="irq" aria-label="Search" placeholder="Search…" value="${h(q)}" oninput="irQ(this.value)" style="width:200px"><span class="mut" id="irc"></span></div><div id="irb"></div>`;paint()}
window.irM=m=>{mon=m;view()};window.irT=v=>{typ=v;paint()};window.irU=v=>{unit=v;paint()};window.irQ=v=>{q=v;paint()};
window.irP=k=>{open.has(k)?open.delete(k):open.add(k);paint()};
window.IR={view};
})();
