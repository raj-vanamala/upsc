// usage: node tools/prelims/groups/dump_type.js <type> [from] [to]  -> compact UPSC CSE questions of one group type
const d=require("../../../public/data/groups.json");const [t,a=0,b=999]=process.argv.slice(2);
fetch("http://localhost:3000/api/prelims/questions?exam=UPSC%20CSE&limit=2000").then(r=>r.json()).then(r=>{
 const L=r.questions.filter(q=>d.q[q.qid]&&d.q[q.qid][3].some(e=>e.startsWith(t+":"))).sort((x,y)=>y.year-x.year||x.qid.localeCompare(y.qid));
 console.log("total",L.length);L.slice(+a,+b).forEach((q,i)=>console.log(`${+a+i}) ${q.year%100} ${q.stem.replace(/\s+/g," ").slice(0,230)} [${Object.values(q.options).join("|").replace(/\s+/g," ").slice(0,90)}] =${q.answer}`))});
