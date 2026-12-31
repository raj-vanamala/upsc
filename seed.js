// Loads data/gs1..gs4.json into MongoDB. Safe to re-run: keeps your notes, bookmarks, status, attempts and any topic edits.
require("dotenv").config();
const mongoose = require("mongoose");
const { Question, PrelimsQuestion } = require("./models");
(async () => {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/upsc_prep");
  // v1 stored GS2 as "2024-Q3"; move those records to the new id format so your notes carry over
  const old = await Question.find({ qid: /^\d{4}-Q/ }).select("qid").lean();
  for (const o of old) await Question.updateOne({ _id: o._id }, { $set: { qid: "GS2-" + o.qid } });
  let added = 0, refreshed = 0;
  for (const p of ["gs1", "gs2", "gs3", "gs4", "essay", "psir1", "psir2"]) {
    let data; try { data = require(`./data/${p}.json`); } catch (e) { console.log(`(no data/${p}.json yet, skipping)`); continue; }
    const ops = data.map(q => ({ updateOne: { filter: { qid: q.qid },
      update: { $set: { paper: q.paper, year: q.year, qno: q.qno, marks: q.marks, words: q.words, part: q.part, section: q.section, block: q.block, directive: q.directive, tags: q.tags, text: q.text },
                $setOnInsert: { topic: q.topic } }, upsert: true } }));
    const r = await Question.bulkWrite(ops); added += r.upsertedCount; refreshed += r.modifiedCount;
  }
  console.log(`Seeded: ${added} new, ${refreshed} refreshed. Total in DB: ${await Question.countDocuments()}`);
  // Prelims MCQs: data/prelims/*.json. Keeps your bookmarks, notes, stats and theme edits.
  const fs = require("fs"), path = require("path"), dir = path.join(__dirname, "data", "prelims");
  let pAdded = 0, pRefreshed = 0;
  for (const f of (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter(f => f.endsWith(".json"))) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    const ops = data.map(q => ({ updateOne: { filter: { qid: q.qid }, upsert: true, update: {
      $set: { subject: q.subject, unit: q.unit, exam: q.exam, examTag: q.examTag, year: q.year, n: q.n, stem: q.stem, options: q.options,
              answer: q.answer, explanation: q.explanation, pattern: q.pattern, analysis: q.analysis || null, needsReview: q.needsReview, dropped: !!q.dropped, theme: q.theme } } } }));
    const r = await PrelimsQuestion.bulkWrite(ops); pAdded += r.upsertedCount; pRefreshed += r.modifiedCount;
    const keep = data.map(q => q.qid), prefix = data[0] && data[0].qid.split("-")[0];
    if (prefix) await PrelimsQuestion.deleteMany({ qid: { $regex: "^" + prefix + "-", $nin: keep } });   // drop questions removed from this file
  }
  console.log(`Prelims: ${pAdded} new, ${pRefreshed} refreshed. Total prelims MCQs: ${await PrelimsQuestion.countDocuments()}`);
  await mongoose.disconnect();
})().catch(e => { console.error("Seed failed:", e.message); process.exit(1); });
