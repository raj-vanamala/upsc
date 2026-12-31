"""Demand/qualifier words found in Mains questions, per paper. python -X utf8 tools/demand/build.py -> public/data/demand_words.json"""
import json, re, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
# word, regex, meaning, what to write (one liner)
L = [
("Challenges","challenge","Difficulties or obstacles that stand in the way of a goal.","List 4-5 grouped obstacles (structural, institutional, social), each with a one-line cause or example."),
("Issues","\\bissues?\\b","Problems or matters of concern around a topic.","Name the main problems with one fact each, grouped by dimension."),
("Problems","\\bproblems?\\b","Specific troubles that need solving.","State the problem, its cause and its effect, then a short fix."),
("Limitations","limitation","Built-in weaknesses or boundaries that reduce effectiveness.","Show where the idea, law or policy falls short and why, with one example."),
("Constraints","constraint","Fixed restrictions (money, law, capacity, time) that limit action.","Name the binding limits (fiscal, legal, administrative) and how they block the outcome."),
("Bottlenecks","bottleneck","Narrow points in a process where flow gets stuck.","Pinpoint the stuck stages (approval, land, finance, capacity) and what clears them."),
("Obstacles / Hurdles / Barriers","obstacle|hurdle|barrier","Things blocking progress.","List the blockers and the reform that removes each."),
("Gaps / Shortcomings / Deficiencies","\\bgaps?\\b|shortcoming|deficienc|lacuna","Missing or weak parts of a system.","Say what is missing versus what is intended, and how to fill it."),
("Drawbacks / Criticisms","drawback|criticis|criticiz|weakness","Faults or points counted against something.","Give the main objections with evidence, then a balanced line."),
("Concerns","concern","Worries about risk or harm.","Name the risks, who is affected and the safeguard."),
("Threats","\\bthreats?\\b","Dangers that can cause harm.","List internal and external threats and the response."),
("Risks / Vulnerabilities","\\brisks?\\b|vulnerab","Chances of harm; weak points open to harm.","Identify the exposed points and the mitigation."),
("Scope","\\bscope\\b","The range or extent of what is covered or possible.","Define the extent (areas, actors, limits) and where it can widen or is restricted."),
("Significance / Importance","significan|importance|\\bimportant\\b","Why something matters.","Give 3-4 reasons it matters (social, economic, political, strategic), each with proof."),
("Relevance","relevan","How far something still applies today.","Argue why it still applies or no longer does, with present-day examples."),
("Role","\\brole\\b","The part played or function served.","State the functions, with an example for each."),
("Impact / Effect / Implications","\\bimpacts?\\b|\\beffects?\\b|implication|consequence|repercussion","The results or influence something produces.","Cover positive and negative results across social, economic and political lines, then a conclusion."),
("Contribution","contribution|contribute","What something adds toward a result.","List the specific contributions with dates, schemes or figures."),
("Potential / Prospects","potential|prospect","What could be achieved in future.","Show the untapped strengths, the conditions needed and the obstacles."),
("Opportunities","opportunit","Favourable chances to gain.","Name the openings and what policy is needed to use them."),
("Need / Necessity","\\bneed\\b|necessity|necessary","Why something is required.","Give the reasons it is required, citing the gap it fills."),
("Rationale / Justification","rationale|justif","The reasoning behind a step or decision.","Present the logic and the evidence, then the counter-view."),
("Factors / Determinants","\\bfactors?\\b|determinant","The causes or conditions that shape an outcome.","List the main factors, grouped, with weight or example."),
("Causes / Reasons","\\bcauses?\\b|\\breasons?\\b|responsible for","What brings something about.","Give immediate and deeper causes, with examples."),
("Features / Salient features","feature|salient|characteristic","Distinguishing traits.","List the defining points in short, ordered lines."),
("Evolution / Development","evolution|evolve|development of|growth of","How something changed over time.","Trace the stages in order with dates and turning points."),
("Reforms / Measures","reform|measures","Steps taken or needed to improve a system.","List the steps taken, what they achieved and what remains."),
("Steps / Strategies","\\bsteps\\b|strateg|approach|\\bpolicy\\b","Planned actions towards a goal.","Say what is needed, who acts, and in what order."),
("Way forward / Suggestions","way forward|suggest|recommend","Proposed solutions.","End with 3-4 practical, specific fixes."),
("Mitigate / Address / Tackle","mitigat|address|tackle|combat","Reduce or deal with a problem.","Show the layered response: prevention, response, institutions."),
("Strengthen / Improve / Enhance","strengthen|improve|enhance","Make better or more effective.","State the weak point, then the changes that raise it."),
("Success / Effectiveness","success|effectiveness|efficacy|adequa","How well something works.","Judge against its aim, with data, then say what limits it."),
("Failure / Inadequacy","failure|inadequa|fail ","Falling short of the aim.","Show where it fell short and why, with evidence."),
("Debate / Controversy","debate|controvers|contentious","Disputed matter with opposing views.","Present both sides fairly with evidence, then your position."),
("Dilemma","dilemma","A choice between two undesirable or competing options.","Name the two claims, the trade-off and a balanced resolution."),
("Paradox / Contradiction","paradox|contradict","Two things that seem opposed yet coexist.","Explain why both are true and what resolves it."),
("Comparison","compar|distinguish|differ","Setting two things side by side.","Use a short table or paired points on common criteria."),
("Relationship / Link / Nexus","relationship|nexus|\\blink\\b|interplay|interrelat|interdepend","How two things connect.","Show the two-way connection with an example for each direction."),
("Trends / Pattern","\\btrends?\\b|pattern","Direction of change over time.","State the direction with figures, the drivers and the outlook."),
("Status / Progress","\\bstatus\\b|progress","Current position against the goal.","Give the present position in numbers, then what is pending."),
("Lessons","lesson","What can be learned.","State what the case teaches and how to apply it."),
("Merits and demerits","merit|demerit|advantage|disadvantage|pros and cons","Strengths and weaknesses.","Give a balanced list with a verdict."),
("Illustrate / Give examples","illustrat","Specific cases that make a point clear.","Back each point with a named case, scheme or data."),
("Sustainability","sustainab","Ability to continue without damage over time.","Cover economic, social and environmental durability."),
("Inclusive / Equity","inclusive|inclusion|equity|marginalis|marginaliz","Fair participation of all sections.","Show who is left out, why and the corrective."),
("Governance / Accountability","governance|accountab|transparen","How power is exercised and answered for.","Name the institution, the lapse and the safeguard."),
]
papers = {"GS1":"gs1","GS2":"gs2","GS3":"gs3","GS4":"gs4","PSIR1":"psir1","PSIR2":"psir2","ESSAY":"essay"}
out = {"words": [{"w":w,"meaning":m,"write":o} for w,_,m,o in L], "papers": {}}
rx = [re.compile(r,re.I) for _,r,_,_ in L]
for p,f in papers.items():
    qs = json.load(open(root/"data"/(f+".json"),encoding="utf-8"))
    rows = []
    for i,(w,_,_,_) in enumerate(L):
        hits = [q["qid"] for q in qs if rx[i].search(q["text"])]
        if hits:
            years = sorted({int(q["year"]) for q in qs if q["qid"] in set(hits)})
            rows.append({"i":i,"n":len(hits),"qids":hits,"y":[years[0],years[-1]]})
    rows.sort(key=lambda r:-r["n"])
    out["papers"][p] = {"total":len(qs),"rows":rows}
(root/"public/data/demand_words.json").write_text(json.dumps(out,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
print({p:(v["total"],len(v["rows"])) for p,v in out["papers"].items()})
print([(L[r["i"]][0],r["n"]) for r in out["papers"]["GS2"]["rows"][:12]])
