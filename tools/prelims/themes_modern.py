"""Modern History topic/theme tagging for prelims questions: per book unit, first matching rule wins."""
import re

T = {
 # Unit 1: Europeans & consolidation of British rule
 "europeans": ("Advent of Europeans & Trading Companies", r"portugu|vasco|albuquerque|almeida|dutch|danish|danes|french|dupleix|carnatic war|pondicherry|chandernagore|goa|surat|factor(y|ies)|east india company|royal charter|farman|dastak|hawkins|thomas roe|ostend|swedish"),
 "conquest": ("British Expansion & Wars", r"plassey|buxar|allahabad|diwani|anglo.?(mysore|maratha|sikh|burmese|afghan|nepal)|mysore war|maratha war|sikh war|subsidiary alliance|doctrine of lapse|annex|wellesley|dalhousie|clive|warren hastings|cornwallis|tipu|haidar|ranjit singh|siraj|mir jafar|mir qasim|treaty of (salbai|bassein|seringapatam|amritsar|lahore|sugauli|mangalore|madras|purandar|srirangapatna)|nawab|awadh|bengal"),
 "economy": ("Colonial Economy & Land Revenue", r"permanent settlement|zamindari|ryotwari|mahalwari|land revenue|drain|de.?industriali|commerciali[sz]ation|indigo|plantation|railway|famine|home charges|tariff|free trade|cotton|textile|jute|tea|opium|banking|managing agency|munro|thomason|holt mackenzie|naoroji|economic"),
 # Unit 2: Rebellions & reform movements
 "revolt1857": ("Revolt of 1857", r"1857|sepoy|mutiny|mangal pandey|rani (of )?jhansi|lakshmibai|nana saheb|tantia|tatya|kunwar singh|bahadur shah|begum hazrat mahal|maulvi|enfield|kanpur|meerut|lucknow"),
 "tribal": ("Peasant, Tribal & Civil Uprisings", r"santhal|santal|munda|birsa|kol\b|bhil|khond|kuki|ahom|rampa|koya|tana bhagat|ulgulan|sanyasi|fakir|poligar|paika|pagal panthi|faraizi|wahabi|kuka|moplah|mappila|indigo revolt|nil darpan|deccan riots|pabna|peasant|tribal|uprising|rebellion|revolt|khasi|singpho|chuar|ho\b|kachari|jaintia|naga|rani gaidinliu|tebhaga|telangana|eka|bardoli|champaran|kheda|kisan sabha|tribe"),
 "reform": ("Socio-Religious Reform Movements", r"brahmo|arya samaj|prarthana|ramakrishna|vivekananda|theosoph|annie besant|dayanand|ram ?mohan|roy|vidyasagar|widow|sati|child marriage|age of consent|satyashodhak|phule|jyotiba|savitribai|narayana guru|sndp|self.respect|periyar|aligarh|syed ahmad|deoband|ahmadiyya|young bengal|derozio|tattvabodhini|keshab|ranade|pandita ramabai|social reform|depressed class|untouchab|temple entry|vaikom|guruvayur|ambedkar|mahar|harijan|bahishkrit|singh sabha|akali|gurdwara|parsi reform|rahnumai|seva sadan|servants of india|women|education of girls"),
 # Unit 3: Emergence of nationalism 1857-1919
 "early_nat": ("Early Nationalism & the Moderates (INC 1885-1905)", r"indian national congress|congress session|\binc\b|hume|wedderburn|moderate|naoroji|gokhale|pherozeshah|surendranath|banerjea|ilbert|vernacular press|east india association|indian association|madras mahajan|poona sarvajanik|bombay presidency association|landholders|british indian association|first session|president of (the )?(indian national )?congress|safety valve|petition"),
 "swadeshi": ("Partition of Bengal, Swadeshi & the Extremists", r"partition of bengal|swadeshi|boycott|extremist|tilak|lal.?bal.?pal|lajpat|bipin|aurobindo|surat split|national education|national council of education|anushilan|jugantar|swaraj|home rule|ganapati|shivaji festival|1905|1907|muslim league|morley|minto|1909|separate electorate|lucknow pact|1916"),
 "revolutionary": ("Revolutionary Nationalism", r"revolutionar|ghadar|ghadr|komagata|india house|abhinav bharat|savarkar|chapekar|khudiram|bhagat singh|hsra|hindustan republican|azad|chandrashekhar|kakori|chittagong|surya sen|bina das|madan ?lal dhingra|rash behari|bagha jatin|lahore conspiracy|delhi conspiracy|alipore|berlin committee|provisional government|bomb|assassin|meerut conspiracy"),
 # Unit 4: Mass nationalism 1919-1947
 "gandhi_early": ("Gandhian Movements (1917-1922)", r"gandhi|satyagraha|champaran|kheda|ahmedabad mill|rowlatt|jallianwala|hunter commission|khilafat|non.?cooperation|chauri chaura|tilak swaraj fund|sabarmati|tolstoy|phoenix|south africa|hind swaraj"),
 "civil_dis": ("Civil Disobedience to Quit India (1927-1942)", r"simon commission|nehru report|purna swaraj|poorna swaraj|lahore session|dandi|salt|civil disobedience|round table|gandhi.?irwin|communal award|poona pact|karachi|individual satyagraha|august offer|cripps|quit india|do or die|parallel government|1942|1930|1931|1932|congress ministr|1937 election|provincial autonomy|swaraj party|swarajist|c\. ?r\. das|motilal|no.changer|harijan|tribhuvan"),
 "inde": ("Towards Independence & Partition (1942-47)", r"\bina\b|indian national army|azad hind|subhas|bose|rin mutiny|ratings|red fort trial|wavell|simla conference|cabinet mission|interim government|direct action|mountbatten|partition|independence act|constituent assembly|radcliffe|princely state|integration|accession|patel|v\. ?p\. ?menon|pakistan resolution|two.nation|cr formula|rajaji|desai.?liaqat"),
 "left": ("Left, Labour, Peasant & Other Movements", r"communist|socialist|congress socialist|\bcsp\b|trade union|aituc|labour|kisan|peasant|left|royist|m\. ?n\. ?roy|forward bloc|swaraj party|justice party|unionist|hindu mahasabha|rss|depressed|state.?s people|praja mandal"),
 # Unit 5: Governance
 "acts": ("Constitutional & Administrative Development (Acts)", r"regulating act|pitt.?s india act|charter act|government of india act|indian councils act|council act|1773|1784|1793|1813|1833|1853|1858|1861|1892|1909|1919|1935|dyarchy|diarchy|montagu|chelmsford|morley.minto|federal court|provincial autonomy|governor.general|viceroy|secretary of state|board of control|legislative council|act of"),
 "admin": ("Administration: Civil Services, Police, Judiciary", r"civil service|ics\b|covenanted|aitchison|lee commission|statutory civil|police|judici|judicial|court|sadar|adalat|cornwallis code|codification|macaulay|penal code|law commission|army|military|local self.government|ripon|municipal|district collector|decentrali[sz]ation"),
 "educ": ("Education, Press & Social Legislation", r"education|wood.?s despatch|hunter commission|sadler|raleigh|university|macaulay.?s minute|downward filtration|wardha|sargent|press|newspaper|journal|vernacular|gagging|licensing|censorship|sati regulation|widow remarriage|age of consent|sarda|child marriage|female infanticide|slavery|census|survey|archaeolog"),
 # Unit 6: Miscellaneous
 "persons": ("Personalities, Books & Newspapers", r"wrote|author|book|newspaper|journal|weekly|edited|founded|founder|biograph|poem|song|play|novel|autobiograph|translated|associated with|known as|title|sobriquet|popularly|who among|personalit"),
 "misc_events": ("Sessions, Organisations & Events", r"session|organisation|organization|association|society|sabha|league|samaj|conference|committee|commission|movement|party|founded in|established"),
 "art_sci": ("Art, Culture, Science & Archaeology in the Colonial Period", r"archaeolog|excavat|asiatic society|william jones|prinsep|cunningham|marshall|curzon|museum|painting|art school|bengal school|abanindranath|ravi varma|science|bose|raman|saha|survey of india|great trigonometr|handloom"),
}

