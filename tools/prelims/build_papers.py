"""Build data/prelims/papers.json: UPSC CSE GS-1 questions taken from the official question papers
that are NOT in any subject workbook (current affairs, IR, gaps in the books), plus the full 2026 paper.

    python tools/prelims/build_papers.py            (run from the project root)

Input : tools/prelims/curated/papers_<year>.json, keyed by qid "PYQ-<year>-Q<nnn>", each value:
        {subject, theme, stem, options{a..d}, answer, explanation, analysis{difficulty,trap,concept,approach,tip}}
Output: data/prelims/papers.json (same record schema as the subject files, so seed.js and the UI need no change)

The source PDFs have no answer keys, so every answer here is worked out by hand; the explanation says so.
"""
import json, os, re, sys, collections

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from build_prelims import pattern, clean_text  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "data", "prelims", "papers.json")
UNIT = "From the official question paper"
KEYNOTE = "Answer key: worked out for this app (the question-paper PDF has no key); check the official UPSC key if it disagrees."

def build():
    cdir = os.path.join(HERE, "curated")
    out = []
    for fn in sorted(os.listdir(cdir)):
        if not (fn.startswith("papers_") and fn.endswith(".json")): continue
        for qid, v in json.load(open(os.path.join(cdir, fn), encoding="utf-8")).items():
            m = re.match(r"PYQ-(\d{4})-Q(\d{3})$", qid)
            if not m: raise SystemExit(f"bad qid {qid} in {fn}")
            year, n = int(m.group(1)), int(m.group(2))
            opts = {k: clean_text(x) for k, x in sorted(v["options"].items())}
            if sorted(opts) != list("abcd") or v.get("answer") not in opts:
                raise SystemExit(f"{qid}: needs four options and an answer")
            expl = clean_text(v.get("explanation", ""))
            rec = {"qid": qid, "subject": v["subject"], "unit": UNIT, "exam": "UPSC CSE", "examTag": f"UPSC CSE Pre {year}",
                   "year": year, "n": n, "stem": clean_text(v["stem"]), "options": opts, "answer": v["answer"],
                   "explanation": (expl + "\n\n" if expl else "") + v.get("keynote", KEYNOTE), "theme": v["theme"]}
            rec["pattern"] = pattern(rec)
            if "analysis" in v: rec["analysis"] = v["analysis"]
            rec["needsReview"] = False
            if v.get("dropped"): rec["dropped"] = True   # dropped by UPSC: shown, never scored
            out.append(rec)
    out.sort(key=lambda r: (-r["year"], r["n"]))
    json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    by = collections.Counter(r["year"] for r in out)
    print(f"Papers: {len(out)} questions | " + ", ".join(f"{y}: {c}" for y, c in sorted(by.items(), reverse=True)))
    print("  subjects:", dict(collections.Counter(r["subject"] for r in out)))

if __name__ == "__main__":
    build()
