// node tools/prelims/groups/build_tested.js  -> public/data/tested.json
const fs=require("fs"),path=require("path");const root=path.join(__dirname,"../../..");
const G=require(path.join(root,"public/data/groups.json")),T=require(path.join(root,"public/data/traps.json")),spec=require("./tested_spec");
const D=Object.fromEntries(Object.values(T.questions).map(x=>[x.qid,x]));
const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n);
fetch("http://localhost:3000/api/prelims/questions?exam=UPSC%20CSE&limit=2000").then(r=>r.json()).then(r=>{const out={};
for(const [type,S] of Object.entries(spec)){
 const L=r.questions.filter(q=>G.q[q.qid]&&G.q[q.qid][3].some(e=>e.startsWith(type+":"))).sort((x,y)=>y.year-x.year||x.qid.localeCompare(y.qid));
 const used=new Set();
 const angles=S.angles.map(([name,idx,tested,learn])=>{const qs=idx.map(i=>{if(used.has(i)||!L[i])throw new Error(type+" bad index "+i);used.add(i);return L[i]});
  const traps={};qs.forEach(q=>Object.entries(D[q.qid]?.s||{}).forEach(([k,[c]])=>{if(c!=="ok"&&!/^[a-d]$/.test(k))traps[c]=(traps[c]||0)+1}));
  return{name,tested,learn,n:qs.length,recent:qs.filter(q=>q.year>=2022).length,traps:top(traps,3).map(([c,n])=>[T.taxonomy.traps[c]?.label||c,n]),
   q:qs.sort((a,b)=>b.year-a.year).map(q=>({id:q.qid,y:q.year,s:q.stem.replace(/\s+/g," ").slice(0,140)}))}}).sort((a,b)=>b.n-a.n);
 const rel=angles.flatMap(a=>a.q.map(q=>q.id)),fmt={},items={};
 rel.forEach(id=>{const f=D[id]?.fmt||"other";fmt[f]=(fmt[f]||0)+1;G.q[id][3].filter(e=>e.startsWith(type+":")).forEach(e=>{const l=G.ents[e].l;items[l]=items[l]||[];items[l].push(G.q[id][1])})});
 out[type]={checklist:S.checklist,total:L.length,used:rel.length,angles,fmt:top(fmt,4),items:Object.entries(items).sort((a,b)=>b[1].length-a[1].length).slice(0,12).map(([l,y])=>[l,y.length,[...new Set(y)].sort((a,b)=>b-a).slice(0,5)])};
 console.log(type,"total",L.length,"tagged",rel.length,angles.map(a=>a.name+":"+a.n).join(" | "));
}
fs.writeFileSync(path.join(root,"public/data/tested.json"),JSON.stringify(out));});
