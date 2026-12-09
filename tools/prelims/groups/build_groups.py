"""Entity groups for all prelims questions (every exam).

    python -X utf8 tools/prelims/groups/build_groups.py

Matches each question's stem + options against
  1. curated entities (entities.py): fixed names with alias regexes, and
  2. pattern extractors: Acts, Articles, Amendments, Schedules, Committees/Commissions,
     Schemes/Missions, Protected areas, Indices/Reports, Court cases, Military exercises.
Pattern entities are kept only if at least MIN_AUTO questions mention them, and are dropped
when a curated entity already covers the same name.

Output: public/data/groups.json  (read by the Groups tab, search suggestions and question chips;
        also read by the /api/prelims/search endpoint for the group filter)
"""
import json, glob, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from entities import TYPES, CURATED

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
OUT = os.path.join(ROOT, "public", "data", "groups.json")
MIN_AUTO = 2
ORD = {"first": 1, "second": 2, "third": 3, "fourth": 4, "fifth": 5, "sixth": 6, "seventh": 7, "eighth": 8, "ninth": 9, "tenth": 10, "eleventh": 11, "twelfth": 12}
TENS = {"twenty": 20, "thirty": 30, "forty": 40, "fifty": 50, "sixty": 60, "seventy": 70, "eighty": 80, "ninety": 90, "hundred": 100}
UNITS = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, **ORD,
         "eleventh": 11, "thirteenth": 13, "fourteenth": 14, "fifteenth": 15, "sixteenth": 16, "seventeenth": 17, "eighteenth": 18, "nineteenth": 19}
def suffix(n): return "th" if 10 <= n % 100 <= 20 else {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")
def word_num(w):
    w = w.lower().replace("-", " ").split()
    n = 0
    for p in w:
        p2 = p[:-2] + "y" if p.endswith("ieth") else p[:-2] if p.endswith("th") and p[:-2] in TENS else p
        if p in UNITS: n += UNITS[p]
        elif p2 in TENS: n += TENS[p2]
        elif p in TENS: n += TENS[p]
        else: return None
    return n or None

CAP = r"\(?[A-Z][\w'’\-\.]*\)?"
LINK = r"(?:of|and|the|for|in|to|on|&|de|la)"
NAME = rf"{CAP}(?:\s+(?:{CAP}|{LINK}))*"
GENERIC_COMM = {"the", "a", "this", "that", "which", "finance", "election", "planning", "public service", "human rights", "law", "competition", "delimitation",
                "standing", "parliamentary", "estimates", "select", "joint", "ad hoc", "national", "state", "central", "union", "high", "european", "monetary policy",
                "rules", "working", "staff", "cabinet", "the cabinet", "boundary", "congress working", "all india congress", "business advisory", "ethics", "privileges", "the parliamentary", "a parliamentary", "department related", "the expert", "expert"}
GENERIC_SCHEME = {"national mission", "mission", "scheme", "the scheme", "this scheme", "programme", "the mission", "national", "government", "centrally sponsored scheme"}

def clean_name(s):
    s = re.sub(r"\s+", " ", s).strip(" ,.;:'\"()")
    s = re.sub(r"^(The|the|A|An|Under the|under the|Of|of|In|in|By|by|With|with|and|And)\s+", "", s)
    s = re.sub(r"^(The|the)\s+", "", s)
    s = re.sub(r"^Schedule \w+ of (the )?", "", s)
    return s

def extract(text):
    """Yield (type, label) pairs from open-ended patterns."""
    for m in re.finditer(r"\bArt(?:icle|icles|\.)\s+(\d{1,3}[A-Z]{0,2})\b", text):
        yield "article", f"Article {m.group(1)}"
    for m in re.finditer(r"\b(\d{1,3})(?:st|nd|rd|th)\s+(?:Constitutional\s+|Constitution\s+)?Amendment", text):
        n = int(m.group(1)); yield "amendment", f"{n}{suffix(n)} Amendment"
    for m in re.finditer(r"Constitution\s*\(([A-Za-z\- ]+?)\s+Amendment\)", text):
        n = word_num(m.group(1))
        if n: yield "amendment", f"{n}{suffix(n)} Amendment"
    for m in re.finditer(r"\b(First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|Eleventh|Twelfth)\s+Schedule", text):
        yield "amendment", f"{m.group(1)} Schedule"
    for m in re.finditer(rf"({NAME}\s+Act)\s*,?\s*((?:1[789]|20)\d\d)", text):
        nm = clean_name(m.group(1))
        if len(nm.split()) >= 2 and not nm.lower().startswith(("this act", "the act", "act", "amendment)")):
            yield "act", f"{nm}, {m.group(2)}"
    for m in re.finditer(rf"((?:{CAP}\s+){{1,4}})(Committee|Commission)\b", text):
        nm = clean_name(m.group(1))
        if nm.lower() not in GENERIC_COMM and not any(nm.lower().endswith(" " + g) for g in ("parliamentary", "the")):
            yield "committee", f"{nm} {m.group(2)}"
    for m in re.finditer(rf"((?:{CAP}\s+){{1,6}})(Yojana|Abhiyan|Abhiyaan|Mission|Scheme|Pariyojana)\b", text):
        nm = clean_name(m.group(1) + m.group(2))
        nm = re.sub(r"^Pradhan Mantri\b", "PM", nm)
        if nm.lower() not in GENERIC_SCHEME and len(nm.split()) >= 2 and not re.search(r"Ram ?a?[Kk]rishna|Cabinet|Cripps|Simon", nm):
            yield "scheme", nm
    for m in re.finditer(rf"((?:{CAP}[\s\-]+){{1,3}})(National Park|Wildlife Sanctuary|Tiger Reserve|Biosphere Reserve|Bird Sanctuary)", text):
        nm = clean_name(m.group(1))
        if nm.lower() not in ("the", "a"): yield "pa", f"{nm} {m.group(2)}"
    for m in re.finditer(rf"((?:{CAP}\s+){{1,5}})(Index|Report)\b", text):
        nm = clean_name(m.group(1))
        if nm.lower() not in ("the", "a", "this", "annual", "the annual") and not re.search(r"Montagu|Nehru|Committee|Commission", nm): yield "index", f"{nm} {m.group(2)}"
    for m in re.finditer(r"\bExercise\s+([A-Z][\w\-]+(?:[\s\-][A-Z][\w\-]+)?)", text):
        yield "defence", f"Exercise {m.group(1)}"
    for m in re.finditer(rf"({CAP}(?:\s+{CAP}){{0,3}})\s+(?:v\.|vs\.?|versus)\s+({CAP}(?:\s+{CAP}){{0,3}})", text):
        yield "case", f"{clean_name(m.group(1))} v. {clean_name(m.group(2))}"

def split_top(rx):
    """Split a regex on top-level | only (not inside brackets)."""
    out, depth, cur, i = [], 0, "", 0
    while i < len(rx):
        ch = rx[i]
        if ch == chr(92): cur += rx[i:i + 2]; i += 2; continue
        if ch in "([": depth += 1
        elif ch in ")]": depth -= 1
        if ch == "|" and depth == 0: out.append(cur); cur = ""
        else: cur += ch
        i += 1
    return out + [cur]

def slug(s):
    s = re.sub(r"(?<=\w)-(?=\w)", "", s.lower()).replace("councils act", "council act")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:60]

