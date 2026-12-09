"""Builds public/data/orgs.json (Prelims -> Govt & Defence).
Run: python -X utf8 tools/prelims/orgs/build_orgs.py
Ministry list and cross-check come from aobr.txt = text of the Cabinet Secretariat's
Allocation of Business Rules (amended up to series 385, 8 April 2026)."""
import json, re, glob, pathlib

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parents[2]
AOBR = (HERE / "aobr.txt").read_text(encoding="utf-8")
SRC = "https://cabsec.gov.in/report_document/allocationbusinessrule/completeaobrules/english/1_Upload_4184.pdf"

# C constitutional, S statutory, E executive (resolution/order), A autonomous body/society,
# O attached/subordinate office, P company or financial institution
# row: name | ministry | status | function | trap note
B = """
Election Commission of India|Law and Justice (Legislative Dept)|C|Conducts Parliament, State Legislature, President and Vice-President elections|Law Ministry handles election law; ECI itself is independent
Union Public Service Commission|Personnel, Public Grievances and Pensions|C|Recruitment to All-India and Central services|
Finance Commission|Finance|C|Tax devolution and grants (Art. 280)|Planning bodies do not decide devolution
GST Council|Finance (Revenue)|C|Recommends GST rates and rules (Art. 279A)|Chaired by Union Finance Minister
National Commission for Scheduled Castes|Social Justice and Empowerment|C|SC safeguards (Art. 338)|
National Commission for Scheduled Tribes|Tribal Affairs|C|ST safeguards (Art. 338A)|
National Commission for Backward Classes|Social Justice and Empowerment|C|Backward class safeguards (Art. 338B)|Constitutional only since the 102nd Amendment, 2018
National Human Rights Commission|Home Affairs|S|Inquires into rights violations|Home Affairs, not Law
National Commission for Minorities|Minority Affairs|S|Safeguards of minorities|Statutory, not constitutional
National Commission for Women|Women and Child Development|S|Women's rights and complaints|
National Commission for Protection of Child Rights|Women and Child Development|S|Child rights; monitors RTE and POCSO|
Central Adoption Resource Authority|Women and Child Development|S|Regulates in-country and inter-country adoption|
Central Vigilance Commission|Personnel, Public Grievances and Pensions|S|Vigilance oversight; superintends CBI in corruption cases|
Central Information Commission|Personnel, Public Grievances and Pensions|S|RTI appeals|
Lokpal|Personnel, Public Grievances and Pensions|S|Corruption complaints against public servants|
Central Bureau of Investigation|Personnel, Public Grievances and Pensions|O|Investigates corruption and major crimes|Under DoPT, not Home Affairs; draws powers from the DSPE Act, 1946
Staff Selection Commission|Personnel, Public Grievances and Pensions|O|Recruits to Group B and C posts|
National Investigation Agency|Home Affairs|S|Investigates terror and scheduled offences|
Narcotics Control Bureau|Home Affairs|S|Coordinates drug law enforcement|Home Affairs, though the NDPS Act is administered by Revenue
National Crime Records Bureau|Home Affairs|O|Crime statistics and CCTNS|
Bureau of Police Research and Development|Home Affairs|O|Police research and modernisation|
Intelligence Bureau|Home Affairs|O|Internal intelligence|
National Disaster Management Authority|Home Affairs|S|Disaster policy and guidelines|Chaired by the Prime Minister
Registrar General and Census Commissioner|Home Affairs|O|Census, civil registration, SRS|Not under Statistics Ministry
Research and Analysis Wing|Cabinet Secretariat|O|External intelligence|Not External Affairs or Home
National Technical Research Organisation|Prime Minister's Office|O|Technical intelligence|
Directorate of Enforcement|Finance (Revenue)|O|Enforces FEMA, PMLA and Fugitive Economic Offenders Act|Revenue, not Home Affairs
Central Economic Intelligence Bureau|Finance (Revenue)|O|Coordinates economic intelligence|
Financial Intelligence Unit-India|Finance (Revenue)|O|Receives and analyses suspicious transaction reports|Under Revenue, not RBI
Directorate of Revenue Intelligence|Finance (Revenue)|O|Anti-smuggling intelligence|
Serious Fraud Investigation Office|Corporate Affairs|S|Corporate fraud investigation|Corporate Affairs, not Finance
Competition Commission of India|Corporate Affairs|S|Anti-competitive conduct and mergers|Corporate Affairs, not Commerce
Insolvency and Bankruptcy Board of India|Corporate Affairs|S|Regulates insolvency process|
Securities and Exchange Board of India|Finance (Economic Affairs)|S|Securities market regulator|
International Financial Services Centres Authority|Finance (Economic Affairs)|S|Unified regulator for GIFT City IFSC|
Reserve Bank of India|Finance|S|Central bank; inflation targeting|Price stability duty rests with RBI, not Consumer Affairs
Insurance Regulatory and Development Authority|Finance (Financial Services)|S|Insurance regulator|
Pension Fund Regulatory and Development Authority|Finance (Financial Services)|S|Regulates NPS and pensions|Finance, not the Pensions Department
NABARD|Finance (Financial Services)|S|Apex rural and agriculture finance|Not under Agriculture Ministry
SIDBI|Finance (Financial Services)|S|MSME finance|Finance, not MSME Ministry
National Statistics Office|Statistics and Programme Implementation|O|National accounts, CPI, IIP, surveys|
Labour Bureau|Labour and Employment|O|CPI for industrial, agricultural and rural labourers|CPI-IW is not from NSO
Office of the Economic Adviser|Commerce and Industry (DPIIT)|O|Wholesale Price Index|WPI is from DPIIT, not Finance
NITI Aayog|Planning|E|Policy think tank; competitive federalism|Neither constitutional nor statutory
Tea Board|Commerce and Industry|S|Promotes and regulates tea|
Coffee Board|Commerce and Industry|S|Coffee research and promotion|
Rubber Board|Commerce and Industry|S|Rubber development|Commerce, not Agriculture
Spices Board|Commerce and Industry|S|Spice export promotion|
Tobacco Board|Commerce and Industry|S|Regulates tobacco production and marketing|Commerce, not Agriculture or Health
National Turmeric Board|Commerce and Industry|E|Turmeric development and export|
APEDA|Commerce and Industry|S|Agri and processed food exports|Not Food Processing Ministry
Marine Products Export Development Authority|Commerce and Industry|S|Seafood exports|Commerce, not Fisheries Ministry
Directorate General of Foreign Trade|Commerce and Industry|O|Foreign trade policy implementation|
Directorate General of Trade Remedies|Commerce and Industry|O|Anti-dumping and safeguard investigations|
Quality Council of India|Commerce and Industry (DPIIT)|A|Accreditation|
Controller General of Patents, Designs and Trade Marks|Commerce and Industry (DPIIT)|O|Administers patents and trade marks|
Coir Board|Micro, Small and Medium Enterprises|S|Coir industry|MSME, not Textiles or Agriculture
Khadi and Village Industries Commission|Micro, Small and Medium Enterprises|S|Khadi and village industries|MSME, not Textiles
Central Silk Board|Textiles|S|Sericulture development|Textiles, not Agriculture
National Jute Board|Textiles|S|Jute sector promotion|
Coconut Development Board|Agriculture and Farmers Welfare|S|Coconut development|Agriculture, unlike tea, coffee, rubber
National Horticulture Board|Agriculture and Farmers Welfare|A|Horticulture infrastructure|
Commission for Agricultural Costs and Prices|Agriculture and Farmers Welfare|O|Recommends MSP|Only recommends; CCEA approves MSP and FRP
Protection of Plant Varieties and Farmers' Rights Authority|Agriculture and Farmers Welfare|S|Plant breeder and farmer rights|
Indian Council of Agricultural Research|Agriculture and Farmers Welfare (DARE)|A|Farm research and education|A registered society, not statutory
National Dairy Development Board|Fisheries, Animal Husbandry and Dairying|S|Dairy development|
National Fisheries Development Board|Fisheries, Animal Husbandry and Dairying|A|Fisheries development|
Animal Welfare Board of India|Fisheries, Animal Husbandry and Dairying|S|Advises on prevention of cruelty|Moved from Environment Ministry
Food Corporation of India|Consumer Affairs, Food and Public Distribution|S|Procurement, storage, distribution|
Warehousing Development and Regulatory Authority|Consumer Affairs, Food and Public Distribution|S|Negotiable warehouse receipts|
Bureau of Indian Standards|Consumer Affairs, Food and Public Distribution|S|National standards and hallmarking|Consumer Affairs, not Commerce or Science
Central Consumer Protection Authority|Consumer Affairs, Food and Public Distribution|S|Misleading ads, unfair trade practices|
Food Safety and Standards Authority of India|Health and Family Welfare|S|Food safety standards|Health, not Food Processing or Consumer Affairs
National Medical Commission|Health and Family Welfare|S|Medical education and practice|
Central Drugs Standard Control Organisation|Health and Family Welfare|O|Drug approvals; headed by DCGI|
National Pharmaceutical Pricing Authority|Chemicals and Fertilizers (Pharmaceuticals)|E|Drug price control|Chemicals and Fertilizers, not Health
Indian Council of Medical Research|Health and Family Welfare (Health Research)|A|Biomedical research|
Central Pollution Control Board|Environment, Forest and Climate Change|S|Water and air pollution standards|
National Tiger Conservation Authority|Environment, Forest and Climate Change|S|Tiger reserves|
Wildlife Crime Control Bureau|Environment, Forest and Climate Change|S|Organised wildlife crime|Environment, not Home Affairs
Central Zoo Authority|Environment, Forest and Climate Change|S|Recognises and regulates zoos|
National Biodiversity Authority|Environment, Forest and Climate Change|S|Access and benefit sharing|
Genetic Engineering Appraisal Committee|Environment, Forest and Climate Change|S|Approves GM organism release|Environment, not Science or Agriculture
Commission for Air Quality Management|Environment, Forest and Climate Change|S|NCR and adjoining areas air quality|
Forest Survey of India|Environment, Forest and Climate Change|O|India State of Forest Report|
Botanical Survey of India|Environment, Forest and Climate Change|O|Plant surveys|
Zoological Survey of India|Environment, Forest and Climate Change|O|Animal surveys|
Anthropological Survey of India|Culture|O|Anthropological research|Culture, unlike BSI and ZSI
Archaeological Survey of India|Culture|O|Monuments and excavations|
National Archives of India|Culture|O|Government records|
Central Water Commission|Jal Shakti|O|Surface water planning and floods|
Central Ground Water Board|Jal Shakti|O|Groundwater assessment|
National Water Development Agency|Jal Shakti|A|River interlinking studies|
National Mission for Clean Ganga|Jal Shakti|A|Namami Gange implementation|Jal Shakti, not Environment
India Meteorological Department|Earth Sciences|O|Weather and cyclone warnings|Earth Sciences, not Science and Technology
INCOIS|Earth Sciences|A|Ocean information; tsunami warning|
National Centre for Polar and Ocean Research|Earth Sciences|A|Polar research|
Survey of India|Science and Technology (DST)|O|National mapping|
Anusandhan National Research Foundation|Science and Technology (DST)|S|Research funding; replaced SERB|
Council of Scientific and Industrial Research|Science and Technology (DSIR)|A|Industrial research laboratories|Society, not statutory
National Innovation Foundation|Science and Technology (DST)|A|Grassroots innovations|
Atomic Energy Regulatory Board|Department of Atomic Energy|S|Nuclear and radiation safety|Statutory status under the SHANTI Act, 2025
IN-SPACe|Department of Space|E|Authorises private space activity|
NewSpace India Limited|Department of Space|P|Commercial arm for space|
Central Electricity Authority|Power|S|Power planning and technical standards|
Central Electricity Regulatory Commission|Power|S|Inter-state tariffs|
Bureau of Energy Efficiency|Power|S|Star labelling; energy conservation|Power, not New and Renewable Energy
Solar Energy Corporation of India|New and Renewable Energy|P|Renewable auctions|
IREDA|New and Renewable Energy|P|Renewable energy finance|
Petroleum and Natural Gas Regulatory Board|Petroleum and Natural Gas|S|Downstream and pipelines|
Directorate General of Hydrocarbons|Petroleum and Natural Gas|E|Upstream oversight|
Geological Survey of India|Mines|O|Geological mapping and minerals|
Indian Bureau of Mines|Mines|O|Regulates non-coal mining|
Telecom Regulatory Authority of India|Communications|S|Telecom and broadcast regulator|
Unique Identification Authority of India|Electronics and Information Technology|S|Aadhaar|MeitY, not Home Affairs
CERT-In|Electronics and Information Technology|S|Cyber incident response|
National Informatics Centre|Electronics and Information Technology|O|Government IT infrastructure|
Prasar Bharati|Information and Broadcasting|S|Doordarshan and Akashvani|
Central Board of Film Certification|Information and Broadcasting|S|Film certification|
Press Council of India|Information and Broadcasting|S|Press standards|
University Grants Commission|Education|S|University standards and grants|
All India Council for Technical Education|Education|S|Technical education|
National Council for Teacher Education|Education|S|Teacher education standards|
NCERT|Education|A|School curriculum and textbooks|Society, not statutory
National Testing Agency|Education|A|Entrance examinations|
National Legal Services Authority|Law and Justice (Justice)|S|Free legal aid and Lok Adalats|
Law Commission of India|Law and Justice (Legal Affairs)|E|Law reform advice|Neither constitutional nor statutory
Directorate General of Civil Aviation|Civil Aviation|S|Civil aviation safety regulator|
Bureau of Civil Aviation Security|Civil Aviation|O|Airport security standards|Civil Aviation, though CISF guards airports
National Highways Authority of India|Road Transport and Highways|S|National highways|
Inland Waterways Authority of India|Ports, Shipping and Waterways|S|National waterways|
Directorate General of Shipping|Ports, Shipping and Waterways|O|Merchant shipping|
Employees' Provident Fund Organisation|Labour and Employment|S|Provident fund and pension|
Employees' State Insurance Corporation|Labour and Employment|S|Worker health insurance|
National Skill Development Corporation|Skill Development and Entrepreneurship|P|Skill training partnerships|
National Automotive Board|Heavy Industries|E|Automotive testing and e-mobility schemes|Heavy Industries, not Commerce
TRIFED|Tribal Affairs|S|Markets tribal produce|
National Anti-Doping Agency|Youth Affairs and Sports|S|Anti-doping|
"""

