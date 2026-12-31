import json,re,sys
sys.argv=['x']
from val import assign
from align import load
R='C:/Users/nagar/OneDrive/Desktop/upsc-mains-prep/upsc-mains-prep'
MISSING={int(k):[(a,b) for a,b in v] for k,v in json.load(open('missing.json',encoding='utf-8')).items()}
FORCE={int(k):v for k,v in json.load(open('force.json')).items()}
YEARS=[int(k) for k in json.load(open('years.json'))]
out={}
for y in YEARS:
    seq,un=assign(y); items=[{'n':n,'qid':q['qid']} for n,p,q in seq]
    for pos,qid in FORCE.get(y,[]):
        for it in items:
            if it['n']>=pos: it['n']+=1
        qq=next((q for q in load(y) if q['qid']==qid),None)
        if qq is None:
            for yy in range(2011,2027):
                qq=next((q for q in load(yy) if q['qid']==qid),None)
                if qq: break
        items.append({'n':pos,'qid':qid,'data':{k:qq.get(k) for k in ('qid','stem','options','answer','explanation','subject','theme','year')},'from_year':qq.get('year')})
    for pos,m in MISSING.get(y,[]):
        for it in items:
            if it['n']>=pos: it['n']+=1
        items.append({'n':pos,'missing':True,**m})
    items.sort(key=lambda i:i['n'])
    assert [i['n'] for i in items]==list(range(1,101)),(y,len(items))
    placed={i['qid'] for i in items if 'qid' in i}
    extra=[q['qid'] for q in load(y) if q['qid'] not in placed]
    out[str(y)]={'items':items,'extra':extra}; print(y,len(items),'extra',extra)
json.dump(out,open(R+'/public/data/prelims_order.json','w',encoding='utf-8'),ensure_ascii=False)
