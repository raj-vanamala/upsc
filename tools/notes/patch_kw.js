// Keywords become a per-paper tab; deep link #paper=GS1
const fs = require("fs"), p = require("path"); const R = p.join(__dirname, "..", "..", "public");
const NL = String.fromCharCode(10), CRLF = String.fromCharCode(13) + NL;
let f, h;
const rep = (a, b) => {
  if (!h.includes(a) && h.includes(a.split(NL).join(CRLF))) { a = a.split(NL).join(CRLF); b = b.split(NL).join(CRLF); }
  if (!h.includes(a)) throw new Error("missing: " + a.slice(0, 80)); h = h.replace(a, b);
};
f = p.join(R, "keywords.js"); h = fs.readFileSync(f, "utf8");
rep("  render();" + NL + "  if (ho) kwOpen", '  if (typeof P !== "undefined" && PAPERS.includes(P) && K.paper !== P) { K.paper = P; K.subject = ""; K.unit = ""; K.more = {}; }' + NL + "  render();" + NL + "  if (ho) kwOpen");
rep(`   <select onchange="kwSet('paper',this.value)">\${o("", "All papers", K.paper)}\${o("GS", "GS1–GS4 only", K.paper)}\${o("PSIR", "PSIR I + II", K.paper)}\${PAPERS.map(p => o(p, PL(p), K.paper)).join("")}</select>` + NL, "");
rep("${K.paper || K.subject ||", "${K.subject ||");
rep('window.kwReset = () => { Object.assign(K, { paper: "", subject:', 'window.kwReset = () => { Object.assign(K, { subject:');
fs.writeFileSync(f, h);

f = p.join(R, "index.html"); h = fs.readFileSync(f, "utf8");
rep('const TABS=[["syl","Overview"],["notes","Notes"],["bank","PYQs"]];', 'const TABS=[["syl","Overview"],["notes","Notes"],["bank","PYQs"],["kw","Keywords"]];');
rep('if(location.hash.startsWith("#keywords")){if(P==="PRE")P="GS2";TAB="kw"}', 'if(location.hash.startsWith("#keywords")){if(P==="PRE")P="GS2";TAB="kw"}' + NL + '{const hp=location.hash.match(/^#paper=(\\w+)/);if(hp){P=hp[1];TAB="syl"}}');
rep("`<div class=\"grp\">Mains · Keywords</div><button class=\"nav ${TAB===\"kw\"?\"on\":\"\"}\" onclick=\"show('kw')\"><b>Keywords</b><span>GS, Essay, PSIR · year / subject / syllabus</span></button>`+", "");
rep('<button class="nav ${o.paper===P&&TAB!=="over"&&TAB!=="kw"?"on":""}"', '<button class="nav ${o.paper===P&&TAB!=="over"?"on":""}"');
rep('if(TAB==="kw"){$("#ttl").textContent="Mains Keywords · GS1–GS4, Essay, PSIR";$("#sub").textContent="Every concept, case, scheme, body, Act and organisation asked in Mains, by year, subject and syllabus point";$("#tabs").classList.add("hide");return}', "");
rep('if(TAB==="over"||TAB==="kw"||', 'if(TAB==="over"||');
fs.writeFileSync(f, h); console.log("patched");
