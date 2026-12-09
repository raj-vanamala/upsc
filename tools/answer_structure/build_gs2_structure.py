"""Build public/data/gs2_structure.json: GS2 answer-structure section.
Inputs: data/gs2.json (PYQs), archetypes.json (question shapes), frames_*.json (hand-written topic frameworks).
For each PYQ: archetype (question shape), the parts it demands, quote-led flag, word budget.
Per topic: pattern stats. Run: python tools/answer_structure/build_gs2_structure.py
"""
import json, re, collections as C
from pathlib import Path

H = Path(__file__).resolve().parent
ROOT = H.parent.parent
Q = json.load(open(ROOT / "data/gs2.json", encoding="utf-8"))
AR = json.load(open(H / "archetypes.json", encoding="utf-8"))
FR = {}
for n in ["frames_polity.json", "frames_gov_sj.json", "frames_ir.json"]:
    FR.update(json.load(open(H / n, encoding="utf-8")))

# Shape a topic's questions usually take; regex hits on that shape win over the global order.
DEFAULT = {
    "Comparative Constitutions": "compare",
    "Constitutional, Statutory & Regulatory Bodies": "institution",
    "Union-State Relations & Federalism": "federal",
    "Finance Commission & Fiscal Federalism": "federal",
    "International Institutions (UN, WTO, IMF, SCO...)": "grouping",
    "India's Neighbourhood": "bilateral",
    "Africa, Central Asia, West Asia & Energy Security": "bilateral",
    "Indian Diaspora": "bilateral",
    "Major Powers & Indo-Pacific (US, Japan, Israel, Russia, China)": "impact",
    "Global Order & Geopolitics": "impact",
    "Elections & RPA 1951": "legal",
    "Executive Powers (President, Governor, Ordinances, Emergency)": "legal",
    "Fundamental Rights, DPSP & Article 21": "concept",
    "Constitutional Morality, Preamble & Secularism": "concept",
    "Basic Structure & Amendment": "concept",
}
# Shapes that only make sense inside their own block.
BLOCK_ONLY = {"bilateral": "International Relations", "grouping": "International Relations", "impact": "International Relations",
              "federal": "Polity"}

RX = {k: [re.compile(r, re.I) for r in v["rx"]] for k, v in AR["list"].items()}
QUOTE = re.compile(r'^\s*[“"‘\']|statement|observation|in the light of|in view of|in this context|in the context of the statement', re.I)
VERB = re.compile(r"\b(discuss|examine|explain|elucidate|elaborate|suggest|analy[sz]e|evaluate|assess|apprais|comment|highlight|identify|"
                  r"describe|illustrate|enumerate|compare|contrast|distinguish|justify|give reasons|point out|mention|refer|bring out|account for|"
                  r"argue|make a critical|review|outline|throw light|give your views|to what extent|how far|do you|what is your opinion)\b", re.I)


def fix(t):
    return t.replace("\ufffd\ufffd", "…").replace("\ufffd", "'")


def strip_quote(t):
    """Remove the leading quoted claim so parts are only the demands."""
    c = t.rfind("”")
    if 0 < c < len(t) * 0.8 and "“" not in t[:c]:  # quote closed without an opening mark
        return t[c + 1:].strip(" .–—-")
    m = re.match(r'^\s*[“"‘\'](.+?)[”"’\'](?=\s*[\.\-–—]?\s*[A-Z(])', t)
    return (t[m.end():] if m else t).strip(" .–—-")


def parts(t):
    body = strip_quote(fix(t))
    sents = [s.strip() for s in re.split(r"(?<=[\.\?])\s+(?=[A-Z‘'“\"])", body) if s.strip()]
    out = []
    for s in sents:
        # split "Identify X and suggest Y" style compound demands
        for p in re.split(r",?\s+and\s+(?=(?:also\s+)?(?:suggest|discuss|examine|explain|analy[sz]e|evaluate|assess|highlight|bring out|give your views|throw light|point out|mention|describe|critically)\b)", s, flags=re.I):
            p = p.strip(" ,.")
            if len(p) > 3 and (VERB.search(p) or p.endswith("?")):
                out.append(p[0].upper() + p[1:])
    if not out:
        out = [body]
    # a bare trailing directive ('Discuss.', 'Comment.') belongs to the demand before it
    if len(out) > 1 and len(out[-1]) < 30 and re.fullmatch(r"(critically )?(discuss|comment|examine|explain|elucidate|analy[sz]e|elaborate|evaluate)( critically)?( with [a-z ]+)?\.?", out[-1], re.I):
        out = out[:-2] + [out[-2] + " (" + out[-1].rstrip(".").lower() + ")"]
    if len(out) == 1 and len(out[0]) < 26:  # bare 'Comment.' / 'Discuss.' after a quote
        out = [out[0].rstrip(".") + " on the statement: take a clear stance"]
    return out[:4]


