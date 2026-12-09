/* Govt & Defence visuals: grouped mind maps, HQ map, command pyramid. Used by orgs.js */
(function () {
  const COLORS = ["#2f5fd0", "#c2410c", "#0f766e", "#7e22ce", "#b91c1c", "#4d7c0f", "#0369a1", "#a16207", "#be185d", "#475569"];
  const ST = { C: "Constitutional", S: "Statutory", E: "Executive", A: "Autonomous / society", O: "Attached / subordinate office", P: "Company / institution" };
  let MAP = "", RECALL = false, FIND = "", OPEN = new Set(), SHOWN = new Set(), SVC = "", ZOOM = "all", PIN = "";
  let D = null, SIDE = "gov", TREE = null;

  /* ---------- grouping ---------- */
  const group = (rows, key) => rows.reduce((m, r) => ((m[key(r)] ||= []).push(r), m), {});
  const node = (n, c, t) => ({ n, c, t });
  const branch = (rows, key, leaf, sortBySize = true) => Object.entries(group(rows, key)).sort((a, b) => (sortBySize ? b[1].length - a[1].length : 0) || a[0].localeCompare(b[0])).map(([k, v]) => node(k, v.map(leaf)));
  const mins = b => b.ministry.split(" (")[0];
  const bodyLeaf = b => node(b.name, null, `${ST[b.status]} · ${b.fn}${b.trap ? " · TRAP: " + b.trap : ""}`);
  const CORPS_CMD = { "1": "Northern", "14": "Northern", "15": "Northern", "16": "Northern", "2": "Western", "9": "Western", "11": "Western", "3": "Eastern", "4": "Eastern", "17": "Eastern", "33": "Eastern", "10": "South Western", "12": "Southern", "21": "Southern" };
  const hqRows = d => [
    ...Object.entries(d.commands).flatMap(([k, v]) => v.map(([n, c]) => ({ city: c.split(" (")[0], what: `${n}${n.includes("Command") ? "" : " Command"}`, svc: k.split(" (")[0] }))),
    ...d.corps.map(([n, c]) => ({ city: c.split(" (")[0], what: `${n} Corps`, svc: "Corps" }))];
  const MAPS = {
    gov: [
      ["By ministry", () => node("Government of India", branch(D.bodies, mins, bodyLeaf))],
      ["By status", () => node("Status of bodies", Object.entries(ST).map(([k, v]) => node(v, branch(D.bodies.filter(b => b.status === k), mins, bodyLeaf))))],
      ["Traps only", () => node("Obvious ministry is wrong, or status surprises", branch(D.bodies.filter(b => b.trap), mins, bodyLeaf))],
      ["Subjects by ministry", () => node("Who handles it?", branch(D.topics, t => t.ministry.split(/[:(]/)[0].trim(), t => node(t.topic, null, t.note)))],
    ],
    def: [
      ["Commands", () => node("Commands", Object.entries(D.defence.commands).map(([k, v]) => node(k.split(" (")[0], v.map(([n, c]) => {
        const cs = k.startsWith("Army") ? D.defence.corps.filter(x => CORPS_CMD[x[0]] === n) : [];
        return cs.length ? node(`${n} · ${c}`, cs.map(x => node(`${x[0]} Corps`, null, x[1]))) : node(n, null, c);
      }))))],
      ["HQ by city", () => node("Headquarters by city", branch(hqRows(D.defence), r => r.city, r => node(r.what, null, r.svc)))],
      ["Forces by ministry", () => node("Who controls the force?", branch(D.defence.forces, f => f[1].split(" (")[0], f => node(f[0], null, f[2] + (f[1].includes("(") ? " · " + f[1].split("(")[1].replace(")", "") : ""))))],
      ["Exercises by country", () => node("Military exercises", branch(D.defence.exercises, e => e[1], e => node(e[0], null, e[2])))],
      ["Exercises by service", () => node("Military exercises", branch(D.defence.exercises, e => e[2].split(" (")[0], e => node(e[0], null, e[1])))],
      ["Regiments by centre", () => node("Regimental centres", branch(D.defence.regiments, r => r[1], r => node(r[0], null, "Infantry")))],
      ["Special forces by owner", () => node("Special forces", branch(D.defence.special, s => s[1].split(" (")[0], s => node(s[0], null, s[1])))],
    ],
  };

  /* ---------- mind map ---------- */
  const css = `<style>
  .mm{overflow-x:auto;padding:6px 2px 14px}.mm .n{display:flex;align-items:center}.mm .kids{display:flex;flex-direction:column;gap:6px;border-left:2px solid var(--b);margin-left:18px;padding:2px 0}
  .mm .kids>.n:not(.br):before{content:"";width:16px;border-top:2px solid var(--b);flex:none}
  .mm .kids>.br{padding-left:16px;position:relative}.mm .kids>.br:before{content:"";position:absolute;left:0;top:18px;width:16px;border-top:2px solid var(--b)}
  .mm button{border:2px solid var(--b);background:var(--card);color:var(--text);border-radius:12px;padding:6px 12px;cursor:pointer;text-align:left;max-width:340px;flex:none}
  .mm button.root,.mm button.open{background:var(--b);color:#fff}.mm button small{display:block;opacity:.75}.mm button.leaf{border-width:1px;max-width:460px}
  .mm .hid{border-style:dashed;color:var(--mut)}.mm button.hit{box-shadow:0 0 0 3px #facc15}
  .pyr div{margin:0 auto 4px;color:#fff;border-radius:8px;padding:8px 10px;text-align:center;min-width:280px}
  </style>`;
  const match = n => FIND && (n.n + " " + (n.t || "")).toLowerCase().includes(FIND);
  const has = n => match(n) || (n.c || []).some(has);
  function draw(n, id, color, depth) {
    const c = depth === 1 ? COLORS[+id.split(".")[1] % COLORS.length] : color;
    if (!n.c) {
      const hide = RECALL && !SHOWN.has(id);
      return `<div class="n" style="--b:${c}"><button class="leaf ${hide ? "hid" : ""} ${match(n) ? "hit" : ""}" onclick="ovLeaf('${id}')">${hide ? "? tap to recall" : `<b>${esc(n.n)}</b>${n.t ? `<small>${esc(n.t)}</small>` : ""}`}</button></div>`;
    }
    const open = depth === 0 || OPEN.has(id) || (FIND && n.c.some(has));
    const kids = FIND ? n.c.map((k, i) => [k, i]).filter(([k]) => has(k) || match(n)) : n.c.map((k, i) => [k, i]);
    return `<div class="n br" style="--b:${c};align-items:flex-start;flex-direction:column;gap:6px"><button class="${depth === 0 ? "root" : open ? "open" : ""} ${match(n) ? "hit" : ""}" onclick="ovToggle('${id}')"><b>${esc(n.n)}</b> (${n.c.length})</button>${open ? `<div class="kids">${kids.map(([k, i]) => draw(k, id + "." + i, c, depth + 1)).join("")}</div>` : ""}</div>`;
  }
  const paintTree = () => { const el = document.querySelector("#ovTree"); if (el) el.innerHTML = draw(TREE, "r", "#334155", 0); };
  const seg = (items, on, fn) => `<span class="seg" style="flex-wrap:wrap">${items.map(([k, l]) => `<button class="${k === on ? "on" : ""}" onclick="${fn}('${k}')">${l}</button>`).join("")}</span>`;
  function mindMap() {
    const list = MAPS[SIDE];
    if (!list.some(m => m[0] === MAP)) MAP = list[0][0];
    TREE = list.find(m => m[0] === MAP)[1]();
    return `<div class="pre-bar">${seg(list.map(m => [m[0], m[0]]), MAP, "ovMap")}</div>
    <div class="pre-bar"><input type="text" placeholder="Find in this map" value="${esc(FIND)}" oninput="ovFind(this.value)" style="max-width:240px">
    <button class="btn g" onclick="ovAll(true)">Open all</button><button class="btn g" onclick="ovAll(false)">Close all</button>
    <label class="chk"><input type="checkbox" ${RECALL ? "checked" : ""} onchange="ovRecall(this.checked)"> Recall mode (hide answers)</label></div>
    <div class="mm" id="ovTree">${draw(TREE, "r", "#334155", 0)}</div>`;
  }

  /* ---------- HQ map (positions from approximate latitude/longitude) ---------- */
  const LL = { Udhampur: [32.9, 75.1], Chandimandir: [30.7, 76.9], Kolkata: [22.6, 88.4], Pune: [18.5, 73.9], Lucknow: [26.8, 80.9], Jaipur: [26.9, 75.8], Shimla: [31.1, 77.2], Mumbai: [19.1, 72.9], Visakhapatnam: [17.7, 83.2], Kochi: [10, 76.3],
    "New Delhi": [28.6, 77.2], Gandhinagar: [23.2, 72.6], Shillong: [25.6, 91.9], Prayagraj: [25.4, 81.8], Thiruvananthapuram: [8.5, 76.9], Bengaluru: [13, 77.6], Nagpur: [21.1, 79.1], "Sri Vijaya Puram": [11.6, 92.7], Mathura: [27.5, 77.7], Ambala: [30.4, 76.8],
    Dimapur: [25.9, 93.7], Tezpur: [26.6, 92.8], Yol: [32.2, 76.4], Bathinda: [30.2, 74.9], Jalandhar: [31.3, 75.6], Jodhpur: [26.3, 73], Leh: [34.2, 77.6], Srinagar: [34.1, 74.8], Nagrota: [32.8, 74.9], Panagarh: [23.5, 87.4], Bhopal: [23.3, 77.4], Siliguri: [26.7, 88.4] };
  const SC = { Army: "#4d7c0f", Navy: "#0369a1", "Air Force": "#7e22ce", "Tri-service": "#b91c1c", Corps: "#c2410c" };
  const xy = ([la, lo]) => [(lo - 68) * 30, (36 - la) * 32];
  function mapSVG() {
    const g = group(hqRows(D.defence).filter(r => !SVC || r.svc === SVC), r => r.city);
    const north = ZOOM === "north", box = north ? "150 20 190 250" : "0 0 880 920", k = north ? .26 : 1;
    const pts = Object.entries(g).filter(([c]) => LL[c]).map(([city, v]) => { const [x, y] = xy(LL[city]); return { city, v, x, y }; });
    const taken = pts.map(p => [p.x - 7 * k, p.y - 7 * k, p.x + 7 * k, p.y + 7 * k]);
    const hit = b => taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
    const pins = pts.map(({ city, v, x, y }) => {
      const label = RECALL && PIN !== city ? "?" : city, w = Math.max(label.length, 2) * 7.4 * k, h = 14 * k;
      let best = null;
      for (let d = 10; d <= 130 && !best; d += 12) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [1, -1], [1, 1], [-1, -1], [-1, 1], [0, -1.4], [0, 1.4]]) {
          const lx = x + dx * d * k, ly = y + dy * d * k, x0 = dx > 0 ? lx : dx < 0 ? lx - w : lx - w / 2, box = [x0, ly - h / 2, x0 + w, ly + h / 2];
          if (!hit(box)) { best = { x0, ly, box, far: d > 10 }; break; }
        }
      }
      best ||= { x0: x + 10 * k, ly: y, box: [x, y, x, y] };
      taken.push(best.box);
      const line = best.far ? `<line x1="${x}" y1="${y}" x2="${Math.max(best.box[0], Math.min(x, best.box[2]))}" y2="${best.ly}" stroke="currentColor" stroke-opacity=".4" stroke-width="${k}"/>` : "";
      return `<g style="cursor:pointer" onclick="ovPin('${city}')">${line}<circle cx="${x}" cy="${y}" r="${(PIN === city ? 10 : 6) * k}" fill="${SC[v[0].svc]}" fill-opacity=".85"/><text x="${best.x0}" y="${best.ly + 5 * k}" font-size="${13 * k}" font-weight="600" fill="${SC[v[0].svc]}">${label}</text></g>`;
    }).join("");
    const sel = PIN && g[PIN];
    return `<div class="pre-bar">${seg([["", "All"]].concat(Object.keys(SC).map(s => [s, s])), SVC, "ovSvc")}${seg([["all", "All India"], ["north", "Zoom north"]], ZOOM, "ovZoom")}
      <label class="chk"><input type="checkbox" ${RECALL ? "checked" : ""} onchange="ovRecall(this.checked)"> Recall mode</label></div>
      <div class="grid" style="grid-template-columns:minmax(0,3fr) minmax(200px,1fr);align-items:start">
      <div class="card"><svg viewBox="${box}" style="width:100%;max-height:78vh;color:var(--text)">${pins}</svg>
      <p class="mut">${Object.entries(SC).map(([s, c]) => `<span style="color:${c}">●</span> ${s}`).join(" &nbsp; ")} · positions approximate; no boundaries drawn</p></div>
      <div class="card">${sel ? `<b>${RECALL ? "Recalled: " : ""}${PIN}</b>${sel.map(r => `<div style="margin-top:6px"><span style="color:${SC[r.svc]}">●</span> ${esc(r.what)}<br><span class="mut">${r.svc}</span></div>`).join("")}` : `<span class="mut">Tap a dot to see what is headquartered there. In recall mode, name the city first.</span>`}</div></div>`;
  }

  /* ---------- pyramid ---------- */
  const pyramid = () => `<div class="pyr">${D.defence.ladder.map(([n, m, r], i) => `<div style="width:${28 + i * 10}%;background:${COLORS[i]}"><b>${esc(n)}</b> · ${esc(r)}<br><small>${esc(m)}</small></div>`).join("")}</div><p class="mut" style="text-align:center">Top is the largest formation. Memory chain: Command → Corps → Division → Brigade → Battalion → Company → Platoon → Section.</p>`;

  window.ovRender = function (data, side, mode) {
    D = data; if (SIDE !== side) { SIDE = side; OPEN = new Set(); SHOWN = new Set(); FIND = ""; }
    return css + (mode === "map" ? mapSVG() : mode === "pyr" ? pyramid() : mindMap());
  };
  window.ovMap = v => { MAP = v; OPEN = new Set(); SHOWN = new Set(); FIND = ""; orgView(); };
  window.ovToggle = id => { if (id === "r") return; OPEN.has(id) ? OPEN.delete(id) : OPEN.add(id); paintTree(); };
  window.ovLeaf = id => { if (!RECALL) return; SHOWN.has(id) ? SHOWN.delete(id) : SHOWN.add(id); paintTree(); };
  window.ovAll = on => { OPEN = new Set(); if (on) (function walk(n, id) { if (n.c) { OPEN.add(id); n.c.forEach((k, i) => walk(k, id + "." + i)); } })(TREE, "r"); paintTree(); };
  window.ovFind = v => { FIND = v.trim().toLowerCase(); paintTree(); };
  window.ovRecall = v => { RECALL = v; SHOWN = new Set(); PIN = ""; orgView(); };
  window.ovSvc = v => { SVC = v; PIN = ""; orgView(); };
  window.ovZoom = v => { ZOOM = v; orgView(); };
  window.ovPin = v => { PIN = v; orgView(); };
  window.ovGroup = group;
})();
