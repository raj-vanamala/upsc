"""Print question N's text from given page(s): python qtext.py bundle.pdf page:N [page:N ...]"""
import pymupdf as f, re, sys
d = f.open(sys.argv[1])
def pagetext(i):
    p = d[i]; W = p.rect.width
    bl = [b for b in p.get_text("blocks") if b[6] == 0]
    cols = [sorted([b for b in bl if b[0] < W * .45], key=lambda b: b[1]), sorted([b for b in bl if b[0] >= W * .45], key=lambda b: b[1])]
    return re.sub(r"[ \t]*\n[ \t]*", " ", "\n".join(b[4] for c in cols for b in c))
for arg in sys.argv[2:]:
    pg, n = arg.split(":"); n = int(n)
    t = pagetext(int(pg)) + " " + (pagetext(int(pg) + 1) if int(pg) + 1 < d.page_count else "")
    m = re.search(rf"(?<!\d){n}\s*[\.,]\s+(?=[A-Z‘'\"“])", t)
    if not m: print(f"## {arg}: not found"); continue
    rest = t[m.end():]
    e = re.search(rf"(?<!\d){n+1}\s*[\.,]\s+(?=[A-Z‘'\"“])", rest)
    print(f"## {arg}: " + rest[: e.start() if e else 900][:900] + "\n")
