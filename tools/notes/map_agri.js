const q=require("../../data/gs3.json");
const secs=["Agriculture & Cropping Patterns","Farm Subsidies, MSP & PDS","Food Processing Industries","Land Reforms"];
const rules=[
["agri-transformation",/revolution|food scarcity|Technology Missions/i],
["millets",/millet/i],
["irrigation",/irrigat|water-use|watershed/i],
["ifs-sustainable",/Integrated Farming|allelopathy/i],
["cropping-diversification",/cropping pattern|diversification|rice-wheat|high value crops|rice and wheat yield|National Horticulture/i],
["digital-agri",/e-Technology|Digital India/i],
["agri-marketing",/APMC|transport and marketing|agri-produce marketing|upstream and downstream/i],
["credit-insurance",/credit|crop insurance/i],
["msp-buffer",/Minimum Support Price|buffer stock/i],
["subsidies-dbt-wto",/subsid|Direct Benefit/i],
["pds-nfsa",/Public Distribution|Food Security|food grain distribution/i],
["livestock-allied",/Livestock|pink revolution/i],
["supply-chain",/supply chain|supermarket|biotechnology|perishable/i],
["food-processing",/food processing|processing unit/i],
["land-reforms",/land reform|land holding|Land Acquisition|land ceiling/i]];
const out={};const un=[];
for(const x of q.filter(x=>secs.includes(x.section))){const r=rules.find(r=>r[1].test(x.text));if(!r){un.push(x.qid);continue}(out[r[0]]=out[r[0]]||[]).push(x.qid)}
for(const k in out)console.log(k,out[k].length,out[k].join(","));console.log("UNMAPPED",un);
require("fs").writeFileSync(__dirname+"/agri_map.json",JSON.stringify(out,null,1));
