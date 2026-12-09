// Pure statistics over an array of question objects (one paper at a time).
const STOP = new Set(("the of and to in a is for are by as on with that this it its be or an at from which has have their can not but into more than also these been such may how what why who whom " +
  "india indian discuss examine explain comment critically evaluate analyse analyze highlight elucidate view light context statement following give reasons answer suggest measures " +
  "role between has been will would should could does do any all some other various recent recently present provide way while however both through most many only over under made make being " +
  "there those them they were when where whether very upon within without among against across after before during each per well much one two like state states government your you what whether " +
  "would what which also such into their these those about because being between often every without within suitable examples example illustrate words answer").split(/\s+/));

function analyse(qs) {
  if (!qs.length) return { totals: { questions: 0 } };
  const years = [...new Set(qs.map(q => q.year))].sort((a, b) => a - b);
  const maxY = years[years.length - 1];
  const totalMarks = qs.reduce((s, q) => s + q.marks, 0);
  const blocks = [...new Set(qs.map(q => q.block))];
  const inc = (o, k, v = 1) => (o[k] = (o[k] || 0) + v);

  const byYear = years.map(y => {
    const r = qs.filter(q => q.year === y);
    const row = { year: y, count: r.length, marks: r.reduce((s, q) => s + q.marks, 0), blocks: {}, blockMarks: {} };
    r.forEach(q => { inc(row.blocks, q.block); inc(row.blockMarks, q.block, q.marks); });
    return row;
  });

  const blockSummary = blocks.map(b => {
    const r = qs.filter(q => q.block === b);
    const marks = r.reduce((s, q) => s + q.marks, 0);
    return { block: b, count: r.length, marks, perYear: +(r.length / years.length).toFixed(1),
      recentPerYear: +(r.filter(q => q.year > maxY - 5).length / 5).toFixed(1), shareMarks: +(100 * marks / totalMarks).toFixed(1) };
  }).sort((a, b) => b.marks - a.marks);

  const topics = {};
  qs.forEach(q => {
    const t = topics[q.topic] || (topics[q.topic] = { topic: q.topic, block: q.block, count: 0, marks: 0, years: new Set(), score: 0, recent5: 0, last: 0, yearCounts: {} });
    t.count++; t.marks += q.marks; t.years.add(q.year); t.last = Math.max(t.last, q.year); inc(t.yearCounts, q.year);
    t.score += (q.marks / 10) * Math.pow(0.85, maxY - q.year);
    if (q.year > maxY - 5) t.recent5++;
  });
  const topicList = Object.values(topics).map(t => ({ ...t, years: [...t.years].sort(), yearsHit: t.years.size,
    hitRate: Math.round(100 * t.years.size / years.length), score: +t.score.toFixed(2), gap: maxY - t.last }))
    .sort((a, b) => b.score - a.score);
  topicList.forEach((t, i) => {
    const pct = i / topicList.length;
    t.tier = pct < 0.25 ? 'A' : pct < 0.65 ? 'B' : 'C';
    t.flag = (t.count >= 5 && t.gap >= 3) ? 'Regular topic, quiet for ' + t.gap + ' yrs' : (t.recent5 >= 3 ? 'Hot: ' + t.recent5 + ' Qs in last 5 yrs' : '');
  });

  const dist = fn => { const o = {}; qs.forEach(q => { const k = fn(q); if (k) (Array.isArray(k) ? k : [k]).forEach(x => inc(o, x)); });
    return Object.entries(o).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v); };
  const kw = rows => { const o = {}; rows.forEach(q => (q.text.toLowerCase().match(/[a-z][a-z\-]{3,}/g) || []).forEach(w => { if (!STOP.has(w)) inc(o, w); }));
    return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => ({ k, v })); };
  const share = tag => byYear.map(r => { const rows = qs.filter(q => q.year === r.year); return { year: r.year, pct: Math.round(100 * rows.filter(q => (q.tags || []).includes(tag)).length / rows.length) }; });

  // layout: which block shows up at which question number (recent pattern, last 8 years)
  const layout = {};
  qs.filter(q => q.year > maxY - 8 && q.part !== 'B').forEach(q => { const o = layout[q.qno] || (layout[q.qno] = {}); inc(o, q.block); });
  const layoutRows = Object.keys(layout).map(Number).sort((a, b) => a - b).map(n => {
    const e = Object.entries(layout[n]).sort((a, b) => b[1] - a[1]); const tot = e.reduce((s, x) => s + x[1], 0);
    return { qno: n, top: e[0][0], pct: Math.round(100 * e[0][1] / tot), n: tot };
  });

  return {
    totals: { questions: qs.length, years: years.length, from: years[0], to: maxY, marks: totalMarks },
    byYear, blockSummary, topics: topicList, layout: layoutRows,
    marksDist: dist(q => q.marks + 'M'), wordsDist: dist(q => q.words + 'W'),
    directives: dist(q => q.directive), tags: dist(q => q.tags),
    keywords: { all: kw(qs), recent: kw(qs.filter(q => q.year > maxY - 5)) },
    currentLinkedByYear: share('Current-linked'),
  };
}
module.exports = { analyse };
