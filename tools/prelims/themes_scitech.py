"""Science & Technology + Environment topic tagging for prelims questions: per book unit, first matching rule wins."""
import re

T = {
 # ---- General science (unit 1)
 "light": ("Physics: Light, Optics & Waves", r"light|optic|lens|mirror|refract|reflect|rainbow|spectrum|colour|color|wavelength|laser|prism|lumin|vision|telescope|microscope|ultraviolet|infrared|radiation"),
 "sound": ("Physics: Sound & Waves", r"sound|acoustic|echo|sonar|frequency|decibel|ultrasonic|infrasonic|doppler|resonance|pitch"),
 "elec": ("Physics: Electricity, Magnetism & Electronics", r"electric|current|voltage|resist|magnet|fuse|circuit|conductor|semiconductor|transistor|diode|capacitor|battery|cell\b|charge|transformer|generator|motor|ampere|watt"),
 "heat": ("Physics: Heat, Thermodynamics & Matter", r"heat|temperature|thermo|boil|melt|freez|evapor|vapour|vapor|latent|thermal|kelvin|celsius|pressure|density|buoyan|surface tension|viscos|float|gas law|humidity|dew"),
 "mech": ("Physics: Motion, Force & Gravitation", r"motion|force|gravit|velocity|acceleration|momentum|inertia|weight|mass|friction|newton|orbit|satellite speed|escape velocity|centrifugal|pendulum|projectile|energy|work|power"),
 "nuclear": ("Physics: Atomic & Nuclear", r"atom|nucle|isotope|radioactiv|fission|fusion|electron|proton|neutron|quark|boson|higgs|particle|half.life|uranium|plutonium|thorium"),
 "chem": ("Chemistry in Everyday Life", r"acid|base|alkali|salt|ph\b|oxid|reduc|element|compound|metal|alloy|polymer|plastic|fibre|fiber|soap|detergent|cement|glass|chemical|carbon|hydrogen|oxygen|nitrogen|sulph|chlor|sodium|calcium|iron|copper|gold|silver|mercury|lead|zinc|aluminium|graphite|diamond|gas|baking|bleach|fertili"),
 "disease": ("Biology: Diseases, Health & Medicine", r"disease|virus|bacteri|infection|vaccin|antibiot|cancer|diabetes|malaria|tuberculosis|hiv|aids|hepatitis|dengue|covid|corona|polio|immun|antigen|antibod|drug|medicine|pathogen|fung|parasite|epidemic|pandemic|allergy|blood pressure|cholesterol"),
 "nutrition": ("Biology: Nutrition & Vitamins", r"vitamin|nutrient|protein|carbohydrate|fat\b|mineral|deficiency|diet|food|calor|iodine|anaemia|anemia|fortif|enzyme|digest"),
 "human": ("Biology: Human Body & Physiology", r"human|body|blood|heart|brain|kidney|liver|lung|bone|muscle|nerve|hormone|gland|insulin|eye|ear|skin|organ|cell\b|tissue|reproduct|pregnan|hemoglobin|haemoglobin|rbc|wbc|platelet"),
 "genetics": ("Biology: Genetics & Cell Biology", r"gene|dna|rna|chromosom|heredit|mutation|clone|cloning|stem cell|cell division|mitochond|genome|allele|mendel|sex determination"),
 "plants": ("Biology: Plants, Animals & Microbes", r"plant|photosynth|leaf|root|seed|flower|fruit|pollinat|chlorophyll|animal|insect|bird|mammal|reptile|fish|organism|species|microb|algae|yeast|lichen|fungi"),
 # ---- Applied science (unit 2)
 "space": ("Space Technology & Missions", r"space|isro|satellite|rocket|launch|orbit|moon|lunar|mars|chandrayaan|mangalyaan|gaganyaan|aditya|nasa|telescope|planet|comet|asteroid|galax|black hole|gravitational wave|exoplanet|pslv|gslv|navic|gps|remote sensing|cosmic|star\b|sun\b|solar wind|universe|big bang"),
 "defence": ("Defence Technology", r"missile|defence|defense|drdo|weapon|submarine|aircraft carrier|fighter|tank|radar|stealth|hypersonic|ballistic|cruise|agni|prithvi|brahmos|akash|nag\b|tejas|drone|uav|warship"),
 "it": ("IT, AI, Computing & Communication", r"computer|internet|software|artificial intelligence|\bai\b|machine learning|blockchain|quantum|cloud|cyber|data|digital|5g|4g|wi.?fi|li.?fi|bluetooth|optical fibre|fiber optic|semiconductor|chip|robot|bot\b|algorithm|encryption|crypto|virtual reality|augmented|metaverse|iot|internet of things|broadband|telecom|mobile|smartphone|e.?sim|deepfake|chatgpt|llm|web 3"),
 "biotech": ("Biotechnology & Genetic Engineering", r"biotech|genetic(ally)? engineer|gm crop|transgenic|genome edit|crispr|cas9|recombinant|bt\b|bt.cotton|gene therap|stem cell|clone|cloning|dna finger|bioinformat|biopharm|biosimilar|synthetic biology|mrna|plasmid|probiotic|three.parent|mitochondrial replacement"),
 "health": ("Health Technology, Vaccines & Drugs", r"vaccin|drug|antibiot|antimicrobial|resistance|diagnos|test kit|medical|hospital|telemedicine|therapy|pharma|generic|insulin|virus|disease|covid|polio|rotavirus|hepatitis|tuberculosis|malaria"),
 "nano": ("Nanotechnology & New Materials", r"nano|graphene|carbon nanotube|fullerene|material|polymer|biodegradable plastic|bioplastic|superconduct|smart material|aerogel|3d print|additive manufactur"),
 "energy": ("Energy Technology", r"energy|nuclear reactor|reactor|fuel cell|hydrogen|battery|lithium|solar|wind|biofuel|ethanol|biomass|geothermal|tidal|thorium|fast breeder|power plant|electric vehicle|\bev\b|smart grid|carbon capture"),
 "misc_sci": ("General Applied Science", r"technology|invention|device|science"),
 # ---- Environment (units 3-7)
 "ecosys": ("Ecosystems, Food Chains & Ecological Concepts", r"ecosystem|food chain|food web|trophic|producer|consumer|decomposer|ecological|ecology|succession|niche|ecotone|edge effect|biome|biomass|productivity|pyramid|keystone|symbiosis|mutualism|commensal|parasitism|carrying capacity|biogeochemical|nitrogen cycle|carbon cycle|phosphorus cycle|biosphere"),
 "wetland": ("Wetlands, Mangroves, Forests & Habitats", r"wetland|mangrove|coral|estuar|lagoon|marsh|swamp|forest|grassland|desert|tundra|savanna|ocean|marine|reef|habitat|soil|watershed"),
 "air": ("Air Pollution & Pollutants", r"air pollution|air quality|\baqi\b|particulate|pm ?2\.5|pm ?10|smog|ozone|sulphur dioxide|nitrogen oxide|carbon monoxide|volatile organic|vocs?\b|smoke|emission|stubble|black carbon|aerosol|acid rain|fly ash"),
 "water": ("Water Pollution & Eutrophication", r"water pollution|eutroph|algal bloom|\bbod\b|biochemical oxygen|cod\b|fluoride|arsenic|nitrate|sewage|effluent|groundwater|microplastic|oil spill|dead zone|heavy metal"),
 "waste": ("Waste Management & Hazardous Substances", r"waste|plastic|e.?waste|landfill|recycl|compost|incinerat|hazardous|chemical|pesticide|lead|mercury|cadmium|asbestos|persistent organic|radioactive|nuclear waste|sanitation|biomedical"),
 "pa": ("Protected Areas, National Parks & Reserves", r"national park|sanctuary|tiger reserve|biosphere reserve|protected area|conservation reserve|community reserve|eco.?sensitive|elephant reserve|ramsar site|world heritage|hotspot|corridor"),
 "species": ("Species, Fauna & Flora", r"species|animal|bird|mammal|reptile|amphibian|fish|insect|tiger|lion|leopard|cheetah|elephant|rhino|dolphin|turtle|crocodile|vulture|bustard|plant|tree|orchid|flora|fauna|endemic|invasive|alien|pollinator|bee|frog|snake|whale|shark|deer|monkey|bat\b"),
 "conslaw": ("Conservation Status, Laws & Programmes", r"iucn|red list|critically endangered|endangered|vulnerable|schedule|wildlife \(protection\)|wildlife protection act|cites|project tiger|project elephant|captive breeding|ex.situ|in.situ|biodiversity act|national biodiversity|seed bank|gene bank"),
 "ghg": ("Greenhouse Gases, Global Warming & Climate Science", r"greenhouse|global warming|carbon dioxide|methane|nitrous oxide|climate change|temperature rise|warming|el ni|la ni|monsoon|ocean acidification|sea level|glacier|permafrost|albedo|feedback|black carbon|ozone|cfc|hfc|halon"),
 "carbon": ("Carbon Markets, Finance & Mitigation Technologies", r"carbon credit|carbon market|carbon tax|carbon sink|carbon sequestration|carbon capture|net.?zero|carbon neutral|offset|emission trading|green bond|climate finance|adaptation fund|green climate fund|geoengineering|cloud seeding|direct air capture|blue carbon"),
 "intl": ("International Conventions & Agreements", r"unfccc|kyoto|paris agreement|cop\d*|conference of parties|ipcc|montreal|kigali|vienna|cbd\b|convention on biological|nagoya|cartagena|ramsar|cites|bonn|basel|rotterdam|stockholm|minamata|unccd|desertification|unep|ipbes|agenda 21|rio|sdg|sustainable development goal|ndc|nationally determined|global environment facility|\bgef\b|cms\b|iwc|ise"),
 "india_env": ("Indian Environmental Laws, Bodies & Missions", r"ngt|national green tribunal|cpcb|pollution control board|environment.*act|forest.*act|air.*act|water.*act|eia|environmental impact|napcc|national action plan|mission|moefcc|ministry of environment|compensatory afforestation|campa|green india|namami gange|national clean air|swachh|biodiversity authority|state action plan|forest rights"),
}
UNIT_RULES = {
 1: ["nuclear", "light", "sound", "elec", "heat", "mech", "genetics", "disease", "nutrition", "human", "plants", "chem"],
 2: ["space", "defence", "biotech", "it", "nano", "energy", "health", "misc_sci"],
 3: ["wetland", "ecosys", "species"],
 4: ["air", "water", "waste", "ghg"],
 5: ["pa", "conslaw", "species", "intl", "ecosys"],
 6: ["carbon", "ghg", "intl"],
 7: ["intl", "india_env", "carbon", "pa"],
}
UNIT_DEFAULT = {1: "Chemistry in Everyday Life", 2: "General Applied Science", 3: "Ecosystems, Food Chains & Ecological Concepts",
                4: "Waste Management & Hazardous Substances", 5: "Species, Fauna & Flora",
                6: "Greenhouse Gases, Global Warming & Climate Science", 7: "International Conventions & Agreements"}

def theme_of(q, u):
    t = (q["stem"] + " " + " ".join(q["options"].values())).lower()
    for key in UNIT_RULES.get(u, []):
        name, rx = T[key]
        if re.search(rx, t): return name
    return UNIT_DEFAULT.get(u, "General")
