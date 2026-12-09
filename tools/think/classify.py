"""Shape + parts detector for Mains questions (used for GS3). Pure text rules; no facts.
Imported by build_gs3_think.py; run directly to review the output: python -X utf8 tools/think/classify.py [shape]"""
import re, json, sys, pathlib, collections

PROBLEM = r"challenge|issue|problem|concern|constraint|bottleneck|impediment|obstacle|hurdle|bane|reasons? for|failure|threat|vulnerab|inefficien|gap|difficult|causes? of"
SOLVE = r"suggest|measures?|way forward|how can|how could|how should|how will|steps|strateg|remed|improv|overcome|mitigat|address|combat|curb|counter|solution|guidelines|what should|recommend|required to be taken|need to be"
SCHEME = r"commitments|outcomes|goals|aim and|scheme|mission|programme|yojana|\bact\b|\bacts\b|policy|policies|initiative|framework|bill\b|code|abhiyan|project|salient features|key features|committee|protocol|agreement|treaty|convention|authority|corridor|accord"
SCHEMEQ = r"salient|features|achievement|rationale|progress|success|how far|effective|role of|what has been|changes|amend|provisions|objectives|initiatives taken|measures taken|steps taken|government"
CONCEPT = r"^(what is|what do you (mean|understand)|define|explain the (term|concept|working|mechanism|purpose|principle)|introduce the concept|describe the (working|mechanism))|how (does|do) [^?.]{0,40} work|working of"
APPLY = r"help|application|uses?|benefit|advantage|potential|role|useful|contribut|impact"
EFFECT = r"impact|implication|effects?|consequence|influence|affect|nexus|linkage|links?\b|how does .* pose|pose|cause|why is|why are|factors? (responsible|influencing|behind)|determinants|reasons"
JUDGE = r"do you agree|justify|critically|to what extent is|should\b|do you think|would it be|view that|is argued|it is argued|is it (true|correct|justified|appropriate|desirable|necessary)|can .{0,40} be (justified|considered)|comment on (the|this) (statement|view)|point of view"
COMPARE = r"distinguish|differentiate|compare|differ from|differs|difference between|difference in|how (is|are) .{0,80} different|vis-a-vis|\bvs\b"
ROLE = r"(how far|to what extent|how and to what extent).{0,90}(help|success|effective|consonance|achiev)|how (does|do|did|has|have|is|are|will|can|could|would) .{0,70}(help|benefit|contribut|useful|helpful|serve|transform|change|changed|protect|reduce|improve)|\brole\b|helped|benefit|significance|scope|importance|potential|prospects|relevance|usefulness|status|progress|achievements|present scenario|need for|need of|advantage|superior|impacted"
RECON = r"contradiction|dilemma|trade-?off|reconcil|conflict between|without compromising|along with (economic growth|sustainab)|human rights|balance (between|the)"
EXAMPLES = r"example|illustrat|case stud|citing|cite |two |four |recent .* (flood|disaster)"
QUOTE = r"[\"“”]"
ASKVERB = r"^(discuss|explain|describe|examine|analy[sz]e|evaluate|assess|suggest|mention|comment|elaborate|elucidate|highlight|enumerate|give|state|bring out|outline|what|how|why|do you|is |are |does |can |critically|justify|distinguish|write|identify|establish|account for|illustrate|throw light|introduce|show|clarify|also|in what|to what|should|would|will|list|name|taking|keeping|in this|in light|in view)"

SHAPES = {
 "solve": "Problem → Solution", "scheme": "Scheme / policy audit", "concept": "Concept → Application",
 "effect": "Cause → Effect", "judge": "Judgement", "compare": "Compare", "role": "Role and significance", "recon": "Reconcile a trade-off"}

def parts(text):
    t = re.sub(r"\s+", " ", text.strip())
    sents = [s.strip() for s in re.split(r"(?<=[?.])\s+(?=[A-Z(“\"‘])", t) if s.strip()]
    out = []
    for s in sents:
        if s.endswith("?") or re.match(ASKVERB, s, re.I) or re.search(r"\b(also|in this regard|in this context)\b", s, re.I):
            out.append(s)
    return out or [t]

def classify(q):
    t = q["text"]; low = t.lower()
    ps = parts(t); n = len(ps)
    flags = set()
    sh = []
    if re.search(COMPARE, low): sh.append("compare")
    if re.search(JUDGE, low) or (len(re.findall(QUOTE, t)) >= 2 and re.search(r"statement|discuss|comment|analy[sz]e|examine|elucidate|explain", low)): sh.append("judge")
    if re.search(RECON, low): sh.append("recon")
    prob, solv = re.search(PROBLEM, low), re.search(SOLVE, low)
    if solv: sh.append("solve")
    if re.search(SCHEME, low) and re.search(SCHEMEQ, low): sh.append("scheme")
    if re.search(CONCEPT, low) or (re.match(r"^(what|define)", low) and not prob and re.search(APPLY, low)): sh.append("concept")
    if re.search(EFFECT, low) or (prob and not solv): sh.append("effect")
    if re.search(ROLE, low): sh.append("role")
    # primary: the first match in this priority
    order = ["compare", "judge", "recon", "solve", "scheme", "concept", "role", "effect"]
    sh = [s for s in order if s in sh]
    # a question with a problem word and a solution word is a Problem -> Solution even if it also matches a judge word like 'should'
    if prob and solv and "judge" in sh and not re.search(r"do you agree|justify|critically|comment", low): sh.remove("judge")
    if not sh: sh = ["role"]; flags.add("unsure")
    if re.search(EXAMPLES, low): flags.add("examples")
    if len(re.findall(QUOTE, t)) >= 2: flags.add("quote")
    if re.search(r"comment", low) and "judge" not in sh: sh.append("role")
    return dict(shape=sh[0], also=sh[1:3], parts=ps, nparts=n, flags=sorted(flags))

if __name__ == "__main__":
    root = pathlib.Path(__file__).resolve().parents[2]
    d = json.load(open(root / "data/gs3.json", encoding="utf-8"))
    want = sys.argv[1] if len(sys.argv) > 1 else ""
    res = [(q, classify(q)) for q in d]
    print(collections.Counter(r["shape"] for _, r in res))
    print("unsure:", sum("unsure" in r["flags"] for _, r in res))
    print(collections.Counter(r["nparts"] for _, r in res))
    for q, r in res:
        if want and r["shape"] != want: continue
        if want or "unsure" in r["flags"]:
            print(q["year"], r["shape"], r["also"], r["nparts"], "|", q["text"][:150].replace("\n", " "))
