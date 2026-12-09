// Wires the "Mains · Answer Structure" section (public/answers.js, TAB "ans", #structure) into public/index.html.
// Idempotent: exits if already patched. Backup: tools/answer_structure/index.html.bak
const fs = require("fs"), f = __dirname + "/../../public/index.html"; let s = fs.readFileSync(f, "utf8");
if (s.includes('src="answers.js"')) { console.log("already patched"); process.exit(0); }
fs.writeFileSync(__dirname + "/index.html.bak", s);
const rep = (a, b, all) => { if (!s.includes(a)) throw new Error("missing: " + a.slice(0, 70)); s = all ? s.split(a).join(b) : s.replace(a, b); };
rep(`<section id="notes" class="hide"></section>`, `<section id="notes" class="hide"></section><section id="ans" class="hide"></section>`);
rep(`<script src="notes.js" defer></script>`, `<script src="notes.js" defer></script>\n<script src="answers.js" defer></script>`);
rep(`const SECTIONS=["syl","dash","prio","bank","prac","over","kw","notes"];`, `const SECTIONS=["syl","dash","prio","bank","prac","over","kw","notes","ans"];`);
rep(`if(location.hash.startsWith("#notes")){if(P==="PRE")P="GS3";TAB="notes"}`, `if(location.hash.startsWith("#notes")){if(P==="PRE")P="GS3";TAB="notes"}\nif(location.hash.startsWith("#structure")){if(P==="PRE")P="GS2";TAB="ans"}`);
rep(`TAB!=="notes"?"on":""`, `TAB!=="notes"&&TAB!=="ans"?"on":""`, true);
rep(`<span>Topic notes · multidimensional</span></button>\``, `<span>Topic notes · multidimensional</span></button>\`+\n \`<div class="grp">Mains · Answer Structure</div><button class="nav \${TAB==="ans"?"on":""}" onclick="show('ans')"><b>GS2 Structure</b><span>Question shapes · topic frameworks · drill</span></button>\``);
rep(`function head(){if(TAB==="notes"){`, `function head(){if(TAB==="ans"){$("#ttl").textContent="GS2 Answer Structure";$("#sub").textContent="Read the question, match its shape, fill with the topic framework, finish with a value line";$("#tabs").classList.add("hide");return}if(TAB==="notes"){`);
rep(`function show(t){if(P==="PRE"&&t!=="over"&&t!=="kw"&&t!=="notes"){`, `function show(t){if(P==="PRE"&&t!=="over"&&t!=="kw"&&t!=="notes"&&t!=="ans"){`);
rep(`if(t==="notes")notesView()}`, `if(t==="notes")notesView();if(t==="ans")ansView()}`);
rep(`if(TAB==="over"||TAB==="kw"||TAB==="notes")TAB="syl";await load()`, `if(TAB==="over"||TAB==="kw"||TAB==="notes"||TAB==="ans")TAB="syl";await load()`);
fs.writeFileSync(f, s); console.log("ok");
