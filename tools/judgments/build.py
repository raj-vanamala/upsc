"""Merge tools/judgments/raw/YYYY-MM/{items_*.json,extras.json} into public/data/judgments.json.  python -X utf8 tools/judgments/build.py"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
months = []
raw = root / "tools/judgments/raw"
for dr in sorted(p for p in raw.iterdir() if p.is_dir()):
    if not (dr / "extras.json").exists():
        print("skip (incomplete)", dr.name); continue
    d = json.load(open(dr / "extras.json", encoding="utf-8"))
    d["items"] = [i for f in sorted(dr.glob("items_*.json")) for i in json.load(open(f, encoding="utf-8"))]
    months.append(d)
out = root / "public/data/judgments.json"
out.write_text(json.dumps({"months": months}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("wrote", out, [(m["month"], len(m["items"])) for m in months])
