# Builds public/data/mkb.json for the "Mann Ki Baat" tab. Run: python -X utf8 tools/mkb/build.py
# Content: c05_08.py, c09_12.py (hand-written). text/<ep>.txt = official English text from pmindia.gov.in, used to check every number.
import json,os,re,sys
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.join(here,"..",".."); sys.path.insert(0,here); sys.dont_write_bytecode=True
import common,c05_08,c09_12
QS=[]
for p in ["gs1","gs2","gs3","gs4","essay"]: QS+=json.load(open(os.path.join(root,"data",p+".json"),encoding="utf8"))
UN={(("ESS" if q["paper"]=="ESSAY" else q["paper"]),q["topic"]) for q in QS}
def pick(k):
    h,s=k.split("|",1); p,y=h.split(); m=[q for q in QS if q["paper"]==p and q["year"]==int(y) and q["text"].startswith(s)]
    assert len(m)==1,(k,len(m)); q=m[0]; return dict(p=p,y=q["year"],t=re.sub(r"\s+"," ",q["text"]))
num=lambda s:set(re.findall(r"\d+(?:\.\d+)?",s.replace(",","")))
n=bad=0
for m in common.M:
    src=num(open(os.path.join(here,"text",m["slug"]+".txt"),encoding="utf8").read())
    def chk(where,L):
        global n,bad
        for f in L:
            for x in num(f):
                n+=1
                if x not in src: bad+=1; print("CHECK",m["month"],where,x,"|",f[:120])
    for p in m["pre"]: chk(p["t"],p["f"])
    ids=[x["id"] for x in m["mains"]]; assert len(ids)==len(set(ids))
    for x in m["mains"]:
        chk(x["id"],x["pts"]+[x["gist"],x["use"]])
        u=[a.strip().split(" ",1) for a in x.pop("units").split(";")]
        for a in u: assert tuple(a) in UN,a
        x["units"]=u; x["pyq"]=[pick(k) for k in x["pyq"]]
    chk("also",m["also"])
    for q in m["mcq"]: assert len(q["o"])==4 and 0<=q["a"]<4,q["q"]
    m["url"]="https://www.pmindia.gov.in/en/news_updates/pms-address-in-the-%s-episode-of-mann-ki-baat/"%m["slug"]
    print(m["month"],len(m["pre"]),"prelims;",len(m["mains"]),"mains;",len(m["mcq"]),"MCQs")
print("numbers checked",n,"not found as digits",bad)
json.dump(dict(months=common.M),open(os.path.join(root,"public","data","mkb.json"),"w",encoding="utf8"),ensure_ascii=False,separators=(",",":"))
