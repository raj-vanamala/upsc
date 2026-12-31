import os
import re,sys,json,fitz
from rapidfuzz import fuzz
from PIL import Image
from align import load,norm
ROOT='C:/Users/nagar/OneDrive/Desktop/upsc-mains-prep/upsc-mains-prep/public/papers/PRE_GS/'
def engpages(y):
    t=open(f'{os.environ.get("TXT","txt2")}/PRE_GS_{y}.txt',encoding='utf-8').read()
    parts=re.split(r'(?m)^=====PAGE .*?c_\d+_(\d+)_(\d)\.png\s*$',t)
    pg={}
    for i in range(1,len(parts),3):
        p=int(parts[i]);pg.setdefault(p,'');pg[p]+='\n'+parts[i+2]
    eng={p:s for p,s in pg.items() if len(re.findall(r'\b(the|of|and|following)\b',s.lower()))>15}
    return eng
def place(y):
    qs=load(y);eng=engpages(y);N={p:norm(s) for p,s in eng.items()}
    out={p:[] for p in eng};un=[]
    for q in qs:
        k=norm(q['stem']+' '+' '.join(k+' '+str(v) for k,v in (q.get('options') or {}).items()))[:420];best=None
        for p,T in N.items():
            a=fuzz.partial_ratio_alignment(k,T)
            if a.score>=72 and (best is None or a.score>best[0]): best=(a.score,p,a.dest_start)
        if not best:
            k2=norm(q['stem'])[:70]
            for p,T in N.items():
                a=fuzz.partial_ratio_alignment(k2,T)
                if a.score>=90 and len(k2)>=45 and (best is None or a.score>best[0]): best=(a.score,p,a.dest_start)
        if best: out[best[1]].append((best[2],q))
        else: un.append(q)
    GEN=re.compile(r'^(consider the following (statements|pairs|information|states|countries)?\s*(about|in respect of)?\s*)+')
    for p in out:
        L=[]
        for pos,q in out[p]:
            k=GEN.sub('',norm(q['stem'])).strip()[:80]
            if len(k)>=25:
                a=fuzz.partial_ratio_alignment(k,N[p])
                if a.score>=85: pos=a.dest_start
            L.append((pos,q))
        out[p]=sorted(L,key=lambda x:x[0])
    return eng,out,un
def sheets(y,per=4,dpi=80):
    eng=engpages(y);ps=sorted(eng);d=fitz.open(ROOT+f'{y}.pdf');files=[]
    for s in range(0,len(ps),per):
        ims=[]
        for p in ps[s:s+per]:
            pm=d[p].get_pixmap(dpi=dpi);pm.save('img/v.png');ims.append(Image.open('img/v.png').copy())
        w,h=ims[0].size;c=Image.new('RGB',(w*len(ims),h),'white')
        for k,im in enumerate(ims):c.paste(im,(k*w,0))
        fn=f'view/{y}_{s//per}.png';c.save(fn);files.append((fn,ps[s:s+per]))
    return files
if __name__=='__main__':
    y=int(sys.argv[1]);eng,out,un=place(y)
    print('pages',sorted(eng));print('count',sum(len(v) for v in out.values()),'unplaced',[(q['qid'],q['stem'][:50]) for q in un])
    for fn,ps in sheets(y): print(fn,ps)
    for p in sorted(out): print(p,[(q['qid'],' '.join(q['stem'].split()[:4])) for _,q in out[p]])
