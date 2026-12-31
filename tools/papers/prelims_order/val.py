import re,sys,json,os
ORD=json.load(open('order.json')) if os.path.exists('order.json') else {}
from pages import *
def assign(y):
    eng,out,un=place(y);ps=sorted(eng);n=1;seq=[]
    for p in ps:
        L=[q for _,q in out[p]]
        o=ORD.get(str(y),{}).get(str(p))
        if o: L=sorted(L,key=lambda q:o.index(q['qid']))
        for q in L: seq.append((n,p,q));n+=1
    return seq,un
if __name__=='__main__':
    for y in map(int,sys.argv[1:]):
        seq,un=assign(y);bad=[];ok=0
        for n,p,q in seq:
            m=re.match(r'PYQ-\d+-Q(\d+)$',q['qid'])
            if m:
                if int(m.group(1))==n: ok+=1
                else: bad.append((q['qid'],n,p))
        print(y,'total',len(seq),'pyq ok',ok,'bad',bad[:12])
