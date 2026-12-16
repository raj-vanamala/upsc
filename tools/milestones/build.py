"""Merge tools/milestones/raw/2027-MM.json into public/data/milestones.json.  python -X utf8 tools/milestones/build.py"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
months = []
for dr in sorted(p for p in (root / "tools/milestones/raw").iterdir() if p.is_dir()):
    if not (dr / "extras.json").exists():
        print("skip (incomplete)", dr.name); continue
    d = json.load(open(dr / "extras.json", encoding="utf-8"))
    d["items"] = [i for f in sorted(dr.glob("items_*.json")) for i in json.load(open(f, encoding="utf-8"))]
    ids = {i["id"] for i in d["items"]}
    for k, v in d.get("idx", {}).items():
        d["idx"][k] = [x for x in v if x in ids]
    d["top"] = [t for t in d.get("top", []) if t["id"] in ids]
    months.append(d)
out = root / "public/data/milestones.json"
out.write_text(json.dumps({"months": months}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("wrote", out, [(m["month"], len(m["items"])) for m in months])
