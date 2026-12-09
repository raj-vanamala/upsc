"""Economy & Agriculture topic/theme tagging for prelims questions: per book unit, first matching rule wins."""
import re

T = {
 "inflation": ("Inflation & Price Indices", r"inflation|deflation|stagflation|price index|\bcpi\b|\bwpi\b|consumer price|wholesale price|gdp deflator|cost.push|demand.pull|disinflation|price rise|reflation"),
 "nationalincome": ("National Income & GDP", r"national income|gdp|gnp|\bnnp\b|gross domestic|gross national|gross value added|\bgva\b|factor cost|market price|per capita income|base year|national accounts|\bcso\b|\bnso\b"),
 "micro": ("Micro Concepts: Demand, Supply & Markets", r"demand|supply|elasticity|utility|monopol|oligopol|perfect competition|market structure|marginal|opportunity cost|giffen|price ceiling|price floor|consumer surplus|production possibility|returns to scale|cartel"),
 "macro": ("Macro Concepts & Business Cycles", r"recession|depression|business cycle|multiplier|accelerator|keynes|savings|investment|capital formation|aggregate|output gap|potential output|stimulus|liquidity trap|crowding"),
 "budget": ("Budget, Deficits & Fiscal Policy", r"budget|fiscal deficit|revenue deficit|primary deficit|fiscal policy|frbm|deficit|expenditure|subsid|capital receipt|revenue receipt|consolidated fund|outlay|zero.based|outcome budget|gender budget"),
 "tax": ("Taxation & GST", r"\btax|gst|goods and services tax|cess|surcharge|excise|customs|duty|direct tax|indirect tax|laffer|tax base|vat\b|value added|progressive|regressive|tobin"),
 "debt": ("Government Borrowing & Public Debt", r"public debt|government securit|g.sec|borrowing|treasury bill|t.bill|bond|debt|sovereign|ways and means|market stabili[sz]ation|internal debt|external debt|sinking"),
 "fiscalfed": ("Fiscal Federalism & Finance Commission", r"finance commission|devolution|grants.in.aid|divisible pool|state finance|centrally sponsored|fiscal federal"),
 "rbi": ("RBI & Monetary Policy", r"\brbi\b|reserve bank|monetary policy|repo|reverse repo|bank rate|\bcrr\b|\bslr\b|cash reserve|statutory liquidity|open market|\bomo\b|\bmpc\b|monetary policy committee|liquidity adjustment|marginal standing|\bmsf\b|policy rate|inflation target|sterili[sz]|quantitative easing|money multiplier"),
 "money": ("Money Supply & Currency", r"money supply|\bm1\b|\bm3\b|\bm2\b|\bm4\b|broad money|narrow money|reserve money|high.powered|currency|fiat|legal tender|demonetis|demonetiz|cryptocurrenc|digital rupee|\bcbdc\b|coin|note"),
 "banking": ("Banking System & NPAs", r"bank|npa|non.performing|asset reconstruction|\barc\b|basel|capital adequacy|priority sector|nbfc|non.banking|lending|credit|deposit|recapitali[sz]|insolvency|bankruptcy|\bibc\b|stressed asset|bad bank|small finance|payments bank|regional rural|co.operative bank|base rate|mclr"),
 "fininc": ("Financial Inclusion & Digital Payments", r"financial inclusion|jan dhan|\bupi\b|\bneft\b|\brtgs\b|\bimps\b|digital payment|mobile wallet|prepaid|\bnpci\b|aadhaar.enabled|microfinance|self.help|\bshg\b|mudra|fintech|payment system|rupay|bharat bill"),
 "capital": ("Capital Markets, SEBI & Instruments", r"sebi|stock|share|equity|securities|capital market|money market|mutual fund|\bipo\b|depository|debenture|derivative|futures|options|commodit|exchange|\breit|\binvit|venture capital|angel|bonds? market|commercial paper|certificate of deposit|call money|credit rating|sensex|nifty|alternative investment"),
 "insurance": ("Insurance & Pension", r"insurance|irdai|pension|\bnps\b|pfrda|annuit|provident fund|epfo|reinsurance"),
 "poverty": ("Poverty, Inequality & Welfare Schemes", r"poverty|inequalit|gini|lorenz|below poverty|\bbpl\b|tendulkar|rangarajan|multidimensional|welfare|social security|pension scheme|antyodaya|safety net"),
 "employment": ("Employment & Labour", r"employment|unemploy|labour|labor|\bmgnrega|mgnrega|wage|workforce|work force|disguised|frictional|structural unemployment|skill|plfs|informal sector|gig"),
 "hdi": ("Human Development, Demography & Indices", r"human development|\bhdi\b|index|demograph|dependency ratio|population|sex ratio|literacy|life expectancy|happiness|global hunger|ease of doing|competitiveness|report"),
 "planning": ("Planning, NITI Aayog & Growth Models", r"plan|niti|planning commission|five.year|growth model|harrod|mahalanobis|inclusive growth|sustainable development|\bsdg|green economy|circular economy|development"),
 "industry": ("Industry, Manufacturing & MSMEs", r"industr|manufactur|msme|micro, small|\bmake in india|production.linked|\bpli\b|index of industrial|\biip\b|core sector|eight core|psu|public sector|disinvest|privati|navratna|maharatna|licen[cs]|cottage|khadi|startup|start.up|special economic|\bsez\b|corridor"),
 "infra": ("Infrastructure, Energy & Transport", r"infrastructure|power|electricity|energy|coal|petroleum|gas|renewable|solar|railway|road|highway|port|airport|shipping|logistics|telecom|broadband|smart cit|housing|\bppp\b|public private|viability gap|hybrid annuity|toll"),
 "services": ("Services Sector & Tourism", r"service|tourism|it.bpo|software|e.commerce|retail|trade.related services"),
 "bop": ("Balance of Payments & Forex Reserves", r"balance of payments|\bbop\b|current account|capital account|forex|foreign exchange reserve|reserves|remittance|invisible|external commercial|\becb\b|\bnri\b|masala bond|sdr|special drawing"),
 "exchange": ("Exchange Rate & Rupee", r"exchange rate|rupee|devaluation|depreciation|appreciation|convertib|\breer\b|\bneer\b|currency swap|dollar|hedging|purchasing power parity"),
 "trade": ("Foreign Trade, FDI & Trade Policy", r"export|import|trade|tariff|dumping|anti.dumping|\bfdi\b|foreign direct|\bfpi\b|portfolio|foreign investment|\bfii\b|participatory note|current account deficit|trade deficit|countervailing|safeguard|free trade|\bfta\b|rcep|cepa|preferential"),
 "intlinst": ("International Institutions & Groupings", r"\bwto\b|world trade|\bimf\b|international monetary|world bank|\bibrd\b|\bida\b|\bifc\b|\bmiga\b|asian development|\badb\b|\baiib\b|new development bank|brics|\bg.?20\b|\bg.?7\b|oecd|unctad|\bbis\b|bank for international|\bwef\b|world economic forum|\bfatf\b|\bopec\b|apec|asean|saarc|bimstec|\bsco\b|ipef|ilo|fao|unido|wipo|gatt|doha|agreement on agriculture|amber box|green box|blue box|trips|trims"),
 "crops": ("Crops, Cropping Patterns & Seeds", r"crop|kharif|rabi|zaid|cropping|wheat|rice|paddy|pulses|millet|cotton|sugarcane|jute|tea|coffee|rubber|oilseed|maize|seed|hybrid|genetically|\bgm\b|bt cotton|horticultur|plantation|organic|zero budget|natural farming|agroforestry|multi.cropping|intercrop|mixed farming|fruit|vegetable"),
 "msp": ("MSP, Procurement & Agri Marketing", r"minimum support price|\bmsp\b|procurement|cacp|commission for agricultural costs|apmc|mandi|e.nam|agricultural produce|market|warehous|negotiable warehouse|contract farming|farmer producer|\bfpo\b|price support|futures"),
 "land": ("Land Reforms & Land Holdings", r"land reform|land holding|tenan|zamindar|ryotwari|mahalwari|ceiling|consolidation|land record|lease|bhoodan|operational holding|marginal farmer|small farmer"),
 "irrigation": ("Irrigation, Soil & Water Management", r"irrigation|drip|sprinkler|watershed|soil|fertili[sz]er|\bnpk\b|urea|micronutrient|soil health|groundwater|water use|canal|tube.?well|rainfed|dryland|salinity|erosion|neem.coated|nutrient based"),
 "allied": ("Animal Husbandry, Fisheries & Allied", r"livestock|animal|cattle|dairy|milk|poultry|fisher|aquaculture|sericulture|apicultur|beekeeping|mushroom|blue revolution|white revolution|pink revolution|golden revolution"),
 "agcredit": ("Agri Credit, Insurance & Schemes", r"kisan|pm.kisan|crop insurance|fasal bima|kisan credit|\bkcc\b|nabard|agricultural credit|interest subvention|scheme|mission|yojana|rashtriya krishi|paramparagat|soil health card"),
 "food": ("Food Security, PDS & Food Processing", r"food security|public distribution|\bpds\b|ration|food corporation|\bfci\b|buffer stock|national food security|food processing|cold chain|mega food park|nutrition|fortif|anna"),
 "agpolicy": ("Agricultural Policy & Green Revolution", r"green revolution|agricultur|farm|rural|productivity|subsid|doubling farmers"),
}
UNIT_RULES = {
 1: ["inflation", "nationalincome", "micro", "macro", "money", "budget", "tax"],
 2: ["fiscalfed", "tax", "debt", "budget"],
 3: ["rbi", "fininc", "insurance", "capital", "money", "banking"],
 4: ["poverty", "employment", "planning", "hdi"],
 5: ["infra", "industry", "services"],
 6: ["intlinst", "exchange", "bop", "trade"],
 7: ["msp", "allied", "irrigation", "land", "food", "agcredit", "crops", "agpolicy"],
}
UNIT_DEFAULT = {1: "Micro Concepts: Demand, Supply & Markets", 2: "Budget, Deficits & Fiscal Policy", 3: "Banking System & NPAs",
                4: "Human Development, Demography & Indices", 5: "Industry, Manufacturing & MSMEs",
                6: "Foreign Trade, FDI & Trade Policy", 7: "Agricultural Policy & Green Revolution"}

def theme_of(q, u):
    t = (q["stem"] + " " + " ".join(q["options"].values())).lower()
    for key in UNIT_RULES.get(u, []):
        name, rx = T[key]
        if re.search(rx, t): return name
    return UNIT_DEFAULT.get(u, "General")
