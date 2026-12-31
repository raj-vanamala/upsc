# Helpers shared by the content files. See build.py.
H,G,E,S,EC,PO="History & Culture","Geography","Environment","Science & Tech","Economy","Polity"
O2=["1 only","2 only","Both 1 and 2","Neither 1 nor 2"]
OP3=["Only one","Only two","All three","None"]
M=[]
def month(m,ep,date,slug,lead,also): M.append(dict(month=m,ep=ep,date=date,slug=slug,lead=lead,also=also,pre=[],mains=[],mcq=[]))
def P(subj,star,t,facts,bg=(),trap=""): M[-1]["pre"].append(dict(s=subj,star=star,t=t,f=list(facts),bg=list(bg),trap=trap))
def N(id,t,units,gist,pts,lim,use,q,pyq=()): M[-1]["mains"].append(dict(id=id,t=t,units=units,gist=gist,pts=list(pts),lim=list(lim),use=use,q=q,pyq=list(pyq)))
def Q(q,o,a,e): M[-1]["mcq"].append(dict(q=q,o=o,a=a,e=e))
