const fs=require("fs");const R=(f,pairs)=>{let s=fs.readFileSync(f,"utf8");for(const [a,b,all] of pairs){if(!s.includes(a))throw new Error(f+" missing "+a);s=all?s.split(a).join(b):s.replace(a,b)}fs.writeFileSync(f,s)};
R("public/notes.js",[
[".nt .dim b{display:block;font-size:.86rem;margin-bottom:3px}",".nt .dim>b{display:block;font-size:.86rem;margin-bottom:3px}"],
[".nt .syl{",".nt .nsyl{"],
[".nt svg .bar{fill:var(--acc)}.nt svg .bar2{fill:var(--warn)}",".nt svg .nbar{fill:var(--acc)}.nt svg .nbar2{fill:var(--warn)}"],
[".nt figure svg{max-width:100%;height:auto}",".nt figure svg{max-width:100%;height:auto}.nt figure svg.sm{max-width:560px}"]]);
for(const f of ["public/notes/gs3/msp-buffer.html","public/notes/gs3/irrigation.html"]){R(f,[['<div class="syl">','<div class="nsyl">'],['class="bar2"','class="nbar2"',1],['class="bar"','class="nbar"',1]]);}
R("public/notes/gs3/msp-buffer.html",[
['<text x="20" y="150" font-size="11" class="mut">Leak points: low reach of procurement (~6% of farmers),</text><text x="20" y="166" font-size="11" class="mut">CAP storage losses, carrying cost of excess stocks,</text><text x="20" y="182" font-size="11" class="mut">rice–wheat bias that distorts cropping and water use.</text>',
 '<text x="12" y="150" font-size="11" font-weight="700" fill="var(--bad)">Leak points</text><text x="12" y="167" font-size="11" class="mut">• only ~6% of farmers reached</text><text x="12" y="183" font-size="11" class="mut">• CAP storage losses</text><text x="12" y="199" font-size="11" class="mut">• carrying cost of excess</text><text x="12" y="215" font-size="11" class="mut">• rice–wheat bias (water, diet)</text>'],
['<svg viewBox="0 0 520 250" role="img"','<svg class="sm" viewBox="0 0 520 250" role="img"']]);
R("public/notes/gs3/irrigation.html",[['<svg viewBox="0 0 560 170" role="img"','<svg class="sm" viewBox="0 0 560 170" role="img"']]);
console.log("ok");
