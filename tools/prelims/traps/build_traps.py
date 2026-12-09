"""Trap & option-framing analysis for UPSC CSE prelims 2011-2026.

    python tools/prelims/traps/build_traps.py        (from the project root)

Inputs : data/prelims/*.json (all subjects), tools/prelims/traps/taxonomy.json,
         tools/prelims/traps/tags_*.json  (hand tags: archetype, what is tested, per-statement trap codes)
Output : public/data/traps.json  (served statically; read by the Trap Patterns tab)

Two layers:
  auto  - computed for every question: format, answer letter, statement count, how many true,
          code-option geometry (min facts needed, extreme/max option, most-frequent statement),
          absolute/hedge words and whether those statements were true, longest-option effect.
  hand  - per statement/option trap codes with the specific detail (from tags_*.json).
"""
import json, glob, os, re, itertools, collections

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
TRAPS = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "public", "data", "traps.json")
RECENT = 2018
ROMAN = {"I": "1", "II": "2", "III": "3", "IV": "4", "V": "5", "VI": "6"}
ABS = r"\b(only|all|always|never|cannot|can not|must|solely|exclusively|every|entire|entirely|none|no|completely|impossible|automatically|any)\b"
HEDGE = r"\b(may|can|some|generally|usually|ordinarily|subject to|certain|might)\b"
NUMWORD = {"all": "all", "none": 0, "no": 0, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6}

def load_questions():
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "data", "prelims", "*.json"))):
        for q in json.load(open(f, encoding="utf-8")):
            if q["exam"] == "UPSC CSE" and q.get("answer") in ("a", "b", "c", "d") and q.get("year") and q["year"] >= 2011:
                out.append(q)
    return out

def statements(stem):
    st = {}
    for m in re.finditer(r"(?m)^\s*(\d|I{1,3}|IV|V|VI)[\.\)]\s+(.+)$", stem):
        k = ROMAN.get(m.group(1), m.group(1))
        if k not in st: st[k] = m.group(2).strip()
    return st

def fmt_of(q, st):
    s = q["stem"].lower(); o = " ".join(q["options"].values()).lower()
    if "relationship" in s and "statement" in s: return "relationship"
    if re.search(r"statement[- ]?(i|1)\s*:", s) and re.search(r"explain|correct", o): return "stmt-i-ii"
    if "assertion" in s: return "assertion"
    if re.search(r"correct statements?|no correct statement|only one correct", o): return "conclusion"
    if re.search(r"how many", s) or re.search(r"\bonly (one|two|three|four)\b", o) and re.search(r"\b(all|none)\b", o): return "how-many"
    if re.search(r"list[- ]?i\b|list 1\b|match", s) and re.search(r"[a-d]\s*-\s*\d", o): return "match"
    if re.search(r"pairs?", s) and st: return "pairs"
    if st and re.search(r"\d|\b(i|ii|iii|iv)\b", o): return "code"
    if re.search(r"best (describes|reflects|explains)|most appropriate|most likely|best explanation", s): return "best-fit"
    return "single"

def opt_set(text, n):
    t = text.lower()
    if re.search(r"neither|none of", t): return frozenset()
    if re.search(r"^(both|all)\b", t) and not re.search(r"\d", t): return frozenset(str(i) for i in range(1, n + 1))
    t2 = re.sub(r"\b(iv|iii|ii|i|v|vi)\b", lambda m: ROMAN[m.group(1).upper()], t)
    nums = re.findall(r"\b([1-9])\b", t2)
    return frozenset(nums) if nums else None

def code_geometry(q, st):
    n = len(st)
    sets = {k: opt_set(v, n) for k, v in q["options"].items()}
    if not n or any(v is None for v in sets.values()) or q["answer"] not in sets: return None
    truth = sets[q["answer"]]
    allS = [str(i) for i in range(1, n + 1)]
    minK = n
    for r in range(1, n + 1):
        if any([k for k, s in sets.items() if all((x in s) == (x in truth) for x in K)] == [q["answer"]] for K in itertools.combinations(allS, r)):
            minK = r; break
    freq = collections.Counter(x for s in sets.values() for x in s)
    top = max(freq.values()) if freq else 0
    most = [x for x in allS if freq.get(x, 0) == top]
    sizes = {k: len(s) for k, s in sets.items()}
    return {"n": n, "true": sorted(truth), "nTrue": len(truth), "minK": minK,
            "mostFreqTrue": all(x in truth for x in most) if most else None,
            "ansLargest": sizes[q["answer"]] == max(sizes.values()),
            "ansSmallest": sizes[q["answer"]] == min(sizes.values()),
            "extreme": len(truth) in (0, n)}

def howmany_value(q):
    t = q["options"][q["answer"]].lower()
    for w, v in NUMWORD.items():
        if re.search(rf"\b{w}\b", t): return v
    m = re.search(r"\b(\d)\b", t)
    return int(m.group(1)) if m else None