# "which ministry handles X" questions
TOPICS = [
 ("Forest Rights Act, 2006", "Tribal Affairs", "Not Environment"),
 ("Wetlands, CITES, climate negotiations", "Environment, Forest and Climate Change", ""),
 ("Drought management", "Agriculture and Farmers Welfare", "Most other disasters sit with Home Affairs"),
 ("Deep Ocean Mission", "Earth Sciences", "Not Ports and Shipping"),
 ("PM Kaushal Vikas Yojana", "Skill Development and Entrepreneurship", "Not Labour"),
 ("Atal Innovation Mission", "NITI Aayog", "Not Science and Technology"),
 ("Union Budget preparation", "Finance: Department of Economic Affairs", "Not Revenue or Expenditure"),
 ("National Programme for Organic Production", "Commerce and Industry (APEDA)", "Not Agriculture"),
 ("Census", "Home Affairs", "Not Statistics"),
 ("Cooperatives", "Cooperation", "Separate ministry since 2021"),
 ("Border area development, internal security", "Home Affairs", ""),
 ("Persons with disabilities", "Social Justice and Empowerment (DEPwD)", "Not Health"),
 ("Mid-day meal (PM POSHAN)", "Education", "Anganwadi / Poshan 2.0 is Women and Child Development"),
 ("Public Distribution System, NFSA", "Consumer Affairs, Food and Public Distribution", ""),
 ("Urban local transport and smart cities", "Housing and Urban Affairs", ""),
 ("MGNREGA and its successor rural job guarantee", "Rural Development", "Not Labour"),
]

