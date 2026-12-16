"""Split a Mains question into its separate demands ("asks").
Each ask = (directive, question type, clause text). Pure text rules.
Run directly to audit: python -X utf8 tools/directives/extract.py [paper] [directive|type]"""
import re, sys, json, pathlib, collections

ROOT = pathlib.Path(__file__).resolve().parents[2]

# ---------- directive words ----------
# Verbs only count at the start of a clause, so "the Report addresses" or "State Legislature" are not directives.
LEAD = (r"(?:^|[.?!;:]\s*[\"”’'\)]*\s*|[,–—-]\s+|[\"”’]\s*[-–—]?\s*|\b(?:and|also|then|further|hence|so)\s+|\([a-e]\)\s*|\((?:i{1,3}|iv|v)\)\s*|\b(?:statement|context|regard|reference)\s+)"
        r"(?:(?:also|further|furthermore|then|briefly|broadly|in brief|in detail|succinctly|kindly|and)\s*,?\s+){0,2}")
CRIT = r"(?:critically\s+(?:and\s+)?)"

VERBS = [  # key, pattern (after LEAD)
 ("crit", CRIT + r"(?:examine|analy[sz]e|evaluate|assess|discuss|comment|review|appraise|elucidate|elaborate|explain)(?:\s+and\s+(?:critically\s+)?(?:examine|evaluate))?"),
 ("crit", r"(?:examine|analy[sz]e|evaluate|discuss)\s+(?:\w+\s+){0,1}?critically"),
 ("crit", r"(?:make|give|present)\s+a\s+critical\s+(?:assessment|analysis|note|evaluation)|write\s+a\s+critical\s+note"),
 ("discuss", r"(?:discuss(?:ing)?|debate)\b"),
 ("explain", r"(?:explain|explicate)\b|how\s+will\s+you\s+explain"),
 ("elucidate", r"(?:elucidate|enunciate)\b"),
 ("elaborate", r"elaborate\b"),
 ("examine", r"(?:examine|explore(?:\s+and\s+evaluate)?)\b"),
 ("analyse", r"(?:analy[sz](?:e|ing)\b|provide\s+a\s+(?:comparative\s+)?analysis|write\s+a\s+brief\s+analysis)"),
 ("evaluate", r"(?:evaluate|assess|appraise|estimate)\b|give\s+an\s+assessment"),
 ("comment", r"comment\b"),
 ("justify", r"(?:justify|substantiate|argue)\b|support\s+your\s+answer"),
 ("describe", r"(?:describe|narrate|present\s+an\s+account)\b|give\s+(?:an?\s+)?(?:brief\s+)?(?:account|description)|write\s+(?:a\s+)?(?:brief\s+|short\s+)?(?:note|review|about|an\s+essay)"),
 ("list", r"(?:enumerate|mention|identify|list(?:\s+out)?|indicate|name|map|delineate|state(?=\s+(?:the|three|your|five|two)\b))\b"),
 ("highlight", r"(?:highlight(?:ing)?|bring(?:ing)?\s+out|underline|point(?:ing)?\s+out|throw(?:ing)?\s+light|outline|give\s+out)\b"),
 ("suggest", r"(?:suggest|recommend)(?:ing)?\b"),
 ("compare", r"(?:compare|contrast|distinguish|differentiate|make\s+a\s+comparative\s+assessment)\b"),
 ("illustrate", r"illustrate\b"),
 ("account", r"account\s+for\b|(?:give|provide|state)\s+reasons|give\s+(?:your\s+)?arguments"),
 ("trace", r"trace\b"),
 ("clarify", r"clarify\b"),
]
# question words, only where a new question starts
QSTART = (r"(?:^|[.?!]\s*[\"”’'\)]*\s*|\([a-e]\)\s*|\((?:i{1,3}|iv|v)\)\s*|[\"”’]\s*[-–—]?\s*|[,;:–—]\s+(?:and\s+)?|\b(?:and|also|further|then)\s+)"
          r"(?:(?:also|further|and|but|so|then)\s*,?\s+)?"
          r"(?:(?:in (?:this|the|that|such|view of)[^,?.]{0,45}|if so|if yes|in your (?:opinion|view)|in your answer|apart from[^,?.]{0,60}|given[^,?.]{0,60}|keeping[^,?.]{0,60}|as an? [^,?.]{0,40}|under [^,?.]{0,60}),\s*)?")
