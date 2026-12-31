// Prelims API: question tree (year -> subject -> theme, subject -> theme), tests (create, submit, review), analysis.
const express = require("express");
const { PrelimsQuestion: PQ, PrelimsTest: PT } = require("./models");
const r = express.Router();
const wrap = fn => (req, res) => fn(req, res).catch(e => res.status(400).json({ error: e.message }));
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Build a Mongo filter from query/body params. exam="" means all exams.
function filterOf(p = {}) {
  const f = {};
  if (p.exam) f.exam = Array.isArray(p.exam) ? { $in: p.exam } : p.exam;
  if (p.subject) f.subject = p.subject;
  if (p.unit) f.unit = p.unit;
  if (p.theme) f.theme = Array.isArray(p.theme) ? { $in: p.theme } : p.theme;
  if (p.year) f.year = Array.isArray(p.year) ? { $in: p.year.map(Number) } : +p.year;
  if (p.yearFrom || p.yearTo) f.year = { ...(f.year && typeof f.year === "object" ? f.year : {}), ...(p.yearFrom ? { $gte: +p.yearFrom } : {}), ...(p.yearTo ? { $lte: +p.yearTo } : {}) };
  if (p.qtype) f["pattern.qtype"] = p.qtype;
  if (p.q) f.$or = [{ stem: new RegExp(esc(p.q), "i") }, { "options.a": new RegExp(esc(p.q), "i") }, { "options.b": new RegExp(esc(p.q), "i") }, { "options.c": new RegExp(esc(p.q), "i") }, { "options.d": new RegExp(esc(p.q), "i") }];
  if (p.bookmarked) f.bookmarked = true;
  if (p.status === "new") f["stats.attempts"] = 0;
  if (p.status === "wrong") f["stats.last"] = "wrong";
  if (p.status === "everWrong") f["stats.wrong"] = { $gt: 0 };
  if (p.status === "correct") f["stats.last"] = "correct";
  if (p.status === "attempted") f["stats.attempts"] = { $gt: 0 };
  if (p.hasAnalysis) f.analysis = { $ne: null };
  f.answer = { $in: ["a", "b", "c", "d"] };            // only gradeable questions
  return f;
}
const PUBLIC = "-answer -explanation -analysis -pattern.minKnowledge -pattern.answerSet -pattern.extremeOptionCorrect -pattern.longestOptionCorrect -pattern.stmtTruth";

