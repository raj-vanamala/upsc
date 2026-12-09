const fs = require("fs"), p = require("path");
const f = p.join(__dirname, "..", "..", "public/keywords.js");
const NL = String.fromCharCode(10), CRLF = String.fromCharCode(13) + NL;
let h = fs.readFileSync(f, "utf8");
const rep = (a, b) => {
  if (!h.includes(a) && h.includes(a.split(NL).join(CRLF))) { a = a.split(NL).join(CRLF); b = b.split(NL).join(CRLF); }
  if (!h.includes(a)) throw new Error("missing: " + a.slice(0, 80)); h = h.replace(a, b);
};
// default view + fewer views
rep('const K = { view: "pat",', 'const K = { view: "plan",');
rep('const VIEWS = [["pat", "Patterns & priorities"], ["year", "Year-wise"], ["subj", "Subject-wise"], ["syl", "Syllabus-wise"], ["type", "By type"], ["all", "All keywords (table)"]];',
    'const VIEWS = [["plan", "Prep plan"], ["pat", "Patterns"], ["year", "Year-wise"], ["syl", "Syllabus-wise"], ["all", "Table"]];');
rep('const body = { pat: vPat, year: vYear, subj: vSubj, syl: vSyl, type: vType, all: vAll }[K.view](E);',
    'if (!VIEWS.some(v => v[0] === K.view)) K.view = "plan";\n  const body = { plan: vPlan, pat: vPat, year: vYear, subj: vSubj, syl: vSyl, type: vType, all: vAll }[K.view](E);');
// notes index loaded with the keyword data
rep('  try { await loadD(); }', '  try { await loadD(); await loadNotes(); }');
// plan code before the patterns view
rep('/* ---------- Patterns & priorities ---------- */', fs.readFileSync(p.join(__dirname, "kw_plan.txt"), "utf8") + NL + '/* ---------- Patterns & priorities ---------- */');
// detail panel: notes link + ready toggle
rep('   <div>${S ? tagH(S) : ""}</div>',
    '   <div>${S ? tagH(S) : ""}</div>' + NL + '   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${(() => { const nt = noteFor({ q: all.map(([id]) => id) }); return nt ? `<button class="btn" onclick="kwNote(\'${nt.id}\')">📘 Open notes: ${esc(short(nt.title))}${nt.done ? "" : " (planned)"}</button>` : ""; })()}<button class="btn g" id="kwrd-${eid}" onclick="kwReady(\'${eid}\')">${RDY()[eid] ? "✓ Ready" : "Mark ready"}</button></div>');
// css
rep('.kw-note{', `.kw-how{border-left:4px solid var(--acc);margin-bottom:4px}.kw-how ol{margin:6px 0 0;padding-left:20px}.kw-how li{margin:4px 0;line-height:1.5;font-size:.9rem}
.kw-tier{border-top:4px solid var(--c)}.kw-th{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:8px}.kw-th h3{margin:0;color:var(--c)}.kw-th h3 small{color:var(--mut);font-weight:400;font-size:.8rem}.kw-th p{margin:2px 0 0;color:var(--mut);font-size:.84rem}
.kw-tp{min-width:180px;font-size:.82rem;color:var(--mut);text-align:right}.kw-tp b{color:var(--text)}.kw-pr{height:6px;background:var(--line);border-radius:4px;margin-top:4px;overflow:hidden}.kw-pr i{display:block;height:100%}
.kw-plan td{vertical-align:middle}.kw-plan tr.rd td{background:color-mix(in srgb,var(--ok) 7%,transparent)}.kw-go{padding:3px 9px;font-size:.76rem;margin:2px 4px 2px 0}
.kw-tick{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:3px 10px;cursor:pointer;font-size:.8rem;color:var(--mut)}.kw-tick.on{background:var(--ok);border-color:var(--ok);color:#fff}
.kw-pair{display:inline-flex;align-items:center;gap:2px;margin:0 12px 8px 0;color:var(--mut)}.kw-pair .kw-chip{margin:0 2px}.kw-pair small{margin-left:4px;font-weight:600}
.kw-note{`);
fs.writeFileSync(f, h); console.log("patched");
