# Builds public/data/defence.json for the "Defence" tab. Run: python -X utf8 tools/defence/build.py
import json,os,sys
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here); root=os.path.join(here,"..","..")
import policy as P, systems
def table(f,keys,lists=()):
    out=[];g=""
    for n,l in enumerate(open(os.path.join(here,f),encoding="utf-8"),1):
        l=l.rstrip("\n")
        if l.startswith("## "): g=l[3:]; continue
        if not l.strip() or l.startswith("#"): continue
        c=[x.strip() for x in l.split("|")]
        assert len(c)==len(keys),(f,n,len(c),c[0])
        r=dict(zip(keys,c)); r["g"]=g
        for k in lists: r[k]=[x.strip() for x in r[k].split(";") if x.strip()]
        out.append(r)
    return out
W=table("weapons.txt","n svc type d mk loc o st f trap src".split(),["loc"])
O=table("org.txt","n head hq d trap src".split())
M=table("makers.txt","n hq st loc d note src".split(),["loc"])
assert all(w["o"] in("IN","CO","LI","IM") for w in W)
# approximate latitude / longitude of manufacturing places
LL={"Bengaluru":(13,77.6),"Nashik":(20,73.8),"Koraput":(18.8,82.7),"Hyderabad":(17.4,78.5),"Puttaparthi":(14.2,77.8),"Vadodara":(22.3,73.2),"Kanpur":(26.5,80.3),"Tumakuru":(13.3,77.1),"Vemagal (Kolar)":(13.2,78.0),"Nagpur":(21.1,79.1),"Pune":(18.5,73.9),"Navi Mumbai":(19.0,73.1),"Mumbai":(18.95,72.8),"Avadi (Chennai)":(13.1,80.1),"Chennai":(13.0,80.3),"Jabalpur":(23.2,79.9),"Hazira (Surat)":(21.1,72.6),"Medak":(17.8,78.1),"Ahilyanagar":(19.1,74.7),"Thiruvananthapuram":(8.5,76.9),"Lucknow":(26.8,80.9),"Bhanur":(17.5,78.1),"Korwa (Amethi)":(26.3,81.8),"Ishapore":(22.8,88.4),"Gwalior":(26.2,78.2),"Rohtak":(28.9,76.6),"Kochi":(10,76.3),"Visakhapatnam":(17.7,83.2),"Kolkata":(22.5,88.3),"Goa":(15.4,73.8),"Kattupalli (Chennai)":(13.3,80.3),"Ghaziabad":(28.7,77.4),"Panchkula":(30.7,76.9),"Kotdwar":(29.7,78.5),"Machilipatnam":(16.2,81.1),"Kolar":(13.1,78.1),"Mysuru":(12.3,76.6),"Palakkad":(10.8,76.7),"Chandrapur":(19.95,79.3),"Bolangir":(20.7,83.5),"Tiruchirappalli":(10.8,78.7),"Shahjahanpur":(27.9,79.9),"Dehradun":(30.3,78.0),"Chandigarh":(30.7,76.8),"Coimbatore":(11,77),"Faridabad":(28.4,77.3)}
miss={c for r in W+M for c in r["loc"]}-set(LL); assert not miss,miss
bank={}
def walk(o):
    if isinstance(o,dict):
        if o.get("qid"): bank[o["qid"]]=o
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
for f in("papers","scitech","polity"): walk(json.load(open(os.path.join(root,"data","prelims",f+".json"),encoding="utf-8")))
PRE=[]
for q in P.PRE:
    b=bank[q]; PRE.append(dict(id=q,y=b["year"],q=b["stem"],o=b["options"],a=b["answer"],e=b["explanation"].split("\n\nAnswer key")[0][:900],un="Answer key: worked out" in b["explanation"]))
MAINS=[]
for p,y,t in P.MAINS:
    L=[x for x in json.load(open(os.path.join(root,"data",p.lower()+".json"),encoding="utf-8")) if x["year"]==y and x["text"].replace("“",'"').startswith(t)]
    assert len(L)==1,(p,y,t,len(L)); MAINS.append(dict(p=p,y=y,m=L[0]["marks"],q=L[0]["text"]))
for name,rows in P.PIL and [(x[0],x) for x in P.PIL]:
    assert sum(int(r[2].replace(",","")) for r in rows[1])==int(rows[2].replace(",","")),name
pol={k.lower():getattr(P,k) for k in "STATS PROD EXP BUDGET TARGETS TIME SCHEMES EXPORTS IMPACT DAPCMP STEPS MAKE PIL FDI LAWS OFFSET REGIMES COMMS LABS TRAPS FRAMES LINKS".split()}
for s in systems.S: s["pyq"]=[x for x in s["pyq"]]
out=dict(built="2027-01-01",w=W,org=O,mk=M,sys=systems.S,ll=LL,pre=PRE,mains=MAINS,**pol)
json.dump(out,open(os.path.join(root,"public","data","defence.json"),"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
from collections import Counter
print(len(W),"weapons",Counter(w["o"] for w in W),"|",len(O),"org |",len(M),"makers |",len(systems.S),"systems |",len(PRE),"prelims",len(MAINS),"mains | sourced weapons",sum(bool(w["src"]) for w in W))