CMD = {"Army (7)": [("Northern", "Udhampur"), ("Western", "Chandimandir"), ("Eastern", "Kolkata"), ("Southern", "Pune"), ("Central", "Lucknow"), ("South Western", "Jaipur"), ("Training (ARTRAC)", "Shimla")],
 "Navy (3)": [("Western", "Mumbai"), ("Eastern", "Visakhapatnam"), ("Southern (training)", "Kochi")],
 "Air Force (7)": [("Western", "New Delhi"), ("South Western", "Gandhinagar"), ("Eastern", "Shillong"), ("Central", "Prayagraj"), ("Southern", "Thiruvananthapuram"), ("Training", "Bengaluru"), ("Maintenance", "Nagpur")],
 "Tri-service (2)": [("Andaman and Nicobar Command", "Sri Vijaya Puram (Port Blair)"), ("Strategic Forces Command (nuclear arsenal)", "New Delhi")]}
CORPS = [("1", "Mathura"), ("2", "Ambala"), ("3", "Dimapur"), ("4", "Tezpur"), ("9", "Yol"), ("10", "Bathinda"), ("11", "Jalandhar"), ("12", "Jodhpur"), ("14", "Leh"), ("15", "Srinagar"), ("16", "Nagrota"), ("17", "Panagarh"), ("21", "Bhopal"), ("33", "Siliguri (Sukna)")]
# force | ministry | main role
FORCES = [("Indian Army, Navy, Air Force", "Defence", "External defence"),
 ("Indian Coast Guard", "Defence", "Maritime zones; not a CAPF"),
 ("Border Roads Organisation", "Defence", "Border roads"),
 ("National Cadet Corps", "Defence", "Youth training"),
 ("Assam Rifles", "Home Affairs (operational control: Army)", "India-Myanmar border, North East. Classic trap"),
 ("Border Security Force", "Home Affairs", "Pakistan and Bangladesh borders"),
 ("Indo-Tibetan Border Police", "Home Affairs", "China border"),
 ("Sashastra Seema Bal", "Home Affairs", "Nepal and Bhutan borders"),
 ("Central Reserve Police Force", "Home Affairs", "Internal security; CoBRA, RAF"),
 ("Central Industrial Security Force", "Home Affairs", "Airports, industry, vital installations"),
 ("National Security Guard", "Home Affairs", "Counter-terror, hijack response"),
 ("National Disaster Response Force", "Home Affairs", "Disaster response"),
 ("Special Protection Group", "Cabinet Secretariat", "Prime Minister's security"),
 ("Railway Protection Force", "Railways", "Railway property and passengers")]
