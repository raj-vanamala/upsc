"""Add the UPSC CSE Mains 2026 GS1-GS4 papers to data/gs1..gs4.json.

    python -X utf8 tools/add_mains2026.py      (from the project root), then: npm run seed

Text comes from tools/mains2026.json (hand-transcribed from the scanned official papers).
Section/topic are assigned by hand below using the existing vocabulary; block, directive and tags
use the same rules as tools/build_data.py. Safe to re-run: existing 2026 rows are replaced.
"""
import json, os, re, sys, collections
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..")
sys.path.insert(0, HERE)
src = open(os.path.join(HERE, "build_data.py"), encoding="utf-8").read()
exec(src[:src.index("def rules(")])          # DIR, CASE, directive(), tags() exactly as in build_data.py

YEAR = 2026
T = json.load(open(os.path.join(HERE, "mains2026.json"), encoding="utf-8"))

GS1 = {  # qno: (section, topic or None = section)
 1: ("Indian Art, Culture & Heritage", None), 2: ("Modern Indian History", None), 3: ("The Freedom Struggle", None),
 4: ("World Physical Geography", "Atmosphere, Climate & Oceans"), 5: ("Natural Resources & Industrial Location", "Oceans, Arctic & Strategic Geography"),
 6: ("World Physical Geography", "Landforms, Rocks & Tectonics"), 7: ("Natural Resources & Industrial Location", "Water Resources & Rivers"),
 8: ("Indian Society & Diversity", None), 9: ("Social Empowerment, Communalism & Secularism", None), 10: ("Social Empowerment, Communalism & Secularism", None),
 11: ("Indian Art, Culture & Heritage", None), 12: ("Post-Independence Consolidation", None), 13: ("Post-Independence Consolidation", None),
 14: ("World Physical Geography", "Atmosphere, Climate & Oceans"), 15: ("Natural Resources & Industrial Location", "Agriculture, Food & Forests"),
 16: ("Natural Resources & Industrial Location", "Oceans, Arctic & Strategic Geography"), 17: ("Geophysical Phenomena & Geography Features", None),
 18: ("Indian Society & Diversity", None), 19: ("Women, Population & Urbanization", "Population, Poverty & Migration"), 20: ("Effects of Globalization", None)}
B1 = {"Indian Art, Culture & Heritage": "Art & Culture", "Modern Indian History": "History", "The Freedom Struggle": "History", "Post-Independence Consolidation": "History", "World History": "History",
      "Indian Society & Diversity": "Society", "Women, Population & Urbanization": "Society", "Effects of Globalization": "Society", "Social Empowerment, Communalism & Secularism": "Society",
      "World Physical Geography": "Geography", "Natural Resources & Industrial Location": "Geography", "Geophysical Phenomena & Geography Features": "Geography"}
GS2 = {
 1: ("Indian Constitution", "Fundamental Rights, DPSP & Article 21"), 2: ("Parliament & State Legislatures", "Parliament: Functioning & Committees"),
 3: ("Parliament & State Legislatures", "Parliament: Functioning & Committees"), 4: ("Representation of People's Act", "Elections & RPA 1951"),
 5: ("Constitutional Posts & Bodies", "Constitutional, Statutory & Regulatory Bodies"), 6: ("Welfare Schemes for Vulnerable Sections", "Women, Children & Vulnerable Sections"),
 7: ("Poverty & Hunger", "Poverty, Hunger & Inequality"), 8: ("Role of Civil Services", "Civil Services & Bureaucracy"),
 9: ("Bilateral, Regional & Global Groupings", "Major Powers & Indo-Pacific (US, Japan, Israel, Russia, China)"), 10: ("Bilateral, Regional & Global Groupings", "International Institutions (UN, WTO, IMF, SCO...)"),
 11: ("Executive & Judiciary", "Executive Powers (President, Governor, Ordinances, Emergency)"), 12: ("Separation of Powers", "Judiciary, Tribunals & Dispute Redressal"),
 13: ("Union-State Relations & Federalism", "Union-State Relations & Federalism"), 14: ("Comparison of Constitutions", "Comparative Constitutions"),
 15: ("Executive & Judiciary", "Pressure Groups & Parties"), 16: ("Governance, Transparency & e-Governance", "Accountability, Transparency & Citizens' Charter"),
 17: ("Government Policies & Interventions", "Government Schemes & Policy Design"), 18: ("Health, Education & Social Sector", "Education & Skills"),
 19: ("Global Policies & Indian Diaspora", "Indian Diaspora"), 20: ("India & Its Neighbourhood", "India's Neighbourhood")}
GS3 = {
 1: ("Indian Economy & Planning", None), 2: ("Inclusive Growth", None), 3: ("Agriculture & Cropping Patterns", None), 4: ("Agriculture & Cropping Patterns", None),
 5: ("Food Processing Industries", None), 6: ("Science & Technology", None), 7: ("Disaster Management", None),
 8: ("Environment, Conservation & Pollution", "Wetlands, Biodiversity & Conservation"), 9: ("Cyber Security & Money Laundering", None),
 10: ("Border Security & Organized Crime", None), 11: ("Infrastructure", None), 12: ("Liberalization & Industrial Policy", None),
 13: ("Agriculture & Cropping Patterns", None), 14: ("Farm Subsidies, MSP & PDS", None), 15: ("IT, Space, Biotech & IPR", None), 16: ("IT, Space, Biotech & IPR", None),
 17: ("Environment, Conservation & Pollution", "Pollution, Waste & Air Quality"), 18: ("Disaster Management", None),
 19: ("Development & Spread of Extremism", None), 20: ("Cyber Security & Money Laundering", None)}
