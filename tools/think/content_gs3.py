"""Hand-written content for the GS3 'Think' panel. No facts or figures: only prompts for brainstorming.
Imported by build_gs3_think.py."""

STEPS = [
 ("Read", "Circle the task words and count the parts. Find the one word that narrows the question (structural, recent, critically, India, since 1991). Note the marks, which set your words and time."),
 ("Match", "Pick the shape: is it problem to solution, a scheme audit, concept to application, cause to effect, a judgement, a comparison, a role question, or a trade-off? The shape gives the headings."),
 ("Brainstorm", "Open the theme's six prompts and jot one phrase per prompt, for 60-90 seconds. Cross out whatever the narrowing word rules out."),
 ("Finish", "Sort the phrases under the shape's headings. Pair every problem with a measure. Add one example or number if you have it, and write a forward-looking close."),
]

CLOCK = [
 ["10 marks", "about 150 words", "30 s", "60 s", "5 min", "30 s", "about 7 min"],
 ["12.5 marks", "about 200 words", "40 s", "75 s", "6.5 min", "40 s", "about 9 min"],
 ["15 marks", "about 250 words", "45 s", "90 s", "8 min", "45 s", "about 11 min"],
]

CHECK = ["People: who gains or loses?", "Law: which Act or rule?", "Money: who pays?", "Technology: what can it change?", "Level: Centre, State or local?", "World: what do other countries or treaties add?"]

SKIP = [
 "The question asks for named facts, such as a mission's features, a treaty's goals or a technical term. Recall from notes; use the frame only to organise.",
 "It spans two themes (for example clean technology and biotechnology). Run both frames, three prompts from each.",
 "The tag says 'Define/What is' but the sentence is 'What are the challenges...'. Read the sentence, not the tag.",
]

# shape key -> content
SHAPES = {
 "solve": dict(
   name="Problem → Solution", looks="Challenges, causes or issues, plus suggest, measures, how can, way forward.",
   heads=[["Intro: why it matters", 10], ["Problems or causes, in 3-4 groups", 35], ["What is already being done", 10], ["Measures, one for each problem", 35], ["Forward-looking close", 10]],
   tip="Write the problems first, then fill measures against each. If a problem has no measure, the answer is lopsided."),
 "scheme": dict(
   name="Scheme / policy audit", looks="A scheme, mission, Act, policy or framework, with features, achievements, rationale or 'how far'.",
   heads=[["Why it was needed", 10], ["Key features", 25], ["What it has achieved", 25], ["Gaps and criticism", 25], ["How to fix it", 15]],
   tip="The gaps matter as much as the features. A list of features alone scores average."),
 "concept": dict(
   name="Concept → Application", looks="What is X, how does it work, then where it helps and what it risks.",
   heads=[["Define in two lines", 15], ["How it works", 20], ["Uses, by sector", 30], ["Risks and limits", 20], ["India's position and way forward", 15]],
   tip="Spend words on uses and risks, not on a long definition."),
 "effect": dict(
   name="Cause → Effect", looks="Impact, implications, effects, consequences, factors, why, nexus or links.",
   heads=[["Intro", 10], ["Causes: natural and human, direct and deeper", 30], ["Effects: people, economy, environment, security", 35], ["Example", 10], ["Response", 15]],
   tip="For a 'link' or 'nexus' question, take the links one by one: how A feeds B, and how to break it."),
 "judge": dict(
   name="Judgement", looks="Do you agree, critically, justify, comment on a statement, or a quote to discuss.",
   heads=[["Take a stand in one or two lines", 10], ["Arguments for", 35], ["Arguments against", 35], ["Verdict with conditions", 20]],
   tip="Keep the verdict short and conditional ('yes, if...'). Examiners reward balance."),
 "compare": dict(
   name="Compare", looks="Distinguish, differ from, how is X different, X versus Y.",
   heads=[["Context", 10], ["Table with 3-5 rows", 50], ["What they share", 10], ["Why the difference matters", 30]],
   tip="A table is acceptable in Mains. Then spend your remaining words on why it matters."),
 "role": dict(
   name="Role and significance", looks="Role of X, how does X help, scope, significance, how far, potential.",
   heads=[["Intro", 10], ["Ways it helps, in 3-4 points", 45], ["Limits: how far it works", 25], ["Making it work better", 20]],
   tip="Always include the limit. 'How far' and 'to what extent' ask for it."),
 "recon": dict(
   name="Reconcile a trade-off", looks="Contradiction, dilemma, balance, along with, without compromising.",
   heads=[["Why both sides matter", 15], ["Where they clash", 30], ["Examples", 20], ["The principle that reconciles them", 15], ["Mechanisms to apply it", 20]],
   tip="Do not choose a side. Show that both are legitimate, then offer a way to hold them together."),
}
SHAPE_ORDER = ["solve", "scheme", "concept", "effect", "judge", "compare", "role", "recon"]

