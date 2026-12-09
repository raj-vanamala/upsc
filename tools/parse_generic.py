import re
HDR=re.compile(r'^(\d{4})\s+GS-(?:I{1,3}|IV)\s+([\d.]+)M\s*·\s*(\d+)W$')
def parse(path, paper):
    entries=[];cur=None;section=None;order=[]
    for raw in open(path,encoding='utf-8').read().splitlines():
        l=raw.strip()
        if not l or l.startswith('UnlockIAS |') or l.startswith('UPSC Mains GS-') or 'Verbatim from official' in l or l.startswith('UnlockIAS —'): continue
        if raw[:1] not in (' ','\t') and not HDR.match(l) and not re.match(r'^Q\d+\.',l):
            section=l; order.append(l); continue
        m=HDR.match(l)
        if m:
            cur={'paper':paper,'year':int(m[1]),'marks':float(m[2]),'words':int(m[3]),'section':section,'raw':[]}; entries.append(cur); continue
        if cur is not None: cur['raw'].append(l)
    out=[]
    for e in entries:
        t=' '.join(e['raw']); m=re.match(r'Q(\d+)\.\s*(.*)',t,re.S)
        txt=re.sub(r'\s+',' ',m[2]).strip()
        txt=re.sub(r'\s*\(Answer in \d+ words\)\s*\d*\s*$','',txt); txt=re.sub(r'\s*\(\d+(\.\d+)? ?M\)\)?\s*$','',txt)
        e['qno']=int(m[1]); e['text']=txt; del e['raw']; out.append(e)
    return out, order