QWORDS = [
 ("extent", r"(?:how\s+far|to\s+what\s+extent|how\s+(?:and\s+to\s+what\s+extent|successful|serious|big|real|important|justified|different))\b"),
 ("opinion", r"(?:do\s+you\s+(?:agree|think|subscribe|endorse|consider|perceive)|would\s+you\s+(?:agree|concur|consider)|what\s+is\s+your\s+(?:opinion|stand)|in\s+your\s+opinion,\s+what)\b"),
 ("action", r"(?:what\s+(?:would|will|should|can)\s+(?:you|be\s+your)|how\s+(?:would|will|should)\s+you|as\s+[^,?]{0,40},\s*(?:what|how)\s+(?:would|will))\b"),
 ("suggest", r"(?:what\s+(?:specific\s+|other\s+|suitable\s+|institutional\s+)?(?:measures|steps)\s+(?:can|should|would\s+you|do\s+you|need|are\s+needed|are\s+required|may))\b"),
 ("why", r"why\b"),
 ("how", r"(?:how|in\s+(?:what|which)\s+(?:ways?|specific\s+contexts))\b"),
 ("what", r"(?:what|which|who|on\s+what\s+grounds|under\s+what\s+circumstances|to\s+what\s+factors|where)\b"),
 ("yesno", r"(?:is|are|can|could|does|do|did|has|have|should|whether|will|was)\s+(?!and\b)"),
]

LABEL = {
 "discuss": "Discuss", "explain": "Explain", "elucidate": "Elucidate", "elaborate": "Elaborate", "examine": "Examine",
 "analyse": "Analyse", "evaluate": "Evaluate / Assess", "crit": "Critically …", "comment": "Comment",
 "justify": "Justify / Substantiate / Argue", "opinion": "Do you agree / think?", "extent": "How far / To what extent",
 "describe": "Describe / Give an account / Write a note", "list": "Enumerate / Mention / Identify / State", "highlight": "Highlight / Bring out / Outline",
 "suggest": "Suggest measures", "compare": "Compare / Distinguish", "illustrate": "Illustrate", "account": "Account for / Give reasons",
 "trace": "Trace", "clarify": "Clarify", "what": "What …?", "why": "Why …?", "how": "How …?", "yesno": "Is / Can / Does …? (yes-no)",
 "action": "What will you do?", "statement": "Bare statement or quote (no directive)", "topic": "Short note (topic only)",
}

