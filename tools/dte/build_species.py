# Builds public/data/species.json (Species Atlas in the Down To Earth tab). Run: python -X utf8 tools/dte/build_species.py
# Sources: tools/dte/YYYY-MM/species.py (read in full), species_later.py (search summaries), species_profile.py (exam points), data/prelims (PYQs)
import json,os,re,sys,glob
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.join(here,"..",".."); sys.path.insert(0,here)
import species_profile as P, species_later as L
Q={}
for f in ["scitech","geography","economy","papers","ancient","modern","polity"]:
    for q in json.load(open(os.path.join(root,"data","prelims",f+".json"),encoding="utf8")): Q[q["qid"]]=q
# scanning noise in the question bank, cleaned here only (the bank itself is not changed)
NOISE=[(r" ?n Fort IMENT.*",""),(r"Statement-11","Statement-II"),(r" ?ENVIRO\b",""),(r" 428\.",""),(r"ofwhich","of which"),(r"following 2 organisms","following organisms"),(r" 430\. t0NM",""),(r"whlch","which"),(r" n Fortu.*",""),(r" 434\. Forun•",""),(r" 11\.$","")]
def cl(s):
    s=str(s)
    for a,b in NOISE: s=re.sub(a,b,s,flags=re.S)
    return s.strip()
S={}
def base(n):
    p=P.P_[n]; return {**p,"n":n,"news":[]}
for d in sorted(glob.glob(os.path.join(here,"20??-??"))):
    m=os.path.basename(d); sf=os.path.join(d,"species.py")
    if not os.path.exists(sf): continue
    by={a["n"]:a for a in json.load(open(os.path.join(d,"articles.json"),encoding="utf8"))}; ns={}; exec(compile(open(sf,encoding="utf8").read(),sf,"exec"),ns)
    for x in ns["X"]:
        o=S.setdefault(x["n"],base(x["n"])); o.update(g=x["g"],ind=x["ind"],star=x["star"],sci=x["sci"],topic=[m,x["k"]] if x["k"] else None)
        o["news"].append(dict(m=m,lab="May" if m.endswith("05") else m,f=x["f"],full=1,s="Down To Earth",src=[[by[a]["t"],by[a]["u"]] for a in x["a"]]))
for n,x in L.NEW.items(): S.setdefault(n,base(n)).update(**x,topic=None)
for w in L.NEWS: S[w["n"]]["news"].append(dict(m=w["m"],lab=w["lab"],f=[w["f"]],full=0,s=w["s"],src=[[w["t"],w["u"]]]))
types=[dict(t=t,w=w,how=h,q=i.split()) for t,w,h,i in L.TYPES]; ids=[i for t in types for i in t["q"]]; assert len(ids)==len(set(ids))
need=set(ids)|{i for v in P.P_.values() for i in v["d"]+v["g"]}
qs={i:dict(y=Q[i]["year"],s=cl(Q[i]["stem"]),o={k:cl(v) for k,v in Q[i]["options"].items()},a=Q[i]["answer"]) for i in need}
assert all(q["a"] in q["o"] for q in qs.values())
G=["Mammals","Birds","Reptiles","Amphibians","Fish","Insects","Other invertebrates","Corals and other marine life","Plants","Microbes and parasites"]
out=[]
for n,s in S.items():
    p=P.P_[n]; s["near"]=p["g"]; s["i"]=len(out); assert s["g"] in G,(n,s["g"]); s["news"].sort(key=lambda x:x["m"],reverse=True); out.append(s)
json.dump(dict(species=out,q=qs,types=types,groups=G,asof="27 December 2026"),open(os.path.join(root,"public","data","species.json"),"w",encoding="utf8"),ensure_ascii=False,separators=(",",":"))
import collections
print(len(out),"species entries;",sum(s["ind"] for s in out),"India;",len(qs),"PYQs;",len(ids),"classified; direct",sum(bool(s["d"]) for s in out),"; months",collections.Counter(x["m"] for s in out for x in s["news"]))
for t in types: print(len(t["q"]),t["t"],"| since 2020:",sum(qs[i]["y"]>=2020 for i in t["q"]),"| 2011-19:",sum(2011<=qs[i]["y"]<2020 for i in t["q"]))