DEPTS = [("Department of Defence", "Defence Secretary", "Defence of India, defence policy, defence budget, Coast Guard, BRO"),
 ("Department of Military Affairs", "Chief of Defence Staff as Secretary", "Armed forces matters, service-specific revenue procurement, promoting jointness; created 2019-20"),
 ("Department of Defence Production", "Secretary", "Indigenisation, defence public sector units, defence exports"),
 ("Department of Defence Research and Development", "Secretary (also DRDO Chairman)", "DRDO and defence research"),
 ("Department of Ex-Servicemen Welfare", "Secretary", "Pensions, resettlement and health of veterans")]
CDS = ["Permanent Chairman of the Chiefs of Staff Committee.", "Principal military adviser to the Defence Minister on tri-service matters; service chiefs still advise on their own services.",
 "Heads the Department of Military Affairs as Secretary.", "Does not exercise military command, including over the three service chiefs.", "Military adviser to the Nuclear Command Authority."]
RANKS = [("Field Marshal", "Admiral of the Fleet", "Marshal of the Air Force"), ("General", "Admiral", "Air Chief Marshal"), ("Lieutenant General", "Vice Admiral", "Air Marshal"),
 ("Major General", "Rear Admiral", "Air Vice Marshal"), ("Brigadier", "Commodore", "Air Commodore"), ("Colonel", "Captain", "Group Captain")]
