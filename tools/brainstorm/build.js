// node tools/brainstorm/build.js  -> public/data/brainstorm/<paper>.json
const fs=require("fs"),path=require("path"),root=path.join(__dirname,"..","..");
const wc=s=>(String(s).match(/\S+/g)||[]).length, out={};let bad=0;const DIR=JSON.parse(fs.readFileSync(path.join(root,"public","data","directives.json"),"utf8")).directives;const err=(q,m)=>{bad++;console.log("ERR",q,m)};
for(const f of fs.readdirSync(path.join(__dirname,"src")).filter(f=>f.endsWith(".js")).sort()){
  const p=f.split("_")[0];const d=JSON.parse(fs.readFileSync(path.join(root,"data",p+".json"),"utf8"));
  const Q=Object.fromEntries((Array.isArray(d)?d:Object.values(d).find(Array.isArray)).map(q=>[q.qid,q]));out[p]=out[p]||{};
  for(const g of require(path.join(__dirname,"src",f))){
    const q=Q[g.qid];if(!q){err(g.qid,"unknown qid");continue} if(out[p][g.qid])err(g.qid,"duplicate");
    const need=(ks)=>ks.forEach(k=>{if(!g[k])err(g.qid,"missing "+k)}),row=(a,n,t)=>a.forEach(x=>{if(x.length!==n||x.some(c=>c===undefined))err(g.qid,"bad "+t+" row: "+x[0])});
    if(g.kind==="essay"){
      need(["read","ask","stand","angles","intro","plan","other","con","boost"]);row(g.ask,2,"ask");row(g.angles,3,"angle");row(g.plan.r,4,"plan");row(g.other.p,2,"other");
      const n=g.plan.r.reduce((a,x)=>a+x[3],0);if(n<1000||n>1200)err(g.qid,"plan words "+n);if(g.plan.r.length<8||g.plan.r.length>12)err(g.qid,g.plan.r.length+" paragraphs");if(g.intro.s.length<2||g.angles.length<7)err(g.qid,"too few intros or angles");
      g.intro.s.forEach(x=>{if(wc(x[1])>110)err(g.qid,"long intro "+x[0]+" "+wc(x[1]))});console.log(g.qid,"essay",n+" words");g.limit=1200;out[p][g.qid]=g;continue}
    if(g.kind==="case"){
      need(["read","dir","people","issues","opts","intro","ans","wf","con","boost"]);row(g.people,3,"people");row(g.issues.v,2,"issue");row(g.opts.r,4,"option");row(g.ans,3,"answer");row(g.wf.p,2,"way forward");
      const nzc=t=>t.toLowerCase().replace(/[^a-z ]/g,"").replace(/ +/g," ");g.dir.forEach(x=>{if(!DIR[x[0]])err(g.qid,"unknown directive "+x[0]);if(x.length!==6||!x[3].length)err(g.qid,"bad dir entry "+x[1]);if(!nzc(q.text).includes(nzc(x[1])))err(g.qid,"words not in question: "+x[1])});
      if(g.opts.r.length<3)err(g.qid,"too few options");const cp=g.ans.flatMap(a=>a[2]);cp.forEach(x=>{if(wc(x)>16)err(g.qid,"long point: "+x)});
      const t=wc(g.intro.s[0][1])+cp.reduce((a,x)=>a+wc(x),0)+g.wf.p.reduce((a,x)=>a+wc(x[1]),0)+wc(g.con.s[0]),l=q.marks>=20?250:150;if(t>l*1.1)err(g.qid,"over length "+t+"/"+l);console.log(g.qid,"case",cp.length+" pts",t+"/"+l);g.words=t;g.limit=l;out[p][g.qid]=g;continue}
    for(const k of ["dir","task","parts","hidden","trap","think","intro","heads","body","spare","wf","con","boost"])if(!g[k])err(g.qid,"missing "+k);
    const nz=t=>t.toLowerCase().replace(/[^a-z ]/g,"");(g.dir||[]).forEach(x=>{if(!DIR[x[0]])err(g.qid,"unknown directive "+x[0]);if(!nz(q.text).includes(nz(x[1])))err(g.qid,"words not in question: "+x[1]);if(x.length!==6||!x[3].length)err(g.qid,"bad dir entry "+x[1])});
    const pts=g.body.flatMap(b=>b[1]),hi=q.marks>10,n=pts.length;
    if(hi?(n<10||n>13):(n<6||n>8))err(g.qid,n+" body points for "+q.marks+"M");
    pts.forEach(x=>{if(wc(x)>16)err(g.qid,"long point: "+x)});
    const total=wc(g.intro.s[0][1])+g.body.reduce((a,b)=>a+wc(b[0]),0)+pts.reduce((a,x)=>a+wc(x),0)+g.wf.p.reduce((a,x)=>a+wc(x[1]),0)+wc(g.con.s[0]);
    const lim=q.marks>=15?250:hi?200:150;if(total>lim*1.1)err(g.qid,"over length "+total+"/"+lim);
    console.log(g.qid,q.marks+"M",n+" pts",total+"/"+lim+" words");g.words=total;g.limit=lim;out[p][g.qid]=g;
  }}
if(bad){console.log(bad+" problem(s), nothing written");process.exit(1)}
for(const p in out)fs.writeFileSync(path.join(root,"public","data","brainstorm",p+".json"),JSON.stringify(out[p]));
