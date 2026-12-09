"""Polity topic/theme tagging for prelims questions: per book unit, first matching rule wins."""
import re

T = {
 "preamble": ("Preamble", r"preamble|we the people|sovereign,? socialist"),
 "history": ("Historical Background & Making", r"constituent assembly|government of india act|regulating act|charter act|councils? act|cabinet mission|wavell|cripps|round table|morley|minto|montagu|chelmsford|simon|nehru report|objectives? resolution|drafting committee|interim government|independence act|dyarchy|provincial autonomy|federal court|national flag|adopted|enacted|26th? (january|november)|b\.? ?n\.? rau|1935|1919|1909|1892|1861|1858|1773|1784|1833|1853|august offer"),
 "citizen": ("Citizenship", r"citizen"),
 "territory": ("Union & its Territory", r"new state|reorgani[sz]|article [1-4]\b|union of states|boundar|enclave|territory of india"),
 "sources": ("Schedules, Parts & Sources", r"schedule|part [ivx]+\b|borrowed|taken from|inspired|source|lengthiest|features?|federal|unitary|written constitution|rigid|flexible"),
 "fr": ("Fundamental Rights", r"fundamental right|article (1[2-9]|2[0-9]|3[0-5])\b|writ|habeas|mandamus|certiorari|quo.?warranto|untouchab|equality before|freedom of|right to (life|privacy|education|property|equality|freedom|marry|constitutional remed|vote|work)|personal liberty|religio|minorit|reservation|traffic in human|begar|forced labour|child labour|employment of children|double jeopardy|self.incrimination|preventive detention|cultural and educational"),
 "dpsp": ("Directive Principles (DPSP)", r"directive|dpsp|article (3[6-9]|4[0-9]|5[01])\b|uniform civil code|living wage|equal pay|organi[sz]ation of village|separation of judiciary|international peace"),
 "fd": ("Fundamental Duties", r"fundamental dut|duties"),
 "amend": ("Amendment & Basic Structure", r"amend|basic structure|kesavananda|golak|minerva|ninth schedule|article 368"),
 "theory": ("Political Theory & Concepts", r"liberty|democrac|rule of law|sovereign|constitutional government|equality|justice|secular|republic|socialis|welfare state|rights?\b|bureaucracy|separation of powers|state\b"),
 "parl_sys": ("Parliamentary System", r"parliamentary|presidential|cabinet|collective responsib|westminster|british model|confidence"),
 "federal": ("Federalism & Centre-State Relations", r"federal|union list|state list|concurrent|residuary|centre.state|inter.state|seventh schedule|zonal council|water dispute|article 2(4[5-9]|5[0-9]|6[0-3])\b|legislate on any|grants?.in.aid|all india service"),
 "emergency": ("Emergency Provisions", r"emergency|president.?s rule|article (35[2-9]|360)\b|failure of constitutional"),
 "sc": ("Supreme Court", r"supreme court|chief justice of india|collegium|curative|advisory jurisdiction|original jurisdiction|appellate|article (12[4-9]|13[0-9]|14[0-7])\b"),
 "hc": ("High Courts & Subordinate Courts", r"high court|district (court|judge)|subordinate|lok adalat|legal services|nyaya|gram nyayalaya|family court|session"),
 "jr": ("Judicial Review, PIL & Activism", r"judicial review|public interest|\bpil\b|judicial activism|tribunal|contempt|impeach|remov(e|al) of (a )?judge"),
 "pres": ("President & Vice-President", r"vice.president|president|pardon|ordinance|veto"),
 "pm": ("PM & Council of Ministers", r"prime minister|council of ministers|cabinet|ministers?\b|attorney general|solicitor"),
 "gov": ("Governor, CM & State Executive", r"governor|chief minister|state executive|advocate.general"),
 "speaker": ("Speaker & Presiding Officers", r"speaker|chairman of the rajya|deputy chairman|presiding|pro.?tem"),
 "bills": ("Bills, Budget & Financial Procedure", r"money bill|finance bill|bill|budget|consolidated fund|contingency fund|public account|appropriation|vote on account|guillotine|cut motion|demand for grant|charged|expenditure|joint sitting|assent"),
 "committees": ("Parliamentary Committees", r"committee"),
 "procedure": ("Sessions, Motions & Procedures", r"session|prorog|dissol|adjourn|quorum|question hour|zero hour|motion|whip|privilege|starred|calling attention|resolution|summon|lame.?duck|business"),
 "defection": ("Anti-defection", r"defection|tenth schedule|disqualif"),
 "statleg": ("State Legislature", r"legislative council|legislative assembly|state legislature|vidhan"),
 "parl": ("Parliament: Composition & Members", r"parliament|lok sabha|rajya sabha|house of the people|council of states|member|seats|nominat|elected|anglo.indian|leader of opposition"),
 "pri": ("Panchayati Raj", r"panchayat|gram sabha|73rd|zila parishad|pesa|balwant|ashok mehta|g\.?v\.?k|singhvi|village"),
 "muni": ("Municipalities & Urban Bodies", r"municipal|74th|nagar|urban|metropolitan|ward committee|cantonment"),
 "tribal": ("Scheduled & Tribal Areas", r"fifth schedule|sixth schedule|scheduled (area|tribe)|tribal|forest dweller|forest rights|autonomous (district|council)"),
 "ut": ("UTs & Special Provisions", r"union territor|article 37[01]|371|jammu|kashmir|delhi|puducherry|andaman|lakshadweep|special (status|provision)|ladakh|chandigarh"),
 "eci": ("Election Commission & Elections", r"election|electoral|voter|vote|delimitation|evm|nota|model code|representation of the people|ballot|candidate|polling"),
 "parties": ("Political Parties & Pressure Groups", r"political part|party|pressure group"),
 "cbodies": ("Constitutional Bodies", r"comptroller|auditor|\bcag\b|finance commission|public service commission|\bupsc\b|\bpsc\b|national commission for (scheduled|backward|sc|st)|gst council|inter.state council|special officer|linguistic minorit|attorney|advocate.general"),
 "sbodies": ("Statutory & Executive Bodies", r"niti|planning commission|human rights|lokpal|lokayukta|vigilance|\bcbi\b|\bcvc\b|information commission|right to information|\brti\b|national development council|commission|council|board|authority|bureau|ombudsman"),
 "lang": ("Official Language", r"language|hindi|eighth schedule|script"),
 "intl": ("International & Foreign Policy", r"commonwealth|united nations|treaty|panchsheel|non.align|foreign|international|world|nuclear|summit|bilateral"),
 "gov_misc": ("Governance, Rights & Policy", r"governance|scheme|policy|act\b|rights?|welfare|charter|e-governance|ngo|civil service|police"),
}
UNIT_RULES = {
 1: ["preamble", "citizen", "history", "territory", "fr", "dpsp", "fd", "amend", "sources", "theory"],
 2: ["preamble", "fd", "dpsp", "fr", "amend", "citizen", "theory"],
 3: ["emergency", "federal", "parl_sys", "theory"],
 4: ["jr", "hc", "sc"],
 5: ["gov", "pres", "pm"],
 6: ["defection", "speaker", "committees", "bills", "procedure", "statleg", "parl"],
 7: ["tribal", "ut", "muni", "pri"],
 8: ["cbodies", "eci", "sbodies"],
 9: ["eci", "parties", "lang", "intl", "fr", "gov_misc", "theory"],
}
UNIT_DEFAULT = {1: "Schedules, Parts & Sources", 2: "Fundamental Rights", 3: "Parliamentary System", 4: "Supreme Court",
                5: "President & Vice-President", 6: "Parliament: Composition & Members", 7: "Panchayati Raj",
                8: "Statutory & Executive Bodies", 9: "Governance, Rights & Policy"}

def theme_of(q, u):
    t = (q["stem"] + " " + " ".join(q["options"].values())).lower()
    for key in UNIT_RULES.get(u, []):
        name, rx = T[key]
        if re.search(rx, t): return name
    return UNIT_DEFAULT.get(u, "General")