EXER = [("Mitra Shakti", "Sri Lanka", "Army"), ("Sampriti", "Bangladesh", "Army"), ("Surya Kiran", "Nepal", "Army"), ("Ekuverin", "Maldives", "Army"), ("Yudh Abhyas", "USA", "Army"),
 ("Shakti", "France", "Army"), ("Varuna", "France", "Navy"), ("Garuda", "France", "Air"), ("Malabar", "USA, Japan, Australia", "Navy"), ("Dharma Guardian", "Japan", "Army"),
 ("Indra", "Russia", "Tri-service / service-wise"), ("SIMBEX", "Singapore", "Navy"), ("Konkan", "UK", "Navy"), ("Ajeya Warrior", "UK", "Army"), ("Nomadic Elephant", "Mongolia", "Army"),
 ("KAZIND", "Kazakhstan", "Army"), ("Dustlik", "Uzbekistan", "Army"), ("Garuda Shakti", "Indonesia", "Army (special forces)"), ("Maitree", "Thailand", "Army"),
 ("Harimau Shakti", "Malaysia", "Army"), ("AUSTRAHIND", "Australia", "Army"), ("Desert Cyclone", "UAE", "Army")]

# past questions to link: (group, year, phrase in stem or options)
PYQ = [("gov", 2015, "Department of Revenue"), ("gov", 2015, "Consumer Price Index Number for Industrial"), ("gov", 2015, "surgarcane"), ("gov", 2015, "National Innovation Foundation"),
 ("gov", 2018, "National Programme for Organic"), ("gov", 2018, "Kaushal Vikas"), ("gov", 2019, "Atal Innovation Mission"), ("gov", 2019, "Chairmen of public sector banks"),
 ("gov", 2021, "nodal agency to ensure effective"), ("gov", 2022, "Tea Board"), ("gov", 2022, "maintaining price stability"), ("gov", 2025, "Directorate of Enforcement"),
 ("gov", 2025, "National Automotive Board"), ("gov", 2026, "Central Economic"),
 ("def", 2016, "Astradharini"), ("def", 2017, "Indian Ocean Naval Symposium"), ("def", 2018, "Terminal High Altitude"), ("def", 2022, "Fractional Orbital"), ("def", 2023, "Ballistic missiles"),
 ("def", 2024, "Chief of Defence Staff"), ("def", 2024, "Mitra Shakti"), ("def", 2025, "LLM-105"), ("def", 2026, "Indian Army Corps"), ("def", 2026, "Sudarshan Chakra")]


