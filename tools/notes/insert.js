const fs=require("fs");
const go=(f,add,extraSrc,ren)=>{let s=fs.readFileSync(f,"utf8");const m='<h3><span class="n">11</span>';if(s.split(m).length!==2)throw f;
s=s.replace(m,fs.readFileSync(add,"utf8")+"\n"+m);if(ren){if(!s.includes(ren[0]))throw "ren";s=s.replace(ren[0],ren[1])}
const k=s.lastIndexOf("</a>.");s=s.slice(0,k)+"</a> · "+extraSrc+s.slice(k+4);fs.writeFileSync(f,s)};
go("public/notes/gs3/msp-buffer.html","tools/notes/add_msp.html",
`<a href="https://www.wto.org/english/thewto_e/minist_e/mc14_e/briefing_notes_e/agriculture_e.htm" target="_blank">WTO: MC14 agriculture</a> · <a href="https://www.weforum.org/stories/2026/04/mc14-yaounde-wto-trade/" target="_blank">WEF: MC14 outcome</a> · <a href="https://www.globalhungerindex.org/India.html" target="_blank">GHI: India</a> · <a href="https://india.un.org/en/node/301406" target="_blank">UN India: SOFI 2025</a> · <a href="https://www.pmindia.gov.in/en/news_updates/cabinet-approves-national-mission-on-edible-oils-oilseeds-nmeo-oilseeds-for-2024-25-to-2030-31/?comment=disable" target="_blank">NMEO-Oilseeds</a> · <a href="https://www.pmindia.gov.in/en/news_updates/cabinet-approves-the-pm-dhan-dhaanya-krishi-yojana" target="_blank">PM Dhan-Dhaanya</a> · <a href="https://www.ibef.org/news/cabinet-approves-continuation-of-the-pm-kisan-scheme-from-2026-27-to-2030-31-with-a-financial-outlay-of-us-33-billion" target="_blank">PM-KISAN extension</a>.`,
['Committees and reports (quote one per answer)','Indian committees and reports (quote one per answer)']);
go("public/notes/gs3/irrigation.html","tools/notes/add_irr.html",
`<a href="https://sdgs.un.org/conferences/water2026" target="_blank">UN 2026 Water Conference</a> · <a href="https://www.preventionweb.net/quick/101090" target="_blank">WWDR 2026</a> · <a href="https://www.drishtiias.com/daily-updates/daily-news-analysis/cabinet-extends-jal-jeevan-mission-till-2028/print_manually" target="_blank">JJM extension 2028</a>.`);
console.log("ok");
