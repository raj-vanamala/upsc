// usage: node tools/notes/build_note.js tools/notes/src/FILE.txt  -> writes public/notes/<paper>/<id>.html and marks done
// format: "@@ id | title | lede" · "syl: .." · "## n Title" · "| a | b |" table (first row = header) · "[Card]" + "- bullet" cards
//         "> box" · "! warning box" · "flow: a -> b -> c :: caption" · "src: .." · **bold**
const fs=require("fs"),p=require("path"),cp=require("child_process");const root=p.join(__dirname,"..","..");
const ix=require(p.join(root,"public/data/notes_index.json"));
const md=s=>s.replace(/&(?![a-z#]+;)/g,"&amp;").replace(/<(?!\/?(b|i|br)>)/g,"&lt;").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
function flow(l){const [chain,cap=""]=l.split("::");const st=chain.split("->").map(s=>s.trim());const W=760,per=Math.min(4,st.length),bw=(W-(per-1)*26)/per,bh=70,rows=Math.ceil(st.length/per);
 const wrap=t=>{const m=Math.floor(bw/7),o=[""];t.split(" ").forEach(w=>{if((o[o.length-1]+" "+w).trim().length>m&&o[o.length-1])o.push(w);else o[o.length-1]=(o[o.length-1]+" "+w).trim()});return o.slice(0,4)};
 let g="";st.forEach((s,i)=>{const x=(i%per)*(bw+26),y=Math.floor(i/per)*(bh+24)+4,ls=wrap(s);
  g+=`<rect class="${i===st.length-1?"ac":"bx"}" x="${x}" y="${y}" width="${bw}" height="${bh}" rx="9"/>`+ls.map((t,j)=>`<text x="${x+bw/2}" y="${y+bh/2+4+(j-(ls.length-1)/2)*15}" text-anchor="middle" font-size="12">${md(t)}</text>`).join("");
  if(i<st.length-1)g+=(i%per<per-1)?`<text x="${x+bw+13}" y="${y+bh/2+6}" text-anchor="middle" font-size="18" class="mut">→</text>`:`<text x="${W/2}" y="${y+bh+18}" text-anchor="middle" font-size="15" class="mut">↓</text>`});
 return `<figure><svg viewBox="-2 0 ${W+4} ${rows*(bh+24)}" role="img" aria-label="${md(cap.trim())}">${g}</svg><figcaption>${md(cap.trim())}</figcaption></figure>`}
const done={};
for(const raw of fs.readFileSync(process.argv[2],"utf8").split(/^@@ /m).slice(1)){
 const L=raw.split(/\r?\n/);const [id,title,lede]=L.shift().split("|").map(s=>s.trim());
 const paper=ix.papers.find(P=>P.subjects.some(s=>s.themes.some(t=>t.topics.some(x=>x.id===id))))?.paper;if(!paper)throw new Error("unknown id "+id);
 let h=`<h2>${md(title)}</h2>\n<p class="lede">${paper} · ${md(lede)}</p>\n`,tb=[],cards=[],ul=[];
 const fl=()=>{if(tb.length){h+="<table>"+tb.map((r,i)=>"<tr>"+r.map(c=>i?`<td>${md(c)}</td>`:`<th>${md(c)}</th>`).join("")+"</tr>").join("")+"</table>\n";tb=[]}
  if(cards.length){h+=`<div class="${cards.length%3===0?"g3":"g2"}">`+cards.map((c,i)=>`<div class="dim" style="--c:var(--c${i%6})"><b>${md(c.t)}</b><ul>${c.li.map(x=>`<li>${md(x)}</li>`).join("")}</ul></div>`).join("")+"</div>\n";cards=[]}
  if(ul.length){h+="<ul>"+ul.map(x=>`<li>${md(x)}</li>`).join("")+"</ul>\n";ul=[]}};
 for(const l of L){if(!l.trim())continue;let m;
  if(l.startsWith("|")){if(cards.length||ul.length)fl();tb.push(l.replace(/^\||\|\s*$/g,"").split("|").map(s=>s.trim()))}
  else if((m=l.match(/^\[(.+)\]$/))){if(tb.length||ul.length)fl();cards.push({t:m[1],li:[]})}
  else if(l.startsWith("- ")){if(cards.length)cards[cards.length-1].li.push(l.slice(2));else{if(tb.length)fl();ul.push(l.slice(2))}}
  else{fl();if(l.startsWith("syl: "))h+=`<div class="nsyl"><b>Syllabus:</b> ${md(l.slice(5))}</div>\n`;
   else if((m=l.match(/^## (\d+) (.+)$/)))h+=`\n<h3><span class="n">${m[1]}</span> ${md(m[2])}</h3>\n`;
   else if(l.startsWith("> "))h+=`<div class="box">${md(l.slice(2))}</div>\n`;
   else if(l.startsWith("! "))h+=`<div class="box warn">${md(l.slice(2))}</div>\n`;
   else if(l.startsWith("flow: "))h+=flow(l.slice(6))+"\n";
   else if(l.startsWith("src: "))h+=`<p class="src"><b>Sources:</b> ${md(l.slice(5))}</p>\n`;
   else h+=`<p>${md(l)}</p>\n`}}
 fl();const dir=p.join(root,"public/notes",paper.toLowerCase());fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(p.join(dir,id+".html"),h);(done[paper]=done[paper]||[]).push(id)}
for(const [paper,ids] of Object.entries(done))cp.execFileSync("node",[p.join(__dirname,"mark_done.js"),paper,...ids],{stdio:"inherit"});
