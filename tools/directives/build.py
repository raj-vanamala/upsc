"""Build public/data/directives.json.  python -X utf8 tools/directives/build.py [stats]"""
import json, sys, pathlib, collections
from extract import analyse, essay_form, LABEL, TYPE_LABEL, ROOT
import content_core as CC, themes_gs12, themes_gs34, themes_psir

NOTES = {"GS1": themes_gs12.GS1, "GS2": themes_gs12.GS2, "GS3": themes_gs34.GS3, "GS4": themes_gs34.GS4,
         "ESSAY": themes_gs34.ESSAY, "PSIR1": themes_psir.PSIR1, "PSIR2": themes_psir.PSIR2}

PAPERS = ["GS1", "GS2", "GS3", "GS4", "ESSAY", "PSIR1", "PSIR2"]
C = collections.Counter


def load():
    syl = json.load(open(ROOT / "data/syllabus.json", encoding="utf-8"))
    out = {}
    for p in PAPERS:
        qs = json.load(open(ROOT / f"data/{p.lower()}.json", encoding="utf-8"))
        sec = {s: (sub["name"], u["title"]) for sub in syl[p]["subjects"] for u in sub["units"] for s in u["sections"]}
        rows = []
        for q in qs:
            a = analyse(q)
            sub, unit = sec.get(q["section"], (q["block"], q["section"]))
            r = dict(id=q["qid"], y=q["year"], m=q["marks"], w=q.get("words"), th=q["topic"], sub=sub, unit=unit,
                     q=q["text"], a=a["asks"], st=1 if a["premise"] else 0, dm=a["demands"])
            if p == "ESSAY":
                r["form"] = essay_form(q["text"]); r["sec"] = q["part"]
            rows.append(r)
        out[p] = rows
    return out


def build():
    data = load()
    for p, rows in data.items():
        missing = {r["th"] for r in rows} - set(NOTES[p])
        unused = set(NOTES[p]) - {r["th"] for r in rows}
        assert not missing and not unused, (p, "missing", missing, "unused", unused)
        used = {a["d"] for r in rows for a in r["a"]}
        assert used <= set(CC.DIRECTIVES), used - set(CC.DIRECTIVES)
    out = dict(
        labels=LABEL, types=TYPE_LABEL, typeHow=CC.TYPES, routine=CC.ROUTINE,
        budget={f"{k:g}": v for k, v in CC.BUDGET.items()},
        directives={k: dict(zip(("asks", "approach", "write", "style", "trap"), v)) for k, v in CC.DIRECTIVES.items()},
        essayForms={k: dict(zip(("name", "demand", "approach", "write", "trap"), v)) for k, v in CC.ESSAY_FORMS.items()},
        papers={p: dict(CC.PAPER[p], notes={t: dict(zip(("asks", "write", "trap"), v)) for t, v in NOTES[p].items()}, q=rows)
                for p, rows in data.items()})
    f = ROOT / "public/data/directives.json"
    f.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("wrote", f, f.stat().st_size // 1024, "KB", {p: len(r) for p, r in data.items()})


if __name__ == "__main__" and len(sys.argv) == 1:
    build()
elif __name__ == "__main__":
    data = load()
    for p, rows in data.items():
        if p == "ESSAY":
            print(p, C(r["form"] for r in rows)); continue
        asks = [a for r in rows for a in r["a"]]
        print(f"\n===== {p}: {len(rows)} q, {len(asks)} asks, statement-led {sum(r['st'] or r['a'][0]['d']=='statement' for r in rows)}")
        print(" dir:", C(a["d"] for a in asks).most_common(12))
        print(" type:", C(a["t"] for a in asks).most_common(10))
        print(" n asks:", sorted(C(len(r["a"]) for r in rows).items()))
        ys = sorted({r["y"] for r in rows}); recent = set(ys[-5:])
        for lab, f in [("old", lambda r: r["y"] not in recent), ("recent", lambda r: r["y"] in recent)]:
            s = [r for r in rows if f(r)]; n = len(s)
            h = C(d for r in s for d in {a["d"] for a in r["a"]})
            print(" ", lab, n, "asks/q %.2f" % (sum(len(r["a"]) for r in s) / n), {k: round(100 * v / n) for k, v in h.most_common(10)})
        for th in sorted({r["th"] for r in rows}, key=lambda t: rows.index(next(r for r in rows if r["th"] == t))):
            s = [r for r in rows if r["th"] == th]
            print(f"  [{th}] {len(s)} |", " ".join(f"{k}{v}" for k, v in C(a["d"] for r in s for a in r["a"]).most_common(5)), "|", " ".join(f"{k}{v}" for k, v in C(a["t"] for r in s for a in r["a"]).most_common(4)), "| st", sum(r["st"] for r in s))