# ---------- what kind of question it is ----------
TYPES = [  # key, label, pattern. Order = priority.
 ("options", "Options and course of action", r"\boptions?\b|which of the above|course of action|what (?:would|will|should) (?:you|be your)|how (?:would|will|should) you|your (?:response|reaction|advice)|what (?:can|should) \w+ do\b|immediate response"),
 ("ethics", "Ethical issues and dilemmas", r"ethical (?:issues?|dilemmas?|questions?|considerations?|challenges?|lapses?)|dilemmas?\b|conflicts? of interest|moral (?:issues?|conduct)"),
 ("measures", "Solutions / way forward", r"\bmeasures?\b|way forward|\bsteps\b|remed|strateg|solutions?|how (?:can|could|should|may)\b|suggest|overcome|mitigat|improv|\breform|strengthen|curb|counter(?:ed|ing)?\b|combat|what (?:is|needs to be) (?:done|required)|be made effective|ways? (?:and means|to)"),
 ("compare", "Comparison / difference", r"compare|contrast|distinguish|differentiat|differ(?:s|ent|ence)?\b|similarit|vis-?[aà]-?vis|convergence|diverg|better than|superior to|\bversus\b|commonalit"),
 ("causes", "Causes / factors / reasons", r"\bwhy\b|causes?\b|causing|reasons?\b|factors?\b|determinants?|drivers?|responsible|account(?:s|ed)? for|attributed|rationale|motivat|what led|basis of"),
 ("problems", "Problems / challenges / limits", r"challenges?|problems?|issues?\b|limitations?|constraints?|impediments?|bottlenecks?|hurdles?|obstacles?|threats?|drawbacks?|inadequa|shortcomings?|failures?|failed|concerns?|vulnerab|difficult"),
 ("impact", "Impact / implications", r"impacts?|impacted|effects?\b|affect|implications?|consequences?|influenc|fallout|outcome"),
 ("assess", "Performance / success of a body, law or scheme", r"succe(?:ss|eded|ssful)|achiev|effective|efficacy|performance|working|functioning|adequate|progress|implementation|able to|capable|empowered|toothless"),
 ("relation", "Linkage / relationship / balance", r"relationship|linkages?|\blinks?\b|inter-?depend|nexus|balanc|reconcil|interwoven|related to|associat"),
 ("role", "Role / significance / contribution", r"\brole\b|significan|importance|important|contribut|relevan|helps?\b|helpful|benefit|potential|scope|prospects?|use(?:ful|s)\b|advantage|key to|utility|value\b"),
 ("change", "Evolution / change over time", r"evolution|evolv|emerg|transform|changing|changes?\b|shifts?\b|trends?\b|trajector|rise (?:of|and)|decline|growth of|phases?\b|over the (?:years|decades)"),
 ("provisions", "Features / provisions / structure", r"features?|provisions?|aims?\b|objectives?|structure|composition|functions?\b|powers\b|components?|elements?|tenets|principles?|recommendations?|initiatives?|policies|policy|scheme|mission|\bact\b|framework|salient|achievements"),
 ("meaning", "Concept / meaning", r"what (?:is|are|do you (?:mean|understand))|what does|meaning of|concept|define|doctrine|theory|notion|approach|perspective|idea of|views? (?:on|of)"),
 ("process", "How it happens / works", r"how (?:is|are|does|do)\b.{0,40}(?:formed|work|occur|triggered|constituted|elected|conducted)|mechanism|process"),
]
TYPE_LABEL = {k: l for k, l, _ in TYPES}
TYPE_LABEL.update(judge="Testing a statement or viewpoint", theme="Open treatment of the theme")

DEMANDS = [  # things the question explicitly asks to be put in the answer
 ("Examples", r"examples?|illustrat|instances?|case stud|cit(?:e|ing)\b"),
 ("Cases / judgements", r"case laws?|judge?ments?|judicial (?:decisions|pronouncements)|verdicts?|apex court|supreme court"),
 ("Committees / reports", r"committees?|commissions? report|report\b|guidelines"),
 ("Constitutional provisions", r"article \d|constitutional (?:provisions?|perspective|amendment)|schedule\b"),
 ("Way forward", r"way forward|suggest|measures|remedial|what (?:steps|measures)"),
 ("Your own stand", r"do you|your (?:opinion|view|answer|arguments?|stand)|justify|critically"),
 ("India angle", r"\bin india\b|indian context|for india|india's|in the context of india"),
]


def norm(t):
    t = t.replace(" ", " ")
    t = re.sub(r"\(\s*\d+\s*(?:×\s*\d+\s*=\s*\d+\s*)?(?:words?|marks?)[^)]*\)", " ", t, flags=re.I)
    return re.sub(r"\s+", " ", t).strip()