def build():
    tax = json.load(open(os.path.join(TRAPS, "taxonomy.json"), encoding="utf-8"))
    tags = {}
    for f in glob.glob(os.path.join(TRAPS, "tags_*.json")):
        for k, v in json.load(open(f, encoding="utf-8")).items():
            if not k.startswith("_"): tags[k] = v
    qs = load_questions()
    recs = []
    for q in qs:
        st = statements(q["stem"])
        fm = fmt_of(q, st)
        r = {"qid": q["qid"], "y": q["year"], "sub": q["subject"], "th": q["theme"], "fmt": fm, "ans": q["answer"],
             "neg": bool(re.search(r"\bnot\b|incorrect|except", q["stem"], re.I))}
        if fm in ("code", "pairs") or (st and fm in ("match",)):
            g = code_geometry(q, st)
            if g: r["g"] = g
        if fm in ("how-many", "conclusion"):
            r["hm"] = howmany_value(q); r["nSt"] = len(st)
        lens = {k: len(v) for k, v in q["options"].items()}
        if fm in ("single", "best-fit") and len(lens) == 4:
            r["longest"] = max(lens, key=lens.get) == q["answer"]
        # absolute / hedge words per statement with truth (from geometry or hand tags)
        truth = set(r["g"]["true"]) if "g" in r else None
        h = tags.get(q["qid"])
        words = []
        for k, s in st.items():
            t = None
            if h and k in {ROMAN.get(x, x) for x in h.get("s", {})}:
                lab = next(x for x in h["s"] if ROMAN.get(x, x) == k)
                t = h["s"][lab][0] == "ok"
            elif truth is not None: t = k in truth
            if t is None: continue
            a = sorted(set(w.lower() for w in re.findall(ABS, s, re.I)))
            e = sorted(set(w.lower() for w in re.findall(HEDGE, s, re.I)))
            if a or e: words.append({"st": k, "true": t, "abs": a, "hedge": e})
        if words: r["w"] = words
        if h:
            r["a"] = h.get("a"); r["k"] = h.get("k")
            r["s"] = {lab: v for lab, v in h.get("s", {}).items()}
        recs.append(r)
    agg = aggregate(recs, tax)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump({"taxonomy": tax, "recent": RECENT, "n": len(recs), "tagged": sum(1 for r in recs if "s" in r),
               "questions": recs, "agg": agg}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"traps.json: {len(recs)} questions, {sum(1 for r in recs if 's' in r)} hand-tagged, groups: " + ", ".join(f"{k} {len(v)}" for k, v in agg.items()))

def stats(rows):
    """Summary numbers for a group of question records."""
    n = len(rows)
    if not n: return None
    S = {"n": n}
    S["letters"] = dict(collections.Counter(r["ans"] for r in rows))
    S["fmt"] = dict(collections.Counter(r["fmt"] for r in rows))
    g = [r["g"] for r in rows if "g" in r]
    if g:
        S["code"] = {"n": len(g), "nTrue": dict(collections.Counter(f"{x['nTrue']}/{x['n']}" for x in g)),
                     "extreme": sum(x["extreme"] for x in g), "ansLargest": sum(x["ansLargest"] for x in g),
                     "ansSmallest": sum(x["ansSmallest"] for x in g),
                     "mostFreqTrue": sum(1 for x in g if x["mostFreqTrue"]), "minK": dict(collections.Counter(x["minK"] for x in g)),
                     "falsePos": dict(collections.Counter(str(i) for x in g for i in range(1, x["n"] + 1) if str(i) not in x["true"]))}
    hm = [r["hm"] for r in rows if r.get("hm") is not None]
    if hm: S["howmany"] = dict(collections.Counter(str(v) for v in hm))
    lg = [r["longest"] for r in rows if "longest" in r]
    if lg: S["longest"] = [sum(lg), len(lg)]
    aw = collections.Counter(); at = collections.Counter(); hw = collections.Counter(); ht = collections.Counter()
    for r in rows:
        for w in r.get("w", []):
            for x in w["abs"]: aw[x] += 1; at[x] += w["true"]
            for x in w["hedge"]: hw[x] += 1; ht[x] += w["true"]
    if aw: S["abs"] = {k: [at[k], aw[k]] for k in aw}
    if hw: S["hedge"] = {k: [ht[k], hw[k]] for k in hw}
    # statements (labels 1,2,3 / I,II) vs single-answer options (labels a-d) are counted apart
    tr = collections.Counter(); lu = collections.Counter(); ok = tot = 0; ex = collections.defaultdict(list)
    for r in rows:
        for lab, (code, det) in r.get("s", {}).items():
            opt = lab in ("a", "b", "c", "d")
            if not opt:
                tot += 1; ok += code == "ok"
            if code == "ok": continue
            (lu if opt else tr)[code] += 1
            if len(ex[code]) < 8: ex[code].append([r["qid"], lab, det])
    if tr: S["traps"] = dict(tr)
    if lu: S["lures"] = dict(lu)
    if tot: S["stmts"] = [ok, tot]
    if ex: S["ex"] = dict(ex)
    S["neg"] = sum(r["neg"] for r in rows)
    S["tagged"] = sum(1 for r in rows if "s" in r)
    S["years"] = dict(collections.Counter(str(r["y"]) for r in rows))
    return S

def aggregate(recs, tax):
    out = {}
    def put(group, key, rows):
        allS, recS = stats(rows), stats([r for r in rows if r["y"] >= RECENT])
        if allS: out.setdefault(group, {})[key] = {"all": allS, "recent": recS}
    put("overall", "All subjects", recs)
    for k, rows in groupby(recs, lambda r: r["sub"]).items(): put("subject", k, rows)
    for k, rows in groupby(recs, lambda r: f"{r['sub']} › {r['th']}").items(): put("theme", k, rows)
    for k, rows in groupby(recs, lambda r: r["fmt"]).items(): put("format", k, rows)
    for k, rows in groupby([r for r in recs if r.get("a")], lambda r: r["a"]).items(): put("archetype", k, rows)
    for k, rows in groupby(recs, lambda r: str(r["y"])).items(): put("year", k, rows)
    return out

def groupby(rows, key):
    d = collections.defaultdict(list)
    for r in rows: d[key(r)].append(r)
    return d

if __name__ == "__main__":
    build()
