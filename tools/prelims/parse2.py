"""Parse linearized OCR text (f{u}q.txt / f{u}s.txt) into structured questions with answer keys and explanations."""
import re, json, sys

UNITS_BY = {
 "polity": {1: "Introduction to the Constitution", 2: "Foundations of the Constitution", 3: "System of Government",
            4: "Judiciary", 5: "Centre and State Executives", 6: "Union and State Legislature",
            7: "Local Government, UTs & Special Areas", 8: "Constitutional & Non-Constitutional Bodies", 9: "Miscellaneous"},
 "scitech": {1: "General Science", 2: "Applied Science", 3: "Environment and Ecology", 4: "Environmental Pollution",
             5: "Biodiversity", 6: "Climate Change", 7: "National & International Efforts to Combat Climate Change"},
 "economy": {1: "Basics of Economics", 2: "Public Finance", 3: "Banking & Capital Market", 4: "Developmental Economics",
             5: "Sectors of Economy", 6: "External Sector & International Institutions", 7: "Agriculture"},
 "geography": {1: "Universe & the Evolution of Earth", 2: "Geomorphology", 3: "Oceanography", 4: "Climatology",
               5: "India Physical Environment", 6: "Economic & Human Geography", 7: "Miscellaneous"},
 "ancient": {1: "Prehistoric to Mauryan", 2: "Post-Mauryan to Post-Guptas", 3: "Early Medieval & Delhi Sultanate",
             4: "Mughals & Regional States", 5: "Architecture & Paintings", 6: "Literature & Performing Arts",
             7: "Philosophies", 8: "Miscellaneous"},
 "modern": {1: "Advent of Europeans & Consolidation of British Rule", 2: "Rebellions & Reform Movements",
            3: "Emergence of Indian Nationalism (1857-1919)", 4: "Era of Mass Nationalism (1919-1947)",
            5: "Governance & Other Aspects", 6: "Miscellaneous"},
}
SUBJ = sys.argv[1] if len(sys.argv) > 1 else "polity"
UNITS = UNITS_BY[SUBJ]
PFX = {"polity": "f", "economy": "e", "geography": "g", "scitech": "s", "ancient": "a", "modern": "m"}[SUBJ]

EXAMS = [("UPSC CSE", r"U\.?\s*P\.?\s*S\.?\s*C\.?\s*(CSE|\(Pre)|UPSC"),
         ("CAPF", r"CAPF"), ("CDS", r"CDS"),
         ("UP Lower Sub", r"Lower\s*Sub"),
         ("UPPCS", r"U\.?\s*P\.?\s*P\.?\s*C\.?\s*S|UPPCS|U\.?P\.?P\.?S\.?C|U\.?P\.?U\.?D\.?A|U\.P\. ?P\.C\.S"),
         ("MPPCS", r"M\.?\s*P\.?\s*P\.?\s*C\.?\s*S|MPPSC"),
         ("CGPCS", r"Chhattisgarh"), ("RAS", r"R\.?A\.?S"), ("JPSC", r"Jharkhand"),
         ("UKPSC", r"Uttarakhand"), ("BPSC", r"B\.?\s*P\.?\s*S\.?\s*C")]
TAG = re.compile(r"\[\s*([^\[\]\n]{2,60}?(?:19|20)[0-9OIl]{2})[^\]\n]{0,25}\]?")
HEADER = re.compile(r"PYQ Workbook|POLITY|GENERAL GEOGRAPHY|GOVERNANC|^\s*(IAS|Forum\S*|\W*Foru\w*|\d{1,3})\s*$|Previous Years|^\s*\d\.\d\.?\s*$|This unit consists|^\s*SOLUTIONS?\s*$", re.I)

def fixnum(s):
    return int(s.translate(str.maketrans("IlOo", "1100")))

def exam_of(tag):
    for name, rx in EXAMS:
        if re.search(rx, tag): return name
    return "Other"

def year_of(tag):
    m = re.findall(r"(?:19|20)[0-9OIl]{2}", tag)
    return fixnum(m[-1]) if m else None

