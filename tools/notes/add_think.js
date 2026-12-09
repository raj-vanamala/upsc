const fs=require("fs");
for(const [f,add] of [["public/notes/gs3/msp-buffer.html","tools/notes/think_msp.html"],["public/notes/gs3/irrigation.html","tools/notes/think_irr.html"]]){
 let s=fs.readFileSync(f,"utf8"); if(s.includes("Exam thinking framework")){console.log("skip",f);continue}
 for(const n of [14,13,12,11]) s=s.replace(`<span class="n">${n}</span>`,`<span class="n">${n+1}</span>`);
 const m='<h3><span class="n">12</span>'; if(s.split(m).length!==2) throw f;
 s=s.replace(m,fs.readFileSync(add,"utf8")+"\n"+m); fs.writeFileSync(f,s);
 console.log(f,(s.match(/<span class="n">\d+<\/span>/g)||[]).map(x=>x.replace(/\D/g,"")).join(" "));}
const j="public/notes.js"; let s=fs.readFileSync(j,"utf8");
const R=(a,b)=>{if(!s.includes(a))throw "missing "+a.slice(0,50);s=s.split(a).join(b)};
R(`  { k: "D", t: "Write the answer", d: "Way forward, ready lines, linkages, likely questions", from: 11, to: 14 },`,
  `  { k: "D", t: "Think fast", d: "Where to start, which dimensions, which skeleton: decided in 60 seconds", from: 11, to: 11 },\n  { k: "E", t: "Write the answer", d: "Way forward, ready lines, linkages, likely questions", from: 12, to: 15 },`);
R(`<div class="np-part" id="part-E"><span class="pl">E</span>`,`<div class="np-part" id="part-F"><span class="pl">F</span>`);
R(`<div class="ph">E · Practise</div><a href="#" data-t="part-E">`,`<div class="ph">F · Practise</div><a href="#" data-t="part-F">`);
R(`<div><b>D · Write</b>Way forward, ready intros and conclusions, likely questions</div>`,`<div><b>D · Think fast</b>Where to start, a dimension mnemonic, the question archetypes, a 60-second routine</div>\n      <div><b>E · Write</b>Way forward, ready intros and conclusions, likely questions</div>`);
R(`.np-plan{`,`/* thinking framework */
.nt .tk-lead{background:var(--accb);border-radius:10px;padding:9px 14px;margin:0 0 6px;font-size:.92rem}
.tk-chain{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 10px}
.tk-chain span{background:var(--card);border:1.5px solid var(--acc);color:var(--text);border-radius:9px;padding:6px 11px;font-size:.84rem;font-weight:600}
.tk-chain i{color:var(--acc);font-style:normal;font-weight:700}
.tk-mn{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin:6px 0}
.tk-mn div{border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-size:.85rem;line-height:1.4;background:var(--card)}
.tk-mn div b{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:var(--acc);color:#fff;font-size:1rem;margin-right:8px;float:left}
.tk-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:6px 0}
.tk-steps div{border:1px solid var(--line);border-top:3px solid var(--ok);border-radius:10px;padding:8px 10px;font-size:.84rem;background:var(--card)}
.tk-steps div b{display:block;color:var(--ok);font-size:.8rem;margin-bottom:2px}
.nt ul.tk-no{list-style:none;padding-left:0}.nt ul.tk-no li{padding-left:24px;position:relative}.nt ul.tk-no li::before{content:"✕";position:absolute;left:4px;color:var(--bad);font-weight:700}
.nt #sec-11{border:2px solid var(--acc)}
.np-plan{`);
fs.writeFileSync(j,s); console.log("notes.js ok");
