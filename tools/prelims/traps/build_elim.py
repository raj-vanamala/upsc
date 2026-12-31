"""Option-elimination numbers for the Trap patterns tab ("Option elimination" view).
Reads data/prelims/*.json (UPSC CSE 2011+) and public/data/traps.json (hand tags).
Writes public/data/elim.json.  Run from the project root:  python -X utf8 tools/prelims/traps/build_elim.py
"""
import sys, os, re, json, itertools, collections, statistics as S
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import build_traps as B
ROOT = B.ROOT
T = json.load(open(os.path.join(ROOT, "public", "data", "traps.json"), encoding="utf-8"))
TAGS = {q["qid"]: q for q in T["questions"]}

def analyse(qs):
    """qs: code-format questions with usable option sets."""
    rows = []
    for q, st, sets in qs:
        n = len(st); truth = sets[q["answer"]]; allS = [str(i) for i in range(1, n + 1)]
        rem1 = [sum(1 for s in sets.values() if (x in s) == (x in truth)) for x in allS]
        rem2 = [sum(1 for s in sets.values() if all((x in s) == (x in truth) for x in pr)) for pr in itertools.combinations(allS, 2)]
        dist = [sum(1 for x in allS if (x in s) != (x in truth)) for k, s in sets.items() if k != q["answer"]]
        rows.append(dict(n=n, rem1=rem1, rem2=rem2, dist=dist))
    N = len(rows)
    if not N: return None
    d = collections.Counter(x for r in rows for x in r["dist"]); dt = sum(d.values())
    return {"n": N,
            "left1_random": round(S.mean(S.mean(r["rem1"]) for r in rows), 2),
            "left1_best": round(S.mean(min(r["rem1"]) for r in rows), 2),
            "pct_some_single_leaves_le2": round(100 * sum(1 for r in rows if min(r["rem1"]) <= 2) / N),
            "pct_random_single_leaves_le2": round(100 * S.mean(sum(1 for x in r["rem1"] if x <= 2) / len(r["rem1"]) for r in rows)),
            "left2_random": round(S.mean(S.mean(r["rem2"]) for r in rows if r["rem2"]), 2),
            "near_miss_1": round(100 * d.get(1, 0) / dt), "near_miss_2": round(100 * d.get(2, 0) / dt),
            "near_miss_3plus": round(100 * sum(v for k, v in d.items() if k >= 3) / dt),
            "wrong_one_away_avg": round(S.mean(sum(1 for x in r["dist"] if x == 1) for r in rows), 1)}

def main():
    code, nT = [], collections.defaultdict(lambda: [0, 0, 0]); pres = collections.defaultdict(lambda: [0, 0])
    for q in B.load_questions():
        st = B.statements(q["stem"])
        if B.fmt_of(q, st) != "code" or len(st) < 2: continue
        n = len(st); sets = {k: B.opt_set(v, n) for k, v in q["options"].items()}
        if any(v is None for v in sets.values()) or q["answer"] not in sets: continue
        code.append((q, st, sets)); t = sets[q["answer"]]
        nT[n][0] += 1; nT[n][1] += (len(t) == 0); nT[n][2] += (len(t) == n)
        if n >= 3:
            for k, s in sets.items():
                if len(s) == 0: pres["none"][0] += 1; pres["none"][1] += (k == q["answer"])
                if len(s) == n: pres["all"][0] += 1; pres["all"][1] += (k == q["answer"])
    out = {"code": analyse(code),
           "byN": {str(n): analyse([c for c in code if len(c[1]) == n]) for n in (2, 3, 4)},
           "noneAll": {str(n): {"n": a, "none": round(100 * b / a), "all": round(100 * c / a)} for n, (a, b, c) in sorted(nT.items()) if n in (2, 3, 4)},
           "noneOptionRight": pres["none"], "allOptionRight": pres["all"]}
    # worked examples: recent, non-negative, 3 statements, hand-tagged
    cands = []
    for q, st, sets in code:
        t = TAGS.get(q["qid"])
        if not t or t.get("neg") or len(st) != 3 or q["year"] < 2017 or not t.get("s"): continue
        if re.search(r"(?m)^\s*(I{1,3}|IV)[\.\)]\s", q["stem"]) or len(q["stem"]) > 900: continue   # keep to plain 1/2/3 statement questions
        truth = sets[q["answer"]]
        info = {}
        for x in ("1", "2", "3"):
            keep = [k for k, s in sets.items() if (x in s) == (x in truth)]
            info[x] = keep
        cands.append((q, st, sets, truth, info, t))
    def pick(pred, used):
        for c in sorted(cands, key=lambda c: (-c[0]["year"], c[0]["qid"])):
            if c[0]["qid"] in used: continue
            if pred(c): used.add(c[0]["qid"]); return c
    used = set(); ex = []
    def rec(c, label, sure):
        q, st, sets, truth, info, t = c; x = sure
        return {"qid": q["qid"], "year": q["year"], "label": label, "stem": q["stem"].strip(), "options": q["options"], "answer": q["answer"],
                "stmts": {k: {"text": st[k], "true": k in truth, "note": (t["s"].get(k) or ["", ""])[1], "code": (t["s"].get(k) or ["", ""])[0]} for k in st},
                "sure": x, "sureTrue": x in truth, "left": info[x], "kill": [k for k in sets if k not in info[x]]}
    for label, pred in [
        ("One fact decides it", lambda c: any(len(v) == 1 for v in c[4].values())),
        ("Know one statement to be false", lambda c: any(len(v) == 2 and x not in c[3] for x, v in c[4].items())),
        ("Know one statement to be true", lambda c: any(len(v) == 2 and x in c[3] for x, v in c[4].items()))]:
        c = pick(pred, used)
        if not c: continue
        q, st, sets, truth, info, t = c
        want = (lambda x, v: len(v) == 1) if label.startswith("One") else (lambda x, v: len(v) == 2 and (x in truth) == label.endswith("true"))
        x = next(x for x, v in info.items() if want(x, v))
        ex.append(rec(c, label, x))
    out["examples"] = ex
    json.dump(out, open(os.path.join(ROOT, "public", "data", "elim.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("elim.json", out["code"]["n"], "code Qs;", len(ex), "examples;", json.dumps({k: out[k] for k in ("noneAll", "noneOptionRight", "allOptionRight")}))

if __name__ == "__main__": main()
