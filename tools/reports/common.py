# Shared helpers for the Subject-wise Reports tab. Source files src_*.py each define LIST (a list of dicts made with R()).
SUBJ = ["Economy & Finance","Trade, Industry & Infrastructure","Agriculture & Food","Poverty, Inequality & Human Development",
 "Health & Nutrition","Education & Skills","Labour & Employment","Gender & Social Justice","Governance, Polity & Justice",
 "Urban & Rural Development","Environment & Climate","Energy","Science & Technology","Internal & External Security",
 "International Relations & Global Order","Disaster Management","Society, Culture & Heritage","Ethics & Integrity"]
PAPERS = [("PRE","Prelims"),("GS1","GS1"),("GS2","GS2"),("GS3","GS3"),("GS4","GS4"),("ESS","Essay"),("P1","PSIR-1"),("P2","PSIR-2")]
SYL = {
 "pre.cur":("PRE","Current events of national & international importance"),
 "pre.eco":("PRE","Economic & social development: poverty, inclusion, demographics, social sector"),
 "pre.env":("PRE","Environment: ecology, biodiversity, climate change"),
 "pre.sci":("PRE","General science & S&T developments"),
 "pre.pol":("PRE","Indian polity & governance"),
 "pre.geo":("PRE","Geography of India & world"),
 "pre.hist":("PRE","History & culture"),
 "g1.soc":("GS1","Indian society: diversity, women, population, urbanisation, poverty & development issues"),
 "g1.geo":("GS1","Physical & human geography, resources, climate, cyclones/earthquakes"),
 "g1.cult":("GS1","Indian heritage, art & culture"),
 "g1.world":("GS1","World history, redistribution of resources, globalisation"),
 "g2.poly":("GS2","Constitution, federalism, Parliament, judiciary, elections"),
 "g2.gov":("GS2","Governance, transparency, e-governance, civil services, accountability"),
 "g2.welf":("GS2","Welfare schemes, vulnerable sections, health, education, human resources, hunger & poverty"),
 "g2.ir":("GS2","International relations, groupings, institutions, India's neighbours, diaspora"),
 "g3.eco":("GS3","Indian economy: planning, growth, employment, inclusive growth, budgeting"),
 "g3.agri":("GS3","Agriculture, subsidies, MSP, PDS, food security, land reforms"),
 "g3.ind":("GS3","Industry, infrastructure, investment models, LPG reforms, energy"),
 "g3.st":("GS3","Science & technology, IT, space, AI, biotech, IPR"),
 "g3.env":("GS3","Conservation, environmental pollution, EIA, climate change"),
 "g3.dm":("GS3","Disaster & disaster management"),
 "g3.sec":("GS3","Internal security, border management, terrorism, cyber, organised crime"),
 "g4.eth":("GS4","Ethics & human interface, values, emotional intelligence, social influence"),
 "g4.prob":("GS4","Probity in governance, corruption, citizens' charters, case studies"),
 "ess.gen":("ESS","Essay: development, society, technology, environment, governance themes"),
 "p1.ind":("P1","Indian government & politics: federalism, elections, planning, social movements"),
 "p2.ir":("P2","International politics, global governance, India's foreign policy"),
 "p2.cp":("P2","Comparative politics, development, democracy indices"),
}
def R(id,n,by,sc,kind,subj,pap,syl,when,mo,what,data=(),pyq=(),trap="",v=False):
    assert subj in SUBJ,(id,subj)
    p=pap.split(); s=syl.split()
    for x in p: assert x in dict(PAPERS),(id,x)
    for x in s: assert x in SYL,(id,x)
    assert sc in "NI" and all(1<=m<=12 for m in mo),id
    return dict(id=id,n=n,by=by,sc=sc,kind=kind,subj=subj,pap=p,syl=s,when=when,mo=list(mo),what=what,data=list(data),pyq=list(pyq),trap=trap,v=v)
