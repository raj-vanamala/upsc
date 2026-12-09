/* GS2 "Judiciary Kit" tab: question-driven answer kits. Data: data/gs2_judiciary_kit.json (hand-written). PYQ text comes live from /api/questions. */
(function () {
  const css = `
.jk-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.jk-tabs button{border:1px solid var(--line);background:var(--card);color:inherit;border-radius:99px;padding:6px 14px;cursor:pointer;font:inherit;font-size:.88rem}
.jk-tabs button.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.jk-box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin:0 0 12px}
.jk-box h4{margin:0 0 6px;font-size:.92rem}
.jk-box ul{margin:0;padding-left:20px}.jk-box li{margin:0 0 5px;font-size:.9rem;line-height:1.45}
.jk-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}
.jk-q{border-left:3px solid var(--acc);padding:4px 0 4px 12px;margin:0 0 12px}
.jk-q .y{font-size:.78rem;color:var(--mut)}.jk-q .t{margin:2px 0 4px}.jk-q .p{font-size:.88rem}
.jk-case{margin:0 0 6px;font-size:.9rem}.jk-case b{color:var(--acc)}
.jk-tbl{width:100%;border-collapse:collapse;font-size:.88rem}.jk-tbl th,.jk-tbl td{border:1px solid var(--line);padding:6px 9px;text-align:left;vertical-align:top}.jk-tbl th{background:var(--soft)}
.jk-say{background:var(--soft);border-radius:8px;padding:8px 12px;margin:0 0 6px;font-size:.9rem}
.jk-trap{border:1px solid #d98a00;background:rgba(217,138,0,.08);border-radius:10px;padding:8px 12px;font-size:.88rem}
.jk-kw span{display:inline-block;border:1px solid var(--line);border-radius:99px;padding:1px 9px;margin:0 6px 6px 0;font-size:.8rem}
`;
  if (!document.getElementById("jk-css")) document.head.insertAdjacentHTML("beforeend", `<style id="jk-css">${css}</style>`);
  let D = null, QS = null, CUR = "";
  const e = t => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const ul = l => `<ul>${l.map(x => `<li>${e(x)}</li>`).join("")}</ul>`;

  const paint = () => {
    const k = D.kits.find(x => x.id === CUR) || D.kits[0];
    const asks = k.asks.map(a => { const q = QS.find(z => z.qid === a.qid) || {}; return `<div class="jk-q"><div class="y">${e(a.qid)} · ${q.marks || "?"} marks · shape: ${e(a.shape)}</div><div class="t">${e(q.text || "(question text not found)")}</div><div class="p"><b>How to split it:</b> ${e(a.plan)}</div></div>`; }).join("");
    const t = k.table;
    document.querySelector("#jk").innerHTML = `
      <div class="jk-tabs">${D.kits.map(x => `<button class="${x.id === k.id ? "on" : ""}" onclick="JK.pick('${x.id}')">${e(x.title)}</button>`).join("")}</div>
      <p class="mut" style="font-size:.82rem;margin:0 0 12px">${e(D.about)}</p>
      <div class="jk-box"><h4>1 · What the PYQs really ask</h4>${asks}</div>
      <div class="jk-2"><div class="jk-box"><h4>2 · In favour</h4>${ul(k.for)}</div><div class="jk-box"><h4>3 · Against / problems</h4>${ul(k.against)}</div></div>
      <div class="jk-box"><h4>4 · Cases and laws to cite (with the use)</h4>${k.cases.map(c => `<div class="jk-case"><b>${e(c.c)}</b> · ${e(c.u)}</div>`).join("")}</div>
      <div class="jk-box"><h4>5 · Reforms and way forward</h4>${ul(k.reforms)}</div>
      <div class="jk-box"><h4>6 · Comparison table</h4><table class="jk-tbl"><tr>${t.head.map(h => `<th>${e(h)}</th>`).join("")}</tr>${t.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${e(c)}</td>` : `<td><b>${e(c)}</b></td>`).join("")}</tr>`).join("")}</table></div>
      <div class="jk-2"><div class="jk-box"><h4>7 · Opening lines</h4>${k.intro.map(x => `<div class="jk-say">${e(x)}</div>`).join("")}</div><div class="jk-box"><h4>8 · Closing lines</h4>${k.close.map(x => `<div class="jk-say">${e(x)}</div>`).join("")}</div></div>
      <div class="jk-box jk-kw"><h4>9 · Keywords to drop</h4>${k.keywords.map(x => `<span>${e(x)}</span>`).join("")}</div>
      <div class="jk-trap"><b>Trap:</b> ${e(k.trap)}</div>`;
  };

  window.JK = {
    async view() {
      const el = document.querySelector("#jk"); el.innerHTML = "<p class='mut'>Loading…</p>";
      if (!D) D = await api("data/gs2_judiciary_kit.json");
      if (!QS) QS = await api("/api/questions?paper=GS2&sort=oldest");
      if (!CUR) CUR = D.kits[0].id;
      paint();
    },
    pick(id) { CUR = id; paint(); window.scrollTo(0, 0); }
  };
})();
