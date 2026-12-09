// In-memory stand-in for MongoDB so the API can be smoke-tested without a database.
const Module=require("module");const D="/home/claude/upsc-mains-prep/";
let docs=["gs1","gs2","gs3","gs4"].flatMap(p=>require(D+"data/"+p+".json")).map(q=>({...q,bookmarked:false,status:"todo",note:"",answers:[]}));
const match=(d,f)=>Object.entries(f).every(([k,v])=>v instanceof RegExp?v.test(d[k]):Array.isArray(d[k])?d[k].includes(v):d[k]===v);
const chain=get=>{const o={sort(s){o._s=s;return o},select(){return o},lean(){return o},then(r,j){let a=get();if(o._s)a=a.slice().sort((x,y)=>{for(const[k,dir]of Object.entries(o._s)){if(x[k]!==y[k])return(x[k]>y[k]?1:-1)*dir}return 0});return Promise.resolve(a.map(x=>({...x}))).then(r,j)}};return o};
const Q={find:f=>chain(()=>docs.filter(d=>match(d,f||{}))),countDocuments:async()=>docs.length,
 findOne:f=>{const o=chain(()=>docs.filter(d=>match(d,f)));const t=o.then;o.then=(r,j)=>t.call(o,a=>r(a[0]||null),j);return o},
 findOneAndUpdate:(f,u)=>{const d=docs.find(d=>match(d,f));const p=Promise.resolve(d?(()=>{if(u.$set)Object.assign(d,u.$set);if(u.$push)Object.entries(u.$push).forEach(([k,v])=>d[k].push(v));return{...d}})():null);p.select=()=>p;return p}};
let prog=[];const SP={find:f=>{const o=chain(()=>prog.filter(d=>match(d,f||{})));return o},
 findOneAndUpdate:async(f,u)=>{let d=prog.find(d=>d.unit===f.unit);if(!d){d={unit:f.unit,status:"todo",note:""};prog.push(d)}Object.assign(d,u.$set);return{...d}}};
const orig=Module._load;Module._load=function(r,...a){if(r==="./models")return{Question:Q,SyllabusProgress:SP};if(r==="mongoose")return{connect:async()=>{},connection:{readyState:1}};return orig.call(this,r,...a)};
process.chdir(D);process.env.PORT=3111;require(D+"server.js");
