/* Prelims -> Govt & Defence. Data: data/orgs.json (tools/prelims/orgs/build_orgs.py) */
(function () {
  let D = null, MODE = "tree", DT = "cmd", VIEW = "gov", Q = "", ST = "", TRAPS = false, QZ = null;
  const ST_NAME = { C: "Constitutional", S: "Statutory", E: "Executive", A: "Autonomous / society", O: "Attached / subordinate office", P: "Company / institution" };
  const $p = () => document.querySelector("#pre");
  const table = (head, rows) => `<div class="card" style="overflow:auto"><table style="width:100%"><thead><tr>${head.map(h => `<th style="text-align:left">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td style="text-align:left;vertical-align:top">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const h3 = t => `<h3 style="margin:18px 0 8px">${t}</h3>`;
  const pyqs = g => h3("Past UPSC questions") + D.pyqs.filter(q => q.group === g).reverse().map(q => `<details class="tp"><summary><b>${q.year}</b> <span>${esc(q.stem.split("\n")[0].slice(0, 110))}…</span></summary><div class="in"><p style="white-space:pre-line">${esc(q.stem)}</p>${Object.entries(q.options).map(([k, v]) => `<div>(${k}) ${esc(v)}</div>`).join("")}<details style="margin-top:8px"><summary>Show answer</summary><b>(${q.answer})</b> ${esc(q.options[q.answer] || "")}</details></div></details>`).join("");

  function bodyList() {
    const s = Q.toLowerCase();
    const rows = D.bodies.filter(b => (!ST || b.status === ST) && (!TRAPS || b.trap) && (!s || (b.name + " " + b.ministry + " " + b.fn).toLowerCase().includes(s)));
    const g = {};
    rows.forEach(b => (g[b.ministry.split(" (")[0]] ||= []).push(b));
    return `<p class="mut">${rows.length} bodies</p>` + Object.keys(g).sort().map(m => `<details class="tp" ${s || ST || TRAPS ? "open" : ""}><summary><b>${esc(m)}</b><span class="mut">${g[m].length}</span></summary><div class="in">${table(["Body", "Status", "Main function", "Trap to watch"], g[m].map(b => [`<b>${esc(b.name)}</b>${b.inRules ? ' <span title="Ministry confirmed in the Allocation of Business Rules">✓</span>' : ""}${b.ministry.includes("(") ? `<br><span class="mut">${esc(b.ministry.split(" (")[1].replace(")", ""))}</span>` : ""}`, ST_NAME[b.status], esc(b.fn), esc(b.trap)]))}</div></details>`).join("");
  }

  function quizHTML() {
    if (!QZ) return `<button class="btn" onclick="orgQuiz()">Quiz me: which ministry?</button>`;
    const b = QZ.b;
    return `<div class="q"><div class="meta">Quiz · ${QZ.right}/${QZ.done} correct</div><b>${esc(b.name)}</b> comes under?<div class="acts">${QZ.opts.map((o, i) => `<button class="btn ${QZ.pick == null ? "g" : o === QZ.ans ? "" : "g"}" onclick="orgPick(${i})">${QZ.pick != null && o === QZ.ans ? "✓ " : QZ.pick === i ? "✗ " : ""}${esc(o)}</button>`).join("")}</div>${QZ.pick != null ? `<p>${esc(b.ministry)} · ${ST_NAME[b.status]} · ${esc(b.fn)}${b.trap ? `<br><b>Trap:</b> ${esc(b.trap)}` : ""}</p><button class="btn" onclick="orgQuiz()">Next</button>` : ""} <button class="btn g" onclick="orgStop()">Close</button></div>`;
  }
  const paintQuiz = () => { document.querySelector("#orgQz").innerHTML = quizHTML(); };
  window.orgQuiz = () => {
    const min = b => b.ministry.split(" (")[0];
    const all = [...new Set(D.bodies.map(min))];
    const pool = D.bodies.filter(b => b.trap || Math.random() < .3);
    const b = pool[Math.floor(Math.random() * pool.length)];
    const opts = [min(b)];
    while (opts.length < 4) { const o = all[Math.floor(Math.random() * all.length)]; if (!opts.includes(o)) opts.push(o); }
    QZ = { b, ans: min(b), opts: opts.sort(), pick: null, right: QZ?.right || 0, done: QZ?.done || 0 };
    paintQuiz();
  };
  window.orgPick = i => { if (QZ.pick != null) return; QZ.pick = i; QZ.done++; if (QZ.opts[i] === QZ.ans) QZ.right++; paintQuiz(); };
  window.orgStop = () => { QZ = null; paintQuiz(); };

  function gov() {
    return `<div id="orgQz">${quizHTML()}</div>${h3("Organisations: ministry, status, function")}
    <div class="pre-bar"><input type="text" placeholder="Search body, ministry or function" value="${esc(Q)}" oninput="orgSearch(this.value)" style="max-width:340px">
    <select onchange="orgStatus(this.value)" style="width:auto"><option value="">All types</option>${Object.entries(ST_NAME).map(([k, v]) => `<option value="${k}" ${k === ST ? "selected" : ""}>${v}</option>`).join("")}</select>
    <label class="chk"><input type="checkbox" ${TRAPS ? "checked" : ""} onchange="orgTraps(this.checked)"> Traps only</label></div>
    <div id="orgList">${bodyList()}</div>
    ${h3("Who handles it?")}${table(["Ministry", "Subject", "Note"], Object.entries(ovGroup(D.topics, t => t.ministry.split(/[:(]/)[0].trim())).map(([m, v]) => [`<b>${esc(m)}</b>`, v.map(t => esc(t.topic)).join("<br>"), v.map(t => esc(t.note) || "&nbsp;").join("<br>")]))}
    ${h3("Ministries and departments (official list)")}
    <details class="tp"><summary><b>First Schedule, Allocation of Business Rules</b><span class="mut">amended up to ${esc(D.rulesAsOf)}</span></summary><div class="in">${table(["Ministry / office", "Departments"], D.ministries.map(m => [`<b>${esc(m.name)}</b>`, m.depts.map(esc).join("<br>") || "–"]))}<p><a href="${D.source}" target="_blank" rel="noopener">Source: Cabinet Secretariat</a></p></div></details>
    ${pyqs("gov")}
    <p class="note">✓ = the body is named under that ministry in the official Allocation of Business Rules. Body status, function and traps: compiled for this app from general knowledge, so confirm anything doubtful on the body's own website.</p>`;
  }

  const DEF_TABS = [["cmd", "Commands & HQ"], ["army", "Army units"], ["force", "Forces & ministry"], ["misc", "Ranks & exercises"], ["pyq", "Past questions"]];
  const rowsB = a => a.map(r => r.map((c, i) => (i ? esc(c) : `<b>${esc(c)}</b>`)));
  const sec = (title, head, rows) => h3(title) + table(head, rows);
  // group rows under a common item (column k), shown once with a spanning cell
  function grouped(title, head, rows, k) {
    const g = ovGroup(rows, r => r[k].split(" (")[0]);
    const body = Object.entries(g).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([name, v]) => v.map((r, i) => `<tr>${i ? "" : `<td rowspan="${v.length}" style="text-align:left;vertical-align:top"><b>${esc(name)}</b> <span class="mut">${v.length}</span></td>`}${r.map((c, j) => (j === k ? "" : `<td style="text-align:left">${esc(c)}</td>`)).join("")}</tr>`).join("")).join("");
    return h3(title) + `<div class="card" style="overflow:auto"><table style="width:100%"><thead><tr>${[head[k], ...head.filter((_, j) => j !== k)].map(h => `<th style="text-align:left">${h}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  function defBody() {
    const d = D.defence;
    if (DT === "cmd") return h3("Commands and headquarters") +
      `<div class="grid g4">${Object.entries(d.commands).map(([k, v]) => `<div class="card"><b>${k}</b>${v.map(([n, c]) => `<div style="margin-top:6px">${esc(n)}<br><span class="mut">${esc(c)}</span></div>`).join("")}</div>`).join("")}</div>
      <p class="note">Integrated theatre commands (proposed: Northern at Lucknow, Western at Jaipur, Maritime at Thiruvananthapuram) had not been notified as per reports of November 2026. Check before the exam.</p>` +
      sec("Army corps and headquarters", ["Corps", "Headquarters"], d.corps.map(([n, c]) => [`<b>${n} Corps</b>`, c]));
    if (DT === "army") return sec("From Command down to Section", ["Formation", "Made of (approx.)", "Commanded by"], rowsB(d.ladder)) +
      sec("Same level, different names", ["Arm / service", "Main unit", "Sub-unit", "Note"], rowsB(d.names)) +
      sec("Arms and services", ["Group", "Includes"], rowsB(d.arms)) +
      grouped("Infantry regiments by regimental centre", ["Regiment", "Centre"], d.regiments, 1) +
      sec("New formations (announced from 2025)", ["Name", "Level", "What it is"], rowsB(d.newf));
    if (DT === "force") return sec("Similar names, different things", ["Name", "What it is", "Trap"], rowsB(d.rifles)) +
      grouped("Forces by ministry", ["Force", "Ministry", "Role / border"], d.forces, 1) +
      grouped("Special forces by owner", ["Force", "Belongs to"], d.special, 1) +
      sec("Departments of the Ministry of Defence", ["Department", "Head", "Handles"], rowsB(d.depts)) +
      h3("Chief of Defence Staff") + `<div class="card"><ul>${d.cds.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    if (DT === "misc") return sec("Equivalent ranks", ["Army", "Navy", "Air Force"], d.ranks) +
      grouped("Military exercises by partner country", ["Exercise", "Partner", "Service"], d.exercises, 1);
    return pyqs("def");
  }
  function defence() {
    return `<div class="pre-bar"><span class="seg">${DEF_TABS.map(([k, l]) => `<button class="${k === DT ? "on" : ""}" onclick="orgDef('${k}')">${l}</button>`).join("")}</span></div>${defBody()}
    <p class="note">Compiled for this app from general knowledge (as of ${D.asOf}). Strengths are approximate; headquarters, regimental centres and new formations change, so verify recent ones.</p>`;
  }
  window.orgDef = v => { DT = v; orgView(); };

  window.orgSearch = v => { Q = v; document.querySelector("#orgList").innerHTML = bodyList(); };
  window.orgStatus = v => { ST = v; document.querySelector("#orgList").innerHTML = bodyList(); };
  window.orgTraps = v => { TRAPS = v; document.querySelector("#orgList").innerHTML = bodyList(); };
  window.orgSet = v => { VIEW = v; MODE = v === "def" ? "tree" : "mind"; orgView(); };
  window.orgMode = v => { MODE = v; orgView(); };
  window.orgView = async function () {
    if (!D) D = await api("data/orgs.json");
    if (TAB !== "p_org") return;
    const modes = (VIEW === "def" ? [["tree", "Full tree"]] : []).concat([["mind", "Mind map"]]).concat(VIEW === "def" ? [["map", "HQ map"], ["pyr", "Command pyramid"]] : [], [["list", "Tables"]]);
    if (!modes.some(m => m[0] === MODE)) MODE = "mind";
    const btns = (items, on, fn) => `<span class="seg">${items.map(([k, l]) => `<button class="${k === on ? "on" : ""}" onclick="${fn}('${k}')">${l}</button>`).join("")}</span>`;
    $p().innerHTML = `<div class="pre-bar">${btns([["gov", "Government"], ["def", "Defence"]], VIEW, "orgSet")}${btns(modes, MODE, "orgMode")}</div>` +
      (MODE === "list" ? (VIEW === "gov" ? gov() : defence()) : MODE === "tree" ? dtRender(D.tree) : ovRender(D, VIEW, MODE));
  };
})();
