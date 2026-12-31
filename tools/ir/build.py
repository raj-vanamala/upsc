"""Build public/data/psir2_ir.json (PSIR 2 > IR tab). Run: python -X utf8 tools/ir/build.py
Rows live in raw/*.py; sources in raw/sources.json. Every PYQ id must exist in data/psir2.json."""
import json, re, runpy, sys
from pathlib import Path
H = Path(__file__).parent; R = H.parent.parent
TYPES = ["Summit","Visit","Treaty / Law","Institution","Act","Policy","UN / Court","Dispute / Conflict","Event"]
src = json.load(open(H/"raw/sources.json", encoding="utf8"))
sy = json.load(open(R/"data/syllabus.json", encoding="utf8"))["PSIR2"]
units = [u["title"] for s in sy["subjects"] for u in s["units"]]
d = json.load(open(R/"data/psir2.json", encoding="utf8")); d = d if isinstance(d, list) else d.get("questions") or d["items"]
Q = {q["qid"][6:]: q for q in d}
err, items, used = [], [], set()
for f in sorted((H/"raw").glob("m*.py")):
    for r in runpy.run_path(str(f))["ROWS"]:
        if len(r) != 12: err.append(f"{r[3]}: {len(r)} fields"); continue
        date, when, typ, title, what, why, con, us, pq, ques, ss, flag = r
        if not re.fullmatch(r"2026-(0[5-9]|1[0-2])-\d\d", date): err.append(f"{title}: date {date}")
        if typ not in TYPES: err.append(f"{title}: type {typ}")
        if not us or any(not 4 <= u <= len(units) for u in us): err.append(f"{title}: units {us}")
        if not pq: err.append(f"{title}: no PYQ")
        for p in pq:
            if p not in Q: err.append(f"{title}: unknown PYQ {p}")
        for s in ss:
            if s not in src: err.append(f"{title}: unknown source {s}")
        if not ss: err.append(f"{title}: no source")
        for t in (what, why, title):
            if "\u2014" in t: err.append(f"{title}: em dash")
        if err: continue
        used.update(ss)
        items.append(dict(id=re.sub(r"[^a-z0-9]+", "-", f"{date[5:]}-{title}".lower())[:60].strip("-"), date=date, when=when, type=typ, title=title,
            what=what, why=why, concept=con, units=[units[u-1] for u in us], pyq=pq, q=ques, src=[src[s] for s in ss], flag=flag))
if len({i["id"] for i in items}) != len(items) or len({i["title"] for i in items}) != len(items): err.append("duplicate rows")
if err: print("\n".join(err)); sys.exit(1)
items.sort(key=lambda i: i["date"])
pq = {p: dict(y=Q[p]["year"], n=p[5:], t=Q[p]["text"], m=Q[p].get("marks")) for i in items for p in i["pyq"]}
out = dict(checked="2026-12-27", types=TYPES, units=units[3:], months=sorted({i["date"][:7] for i in items}), items=items, pyqs=pq)
json.dump(out, open(R/"public/data/psir2_ir.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
from collections import Counter
print(len(items), "rows;", dict(Counter(i["date"][:7] for i in items)), ";", len(pq), "PYQs")
print("unit cover:", dict(Counter(u for i in items for u in i["units"])))
print("unused sources:", sorted(set(src)-used)); print("flagged:", sum(bool(i["flag"]) for i in items))
