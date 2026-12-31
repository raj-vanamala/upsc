/* Shared archive state for the Milestones, Judgments, Reports and Down To Earth tabs.
   Saved in MongoDB through /api/archive/:scope; localStorage is a cache and an offline queue. */
(function(){
const OLD={ms:"ms_archived_v1",jr:"jr_archived_v1",rp:"rp_archived_v1"};
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||"[]")}catch(e){return[]}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const J=async(u,o)=>{const r=await fetch(u,{headers:{"Content-Type":"application/json"},...o});if(!r.ok)throw new Error("http "+r.status);return r.json()};
const lk=s=>"arc_"+s,pk=s=>"arc_pending_"+s;
async function flush(s){let p=rd(pk(s));if(!p.length)return;
 for(const op of p)await J("/api/archive/"+s,{method:"PUT",body:JSON.stringify({id:op.id,archived:op.a})});
 wr(pk(s),[])}
window.Arc={
 async load(s){
  const mk="arc_migrated_"+s;
  if(!localStorage.getItem(mk)){const old=rd(OLD[s]);if(old.length)wr(pk(s),rd(pk(s)).concat(old.map(id=>({id,a:true}))));try{localStorage.setItem(mk,"1")}catch(e){}}
  try{await flush(s);const d=await J("/api/archive/"+s);wr(lk(s),d.ids);return new Set(d.ids)}
  catch(e){const ids=new Set(rd(lk(s)));rd(pk(s)).forEach(op=>op.a?ids.add(op.id):ids.delete(op.id));return ids}},
 save(s,set,id,on){wr(lk(s),[...set]);wr(pk(s),rd(pk(s)).concat([{id,a:on}]));flush(s).catch(()=>{})}
};
})();
