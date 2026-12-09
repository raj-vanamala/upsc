"""Keywords for every Mains question (GS1-GS4, Essay, PSIR I-II, all years): concepts, cases/judgments,
organisations, schemes, Acts, Articles, committees, bodies, places, persons, quoted terms...

    python -X utf8 tools/mains_keywords/build_mains_keywords.py

Sources:
  * tools/prelims/groups/entities.py   (shared curated entities: orgs, treaties, bodies, cases...)
  * tools/mains_keywords/mains_entities.py (Mains concepts + overrides)
  * tools/mains_keywords/optional_entities.py (Essay + PSIR: thinkers, theory, IR concepts, essay motifs)
  * pattern extractors from tools/prelims/groups/build_groups.py (Acts, Articles, Amendments,
    Committees, Schemes, Indices) and quoted terms ('...' / "...") in the question text
Each question is placed on its syllabus unit through data/syllabus.json (section -> unit).

Output: public/data/mains_keywords.json (read by public/keywords.js, the "Keywords" section)
"""
import json, os, re, sys, collections
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "prelims", "groups")); sys.path.insert(0, HERE)
import build_groups as bg
from entities import TYPES, CURATED
from mains_entities import MTYPES, MCURATED, OVERRIDE
from optional_entities import OTYPES, OCURATED, ONLY, PAPER_SKIP, PAPER_TYPES

OUT = os.path.join(ROOT, "public", "data", "mains_keywords.json")
PAPERS = ["GS1", "GS2", "GS3", "GS4", "ESSAY", "PSIR1", "PSIR2"]
SKIP_TYPES = {"species", "pa"}          # wildlife names are prelims-style and rarely Mains wording
# GS4 case studies are long stories: their incidental nouns (children, bank, job, health of the
# company...) are not what the question tests, so only these types are matched on them.
CASE_SKIP = {"essay", "ptheory", "irtheory", "thinker", "social", "econ", "agri", "geo", "history", "country", "person", "dynasty", "culture", "movement", "religion", "river", "space", "index"}
AUTO_TYPES = {"act", "article", "amendment", "committee", "scheme", "index"}
BAD_AUTO = re.compile(r"^(Did|Whether|Does|Do|Is|Are|How|Why|What|Discuss|Examine|Indian Government’s|Indian Government's|Management \(|One Hundred|Amendment\)|Security Council’s)", re.I)
CANON = {"Representation of Peoples Act, 1951": "Representation of the People Act, 1951",
         "Disabilities Act, 2016": "Rights of Persons with Disabilities Act, 2016",
         "RTI Act, 2005": "Right to Information Act, 2005", "Mars Orbitter Mission": "Mars Orbiter Mission"}
# a quote opens after a non-letter and closes before a non-letter, so possessives (Lata's ... Sujatha's) don't count
QUOTE = re.compile(r"(?<![A-Za-z])[‘'“\"]([^’'”\"\n]{3,70})[’'”\"](?![A-Za-z])")
QUOTE_SKIP = {"india", "ethics", "women", "parliament", "china", "panchayats", "samitis", "sect", "republic", "preamble",
              "means", "values", "politics", "collaboration", "airspace", "functionality", "latecomer"}

def compile_list():
    out = []
    def add(t, label, rx):
        parts = bg.split_top(rx)
        cs = [p[3:] for p in parts if p.startswith("CS:")]; ci = [p for p in parts if not p.startswith("CS:")]
        out.append((f"{t}:{bg.slug(label)}", t, label, re.compile("|".join(cs)) if cs else None,
                    re.compile(r"\b(?:" + "|".join(ci) + ")", re.I) if ci else None))
    for t, lst in CURATED.items():
        if t in SKIP_TYPES: continue
        for label, rx in lst:
            if (t, label) in OVERRIDE:
                rx = OVERRIDE[(t, label)]
                if rx is None: continue
            add(t, label, rx)
    for t, lst in MCURATED.items():
        for label, rx in lst: add(t, label, rx)
    for t, lst in OCURATED.items():
        for label, rx in lst: add(t, label, rx)
    return out

