# UPSC Mains PYQ Lab (GS1-GS4) · Express + MongoDB

Data: 1,820 Mains questions: GS 2013-2026 (GS1 290, GS2 285, GS3 285, GS4 256), Essay 2016-2026 (88), PSIR I and II 2016-2026 (308 + 308). GS questions were parsed from the UnlockIAS PDFs into `data/gs1..gs4.json`. The 2026 papers were transcribed by hand from the scanned official papers into `tools/mains2026.json` and added with `python -X utf8 tools/add_mains2026.py` (then `npm run seed`); GS4 2026 numbers the Section-A sub-parts 1-13 and the six case studies 1b-6b, like earlier years.

## Run
1. Start MongoDB (service, or `docker run -d --name mongo -p 27017:27017 -v mongo_data:/data/db mongo:7`).
2. `npm install`
3. `npm run seed`   (safe to re-run; keeps your notes, bookmarks, status, attempts and topic edits. Old GS2 records from v1 are migrated.)
4. `npm start` then open http://localhost:3000

## Screens (switch paper with GS1-GS4 at the top)
- **Dashboard**: marks share by subject block, marks/word pattern, which block each question number usually comes from, year x block heatmap, top topics x year heatmap, directive words, question styles, setter vocabulary.
- **PYQ Bank**: filter by block, topic, year, marks, directive, style, status, bookmarks, free text. Notes, status, and a topic-tag fixer (analysis updates live).
- **All papers**: progress across the four papers.

## Files
`server.js` API · `analysis.js` statistics · `models.js` schema · `seed.js` loader · `data/` question files · `tools/` parser and tagging rules (`build_data.py`, to re-tag after editing rules) · `public/index.html` UI

## v3: Syllabus weightage, PSIR, new layout

- **Syllabus weightage tab** (per paper): official UPSC syllabus split into subject → unit, with total Qs, avg Qs per paper, avg marks per paper, share of marks, last-5-year average, trend, last year asked, and a study status you can set per unit. Click a unit for syllabus text, year-by-year hits, notes and a jump to its PYQs.
- **PSIR Paper I and II** are in the sidebar (21 + 19 syllabus units). Weightage shows "–" until PYQs are loaded.
- Run `npm run seed` again after updating (new `SyllabusProgress` collection is created automatically; your existing notes/status are kept).
- **Essay and PSIR PYQs (2016-2026)** were transcribed by hand from the scanned official papers into `tools/optional_papers/{essay,psir1,psir2}.json`, each row tagged with its syllabus unit. `python -X utf8 tools/add_optional_papers.py` writes `data/essay.json`, `data/psir1.json` and `data/psir2.json` (88 essay topics, 308 + 308 PSIR question parts), then run `npm run seed`. To add a year, append its rows to those files and re-run both commands.
- **Essay** has 10 theme "units" (life & self, ethics & values, knowledge & education, society & gender, polity & leadership, economy, environment, technology, IR & war, history & culture), defined in `tools/build_syllabus.py`; each topic is worth 125 marks.
- `tools/build_syllabus.py` regenerates `data/syllabus.json` (and checks every GS PYQ section maps to exactly one unit).

## v4: Prelims (GS Paper I MCQs)

Sidebar → **Prelims**. Data parsed from the ForumIAS PYQ Workbooks (UPSC CSE 1993-2025 plus CAPF, CDS, UPPCS, MPPCS, BPSC, RAS, etc.):
- **Polity**: 1,161 MCQs, 272 UPSC CSE (9 book units, 36 topics)
- **Economy & Agriculture**: 1,068 MCQs, 374 UPSC CSE (7 book units, 34 topics)
- **Geography**: 1,171 MCQs, 339 UPSC CSE 1991-2025 (7 book units, 28 topics). Reprinted duplicates dropped; keys corrected with a note in the analysis: GEO-U4-046 (cyclone A/R → c), GEO-U4-054 (fuelwood → India), GEO-U7-031 (Diamantina → Indian Ocean); GEO-U1-020 and GEO-U2-021 are flagged as disputed.
- **From the official papers** (`data/prelims/papers.json`, qid `PYQ-<year>-Q<n>`): 309 UPSC GS-1 questions from 2011-2025 that no subject workbook contains (current affairs, IR, schemes and gaps), plus the full 2026 paper (100 questions). Each is filed under its real subject, with a new "Current Affairs & IR" subject for the rest, and has hand-written analysis. The source PDFs have no answer key, so these answers were worked out by hand; low-confidence ones say so in the explanation. Rebuild with `python tools/prelims/build_papers.py`. `tools/prelims/papers_audit_report.txt` lists remaining cross-book duplicates and year mislabels, and `tools/prelims/paper_tools/` has the audit scripts. Pick the exam at the top of each tab (default: UPSC CSE only).