# Army structure, largest to smallest: unit | made of (approx.) | commanded by
LADDER = [("Command", "2-4 corps", "Lieutenant General (GOC-in-C)"), ("Corps", "2-4 divisions", "Lieutenant General"), ("Division", "3-4 brigades", "Major General"),
 ("Brigade", "3-4 battalions", "Brigadier"), ("Battalion / Regiment", "4-5 companies; about 800 soldiers in infantry", "Colonel"), ("Company", "3 platoons; about 100-120", "Major"),
 ("Platoon", "3 sections; about 30-35", "Lieutenant / Captain or Junior Commissioned Officer"), ("Section", "about 10", "Havildar / Naik")]
NAMES = [("Infantry", "Battalion", "Company", "A 'regiment' here is a family of many battalions"), ("Armoured Corps (tanks)", "Regiment", "Squadron", "Troop below squadron"),
 ("Artillery", "Regiment", "Battery", "Troop below battery"), ("Engineers, Signals", "Regiment", "Company", ""), ("Air Force", "Squadron", "Flight", "Command > Wing / Station > Squadron > Flight"),
 ("Navy", "Fleet / Squadron", "Ship, submarine, air squadron", "Western and Eastern Fleets sit under the respective commands")]
ARMS = [("Combat arms", "Infantry, Mechanised Infantry, Armoured Corps"), ("Combat support arms", "Artillery, Army Air Defence, Engineers, Signals, Army Aviation, Intelligence Corps"),
 ("Services", "Army Service Corps, Ordnance Corps, Electronics and Mechanical Engineers, Medical Corps, Military Police and others")]
# infantry regiment | regimental centre
REGTS = [("Brigade of the Guards", "Kamptee"), ("Parachute Regiment (includes Para Special Forces)", "Bengaluru"), ("Mechanised Infantry Regiment", "Ahmednagar"),
 ("Punjab Regiment", "Ramgarh"), ("Madras Regiment", "Wellington"), ("The Grenadiers", "Jabalpur"), ("Maratha Light Infantry", "Belagavi"), ("Rajputana Rifles", "Delhi Cantonment"),
 ("Rajput Regiment", "Fatehgarh"), ("Jat Regiment", "Bareilly"), ("Sikh Regiment", "Ramgarh"), ("Sikh Light Infantry", "Fatehgarh"), ("Dogra Regiment", "Ayodhya (Faizabad)"),
 ("Garhwal Rifles", "Lansdowne"), ("Kumaon and Naga Regiments", "Ranikhet"), ("Assam Regiment", "Shillong"), ("Bihar Regiment", "Danapur"), ("Mahar Regiment", "Sagar"),
 ("Jammu and Kashmir Rifles", "Jabalpur"), ("Jammu and Kashmir Light Infantry", "Srinagar"), ("Ladakh Scouts", "Leh"),
 ("1 and 4 Gorkha Rifles", "Subathu"), ("3 and 9 Gorkha Rifles", "Varanasi"), ("5 and 8 Gorkha Rifles", "Shillong"), ("11 Gorkha Rifles", "Lucknow")]