# frames: key -> name, topics (data/gs3.json 'topic'), prompts [name, ask, think-of]
FRAMES = {
 "econ_macro": dict(
   name="Economy: growth, jobs, budget, inclusion",
   topics=["Indian Economy & Planning", "Government Budgeting", "Inclusive Growth"],
   prompts=[
    ["Goal", "Which macro goal is at stake?", "growth · jobs · prices · equity · external balance · fiscal health"],
    ["Who and where", "Which sector, group or region is affected?", "agriculture / industry / services · formal-informal · MSMEs · women · poor · States"],
    ["What is blocking", "Is the block on the demand side or the supply side?", "demand · credit · skills · land · logistics · technology · productivity · data"],
    ["Money", "Who pays and how is it financed?", "taxes · borrowing · RBI and rates · FDI or FPI · trade balance"],
    ["Rules and institutions", "Which law, regulator, scheme or Centre-State arrangement matters?", "Act · regulator · scheme · Finance Commission · GST Council · NITI"],
    ["Trade-off and timing", "What is gained and lost, now and later?", "growth vs inflation · efficiency vs equity · Centre vs State · short vs long run · global shock"]]),
 "econ_industry": dict(
   name="Economy: industry, investment, infrastructure, energy",
   topics=["Liberalization & Industrial Policy", "Infrastructure", "Investment Models"],
   prompts=[
    ["Need", "Why is this needed?", "jobs · exports · growth · security of supply · inclusion"],
    ["Capacity gap", "What is missing on the ground?", "capital · land · power · logistics · skills · technology · supply chains"],
    ["Who invests", "Who carries the money and the risk?", "State · private · foreign · PPP · risk sharing · viability"],
    ["Policy tools", "Which lever is used or needed?", "incentives · regulation · reforms · ease of doing business · standards"],
    ["Outcome so far", "What worked and what did not?", "target vs delivery · delays · leakages · regional gaps"],
    ["Balance", "What does it cost elsewhere?", "environment · fiscal burden · regional balance · small firms · global competition"]]),
 "agri": dict(
   name="Agriculture and food",
   topics=["Agriculture & Cropping Patterns", "Farm Subsidies, MSP & PDS", "Food Processing Industries", "Land Reforms"],
   prompts=[
    ["Farmer", "Who is the farmer in this question?", "small holding · income · risk · knowledge · bargaining power · tenure"],
    ["Inputs", "What does production need?", "water · seed · soil · credit · machinery · technology · extension"],
    ["Output and market", "What happens after harvest?", "procurement · MSP · storage · processing · mandis · e-markets · exports"],
    ["State support", "What does the State provide, and at what cost?", "subsidy · insurance · schemes · fiscal cost · WTO limits"],
    ["Food and nutrition", "Who eats and who is left out?", "PDS · buffer · prices · nutrition · consumer"],
    ["Sustainability", "Can it last?", "crop choice · groundwater · soil health · climate · diversification"]]),
 "scitech": dict(
   name="Science and technology",
   topics=["IT, Space, Biotech & IPR", "Science & Technology"],
   prompts=[
    ["What it is", "Can I say the principle in one line?", "idea · how it works · why in news"],
    ["Where it helps", "Which sectors gain?", "health · agriculture · defence · governance · industry · environment · inclusion"],
    ["India's capacity", "What does India have?", "institutions · missions · indigenous vs imported · private role"],
    ["Risks and ethics", "What can go wrong?", "privacy · security · dual use · jobs · access gap · safety · environment"],
    ["Enablers and gaps", "What is missing?", "R&D spending · talent · IPR · standards · regulation · industry-academia link"],
    ["World position", "Where does India stand globally?", "race · treaties and standards · cooperation · strategic autonomy"]]),
 "env": dict(
   name="Environment, climate, water, biodiversity",
   topics=["Climate Change & Global Agreements", "Pollution, Waste & Air Quality", "EIA, Mining & Development Impact", "Wetlands, Biodiversity & Conservation", "Water & River Management"],
   prompts=[
    ["Cause", "What is behind it?", "natural vs human · source sector · place · chain of causes"],
    ["Impact", "Who and what is hurt?", "ecosystem · health · livelihoods · economy · the most vulnerable"],
    ["Rules and bodies", "Which law, regulator or court handles it?", "Act · regulator · tribunal · plan · treaty"],
    ["Global link", "What does the world framework say?", "treaties · commitments · finance · technology transfer · fairness between countries"],
    ["Solutions", "What fixes it?", "technology · nature-based · economic tools · behaviour · enforcement"],
    ["Development trade-off and people", "What does protection cost, and who takes part?", "jobs vs conservation · community role · local participation · enforcement gap"]]),
 "disaster": dict(
   name="Disaster management",
   topics=["Disaster Management"],
   prompts=[
    ["Hazard", "What triggers it, and what makes it worse?", "natural trigger · human aggravator · where and when"],
    ["Exposure and vulnerability", "Who and what is at risk, and why?", "poverty · settlement pattern · infrastructure · terrain · age and gender"],
    ["Before", "What reduces the risk in advance?", "mapping · early warning · building codes · land use · drills"],
    ["During", "What does response need?", "agencies · relief · communication · last-mile reach"],
    ["After", "How does recovery work?", "rehabilitation · insurance · build back better · livelihoods"],
    ["Who governs", "Who is in charge at each level?", "national, State, local · community · funds · global frameworks"]]),
 "security": dict(
   name="Internal security",
   topics=["Border Security & Organized Crime", "Cyber Security & Money Laundering", "Development & Spread of Extremism", "External Actors & Internal Security", "Security Forces & Agencies"],
   prompts=[
    ["Threat and actors", "Who is the threat, and where?", "state and non-state · over-ground workers · criminals · border · hinterland · cyberspace · sea"],
    ["Root causes", "Why does it persist?", "grievance · governance gaps · geography · ideology · economy · outside support"],
    ["Security tools", "What can the State use?", "forces · intelligence · technology · laws · border infrastructure · financial controls"],
    ["Development and trust", "How do you win people over?", "hearts and minds · development works · rehabilitation · local participation"],
    ["Coordination", "Who must work together?", "Centre-State · agencies · neighbours · international cooperation"],
    ["Rights and limits", "What must the State not cross?", "civil liberties · rule of law · human rights · proportionality · accountability"]]),
}
FRAME_ORDER = ["econ_macro", "econ_industry", "agri", "scitech", "env", "disaster", "security"]

