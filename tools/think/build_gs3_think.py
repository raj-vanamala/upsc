"""Builds public/data/gs3_think.json for the GS3 'How to decode a question' panel (Notes tab).
Run from the project root: python -X utf8 tools/think/build_gs3_think.py
Shapes are detected by tools/think/classify.py (text rules, heuristic). Prompts and worked examples are hand-written in content_gs3.py."""
import json, sys, pathlib, collections, re
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import content_gs3 as C
from classify import classify

def norm(t):
    return re.sub(r"\s+", " ", t.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')).strip().lower()

data = json.load(open(ROOT / "data/gs3.json", encoding="utf-8"))
qs = []
for q in data:
    r = classify(q)
    fr = C.FRAME_OF.get(q["topic"])
    if not fr: sys.exit("no frame for topic " + q["topic"])
    qs.append(dict(block=q["block"], qid=q["qid"], year=q["year"], marks=q["marks"], text=q["text"], topic=q["topic"], frame=fr,
                   shape=r["shape"], also=r["also"], parts=r["parts"], flags=r["flags"]))

by_norm = {norm(q["text"]): q for q in qs}
worked = []
for w in C.WORKED:
    if w.get("own"):
        text, qid, year = w["q"], "", None
    else:
        hit = [q for k, q in by_norm.items() if k.startswith(norm(w["q"]))]
        if len(hit) != 1: sys.exit("worked example not found / not unique: %s (%d)" % (w["q"], len(hit)))
        text, qid, year = hit[0]["text"], hit[0]["qid"], hit[0]["year"]
    pts = []
    for k, v in w["pts"].items():
        fk, idx = (k.split(":") if isinstance(k, str) else (w["frames"][0], k))
        fk = fk if fk in C.FRAMES else w["frames"][0]
        pts.append([fk, int(idx), v])
    worked.append(dict(qid=qid, year=year, text=text, own=bool(w.get("own")), frames=w["frames"], shape=w["shape"], cap=w["cap"], pts=pts, fin=w["fin"]))

cnt = collections.Counter(q["shape"] for q in qs)
mat = {f: collections.Counter(q["shape"] for q in qs if q["frame"] == f) for f in C.FRAME_ORDER}
shapes = []
for k in C.SHAPE_ORDER:
    s = dict(C.SHAPES[k]); s["key"] = k; s["n"] = cnt.get(k, 0)
    s["ex"] = [q["qid"] for q in sorted([q for q in qs if q["shape"] == k and q["nparts"] if False] or [q for q in qs if q["shape"] == k], key=lambda q: -q["year"])[:4]] if False else \
              [q["qid"] for q in sorted([q for q in qs if q["shape"] == k], key=lambda q: -q["year"])[:4]]
    shapes.append(s)
frames = []
for k in C.FRAME_ORDER:
    f = dict(C.FRAMES[k]); f["key"] = k; f["n"] = sum(mat[k].values()); f["shapes"] = {s: mat[k].get(s, 0) for s in C.SHAPE_ORDER}
    frames.append(f)

for q in qs: q["nparts"] = len(q["parts"])
out = dict(steps=C.STEPS, clock=C.CLOCK, check=C.CHECK, skip=C.SKIP, shapes=shapes, frames=frames, questions=qs, worked=worked,
           n=len(qs), multi=sum(1 for q in qs if len(q["parts"]) > 1), asOf="December 2026")
(ROOT / "public/data/gs3_think.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
print(len(qs), "questions", dict(cnt), "| worked", len(worked), "| multi-part", out["multi"])
for w in worked: print(" ", w["shape"], w["frames"], (w["qid"] or "own"), w["text"][:70].replace("\n", " "))