def lines_of(txt):
    out = []
    for l in txt.split("\n"):
        if l.startswith("=== "): out.append(l); continue
        if not l.strip() or HEADER.search(l): continue
        # running page header "II. SCIENCE & TECH..." OCR'd as "11." + short garbage (no real lowercase word); a bare "#Q11." is kept
        _h = re.match(r"^\s*(#Q)?[1lI]{2}\.\s*(.*)$", l)
        if _h and _h.group(2) and len(_h.group(2)) <= 16 and not re.search(r"\b[a-z]{4,}\b", _h.group(2)): continue
        out.append(l)
    return out

NL = chr(10)
NUM = re.compile(r"^(?:#Q)?([0-9IlO]{1,3})\.\s*(.*)$")

def complete(cur):
    return cur is None or re.search(r"\(d\)|\(c\)", NL.join(cur["raw"])) is not None

def parse_questions(txt):
    qs, cur, exp = [], None, 1
    for l in lines_of(txt):
        if l.startswith("=== "): continue
        m = NUM.match(l)
        if m:
            try: n = fixnum(m.group(1))
            except ValueError: n = -1
            if (l.startswith("#Q") and exp <= n <= exp + 3) or (n >= 10 and n not in (11, 111) and exp <= n <= exp + 2 and re.match(r"^[0-9IlO]{2,3}\.\s+[A-Z'\"‘“]", l)):
                cur = {"n": n, "raw": [m.group(2)] if m.group(2).strip() else []}; qs.append(cur); exp = n + 1; continue
            if l.startswith("#Q"): l = m.group(1) + ". " + m.group(2)
        if cur is not None: cur["raw"].append(l)
    # split chunks that swallowed the next question (two exam tags): new stem starts at first capitalised line after option (d)
    out = []
    for q in qs:
        raw = q["raw"]
        while len(TAG.findall(NL.join(raw))) > 1:
            di = next((i for i, l in enumerate(raw) if l.lstrip().startswith("(d)")), None)
            if di is None: break
            j = next((k for k in range(di + 1, len(raw)) if re.match(r"^\s*[A-Z\"'‘“]", raw[k]) and not raw[k].lstrip().startswith("(")), None)
            if j is None: break
            out.append({"n": q["n"], "raw": raw[:j]}); q = {"n": q["n"] + 1, "raw": raw[j:], "split": True}; raw = q["raw"]
        out.append(q)
    return out

STARTS = re.compile(r"^(\d{1,2}\.|[A-D]\.|[A-D]\)|\([ivx]+\)|Statement|List|Assertion|Reason|Which|Select|How many|Choose|Code|Codes|Consider|Column|Match|In the light|With reference|What)", re.I)

def tidy(lines):
    out = []
    for l in lines:
        l = l.strip()
        if not l: continue
        if out and not STARTS.match(l) and not out[-1].endswith(":"):
            out[-1] += " " + l
        else:
            out.append(l)
    return "\n".join(out)

def build(q):
    raw = "\n".join(q["raw"])
    tags = list(TAG.finditer(raw))
    tag = tags[0].group(1) if tags else ""
    for t in tags: raw = raw.replace(t.group(0), "\n")
    raw = re.sub(r"\n\s*\n", "\n", raw)
    parts = re.split(r"(?:^|\n|\s)\(([a-d])\)\s*", raw)
    stem, opts = parts[0], {}
    for i in range(1, len(parts) - 1, 2):
        if parts[i] not in opts: opts[parts[i]] = " ".join(parts[i + 1].split())
    flags = []
    if len(tags) != 1: flags.append(f"tags={len(tags)}")
    if sorted(opts) != list("abcd"): flags.append("opts=" + "".join(sorted(opts)))
    if re.search(r"List-?\s*I|Column|pairs|Match", stem, re.I): flags.append("table")
    return {"n": q["n"], "exam": exam_of(tag), "examTag": tag.strip(), "year": year_of(tag),
            "stem": tidy(stem.split("\n")), "options": opts, "flags": flags}

SOL = re.compile(r"^(?:#Q)?([0-9IlO]{1,3})?\.?\s*S[o0]lution\s*[:;]?\s*\(?\s*([a-dA-D])\s*\)?", re.I)

