// Paper view: Overview (merged weightage + dashboard) · Notes · PYQs
const fs = require("fs"), p = require("path");
const f = p.join(__dirname, "..", "..", "public/index.html");
let h = fs.readFileSync(f, "utf8");
const rep = (a, b) => { if (!h.includes(a)) throw new Error("missing: " + a.slice(0, 80)); h = h.replace(a, b); };

// replace the old sylView with the new overview
const a = h.indexOf("function sylView(){"), b = h.indexOf("function unitRow(");
if (a < 0 || b < a) throw new Error("sylView bounds");
h = h.slice(0, a) + fs.readFileSync(p.join(__dirname, "overview_view.js"), "utf8") + "\n" + h.slice(b);

// tabs
rep('const TABS=[["syl","Syllabus weightage"],["dash","Dashboard"],["bank","PYQ bank"],["notes","Notes"]];',
    'const TABS=[["syl","Overview"],["notes","Notes"],["bank","PYQs"]];');
// dashboard folded into overview
rep('function show(t){if(t==="prac"||t==="prio")t="syl";', 'function show(t){if(t==="prac"||t==="prio"||t==="dash")t="syl";');
// css
rep('.tabs{display:flex;', `.ov-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.ov-k>div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px}.ov-k b{display:block;font-size:1.5rem;line-height:1.2}.ov-k span{color:var(--mut);font-size:.82rem}
.ov-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:8px}.ov-h h3{margin:0}
.ov-sub{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:6px 18px;margin-top:12px}
.ov-sub>div{display:flex;align-items:center;gap:8px;font-size:.86rem}.ov-sub>div>i{width:10px;height:10px;border-radius:3px;flex:none}.ov-sub b{flex:1}
.ov-t td{vertical-align:middle}.ov-go{white-space:nowrap}.ov-go .btn{padding:4px 9px;font-size:.78rem;margin:2px 4px 2px 0}
.tr-up{color:var(--ok)}.tr-down{color:var(--bad)}.tr-flat{color:var(--mut)}
.tabs{display:flex;`);
fs.writeFileSync(f, h);
console.log("patched");