def arch(q):
    t = fix(q["text"]).lower()
    hits = [k for k in AR["order"] if k != "statement" and any(r.search(t) for r in RX[k])
            and (k not in BLOCK_ONLY or BLOCK_ONLY[k] == q["block"])]
    d = DEFAULT.get(q["topic"])
    if q["directive"] == "Compare/Distinguish":
        hits = ["compare"] + hits
    non = [h for h in hits if h != "measures"]
    if "compare" in hits:
        a = "compare"
    elif d and d in hits:
        a = d
    elif non:
        a = non[0]
    elif hits:
        a = "measures" if (not d or re.search(r"suggest|measures|steps|interventions|how can", t)) else d
    else:
        a = d or "statement"
    # a quote-led Comment / Do-you-agree with no explicit 'suggest' is a statement question
    if a in ("measures", "evaluate") and QUOTE.search(q["text"]) and q["directive"] in ("Comment", "Justify/Do you agree") and not re.search(r"suggest|measures", t):
        a = "statement"
    also = []
    if a != "measures" and re.search(r"suggest|measures|what steps|remed|how can .* (be )?(strengthen|address|overcome)|what can the government do|how should india respond|interventions", t):
        also.append("measures")
    if a not in ("concept", "legal") and re.search(r"case laws?|judgements?|judicial decisions|apex court|supreme court", t):
        also.append("cases")
    return a, also


def budget(q):
    w = {10: 150, 12.5: 200, 15: 250}.get(q["marks"], 200)  # the words field in gs2.json is unreliable
    sp = AR["list"][q["_a"]]["split"]
    return {"words": w, "intro": round(w * sp[0] / 100 / 5) * 5, "body": round(w * sp[1] / 100 / 5) * 5, "close": round(w * sp[2] / 100 / 5) * 5,
            "mins": 7 if q["marks"] <= 10 else (9 if q["marks"] < 15 else 11)}


qs = []
for q in Q:
    a, also = arch(q)
    q["_a"] = a
    qs.append({"qid": q["qid"], "year": q["year"], "marks": q["marks"], "topic": q["topic"], "block": q["block"], "directive": q["directive"],
               "text": fix(q["text"]), "arch": a, "also": also, "parts": parts(q["text"]), "quote": bool(QUOTE.search(q["text"])), "budget": budget(q)})

YEARS = sorted({q["year"] for q in qs})
LAST = YEARS[-1]
topics = {}
for name, fr in FR.items():
    tq = sorted([q for q in qs if q["topic"] == name], key=lambda q: -q["year"])
    ys = C.Counter(q["year"] for q in tq)
    recent = sum(1 for q in tq if q["year"] >= LAST - 6)
    older = len(tq) - recent
    yrs_hit = len(ys)
    trend = "rising" if recent >= older + 2 else ("falling" if older >= recent + 3 else "steady")
    gap = LAST - max(ys) if ys else 99
    pr = ("A" if len(tq) >= 10 or (recent >= 5) else "B" if len(tq) >= 6 or recent >= 3 else "C")
    topics[name] = {**fr, "block": tq[0]["block"] if tq else "", "n": len(tq), "years": dict(sorted(ys.items())), "yearsHit": yrs_hit,
                    "recent": recent, "trend": trend, "lastAsked": max(ys) if ys else None, "gap": gap, "priority": pr,
                    "dir": C.Counter(q["directive"] for q in tq).most_common(), "arch": C.Counter(q["arch"] for q in tq).most_common(),
                    "marks": sum(q["marks"] for q in tq), "qids": [q["qid"] for q in tq]}

blocks = []
for b in ["Polity", "Governance", "Social Justice", "International Relations"]:
    bt = sorted([k for k, v in topics.items() if v["block"] == b], key=lambda k: (-topics[k]["n"], k))
    blocks.append({"name": b, "n": sum(topics[k]["n"] for k in bt), "marks": sum(topics[k]["marks"] for k in bt),
                   "recent": sum(topics[k]["recent"] for k in bt), "topics": bt})

multi = sum(1 for q in qs if len(q["parts"]) > 1)
meta = {"total": len(qs), "years": [YEARS[0], LAST], "recentFrom": LAST - 6, "multi": multi, "quote": sum(q["quote"] for q in qs),
        "measures": sum(1 for q in qs if q["arch"] == "measures" or "measures" in q["also"]),
        "cases": sum(1 for q in qs if q["arch"] in ("concept", "legal") or "cases" in q["also"]),
        "arch": C.Counter(q["arch"] for q in qs).most_common(), "dir": C.Counter(q["directive"] for q in qs).most_common(),
        "marks": C.Counter(q["marks"] for q in qs).most_common()}
out = {"meta": meta, "archetypes": AR["list"], "directives": AR["directives"], "blocks": blocks, "topics": topics, "questions": qs}
dst = ROOT / "public/data/gs2_structure.json"
json.dump(out, open(dst, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("wrote", dst, dst.stat().st_size // 1024, "KB")
print("archetypes", meta["arch"])
print("multi-part", multi, "/", len(qs), " quote-led", meta["quote"], " measures", meta["measures"], " cases", meta["cases"])
for k, v in sorted(topics.items(), key=lambda kv: -kv[1]["n"]):
    print(f'{v["priority"]} {v["n"]:>2} rec{v["recent"]:>2} {v["trend"]:<8} last{v["lastAsked"]} {k[:55]:<55} {v["arch"][:3]}')
