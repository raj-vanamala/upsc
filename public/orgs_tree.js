/* Govt & Defence: full defence tree (outline on the left, details panel on the right). Used by orgs.js */
(function () {
  const COL = ["#475569", "#7e22ce", "#2f5fd0", "#4d7c0f", "#0369a1", "#6d28d9", "#b91c1c", "#c2410c", "#0f766e", "#a16207", "#be185d", "#334155", "#1d4ed8"];
  let T = null, SEL = "0", OPEN = new Set(["0"]), SHOWN = new Set(), RECALL = false, FIND = "";
  const at = id => id.split(".").slice(1).reduce((n, i) => n.c[i], T);
  const color = id => COL[(+(id.split(".")[1] ?? -1) + 1) % COL.length];
  const count = n => n.c.reduce((s, k) => s + 1 + count(k), 0);
  const ancestors = id => id.split(".").map((_, i, a) => a.slice(0, i + 1).join("."));
  const hidden = id => RECALL && !SHOWN.has(id);
  const css = `<style>
  .dt{display:grid;grid-template-columns:minmax(260px,5fr) minmax(260px,6fr);gap:14px;align-items:start}@media(max-width:800px){.dt{grid-template-columns:1fr}}
  .dt .pane{max-height:75vh;overflow:auto}.dt .row{display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:8px;cursor:pointer;border-left:4px solid var(--b)}
  .dt .row:hover{background:var(--soft)}.dt .row.on{background:var(--b);color:#fff}.dt .row .tw{width:14px;flex:none;text-align:center}.dt .row .ct{margin-left:auto;font-size:.75rem;opacity:.65}
  .dt .sub{margin-left:16px}.dt .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;margin-top:12px}
  .dt .tile{border:1px solid var(--line);border-top:4px solid var(--b);border-radius:10px;padding:8px 10px;cursor:pointer;background:var(--card);color:var(--text);text-align:left}
  .dt .tile small{display:block;color:var(--mut);margin-top:3px}.dt .crumb{font-size:.8rem;margin-bottom:8px}.dt .crumb a{cursor:pointer;color:var(--acc)}
  </style>`;

  function hits() {
    const out = [];
    (function walk(n, id) { if ((n.n + " " + n.i).toLowerCase().includes(FIND)) out.push(id); n.c.forEach((k, i) => walk(k, id + "." + i)); })(T, "0");
    return out;
  }
  function outline(n, id) {
    const open = OPEN.has(id);
    return `<div style="--b:${color(id)}"><div class="row ${id === SEL ? "on" : ""}" onclick="dtPick('${id}',true)"><span class="tw">${n.c.length ? (open ? "▾" : "▸") : "·"}</span><span>${esc(n.n)}</span>${n.c.length ? `<span class="ct">${n.c.length}</span>` : ""}</div>${open && n.c.length ? `<div class="sub">${n.c.map((k, i) => outline(k, id + "." + i)).join("")}</div>` : ""}</div>`;
  }
  const info = (n, id) => hidden(id) && n.i ? `<a style="cursor:pointer;color:var(--acc)" onclick="event.stopPropagation();dtShow('${id}')">? tap to recall</a>` : esc(n.i);
  function detail() {
    if (FIND) {
      const h = hits();
      return `<b>${h.length} match${h.length === 1 ? "" : "es"}</b><div class="cards">${h.slice(0, 80).map(id => `<div class="tile" style="--b:${color(id)}" onclick="dtGo('${id}')"><b>${esc(at(id).n)}</b><small>${esc(ancestors(id).slice(1, -1).map(a => at(a).n).join(" › "))}</small><small>${esc(at(id).i)}</small></div>`).join("")}</div>`;
    }
    const n = at(SEL);
    return `<div class="crumb">${ancestors(SEL).slice(0, -1).map(a => `<a onclick="dtGo('${a}')">${esc(at(a).n)}</a> › `).join("")}</div>
      <h3 style="margin:0;border-left:6px solid ${color(SEL)};padding-left:10px">${esc(n.n)}</h3><p>${info(n, SEL)}</p>
      ${n.c.length ? `<span class="mut">${n.c.length} directly under it · ${count(n)} in total</span><div class="cards">${n.c.map((k, i) => { const id = SEL + "." + i; return `<div class="tile" style="--b:${color(id)}" onclick="dtGo('${id}')"><b>${esc(k.n)}</b>${k.c.length ? ` <span class="mut">(${k.c.length})</span>` : ""}<small>${info(k, id)}</small></div>`; }).join("")}</div>` : ""}`;
  }
  function paint() {
    const a = document.querySelector("#dtLeft"), b = document.querySelector("#dtRight");
    if (!a || !b) return;
    const top = a.scrollTop;
    a.innerHTML = outline(T, "0"); a.scrollTop = top; b.innerHTML = detail();
  }
  window.dtRender = function (tree) {
    T = tree;
    return css + `<div class="pre-bar"><input type="text" placeholder="Search the whole tree" value="${esc(FIND)}" oninput="dtFind(this.value)" style="max-width:280px">
      <button class="btn g" onclick="dtLevel(1)">Main branches</button><button class="btn g" onclick="dtLevel(2)">Two levels</button><button class="btn g" onclick="dtLevel(9)">Open all</button>
      <label class="chk"><input type="checkbox" ${RECALL ? "checked" : ""} onchange="dtRecall(this.checked)"> Recall mode</label></div>
      <div class="dt"><div class="card pane" id="dtLeft">${outline(T, "0")}</div><div class="card pane" id="dtRight">${detail()}</div></div>`;
  };
  // clicking a row selects it; clicking the selected row again closes it
  window.dtPick = (id, fromTree) => { if (fromTree && id === SEL && OPEN.has(id) && id !== "0") OPEN.delete(id); else OPEN.add(id); SEL = id; paint(); };
  window.dtGo = id => { FIND = ""; const box = document.querySelector("#pre input[type=text][placeholder^='Search the whole']"); if (box) box.value = ""; ancestors(id).forEach(a => OPEN.add(a)); SEL = id; paint(); };
  window.dtShow = id => { SHOWN.add(id); paint(); };
  window.dtFind = v => { FIND = v.trim().toLowerCase(); paint(); };
  window.dtRecall = v => { RECALL = v; SHOWN = new Set(); paint(); };
  window.dtLevel = depth => { OPEN = new Set(); (function walk(n, id, d) { if (d < depth && n.c.length) { OPEN.add(id); n.c.forEach((k, i) => walk(k, id + "." + i, d + 1)); } })(T, "0", 0); paint(); };
})();
