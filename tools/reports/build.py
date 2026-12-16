# Builds public/data/reports.json for the "Reports" tab. Run: python -X utf8 tools/reports/build.py
import json,sys,os,collections,importlib
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
from common import SUBJ,PAPERS,SYL
L=[]
for m in ["src_intl1","src_intl2","src_intl3","src_nat1","src_nat2"]:
    L+=importlib.import_module(m).LIST
for r in L: r["v"]=any("verify" in x.lower() for x in r["data"])
ids=[r["id"] for r in L]; d=[k for k,c in collections.Counter(ids).items() if c>1]
assert not d,("duplicate ids",d)
out={"built":"2026-12-16","subjects":SUBJ,"papers":PAPERS,"syl":{k:{"p":v[0],"l":v[1]} for k,v in SYL.items()},"items":L}
dst=os.path.join(here,"..","..","public","data","reports.json")
json.dump(out,open(dst,"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
print(len(L),"reports; national",sum(r["sc"]=="N" for r in L),"international",sum(r["sc"]=="I" for r in L),"; with PYQ",sum(bool(r["pyq"]) for r in L),"; flagged verify",sum(r["v"] for r in L))
for p,_ in PAPERS: print(p,sum(p in r["pap"] for r in L),end=" | ")
print()
for s in SUBJ: print(s,sum(r["subj"]==s for r in L))
used={x for r in L for x in r["syl"]}; print("unused syl codes:",[k for k in SYL if k not in used])
