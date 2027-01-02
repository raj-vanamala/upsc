# Builds public/data/dte.json for the "Down To Earth" tab. Run: python -X utf8 tools/dte/build.py [folder holding arts.json, to check numbers]
# One folder per month (tools/dte/YYYY-MM) with articles.json (all articles: title, date, link) and topics.py (hand-written notes).
import json,os,re,sys,glob,importlib.util,urllib.parse
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.join(here,"..","..")
Q=[]
for p in ["gs1","gs2","gs3","gs4","essay","psir1","psir2"]:
    Q+=json.load(open(os.path.join(root,"data",p+".json"),encoding="utf8"))
def pick(k):
    head,start=k.split("|",1); p,y=head.split(); m=[q for q in Q if q["paper"]==p and q["year"]==int(y) and q["text"].startswith(start)]
    assert len(m)==1,(k,len(m)); q=m[0]
    return dict(p=p,y=q["year"],m=q.get("marks"),t=q["text"][:420]+("…" if len(q["text"])>420 else ""))
UN={}
for q in Q: UN.setdefault((q["paper"],q["topic"]),q["block"])
COD={"ESS":"ESSAY","P1":"PSIR1","P2":"PSIR2"}
PRE=["Polity","Economy","Geography","Environment","Science & Tech","History & Culture"]
def place(v):
    a,_,pre=v.partition("|"); pre=pre.strip(); assert not pre or pre in PRE,pre; u={}
    for x in a.split(";"):
        p,n=x.strip().split(" ",1); k=(COD.get(p,p),n); assert k in UN,k; u[p]=[UN[k],n]
    return u,pre
sec=lambda u:urllib.parse.unquote(u.split("/")[3]).replace("-"," ") if "downtoearth.org.in" in u else "other sites"
months=[]
for d in sorted(glob.glob(os.path.join(here,"20??-??"))):
    m=os.path.basename(d); arts=json.load(open(os.path.join(d,"articles.json"),encoding="utf8")); by={a["n"]:a for a in arts}
    sp=importlib.util.spec_from_file_location("t"+m.replace("-",""),os.path.join(d,"topics.py")); mod=importlib.util.module_from_spec(sp); sp.loader.exec_module(mod)
    ids=[t["id"] for t in mod.L]; assert len(ids)==len(set(ids)),"duplicate topic id"; assert set(mod.U)==set(ids),set(mod.U)^set(ids); assert set(mod.PY)<=set(ids),set(mod.PY)-set(ids)
    bodies={}
    if len(sys.argv)>1 and m==sys.argv[1]: bodies={x["n"]:x["t"]+" "+x["desc"]+" "+x["body"] for x in json.load(open(os.path.join(sys.argv[2],"arts.json"),encoding="utf8"))}
    used={}; bad=0; n=0; T=[]
    for t in mod.L:
        for a in t["a"]: used[a]=t["id"]
        if bodies:
            src=" ".join(bodies[a] for a in t["a"]).replace(",",""); nums=set(re.findall(r"\d+(?:\.\d+)?",src))
            for f in t["facts"]+[t["gist"]]+t["mains"]:
                for x in re.findall(r"\d+(?:\.\d+)?",f.replace(",","")):
                    n+=1
                    if x not in nums: bad+=1; print("CHECK",t["id"],x,"|",f[:110])
        o={k:v for k,v in t.items() if k not in("kw","a","pap","subj")}; u,pre=place(mod.U[t["id"]]); o["unit"]=u; o["pre"]=pre; o["pap"]=list(u)+(["PRE"] if pre else []); o["qp"]=mod.QP.get(t["id"],next(iter(u))); o["src"]=[dict(t=by[a]["t"],u=by[a]["u"],d=by[a]["d"]) for a in t["a"]]; o["pyq"]=[pick(k) for k in mod.PY.get(t["id"],[])]; T.append(o)
    if bodies: print(m,"numbers checked",n,"not found",bad)
    SP=[]; sf=os.path.join(d,"species.py")
    if os.path.exists(sf):
        ns={}; exec(compile(open(sf,encoding="utf8").read(),sf,"exec"),ns)
        for x in ns["X"]:
            assert not x["k"] or x["k"] in ids,x["k"]
            if bodies:
                src=" ".join(bodies[a] for a in x["a"]); low=src.lower().replace(",",""); nums=set(re.findall(r"\d+(?:\.\d+)?",low))
                for f in x["f"]:
                    for v in re.findall(r"\d+(?:\.\d+)?",f.replace(",","")):
                        if v not in nums: print("CHECK species",x["n"],v)
                if not x["own"]:
                    for z in re.split("; ",re.sub(r" \(.*?\)| spp\.","",x["sci"])):
                        if z and z.lower() not in low: print("CHECK name",x["n"],z)
            SP.append({**{k:v for k,v in x.items() if k!="a"},"src":[dict(t=by[a]["t"],u=by[a]["u"],d=by[a]["d"]) for a in x["a"]]})
        print(m,len(SP),"species entries;",sum(x["ind"] for x in SP),"India;",sum(x["star"] for x in SP),"starred")
    months.append(dict(month=m,part=getattr(mod,"PART",""),topics=T,articles=[dict(t=a["t"],d=a["d"],u=a["u"],s=sec(a["u"]),w=a["w"],k=used.get(a["n"],"")) for a in sorted(arts,key=lambda a:a["d"])]))
    print(m,len(T),"topics;",len(arts),"articles;",len(used),"used; without PYQ:",[t["id"] for t in T if not t["pyq"]])
order={}
for q in Q: order.setdefault(q["paper"],[]); (q["topic"] in order[q["paper"]]) or order[q["paper"]].append(q["topic"])
order={{v:k for k,v in COD.items()}.get(p,p):x for p,x in order.items()}; order["PRE"]=PRE
json.dump({"order":order,"months":months},open(os.path.join(root,"public","data","dte.json"),"w",encoding="utf8"),ensure_ascii=False,separators=(",",":"))
