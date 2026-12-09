"""Dump UPSC 2011-2026 questions of one subject compactly for hand tagging.
usage: python tools/prelims/traps/dump.py "Polity" [start] [count]"""
import json, glob, os, sys, re
subj = sys.argv[1]; a = int(sys.argv[2]) if len(sys.argv) > 2 else 0; n = int(sys.argv[3]) if len(sys.argv) > 3 else 9999
rows = [q for f in glob.glob("data/prelims/*.json") for q in json.load(open(f, encoding="utf-8"))
        if q["exam"] == "UPSC CSE" and q.get("answer") in ("a", "b", "c", "d") and q["year"] and q["year"] >= 2011 and q["subject"] == subj]
rows.sort(key=lambda q: (-q["year"], q["qid"]))
print(f"# {subj}: {len(rows)} questions; showing {a}..{min(len(rows), a+n)-1}")
for q in rows[a:a+n]:
    st = " / ".join(l.strip() for l in q["stem"].split("\n"))
    op = " | ".join(f"{k}) {v}" for k, v in q["options"].items())
    tr = (q.get("analysis") or {}).get("trap", "")
    print(f"\n{q['qid']} [{q['year']}] ans={q['answer']} {q['pattern']['qtype']} | {q['theme']}\nQ: {st}\nO: {op}\nT: {tr[:150]}")
