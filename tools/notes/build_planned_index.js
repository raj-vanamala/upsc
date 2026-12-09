// Add planned (not yet written) topic maps for GS1, GS4, PSIR1, PSIR2 and the non-agriculture part of GS3.
// Topics = question topics from the PYQ database, grouped by subject and syllabus unit. Existing topics/status are kept.
const fs = require("fs"), p = require("path"), http = require("http");
const IX = p.join(__dirname, "..", "..", "public/data/notes_index.json");
const get = u => new Promise((ok, no) => http.get("http://localhost:3000" + u, r => { let s = ""; r.on("data", d => s += d); r.on("end", () => { try { ok(JSON.parse(s)); } catch (e) { no(e); } }); }).on("error", no));
const slug = s => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const AGRI = new Set(["Agriculture & Cropping Patterns", "Farm Subsidies, MSP & PDS", "Food Processing Industries", "Land Reforms"]);

(async () => {
  const idx = JSON.parse(fs.readFileSync(IX, "utf8"));
  for (const paper of ["GS1", "GS3", "GS4", "PSIR1", "PSIR2", "ESSAY"]) {
    const [sy, qs] = await Promise.all([get("/api/syllabus?paper=" + paper), get("/api/questions?paper=" + paper)]);
    let P = idx.papers.find(x => x.paper === paper); if (!P) { P = { paper, subjects: [] }; idx.papers.push(P); }
    const have = new Set(P.subjects.flatMap(s => s.themes.flatMap(t => t.topics.map(x => x.id))));
    for (const s of sy.subjects) {
      const units = s.units.filter(u => !(paper === "GS3" && AGRI.has(u.section)));
      if (!units.length) continue;
      if (P.subjects.some(x => x.name === s.name)) continue;            // keep anything already curated
      const themes = units.map((u, i) => {
        const inU = qs.filter(q => q.section === u.section), byT = {};
        inU.forEach(q => (byT[q.topic] = byT[q.topic] || []).push(q));
        const topics = Object.entries(byT).sort((a, b) => b[1].length - a[1].length).map(([t, arr]) => {
          let id = slug(paper + "-" + t); while (have.has(id)) id += "-x"; have.add(id);
          return { id, title: t === u.section ? u.title : t, units: [], status: "planned", pyqs: arr.sort((a, b) => b.year - a.year || a.qid.localeCompare(b.qid)).map(q => q.qid), rel: [] };
        });
        return { title: `${L[i]}. ${u.title}`, topics };
      }).filter(t => t.topics.length);
      const n = themes.reduce((a, t) => a + t.topics.reduce((b, x) => b + x.pyqs.length, 0), 0);
      const yrs = sy.totals.years || 14;
      P.subjects.push({ name: s.name, units: [], about: `${n} PYQs, ${sy.totals.from}-${sy.totals.to}, about ${(n / yrs).toFixed(1)} questions per paper. Notes planned.`, themes });
    }
    const all = P.subjects.flatMap(s => s.themes.flatMap(t => t.topics));
    console.log(paper, "subjects", P.subjects.length, "topics", all.length, "written", all.filter(t => t.status === "done").length);
  }
  idx.updated = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(IX, JSON.stringify(idx, null, 1));
})();