# worked examples: (question prefix from data/gs3.json or None for own question, frames, shape, {prompt index: points}, closing note)
OWN_Q = "Mention the structural issues of current account deficit and suggest measures to overcome it."
WORKED = [
 dict(q=OWN_Q, own=True, frames=["econ_macro"], shape="solve", cap="From your own practice. 'Structural' rules out oil spikes and rupee swings as the main cause.",
   pts={0: "external stability, a lasting gap and not a one-year shock", 1: "oil, gold and electronics as import heavyweights · exporters · households that save in gold", 2: "energy import dependence · narrow export base · import-heavy assembly · weak competitiveness · savings below investment", 3: "how the gap is financed: stable investment or volatile portfolio flows · reserves cushion", 4: "incentives for manufacturing · trade deals · logistics policy · clean-energy push · gold schemes", 5: "import curbs vs inputs for exporters · self-reliance vs integration"},
   fin="Group the eight problems into three (energy and gold, export base and competitiveness, savings and financing) and give each a measure."),
 dict(q="What are the challenges before the Indian economy when the world is moving away from free trade", frames=["econ_macro"], shape="solve", cap="Two parts: challenges, then how to meet them.",
   pts={0: "growth and stability under a hostile global trade climate", 1: "exporters, MSMEs, services, workers in export clusters", 2: "market access · cost of production · dependence on few markets or inputs", 3: "capital flow swings · currency pressure · trade balance", 4: "trade agreements · WTO rules · industrial incentives · standards", 5: "self-reliance vs integration · protection vs efficiency"},
   fin="Challenges in three groups (markets, costs, finance) and measures that mirror them."),
 dict(q="Discuss the rationale of the Production Linked Incentive (PLI) scheme", frames=["econ_industry"], shape="scheme", cap="Three parts: rationale, achievements, how to improve.",
   pts={0: "manufacturing share, jobs, exports, supply-chain security", 1: "scale gap in manufacturing · import dependence in key sectors · weak value chains", 2: "State pays for output, firms take the production risk", 3: "incentive tied to sales · sector-wise design · approvals and monitoring", 4: "investment, output and export response vs delays and uneven uptake", 5: "fiscal cost · concentrated benefits · small firms left out · dependence on imported components"},
   fin="Rationale (2 lines), achievements, then gaps, then the improvements (wider base, supplier ecosystem, tracking)."),
 dict(q="Explain the key challenges for India's energy security", frames=["econ_industry", "env"], shape="recon", cap="'Along with growth and sustainability' makes this a trade-off question as well as problem-solution.",
   pts={0: "reliable supply at an affordable price", 1: "import dependence · grid and storage limits · fuel mix · uneven access", 2: "public and private investment in new capacity · risk sharing", 3: "diversify sources and routes · efficiency · reserves · domestic output", 4: "progress in clean capacity · gaps in storage and grid", "env:4": "variable renewables vs dependable supply · cost vs climate target", 5: "affordability for the poor · land and environment limits"},
   fin="Challenges (supply, price, transition), then measures that serve growth and sustainability together."),
 dict(q="Explain the factors influencing the decision of the farmers on the selection of high value crops", frames=["agri"], shape="effect", cap="'Factors' means causes. Group them, do not just list.",
   pts={0: "holding size · risk appetite · knowledge · access to capital", 1: "water, seed, credit and technology available", 2: "assured buyer and price · storage and cold chain · processing nearby", 3: "insurance · schemes · price signals from policy", 4: "demand shifts: urban, export, nutrition", 5: "water stress · soil · climate risk"},
   fin="Group into economic (price, risk), resource (water, inputs) and institutional (market, support)."),
 dict(q="Elucidate the importance of buffer stocks for stabilizing agricultural prices", frames=["agri"], shape="role", cap="Importance, then challenges: a role question with a limits section.",
   pts={0: "price floor and income stability for farmers", 2: "procurement, storage and release steady the market", 3: "carrying cost · procurement incentives", 4: "supplies for the PDS and for shocks", 5: "storage losses · stock accumulation · crop distortion"},
   fin="Importance in three points, then the storage challenges (capacity, losses, cost) and the fixes."),
 dict(q="What is agentic Artificial Intelligence (AI)", frames=["scitech"], shape="concept", cap="Four parts: what, how it works, applications, advantages and risks.",
   pts={0: "AI that plans and acts toward a goal with limited supervision, vs one that only answers", 1: "services, governance, health, industry, research", 2: "research base, private firms, compute and data", 3: "errors without human check · accountability · security · jobs · bias", 4: "regulation · standards · skills · testing", 5: "global race · norms · strategic autonomy"},
   fin="Define briefly, spend the words on applications and risks, close with governance."),
 dict(q="How does nanotechnology offer significant advancements in the field of agriculture", frames=["scitech", "agri"], shape="role", cap="Cross-theme: three prompts from each frame.",
   pts={0: "very small materials that change how inputs work", 1: "targeted delivery of nutrients and protection · sensing · packaging and storage", 2: "research institutions, start-ups", 3: "safety of materials in soil and food · cost", 4: "regulation · affordable products", "agri:0": "small holdings · cost sensitivity", "agri:3": "support so small farmers can reach it"},
   fin="Ways it helps (3-4), limits, then how to put it in reach of small farmers."),
 dict(q="Examine the factors responsible for depleting groundwater in India", frames=["env"], shape="solve", cap="Factors, then steps taken. Matches problem, then solution.",
   pts={0: "over-extraction vs recharge · crop choice · pricing of power and water", 1: "farmers, cities, industry · dry regions", 2: "Acts and regulators · aquifer mapping · community management", 3: "shared aquifers and basins · global water efforts", 4: "recharge structures · efficient irrigation · crop shift · reuse", 5: "livelihood loss if extraction is capped · local participation"},
   fin="Causes in three groups, steps taken, then measures matched to each cause."),
 dict(q="Discuss how the contradiction between 'rapid infrastructure development' and 'disaster-risk reduction'", frames=["disaster", "env"], shape="recon", cap="Trade-off shape. Do not pick a side.",
   pts={0: "fragile terrain made worse by construction", 1: "settlements and roads on slopes and floodplains", 2: "risk mapping before approval · building codes · impact studies", "env:3": "climate and resilience commitments", "env:4": "roads, tunnels and hydropower can be built safely with design limits", 5: "State and local approval · community voice · accountability"},
   fin="Show why both matter, where they clash, an example, then 'build with risk assessment' as the reconciling principle."),
 dict(q="Dam failures are always catastrophic", frames=["disaster"], shape="effect", cap="Causes plus examples. Note the 'two examples' demand.",
   pts={0: "overtopping · structural weakness · extreme rain · poor operation", 1: "downstream settlements and farmland", 2: "inspection · safety audits · inflow forecasting", 3: "alert and evacuation", 4: "rehabilitation and compensation", 5: "who owns and monitors the dam · safety authority"},
   fin="Causes in three groups (natural, structural, human), two examples, then safety measures."),
 dict(q="Explain how narco-terrorism has emerged as a serious threat across the country", frames=["security"], shape="solve", cap="A two-part question: explain the threat, suggest measures.",
   pts={0: "drug cartels and terror outfits that fund each other · border and sea routes", 1: "proximity to producing regions · demand · weak local livelihoods", 2: "border and coast surveillance · financial tracking · agencies · stricter law", 3: "treatment and awareness · alternative livelihoods", 4: "agencies across States · neighbours · international cooperation", 5: "proportionate policing · due process"},
   fin="Threat, then root causes, then tools and coordination, with a rights caution."),
 dict(q="Explain how fake news and disinformation pose threat to Internal Security", frames=["security"], shape="effect", cap="Threat plus the legal changes asked in the same question.",
   pts={0: "organised campaigns by state and non-state actors · platform amplification", 1: "speed of spread · low literacy · weak platform accountability", 2: "takedown powers · platform duties · fact-checking · cyber units", 3: "digital literacy · local trust", 4: "platforms, States, Centre and other countries", 5: "free speech vs control · transparency of orders"},
   fin="Effects on order and security, the legal framework, then the balance with free speech."),
 dict(q="The nature of economic growth in India in recent times is often described as jobless growth", frames=["econ_macro"], shape="judge", cap="Judgement: take a stand, then both sides.",
   pts={0: "growth vs jobs", 1: "informal workers · youth · women · sectors that are capital-heavy", 2: "capital-intensive growth · skills mismatch · small firms' constraints", 4: "labour rules · manufacturing and employment schemes", 5: "productivity vs jobs, now vs later"},
   fin="Stand: 'partly true'. For: jobs lag output. Against: employment has risen in some sectors. Verdict: conditional on manufacturing and skills."),
 dict(q="Distinguish between the Human Development Index (HDI) and the Inequality-adjusted Human Development Index", frames=["econ_macro"], shape="compare", cap="Compare: a table carries it.",
   pts={0: "what each index measures", 1: "average vs distribution across groups", 4: "UNDP indices · what each shows for India"},
   fin="Two-line context, a table of rows (what it measures, treatment of inequality, loss), then why the adjusted version is a better test of inclusion."),
 dict(q="How can India achieve energy independence through clean technology by 2047", frames=["econ_industry", "scitech"], shape="solve", cap="Cross-theme. Run both frames, three prompts each.",
   pts={0: "supply security with fewer imports", 1: "storage and grid limits · fuel mix · equipment supply chains", 2: "public and private investment · green finance", 3: "incentives · standards · biofuel and hydrogen policies", 5: "cost vs climate target", "scitech:1": "industry, transport, households", "scitech:4": "research and talent · biotech for biofuels, waste and crops"},
   fin="Cluster into generation, storage and grid, demand, and technology (biotech: biofuels, waste, crops); end with 2047 milestones."),
]

FRAME_OF = {t: k for k, f in FRAMES.items() for t in f["topics"]}