def quoted_spans(t):
    """Character ranges inside double quotes: words there belong to the statement, not to the ask."""
    spans, open_at = [], None
    for i, c in enumerate(t):
        if c == "“" or (c == '"' and open_at is None):
            open_at = i
        elif c in '”"' and open_at is not None:
            if i - open_at > 25:
                spans.append((open_at, i))
            open_at = None
    for m in re.finditer(r"(?<![A-Za-z])[‘'](?=[A-Z])((?:(?!\s[‘'])[^‘]){40,}?)[.,]?[’'](?![A-Za-z])", t):
        spans.append((m.start(), m.end() - 1))
    return spans


def find_directives(t):
    qs = quoted_spans(t)
    inq = lambda i: any(a < i < b for a, b in qs)
    hits = []
    for key, pat in VERBS:
        for m in re.finditer(LEAD + r"(?P<v>" + pat + r")", t, re.I):
            hits.append((m.start("v"), m.end("v"), key, 0))
    for key, pat in QWORDS:
        for m in re.finditer(QSTART + r"(?P<v>" + pat + r")", t, re.I):
            s = m.start("v")
            sent_start = max(t.rfind(".", 0, s), t.rfind("?", 0, s), -1) + 1
            sent_end = next((i for i in range(s, len(t)) if t[i] in ".?"), len(t))
            # a yes-no or question word opening is only an ask if that sentence is a question
            if key in ("yesno", "how", "what", "why") and "?" not in t[s:sent_end + 1] + t[sent_end:sent_end + 2]:
                continue
            if key in ("yesno", "what") and t[sent_start:s].strip(" “\"'‘(") and not re.search(r"[?,:;–—)\]”\"]\s*(?:and\s+|also\s+)?$|\b(?:also|and|further)\s+$", t[:s]):
                continue
            if key == "yesno" and re.match(r"(?:is|are|do|does|have|has|was|will|can|could|did)\b", t[s:], re.I) and re.search(r"\b(?:and|that|which|who)\s+$", t[:s], re.I):
                continue
            hits.append((s, m.end("v"), key, 1))
    hits = [h for h in hits if not inq(h[0])]
    # overlapping matches: earliest start, then longest
    hits.sort(key=lambda h: (h[0], -(h[1] - h[0]), h[3]))
    out, last_end = [], -1
    for s, e, k, _ in hits:
        if s >= last_end:
            out.append((s, e, k)); last_end = e
    return out


def premise_of(t, first):
    """Text before the first ask: the statement the question hangs on."""
    head = t[:first]
    head = re.sub(r"(?:in (?:the )?(?:light|view|context|this)[^.?]{0,80},?|critically|also|and)\s*$", "", head, flags=re.I).strip(" ,;:–—-")
    return head if len(head) > 30 else ""


def qtype(clause, directive, has_premise):
    bare = re.sub(r"\b(?:critically|briefly|the|this|that|above|statement|view|comment|discuss|examine|analyse|analyze|elucidate|explain|evaluate|elaborate|in|of|light|with|examples?|suitable|relevant|your|answer|give|reasons?|illustrate|support|justify|and|also)\b", " ", clause, flags=re.I)
    if has_premise and len(re.findall(r"[A-Za-z]{3,}", bare)) <= 2:
        return "judge"
    if directive in ("opinion", "extent", "justify", "yesno", "comment", "statement") and not re.search(TYPES[0][2], clause, re.I):
        return "judge"
    if directive == "suggest":
        return "measures"
    if directive == "compare":
        return "compare"
    if directive == "account":
        return "causes" if "argument" not in clause.lower() else "judge"
    if directive == "action":
        return "options"
    for k, _, p in TYPES:
        if re.search(p, clause, re.I):
            return k
    return "judge" if has_premise else "theme"