def main():
    qs = [q for f in sorted(glob.glob(os.path.join(ROOT, "data", "prelims", "*.json"))) for q in json.load(open(f, encoding="utf-8"))]
    compiled = []
    for t, lst in CURATED.items():
        for label, rx in lst:
            parts = split_top(rx)
            cs = [p[3:] for p in parts if p.startswith("CS:")]
            ci = [p for p in parts if not p.startswith("CS:")]
            compiled.append((f"{t}:{slug(label)}", t, label,
                             re.compile("|".join(cs)) if cs else None, re.compile(r"\b(?:" + "|".join(ci) + ")", re.I) if ci else None))
    ents = {eid: {"t": t, "l": l, "c": 1} for eid, t, l, *_ in compiled}
    hits = collections.defaultdict(set)
    auto = collections.defaultdict(set)
    autolab = {}
    for q in qs:
        text = q["stem"] + " | " + " | ".join(str(v) for v in (q.get("options") or {}).values())
        for eid, t, l, cs, ci in compiled:
            if (cs and cs.search(text)) or (ci and ci.search(text)):
                hits[q["qid"]].add(eid)
        for t, l in set(extract(text)):
            key = f"{t}:{slug(l)}"
            auto[key].add(q["qid"]); autolab.setdefault(key, (t, l))
    # drop pattern entities already covered by a curated entity (its regex matches the label)
    added = 0
    for key, qids in auto.items():
        t, l = autolab[key]
        if len(qids) < MIN_AUTO: continue
        if any((cs and cs.search(l)) or (ci and ci.search(l)) for eid, tt, ll, cs, ci in compiled if tt in (t, "committee", "body", "scheme", "case", "org", "treaty", "ministry")):
            continue
        ents[key] = {"t": t, "l": l, "c": 0}
        for qid in qids: hits[qid].add(key)
        added += 1
    exams = sorted({q["exam"] for q in qs}); subs = sorted({q["subject"] for q in qs})
    qmap = {}
    for q in qs:
        e = sorted(hits.get(q["qid"], ()))
        if e: qmap[q["qid"]] = [exams.index(q["exam"]), q.get("year") or 0, subs.index(q["subject"]), e]
    cnt = collections.Counter(e for v in qmap.values() for e in v[3])
    ents = {k: {**v, "n": cnt[k]} for k, v in ents.items() if cnt[k]}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump({"types": {k: {"l": v[0], "i": v[1]} for k, v in TYPES.items()}, "exams": exams, "subs": subs, "ents": ents, "q": qmap},
              open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    by_t = collections.Counter(v["t"] for v in ents.values())
    print(f"groups.json: {len(qs)} questions, {len(qmap)} in at least one group, {len(ents)} entities ({added} pattern-found)")
    print("  per type:", ", ".join(f"{t} {n}" for t, n in by_t.most_common()))

if __name__ == "__main__":
    main()
