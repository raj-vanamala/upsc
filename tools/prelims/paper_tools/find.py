"""Search all app questions for keywords: python find.py data/prelims "kw1" "kw2" ..."""
import json, glob, os, sys
rows = [q for f in glob.glob(os.path.join(sys.argv[1], "*.json")) for q in json.load(open(f, encoding="utf-8"))]
for kw in sys.argv[2:]:
    hits = [q for q in rows if kw.lower() in (q["stem"] + " " + " ".join(q["options"].values())).lower()]
    print(f"[{kw}]", "; ".join(f"{q['qid']} {q['exam']} {q['year']}" for q in hits[:6]) or "NONE")
