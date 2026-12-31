import re,json,urllib.request,difflib,sys
def norm(s): return re.sub(r'[^a-z0-9 ]','',re.sub(r'\s+',' ',s.lower()))
def load(y):
    return json.load(urllib.request.urlopen(f'http://localhost:3000/api/prelims/questions?exam=UPSC%20CSE&year={y}&limit=500'))['questions']
def place(y):
    qs=load(y); t=open(f'txt2/PRE_GS_{y}.txt',encoding='utf-8').read()
    T=norm(t); out=[]
    for q in qs:
        k=norm(q['stem'])[:60]
        m=difflib.SequenceMatcher(None,T,k,autojunk=False).find_longest_match(0,len(T),0,len(k))
        out.append((m.a if m.size>=28 else None,q))
    return qs,T,out
if __name__=='__main__':
    for y in [2016,2018,2019,2020,2021,2022,2023,2024,2025,2026]:
        qs,T,o=place(y); pos=[p for p,_ in o if p is not None]
        print(y,len(qs),'placed',len(pos),'distinct',len(set(pos)))
