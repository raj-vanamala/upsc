# Builds public/data/dte_revision.json: themes that repeat across months, joined. Run after build.py: python -X utf8 tools/dte/revision.py
# Every number in a step must appear in the linked topic; numbers in now/mix must appear in one of the theme's topics. The build stops otherwise.
import json,os,re
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..")
D=json.load(open(os.path.join(root,"public","data","dte.json"),encoding="utf8"))
TOP={t["id"]:(m["month"],t) for m in D["months"] for t in m["topics"]}
R=[]
def H(g,id,pri,t,steps,now,mix,say,watch=""): R.append(dict(g=g,id=id,pri=pri,t=t,steps=steps,now=now,mix=mix,say=say,watch=watch))
C="Climate"; F="Food and farming"; L="Forests, land and wildlife"; W="Water, air and waste"; E="Energy and minerals"; J="Law, rights and disasters"
H(C,"reports","A","Climate reports: who said what",[
("vital","Indicators of Global Climate Change: human-caused warming was 1.37°C in 2025."),
("overshoot","UNEP overshoot report: 1.5°C will be crossed. Keep the overshoot small and short."),
("planetary","Planetary Health Check: seven of nine planetary boundaries are crossed."),
("egr26","UNEP Emissions Gap Report: cuts of 18% by 2030 and 45% by 2035 are needed."),
("ghgbull","WMO bulletin: carbon dioxide reached 426.8 parts per million in 2025."),
("gcb26","Global Carbon Budget: fossil emissions dip worldwide, but India's rise by 4.4%."),
("ccpi27","Climate Change Performance Index: India fell to 28th.")],
"All reports agree on one point: 1.5°C will be crossed soon. The debate is now about how far and for how long.",
["Carbon budget left for 1.5°C: about 130 billion tonnes (June and September reports) or 150 billion tonnes (Global Carbon Budget). Name the source.","Gas in the air is WMO's bulletin. Gas released in a year is UNEP's gap report.","The performance index is by Germanwatch and the NewClimate Institute, not the UN.","Two UNEP reports: overshoot in September, emissions gap on 21 October."],
"India is third in total emissions but has less than half the world average per person. Use both facts together.","WMO gives its final 2026 temperature figure on 14 January 2027.")
H(C,"nino","B","El Niño and record heat",[
("elnino","El Niño was developing fast. IMD cut its monsoon forecast to 90% of the average."),
("stall","NOAA declared El Niño on 11 June."),
("hottest","August equalled July 2023 as the warmest month on record."),
("wmo26","WMO: 2026 is likely to be one of the four warmest years."),
("elnino27","WMO: the strongest El Niño since records began in 1950. Peak around January 2027.")],
"Near its peak. It is almost certain to last through March 2027.",
["One month or one year above 1.5°C does not break the Paris goal. That is judged over about 20 years.","El Niño is a natural cycle. It adds to global warming but does not cause it.","A positive Indian Ocean Dipole helps the monsoon."],
"A natural cycle now sits on top of a warmer world. So early warning must be joined with long-term adaptation.")
H(C,"talks","B","Climate talks: from Bonn to Antalya",[
("icj","UN General Assembly backed the world court's climate opinion by 141-8. India abstained."),
("finance","Climate finance counted by the OECD reached 136.7 billion dollars in 2024. Low-income countries got only 7%."),
("bonn","Bonn talks ended without agreement on adaptation finance."),
("cop31","COP31 at Antalya failed to adopt its main text. Mitigation talks moved to Bonn in 2027.")],
"Finance and fossil fuels remain the two unsolved questions. The just transition mechanism moved to COP32.",
["Türkiye hosted COP31, but Australia led the negotiations.","Old goal: 100 billion dollars a year. New goal: 300 billion dollars a year by 2035.","An opinion of the world court is not binding."],
"Money came late, and little of it reached the poorest countries. This has hurt trust. Without trust, targets do not rise.")
H(C,"cops","A","Three COPs of 2026: do not mix them",[
("cop17ld","Desertification COP17, Ulaanbaatar, Mongolia (August): money for rangelands, no drought agreement."),
("cop17cbd","Biodiversity COP17, Yerevan, Armenia (October): the Yerevan Pathway."),
("cop31","Climate COP31, Antalya, Türkiye (November): the main text failed.")],
"All three Rio conventions met in one year. Each one fell short on money.",
["Two different COP17s: desertification in Mongolia and biodiversity in Armenia.","Ramsar is not a Rio convention."],
"Climate, land and biodiversity are one crisis handled by three separate treaties. Joint targets and joint finance are the way forward.")
H(C,"carbonmkt","B","India's carbon market grows",[
("carbon","World Bank: India's scheme covers seven sectors and around 490 industries. Steel had no targets yet."),
("steelcarbon","Draft targets for 255 steel units came on 26 June. They were notified on 29 December 2026.")],
"With steel included, 745 units are covered.",
["India sets intensity targets (emissions per unit of output), not a cap on total emissions.","The Bureau of Energy Efficiency runs the scheme. It is under the Ministry of Power."],
"An intensity target lets output grow while each tonne gets cleaner. It fits a developing country, but total emissions can still rise.")
H(F,"drought","A","The 2026 drought, month by month",[
("elnino","Forecast: 90% of the average, with a 60% chance of a deficient season."),
("stall","Monsoon reached Kerala on 4 June, then stalled. June ended 39.8% short."),
("drought","On 13 July, 397 of 741 districts were below normal."),
("augdrought","August rain was 16.3% below average. Karnataka declared drought in 101 taluks."),
("septdrought","Around 52% of India's area was dry or in drought on 16 September."),
("nemonsoon","Season closed at 12.6% below normal."),
("kharif26","Kharif foodgrain: 167.1 million tonnes, lower than last year."),
("rabi27","Rabi area was 7.6% behind on 25 December. Reservoirs were 22.51% below normal.")],
"Southern reservoirs are 49.11% below normal, so the 2027 summer is the next worry.",
["Season deficit: 15% was the figure on 22 September. The final figure is about 13%.","July as a whole was 1% above average, yet many districts stayed dry. National averages hide local drought.","States declare drought, not IMD or the Centre."],
"Drought moved from rain to fields to dams to prices. Policy must act at each stage, not only at the relief stage.",
"Watch the 2027 summer water position and food prices.")
H(F,"hunger","A","Hunger in India: two reports",[
("sofi","UN food report: 9.8% of Indians are undernourished. 35.5% cannot afford a healthy diet."),
("ghi26","Global Hunger Index: India is 100th of 122 countries, score 24.1, 'serious'.")],
"Calorie hunger has fallen. Poor diet and child wasting are the problem now.",
["Child stunting: 32.9% in the UN report and 29.3% in the index. Child wasting: 18.7% and 19%.","The UN report is by five UN bodies. The index is by two private groups from Germany and Ireland.","Undernourishment measures calories. Wasting is low weight for height. Stunting is low height for age."],
"India has moved from a shortage of food to a shortage of nutrition. Ration policy must move from cereals to pulses, eggs, milk and vegetables.")
H(F,"labels","A","Warning labels on packed food",[
("foplabel","The Supreme Court questioned the regulator's delay and reserved its order on 28 September."),
("foplfinal","On 26 November it ordered a stronger draft within 10 weeks, with red hexagon warnings.")],
"The labels are not yet compulsory. Companies get 365 days once the rules are notified.",
["The regulator first proposed star ratings in 2022. The Court case is about warning labels.","Legal basis: the rights to health, food and informed choice under Article 21."],
"A star rating can make poor food look fair. A warning gives a clear signal in a few seconds.","The new draft is due around early February 2027.")
H(F,"jobs","B","Rural jobs law: MGNREGA to VB-G RAM G",[
("vbgramg","Repeal of the 2005 law was notified. Draft rules for the new law came on 22 May."),
("vbstart","The new law began on 1 July 2026 with 125 days of work a year.")],
"Work guarantee is 125 days against 100 earlier, with cost shared 60:40 by the Centre and most states.",
["The 125 days are for a household, not a person.","States must name up to 60 days a year when no work is given. This does not cut the 125 days."],
"More days on paper help only if states can pay their share and wages arrive on time.")
H(L,"land","B","Degraded land: three figures, three meanings",[
("cop17ld","India told Parliament of 0.638 million hectares of man-made land degradation."),
("forest26","FAO: 1.56 billion hectares of land are degraded worldwide."),
("glo3","UNCCD: 1.04 billion hectares of agricultural land are degraded.")],
"Money needed is 355 billion dollars a year. Present spending is 77 billion dollars.",
["1.56 billion hectares is all land. 1.04 billion hectares is only farm and grazing land.","0.638 million hectares is only India's man-made category. It is not the total for India."],
"Land is lost through policy as well as nature: free power, cheap urea and weak land rights.")
H(L,"forests","B","Forests: cut, sick and dying",[
("forestgoals","UN goals report: the world loses a net 4.12 million hectares of forest a year."),
("salborer","1,56,319 sal trees to be felled in Madhya Pradesh because of a beetle."),
("teakdeath","More than 25,000 teak trees died in Betul. Drought and heat are blamed."),
("forest26","Deforestation fell by about 15% in 2025, but just over 7 million hectares were still lost.")],
"Forest loss is slowing, but the 2030 goals are far away.",
["4.12 million hectares is net loss (after new growth). 7 million hectares is the area lost.","Sal in Dindori: a beetle. Teak in Betul: drought and heat, no pest."],
"Forest cover alone hides forest health. Single-species forests fall first to pests and heat.")
H(L,"rights","A","Forest rights and Gram Sabha consent",[
("vanpanchayat","Chhattisgarh: 947,479 claims received, 413,411 rejected. Community claims are stuck."),
("gramsabha","Supreme Court cancelled land acquisition in Sundargarh, as Gram Sabhas had not agreed."),
("fra20","Forest Rights Act at 20: 54,01,561 claims and 25,42,359 titles in the country.")],
"The courts are making consent stronger, but titles still move slowly: 10,45,970 claims are pending.",
["2013 land law: consent of the Gram Sabha. PESA, 1996: consultation.","Fifth Schedule: Scheduled Areas. Sixth Schedule: Tribal Areas in four north-eastern states.","Community forest resource right means the right to manage. It is more than grazing or collecting."],
"Rights on paper need maps, written reasons and a strong Gram Sabha. Consent is the base of development in tribal areas, not a hurdle.")
H(L,"wildlife","B","Wildlife: more animals, more conflict",[
("lions","Eight lions died in Gir from a tick-borne disease."),
("lion891","Lions: 891 in 2025 against 674 in 2020, but all in one region."),
("hec","Kerala: 581 people killed by elephants between 2008 and 2025."),
("lpr26","WWF: monitored wildlife populations fell by 73% on average since 1970."),
("tigercorr","Maharashtra wants to count only 32 listed tiger corridors."),
("tigers26","A tiger escaped near Chennai. Seven tigers died in Bihar's only reserve.")],
"India's large animals are recovering inside parks. The weak link is the land between parks.",
["73% is the average fall in population size. It is not the share of animals or species lost.","Babesia is a protozoan. Canine distemper is a virus.","Corridors are not a protected area category in the Wild Life (Protection) Act."],
"Success in numbers has shifted the problem from saving animals to sharing space. Corridors, quick payment and second homes are the next step.")
H(L,"wetlands","B","Wetlands and Ramsar sites",[
("glaw","Glaw Lake, Arunachal Pradesh: India's 101st Ramsar site."),
("wetmine","Supreme Court: the 10-km mining check covers other wetland reserves too."),
("ramsar103","Sukhna (Chandigarh) and Sauj Jheel (Uttar Pradesh) took the total to 103."),
("wetland26","Green tribunal told Uttar Pradesh to decide on Dhanauri.")],
"India has 103 Ramsar sites. Dhanauri is not one yet.",
["Within 10 km, mining needs permission. It is not a full ban.","Ramsar status does not make a site a protected area by itself.","Glaw Lake is in Lohit district, not Tawang."],
"More sites on the list is not the same as more wetlands saved. Boundaries, water supply and local care decide the result.","Uttar Pradesh must decide on Dhanauri by March 2027.")
H(W,"air","B","Air pollution",[
("air","Satellite study: Bihar and West Bengal are now major particle hotspots."),
("soe","India's share of world air pollution deaths rose to 25.34% in 2023."),
("crackers","Supreme Court allowed only green crackers in Delhi-NCR for two days."),
("delhiair26","Before Diwali, stubble smoke gave 14% of Delhi's particles. Nearby districts gave about 54%."),
("ncapext","Clean Air Programme extended to 31 March 2027.")],
"The programme runs for one more year. A long-term plan is still missing.",
["Transport is 52% of Delhi's own sources, not of all pollution in Delhi.","Green crackers still pollute."],
"Air does not stop at a city border. The next plan must work by airshed and target fine particles.")
H(W,"water","A","Water: under the ground and in the tap",[
("groundwater","Cheap power and free water reward overuse. Cities recover Rs 37 of every Rs 100 spent."),
("gwstatus","Groundwater: 73.14% of units are safe, 10.80% are over-exploited."),
("wash26","WHO: unsafe water and sanitation killed 3,72,327 Indians in 2023."),
("watercon","UN Water Conference, Abu Dhabi: 43.2 billion dollars from the UAE side, but no negotiated agreement.")],
"India uses 60.63% of its usable groundwater. The average hides deep stress in Punjab, Rajasthan and Haryana.",
["Water stress: below 1,700 cubic metres a person. Scarcity: below 1,000.","Over-exploited means use above 100% of the extractable resource."],
"India has to fix price, quality and use of water together. New pipes alone will not do it.")
H(W,"waste","B","Waste: making the polluter pay",[
("swm","New waste rules: four-stream sorting, and collectors get powers to enforce."),
("wastejul","Hazardous waste rules were eased for brine sludge on 16 July."),
("envcomp","Supreme Court: compensation restores damage and comes on top of any penalty."),
("plastcost","Dharamshala recovers only 13-14% of the cost of hard-to-recycle plastic.")],
"The Centre must frame guidelines on compensation. No world plastics treaty exists yet.",
["Compensation restores. Penalty punishes.","Environment Protection Act: Section 5 gives directions, Section 23 delegates powers."],
"The principle is clear in law but weak in cities, where the public still pays for the producer's waste.","The next round of plastics treaty talks is planned for March 2027.")
H(E,"power","A","Power: plenty of solar, not enough storage",[
("grid","Record demand of 270.8 GW on 21 May. 470 GWh of renewable power was wasted in three months."),
("hydro","El Niño cut hydropower, and coal filled the gap."),
("storage","Solar and wind crossed 100 GW in July. Storage was only 7.5 GWh."),
("coalflex","Panel: 151 old coal units could run in two shifts to support solar."),
("gec3","Green Energy Corridor Phase III: about Rs 1,86,405 crore, with 50 GWh of batteries.")],
"The gap is now in wires and batteries, not in solar panels.",
["GW is power. GWh is stored or used energy.","Installed capacity is not the same as electricity produced.","Phase III is for lines within states."],
"India's energy shift will be decided after sunset. Storage, lines and healthy distribution companies matter more than new capacity.")
H(E,"minerals","B","Critical minerals and the ocean floor",[
("minerals","India imports all its lithium, cobalt and nickel."),
("deepsea","Seabed regulator again failed to finish mining rules. 62% of vent molluscs are at risk."),
("energysec","CII-EY: energy security now means minerals, factories and the grid."),
("bbnj","Cabinet approved ratification of the High Seas Treaty on 10 December."),
("critmin","Rs 2,814 crore for lithium and nickel processing plants.")],
"India is acting on both sides: processing at home and rule-making at sea.",
["Seabed mining beyond national waters: International Seabed Authority, Jamaica. High Seas Treaty: marine life there.","The biggest miner and the biggest processor are often different countries."],
"The race for clean energy must not open a new area of damage on the seabed. Recycling and processing should come first.","First meeting of the High Seas Treaty: New York, January 2027.")
H(J,"clearance","A","Green clearances and the Aravalli case",[
("eiabodies","Rules changed on 13 July so that state clearances do not stop when a body's term ends."),
("postfacto","Supreme Court struck down the 2021 memo on after-the-fact clearance."),
("eiafollow","The Court set 30 November as the deadline for the Aravalli panel."),
("sanddsr","Green tribunal set aside the sand survey reports of Basti and Shamli."),
("aravalli26","The panel rejected the 100 metres height test. The Court will study the report.")],
"After-the-fact clearance by office memo is gone. The Aravalli definition is still open.",
["The 2021 memo was struck down. The 2017 notification was upheld as a one-time step.","State authority grants the clearance. The expert committee only recommends."],
"Courts keep repairing what weak procedure allows. Strong study before the project is cheaper than repair after it.","The next Aravalli hearing was noted as 12 January 2027. Check the date.")
H(J,"floods","B","Floods and the Himalaya in a dry year",[
("neflood","Assam and Arunachal had flash floods in a month of low rain."),
("assam","Assam's flood toll reached 78 by 30 July."),
("urbflood","Urban flood programme now covers 18 cities."),
("langtang","A mountain collapse near the Nepal-Tibet border killed over 1,400 people."),
("arnab","Cyclone Arnab hit Andhra Pradesh on 28 October.")],
"A dry year still brought deadly floods, as rain came in short, heavy bursts.",
["Langtang began as a rock and ice avalanche. It was not a typical glacial lake flood.","Mitigation Fund reduces future risk. Response Fund pays for relief.","Death tolls changed daily. Quote them with a date."],
"Drought and flood are now one problem of uneven rain. Plan for both in the same district plan.")
num=lambda s:set(x.rstrip(".,") for x in re.findall(r"\d[\d,]*(?:\.\d+)?",s))
txt=lambda i:" ".join([TOP[i][1][k] for k in ("t","gist","q")]+sum((TOP[i][1][k] for k in ("facts","mains","trap","bg")),[]))
bad=[]
for r in R:
    ids=[i for i,_ in r["steps"]]
    for i,s in r["steps"]:
        if i not in TOP: bad.append((r["id"],"no topic",i)); continue
        x=num(s)-num(txt(i))-set(TOP[i][0].split("-"))
        if x: bad.append((r["id"],i,sorted(x)))
    if any(i not in TOP for i in ids): continue
    allt=num(" ".join(map(txt,ids)))
    x=num(r["now"]+" "+" ".join(r["mix"])+" "+r["say"])-allt
    if x: bad.append((r["id"],"now/mix/say",sorted(x)))
    ms=[TOP[i][0] for i in ids]
    if ms!=sorted(ms): bad.append((r["id"],"months out of order",ms))
if bad: raise SystemExit("STOPPED\n"+"\n".join(map(str,bad)))
out=[]
for r in R:
    py=[];seen=set()
    for i,_ in r["steps"]:
        for p in TOP[i][1]["pyq"]:
            if p["t"] not in seen: seen.add(p["t"]); py.append(p)
    pap=[p for p in ("PRE","GS1","GS2","GS3","GS4","ESS") if any(p in TOP[i][1]["pap"] for i,_ in r["steps"])]
    out.append({**r,"steps":[dict(m=TOP[i][0],id=i,x=s) for i,s in r["steps"]],"pyq":sorted(py,key=lambda p:-p["y"])[:4],"npyq":len(py),"pap":pap})
json.dump({"themes":out},open(os.path.join(root,"public","data","dte_revision.json"),"w",encoding="utf8"),ensure_ascii=False,separators=(",",":"))
print(len(out),"themes;",sum(len(r["steps"]) for r in out),"steps;",len({s["id"] for r in out for s in r["steps"]}),"topics of",len(TOP),"; no PYQ:",[r["id"] for r in out if not r["pyq"]])
