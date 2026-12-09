// Notes becomes a tab inside each paper (GS2, GS3...) instead of a separate sidebar entry
const fs=require("fs"),p=require("path");const R=p.join(__dirname,"..","..","public");
const rep=(f,a,b)=>{let h=fs.readFileSync(p.join(R,f),"utf8");if(!h.includes(a))throw new Error(f+" missing: "+a.slice(0,70));fs.writeFileSync(p.join(R,f),h.replace(a,b))};
// index.html
rep("index.html",'const TABS=[["syl","Syllabus weightage"],["dash","Dashboard"],["bank","PYQ bank"]];',
 'const TABS=[["syl","Syllabus weightage"],["dash","Dashboard"],["bank","PYQ bank"],["notes","Notes"]];\nconst NOTE_PAPERS=["GS2","GS3"];/* papers that have topic notes */');
rep("index.html",'if(location.hash.startsWith("#notes")){if(P==="PRE")P="GS3";TAB="notes"}','if(location.hash.startsWith("#notes")){if(P==="PRE"||!NOTE_PAPERS.includes(P))P="GS2";TAB="notes"}');
rep("index.html",'onclick="setPaper(\'${o.paper}\')"','onclick="setPaper(\'${o.paper}\')"');
rep("index.html",'<button class="nav ${o.paper===P&&TAB!=="over"&&TAB!=="kw"&&TAB!=="notes"&&TAB!=="ans"?"on":""}"','<button class="nav ${o.paper===P&&TAB!=="over"&&TAB!=="kw"&&TAB!=="ans"?"on":""}"');
rep("index.html","`<div class=\"grp\">Mains · Notes</div><button class=\"nav ${TAB===\"notes\"?\"on\":\"\"}\" onclick=\"show('notes')\"><b>Notes</b><span>Topic notes · multidimensional</span></button>`+","");
rep("index.html",'if(TAB==="notes"){$("#ttl").textContent="Mains Notes";$("#sub").textContent="Pick a topic, read it in order: understand, analyse, policy, write, practise";$("#tabs").classList.add("hide");return}','');
rep("index.html",'$("#tabs").innerHTML=TABS.map(','$("#tabs").innerHTML=TABS.filter(([k])=>k!=="notes"||NOTE_PAPERS.includes(P)).map(');
rep("index.html",'if(TAB==="over"||TAB==="kw"||TAB==="notes"||TAB==="ans")TAB="syl";','if(TAB==="over"||TAB==="kw"||TAB==="ans"||(TAB==="notes"&&!NOTE_PAPERS.includes(p)))TAB="syl";if(TAB==="notes")try{history.replaceState(null,"","#notes")}catch(e){}');
// notes.js: follow the selected paper; no paper tabs; prev/next within the paper
rep("notes.js",'IDX = await (await fetch("/data/notes_index.json?v=" + Date.now())).json(); await qsFor("GS3"); }','IDX = await (await fetch("/data/notes_index.json?v=" + Date.now())).json(); }\n  const cur = (typeof P !== "undefined") ? P : null; if (cur && IDX.papers.some(x => x.paper === cur)) NP = cur;');
rep("notes.js",'if (id && allTopics().some(t => t.id === id)) openTopic(id); else overview();',
 'const tt = id && allTopics().find(t => t.id === id);\n  if (tt && typeof P !== "undefined" && tt.paper !== P && typeof setPaper === "function") { return setPaper(tt.paper); }\n  if (tt) openTopic(id); else overview();');
rep("notes.js",'"#notes" + (NP ? "?paper=" + NP : "")','"#notes"');
{const nf=p.join(R,"notes.js");fs.writeFileSync(nf,fs.readFileSync(nf,"utf8").split(String.fromCharCode(10)).filter(x=>!x.includes("paper=(")).join(String.fromCharCode(10)))}
rep("notes.js",'$("#notes").innerHTML = tabs + how + subs','$("#notes").innerHTML = how + subs');
rep("notes.js",'const tops = allTopics(), i = tops.findIndex(x => x.id === id), t = tops[i]; NP = t.paper;','const all = allTopics(), t = all.find(x => x.id === id); NP = t.paper; const tops = all.filter(x => x.paper === t.paper), i = tops.findIndex(x => x.id === id);');
console.log("patched");