# similar names, different things
RIFLES = [("Assam Rifles", "Central armed police force; Home Ministry, Army operational control", "Not part of the Army"),
 ("Assam Regiment", "Army infantry regiment", "Not the same as Assam Rifles"),
 ("Rashtriya Rifles", "Army counter-insurgency force in Jammu and Kashmir, raised 1990", "Part of the Army, manned on deputation"),
 ("Rajputana Rifles, Garhwal Rifles, JAK Rifles, Gorkha Rifles", "Army infantry regiments", "'Rifles' is a regimental title"),
 ("Territorial Army", "Part-time volunteer reserve of the Army", "Not a paramilitary force"),
 ("Special Frontier Force", "Special unit under the Cabinet Secretariat", "Not under the Army or Home Ministry")]
SF = [("Para (Special Forces)", "Army"), ("MARCOS", "Navy"), ("Garud Commando Force", "Air Force"), ("National Security Guard", "Home Affairs"), ("CoBRA", "CRPF (anti-Maoist)"),
 ("Special Frontier Force", "Cabinet Secretariat"), ("Armed Forces Special Operations Division", "Tri-service")]
# announced from July 2025
NEWF = [("Rudra", "Brigade", "All-arms integrated brigade"), ("Bhairav", "Battalion", "Light commando battalion"), ("Shaktibaan", "Regiment", "Artillery with drones and loitering munitions"),
 ("Divyastra", "Battery", "Artillery battery for surveillance and loitering munitions"), ("Ashni", "Platoon", "Drone platoon in infantry battalions")]


def norm(s):
    return re.sub(r"[^a-z]+", " ", s.lower()).strip()


def ministries():
    """First Schedule -> [{name, depts}]"""
    a = AOBR.index("MINISTRIES, DEPARTMENTS, SECRETARIATS AND OFFICES", AOBR.index("(Rule 2)"))
    b = AOBR.index("MINISTRY OF AGRICULTURE AND FARMERS WELFARE", a)
    t = AOBR[a:b]
    t = "\n".join(l for l in t.split("\n") if not re.search(r"vide|^\s*Page \d|dated|^\s*[\d.,&()\s]+$", l))
    t = re.sub(r"\s+", " ", t)
    out = []
    pat = r"(Ministry of [A-Z][^()]*|Department(?: of| for)? [A-Z][^()]*(?:\(DIPAM\)|\(Divyangjan\))?|Legislative Department|Department of Space|Department of Atomic Energy|Cabinet Secretariat|President.s Secretariat|Prime Minister.s Office|NITI Aayog)\s*\("
    in_min = None
    for m in re.finditer(r"(\(\s*[ivx]+\s*\)\s*)?" + pat, t):
        sub, name = m.group(1), re.sub(r"\s+", " ", m.group(2)).strip(" ,")
        if sub and in_min:
            in_min["depts"].append(name)
        else:
            in_min = {"name": name, "depts": []}
            out.append(in_min)
    return out


def sections():
    """position of every ministry heading in the Second Schedule"""
    start = AOBR.index("MINISTRY OF AGRICULTURE AND FARMERS WELFARE", AOBR.index("(Rule 2)"))
    heads = [(m.start(), m.group(1).strip()) for m in re.finditer(r"^\s*((?:MINISTRY OF|DEPARTMENT OF ATOMIC|DEPARTMENT OF SPACE|CABINET SECRETARIAT|PRIME MINISTER|PRESIDENT|NITI)[^\n]*)", AOBR[start:], re.M)]
    return [(p + start, h) for p, h in heads]


CORPS_CMD = {"Northern": "1 14 15 16", "Western": "2 9 11", "Eastern": "3 4 17 33", "South Western": "10", "Southern": "12 21"}


