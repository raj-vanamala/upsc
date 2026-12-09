// usage: node tools/notes/mark_done.js GS2 parliament [more ids...]  -> status done + file path
const fs=require("fs"),p=require("path");const f=p.join(__dirname,"..","..","public/data/notes_index.json");
const j=JSON.parse(fs.readFileSync(f,"utf8"));const [paper,...ids]=process.argv.slice(2);
const P=j.papers.find(x=>x.paper===paper);let n=0;
P.subjects.forEach(s=>s.themes.forEach(t=>t.topics.forEach(x=>{if(ids.includes(x.id)){x.status="done";x.file="notes/"+paper.toLowerCase()+"/"+x.id+".html";n++;}})));
j.updated=new Date().toISOString().slice(0,10);fs.writeFileSync(f,JSON.stringify(j,null,1));console.log("marked",n);
