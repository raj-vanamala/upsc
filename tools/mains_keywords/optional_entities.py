"""Keywords for the Essay and PSIR (Paper I and II) PYQs, used by build_mains_keywords.py on top of
the GS lists. Same regex rules: alternatives split on top-level '|', "CS:" = case-sensitive,
all others case-insensitive with a leading word boundary.

OTYPES     extra type id -> (label, icon)
OCURATED   type id -> list of (label, regex); a type may also be a GS type (polity, ir...)
ONLY       type id or entity id -> set of papers it is matched on (default: every paper)
PAPER_SKIP paper -> GS entity ids not matched on that paper (they are too generic there,
           e.g. "Justice: just vs unjust" on PSIR, where the theory keywords below are precise)
"""
PSIR = {"PSIR1", "PSIR2"}

OTYPES = {
    "thinker":  ("Thinkers & scholars", "🧠"),
    "ptheory":  ("Political theory & ideologies", "📐"),
    "irtheory": ("IR theory & world-order concepts", "🌐"),
    "essay":    ("Essay themes & motifs", "✒️"),
}

OCURATED = {
"thinker": [
    ("Plato", r"Plato"), ("Aristotle", r"Aristotle|Aristotelian"), ("Machiavelli", r"Machiavelli"),
    ("Hobbes", r"Hobbes|Hobbesian"), ("Locke", r"Locke"), ("Rousseau", r"Rousseau|general will"),
    ("J.S. Mill", r"J\. ?S\. Mill|John Stuart Mill|CS:\bMill('s)?\b"), ("Bentham", r"Bentham"),
    ("Karl Marx", r"(?<!Neo-)Marx\b|Marx's|Karl Marx"), ("Gramsci", r"Gramsci"), ("Hannah Arendt", r"Arendt|vita activa"),
    ("John Rawls", r"Rawls|Rawlsian"), ("Nozick", r"Nozick|entitlement theory"), ("Laski", r"Laski"),
    ("C.B. Macpherson", r"Macpherson"), ("Bhikhu Parekh", r"Bhikhu Parekh"), ("Foucault", r"Foucault"),
    ("Marcuse & Frankfurt School", r"Marcuse|Frankfurt School"), ("Mary Wollstonecraft", r"Wollstonecraft"),
    ("Karl Popper", r"Popper|open society"), ("Fukuyama (End of History)", r"Fukuyama|end of history"),
    ("Amartya Sen", r"Amartya Sen|capability (approach|theory)"), ("Dworkin", r"Dworkin|rights as trumps"),
    ("Kautilya / Arthashastra", r"Kautilya|Chanakya|Arthashastra|Saptanga"), ("Sri Aurobindo", r"Aurobindo"),
    ("Sir Syed Ahmad Khan", r"Sir Syed|Syed Ahmad"), ("M.N. Roy", r"M\. ?N\. Roy|Manabendra Nath Roy|radical humanis"),
    ("Hans Morgenthau", r"Morgenthau"), ("Kenneth Waltz", r"Waltz"), ("Joseph Nye", r"Joseph Nye"),
    ("Immanuel Wallerstein", r"Wallerstein"), ("Granville Austin", r"Granville Austin"), ("Ivor Jennings", r"Ivor Jennings"),
    ("S. Jaishankar", r"Jaishankar"), ("Mussolini", r"Mussolini"),
],
"ptheory": [
    ("Approaches to political theory (behavioural, normative...)", r"behaviou?ral|post-behaviou?ral|normative approach|empirical political|systems approach|institutional approach|philosophical approach|interpretive approach|psychological approach|credo of relevance|(decline|resurgence) of political theory|meanings inherent in the term .political."),
    ("Theories & nature of the State", r"theor(y|ies) of (the )?state|(liberal|pluralist|neo-liberal|post-colonial|feminist|marxist) (theory|perspective|critique) of (the )?state|post-colonial state|post-modern state|nature of (the )?(modern )?states?|approach towards the state|perspective of State|elements of the State|statecraft|tools of legitimation"),
    ("Liberalism", r"liberalism|liberal (theory|democra|perspective|feminism|self|principles|outlook)|classical and modern theories"),
    ("Neo-liberalism", r"neo-?liberal"),
    ("Marxism", r"Marxis[mt]|Marxian|Marx's|alienation|class struggle|concept of class|revolution in permanence"),
    ("Capitalism", r"capitalis[mt]|capitalist (economies|world)"),
    ("Socialism", r"socialism|Fabian|state socialism|socialists? in|socialist economies"),
    ("Feminism", r"feminis|patriarch|personal is political|legal subordination of one sex|women suffrage|eco-feminism"),
    ("Gandhism, Swaraj & trusteeship", r"Gandhism|Gandhian|Swaraj|Gram Swaraj|trusteeship|satyagraha"),
    ("Multiculturalism & cultural relativism", r"multi-?cultural|cultural relativism|universalism|Asian Values"),
    ("Communitarianism", r"communitarian"),
    ("Post-colonialism & post-modernism", r"post-?colonial|post-?modern|Eurocentri"),
    ("Justice (Rawls, distributive, communitarian)", r"justice"),
    ("Liberty & freedom", r"liberty|freedom of the pike|negative and positive|concept of freedom|notion of freedom|freedom and liberty"),
    ("Rights & human rights (theory)", r"human rights|theories of rights|rights of the man|right to property|generations of human rights|rights as trumps|multicultural perspective on rights"),
    ("Models of democracy (representative, deliberative, elite)", r"deliberati|participatory democracy|representative democracy|elit(e|ist) theory|substantive democracy|democratic (backsliding|backlash)|modernization thesis|theory of democracy|views on democracy|democracy promotion"),
    ("Power (concept, bases, theories)", r"concept of power|nature (and meaning )?of power|bases of power|view on power|power and hegemony|power, authority|allocation and utilization of power"),
    ("Hegemony", r"hegemon"),
    ("Legitimacy, authority & political obligation", r"legitima|political obligation|political authority|authority and obligation"),
    ("Ideology & end-of-ideology debate", r"ideolog"),
    ("State of nature & social contract", r"state of nature|social contract"),
    ("Constitutionalism & constitutional morality", r"constitutionalism|constitutional morality|State limiting its own power|limited government"),
    ("Political thought: Indian & Western traditions", r"political thought|Dharma ?shastra|Dharamshastra|Buddhist (traditions|thought)|Dhamma|duty-centric"),
    ("Decentralisation (political & administrative)", r"decentrali"),
    ("Political participation, socialisation & clientelism", r"political participation|participation of the|increased participation|political sociali[sz]ation|client[ie]?lism|patronage|construct citizenship"),
    ("Perspectives on the national movement (Marxist, Dalit...)", r"(Marxist|Dalit|radical humanist|socialist|liberal) perspective|perspectives? on (the )?Indian national|role of socialists"),
    ("Social & environmental movements", r"social movements?|environment(al|alist)? movements?|environmentalism|Chipko|anti-arrack|Tuticorin|civil libert(y|ies) movement|workers. movement|peasant movements?|Dalit (movement|struggle)|LGBT|Red Lipstick"),
    ("Ethnicity & identity politics", r"ethnic(ity)?|identity|identities|relative deprivation"),
    ("Coalition politics & party system", r"coalition|one-party|one dominant party|party system|regional (political )?parties|intra-party|political personalities"),
    ("Electoral behaviour, voting & delimitation", r"electoral behaviou?r|voting behaviou?r|behaviour of voters|voter turnout|electoral (democracy|systems?)|astroturfing|caste census|delimitation|ascriptive politics"),
    ("Comparative method & approaches", r"comparative (method|politics|political analysis|analysis of politics)|political economy approach|political[- ]sociolog|comparing the States"),
],
"irtheory": [
    ("Realism & neo-realism", r"realis[mt]|neo-?realis|hyper-realist|Morgenthau|Waltz|anarchical world"),
    ("Idealism & liberal institutionalism", r"idealis[mt]|idealist approach|complex interdependence|liberal institutional"),
    ("Marxist & world-systems approach (IR)", r"world[- ]systems?|dependency theory|Marxist approach"),
    ("Functionalism", r"functionalis|functional and system"),
    ("Balance of power", r"balance of power"),
    ("National interest", r"national interest"),
    ("Collective security & R2P", r"collective security|responsibility to protect|CS:\bR2P\b"),
    ("Deterrence, NFU & nuclear doctrine", r"deterren|no first use|CS:\bNFU\b|nuclear (policy|doctrine|question|order|security|Rubicon)|global nuclear"),
    ("Disarmament & arms race", r"disarmament|arms race|arms trade|denucleari[sz]|socio-economic impacts of arms"),
    ("Polarity & world order (uni/bi/multipolar)", r"bi-?polar|multi-?polar|uni-?polar|polarity|power transition|world order|international political order|Asian century"),
    ("Transnational actors & MNCs", r"transnational|CS:\bTNCs?\b|CS:\bMNCs?\b|multinational corporations|non-state actors"),
    ("NIEO & the international economic order", r"CS:\bNIEO\b|New International Economic Order|Bretton ?Woods|CMEA|Council (of|for) Mutual Economic|international economic (order|system)|global economic order|GATT"),
    ("Regionalism & regional integration", r"regionali[sz]ation|regional (integration|organi[sz]ation|groupings?|cooperation|co-operation|problems)|regionness|least integrated"),
    ("Human security & non-traditional security", r"human security|non-traditional security|food and environmental crises"),
    ("Diplomacy (public, parliamentary, coalitional)", r"diplomacy|diplomatic"),
    ("Collapse of the USSR & post-Cold War order", r"Soviet|CS:\bUSSR\b|post-cold war|post-Cold War"),
    ("US-China rivalry", r"Sino-American|US-China|Chinese Dream|America First"),
    ("Foreign policy: determinants, phases & institutions", r"determinant|features of India.s foreign policy|qualitative shifts|current foreign policy|peaceful co-?existence|Panchsheel|phases of India.s foreign policy|foreign policy (making|choices|objectives)|philosophical foundations|strategic culture|continuity and change|Nehruvian|National Security Council|turnaround in the trajectory"),
    ("Strategic partnership & alliances", r"strategic (partnership|partners|and global partnership)|formal allies|security alliance|NATO"),
    ("Sanctions, tariffs & deglobalisation", r"sanctions|tariff|deglobali|trade barriers|protectionis"),
],
"polity": [
    ("Planning: Nehruvian & Gandhian perspectives", r"Nehruvian perspective of planning|perspective on planning|economic planning|role of planning|politics of economic growth"),
    ("Sources & founding principles of the Constitution", r"British Constitution|constitutional antecedents|historical process|founding principles|first constitutional amendment|Lawyers. Paradise|cornerstone of a nation|social revolution|Constitution makers|unity and integrity of India"),
    ("Constitutional remedies (Article 32, writs)", r"constitutional remedies|legal remedies|Part III|writs?\b|Article 32\b"),
    ("Executive power, its growth & limits", r"powers of the executive|towards executive|executive dominance|Lieutenant Governors?|a legislature and an executive"),
    ("Parliament: working & decline", r"functioning of the Indian Parliament|Indian Parliament|Parliament in the last|sovereign parliament|parliamentary (supremacy|sovereignty)"),
],
"social": [
    ("Backward classes & OBC politics", r"backward classes|CS:\bOBCs?\b|Mandal|backwardness|historically disadvantaged"),
],
"env": [
    ("Environmental protection & degradation", r"protection of (the )?environment|environmental (degradation|concerns|governance|crisis|protection)|environment protection|preventing environmental"),
    ("Climate negotiations (COPs, Paris)", r"CS:\bCOP-?\s?\d+|Glasgow|Paris Climate|climate (control|negotiations|agreement)"),
],
"essay": [
    ("Life, journey & experience", r"life\b|journey|years teach|experiences?\b|step twice"),
    ("Happiness, joy & gratitude", r"happiness|joy\b|gratitude|grateful|smile|tranquil|contentment"),
    ("Truth, reality & reason", r"truth|real\b|reality|rational"),
    ("Knowledge, wisdom & thinking", r"knowledge|wisdom|thinking|thought|mind\b|ideas?\b|doubter|reason\b|questions than answers"),
    ("Education & learning", r"educat|classrooms?|school|learn|lessons"),
    ("Science, research & innovation", r"science|scientific|research|innovation|mathematics"),
    ("Creativity, imagination & the arts", r"creativity|inspiration|magical|poets?\b|music|imagination"),
    ("Courage, adversity & failure", r"courage|adversity|bitter|sink\b|being wrong|brave|harbour|shelving|doing nothing"),
    ("Values, morality & character", r"values|morality|moral\b|principles|character|ethical|greed"),
    ("Power & leadership", r"power\b|leaders?\b|followers|rules the world|empires"),
    ("Choice & decision-making", r"choice|decision"),
    ("Self, perception & self-discovery", r"self\b|self-discovery|perception|awareness|mindful|wander"),
    ("Nature, forests & environment", r"nature|natural|forests?|deserts?|climate|thorn|bud\b|water"),
    ("History, past & civilisation", r"history|past\b|civili[sz]ation|culture"),
    ("Gender & social justice", r"women|woman|girls|boys|patriarchy|gender|engendered|justice|charity|cradle"),
    ("Economy, growth & poverty", r"economic|economy|growth|poverty|prosperity|jobs?\b|jobless|farming|wealth|luxury|materialism|need brings"),
    ("Technology & the digital world", r"technolog|cyberspace|internet|digital|social media|artificial intelligence"),
    ("War, conflict & peace", r"war\b|enemy|fight|elephants|border disputes"),
    ("Democracy, governance & federalism", r"federalism|democracy|best practices|media\b|between States|fiscal ties"),
    ("Paradox & irony", r"oxymoron|ironies|ambiguit|paradox"),
    ("Simplicity & wantlessness", r"simplicity|simplest|simple\b|wantlessness"),
    ("Foresight & timing", r"repair the roof|sun is shining|time to\b|foresight"),
    ("Individual & society", r"individual|society|societies|humanity"),
],
}

