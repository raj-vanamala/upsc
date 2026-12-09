// Notes show only parts A-C (sections 1-10): drop D (11), E (12-15) and F (Practise)
const fs = require("fs"), p = require("path");
const f = p.join(__dirname, "..", "..", "public/notes.js");
let h = fs.readFileSync(f, "utf8");
const rep = (a, b) => { if (!h.includes(a)) throw new Error("missing: " + a.slice(0, 80)); h = h.replace(a, b); };

// overview cards
rep('      ${think || gs2 ? `<div><b>D · Answer writing</b>Question shape, points framework, model skeleton</div>` : ""}\n', '');
rep('      <div><b>E · Write</b>Way forward, ready intros and conclusions, likely questions</div>\n', '');

// structure(): skip every section numbered 11 or above (keep the sources line)
rep('    const isH = node.nodeType === 1 && node.tagName === "H3" && node.querySelector(".n");',
    '    const isH = node.nodeType === 1 && node.tagName === "H3" && node.querySelector(".n");\n    if (isH) SKIP = +node.querySelector(".n").textContent > MAXSEC;\n    if (SKIP) { if (node.nodeType === 1 && node.classList && node.classList.contains("src")) out.appendChild(node); return; }');
rep('function structure(html) {', 'const MAXSEC = 10; let SKIP = false;\nfunction structure(html) {\n  SKIP = false;');

// no Practise part, no Practise link in the contents panel
rep('     ${pyqs}${pn}', '     ${pn}');
h = h.replace(/<div class="ph">F · Practise<\/div><a href="#" data-t="part-F"><i>›<\/i>PYQs \(\$\{core\.length \+ rel\.length\}\)<\/a>/, '');
fs.writeFileSync(f, h);
console.log(h.includes("F · Practise") ? "WARN: practise link still present" : "patched");
