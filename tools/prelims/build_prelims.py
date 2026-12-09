"""Build data/prelims/<subject>.json from the parsed OCR draft + manual overrides + automatic framing analysis.

    python tools/prelims/build_prelims.py            (run from the project root)

Inputs  : tools/prelims/<subject>_raw.json        (parser output, see parse2.py)
          tools/prelims/<subject>_fixes.json      (manual corrections, keyed by qid; optional)
          tools/prelims/<subject>_analysis.json   (hand-written trap analysis, keyed by qid; optional)
Output  : data/prelims/<subject>.json
"""
import json, re, os, itertools, collections

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "data", "prelims")
SUBJECTS = {"polity": ("Polity", "POL"), "economy": ("Economy", "ECO"), "geography": ("Geography", "GEO"), "scitech": ("Science & Technology", "SCI"),
            "ancient": ("Ancient & Medieval History", "ANC"), "modern": ("Modern History", "MOD")}
# One book can feed two app subjects: per-unit override of the subject name (units not listed keep the SUBJECTS name).
UNIT_SUBJECT = {"scitech": {u: "Environment & Ecology" for u in (3, 4, 5, 6, 7)},
                "ancient": {u: "Art & Culture" for u in (5, 6, 7)}}

import importlib

# ---------- question type ----------
def qtype_of(stem, opts):
    s = stem.lower(); o = " ".join(opts.values()).lower()
    if re.search(r"statement.?i\b|statement.?ii|statement-1|statement-ii", s) and "explanation" in o: return "Statement I-II (A/R style)"
    if "assertion" in s or ("reason" in s and "explanation" in o): return "Assertion-Reason"
    if re.search(r"how many", s): return "How-many count"
    if re.search(r"list.?i|match", s): return "Match the list"
    if re.search(r"pairs", s): return "Pairs"
    if re.search(r"\n\s*(1|i)\.", s) and re.search(r"\d", o): return "Multi-statement (code options)"
    if re.search(r"\bnot\b|incorrect|except|wrong|false", s): return "Negative (NOT/incorrect)"
    if re.search(r"best|most appropriate|most suitable|correctly (defines|describes|reflects)|best (describes|reflects|defines)", s): return "Best-fit / conceptual"
    return "Single-fact"

ABSOLUTE = r"\b(only|all|always|never|cannot|can not|must|solely|exclusively|every|any|no|none|mandatory|automatically|absolute|completely|entirely|whole|sole)\b"
HEDGE = r"\b(may|can|some|generally|usually|ordinarily|subject to|except)\b"

def statements_of(stem):
    out = {}
    for m in re.finditer(r"(?m)^\s*([1-9]|I{1,3}|IV)\.\s+(.+)$", stem):
        k = m.group(1); k = {"I": "1", "II": "2", "III": "3", "IV": "4"}.get(k, k)
        if k not in out: out[k] = m.group(2).strip()
    return out

def option_sets(opts, n_stmt):
    """Map each option to the set of statement numbers it claims (for code-type options)."""
    res = {}
    for k, v in opts.items():
        t = v.lower()
        if re.search(r"neither|none of", t): res[k] = frozenset(); continue
        if re.search(r"^(all|both)\b|all of the|all the four|all four|1, ?2, ?3 and 4$", t) and not re.search(r"\d", t.replace("1, 2, 3 and 4", "")):
            res[k] = frozenset(str(i) for i in range(1, n_stmt + 1)); continue
        nums = re.findall(r"\b([1-9])\b", t)
        if not nums: return None
        res[k] = frozenset(nums)
    return res

def min_knowledge(sets, answer, n_stmt):
    """Smallest set of statements whose truth values (as in the correct answer) single out the correct option."""
    if not sets or answer not in sets: return None
    truth = sets[answer]; allS = [str(i) for i in range(1, n_stmt + 1)]
    for r in range(1, n_stmt + 1):
        for K in itertools.combinations(allS, r):
            alive = [k for k, s in sets.items() if all((x in s) == (x in truth) for x in K)]
            if alive == [answer]: return list(K)
    return allS

def stmt_truth(expl):
    """Parse 'Statement 2 is incorrect' style verdicts from the explanation."""
    res = {}
    for m in re.finditer(r"statement\s*-?\s*([1-9IVl]{1,3})\s*(?:is|are)\s*(not correct|incorrect|correct|true|false|wrong)", expl, re.I):
        k = m.group(1).replace("l", "1"); k = {"I": "1", "II": "2", "III": "3", "IV": "4"}.get(k, k)
        res.setdefault(k, m.group(2).lower() in ("correct", "true"))
    return res

