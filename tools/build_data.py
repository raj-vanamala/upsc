import re, json, collections, os
from parse_generic import parse
OUT='../data'
DIR=[("Critically Examine/Evaluate",r"critically"),("Discuss",r"\bdiscuss"),("Examine",r"\bexamine"),("Comment",r"\bcomment"),
("Explain/Elucidate/Elaborate",r"\b(explain|elucidate|elaborate|illustrate|describe|enumerate|trace|bring out|substantiate|establish)"),
("Evaluate/Analyse/Assess",r"\b(evaluate|analy[sz]e|assess|appraise|account for|estimate|clarify)"),
("Justify/Do you agree",r"\b(justify|do you agree|how far|to what extent|do you think|in your (opinion|view)|do you perceive)"),
("Compare/Distinguish",r"compare|contrast|distinguish|differentiate|difference between"),
("Suggest/Highlight",r"\b(suggest|highlight|identify|mention|list|point out|underline)"),
("Define/What is",r"\b(define|what do you understand|what do you mean|what is|what are|meaning of|what was|what were|why)\b")]
CASE=r"options|what would you do|which option|how would you deal|how will you|what course of action|what will you do|what should you do|evaluate each|what should"
def directive(q):
    t=q['text'].lower()
    if q['paper']=='GS4' and q['part']=='B' and re.search(CASE,t): return "Case: options, decide & justify"
    if q['paper']=='GS4' and q['part']=='B': return "Case: ethical issues & response"
    for n,rx in DIR:
        if re.search(rx,t): return n
    if q['paper']=='GS4' and re.match(r'^[“"‘\']',q['text']): return "Quote: explain & illustrate"
    return "Other"
def tags(q):
    t=q['text']; tl=t.lower(); o=[]
    if re.match(r'^[“"‘\']',t) or re.search(r'[“"][^”"]{25,}[”"]',t): o.append('Quote-based')
    if re.search(r'case law|judicial decision|judgement|judgment|example|illustration|instances|cite',tl): o.append('Examples/cases needed')
    if re.search(r'suggest|measures|way forward|remedial|improve|steps|strateg',tl): o.append('Way-forward')
    if re.search(r'compare|contrast|distinguish|\busa\b|\buk\b|france|british|differentiate|difference',tl): o.append('Comparative')
    if re.search(r'recent|latest|20(19|2\d)|covid|aukus|i2u2|cop26|g20',tl): o.append('Current-linked')
    if re.search(r'do you (think|agree|perceive)|in your (opinion|view)|how far|to what extent',tl): o.append('Opinion/Balanced')
    if re.search(r'scheme|yojana|mission|programme|policy|policies|\bact\b|bill|commission|committee|initiative',tl): o.append('Scheme/Act/Policy-linked')
    if re.match(r'^(what (is|are|was|were)|define|state|mention|list|name|enumerate|who)',tl): o.append('Factual/Define')
    if re.search(r'formation|mechanism|how (are|is|do|does)|process of|types of|distribution|why (are|is|do|does)',tl): o.append('Diagram-friendly')
    if q.get('part')=='B': o.append('Case study')
    return o
def rules(qs,section,rl,default=None):
    for q in qs:
        if q['section']!=section: continue
        t=q['text'].lower(); q['topic']=default or section
        for name,rx in rl:
            if re.search(rx,t): q['topic']=name; break
def load(n):
    qs,_=parse(f'gs{n}.txt',f'GS{n}')
    for q in qs: q['part']='A'; q['topic']=q['section']
    return qs