// Meta: exams, subjects, years, and the two navigation trees with counts + your accuracy
r.get("/meta", wrap(async (req, res) => {
  const all = await PQ.find({ answer: { $in: ["a", "b", "c", "d"] } }).select("exam subject theme year unit stats").lean();
  const exams = Object.entries(all.reduce((o, q) => (o[q.exam] = (o[q.exam] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([exam, n]) => ({ exam, n }));
  const rows = req.query.exam ? all.filter(q => q.exam === req.query.exam) : all;
  const agg = list => { const a = list.reduce((s, q) => (s.att += q.stats?.attempts ? 1 : 0, s.cor += q.stats?.last === "correct" ? 1 : 0, s), { att: 0, cor: 0 }); return { n: list.length, attempted: a.att, correct: a.cor }; };
  const group = (list, key) => { const m = new Map(); list.forEach(q => { const k = q[key]; if (!m.has(k)) m.set(k, []); m.get(k).push(q); }); return m; };
  const themesOf = list => [...group(list, "theme")].map(([theme, l]) => ({ theme, unit: l[0].unit, ...agg(l), years: [...new Set(l.map(q => q.year))].filter(Boolean).sort((a, b) => b - a) })).sort((a, b) => b.n - a.n);
  const byYear = [...group(rows.filter(q => q.year), "year")].sort((a, b) => b[0] - a[0]).map(([year, l]) => ({ year, ...agg(l),
    subjects: [...group(l, "subject")].map(([subject, ls]) => ({ subject, ...agg(ls), themes: themesOf(ls) })) }));
  const bySubject = [...group(rows, "subject")].map(([subject, l]) => ({ subject, ...agg(l),
    units: [...group(l, "unit")].map(([unit, lu]) => ({ unit, ...agg(lu), themes: themesOf(lu) })), themes: themesOf(l) }));
  res.json({ exams, total: rows.length, subjects: [...new Set(all.map(q => q.subject))], years: [...new Set(rows.map(q => q.year))].filter(Boolean).sort((a, b) => b - a),
    qtypes: [...new Set((await PQ.distinct("pattern.qtype")))].sort(), byYear, bySubject, overall: agg(rows) });
}));

// Bank listing (answers included: this is your own practice data; the test runner hides them)
r.get("/questions", wrap(async (req, res) => {
  const limit = Math.min(+req.query.limit || 200, 2000);
  const list = await PQ.find(filterOf(req.query)).sort({ year: -1, qid: 1 }).limit(limit).lean();
  res.json({ count: await PQ.countDocuments(filterOf(req.query)), questions: list });
}));
// Keyword search: words match anywhere in any order (prefix match, so "scheme" finds "schemes"),
// "quoted phrases" match exactly. Optional filters: subject, exam ("" = all), yearFrom, yearTo, group (entity id).
let GROUPS = null, GROUPS_MT = 0;
function groupQids(eid) {
  const f = require("path").join(__dirname, "public", "data", "groups.json"), fs = require("fs");
  const mt = fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0;
  if (!GROUPS || mt !== GROUPS_MT) { GROUPS = mt ? JSON.parse(fs.readFileSync(f, "utf8")) : { q: {} }; GROUPS_MT = mt; }
  return Object.keys(GROUPS.q).filter(q => GROUPS.q[q][3].includes(eid));
}
r.get("/search", wrap(async (req, res) => {
  const p = req.query, raw = String(p.q || "").trim();
  const phrases = [...raw.matchAll(/"([^"]+)"/g)].map(m => m[1].trim()).filter(Boolean);
  const words = raw.replace(/"[^"]*"/g, " ").split(/[\s,;]+/).map(w => w.trim()).filter(w => w.length >= 2);
  const terms = [...phrases.map(t => new RegExp(esc(t), "i")), ...words.map(w => new RegExp("\\b" + esc(w), "i"))];
  if (!terms.length && !p.group) return res.json({ total: 0, items: [], terms: [] });
  const f = { answer: { $in: ["a", "b", "c", "d"] } };
  if (p.exam) f.exam = p.exam;
  if (p.subject) f.subject = p.subject;
  if (p.yearFrom || p.yearTo) f.year = { ...(p.yearFrom ? { $gte: +p.yearFrom } : {}), ...(p.yearTo ? { $lte: +p.yearTo } : {}) };
  if (p.group) f.qid = { $in: groupQids(p.group) };
  if (terms.length) f.$and = terms.map(rx => ({ $or: ["stem", "options.a", "options.b", "options.c", "options.d", "theme"].map(k => ({ [k]: rx })) }));
  const limit = Math.min(+p.limit || 40, 200), skip = +p.skip || 0;
  const [total, items, facets] = await Promise.all([
    PQ.countDocuments(f),
    PQ.find(f).sort({ year: -1, qid: 1 }).skip(skip).limit(limit).select("qid year exam examTag subject theme stem options").lean(),
    PQ.aggregate([{ $match: f }, { $group: { _id: "$subject", n: { $sum: 1 } } }]),
  ]);
  res.json({ total, items, terms: [...phrases, ...words], subjects: facets.map(x => ({ subject: x._id, n: x.n })).sort((a, b) => b.n - a.n) });
}));
r.get("/questions/:id", wrap(async (req, res) => res.json(await PQ.findOne({ qid: req.params.id }).lean())));
r.patch("/questions/:id", wrap(async (req, res) => {
  const set = {}; ["bookmarked", "note", "theme"].forEach(k => { if (k in req.body) set[k] = req.body[k]; });
  res.json(await PQ.findOneAndUpdate({ qid: req.params.id }, { $set: set }, { new: true }).lean());
}));

// Create a test from filters. Questions go out without answers/explanations.
r.post("/tests", wrap(async (req, res) => {
  const { filters = {}, count = 25, order = "random", minutes, title, qids } = req.body;
  let pool = qids && qids.length ? await PQ.find({ qid: { $in: qids } }).select("qid year").lean() : await PQ.find(filterOf(filters)).select("qid year").lean();
  if (!pool.length) throw new Error("No questions match these filters.");
  if (order === "random") pool.sort(() => Math.random() - 0.5); else pool.sort((a, b) => (b.year || 0) - (a.year || 0) || a.qid.localeCompare(b.qid));
  if (!qids) pool = pool.slice(0, Math.max(1, Math.min(+count || pool.length, 200)));
  const n = pool.length;
  const t = await PT.create({ title: title || "Practice test", filters, qids: pool.map(q => q.qid), minutes: minutes != null ? +minutes : Math.ceil(n * 1.2) });
  res.json(await testPayload(t));
}));
async function testPayload(t) {
  const qs = await PQ.find({ qid: { $in: t.qids } }).select(PUBLIC + " -stats -note").lean();
  const by = Object.fromEntries(qs.map(q => [q.qid, q]));
  return { id: t._id, title: t.title, minutes: t.minutes, marking: t.marking, createdAt: t.createdAt, submittedAt: t.submittedAt, questions: t.qids.map(id => by[id]).filter(Boolean) };
}
r.get("/tests", wrap(async (req, res) => {
  const list = await PT.find().sort({ createdAt: -1 }).limit(100).select("title filters qids minutes createdAt submittedAt seconds result").lean();
  res.json(list.map(t => ({ id: t._id, title: t.title, filters: t.filters, n: t.qids.length, minutes: t.minutes, createdAt: t.createdAt, submittedAt: t.submittedAt, seconds: t.seconds, result: t.result })));
}));
r.get("/tests/:id", wrap(async (req, res) => {
  const t = await PT.findById(req.params.id).lean(); if (!t) return res.status(404).json({ error: "Test not found" });
  if (!t.submittedAt) return res.json(await testPayload(t));
  res.json(await review(t));
}));
r.delete("/tests/:id", wrap(async (req, res) => { await PT.deleteOne({ _id: req.params.id, submittedAt: null }); res.json({ ok: true }); }));

// Submit: grade with UPSC marking (+2 / -0.66), store, update per-question stats, return full review
r.post("/tests/:id/submit", wrap(async (req, res) => {
  const t = await PT.findById(req.params.id); if (!t) return res.status(404).json({ error: "Test not found" });
  if (t.submittedAt) return res.json(await review(t.toObject()));
  const responses = req.body.responses || {};
  const qs = await PQ.find({ qid: { $in: t.qids } }).select("qid answer theme exam year pattern.qtype dropped").lean();
  const by = Object.fromEntries(qs.map(q => [q.qid, q]));
  const R = t.marking?.right ?? 2, W = t.marking?.wrong ?? -0.66;
  let correct = 0, wrong = 0, skipped = 0, dropped = 0;
  const byTheme = {}, byType = {}, ops = [];
  for (const id of t.qids) {
    const q = by[id]; if (!q) continue;
    if (q.dropped) { dropped++; continue; }            // dropped by UPSC: not scored
    const ans = responses[id]?.ans || null, res_ = !ans ? "skipped" : ans === q.answer ? "correct" : "wrong";
    if (res_ === "correct") correct++; else if (res_ === "wrong") wrong++; else skipped++;
    for (const [o, k] of [[byTheme, q.theme], [byType, q.pattern?.qtype || "Other"]]) {
      const x = o[k] || (o[k] = { n: 0, correct: 0, wrong: 0, skipped: 0 }); x.n++; x[res_]++;
    }
    const inc = { "stats.attempts": 1 }; inc["stats." + res_] = 1;
    ops.push({ updateOne: { filter: { qid: id }, update: { $inc: inc, $set: { "stats.last": res_, "stats.lastAt": new Date() } } } });
  }
  if (ops.length) await PQ.bulkWrite(ops);
  const n = t.qids.length - dropped, score = +(correct * R + wrong * W).toFixed(2);
  const secs = Object.values(responses).reduce((s, x) => s + (+x.secs || 0), 0);
  t.responses = responses; t.submittedAt = new Date(); t.seconds = +req.body.seconds || 0;
  t.result = { n, correct, wrong, skipped, dropped, score, max: n * R, accuracy: correct + wrong ? Math.round(100 * correct / (correct + wrong)) : 0,
    negative: +(wrong * W).toFixed(2), byTheme, byType, avgSecs: n ? Math.round((t.seconds || secs) / n) : 0 };
  t.markModified("responses"); t.markModified("result");
  await t.save();
  res.json(await review(t.toObject()));
}));
async function review(t) {
  const qs = await PQ.find({ qid: { $in: t.qids } }).lean();
  const by = Object.fromEntries(qs.map(q => [q.qid, q]));
  return { id: t._id, title: t.title, minutes: t.minutes, marking: t.marking, createdAt: t.createdAt, submittedAt: t.submittedAt, seconds: t.seconds,
    result: t.result, responses: t.responses || {}, questions: t.qids.map(id => by[id]).filter(Boolean) };
}

// Analysis: what the setter asks, how they frame it, and how you are doing
r.get("/analysis", wrap(async (req, res) => {
  const f = filterOf({ exam: req.query.exam, subject: req.query.subject });
  const qs = await PQ.find(f).select("year theme unit answer pattern stats exam").lean();
  const inc = (o, k, v = 1) => (o[k] = (o[k] || 0) + v);
  const years = [...new Set(qs.map(q => q.year).filter(Boolean))].sort((a, b) => a - b);
  const themes = {}; qs.forEach(q => { const t = themes[q.theme] || (themes[q.theme] = { theme: q.theme, unit: q.unit, n: 0, years: {}, recent: 0, att: 0, cor: 0 });
    t.n++; if (q.year) inc(t.years, q.year); if (q.year >= (years[years.length - 1] || 0) - 4) t.recent++; if (q.stats?.attempts) { t.att++; if (q.stats.last === "correct") t.cor++; } });
  const qtypeByYear = {}; qs.forEach(q => { if (!q.year) return; const o = qtypeByYear[q.year] || (qtypeByYear[q.year] = {}); inc(o, q.pattern?.qtype || "Other"); });
  const keyDist = {}; qs.forEach(q => inc(keyDist, q.answer));
  // statement-level traps: how often statements with absolute / hedge words turned out true
  const words = {}, hedges = {}; let stmtTotal = 0, stmtTrue = 0;
  qs.forEach(q => { const p = q.pattern || {}, tr = p.stmtTruth || {};
    Object.entries(tr).forEach(([k, v]) => { stmtTotal++; if (v) stmtTrue++;
      (p.absoluteWords?.[k] || []).forEach(w => { const o = words[w] || (words[w] = { word: w, n: 0, true: 0 }); o.n++; if (v) o.true++; });
      (p.hedgeWords?.[k] || []).forEach(w => { const o = hedges[w] || (hedges[w] = { word: w, n: 0, true: 0 }); o.n++; if (v) o.true++; }); }); });
  const code = qs.filter(q => q.pattern?.minKnowledge);
  const ext = code.filter(q => "extremeOptionCorrect" in q.pattern);
  const longest = qs.filter(q => "longestOptionCorrect" in (q.pattern || {}));
  const needFull = code.filter(q => q.pattern.minKnowledge.length >= q.pattern.statements).length;
  const att = qs.filter(q => q.stats?.attempts);
  res.json({
    totals: { questions: qs.length, years: years.length, from: years[0], to: years[years.length - 1], attempted: att.length, correctLast: att.filter(q => q.stats.last === "correct").length },
    years, themes: Object.values(themes).sort((a, b) => b.n - a.n),
    qtypeByYear, qtypes: Object.entries(qs.reduce((o, q) => (inc(o, q.pattern?.qtype || "Other"), o), {})).sort((a, b) => b[1] - a[1]),
    keyDist,
    framing: {
      stmtTotal, stmtTruePct: stmtTotal ? Math.round(100 * stmtTrue / stmtTotal) : null,
      absolute: Object.values(words).filter(w => w.n >= 3).sort((a, b) => b.n - a.n),
      hedge: Object.values(hedges).filter(w => w.n >= 3).sort((a, b) => b.n - a.n),
      codeQs: code.length, extremeCorrectPct: ext.length ? Math.round(100 * ext.filter(q => q.pattern.extremeOptionCorrect).length / ext.length) : null,
      partialKnowledgePct: code.length ? Math.round(100 * (code.length - needFull) / code.length) : null,
      avgMinKnowledge: code.length ? +(code.reduce((s, q) => s + q.pattern.minKnowledge.length, 0) / code.length).toFixed(2) : null,
      avgStatements: code.length ? +(code.reduce((s, q) => s + q.pattern.statements, 0) / code.length).toFixed(2) : null,
      longestCorrectPct: longest.length ? Math.round(100 * longest.filter(q => q.pattern.longestOptionCorrect).length / longest.length) : null,
      negativeStems: qs.filter(q => q.pattern?.negativeStem).length,
    },
  });
}));

r.get("/progress", wrap(async (req, res) => {
  const tests = await PT.find({ submittedAt: { $ne: null } }).sort({ submittedAt: 1 }).select("title submittedAt result qids").lean();
  res.json(tests.map(t => ({ id: t._id, title: t.title, at: t.submittedAt, n: t.qids.length, score: t.result?.score, max: t.result?.max, accuracy: t.result?.accuracy })));
}));

module.exports = r;