- **Practice**: Year → Subject → Topic tree, or Subject → Unit → Topic (all years). Every node has "Practice N" and "10 random".
- **Test runner**: timer (1.2 min/Q by default), question palette, mark for review, keys A-D / ← → / M / X. Progress is saved locally, so you can exit and resume.
- **Result**: UPSC marking (+2 / −0.66), right/wrong/skipped, negative-mark cost, topic-wise and type-wise tables, then a review of every question: your answer vs correct, the trap, the concept, how to crack it, a tip for similar questions, automatic framing analysis (elimination shortcut, absolute words, format notes) and the book's explanation. "Retake wrong + skipped" in one click.
- **Analysis**: framing statistics (how often "only"/"cannot"/"all" statements are true, extreme-option and longest-option hit rates, partial-knowledge %), question type by year, topic × year heatmap with your accuracy.
- **Question bank** (search/filter, reveal answers) and **Tests & scores** (history, accuracy trend, resume unfinished tests).

- **Science & Technology + Environment & Ecology** (one book, shown as two subjects: units 1-2 → Science & Technology, units 3-7 → Environment & Ecology): 1,628 MCQs, 690 UPSC CSE 1993-2025. Questions the OCR had merged were rebuilt from the page images (SCI-U2-286…320, U1-111, U1-179, U5-039); duplicate reprints and figure-only questions dropped. Keys corrected with a note in the analysis: SCI-U4-048 (smog → ozone), SCI-U5-042 (dugong → c), SCI-U5-009, SCI-U5-077, SCI-U5-079, SCI-U6-001; contested keys flagged in the analysis (e.g. SCI-U1-172, SCI-U2-027, SCI-U4-002).

All UPSC CSE questions (272 Polity + 374 Economy + 339 Geography + 690 Science & Environment) are cleaned by hand against the page images and carry hand-written trap analysis. Where the book's answer key disagrees with the official key or the law, the analysis says so. Other-exam questions carry the automatic framing analysis plus the book's explanation; those flagged ⚠ came from OCR and may contain typos.