def N(name, info="", kids=None):
    return dict(n=name, i=info, c=kids or [])


def expand(token):
    if token.startswith("@commands:"):
        svc = token.split(":")[1]
        key = next(k for k in CMD if k.startswith(svc))
        hq = dict(CORPS)
        return [N(n if "Command" in n else n + " Command", "HQ: " + c,
                  [N(x + " Corps", "HQ: " + hq[x]) for x in CORPS_CMD.get(n, "").split()] if svc == "Army" else []) for n, c in CMD[key]]
    if token == "@ladder":
        return [N(a, f"{b}. Commanded by: {c}") for a, b, c in LADDER]
    if token == "@regiments":
        return [N(a, "Regimental centre: " + b) for a, b in REGTS]
    if token == "@newf":
        return [N(a, f"{b}: {c}") for a, b, c in NEWF]
    if token == "@ranks":
        return [N(a, f"Navy: {b}. Air Force: {c}") for a, b, c in RANKS]
    if token == "@exercises":
        g = {}
        for a, b, c in EXER:
            g.setdefault(b, []).append(N(a, c))
        return [N(k, f"{len(v)} exercise(s)", v) for k, v in sorted(g.items())]
    raise ValueError(token)


def tree():
    root, stack = None, []
    for line in (HERE / "defence_tree.txt").read_text(encoding="utf-8").split("\n"):
        if not line.strip():
            continue
        depth = (len(line) - len(line.lstrip())) // 2
        t = line.strip()
        del stack[depth:]
        if t.startswith("@"):
            stack[-1]["c"] += expand(t)
            continue
        name, _, info = t.partition(" | ")
        node = N(name, info)
        if stack:
            stack[-1]["c"].append(node)
        else:
            root = node
        stack.append(node)
    return root


def main():
    heads = sections()
    flat = AOBR
    bodies, mism = [], []
    for line in B.strip().split("\n"):
        name, mini, st, fn, trap = line.split("|")
        words = norm(name.replace("-", " ")).split()
        rx = re.compile(r"\b" + r"[^A-Za-z]+".join(words) + r"\b", re.I)
        found = []
        for m in rx.finditer(flat):
            h = [x for p, x in heads if p <= m.start()]
            if h:
                found.append(h[-1])
        key = norm(mini.split(" (")[0]).replace("department of ", "").split()[0]
        ok = any(key in norm(h) for h in found)
        if found and not ok:
            mism.append((name, mini, sorted(set(found))))
        bodies.append(dict(name=name, ministry=mini, status=st, fn=fn, trap=trap, inRules=ok))

    Q = {}
    for f in glob.glob(str(ROOT / "data/prelims/*.json")):
        d = json.load(open(f, encoding="utf-8"))
        for q in d if isinstance(d, list) else d.get("questions", []):
            if str(q.get("examTag", "")).startswith("UPSC CSE"):
                Q.setdefault(q["qid"], q)
    pyqs = []
    for g, y, ph in PYQ:
        hit = [q for q in Q.values() if q["year"] == y and ph.lower() in (q["stem"] + " " + " ".join(q["options"].values())).lower()]
        if not hit:
            print("PYQ not found:", y, ph)
            continue
        q = hit[0]
        pyqs.append(dict(group=g, year=y, stem=q["stem"], options=q["options"], answer=q["answer"]))

    mins = ministries()
    out = dict(asOf="2026-12-05", source=SRC, rulesAsOf="8 April 2026", ministries=mins, bodies=bodies,
               topics=[dict(topic=a, ministry=b, note=c) for a, b, c in TOPICS], tree=tree(),
               defence=dict(commands=CMD, corps=CORPS, forces=FORCES, depts=DEPTS, cds=CDS, ranks=RANKS, exercises=EXER,
               ladder=LADDER, names=NAMES, arms=ARMS, regiments=REGTS, rifles=RIFLES, special=SF, newf=NEWF), pyqs=pyqs)
    (ROOT / "public/data/orgs.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    print("ministries", len(mins), "bodies", len(bodies), "named in rules", sum(b["inRules"] for b in bodies), "pyqs", len(pyqs))
    for m in mins:
        print(" ", m["name"], len(m["depts"]))
    print("REVIEW (named only under another ministry):")
    for r in mism:
        print(" ", r)


main()
