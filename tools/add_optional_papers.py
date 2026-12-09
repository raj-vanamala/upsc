"""Build data/psir1.json, data/psir2.json and data/essay.json from the hand-transcribed papers.

    python -X utf8 tools/add_optional_papers.py      (from the project root), then: npm run seed

Sources (transcribed from the scanned official papers, 2016-2026):
  tools/optional_papers/psir1.json   rows [year, "1a", marks, "U05", text]
  tools/optional_papers/psir2.json   same
  tools/optional_papers/essay.json   rows [year, qno, "U03", text]
The unit code is the syllabus unit in data/syllabus.json (PSIR1-U05, ESSAY-U03 ...): section = unit title,
block = its subject. directive and tags use the same rules as tools/build_data.py. Safe to re-run.
"""
import json, os, re, collections
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..")
src = open(os.path.join(HERE, "build_data.py"), encoding="utf-8").read()
exec(src[:src.index("def rules(")])          # DIR, CASE, directive(), tags() exactly as in build_data.py
SYL = json.load(open(os.path.join(ROOT, "data", "syllabus.json"), encoding="utf-8"))

def units(paper):
    return {u["id"].split("-")[1]: (u["title"], s["name"]) for s in SYL[paper]["subjects"] for u in s["units"]}

def finish(q):
    q["directive"] = directive(q); q["tags"] = [t for t in tags(q) if t != "Case study"]
    return q

def psir(paper):
    U = units(paper); rows = json.load(open(os.path.join(HERE, "optional_papers", paper.lower() + ".json"), encoding="utf-8"))["rows"]
    out = []
    for year, part, marks, uid, text in rows:
        title, subject = U[uid]; qno = int(part[:-1])
        out.append(finish({"paper": paper, "year": year, "marks": float(marks), "words": 150 if marks == 10 else (200 if marks == 15 else 250),
                           "section": title, "qno": qno, "text": text, "part": "A", "topic": title, "block": subject,
                           "qid": f"{paper}-{year}-Q{part}"}))
    return out

def essay():
    U = units("ESSAY"); rows = json.load(open(os.path.join(HERE, "optional_papers", "essay.json"), encoding="utf-8"))["rows"]
    out = []
    for year, qno, uid, text in rows:
        title, subject = U[uid]
        q = finish({"paper": "ESSAY", "year": year, "marks": 125.0, "words": 1200, "section": title, "qno": qno, "text": text,
                    "part": "A", "topic": title, "block": subject, "qid": f"ESSAY-{year}-Q{qno}"})
        q["directive"] = "Essay: Section " + ("A" if qno <= 4 else "B")
        out.append(q)
    return out

for paper, qs in (("PSIR1", psir("PSIR1")), ("PSIR2", psir("PSIR2")), ("ESSAY", essay())):
    assert len({q["qid"] for q in qs}) == len(qs), paper
    per = collections.Counter(q["year"] for q in qs); mk = collections.Counter()
    for q in qs: mk[q["year"]] += q["marks"]
    json.dump(qs, open(os.path.join(ROOT, "data", paper.lower() + ".json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"{paper}: {len(qs)} questions, years {min(per)}-{max(per)}; per year {dict(per)}")
    if paper != "ESSAY": print("   marks per year (all parts, 400 = 8 questions x 50):", dict(mk))
