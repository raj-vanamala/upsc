/* GS3 "How to decode a question" panel, shown on the GS3 Notes overview.
   Data: data/gs3_think.json (tools/think/build_gs3_think.py). Shapes are detected by text rules; prompts and worked examples are hand-written. */
(function () {
  const css = `
.th-seg{margin:12px 0}
.th-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin:10px 0}
.th-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:.88rem}
.th-card h4{margin:0 0 4px;font-size:.95rem;display:flex;gap:8px;align-items:baseline}.th-card h4 small{margin-left:auto;color:var(--mut);font-weight:400}
.th-card .mut{font-size:.82rem}
.th-bar{display:flex;height:9px;border-radius:5px;overflow:hidden;margin:8px 0;background:var(--soft)}
.th-bar i{display:block;height:100%}
.th-n{display:inline-block;min-width:22px;text-align:center;border-radius:99px;background:var(--accb);color:var(--acc);font-weight:600;font-size:.78rem;padding:0 6px;margin-right:6px}
.th-clock{font-size:2rem;font-weight:700;letter-spacing:.02em}
.th-in{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:8px;padding:7px 9px;background:var(--card);color:inherit;font:inherit;margin-top:3px}
.th-row{margin:10px 0}.th-row b{font-size:.86rem}.th-row .mut{font-size:.76rem;display:block}
.th-q{font-size:1.02rem;margin:8px 0;white-space:pre-line}
.th-tag{display:inline-block;border:1px solid var(--line);border-radius:99px;padding:1px 9px;font-size:.76rem;margin-right:6px;color:var(--mut)}
.th-list button{display:block;width:100%;text-align:left;background:none;border:1px solid transparent;border-radius:10px;padding:7px 10px;cursor:pointer;color:inherit;font:inherit;font-size:.86rem}
.th-list button:hover,.th-list button.on{background:var(--soft);border-color:var(--line)}
.th-cols{display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);gap:18px;align-items:start}
@media(max-width:800px){.th-cols{grid-template-columns:1fr}}
.th-pl h4{margin:14px 0 6px;font-size:.9rem}.th-pl ol{margin:0;padding-left:22px}.th-pl li{margin:0 0 9px;font-size:.92rem;line-height:1.45;white-space:pre-line}
.th-note{font-size:.8rem;color:var(--mut);margin-top:10px}
`;
  if (!document.getElementById("th-css")) document.head.insertAdjacentHTML("beforeend", `<style id="th-css">${css}</style>`);

  let D = null, SUB = "routine", FR = "", WI = 0, DR = null, TIMER = null;
  const COL = ["#2f5fd0", "#13a05a", "#d98a00", "#8a4fd0", "#d44"];
  const WORDS = m => (m >= 15 ? 250 : m >= 12.5 ? 200 : 150);
  const BRAIN = m => (m >= 15 ? 90 : m >= 12.5 ? 75 : 60);
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const shape = k => D.shapes.find(s => s.key === k);
  const frame = k => D.frames.find(f => f.key === k);
  const short = t => (t.length > 96 ? t.slice(0, 94) + "…" : t);
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const tbl = (head, rows) => `<div class="card" style="overflow:auto"><table style="width:100%"><thead><tr>${head.map(h => `<th style="text-align:left">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td style="text-align:left;vertical-align:top">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const skeleton = (sh, marks) => { const w = WORDS(marks); return sh.heads.map(([h, p]) => `<li>${esc(h)} <span class="mut">· about ${Math.max(10, Math.round(w * p / 100 / 5) * 5)} words</span></li>`).join(""); };
  const bar = sh => `<div class="th-bar">${sh.heads.map(([h, p], i) => `<i title="${esc(h)} ${p}%" style="width:${p}%;background:${COL[i % COL.length]}"></i>`).join("")}</div>`;
  const partsHTML = q => `<ol style="margin:4px 0 0 18px;padding:0">${q.parts.map(p => `<li>${esc(p)}</li>`).join("")}</ol>`;

  /* ---------- Routine ---------- */
  function routine() {
    return `<div class="th-grid">${D.steps.map(([n, t], i) => `<div class="th-card"><h4><span class="th-n">${i + 1}</span>${esc(n)}</h4>${esc(t)}</div>`).join("")}</div>
    <h4 style="margin:16px 0 6px">Time for one answer</h4>
    ${tbl(["Marks", "Words", "Read", "Brainstorm", "Write", "Check", "Total"], D.clock.map(r => r.map((c, i) => (i === 0 ? `<b>${esc(c)}</b>` : esc(c)))))}
    <p class="th-note">The brainstorm window is the only new step. Jot phrases, not sentences, then start writing when the clock ends.</p>
    <h4 style="margin:16px 0 6px">20-second finish check</h4>
    <div>${D.check.map(c => `<span class="th-tag">${esc(c)}</span>`).join("")}</div>
    <h4 style="margin:16px 0 6px">When brainstorming will not help</h4>
    <ul style="margin:0 0 0 18px">${D.skip.map(s => `<li style="margin:3px 0">${esc(s)}</li>`).join("")}</ul>
    <p class="th-note">Built from ${D.n} GS3 questions (2013-2026), of which ${D.multi} have two or more parts. Shapes are auto-detected from the wording, so check them by eye. This panel gives ways to think, not facts.</p>`;
  }

  /* ---------- Shapes ---------- */
  function shapes() {
    const head = ["Theme", ...D.shapes.map(s => esc(s.name))];
    const mat = D.frames.map(f => [`<b>${esc(f.name)}</b>`, ...D.shapes.map(s => (f.shapes[s.key] || "–"))]);
    return `<p class="mut" style="margin-top:0">Eight shapes cover the GS3 questions. Find the verbs, match the shape, and use its headings.</p>
    <div class="th-grid">${D.shapes.map(s => `<div class="th-card"><h4>${esc(s.name)}<small>${s.n} of ${D.n} questions</small></h4><div class="mut">${esc(s.looks)}</div>${bar(s)}
      <ol style="margin:0 0 6px 18px;padding:0">${s.heads.map(([h, p], i) => `<li><span style="color:${COL[i % COL.length]}">■</span> ${esc(h)} <span class="mut">· ${p}%</span></li>`).join("")}</ol>
      <div class="mut"><b>Tip:</b> ${esc(s.tip)}</div>
      <details style="margin-top:6px"><summary class="mut">Recent questions of this shape</summary>${s.ex.map(id => { const q = D.questions.find(x => x.qid === id); return `<div style="margin:5px 0;font-size:.82rem"><b>${q.year}</b> ${esc(short(q.text))}</div>`; }).join("")}</details></div>`).join("")}</div>
    <h4 style="margin:16px 0 6px">Which shapes each theme asks (number of questions)</h4>${tbl(head, mat)}`;
  }

  /* ---------- Prompts ---------- */
  function prompts() {
    if (!FR) FR = D.frames[0].key;
    const f = frame(FR);
    const top = Object.entries(f.shapes).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return `<p class="mut" style="margin-top:0">Six prompts per theme. Spend 60-90 seconds jotting one phrase for each, then cross out what the narrowing word excludes.</p>
    <div class="pre-bar"><span class="seg">${D.frames.map(x => `<button class="${x.key === FR ? "on" : ""}" onclick="thFrame('${x.key}')">${esc(x.name.split(":")[0])}${x.name.includes(":") ? "<small> " + esc(x.name.split(":")[1]) + "</small>" : ""}</button>`).join("")}</span></div>
    <h4 style="margin:10px 0 6px">${esc(f.name)}<span class="mut" style="font-weight:400"> · ${f.n} PYQs</span></h4>
    ${tbl(["#", "Prompt", "Ask yourself", "Think of"], f.prompts.map(([n, a, t], i) => [`<span class="th-n">${i + 1}</span>`, `<b>${esc(n)}</b>`, esc(a), `<span class="mut">${esc(t)}</span>`]))}
    <p class="th-note">Shapes most asked here: ${top.map(([k, n]) => `${esc(shape(k).name)} (${n})`).join(", ")}. If a question spans two themes, use three prompts from each.</p>`;
  }

  /* ---------- Worked examples ---------- */
  function worked() {
    const w = D.worked[WI], sh = shape(w.shape), marks = 10;
    const q = w.qid ? D.questions.find(x => x.qid === w.qid) : null;
    const m = q ? q.marks : marks;
    const parts = q ? q.parts : [w.text];
    return `<div class="th-cols"><div class="th-list">${D.worked.map((x, i) => `<button class="${i === WI ? "on" : ""}" onclick="thWork(${i})"><span class="th-tag" style="margin-right:4px">${esc(shape(x.shape).name)}</span>${x.own ? "<b>Your question</b> · " : (x.year + " · ")}${esc(short(x.text))}</button>`).join("")}</div>
    <div><div class="card"><div class="mut">${w.own ? "From your practice" : `GS3 ${w.year} · ${m} marks`} · themes: ${w.frames.map(k => esc(frame(k).name.split(":")[0] + (frame(k).name.includes(":") ? ":" + frame(k).name.split(":")[1] : ""))).join(" + ")}</div>
      <p class="th-q">${esc(w.text)}</p>
      <div><span class="th-tag"><b>Shape</b> ${esc(sh.name)}</span><span class="th-tag">${parts.length} part${parts.length > 1 ? "s" : ""}</span></div>
      <p class="mut" style="margin:8px 0 0">${esc(w.cap)}</p></div>
    <h4 style="margin:14px 0 6px">What the prompts give</h4>
    ${tbl(["Prompt", "Points to jot"], w.pts.map(([fk, i, t]) => [`<b>${esc(frame(fk).prompts[i][0])}</b>${w.frames.length > 1 ? `<span class="mut"> · ${esc(frame(fk).name.split(":")[0])}</span>` : ""}`, esc(t)]))}
    <p class="th-note">Prompts not listed gave nothing useful for this question. Skipping them is fine.</p>
    <h4 style="margin:14px 0 6px">Skeleton (${WORDS(m)} words)</h4><div class="card"><ol style="margin:0 0 0 18px;padding:0">${skeleton(sh, m)}</ol><p class="mut" style="margin:8px 0 0">${esc(w.fin)}</p></div></div></div>`;
  }

  /* ---------- Drill ---------- */
  function drillStart() {
    const f = document.querySelector("#thDF") ? document.querySelector("#thDF").value : "";
    const pool = D.questions.filter(q => !f || q.frame === f);
    DR = { q: rnd(pool), left: null, shown: false, done: DR ? DR.done : 0, f };
  }
  function drill() {
    const fSel = `<select id="thDF" onchange="thDrill()" style="width:auto"><option value="">All themes</option>${D.frames.map(f => `<option value="${f.key}" ${DR && DR.f === f.key ? "selected" : ""}>${esc(f.name)}</option>`).join("")}</select>`;
    if (!DR) return `<p class="mut" style="margin-top:0">Pick a real PYQ, run the brainstorm clock, and fill the six prompts. Then reveal the shape and skeleton to compare.</p><div class="pre-bar">${fSel}<button class="btn" onclick="thDrill()">Give me a question</button></div>`;
    const q = DR.q, f = frame(DR.frame || q.frame), sh = shape(q.shape), wk = D.worked.findIndex(w => w.qid === q.qid);
    return `<div class="pre-bar">${fSel}<button class="btn g" onclick="thDrill()">Skip / next</button><span class="mut">${DR.done} done this session</span></div>
    <div class="card"><div class="mut">GS3 ${q.year} · ${q.marks} marks · ${esc(q.topic)}</div><p class="th-q">${esc(q.text)}</p>
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="th-clock" id="thClock">${mmss(DR.left == null ? BRAIN(q.marks) : DR.left)}</span><button class="btn" onclick="thClock()">Start brainstorm clock</button><span class="mut">Jot one phrase per prompt. Theme: ${esc(f.name)}</span></div></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:4px 14px;margin-top:8px">${f.prompts.map(([n, a, t], i) => `<div class="th-row"><b>${i + 1}. ${esc(n)}</b><span class="mut">${esc(a)}</span><input class="th-in" placeholder="${esc(t.split(" · ").slice(0, 3).join(", "))}"></div>`).join("")}</div>
    <div style="margin-top:6px"><button class="btn" onclick="thShow()">${DR.shown ? "Hide" : "Reveal the shape and skeleton"}</button>${wk >= 0 ? ` <button class="btn g" onclick="thWork(${wk});thSub('worked')">Open the worked example</button>` : ""}</div>
    ${DR.shown ? `<div class="card" style="margin-top:8px"><div><span class="th-tag"><b>Shape</b> ${esc(sh.name)}</span>${q.also.map(a => `<span class="th-tag">also ${esc(shape(a).name)}</span>`).join("")}<span class="th-tag">${q.parts.length} part${q.parts.length > 1 ? "s" : ""}</span></div>
      <p class="mut" style="margin:8px 0 2px">Auto-detected parts (check by eye):</p>${partsHTML(q)}<p class="mut" style="margin:8px 0 2px">Skeleton for ${WORDS(q.marks)} words:</p><ol style="margin:0 0 0 18px;padding:0">${skeleton(sh, q.marks)}</ol></div>` : ""}`;
  }

  /* ---------- wiring ---------- */
  const SUBS = [["routine", "Routine"], ["shapes", "Question shapes"], ["prompts", "Brainstorm prompts"], ["worked", "Worked examples"], ["drill", "Drill"]];
  function paint() {
    const el = document.querySelector("#thBody");
    if (!el) { clearInterval(TIMER); return; }
    const body = { routine, shapes, prompts, worked, drill }[SUB]();
    el.innerHTML = `<div class="pre-bar th-seg"><span class="seg">${SUBS.map(([k, l]) => `<button class="${k === SUB ? "on" : ""}" onclick="thSub('${k}')">${l}</button>`).join("")}</span></div>` + body;
  }
  window.thSub = v => { clearInterval(TIMER); SUB = v; paint(); };
  window.thFrame = v => { FR = v; paint(); };
  window.thWork = i => { WI = i; if (SUB === "worked") paint(); };
  window.thDrill = () => { clearInterval(TIMER); if (DR) DR.done += DR.shown ? 1 : 0; drillStart(); paint(); };
  window.thShow = () => { DR.shown = !DR.shown; const keep = [...document.querySelectorAll(".th-in")].map(i => i.value); paint(); document.querySelectorAll(".th-in").forEach((i, k) => { i.value = keep[k] || ""; }); };
  window.thClock = () => {
    clearInterval(TIMER);
    DR.left = BRAIN(DR.q.marks);
    TIMER = setInterval(() => {
      const c = document.querySelector("#thClock");
      if (!c) { clearInterval(TIMER); return; }
      DR.left--; c.textContent = mmss(Math.max(0, DR.left));
      if (DR.left <= 0) { clearInterval(TIMER); c.textContent = "Time. Start writing."; }
    }, 1000);
  };

  const plain = () => {
    const el = document.querySelector("#thPlain"); if (!el || !D) return;
    const blocks = ["Economy", "Agriculture & Food"], esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    el.innerHTML = blocks.map(b => {
      const qs = D.questions.filter(q => q.block === b), tops = [...new Set(qs.map(q => q.topic))];
      return `<h3 style="margin:18px 0 4px">${esc(b)} <small class="mut">${qs.length} questions</small></h3>` + tops.map(t => {
        const l = qs.filter(q => q.topic === t).sort((a, c) => c.year - a.year);
        return `<div class="th-pl"><h4>${esc(t)} <small class="mut">(${l.length})</small></h4><ol>${l.map(q => `<li>${esc(q.text)}</li>`).join("")}</ol></div>`;
      }).join("");
    }).join("");
  };

  window.TH = {
    async qsView() {
      const el = document.querySelector("#qs"); el.innerHTML = "<p class='mut'>Loading…</p>";
      if (!D) D = await api("data/gs3_think.json");
      const e = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
      const l = D.questions.filter(q => q.block === "Economy" || q.block === "Agriculture & Food").sort((a, b) => b.year - a.year);
      el.innerHTML = `<div class="th-pl"><h3 style="margin:6px 0 4px">GS3 Economy and Agriculture questions <small class="mut">${l.length} · plain text · newest first</small></h3><ol>${l.map(q => `<li>${e(q.text)}</li>`).join("")}</ol></div>`;
    },
    shell() { return `<details class="nv-method" id="thPlainBox"><summary><span><b>All Economy and Agriculture questions</b><small>plain text · newest first · grouped by topic</small></span></summary><div class="nv-mbody" id="thPlain">Loading…</div></details>` + `<details class="nv-method" id="thBox"><summary><span><b>How to decode a GS3 question</b><small>4-step routine · 8 question shapes · 6 prompts for each theme · worked examples · drill</small></span><button class="btn" onclick="event.preventDefault();thOpen('drill')">Brainstorm drill</button></summary><div class="nv-mbody" id="thBody">Loading…</div></details>`; },
    async mount() {
      if (!D) D = await api("data/gs3_think.json");
      paint(); plain();
    }
  };
  window.thOpen = async v => { const b = document.querySelector("#thBox"); if (b) b.open = true; if (!D) await TH.mount(); SUB = v; paint(); };
})();
