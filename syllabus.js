// Joins the official syllabus (data/syllabus.json) with PYQ statistics, per paper -> subject -> syllabus unit.
const SYL = require("./data/syllabus.json");
const MAX_MARKS = 250;                       // every paper here (GS I-IV, PSIR I-II) is 250 marks
const r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2);

function trend(recent, earlier, years) {
  if (years < 2) return "–";
  const r = recent.count / Math.min(5, years), e = years > 5 ? earlier.count / (years - 5) : null;
  if (e === null) return "–";
  if (r > e * 1.25 + 0.05) return "up";
  if (r < e * 0.75 - 0.05) return "down";
  return "flat";
}

function computeSyllabus(paper, qs, progress = {}) {
  const S = SYL[paper];
  if (!S) return null;
  const years = [...new Set(qs.map(q => q.year))].sort((a, b) => a - b);
  const Y = years.length, maxY = years[Y - 1], total = qs.reduce((s, q) => s + q.marks, 0);
  const bySection = {};
  qs.forEach(q => (bySection[q.section] = bySection[q.section] || []).push(q));
  const seen = new Set();
  const subjects = S.subjects.map(sub => {
    const units = sub.units.map(u => {
      const rows = u.sections.flatMap(s => (seen.add(s), bySection[s] || []));
      const marks = rows.reduce((s, q) => s + q.marks, 0);
      const rec = rows.filter(q => q.year > maxY - 5), old = rows.filter(q => q.year <= maxY - 5);
      const recY = Math.min(5, Y);
      const yc = {}; rows.forEach(q => (yc[q.year] = (yc[q.year] || 0) + 1));
      const p = progress[u.id] || {};
      return { id: u.id, title: u.title, syllabus: u.syllabus, section: u.sections[0], ref: u.ref || "",
        questions: rows.length, marks,
        perYear: Y ? r2(rows.length / Y) : null,                 // avg number of questions per paper
        marksPerYear: Y ? r1(marks / Y) : null,                  // avg marks per paper
        sharePct: total ? r1(100 * marks / total) : null,        // share of all marks
        recentPerYear: Y ? r2(rec.length / recY) : null,
        recentMarksPerYear: Y ? r1(rec.reduce((s, q) => s + q.marks, 0) / recY) : null,
        yearsAsked: Object.keys(yc).length, lastAsked: rows.length ? Math.max(...rows.map(q => q.year)) : null,
        trend: trend({ count: rec.length }, { count: old.length }, Y), yearCounts: yc,
        status: p.status || "todo", note: p.note || "" };
    });
    const q = units.reduce((s, u) => s + u.questions, 0), m = units.reduce((s, u) => s + u.marks, 0);
    const rq = units.reduce((s, u) => s + (u.recentPerYear || 0), 0), rm = units.reduce((s, u) => s + (u.recentMarksPerYear || 0), 0);
    return { name: sub.name, questions: q, marks: m,
      perYear: Y ? r1(q / Y) : null, marksPerYear: Y ? r1(m / Y) : null, sharePct: total ? r1(100 * m / total) : null,
      recentPerYear: Y ? r1(rq) : null, recentMarksPerYear: Y ? r1(rm) : null,
      unitsDone: units.filter(u => u.status === "done").length, units };
  });
  const unmapped = Object.keys(bySection).filter(s => !seen.has(s)).map(s => ({ section: s, questions: bySection[s].length }));
  return { paper, title: S.title, theme: S.theme, intro: S.intro, group: S.group, maxMarks: MAX_MARKS,
    totals: { questions: qs.length, years: Y, from: years[0] || null, to: maxY || null, marks: total, perYear: Y ? r1(qs.length / Y) : null },
    subjects, unmapped, unitCount: subjects.reduce((s, x) => s + x.units.length, 0) };
}
const PAPER_INFO = Object.fromEntries(Object.entries(SYL).map(([k, v]) => [k, { title: v.title, theme: v.theme, group: v.group }]));
module.exports = { computeSyllabus, PAPER_INFO, SYL };