UNIT_RULES = {
    1: ["europeans", "conquest", "economy"],
    2: ["revolt1857", "reform", "tribal", "economy"],
    3: ["revolutionary", "swadeshi", "early_nat", "acts", "economy", "reform"],
    4: ["inde", "civil_dis", "gandhi_early", "left", "revolutionary", "tribal", "acts"],
    5: ["educ", "acts", "admin", "economy"],
    6: ["art_sci", "revolt1857", "revolutionary", "inde", "civil_dis", "gandhi_early", "swadeshi", "early_nat", "reform", "tribal", "left",
        "conquest", "europeans", "acts", "educ", "admin", "economy", "persons", "misc_events"],
}
UNIT_DEFAULT = {1: "British Expansion & Wars", 2: "Socio-Religious Reform Movements", 3: "Early Nationalism & the Moderates (INC 1885-1905)",
                4: "Civil Disobedience to Quit India (1927-1942)", 5: "Constitutional & Administrative Development (Acts)",
                6: "Personalities, Books & Newspapers"}

def theme_of(q, u):
    t = (q["stem"] + " " + " ".join(q["options"].values())).lower()
    for key in UNIT_RULES.get(u, []):
        name, rx = T[key]
        if re.search(rx, t): return name
    return UNIT_DEFAULT.get(u, "General")
