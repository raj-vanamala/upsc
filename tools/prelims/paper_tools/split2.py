"""Two independent parses of each year's paper (fixed page ranges), merged per question number.
usage: python split2.py bundle.pdf out.json"""
import pymupdf as f, re, sys, json

d = f.open(sys.argv[1])
RANGES = [(2025,0,22),(2024,22,45),(2023,45,71),(2022,71,96),(2021,96,121),(2020,121,146),(2019,146,171),(2018,171,196),
          (2017,196,217),(2016,217,237),(2015,237,258),(2014,258,283),(2013,283,308),(2012,308,337),(2011,337,362)]

def english(t):
    return len(re.findall(r"[A-Za-z]", t)) > 300 and len(re.findall(r"\b(?:the|of|and|which|following|consider|correct|India|is|are)\b", t)) >= 8

def num(s):
    try: return int(s.translate(str.maketrans("OIlSs", "01155")))
    except ValueError: return None

def columns(p):
    W = p.rect.width
    bl = [b for b in p.get_text("blocks") if b[6] == 0 and b[4].strip()]
    return [sorted([b for b in bl if b[0] < W * 0.45], key=lambda b: b[1]), sorted([b for b in bl if b[0] >= W * 0.45], key=lambda b: b[1])]

QRE = re.compile(r"(?m)^[\s■!'ti]{0,4}(\d{1,3})\s*[\.,]\s+(?=\S)")
def parse_regex(a, b):
    qs, expect, started = {}, 1, False
    for i in range(a, b):
        p = d[i]
        if not english(p.get_text()): continue
        t = "\n".join(x[4] for col in columns(p) for x in col)
        pos = [m for m in QRE.finditer(t)]
        cuts = [0] + [m.start() for m in pos] + [len(t)]
        for s, e in zip(cuts, cuts[1:]):
            seg = t[s:e]; m = QRE.match(seg)
            if m:
                n = int(m.group(1))
                if not started and n == 1: started = True
                ok = expect <= n <= expect + 3 or (expect + 3 < n <= expect + 12 and re.search(r"\(\s*a\s*\)", seg) and re.search(r"\(\s*d\s*\)", seg))
                if started and ok and n not in qs:
                    qs[n] = {"page": i, "text": seg[m.end():]}; expect = n + 1; continue
            if qs: qs[max(qs)]["text"] += "\n" + seg
    return qs

NUM = re.compile(r"^\s*([0-9OIlSs]{1,3})\s*[\.,:]\s*")
def parse_gutter(a, b):
    qs, expect, started = {}, 1, False
    for i in range(a, b):
        p = d[i]
        if not english(p.get_text()): continue
        for col in columns(p):
            if not col: continue
            gx = min(x[0] for x in col)
            for x in col:
                txt = x[4]; m = NUM.match(txt)
                if m and x[0] <= gx + 10 and num(m.group(1)) is not None:
                    n = num(m.group(1))
                    if not started and n == 1: started = True
                    if started and expect <= n <= expect + 3 and n not in qs:
                        qs[n] = {"page": i, "text": txt[m.end():]}; expect = n + 1; continue
                if qs: qs[max(qs)]["text"] += "\n" + txt
    return qs

out = []
for y, a, b in RANGES:
    A, B = parse_regex(a, b), parse_gutter(a, b)
    merged = {}
    for n in range(1, 101):
        c = [q for q in (A.get(n), B.get(n)) if q]
        if c:
            # prefer the candidate that contains four options and is not absurdly long
            def score(q): t = q["text"]; return (sum(f"({k})" in t for k in "abcd"), -abs(len(t) - 600))
            merged[n] = max(c, key=score)
    miss = [n for n in range(1, 101) if n not in merged]
    print(y, "regex", len(A), "gutter", len(B), "merged", len(merged), "missing", miss)
    out.append({"year": y, "startPage": a, "qs": {str(k): v for k, v in merged.items()}})
json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=0)

# ---- structural parse: a question runs until its "(d)" option; numbering is sequential ----
DOPT = re.compile(r"^\s*\(?\s*d\s*\)")
def parse_struct(a, b):
    qs, cur, after_d = [], None, False
    for i in range(a, b):
        p = d[i]
        if not english(p.get_text()): continue
        for col in columns(p):
            for x in col:
                txt = x[4]
                if re.search(r"TEST BOOKLET|SPACE FOR ROUGH|^\s*[A-Z]{3,5}-[A-Z]-[A-Z]{2,5}", txt) or len(txt.strip()) < 3: continue
                if cur is None or after_d:
                    cur = {"page": i, "text": NUM.sub("", txt, count=1)}; qs.append(cur); after_d = False
                else:
                    cur["text"] += "\n" + txt
                if DOPT.match(txt): after_d = True
    return {k + 1: v for k, v in enumerate(qs)}

if len(sys.argv) > 3:
    out2 = []
    for y, a, b in RANGES:
        if str(y) not in sys.argv[3].split(","): continue
        S = parse_struct(a, b)
        print(y, "struct", len(S))
        out2.append({"year": y, "startPage": a, "qs": {str(k): v for k, v in S.items()}})
    json.dump(out2, open(sys.argv[2].replace(".json", "_struct.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
