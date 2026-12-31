require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const { Question, SyllabusProgress, Archive } = require("./models");
const { computeSyllabus, PAPER_INFO } = require("./syllabus");
const { analyse } = require("./analysis");

const app = express();
app.use(express.json());
app.use(express.static("public"));
app.use("/api/prelims", require("./prelims"));
const wrap = fn => (req, res) => fn(req, res).catch(e => res.status(400).json({ error: e.message }));
const PAPERS = Object.keys(PAPER_INFO);   // GS1-GS4, PSIR1, PSIR2

app.get("/api/health", (req, res) => res.json({ db: ["disconnected", "connected", "connecting", "disconnecting"][mongoose.connection.readyState] }));

// Archived items for the Milestones (ms), Judgments (jr), Reports (rp) and Down To Earth (dte) tabs
const ARC_SCOPES = ["ms", "jr", "rp", "dte"];
app.get("/api/archive/:scope", wrap(async (req, res) => {
  if (!ARC_SCOPES.includes(req.params.scope)) throw new Error("Unknown scope");
  res.json({ ids: (await Archive.find({ scope: req.params.scope }).select("id -_id").lean()).map(r => r.id) });
}));
app.put("/api/archive/:scope", wrap(async (req, res) => {
  const { scope } = req.params, { id, archived } = req.body || {};
  if (!ARC_SCOPES.includes(scope)) throw new Error("Unknown scope");
  if (typeof id !== "string" || !id || id.length > 200) throw new Error("Bad id");
  if (archived) await Archive.updateOne({ scope, id }, { $setOnInsert: { scope, id } }, { upsert: true });
  else await Archive.deleteOne({ scope, id });
  res.json({ ok: true });
}));

// ?paper=GS2&q=&block=&topic=&year=&marks=&words=&directive=&tag=&status=&bookmarked=1&sort=
app.get("/api/questions", wrap(async (req, res) => {
  const { paper, q, block, topic, section, year, marks, words, directive, tag, status, bookmarked, sort } = req.query;
  const f = {};
  if (paper) f.paper = paper;
  if (q) f.text = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  if (block) f.block = block; if (section) f.section = section; if (topic) f.topic = topic; if (year) f.year = +year;
  if (marks) f.marks = +marks; if (words) f.words = +words; if (directive) f.directive = directive;
  if (tag) f.tags = tag; if (status) f.status = status; if (bookmarked) f.bookmarked = true;
  const order = sort === "oldest" ? { year: 1, qno: 1 } : { year: -1, qno: 1 };
  res.json(await Question.find(f).sort(order).select("-answers").lean());
}));

app.get("/api/questions/:id", wrap(async (req, res) => res.json(await Question.findOne({ qid: req.params.id }).lean())));

app.patch("/api/questions/:id", wrap(async (req, res) => {
  const set = {}; ["bookmarked", "status", "note", "topic", "block"].forEach(k => { if (k in req.body) set[k] = req.body[k]; });
  const doc = await Question.findOneAndUpdate({ qid: req.params.id }, { $set: set }, { new: true, runValidators: true }).select("-answers");
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json(doc);
}));

app.post("/api/questions/:id/answers", wrap(async (req, res) => {
  const { text = "", seconds = 0 } = req.body;
  const words = (text.trim().match(/\S+/g) || []).length;
  const doc = await Question.findOneAndUpdate({ qid: req.params.id }, { $push: { answers: { text, words, seconds } }, $set: { status: "attempted" } }, { new: true });
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json({ saved: true, words });
}));
app.get("/api/questions/:id/answers", wrap(async (req, res) => {
  const d = await Question.findOne({ qid: req.params.id }).select("answers").lean();
  res.json(d ? d.answers.slice().reverse() : []);
}));

// Per-paper analysis, computed live (re-tagging a question updates it)
app.get("/api/analysis", wrap(async (req, res) => {
  const paper = PAPERS.includes(req.query.paper) ? req.query.paper : "GS2";
  const qs = await Question.find({ paper }).select("-answers").lean();
  const st = ["todo", "attempted", "revise", "done"];
  res.json({ paper, ...analyse(qs.map(q => ({ ...q, id: q.qid }))), progress: st.map(s => ({ s, n: qs.filter(q => q.status === s).length })) });
}));

// Syllabus-wise weightage: paper -> subject -> unit, with averages, trend and your study progress
app.get("/api/syllabus", wrap(async (req, res) => {
  const paper = PAPERS.includes(req.query.paper) ? req.query.paper : "GS1";
  const [qs, prog] = await Promise.all([Question.find({ paper }).select("year marks section").lean(), SyllabusProgress.find({ paper }).lean()]);
  res.json(computeSyllabus(paper, qs, Object.fromEntries(prog.map(p => [p.unit, p]))));
}));
app.patch("/api/syllabus/:unit", wrap(async (req, res) => {
  const paper = req.params.unit.split("-")[0];
  if (!PAPERS.includes(paper)) return res.status(404).json({ error: "Unknown unit" });
  const set = { paper }; ["status", "note"].forEach(k => { if (k in req.body) set[k] = req.body[k]; });
  const doc = await SyllabusProgress.findOneAndUpdate({ unit: req.params.unit }, { $set: set }, { new: true, upsert: true, runValidators: true });
  res.json(doc);
}));

// Cross-paper overview (all papers, grouped)
app.get("/api/overview", wrap(async (req, res) => {
  const [all, prog] = await Promise.all([Question.find().select("paper year marks status topic").lean(), SyllabusProgress.find().lean()]);
  res.json(PAPERS.map(p => {
    const r = all.filter(q => q.paper === p), years = [...new Set(r.map(q => q.year))];
    const sy = computeSyllabus(p, [], {});
    const done = r.filter(q => q.status === "done").length, att = r.filter(q => q.status !== "todo").length;
    return { paper: p, ...PAPER_INFO[p], questions: r.length, years: years.length, perYear: years.length ? +(r.length / years.length).toFixed(1) : null, marks: r.reduce((s, q) => s + q.marks, 0), done, attempted: att,
      topics: [...new Set(r.map(q => q.topic))].length, units: sy.unitCount, unitsDone: prog.filter(x => x.paper === p && x.status === "done").length };
  }));
}));

app.get("/api/meta", wrap(async (req, res) => {
  const paper = PAPERS.includes(req.query.paper) ? req.query.paper : "GS2";
  const rows = await Question.find({ paper }).select("block topic section year directive tags marks").lean();
  const u = f => [...new Set(rows.flatMap(r => r[f]))].sort();
  res.json({ blocks: u("block"), sections: u("section"), topics: u("topic"), years: u("year").reverse(), directives: u("directive"), tags: u("tags"), marks: u("marks").map(Number).sort((a, b) => a - b) });
}));

const PORT = process.env.PORT || 3000;
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/upsc_prep").then(async () => {
  console.log("Connected to MongoDB");
  const n = await Question.countDocuments();
  if (n < 1037) console.log(`Only ${n} questions in the DB. Run:  npm run seed`);
  app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
}).catch(e => { console.error("MongoDB connection failed:", e.message); process.exit(1); });