# ---------- GS1 ----------
gs1=load(1)
B1={"Indian Art, Culture & Heritage":"Art & Culture","Modern Indian History":"History","The Freedom Struggle":"History","Post-Independence Consolidation":"History","World History":"History",
"Indian Society & Diversity":"Society","Women, Population & Urbanization":"Society","Effects of Globalization":"Society","Social Empowerment, Communalism & Secularism":"Society",
"World Physical Geography":"Geography","Natural Resources & Industrial Location":"Geography","Geophysical Phenomena & Geography Features":"Geography"}
for q in gs1: q['block']=B1[q['section']]
rules(gs1,"Women, Population & Urbanization",[("Women & Gender",r"women|gender|patriarch|sex ratio|feminiz|suicide|male membership"),("Urbanization & Smart Cities",r"urban|\bcity\b|cities|smart|mega|tier 2|metropol"),("Tribal Issues & Development",r"tribal|tribe")],"Population, Poverty & Migration")
rules(gs1,"Natural Resources & Industrial Location",[("Water Resources & Rivers",r"water|river|ground|irrigation|watershed|indus|flood|navigation"),("Minerals, Energy & Industry",r"coal|oil|mining|mineral|iron|steel|petroleum|refiner|energy|solar|wind|industr|corridor|shale|atomic|sugar|cotton|manufactur|deccan|gondwana"),("Agriculture, Food & Forests",r"food|pulses|fish|pisciculture|blue revolution|tea|rubber|green revolution|vegetation|forest|farm|non-farm")],"Oceans, Arctic & Strategic Geography")
rules(gs1,"World Physical Geography",[("Landforms, Rocks & Tectonics",r"rock|fjord|mountain|continent|plate|circum|island|delta|drift|mantle|fold|subcontinent|archipelago")],"Atmosphere, Climate & Oceans")
# ---------- GS3 ----------
gs3=load(3)
B3={"Indian Economy & Planning":"Economy","Inclusive Growth":"Economy","Government Budgeting":"Economy","Liberalization & Industrial Policy":"Economy","Infrastructure":"Economy","Investment Models":"Economy",
"Agriculture & Cropping Patterns":"Agriculture & Food","Farm Subsidies, MSP & PDS":"Agriculture & Food","Food Processing Industries":"Agriculture & Food","Land Reforms":"Agriculture & Food",
"Science & Technology":"Science & Tech","IT, Space, Biotech & IPR":"Science & Tech","Environment, Conservation & Pollution":"Environment & Disasters","Disaster Management":"Environment & Disasters",
"Development & Spread of Extremism":"Internal Security","External Actors & Internal Security":"Internal Security","Cyber Security & Money Laundering":"Internal Security","Border Security & Organized Crime":"Internal Security","Security Forces & Agencies":"Internal Security"}
for q in gs3: q['block']=B3[q['section']]
rules(gs3,"Environment, Conservation & Pollution",[("EIA, Mining & Development Impact",r"eia|environmental impact|rehabilitation|thermal plant|go and no go|mining|sand|environmental ngo"),
("Climate Change & Global Agreements",r"climate|paris|cop2|unfccc|kyoto|ipcc|nationally determined|carbon|greenhouse|global warming|sea level|ccus|green grid|gothenburg|electric vehicle"),
("Wetlands, Biodiversity & Conservation",r"wetland|ramsar|biodiversity|organic|biological diversity|forest"),
("Water & River Management",r"river|ganga|groundwater|water|aquifer|seawater|freshwater")],"Pollution, Waste & Air Quality")
# ---------- GS4 ----------
gs4=load(4)
for q in gs4:
    q['part']='B' if q['section']=="Ethics Case Studies" else 'A'
    q['block']="Case Studies (Section B)" if q['part']=='B' else ("Ethics in Administration (Section A)" if q['section'] in("Civil Service Values & Ethics in Administration","Probity in Governance") else "Ethics Theory (Section A)")