def pattern(q):
    st = statements_of(q["stem"]); sets = option_sets(q["options"], len(st)) if st else None
    p = {"qtype": qtype_of(q["stem"], q["options"]), "statements": len(st)}
    abs_hits = {}
    for k, s in st.items():
        w = sorted(set(x.lower() for x in re.findall(ABSOLUTE, s, re.I)))
        if w: abs_hits[k] = w
    if abs_hits: p["absoluteWords"] = abs_hits
    hed = {k: sorted(set(x.lower() for x in re.findall(HEDGE, s, re.I))) for k, s in st.items() if re.search(HEDGE, s, re.I)}
    if hed: p["hedgeWords"] = hed
    if sets and q.get("answer") in sets:
        p["minKnowledge"] = min_knowledge(sets, q["answer"], len(st))
        cnt = collections.Counter(x for s in sets.values() for x in s)
        p["stmtFrequency"] = {k: cnt.get(k, 0) for k in st}
        p["answerSet"] = sorted(sets[q["answer"]])
        p["extremeOptionCorrect"] = len(sets[q["answer"]]) in (0, len(st))
    tr = stmt_truth(q.get("explanation", ""))
    if tr: p["stmtTruth"] = tr
    if re.search(r"\bnot\b|incorrect|except|wrong", q["stem"], re.I): p["negativeStem"] = True
    lens = {k: len(v) for k, v in q["options"].items()}
    if len(lens) == 4 and q.get("answer") in lens:
        p["longestOptionCorrect"] = max(lens, key=lens.get) == q["answer"]
    return p

def clean_text(s):
    s = re.sub(r"\s+([,.;:?])", r"\1", s)
    s = re.sub(r"[ \t]{2,}", " ", s)
    return s.strip()

def clean_expl(s):
    s = re.sub(r"(?i)^\s*exp\)?\s*option\s*[a-d]\s*is\s*the\s*correct\s*answer\.?", "", s)
    s = re.sub(r"(?i)Important Tips", "\n\nImportant tips: ", s)
    return clean_text(s)

def build(subject):
    name, code = SUBJECTS[subject]
    theme_of = importlib.import_module(f"themes_{subject}").theme_of
    raw = json.load(open(os.path.join(HERE, f"{subject}_raw.json"), encoding="utf-8"))
    load = lambda f: json.load(open(os.path.join(HERE, f), encoding="utf-8")) if os.path.exists(os.path.join(HERE, f)) else {}
    fixes, analysis = load(f"{subject}_fixes.json"), load(f"{subject}_analysis.json")
    cdir = os.path.join(HERE, "curated")
    for fn in sorted(os.listdir(cdir)) if os.path.isdir(cdir) else []:
        if not (fn.startswith(subject) and fn.endswith(".json")): continue
        for qid, v in json.load(open(os.path.join(cdir, fn), encoding="utf-8")).items():
            if "fix" in v: fixes[qid] = {**fixes.get(qid, {}), **v["fix"]}
            if "analysis" in v: analysis[qid] = v["analysis"]; fixes.setdefault(qid, {}).setdefault("reviewed", True)
    out = []
    known = {f"{code}-U{q['u']}-{q['n']:03d}" for q in raw}
    for qid, fx in fixes.items():   # questions the OCR merged away, added back by hand in curated files
        if qid not in known and fx.get("stem") and fx.get("options"):
            u, n = int(qid.split("-")[1][1:]), int(qid.split("-")[2])
            raw.append({"u": u, "n": n, "unit": next(r["unit"] for r in raw if r["u"] == u), "exam": "UPSC CSE", "examTag": "", "flags": [], "explanation": "", **fx})
    raw.sort(key=lambda r: (r["u"], r["n"]))
    for q in raw:
        qid = f"{code}-U{q['u']}-{q['n']:03d}"
        fx = fixes.get(qid, {})
        if fx.get("drop"): continue
        q = {**q, **{k: v for k, v in fx.items() if k not in ("note", "reviewed", "options")}}
        if "options" in fx: q["options"] = {**q["options"], **fx["options"]}
        opts = {k: clean_text(v) for k, v in sorted(q["options"].items())}
        rec = {"qid": qid, "subject": UNIT_SUBJECT.get(subject, {}).get(q["u"], name), "unit": q["unit"], "exam": q["exam"], "examTag": q.get("examTag", ""),
               "year": q.get("year"), "n": q["n"], "stem": clean_text(q["stem"]), "options": opts,
               "answer": q.get("answer"), "explanation": clean_expl(q.get("explanation", ""))}
        rec["theme"] = q.get("theme") or theme_of(rec, q["u"])
        rec["pattern"] = pattern(rec)
        if qid in analysis: rec["analysis"] = analysis[qid]
        flags = [f for f in q.get("flags", []) if not f.startswith("renum")]
        if fx: flags = [f for f in flags if f not in fx.get("clears", flags)] if "clears" in fx else []
        if len(opts) != 4 or not rec["answer"]: flags.append("incomplete")
        rec["needsReview"] = bool(flags)
        out.append(rec)
    os.makedirs(OUT, exist_ok=True)
    json.dump(out, open(os.path.join(OUT, f"{subject}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    c = collections.Counter(r["theme"] for r in out)
    print(f"{name}: {len(out)} questions, {sum(r['exam']=='UPSC CSE' for r in out)} UPSC CSE, {sum(r['needsReview'] for r in out)} need review, {sum('analysis' in r for r in out)} with hand analysis")
    print("  themes:", ", ".join(f"{k} {v}" for k, v in c.most_common()))
    print("  qtypes:", dict(collections.Counter(r["pattern"]["qtype"] for r in out)))

if __name__ == "__main__":
    for s in SUBJECTS:
        if os.path.exists(os.path.join(HERE, f"{s}_raw.json")): build(s)
