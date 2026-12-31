# Milestones tracker: one target month, YYYY-MM from 2026-05 to 2028-12 (BROAD coverage spec)

Goal: comprehensive, exam-filtered UPSC CSE tracker for ONE target month (given as YYYY-MM; the examples below say 2027 but use the target year everywhere). Do not miss relevant events just because they are little known. Cover India and every world region. Track anniversaries at every 5-year step (age = TARGET YEAR minus event year; label: 25 Silver, 40 Ruby, 50 Golden, 60 Diamond, 70 Platinum, 75, 80, 90, 100+ Centenary / bicentenary etc.), plus scheduled or ongoing developments in the month that connect to them. Types: history, treaties, wars, revolutions, independence and country formation, movements, constitutional developments, Acts, amendments, policies, landmark judgments, commissions, committees, organisations, diplomatic relations, elections, scientific discoveries, technology and space missions, environmental and climate conventions, economic reforms, infrastructure, personalities' births and deaths. Exam coverage: Prelims; GS1; GS2; GS3; GS4; Essay; PSIR (Political Theory, Indian Govt and Politics, Comparative Politics, IR, India's Foreign Policy).
For months already past or current (today is 2026-12-18), also record what actually happened and its follow-up, not only anniversaries. For future months, mark scheduled events as scheduled and unverified if unconfirmed. Target 20-30 items for the month (fewer only if the month is truly quiet; say so in `note`). Exclude trivial padding.

Rules
- WEB VERIFICATION IS REQUIRED. Use WebSearch/WebFetch for every item whose exact date, figure, legal status or recent follow-up you are not certain of (expect 15-30 searches). Prefer primary sources: PIB, Parliament/PRS, India Code, UN and treaty archives, RBI, MoSPI, NITI Aayog, CAG, commissions, Supreme Court, ECI, MEA. Put the URL in src. Set "unverified":true on anything you could not check.
- Never invent dates, data, sources, quotes, outcomes or PYQs. Separate signing / ratification / entry into force; bill / Act / commencement; report submitted / tabled / accepted.
- PYQs ONLY from local files under C:/Users/nagar/OneDrive/Desktop/upsc-mains-prep/upsc-mains-prep/: data/gs1.json gs2.json gs3.json gs4.json essay.json psir1.json psir2.json and data/prelims/*.json. For EVERY item run Grep with at least 3 keyword variants (event name, key concept, institution, person). Give real year, paper and the question gist. kind="direct" only if that exact topic was asked, otherwise "thematic" with the conceptual link. Empty list only after searching.
- Data and evidence: attach surveys, committee or commission recommendations, reports, CAG findings, census/economic statistics, indices, judgments and schemes ONLY where genuinely linked; give issuing body, year, purpose, key findings with numbers, current status or follow-up. Unrelated data is padding.
- Concise but complete: bullets under 30 words, background under 80 words. Items with at least 5 facts, 3 Prelims one-liners, 2 traps, 3 Mains dimensions, 2 way-forward points, 2-3 MCQs with explanations, 2 examples.

Output: write SEVERAL files (each its own Write call, valid UTF-8 JSON) in C:/Users/nagar/OneDrive/Desktop/upsc-mains-prep/upsc-mains-prep/tools/milestones/raw/YYYY-MM/ (the target month) :
  items_1.json, items_2.json, items_3.json ... each = a JSON ARRAY of at most 8 items (shape below), and
  extras.json = {"month","coverage","note","idx","banks","revision","themes","essay","top"} (shape below).
Validate each with `python -X utf8 -c "import json;json.load(open(PATH,encoding='utf8'))"`. Final reply to me: ONE line (folder, item count, how many unverified).

Shape
{
 "month":"YYYY-MM","coverage":"high|medium|low","note":"one line on coverage",
 "items":[{
  "id":"MMDD-slug","date":"YYYY-MM-DD (original event)","year":1927,"title":"","cat":"History|Polity|IR|Economy|S&T|Environment|Society|Personality|Security|Ethics",
  "age":100,"label":"Centenary",
  "bg":"background, <50 words",
  "facts":["verified fact","..."],
  "present":"link to present-day developments and why it matters now",
  "link":{"papers":["GS1","PSIR2"],"micro":["syllabus micro-topic"],"psir":["unit if any"]},
  "pyq":[{"y":2019,"paper":"GS2","theme":"question gist","kind":"direct|thematic","note":"what UPSC tested / connection"}],
  "pre":{"facts":[""],"traps":[""]},
  "mains":{"dims":["analytical dimensions, stakeholders, criticisms"],"way":["balanced way forward"]},
  "mcq":[{"q":"","opts":["A","B","C","D"],"ans":"B","exp":""}],
  "angles":["Mains / PSIR question angle"],
  "examples":["useful example or value-addition data point"],
  "data":[{"type":"report|survey|committee|statistic|judgment|scheme","title":"","body":"issuing body, year, purpose, key findings, status","src":"url"}],
  "src":[{"t":"","u":""}]
 }],
 "idx":{"GS1":["item ids"],"GS2":[],"GS3":[],"GS4":[],"ESSAY":[],"PSIR":[],"PRELIMS":[]},
 "banks":[{"body":"issuing body","year":2025,"title":"report/committee/survey that illuminates a current event this month","findings":"short","status":"follow-up","src":"url"}],
 "revision":{"facts":["Prelims one-liners"],"traps":["statement traps, distinctions"]},
 "themes":[{"theme":"Mains/PSIR theme","qs":["practice question"]}],
 "essay":["essay theme"],
 "top":[{"id":"item id","why":"short reason, ranked best first"}]
}