def analyse(q):
    t = norm(q["text"])
    paper = q["paper"]
    if paper == "ESSAY":
        return dict(asks=[], premise="", demands=[])
    if paper == "GS4" and q.get("part") == "B" and len(t) > 600:
        # case study: the asks are the lettered parts / closing questions, not the story
        m = re.search(r"\(a\)\s", t)
        if m and m.start() > 200:
            story, body = t[:m.start()], t[m.start():]
        else:
            sents = re.split(r"(?<=[.?])\s+", t)
            tail = []
            while sents and (sents[-1].endswith("?") or re.match(r"(?:\(\w+\)\s*)?(?:what|how|why|discuss|suggest|identify|evaluate|examine|analy|explain|give|do you|which|if |in the (?:above|given)|as |under|also|critically|bring|indicate|please)", sents[-1], re.I)):
                tail.insert(0, sents.pop())
            story, body = " ".join(sents), " ".join(tail) or t[-300:]
    else:
        story, body = "", t
    hits = find_directives(body)
    premise = story or (premise_of(body, hits[0][0]) if hits else "")
    asks = []
    for i, (s, e, k) in enumerate(hits):
        end = hits[i + 1][0] if i + 1 < len(hits) else len(body)
        clause = body[s:end].strip(" ,;:–—-")
        clause = re.sub(r"(?:\s*\([a-e]\)|\s+(?:and|also|further|critically|in this context,?|in the light of[^,?.]*,?))\s*$", "", clause, flags=re.I).strip(" ,;:–—-")
        asks.append(dict(d=k, t=qtype(clause, k, bool(premise) and not story), c=clause))
    if len(asks) > 1:
        # "Describe and discuss": one demand. "… and why?" / "justify it": belongs to the ask before it
        asks = [a for i, a in enumerate(asks) if not (i + 1 < len(asks) and len(a["c"].split()) == 1 and a["d"] not in ("why", "how"))]
        for i in range(1, len(asks)):
            if len(asks[i]["c"].split()) <= 2 and asks[i - 1]["t"] == "options":
                asks[i]["t"] = "options"
    if not asks:
        if t.startswith(("“", '"', "‘", "'")) or len(t.split()) > 9 or re.search(r"\b(is|are|has|have|was|were|be)\b", t):
            asks.append(dict(d="statement", t="judge", c=t))
        else:
            asks.append(dict(d="topic", t=qtype(t, "topic", False), c=t))
    demands = [n for n, p in DEMANDS if re.search(p, body, re.I)]
    return dict(asks=asks, premise=premise if not story else "", demands=demands)


ESSAY_FORMS = [
 ("contrast", "Two ideas set against each other", r"\bnot\b.*\b(but|is)\b|,\s*but\b| or |myth or reality|blessing or curse|while\b|\bvs\b|;"),
 ("topic", "Topic or issue named (debate it)", r"^[^.]{0,20}(water disputes|management of|alternative technologies|impact of|rise of|near jobless|cyberspace|digital economy|technology as)|:"),
 ("causal", "Cause-and-effect claim", r"\bif\b|leads?|brings?|triggering|key(?:s)? to|shapes?|shaped|determinant|precede|follow|springs|reasons for|threat|breed|catalyst|because|gets?\b|rules"),
 ("definition", "“X is Y” (metaphor or definition)", r"\b(is|are)\b"),
]
ESSAY_OTHER = ("maxim", "Maxim or proverb (no “is”)")


def essay_form(text):
    t = text.strip()
    if t.endswith("?"):
        return "topic"
    for k, _, p in ESSAY_FORMS:
        if re.search(p, t, re.I):
            return k
    return "maxim"


if __name__ == "__main__":
    paper = sys.argv[1].lower() if len(sys.argv) > 1 else "gs2"
    want = sys.argv[2] if len(sys.argv) > 2 else ""
    d = json.load(open(ROOT / f"data/{paper}.json", encoding="utf-8"))
    res = [(q, analyse(q)) for q in d]
    print(collections.Counter(a["d"] for _, r in res for a in r["asks"]).most_common())
    print(collections.Counter(a["t"] for _, r in res for a in r["asks"]).most_common())
    print(collections.Counter(len(r["asks"]) for _, r in res))
    for q, r in res:
        for a in r["asks"]:
            if want and (a["d"] == want or a["t"] == want):
                print(q["year"], a["d"], a["t"], "|", a["c"][:110])