### Rebuilding / adding subjects
`tools/prelims/`: `render.py` + `ocr2.ps1` (Windows built-in OCR) → `lin.py` (reading order) → `parse2.py` (questions, answer keys, explanations) → `<subject>_raw.json`. Manual fixes and analysis live in `tools/prelims/curated/<subject>_uN.json`. Then:
`python tools/prelims/build_prelims.py` → `data/prelims/<subject>.json` → `npm run seed`.
New subject: add it to `UNITS_BY`/`PFX` in `parse2.py` and `SUBJECTS` in `build_prelims.py`, write `themes_<subject>.py`, then run `lin.py` (with the PDF's page offset) and `parse2.py <subject>`.

### Prelims search & entity groups
- **Search bar** (top-right of every Prelims tab, press Enter): words match anywhere in any order and at word starts (`scheme` also finds `schemes`); put a phrase in quotes for an exact match. Filter results by exam, subject and year range, practise the results as a test, and jump to matching groups. Link format: `#prelims/p_search?q=article%2021`. API: `GET /api/prelims/search?q=&exam=&subject=&yearFrom=&yearTo=&group=`.
- **Groups tab**: every question (all exams) is grouped by the entities it mentions, two levels deep: type → entity (international organisations, treaties, ministries, bodies, committees, cases, schemes, Acts, Articles, Amendments/Schedules, indices, protected areas, species, rivers, countries, personalities, dynasties, movements, religions, economic concepts, defence, space, culture). Each group shows its count and a per-year sparkline, and opens its questions (with a practice button). Question review cards show their groups as chips.
- Rebuild after editing `tools/prelims/groups/entities.py`: `python -X utf8 tools/prelims/groups/build_groups.py` → `public/data/groups.json`. Curated entities use alias regexes (`CS:` prefix = case-sensitive); Acts, Articles, Amendments, committees, schemes, parks and indices are also found by pattern when 2+ questions mention them.

## PSIR 2 IR tab (PSIR-2 · IR, or open `/#paper=PSIR2&tab=ir`)
Month-wise tables of 2026 events (May to December) for Paper II, mapped to syllabus units and real PYQs.
Rows are in `tools/ir/raw/m*.py`, sources in `tools/ir/raw/sources.json`. Rebuild: `python -X utf8 tools/ir/build.py` → `public/data/psir2_ir.json` (rejects unknown PYQ ids, units and sources).

## Mains Keywords (sidebar: Mains · Keywords, or open `/#keywords`)
Every keyword asked in GS1-GS4 (2013-2026), Essay and PSIR I-II (2016-2026): concepts, cases/judgments, organisations, schemes, Acts, Articles,
bodies, committees, places, persons, thinkers, political/IR theory and quoted terms. About 780 keywords cover 98% of the 1,820 questions.
The paper filter has "All papers", "GS1–GS4 only", "PSIR I + II" or a single paper; the Patterns view also lists the PSIR ↔ GS/Essay overlap.
Signals (evergreen, rising...) are judged only over the years each paper exists, so PSIR and Essay are not penalised for starting in 2016.
Views:
- **Patterns & priorities**: evergreen, rising, cross-paper, new and dormant keywords, plus study takeaways.
- **Year-wise**: keyword × year heatmap, and the keywords asked in each year by paper.
- **Subject-wise**: keywords for each subject.
- **Syllabus-wise**: keywords for each official syllabus point.
- **By type**: keywords grouped by type.
- **All keywords**: a sortable table.

Clicking a keyword opens its year strip, the syllabus points it falls under, the keywords it usually appears with, and every question.
Links: `#keywords?view=year|subj|syl|type|all&paper=GS2|PSIR|ESSAY...&open=<keyword id>`.

Rebuild after changing questions or the keyword lists: `python -X utf8 tools/mains_keywords/build_mains_keywords.py`
(this writes `public/data/mains_keywords.json`). The Mains keyword lists are in `tools/mains_keywords/mains_entities.py`, Essay/PSIR lists (thinkers, theory, IR concepts, essay motifs, per-paper skips) in `tools/mains_keywords/optional_entities.py`, and the shared lists are in
`tools/prelims/groups/entities.py`. GS4 case studies are matched only on ethics, governance, polity, technology and security terms, because the story details are noise.

## Mains Notes (sidebar: Mains · Notes, or open `/#notes?topic=<id>`)
Topic-wise, multidimensional notes built from the PYQ pattern. The index lives in `public/data/notes_index.json` (paper → subject → themes → topics, each topic listing its core PYQ ids `pyqs` and related ids `rel`). A written topic has `"status":"done"` and an HTML fragment in `public/notes/<paper>/<id>.html`. The renderer is `public/notes.js`: it computes the PYQ strip, marks, directives and the PYQ list live from `/api/questions`, and has print CSS (Print / PDF button).
Every note uses the same 15 sections (11 = exam thinking framework: spine, dimension mnemonic, archetype skeletons, 4-I lens, 60-second routine, time-wasters, worked PYQ example): pattern, core concepts, verified data box (with source and date), diagrams (inline SVG using the theme classes in notes.js), multidimensional cards, the topic's key debate, government measures, Indian committees, global view (international organisations, reports, frameworks, country models), national policies, missions and targets, way forward, answer kit (intros, conclusions, keywords, examples, exam diagram), linkages and prelims hooks, probable questions, and sources.
No rebuild or seed step is needed; edit the JSON or HTML and refresh. `tools/notes/map_agri.js` was the first-pass PYQ→topic mapper for agriculture.
Layout (v2, 2026-11-28): `#notes` opens a subject overview (progress plus theme cards; each topic shows PYQs, last year asked and Ready/Planned). A topic page has a sticky bar (All topics, breadcrumb, Prev/Next, Print), a compact header with a year strip, and the 15 sections grouped into parts A Understand (1-4), B Analyse (5-6), C Policy & institutions (7-10), D How to think (11: Read, Match, Fill, Finish), E Write the answer (12-15) and F Practise (PYQs). A sticky "On this page" panel tracks scrolling; narrow screens get a "Jump to section" menu. The grouping is in `PARTS` in notes.js, so note fragments must keep the numbered `<h3><span class="n">N</span>` headings.

GS2 notes (2026-12-02): 30 topics across Polity (14), Governance (6), Social Justice (4), IR (6), built from public/data/gs2_structure.json by tools/notes/build_gs2_index.js; fragments in public/notes/gs2/. They use 14 sections (1-10, 12-15): section 11 (thinking framework) is GS3-pilot only, flagged by `think: true` in the index. The overview has GS2/GS3 paper tabs. Mark a topic written with `node tools/notes/mark_done.js GS2 <id>`.

UI (2026-12-02): Notes is now a tab inside each paper (Syllabus weightage · Dashboard · PYQ bank · Notes), shown only for papers in NOTE_PAPERS (index.html; currently GS2, GS3). The separate "Mains · Notes" sidebar entry was removed. Add a paper to NOTE_PAPERS when its notes exist.
GS2 Structure is now the "Answer structure" tab inside GS2 (shown only when GS2 is selected); its separate sidebar entry was removed.
Merged (2026-12-02): GS2 answer structure now lives inside the Notes tab: a collapsible "How to write a GS2 answer" panel + skeleton drill on the GS2 notes overview; part D "Answer writing" (framework + model skeleton, from gs2_structure.json via the topic "src" link) on each GS2 topic; structured PYQ cards + "Drill this topic" in part F. answers.js now only supplies building blocks (window.AS); there is no separate Answer structure tab; #structure redirects to #notes.
Notes pages now show only parts A-C (sections 1-10) + sources; sections 11-15 and the Practise part are hidden in the UI (MAXSEC in notes.js; the fragments still contain them).
Paper view (2026-12-02): tabs are Overview · Notes · PYQs. Overview (sylView in index.html) merges the old Syllabus weightage + Dashboard: KPIs once, "Where the marks are", a "Study order" list of syllabus units with links to matching note topics (noteMap: PYQ section overlap, >=2 Qs or >=30%) and to PYQs, a year x subject heatmap and task words. Dropped: duplicate totals/share charts, top-topics x year heatmap, question-style tags, setter vocabulary (Keywords covers it). #dash redirects to Overview.
Keywords (2026-12-02): now a tab inside each Mains paper (GS1-4, Essay, PSIR 1-2), locked to that paper; cross-paper tags use all papers (ALLP in keywords.js). Sidebar Keywords entry removed. Deep link: #paper=GS1&tab=kw (tabs: syl, notes, bank, kw).
Planned topic maps (2026-12-02): tools/notes/build_planned_index.js adds GS1 (19), GS4 (15), PSIR1 (21), PSIR2 (19) and GS3 non-agri (19) topics from the PYQ topic tags, grouped subject > syllabus unit, status "planned". NOTE_PAPERS now GS1-GS4, PSIR1, PSIR2. Planned topic pages list their PYQs. Broad single-topic units (e.g. Art & Culture) should be split finer when writing.
Keywords Prep plan (2026-12-02): default view in keywords.js; 4 tiers (Must know / High value / Current hooks / Revise lightly) from the evergreen/rising/cross/new/dorm signals; Ready ticks in localStorage "kwReady"; each keyword links to its best-matching notes topic (via PYQ overlap with notes_index.json) and its PYQs; "Asked together" pairs. Views now: Prep plan, Patterns, Year-wise, Syllabus-wise, Table.

## Plan tab (removed)
The per-paper "Plan" tab was removed (2026-12-13). public/plan.js now holds only the timed answer-writing panel that the PYQ-bank "Practise" buttons open (`window.practise` overridden); answer log still saved in localStorage `ansLog`.

## Notes complete (2026-12-03)
All 148 topic notes written. New notes: compact sources in tools/notes/src/*.txt, built with `node tools/notes/build_note.js <file>` (sections 1-10). Newer notes are shorter than the GS2 set; facts outside the web-searched items come from standard knowledge and should be verified before quoting.

## Reports tab (2026-12-16)
Sidebar "Reports" (Current affairs group): 180 national and international reports, indices, surveys and committees, by paper (Prelims, GS1-4, Essay, PSIR-1/2) and subject (18 subjects). Views: By subject, Syllabus map (syllabus line -> reports), Asked in exam (PYQ evidence), Data bank (one-line figures for Mains/interview), Release calendar. Filters: National/International, search. Source: tools/reports/src_*.py (add a report with R(...)), build with `python -X utf8 tools/reports/build.py` -> public/data/reports.json; UI in public/reports.js. All figures are from memory, not live-checked; items with "verify" in a data point get a verify pill. PYQ evidence was matched against the Prelims bank and the GS Mains banks.

## Mann Ki Baat tab

Month-wise Prelims, Mains and quiz notes (May to December 2026). Content: `tools/mkb/c05_08.py`, `tools/mkb/c09_12.py`; official texts: `tools/mkb/text/`; interface: `public/mkb.js`. Rebuild with `python -X utf8 tools/mkb/build.py`, which also checks every number against the official text.
