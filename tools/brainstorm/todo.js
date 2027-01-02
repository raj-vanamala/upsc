// node tools/brainstorm/todo.js gs2 ["topic text"]  -> questions still without a guide
const fs=require("fs"),path=require("path"),r=path.join(__dirname,"..","..");const [p,t]=process.argv.slice(2);
const d=JSON.parse(fs.readFileSync(path.join(r,"data",p+".json"),"utf8")),a=Array.isArray(d)?d:Object.values(d).find(Array.isArray);
const f=path.join(r,"public","data","brainstorm",p+".json"),done=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,"utf8")):{};
const left=a.filter(q=>!done[q.qid]);
if(!t){const c={};left.forEach(q=>c[q.topic]=(c[q.topic]||0)+1);Object.entries(c).sort((x,y)=>y[1]-x[1]).forEach(([k,n])=>console.log(n,k));console.log("LEFT",left.length,"of",a.length)}
else left.filter(q=>q.topic.includes(t)).sort((x,y)=>y.year-x.year).forEach(q=>console.log(q.qid,q.marks+"M",q.text.replace(/\n/g," ")));
