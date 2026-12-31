/* ---------- Vocabulary tab: terms + meaning + example, per Mains paper ----------
   Data: data/vocab.json = { PAPER: [ [term, type, meaning, example, unitId], ... ] } (built by tools/vocab/merge.js).
   Same filter pattern as Keywords: search, Subject, Syllabus point, Type, Clear. Subjects/units come from the live syllabus (SY). */
(function () {
  const TYPES = {
    concept: ["💡", "Concept"], law: ["⚖️", "Law / Article"], case: ["🏛️", "Case"], report: ["📄", "Committee / Report"],
    scheme: ["🧩", "Scheme / Policy"], body: ["🏢", "Body / Institution"], person: ["👤", "Thinker / Person"],
    event: ["📅", "Event / Movement"], data: ["📊", "Index / Data"], word: ["📖", "Word power"]
  };
  const V = { q: "", subject: "", unit: "", type: "", sort: "az", all: false };
  let D = null;
  const LIMIT = 120;

  const units = () => (SY ? SY.subjects.flatMap(s => s.units.map(u => ({ id: u.id, title: u.title, subj: s.name }))) : []);
  const unitMap = () => Object.fromEntries(units().map(u => [u.id, u]));

  function filtered() {
    const UM = unitMap(), q = V.q.trim().toLowerCase();
    return (D[P] || []).filter(r => {
      const u = UM[r[4]];
      if (V.subject && (!u || u.subj !== V.subject)) return false;
      if (V.unit && r[4] !== V.unit) return false;
      if (V.type && r[1] !== V.type) return false;
      if (q && !(r[0] + " " + r[2] + " " + r[3]).toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function bar(total, shown) {
    const o = (v, l, cur) => `<option value="${esc(v)}" ${String(cur) === String(v) ? "selected" : ""}>${esc(l)}</option>`;
    const us = units().filter(u => !V.subject || u.subj === V.subject);
    const subs = SY ? SY.subjects.map(s => s.name) : [];
    const dirty = V.q || V.subject || V.unit || V.type;
    return `<div class="kw-bar">
     <input type="text" id="vcq" placeholder="Find a term or meaning (e.g. federalism, Article 21, trusteeship)…" value="${esc(V.q)}" oninput="vcSearch(this.value)">
     <select onchange="vcSet('subject',this.value)">${o("", "All subjects", V.subject)}${subs.map(s => o(s, s, V.subject)).join("")}</select>
     <select onchange="vcSet('unit',this.value)" style="max-width:260px">${o("", "All syllabus points", V.unit)}${us.map(u => o(u.id, u.title, V.unit)).join("")}</select>
     <select onchange="vcSet('type',this.value)">${o("", "All types", V.type)}${Object.entries(TYPES).map(([k, t]) => o(k, t[0] + " " + t[1], V.type)).join("")}</select>
     <select onchange="vcSet('sort',this.value)">${o("az", "Sort: A to Z", V.sort)}${o("unit", "Sort: by syllabus point", V.sort)}</select>
     ${dirty ? `<button class="btn g" onclick="vcReset()">Clear</button>` : ""}
     <span class="mut" style="font-size:.82rem">${shown === total ? total + " terms" : shown + " of " + total + " terms"}</span></div>`;
  }

  function row(r) {
    const t = TYPES[r[1]] || ["•", r[1]];
    return `<tr><td class="vc-t"><b>${esc(r[0])}</b><div class="mut vc-k">${t[0]} ${esc(t[1])}</div></td><td>${esc(r[2])}</td><td class="mut">${esc(r[3])}</td></tr>`;
  }

  function table(list) {
    return `<table class="vc"><tr><th style="width:22%">Term</th><th style="width:40%">Meaning</th><th>Example / source</th></tr>${list.map(row).join("")}</table>`;
  }

  function render(keepFocus) {
    const el = $("#voc");
    if (!D) return (el.innerHTML = `<div class="card mut">Loading…</div>`);
    const all = (D[P] || []), list = filtered();
    if (!all.length) return (el.innerHTML = `<div class="card mut">No vocabulary has been added for this paper yet.</div>`);
    const UM = unitMap();
    let body;
    if (V.sort === "az") {
      list.sort((a, b) => a[0].localeCompare(b[0], "en", { sensitivity: "base" }));
      const cut = V.all ? list : list.slice(0, LIMIT);
      let cur = "";
      body = `<table class="vc"><tr><th style="width:22%">Term</th><th style="width:40%">Meaning</th><th>Example / source</th></tr>${cut.map(r => {
        const L = r[0][0].toUpperCase();
        const head = L !== cur ? (cur = L, `<tr class="vc-l"><td colspan="3">${esc(L)}</td></tr>`) : "";
        return head + row(r);
      }).join("")}</table>` + (list.length > LIMIT ? `<button class="kw-more" onclick="vcAll()">${V.all ? "show first " + LIMIT : "show all " + list.length}</button>` : "");
    } else {
      const order = units().map(u => u.id), by = {};
      list.forEach(r => (by[r[4]] = by[r[4]] || []).push(r));
      body = order.filter(id => by[id]).map(id => `<div class="kw-sec">${esc(UM[id].subj)} · ${esc(UM[id].title)} <span class="mut">(${by[id].length})</span></div>` +
        table(by[id].sort((a, b) => a[0].localeCompare(b[0], "en", { sensitivity: "base" })))).join("");
    }
    const pos = keepFocus && document.activeElement && document.activeElement.id === "vcq" ? document.activeElement.selectionStart : null;
    el.innerHTML = bar(all.length, list.length) + (list.length ? body : `<div class="card mut">No terms match these filters.</div>`);
    if (pos != null) { const i = $("#vcq"); i.focus(); i.setSelectionRange(pos, pos); }
  }

  let tmr;
  window.vcSearch = v => { clearTimeout(tmr); tmr = setTimeout(() => { V.q = v; V.all = false; render(true); }, 180); };
  window.vcSet = (k, v) => { V[k] = v; if (k === "subject") V.unit = ""; V.all = false; render(); };
  window.vcReset = () => { Object.assign(V, { q: "", subject: "", unit: "", type: "", all: false }); render(); };
  window.vcAll = () => { V.all = !V.all; render(); };

  window.VOC = {
    async view() {
      V.subject = ""; V.unit = "";
      render();
      if (!D) { try { D = await api("data/vocab.json"); } catch (e) { return ($("#voc").innerHTML = `<div class="card mut">Could not load vocabulary: ${esc(e.message)}</div>`); } }
      render();
    }
  };

  document.head.insertAdjacentHTML("beforeend", `<style>
  table.vc{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-bottom:10px}
  table.vc th{text-align:left;font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);padding:8px 12px;border-bottom:1px solid var(--line)}
  table.vc td{padding:9px 12px;border-top:1px solid var(--line);vertical-align:top;font-size:.9rem;line-height:1.45}
  table.vc td.vc-t b{font-size:.95rem}.vc-k{font-size:.74rem;margin-top:2px}
  table.vc tr.vc-l td{background:var(--bg);font-weight:700;color:var(--acc);padding:5px 12px;font-size:.8rem;border-top:1px solid var(--line)}
  </style>`);
})();