def parse_solutions(txt):
    sols, cur, last = {}, None, 0
    for l in lines_of(txt):
        if l.startswith("=== "): continue
        m = SOL.search(l.strip()[:40])
        if m:
            try: n = fixnum(m.group(1)) if m.group(1) else last + 1
            except ValueError: n = last + 1
            if n in sols: n = last + 1
            last = n
            cur = {"key": m.group(2).lower(), "lines": []}
            if n not in sols: sols[n] = cur
            continue
        if cur is not None: cur["lines"].append(l)
    out = {}
    for n, s in sols.items():
        body = [l for l in s["lines"] if not re.match(r"^\s*Exp\)?\s*Option", l, re.I)]
        out[n] = {"key": s["key"], "explanation": tidy(body)}
    return out

STOPW=set("the of and to in a is for are by as on with that this it be or an at from which has have can not following given above below correct statements statement select answer using code codes india indian constitution only both none all one two three four was were who what under option options matches".split())
def words(s): return {w for w in re.findall(r"[a-z]{4,}", s.lower()) if w not in STOPW}

def align(qs, sols):
    """Monotonic alignment of questions to solutions: score = word overlap + bonus when numbers agree."""
    S = sorted(sols.items())
    qw = [words(q["stem"] + " " + " ".join(q["options"].values())) for q in qs]
    sw = [words(s["explanation"][:700]) for _, s in S]
    nq, ns = len(qs), len(S)
    NEG = -1e9
    dp = [[NEG] * (ns + 1) for _ in range(nq + 1)]; bt = [[None] * (ns + 1) for _ in range(nq + 1)]
    dp[0][0] = 0
    for i in range(nq + 1):
        for j in range(ns + 1):
            v = dp[i][j]
            if v == NEG: continue
            if i < nq and dp[i + 1][j] < v - 0.6: dp[i + 1][j] = v - 0.6; bt[i + 1][j] = (i, j, 0)
            if j < ns and dp[i][j + 1] < v - 0.3: dp[i][j + 1] = v - 0.3; bt[i][j + 1] = (i, j, 0)
            if i < nq and j < ns:
                ov = len(qw[i] & sw[j]) / max(1, min(len(qw[i]), 10))
                sc = v + 3 * ov + (0.5 if qs[i]["n"] == S[j][0] else 0)
                if dp[i + 1][j + 1] < sc: dp[i + 1][j + 1] = sc; bt[i + 1][j + 1] = (i, j, 1)
    i, j, pairs = nq, ns, {}
    while (i, j) != (0, 0):
        pi, pj, m = bt[i][j]
        if m: pairs[pi] = (S[pj][0], S[pj][1], len(qw[pi] & sw[pj]) / max(1, min(len(qw[pi]), 10)))
        i, j = pi, pj
    return pairs

if __name__ == "__main__":
    allq = []
    for u in sorted(UNITS):
        qs = [build(q) for q in parse_questions(open(f"{PFX}{u}q.txt", encoding="utf-8").read())]
        sol = parse_solutions(open(f"{PFX}{u}s.txt", encoding="utf-8").read())
        pairs = align(qs, sol)
        for i, q in enumerate(qs):
            q["unit"] = UNITS[u]; q["u"] = u
            if i in pairs:
                sn, s, ov = pairs[i]; q["answer"] = s["key"]; q["explanation"] = s["explanation"]; q["solN"] = sn; q["ov"] = round(ov, 2)
                if sn != q["n"]: q["flags"].append(f"renum{sn}")
                if ov < 0.15: q["flags"].append("lowmatch")
            else:
                q["answer"] = None; q["explanation"] = ""; q["flags"].append("nokey")
        print(f"U{u}: {len(qs)} qs | sols {len(sol)} | matched {len(pairs)} | lowmatch {sum('lowmatch' in q['flags'] for q in qs)} | nokey {sum('nokey' in q['flags'] for q in qs)} | upsc {sum(q['exam']=='UPSC CSE' for q in qs)}")
        allq += qs
    json.dump(allq, open(f"{SUBJ}_draft.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("total", len(allq), "clean", sum(1 for q in allq if not q["flags"]))
