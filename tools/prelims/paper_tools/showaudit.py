"""Show gap / notfound / non-UPSC 'other' rows of one audited year.
usage: python showaudit.py audit.json YEAR [maxchars]"""
import json, sys, re
A = json.load(open(sys.argv[1], encoding="utf-8"))[sys.argv[2]]; mx = int(sys.argv[3]) if len(sys.argv) > 3 else 700
for n, r in sorted(A.items(), key=lambda kv: int(kv[0])):
    st = r["status"]
    if st == "present" or (st == "other" and r.get("exam") == "UPSC CSE"): continue
    if st == "notfound": print(f"Q{n}: NOTFOUND"); continue
    t = re.sub(r"\s+", " ", r["text"]).strip()
    t = re.sub(r"[A-Z]{2,5}-[A-Z]-[A-Z]{2,5}/\d+A?\s*\d*\s*(\[ ?P\.T\.O\. ?\])?", "", t)
    tag = f"{st} {r.get('qid','')} {r.get('exam','')} {r.get('year','')}".strip()
    print(f"Q{n} [{tag}] p{r['page']}" + (f"\n   NEAR {r['near'][:150]}" if r.get("near") else "") + f"\n   {t[:mx]}")
