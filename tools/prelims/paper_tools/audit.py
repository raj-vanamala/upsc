"""Per-question audit of each official paper against the app's questions.
For each year: locate Q1..Q100 in order in the column-ordered text, then match each to the app (all subjects, plus papers.json).
usage: python audit.py bundle.pdf data_prelims_dir out.json [year,...]"""
import pymupdf as f, re, sys, json, glob, os, collections

d = f.open(sys.argv[1])
# first question page of each paper (cover/instruction pages excluded) and end page
RANGES = {2025: (1, 22), 2024: (23, 45), 2023: (47, 71), 2022: (72, 96), 2021: (97, 121), 2020: (122, 146), 2019: (147, 171),
          2018: (172, 196), 2017: (197, 217), 2016: (218, 237), 2015: (238, 258), 2014: (259, 283), 2013: (284, 308),
          2012: (309, 337), 2011: (338, 362)}
STOP = set("the of and to in a is for are by as on with that this it be or an at from which has have can not following given above below correct statements statement select answer using code codes only both none all one two three four was were who what under option options consider reference how many pairs pair neither nor".split())
def words(s): return {w for w in re.findall(r"[a-z]{3,}", s.lower()) if w not in STOP}

db = []
for fn in glob.glob(os.path.join(sys.argv[2], "*.json")):
    for q in json.load(open(fn, encoding="utf-8")):
        db.append((q["qid"], q["exam"], q.get("year"), words(q["stem"] + " " + " ".join(q["options"].values())), " ".join(q["stem"].split())[:90]))
inv = collections.defaultdict(set)
for i, r in enumerate(db):
    for w in r[3]: inv[w].add(i)
def best(text):
    w = words(text); c = collections.Counter()
    for x in w:
        if len(inv[x]) < 400:
            for i in inv[x]: c[i] += 1
    b = (0, None)
    for i, _ in c.most_common(40):
        j = len(w & db[i][3]) / max(1, min(len(w), len(db[i][3])))
        if j > b[0]: b = (j, i)
    return b

def pagetext(i):
    p = d[i]; W = p.rect.width
    bl = [b for b in p.get_text("blocks") if b[6] == 0]
    cols = [sorted([b for b in bl if b[0] < W * .45], key=lambda b: b[1]), sorted([b for b in bl if b[0] >= W * .45], key=lambda b: b[1])]
    return re.sub(r"[ \t]*\n[ \t]*", " ", "\n".join(b[4] for c in cols for b in c))

years = [int(y) for y in sys.argv[4].split(",")] if len(sys.argv) > 4 else sorted(RANGES, reverse=True)
out = {}
for y in years:
    a, b = RANGES[y]
    pages = [(i, pagetext(i)) for i in range(a, b)]
    T, starts = "", []
    for i, t in pages: starts.append((len(T), i)); T += t + " "
    def page_at(pos): return max(i for s, i in starts if s <= pos)
    locs, pos = {}, 0
    for n in range(1, 101):
        m = re.compile(rf"(?<![\d(])[■!'ti\s]?{n}\s*[\.,]\s+(?=[A-Z‘'\"“(])").search(T, pos)
        if m and (n == 1 or m.start() - pos < 6000):
            locs[n] = m.end(); pos = m.end()
    rows = {}
    for n in range(1, 101):
        if n not in locs: rows[n] = {"status": "notfound"}; continue
        nxt = min([locs[k] for k in locs if k > n] or [len(T)])
        txt = T[locs[n]: nxt][:1500]
        j, i = best(txt)
        r = {"page": page_at(locs[n]), "text": txt, "score": round(j, 2)}
        if i is not None and j >= 0.6:
            r.update(qid=db[i][0], exam=db[i][1], year=db[i][2])
            r["status"] = "present" if (db[i][1] == "UPSC CSE" and db[i][2] == y) else "other"
        else:
            r["status"] = "gap"
            if i is not None and j >= 0.35: r["near"] = f"{db[i][0]} [{db[i][1]} {db[i][2]}] {db[i][4]}"
        rows[n] = r
    c = collections.Counter(r["status"] for r in rows.values())
    print(y, dict(c), "| notfound:", [n for n, r in rows.items() if r["status"] == "notfound"], "| other:", [(n, r["qid"], r["exam"], r["year"]) for n, r in rows.items() if r["status"] == "other"])
    out[y] = rows
json.dump(out, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