ONLY = {
    "essay": {"ESSAY"},
    "ptheory:justice-rawls-distributive-communitarian": PSIR,
    "ptheory:liberty-freedom": PSIR,
    "ptheory:decentralisation-political-administrative": PSIR,
    "ptheory:ethnicity-identity-politics": PSIR | {"GS1", "GS2"},
    "irtheory:diplomacy-public-parliamentary-coalitional": PSIR | {"GS2"},
}

PAPER_SKIP = {p: {
    "ethics:moral-thinkers-philosophers", "history:russian-revolution-communism", "gov:decentralisation-multilevel-planning",
    "ethics:justice-just-vs-unjust", "ethics:international-ethics-realpolitik", "scitech:science-society",
    "ethics:paternalism-beneficence-autonomy", "ethics:discipline-obedience-in-organisations", "ethics:character-virtues-forgiveness",
    "econ:infrastructure-roads-rail-ports-airports", "polity:right-to-vote-electoral-rolls",
    "culture:architecture-general", "polity:alternative-dispute-resolution", "ethics:objectivity-impartiality",
} for p in PSIR}
PAPER_SKIP["ESSAY"] = {"geo:hot-deserts-their-location", "ethics:justice-just-vs-unjust", "scitech:science-society", "ethics:happiness-peace-success",
                       "ethics:honesty-truthfulness", "ethics:character-virtues-forgiveness"}
# Essay topics are metaphors ("the hand that rocks the cradle", "step twice in the same river"): only these
# types are matched there, so geography, history, culture and ethics words don't create false keywords.
PAPER_TYPES = {"ESSAY": {"essay", "social", "econ", "ir", "gov", "scitech", "country", "org", "polity", "env"}}
PAPER_SKIP["ESSAY"] |= {"polity:parliamentary-privileges", "env:biodiversity-conservation"}
