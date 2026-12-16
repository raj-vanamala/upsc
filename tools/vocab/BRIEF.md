# Vocabulary build brief (one file per paper)

Input: `data/syllabus.json` -> `{PAPER: {subjects: [{name, units: [{id, title, syllabus, sections, ...}]}]}}`.
Output: `tools/vocab/<PAPER>.json`, written with ONE Write call per paper (UTF-8), then validated.

Schema:
{"paper":"GS2","terms":[{"u":"GS2-U01","t":"Basic structure doctrine","k":"concept","m":"one-line meaning","e":"example, article, case, committee or scheme where it is used"}, ...]}

Rules
- `u` = the unit id from syllabus.json. Cover EVERY unit of the paper, 12-16 terms each (Essay: 12-16 per theme, see below).
- Terms a UPSC Mains answer would use or be expected to know: concepts, technical words, doctrines, Acts/Articles, landmark cases, committees/reports, schemes/policies, bodies, thinkers, events/movements, indices.
- No duplicates within a paper (same term in two units: keep it in the best unit). Distinct, high-yield, not trivia.
- `k` must be one of: concept, law, case, report, scheme, body, person, event, data.
- `m`: one crisp line, max 25 words, plain English. `e`: max 22 words, a concrete anchor: Article/section, case + year, committee/report + year, scheme + launch year, real-world instance. Skip the year if unsure.
- Accuracy over volume. Use only facts you are confident about. If unsure of a year or number, leave it out. Never invent a case, report or figure.
- Essay paper: terms are concepts, thinkers, quotations' ideas and contested ideas that enrich essays on that theme, e.g. "Veil of ignorance", "Gandhian trusteeship". `e` = a one-line way to use it in an essay.
- PSIR: use standard political-science terms and thinkers for PSIR Paper I (theory) and Paper II (India and world politics), with the example tied to India where sensible.
- GS4: ethics terms (concepts, thinkers, theories, constitutional/ethical values), `e` = example or case-study cue.

Work: read only the units of your papers from data/syllabus.json (use `python -I`, `sys.stdout.reconfigure(encoding='utf-8')`). Write the JSON file directly, do not print it back. Then run:
python -I -c "import json;d=json.load(open('tools/vocab/PAPER.json',encoding='utf8'));print(len(d['terms']),len({t['t'].lower() for t in d['terms']}))"
Both numbers must be equal. Check every unit id appears. Report in under 80 words: paper, term count, units covered, anything you left out.
Working directory: C:/Users/nagar/OneDrive/Desktop/upsc-mains-prep/upsc-mains-prep
