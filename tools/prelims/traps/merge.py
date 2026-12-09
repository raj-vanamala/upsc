"""Merge a batch of hand tags into tags_<subject>.json.  usage: python merge.py <subject-key> <batch.json>"""
import json, sys, os
D = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(D, f"tags_{sys.argv[1]}.json")
cur = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {"_format": "see tags_polity.json"}
new = json.load(open(sys.argv[2], encoding="utf-8"))
tax = json.load(open(os.path.join(D, "taxonomy.json"), encoding="utf-8"))
bad = [(q, l, c) for q, v in new.items() for l, (c, _) in v["s"].items() if c != "ok" and c not in tax["traps"]]
bada = [q for q, v in new.items() if v["a"] not in tax["archetypes"]]
if bad or bada: sys.exit(f"unknown codes {bad} archetypes {bada}")
cur.update(new)
with open(p, "w", encoding="utf-8") as f:
    f.write("{\n" + ",\n".join(f"{json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}" for k, v in cur.items()) + "\n}\n")
print(f"{p}: {len(cur) - 1} tagged (+{len(new)})")
