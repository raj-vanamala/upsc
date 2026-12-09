"""Rebuild reading-order text from per-column OCR line files (y, x, text). Question numbers sit in a left gutter."""
import os, re, sys
D = sys.argv[1]
NUMTOK = re.compile(r"^\s*([0-9IlO]{1,3})[.,]?\s*$")

def col(idx, side):
    fn = os.path.join(D, f"{idx:03d}{side}.txt")
    rows = []
    for ln in open(fn, encoding="utf-8-sig"):
        p = ln.rstrip("\n").split("\t", 2)
        if len(p) == 3: rows.append([int(p[0]), int(p[1]), p[2]])
    if not rows: return ""
    opt_x = [x for y, x, t in rows if re.match(r"^\(?[a-d]\)", t)]
    body_x = min(opt_x) if opt_x else min(x for _, x, _ in rows)
    gutter = body_x - 35
    nums = [r for r in rows if NUMTOK.match(r[2]) and r[1] < gutter]
    body = [r for r in rows if r not in nums]
    # group body fragments into visual rows (table cells, split lines)
    body.sort(key=lambda r: (r[0], r[1]))
    lines = []
    for y, x, t in body:
        if lines and abs(lines[-1][0] - y) <= 9 and x > lines[-1][2]:
            lines[-1][3] += "  " + t; lines[-1][2] = x
        else:
            lines.append([y, x, x, t])
    for y, x, t in nums:
        cand = [l for l in lines if abs(l[0] - y) < 22 and l[1] > x]
        tok = NUMTOK.match(t).group(1)
        if cand:
            c = min(cand, key=lambda l: abs(l[0] - y)); c[3] = "#Q" + tok + ". " + c[3]
        else:
            lines.append([y, x, x, "#Q" + tok + "."])
    lines.sort(key=lambda l: l[0])
    return "\n".join(l[3] for l in lines)

OFF = int(sys.argv[4]) if len(sys.argv) > 4 else 5
def page(printed):
    i = printed + OFF
    return f"\n=== p{printed}L\n" + col(i, "L") + f"\n=== p{printed}R\n" + col(i, "R")

a, b = int(sys.argv[2]), int(sys.argv[3])
print("".join(page(p) for p in range(a, b + 1)))