def syllabus_units():
    S = json.load(open(os.path.join(ROOT, "data", "syllabus.json"), encoding="utf-8"))
    units, sec2u = {}, {}
    for p in PAPERS:
        for sub in S[p]["subjects"]:
            for u in sub["units"]:
                units[u["id"]] = [p, sub["name"], u["title"]]
                for s in u["sections"]: sec2u[(p, s)] = u["id"]
    return units, sec2u

def covered(label, comp):
    """True if one curated entity's regex already covers most of this label (quoted phrase or auto name)."""
    for eid, t, l, cs, ci in comp:
        for rx in (cs, ci):
            m = rx and rx.search(label)
            if m and len(m.group(0)) >= 0.45 * len(label): return eid
    return None

def main():
    comp = compile_list()
    units, sec2u = syllabus_units()
    qs = [q for p in PAPERS for q in json.load(open(os.path.join(ROOT, "data", p.lower() + ".json"), encoding="utf-8"))]
    ents = {eid: {"t": t, "l": l} for eid, t, l, *_ in comp}
    hits = collections.defaultdict(set)
    for q in qs:
        tx = q["text"]
        case = q["paper"] == "GS4" and q.get("part") == "B"
        for eid, t, l, cs, ci in comp:
            if case and t in CASE_SKIP: continue
            if eid in PAPER_SKIP.get(q["paper"], ()): continue
            if q["paper"] in PAPER_TYPES and t not in PAPER_TYPES[q["paper"]]: continue
            only = ONLY.get(eid) or ONLY.get(t)
            if only and q["paper"] not in only: continue
            if (cs and cs.search(tx)) or (ci and ci.search(tx)): hits[q["qid"]].add(eid)
        for t, l in set(bg.extract(tx)):
            if t not in AUTO_TYPES or BAD_AUTO.search(l): continue
            l = CANON.get(l, l)
            if any((cs and cs.search(l)) or (ci and ci.search(l)) for eid, tt, ll, cs, ci in comp if tt == t) or covered(l, comp): continue
            key = f"{t}:{bg.slug(l)}"; ents.setdefault(key, {"t": t, "l": l}); hits[q["qid"]].add(key)
        for m in QUOTE.finditer(tx):
            s = m.group(1).strip(" .,;:")
            if len(s.split()) > 7 or s.lower() in QUOTE_SKIP or not re.search(r"[A-Za-z]{3}", s): continue
            if covered(s, comp): continue          # e.g. 'good governance' is already a curated keyword
            same = [k for k in ents if k.split(":", 1)[1] == bg.slug(s)]   # e.g. an Act already found by pattern
            key = same[0] if same else "quote:" + bg.slug(s); ents.setdefault(key, {"t": "quote", "l": s}); hits[q["qid"]].add(key)
    qmap, unmapped = {}, collections.Counter()
    for q in qs:
        uid = sec2u.get((q["paper"], q["section"]))
        if not uid: unmapped[(q["paper"], q["section"])] += 1
        qmap[q["qid"]] = [q["paper"], q["year"], uid or "", q["marks"], sorted(hits.get(q["qid"], ()))]
    cnt = collections.Counter(e for v in qmap.values() for e in v[4])
    ents = {k: v for k, v in ents.items() if cnt[k]}
    types = {**{k: {"l": v[0], "i": v[1]} for k, v in TYPES.items() if k not in SKIP_TYPES}, **{k: {"l": v[0], "i": v[1]} for k, v in MTYPES.items()}, **{k: {"l": v[0], "i": v[1]} for k, v in OTYPES.items()}}
    types = {k: v for k, v in types.items() if any(e["t"] == k for e in ents.values())}
    json.dump({"types": types, "units": units, "ents": ents, "q": qmap}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    none = [k for k, v in qmap.items() if not v[4]]
    print(f"mains_keywords.json: {len(qmap)} questions, {len(qmap) - len(none)} with keywords, {len(ents)} keywords")
    print("  per type:", ", ".join(f"{t} {n}" for t, n in collections.Counter(v['t'] for v in ents.values()).most_common()))
    if unmapped: print("  unmapped sections:", dict(unmapped))
    if none: print("  no keyword:", none[:40])

if __name__ == "__main__":
    main()
