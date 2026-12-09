const j=require("../../public/data/gs2_structure.json");const t=process.argv[2];
j.questions.filter(q=>q.topic===t).sort((a,b)=>b.year-a.year).forEach(q=>console.log(q.year,q.qid.split("-")[2],q.marks,q.directive,"|",q.text));
const tp=j.topics[t]||{};for(const k of ["pat","arts","cases","comm","data"]) if(tp[k]) console.log("\n#"+k+": "+JSON.stringify(tp[k]));
