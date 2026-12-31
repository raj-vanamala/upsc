const mongoose = require("mongoose");
const questionSchema = new mongoose.Schema({
  qid: { type: String, unique: true },          // e.g. GS2-2024-Q3
  paper: String,                                 // GS1-GS4 | PSIR1 | PSIR2
  year: Number, qno: Number, marks: Number, words: Number,
  part: String,                                  // A, or B for GS4 case studies
  section: String,                               // heading used in the source PDF
  block: String,                                 // subject block within the paper
  topic: String,                                 // editable tag
  directive: String, tags: [String], text: String,
  bookmarked: { type: Boolean, default: false },
  status: { type: String, enum: ["todo", "attempted", "revise", "done"], default: "todo" },
  note: { type: String, default: "" },
  answers: [{ text: String, words: Number, seconds: Number, at: { type: Date, default: Date.now } }],
});
const progressSchema = new mongoose.Schema({
  unit: { type: String, unique: true },          // syllabus unit id, e.g. GS2-U05
  paper: String,
  status: { type: String, enum: ["todo", "reading", "done", "revised"], default: "todo" },
  note: { type: String, default: "" },
});
// ---------- Prelims (objective MCQs) ----------
const prelimsQuestionSchema = new mongoose.Schema({
  qid: { type: String, unique: true },          // e.g. POL-U2-014
  subject: String, unit: String, theme: String,  // Polity -> book unit -> topic/theme (theme is editable)
  exam: String, examTag: String, year: Number, n: Number,
  stem: String, options: { a: String, b: String, c: String, d: String },
  answer: String, explanation: String,
  pattern: mongoose.Schema.Types.Mixed,          // automatic framing analysis (question type, elimination, qualifiers)
  analysis: mongoose.Schema.Types.Mixed,         // hand-written trap analysis {trap, concept, approach, tip, difficulty}
  needsReview: Boolean,
  dropped: Boolean,                              // dropped by UPSC in the official key: shown, never scored
  // your data (kept across re-seeds)
  bookmarked: { type: Boolean, default: false },
  note: { type: String, default: "" },
  stats: { attempts: { type: Number, default: 0 }, correct: { type: Number, default: 0 }, wrong: { type: Number, default: 0 }, skipped: { type: Number, default: 0 }, last: { type: String, default: "" }, lastAt: Date },
});
const prelimsTestSchema = new mongoose.Schema({
  title: String, filters: mongoose.Schema.Types.Mixed, qids: [String],
  minutes: Number, marking: { right: { type: Number, default: 2 }, wrong: { type: Number, default: -0.66 } },
  createdAt: { type: Date, default: Date.now }, submittedAt: Date, seconds: Number,
  responses: mongoose.Schema.Types.Mixed,        // { qid: { ans: "a"|null, flag: bool, secs: n } }
  result: mongoose.Schema.Types.Mixed,           // score summary
});
const archiveSchema = new mongoose.Schema({ scope: { type: String, required: true }, id: { type: String, required: true }, at: { type: Date, default: Date.now } });
archiveSchema.index({ scope: 1, id: 1 }, { unique: true });
module.exports = { Archive: mongoose.model("Archive", archiveSchema), Question: mongoose.model("Question", questionSchema), SyllabusProgress: mongoose.model("SyllabusProgress", progressSchema),
  PrelimsQuestion: mongoose.model("PrelimsQuestion", prelimsQuestionSchema), PrelimsTest: mongoose.model("PrelimsTest", prelimsTestSchema) };