rules(gs4,"Ethics Case Studies",[("Case: Corruption, Conflict of Interest & Integrity",r"brib|corrupt|conflict of interest|nepotism|favour|gift|irregular|tender|contract|scam|vigilance|whistle|misappropriat|fraud|disproportionate|misuse|commission"),
("Case: Gender, Harassment & Social Issues",r"sexual|harass|gender|women|woman|girl|dowry|caste|communal|child|discriminat|minorit|tribal|dalit|religio"),
("Case: Technology, Media & Data Ethics",r"social media|fake news|data|digital|artificial|online|cyber|media|privacy"),
("Case: Crisis, Law & Order & Public Safety",r"riot|violence|law and order|police|protest|strike|disaster|flood|earthquake|epidemic|pandemic|covid|terror|mob|naxal|accident|fire|refugee|infiltrat"),
("Case: Environment, Development & Displacement",r"environment|pollution|forest|mining|dam\b|displace|project|industr|factory|river|waste"),
("Case: Public Service Delivery & Welfare",r"scheme|beneficiar|welfare|hospital|health|school|educat|ration|pds|farmer|district|collector|service delivery|village|drought")],"Case: Personal & Professional Dilemmas")
# ---------- GS2 ----------
gs2=load(2)
BLK2={"Indian Constitution":"Polity","Union-State Relations & Federalism":"Polity","Separation of Powers":"Polity","Comparison of Constitutions":"Polity","Parliament & State Legislatures":"Polity","Executive & Judiciary":"Polity","Representation of People's Act":"Polity","Constitutional Posts & Bodies":"Polity","Statutory & Regulatory Bodies":"Polity","Government Policies & Interventions":"Governance","Development Processes & NGOs":"Governance","Welfare Schemes for Vulnerable Sections":"Social Justice","Health, Education & Social Sector":"Social Justice","Poverty & Hunger":"Social Justice","Governance, Transparency & e-Governance":"Governance","Role of Civil Services":"Governance","India & Its Neighbourhood":"International Relations","Bilateral, Regional & Global Groupings":"International Relations","Global Policies & Indian Diaspora":"International Relations","Important International Institutions":"International Relations"}
R2=[("Basic Structure & Amendment","Polity",r"amending power|basic structure|article 368|coelho|amend the constitution|101st|one hundred and first"),
("Fundamental Rights, DPSP & Article 21","Polity",r"privacy|article 21|right to life|personal liberty|freedom of speech|article 19|66a|right of movement|right to equality|gender justice|right to clean environment|hate speech|uniform civil"),
("Constitutional Morality, Preamble & Secularism","Polity",r"constitutional morality|preamble|living instrument|secular"),
("Special Provisions (Art 370/371, J&K)","Polity",r"article 370|371a|jammu and kashmir|reorgani[sz]ation act"),
("Executive Powers (President, Governor, Ordinances, Emergency)","Polity",r"financial emergency|article 356|pardon|commuting death|ordinance|governor|election of the president"),
("Union-State Relations & Federalism","Polity",r"federal|centre-state|centralis|state autonomy|cbi|inter-state water|smaller states|government of india act, 1935|lieutenant|lt\. governor|69th|decision-making and problem"),
("Local Governance (Panchayats/ULBs)","Polity",r"local bod|local self|panchayat|urban local|decentrali[sz]ation|local institutions|local government finances|local level government|rural local"),
("Finance Commission & Fiscal Federalism","Polity",r"finance commission|fiscal"),
("Judiciary, Tribunals & Dispute Redressal","Polity",r"judicial|judiciary|collegium|public interest|tribunal|supreme court|lok adalat|arbitration|legal aid|nalsa|courts"),
("Parliament: Functioning & Committees","Polity",r"parliament|committee|rajya sabha|speaker|vice.president|presiding officer|legislative council|joint session|cabinet|privilege|anti-defection|whistleblower|legislature"),
("Elections & RPA 1951","Polity",r"representation of the people|representation of peoples|election commission|electoral|simultaneous election|evm|model code|disqualif|corrupt practice|one nation"),
("Constitutional, Statutory & Regulatory Bodies","Polity",r"comptroller|attorney.general|human rights commission|nhrc|commission for|national commission|information commission|competition commission|quasi-judicial|regulatory|sebi|rail tariff|lokpal|right to information|commissions"),
("Pressure Groups & Parties","Polity",r"pressure group|political part|khap|farmers.? organi"),
("Self-Help Groups & Microfinance","Governance",r"self.help|shg|micro.?financ"),
("NGOs, Civil Society & Charitable Trusts","Governance",r"ngo|civil society|non-governmental|non-state|charitable|donor|fcra|foreign contribution|community participation"),
("e-Governance & ICT","Governance",r"e-governance|\bict\b|digital|interactive service|information and communication|direct benefit|cash transfer|aadhaar|adhaar"),
("Accountability, Transparency & Citizens' Charter","Governance",r"citizens.? charter|transparency international|public morality|integrity index|corporate governance|satyam"),
("Civil Services & Bureaucracy","Governance",r"civil service|bureaucra|cadre|institutional quality|democratic governance"),
("Government Schemes & Policy Design","Governance",r"gati|scheme|policy contradictions|multi-level planning|mid day|pura|athlete|fdi|wash|public examination|earn while|policy|policies"),
("Poverty, Hunger & Inequality","Social Justice",r"poverty|hunger|malnutrition|inequality in the ownership|multidimensional"),
("Health","Social Justice",r"health|geriatric|maternal"),
("Education & Skills","Social Justice",r"education|skill|school|iit|human resource|demographic dividend|vocational|literacy"),
("Women, Children & Vulnerable Sections","Social Justice",r"women|child|disabilit|vulnerable|backward|scheduled castes|persons with|social attitude|gender|minorit"),
("India's Neighbourhood","International Relations",r"maldives|sri lanka|bangladesh|pakistan|afghanistan|saarc|bimstec|neighbour|string of pearls|gujral|mausam|china|look east|south china sea|shahbag"),
("Major Powers & Indo-Pacific (US, Japan, Israel, Russia, China)","International Relations",r"united states|usa|japan|israel|russia|iran|aukus|i2u2|quad|nato|indo-us"),
("Africa, Central Asia, West Asia & Energy Security","International Relations",r"africa|central asia|west asia|middle east|energy|ashgabat"),
("Indian Diaspora","International Relations",r"diaspora"),
("International Institutions (UN, WTO, IMF, SCO...)","International Relations",r"united nations|\bun\b|unesco|wto|world bank|imf|who in|ecosoc|imo|maritime organi|security council|doha|bretton|information technology agreements|new development bank|aiib|sco\b|shanghai"),
("Global Order & Geopolitics","International Relations",r"globali[sz]ation|nationalism|climate|geopolit|cold war|trade war|international funding")]
FIX2={"2022-Q4":"Comparative Constitutions","2020-Q9":"Constitutional, Statutory & Regulatory Bodies","2021-Q14":"Women, Children & Vulnerable Sections","2015-Q8":"Judiciary, Tribunals & Dispute Redressal","2018-Q4":"Union-State Relations & Federalism","2016-Q5":"Union-State Relations & Federalism","2015-Q7":"Fundamental Rights, DPSP & Article 21","2022-Q8":"Elections & RPA 1951","2024-Q7":"Elections & RPA 1951","2022-Q15":"Poverty, Hunger & Inequality","2023-Q9":"Comparative Constitutions","2025-Q5":"Comparative Constitutions","2024-Q4":"Comparative Constitutions","2021-Q3":"Comparative Constitutions","2020-Q5":"Comparative Constitutions","2019-Q4":"Comparative Constitutions","2019-Q3":"Judiciary, Tribunals & Dispute Redressal","2018-Q10":"Government Schemes & Policy Design","2016-Q7":"Pressure Groups & Parties","2016-Q8":"Constitutional, Statutory & Regulatory Bodies","2014-Q11":"Government Schemes & Policy Design","2015-Q1":"Fundamental Rights, DPSP & Article 21","2014-Q8":"Constitutional, Statutory & Regulatory Bodies","2021-Q15":"Major Powers & Indo-Pacific (US, Japan, Israel, Russia, China)","2021-Q20":"Major Powers & Indo-Pacific (US, Japan, Israel, Russia, China)","2024-Q18":"Major Powers & Indo-Pacific (US, Japan, Israel, Russia, China)","2025-Q20":"International Institutions (UN, WTO, IMF, SCO...)","2019-Q19":"International Institutions (UN, WTO, IMF, SCO...)","2014-Q16":"International Institutions (UN, WTO, IMF, SCO...)","2016-Q10":"Government Schemes & Policy Design","2022-Q19":"Global Order & Geopolitics","2019-Q11":"NGOs, Civil Society & Charitable Trusts","2019-Q13":"Poverty, Hunger & Inequality","2016-Q15":"Accountability, Transparency & Citizens' Charter","2019-Q17":"Global Order & Geopolitics","2016-Q9":"Constitutional, Statutory & Regulatory Bodies","2013-Q4":"Basic Structure & Amendment","2022-Q2":"Local Governance (Panchayats/ULBs)","2016-Q1":"Special Provisions (Art 370/371, J&K)"}
R2.append(("Comparative Constitutions","Polity",r"\bcompare\b|india and uk"))
TB2={t:b for t,b,_ in R2}
for q in gs2:
    blk=BLK2[q['section']]; t=q['text'].lower(); q['topic']=None
    for name,b,rx in R2:
        if b==blk and re.search(rx,t): q['topic']=name; break
    if not q['topic']:
        for name,b,rx in R2:
            if re.search(rx,t): q['topic']=name; break
    if not q['topic']: q['topic']=q['section']
    k=f"{q['year']}-Q{q['qno']}"
    if k in FIX2: q['topic']=FIX2[k]
    q['block']=TB2.get(q['topic'],blk)
# ---------- finish ----------
summary={}
for p,qs in (('GS1',gs1),('GS2',gs2),('GS3',gs3),('GS4',gs4)):
    base=collections.Counter()
    for q in qs:
        q['directive']=directive(q); q['tags']=tags(q)
        k=f"{p}-{q['year']}-Q{q['qno']}"; base[k]+=1
        q['qid']=k if base[k]==1 else f"{k}{'abcdefgh'[base[k]-1]}"
    # first of a duplicated pair gets no suffix; mark so ids are stable
    ids=collections.Counter(q['qid'] for q in qs); assert max(ids.values())==1,p
    json.dump(qs,open(f'{OUT}/{p.lower()}.json','w'),ensure_ascii=False)
    summary[p]=(len(qs),collections.Counter(q['block'] for q in qs).most_common())
    print(p,len(qs),summary[p][1])
    unt=[q['qid'] for q in qs if q['topic']==q['section'] and q['paper'] in('GS2',)]
    if unt: print('  untagged→section fallback:',unt)
