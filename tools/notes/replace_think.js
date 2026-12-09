// Replace section 11 in each note with the simplified version
const fs = require("fs"), p = require("path");
const R = p.join(__dirname, "..", "..");
for (const [note, src] of [["msp-buffer", "think_msp.html"], ["irrigation", "think_irr.html"]]) {
  const f = p.join(R, "public/notes/gs3", note + ".html");
  let h = fs.readFileSync(f, "utf8");
  const a = h.indexOf('<h3><span class="n">11</span>'), b = h.indexOf('<h3><span class="n">12</span>');
  if (a < 0 || b < a) throw new Error("markers not found in " + note);
  h = h.slice(0, a) + fs.readFileSync(p.join(__dirname, src), "utf8").trim() + "\n\n" + h.slice(b);
  fs.writeFileSync(f, h);
  console.log("ok", note);
}
const nj = p.join(R, "public/notes.js");
let j = fs.readFileSync(nj, "utf8");
j = j.replace('t: "Think fast", d: "Where to start, which dimensions, which skeleton: decided in 60 seconds"', 't: "How to think", d: "4 simple steps before you write: Read, Match, Fill, Finish"')
     .replace("<div><b>D · Think fast</b>Where to start, a dimension mnemonic, the question archetypes, a 60-second routine</div>", "<div><b>D · How to think</b>4 simple steps in 1 minute: Read, Match, Fill, Finish</div>");
fs.writeFileSync(nj, j);
console.log("notes.js", j.includes("How to think") ? "ok" : "NOT CHANGED");
