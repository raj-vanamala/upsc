# Judgments & Reports tracker: one past month (mirror of the cloud task "Monthly judgments/reports")

Cover ONLY the calendar month that just ended. Categories (`cat`): "SC judgment" (SC judgments/orders; High Court only if national), "International report" (UN, World Bank, IMF, WTO, WHO, ILO, UNESCO, UNICEF, FAO, IPCC, OECD, WEF with India findings), "Indian report" (NITI Aayog, RBI, SEBI, NABARD, CAG, ECI, Finance Commission, Parliamentary committees, ministries, NSO, NCRB, regulators), "Other" (committee recommendations, audits, surveys, indices, datasets).
Rules: exact release/judgment date; primary sources first; put URL in `src`; never invent dates, rankings, findings, cases or links; `unverified:true` if not checked; `status` = "new" (released/decided in the month) or "context" (older item discussed in the month; label clearly). If a category is empty, say so in `note`.
Output: write in tools/judgments/raw/YYYY-MM/ : items_1.json, items_2.json ... (each a JSON array, max 8 items) and extras.json = {"month":"YYYY-MM","coverage":"high|medium|low","note":""}. Then run build.py.

Item shape
{"id":"DDMM-slug","date":"YYYY-MM-DD","cat":"SC judgment|International report|Indian report|Other","subject":"Polity|Economy|Environment|Society|S&T|IR|Security|Ethics|History",
 "title":"","issuer":"court or organisation","bench":"(SC only, if verified)","status":"new|context",
 "summary":"holding or main findings, <60 words","figures":["key numbers, rankings, India data"],"why":"why it matters for India",
 "link":{"papers":["GS2","PSIR1"],"micro":["syllabus micro-topic"]},
 "pre":{"facts":[""],"traps":[""]},"mains":{"dims":[""],"way":[""]},
 "mcq":[{"q":"","opts":["A","B","C","D"],"ans":"B","exp":""}],"angles":["Mains/PSIR question angle"],
 "src":[{"t":"","u":""}],"unverified":false}