B3 = {"Indian Economy & Planning": "Economy", "Inclusive Growth": "Economy", "Government Budgeting": "Economy", "Liberalization & Industrial Policy": "Economy", "Infrastructure": "Economy", "Investment Models": "Economy",
      "Agriculture & Cropping Patterns": "Agriculture & Food", "Farm Subsidies, MSP & PDS": "Agriculture & Food", "Food Processing Industries": "Agriculture & Food", "Land Reforms": "Agriculture & Food",
      "Science & Technology": "Science & Tech", "IT, Space, Biotech & IPR": "Science & Tech", "Environment, Conservation & Pollution": "Environment & Disasters", "Disaster Management": "Environment & Disasters",
      "Development & Spread of Extremism": "Internal Security", "External Actors & Internal Security": "Internal Security", "Cyber Security & Money Laundering": "Internal Security",
      "Border Security & Organized Crime": "Internal Security", "Security Forces & Agencies": "Internal Security"}
GS4A = {1: "Civil Service Values & Ethics in Administration", 2: "Civil Service Values & Ethics in Administration", 3: "Ethics & Human Interface",
        4: "Civil Service Values & Ethics in Administration", 5: "Moral Thinkers & Philosophers", 6: "Moral Thinkers & Philosophers", 7: "Moral Thinkers & Philosophers",
        8: "Ethics & Human Interface", 9: "Aptitude & Foundational Values", 10: "Civil Service Values & Ethics in Administration",
        11: "Civil Service Values & Ethics in Administration", 12: "Aptitude & Foundational Values", 13: "Moral Thinkers & Philosophers"}
GS4B = {1: "Case: Personal & Professional Dilemmas", 2: "Case: Technology, Media & Data Ethics", 3: "Case: Corruption, Conflict of Interest & Integrity",
        4: "Case: Public Service Delivery & Welfare", 5: "Case: Crisis, Law & Order & Public Safety", 6: "Case: Personal & Professional Dilemmas"}

def row(paper, qno, text, section, topic, block, part="A", marks=None, words=None):
    marks = marks or (10.0 if qno <= 10 else 15.0); words = words or (150 if qno <= 10 else 250)
    q = {"paper": paper, "year": YEAR, "marks": float(marks), "words": words, "section": section, "qno": qno, "text": text,
         "part": part, "topic": topic or section, "block": block}
    q["directive"] = directive(q); q["tags"] = tags(q)
    return q

def build():
    out = {"GS1": [], "GS2": [], "GS3": [], "GS4": []}
    for qno, text in T["GS1"]:
        s, t = GS1[qno]; out["GS1"].append(row("GS1", qno, text, s, t, B1[s]))
    g2 = json.load(open(os.path.join(ROOT, "data", "gs2.json"), encoding="utf-8"))
    tb2 = {}
    for q in g2: tb2.setdefault(q["topic"], collections.Counter())[q["block"]] += 1
    for qno, text in T["GS2"]:
        s, t = GS2[qno]; out["GS2"].append(row("GS2", qno, text, s, t, tb2[t].most_common(1)[0][0]))
    for qno, text in T["GS3"]:
        s, t = GS3[qno]; out["GS3"].append(row("GS3", qno, text, s, t, B3[s]))
    for qno, text in T["GS4"]["A"]:
        s = GS4A[qno]
        blk = "Ethics in Administration (Section A)" if s in ("Civil Service Values & Ethics in Administration", "Probity in Governance") else "Ethics Theory (Section A)"
        out["GS4"].append(row("GS4", qno, text, s, None, blk, "A", 10, 150))
    for qno, text in T["GS4"]["B"]:
        out["GS4"].append(row("GS4", qno, text, "Ethics Case Studies", GS4B[qno], "Case Studies (Section B)", "B", 20, 250))
    for p, qs in out.items():
        seen = collections.Counter()
        for q in qs:   # same id rule as build_data.py: a repeated qno gets a 'b' suffix (GS4 case studies)
            k = f"{p}-{YEAR}-Q{q['qno']}"; seen[k] += 1
            q["qid"] = k if seen[k] == 1 else f"{k}{'abcdefgh'[seen[k] - 1]}"
        f = os.path.join(ROOT, "data", f"{p.lower()}.json")
        cur = [q for q in json.load(open(f, encoding="utf-8")) if q["year"] != YEAR]
        allq = cur + qs
        assert len({q["qid"] for q in allq}) == len(allq), p
        json.dump(allq, open(f, "w", encoding="utf-8"), ensure_ascii=False)
        print(f"{p}: +{len(qs)} (2026) -> {len(allq)} total; marks {sum(q['marks'] for q in qs):.0f}; blocks {dict(collections.Counter(q['block'] for q in qs))}")

if __name__ == "__main__":
    build()
