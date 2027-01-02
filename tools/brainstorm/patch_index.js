// Wires brainstorm.js into index.html. Safe to re-run.
const fs=require("fs"),f="public/index.html";let s=fs.readFileSync(f,"utf8");
if(s.includes("brainstorm.js")){console.log("already patched");process.exit()}
fs.writeFileSync(f+".bak_bs",s);
const rep=(a,b)=>{if(s.split(a).length!==2)throw new Error("anchor not unique: "+a);s=s.replace(a,()=>b)};
rep('<script src="reports.js" defer>','<script src="brainstorm.js?v=20270101d" defer></script>\n<script src="reports.js" defer>');
rep('if(window.DW)await DW.load();\n','if(window.DW)await DW.load();if(window.BS)await BS.load(P);\n');
rep('onclick="clearBank()">Clear filters</button></div>${','onclick="const w=window.WQ;clearBank();if(w)bankUI()">Clear filters</button></div>${window.BS&&BS.count(P)&&!window.WQ?`<p style="margin:0 0 8px"><button class="btn g" onclick="BS.ready(P)">💡 Show ${BS.count(P)} questions with a brainstorm guide</button></p>`:""}${');
rep('onclick="clearBank();return false">show all','onclick="clearBank();bankUI();return false">show all');
rep(' <div>${esc(q.text)}</div><div style="margin-top:6px">',' <div class="qx" role="button" tabindex="0" title="Brainstorm this question" onclick="BS.open(\'${q.qid}\')" onkeydown="if(event.key===\'Enter\')BS.open(\'${q.qid}\')">${esc(q.text)}</div><div style="margin-top:6px">');
rep('<div class="acts"><button class="btn g" onclick="patch(\'${q.qid}\',{bookmarked:','<div class="acts">${window.BS&&BS.has(q.qid)?`<button class="btn" onclick="BS.open(\'${q.qid}\')">💡 Brainstorm</button>`:""}<button class="btn g" onclick="patch(\'${q.qid}\',{bookmarked:');
fs.writeFileSync(f,s);console.log("patched");
