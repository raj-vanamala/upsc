/* ---------- GS2 Overview: year-wise patterns + news-to-static log. Counts are computed from gs2_structure.json;
   hooks / triggers / watchlist are hand-written in data/gs2_patterns.json. Log lives in localStorage "newsLog". ---------- */
let PAT = null;
const patLog = () => { try { return JSON.parse(localStorage.getItem("newsLog")) || []; } catch (e) { return []; } };
const patSave = L => { try { localStorage.setItem("newsLog", JSON.stringify(L)); } catch (e) { alert("Could not save: " + e.message); } };

async function patView(el) {
  if (!PAT) {
    try {
      const get = async f => { const r = await fetch(`/data/${f}.json?v=${Date.now()}`); if (!r.ok) throw new Error(f); return r.json(); };
      const [s, p] = await Promise.all([get("gs2_structure"), get("gs2_patterns")]);
      PAT = { q: s.questions, ...p };
    } catch (e) { return; }
  }
  if (P !== "GS2") return;
  document.getElementById("pat")?.remove();
  const Q = PAT.q, Y = [...new Set(Q.map(q => q.year))].sort(), byId = Object.fromEntries(Q.map(q => [q.qid, q]));
  const T = {}; Q.forEach(q => (T[q.topic] = T[q.topic] || []).push(q));
  const topics = Object.entries(T).map(([t, qs]) => ({ t, qs, n: new Set(qs.map(q => q.year)).size })).sort((a, b) => b.n - a.n || b.qs.length - a.qs.length);
  const pct = (list, f) => Math.round(100 * list.filter(f).length / (list.length || 1));
  const eras = [["2013–18", Q.filter(q => q.year <= 2018)], ["2021 onwards", Q.filter(q => q.year >= 2021)]];
  const tip = id => esc(byId[id]?.text || "");
  const ref = (id, label) => `<span title="${tip(id)}"><b>${id.slice(4, 8)}</b> ${esc(label)}</span>`;
  const sec = (title, sub, body, open) => `<details class="tp"${open ? " open" : ""}><summary><b>${title}</b><span class="mut">${sub}</span></summary><div class="in">${body}</div></details>`;

  const heat = `<p class="mut">Number in a cell = questions that year. Hover to read them. Themes asked in 11 or more years are in bold.</p><div class="wrap"><table class="ov-hm" style="min-width:900px"><tr><th style="width:290px"></th>${Y.map(y => `<th>${String(y).slice(2)}</th>`).join("")}<th>Years</th></tr>
    ${topics.map(({ t, qs, n }) => `<tr><td title="${esc(t)}" style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${n >= 11 ? `<b>${esc(t)}</b>` : esc(t)}</td>${Y.map(y => { const a = qs.filter(q => q.year === y); return `<td style="text-align:center"><div class="hm" title="${esc(a.map(q => q.text).join("\n\n"))}" style="background:rgba(47,95,208,${a.length ? Math.min(.3 + .25 * a.length, 1) : .06});color:#fff">${a.length || ""}</div></td>`; }).join("")}<td style="text-align:center">${n}/${Y.length}</td></tr>`).join("")}</table></div>`;

  const rows = [["Plain “Discuss”", q => q.directive === "Discuss"], ["“Examine”", q => q.directive === "Examine"], ["Quotation or statement marks", q => q.quote], ["Two or more parts", q => q.parts.length > 1]];
  const how = `<div class="wrap"><table><tr><th>Share of questions</th>${eras.map(e => `<th>${e[0]}</th>`).join("")}</tr>${rows.map(([l, f]) => `<tr><td>${l}</td>${eras.map(e => `<td>${pct(e[1], f)}%</td>`).join("")}</tr>`).join("")}</table></div>
    <div class="wrap sp"><table><tr><th></th>${Y.map(y => `<th>${String(y).slice(2)}</th>`).join("")}</tr>
    <tr><td>Multi-part questions</td>${Y.map(y => `<td>${Q.filter(q => q.year === y && q.parts.length > 1).length}</td>`).join("")}</tr>
    <tr><td>Average words</td>${Y.map(y => { const a = Q.filter(q => q.year === y); return `<td>${Math.round(a.reduce((s, q) => s + q.text.split(/\s+/).length, 0) / a.length)}</td>`; }).join("")}</tr></table></div>
    <p class="mut">Tags are rule-based, so ignore small differences. 2013 had 25 questions.</p>`;

  const hooks = `<div class="wrap"><table><tr><th>Theme</th><th style="text-align:left">Earlier</th><th style="text-align:left">Later</th></tr>${PAT.hooks.map(h => `<tr><td>${esc(h[0])}</td><td style="text-align:left">${ref(h[1], h[2])}</td><td style="text-align:left">${ref(h[3], h[4])}</td></tr>`).join("")}</table></div>`;

  const trig = `<p class="mut">These links are a judgement call, not computed or web-checked. Hover a row for the question.</p><div class="wrap"><table><tr><th>Year</th><th style="text-align:left">Trigger in the news</th><th style="text-align:left">Static topic tested</th></tr>${PAT.triggers.map(t => `<tr title="${t[3].map(tip).join("\n\n")}"><td>${t[0]}</td><td style="text-align:left">${esc(t[1])}</td><td style="text-align:left">${esc(t[2])}</td></tr>`).join("")}</table></div>`;

  const L = patLog(), names = topics.map(x => x.t).sort();
  const log = `<p class="mut">Event → static topic → likely question. Saved in this browser only.</p>
    <div class="acts"><input type="text" id="nl-e" placeholder="Event in the news" style="flex:1;min-width:180px"><select id="nl-t" style="max-width:260px"><option value="">Static topic…</option>${names.map(n => `<option>${esc(n)}</option>`).join("")}</select></div>
    <div class="acts"><input type="text" id="nl-a" placeholder="Article / institution" style="flex:1;min-width:160px"><input type="text" id="nl-q" placeholder="Likely question" style="flex:2;min-width:220px"><button class="btn" onclick="patAdd()">Add</button></div>
    ${L.length ? `<div class="wrap sp"><table><tr><th>Added</th><th style="text-align:left">Event</th><th style="text-align:left">Topic · Article</th><th style="text-align:left">Likely question</th><th></th></tr>${L.map(x => `<tr><td>${esc(x.d)}</td><td style="text-align:left">${esc(x.e)}</td><td style="text-align:left">${esc([x.t, x.a].filter(Boolean).join(" · "))}</td><td style="text-align:left">${esc(x.q)}</td><td><button class="btn g" onclick="patDel(${Number(x.id)})">Delete</button></td></tr>`).join("")}</table></div>` : ""}`;

  const watch = `<p class="mut">Hypotheses, not predictions. News after mid-2026 has not been checked.</p><div class="wrap"><table>${PAT.watch.map(w => `<tr><td><b>${esc(w[0])}</b></td><td style="text-align:left">${esc(w[1])}</td></tr>`).join("")}</table></div>`;

  const d = document.createElement("div"); d.id = "pat"; d.className = "card sp";
  d.innerHTML = `<div class="ov-h"><h3>Year-wise patterns</h3><span class="mut">${Q.length} questions, ${Y[0]}–${Y[Y.length - 1]}</span></div>`
    + sec("Which themes, which years", "topic × year", heat, true)
    + sec("How the questions are changing", "task words, parts, length", how)
    + sec("Same theme, new hook", "repeats with a fresh angle", hooks)
    + sec("News → static topic", "past triggers", trig)
    + sec("Watchlist for 2027", "what to keep an eye on", watch)
    + sec("My news-to-static log", `${L.length} entr${L.length === 1 ? "y" : "ies"}`, log);
  el.appendChild(d);
}

function patRedraw() {
  const open = [...document.querySelectorAll("#pat details")].map(x => x.open);
  patView(document.getElementById("syl")).then(() => document.querySelectorAll("#pat details").forEach((x, i) => x.open = open[i]));
}
function patAdd() {
  const v = k => document.getElementById("nl-" + k).value.trim();
  if (!v("e")) return document.getElementById("nl-e").focus();
  const now = new Date(); now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  patSave([{ id: Date.now(), d: now.toISOString().slice(0, 10), e: v("e"), t: v("t"), a: v("a"), q: v("q") }, ...patLog()]);
  patRedraw();
}
function patDel(id) { if (confirm("Delete this entry?")) { patSave(patLog().filter(x => x.id !== id)); patRedraw(); } }
