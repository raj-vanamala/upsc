"""Find PYQ-* questions that duplicate a question in the other subject files. usage: dupcheck.py data_dir"""
import json, glob, os, re, sys, collections
STOP = set("the of and to in a is for are by as on with that this it be or an at from which has have can not following given above below correct statements statement select answer using code codes only both none all one two three four was were who what under option options consider reference how many pairs pair neither nor".split())
def words(s): return {w for w in re.findall(r"[a-z]{3,}", s.lower()) if w not in STOP}
other, mine = [], []
for f in glob.glob(os.path.join(sys.argv[1], "*.json")):
    for q in json.load(open(f, encoding="utf-8")):
        (mine if q["qid"].startswith("PYQ-") else other).append(q)
inv = collections.defaultdict(set)
W = [words(q["stem"] + " " + " ".join(q["options"].values())) for q in other]
for i, w in enumerate(W):
    for x in w: inv[x].add(i)
n = 0
for q in mine:
    w = words(q["stem"] + " " + " ".join(q["options"].values())); c = collections.Counter()
    for x in w:
        if len(inv[x]) < 500:
            for i in inv[x]: c[i] += 1
    best = max(((len(w & W[i]) / max(1, min(len(w), len(W[i]))), i) for i, _ in c.most_common(30)), default=(0, None))
    if best[0] >= 0.55:
        o = other[best[1]]; n += 1
        print(f"{q['qid']} ~ {o['qid']} [{o['exam']} {o['year']}] {best[0]:.2f} | {' '.join(q['stem'].split())[:70]}")
print("possible duplicates:", n)
