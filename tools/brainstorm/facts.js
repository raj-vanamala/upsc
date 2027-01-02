// node tools/brainstorm/facts.js gs2 <note> [sections, default 2,3,7,8]  -> plain text of chosen note sections
const fs=require("fs"),path=require("path");const [p,n,s="2,3,7,8"]=process.argv.slice(2);
const h=fs.readFileSync(path.join(__dirname,"..","..","public","notes",p,n+".html"),"utf8");
h.split(/(?=<h3)/).forEach(x=>{const t=x.replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();const m=t.match(/^(\d+)/);if(m&&s.split(",").includes(m[1]))console.log(t+"\n")});
