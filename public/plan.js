/* ---------- Timed answer-writing panel (PYQ "Practise" buttons). The Plan tab itself was removed. ----------
   Unit status lives in MongoDB (/api/syllabus). Revision clock and answer log live in localStorage:
   planRev = {paper: {unitId: {d: "YYYY-MM-DD", n: stage}}}, ansLog = [{qid, paper, date, mins, words, sc[5], fix, marks, year, text}] */
const PL = { more: false, skip: {}, w: null, t0: null, tid: null, sc: [] };
const PL_CRIT = [
  ["Directive", "answered what the question word asks", "Underline the question word first. 'Critically examine' needs both sides and a verdict; 'discuss' needs several angles."],
  ["Intro", "2 lines: context, definition or a fact", "Open with a definition, a data point or a recent event in under 30 words. No history lessons."],
  ["Dimensions", "body covers several angles, not one", "Before writing, jot 4-5 headings (constitutional, political, economic, social, administrative) and write 2 points under each."],
  ["Evidence", "examples, data, reports, cases", "Keep 2-3 facts per topic ready (reports, SC cases, committees, schemes). Put at least one in each paragraph."],
  ["Conclusion", "balanced way forward, tied to the question", "End with a forward-looking line linked to a constitutional value, SDG or a committee recommendation."]];
const plLS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const plSV = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const plDay = (o = 0) => { const d = new Date(Date.now() + o * 864e5); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const plTarget = m => P === "ESSAY" ? { w: 1100, t: 90 } : m >= 20 ? { w: 300, t: 15 } : m >= 15 ? { w: 250, t: 11 } : { w: 150, t: 7 };
/* ---------- writing panel ---------- */
window.planWrite = async id => {
  let q = (BANKALL || []).find(x => x.qid === id); if (!q) try { q = await api("/api/questions/" + encodeURIComponent(id)); } catch (e) { return alert(e.message); }
  PL.w = q; PL.sc = PL_CRIT.map(() => -1); PL.t0 = null; clearInterval(PL.tid);
  const t = plTarget(+q.marks);
  document.querySelectorAll(".pl-ov").forEach(x => x.remove());
  const d = document.createElement("div"); d.className = "pl-ov"; d.onclick = e => { if (e.target === d) plClose(); };
  d.innerHTML = `<div class="card pl-m"><button class="pl-x" onclick="plClose()">×</button>
   <div class="mut">${esc(q.paper || P)} · ${q.year} · ${q.marks} marks · ${esc(q.directive || "")}</div><h3 style="margin:6px 0 10px">${esc(q.text)}</h3>
   <div class="pl-tm"><span>Target <b>${t.w} words</b> in <b>${t.t} min</b></span><span id="pl-clock" class="pl-clock">0:00</span>
    <button class="btn" id="pl-go" onclick="plClock()">▶ Start timer</button></div>
   <p class="mut" style="font-size:.82rem">Write on paper. 1 min: underline the question word, jot 4-5 headings. Then write. Stop the timer when done.</p>
   <div id="pl-chk" class="hide"><h4 style="margin:14px 0 6px">Score yourself honestly (0 = missing, 1 = weak, 2 = good)</h4>
    ${PL_CRIT.map((c, i) => `<div class="pl-cr"><span><b>${c[0]}</b> <small class="mut">${c[1]}</small></span><span>${[0, 1, 2].map(v => `<button class="kw-tick" id="pl-s${i}${v}" onclick="plScore(${i},${v})">${v}</button>`).join("")}</span></div>`).join("")}
    <div class="pl-row"><label>Minutes <input id="pl-min" type="number" min="1" style="width:70px"></label><label>Words (approx) <input id="pl-wd" type="number" min="0" style="width:80px"></label></div>
    <input id="pl-fix" placeholder="One thing to fix next time (e.g. 'add an SC case', 'shorter intro')" style="width:100%;margin-top:8px">
    <div style="margin-top:12px;display:flex;gap:8px"><button class="btn" onclick="plSave()">Save to answer log</button><button class="btn g" onclick="plClose()">Cancel</button></div></div>
   <button class="btn g" id="pl-skipt" style="margin-top:8px" onclick="plClock(true)">Already written? Score it now</button></div>`;
  document.body.appendChild(d);
};
window.plClock = (skip) => {
  const show = () => { $("#pl-chk").classList.remove("hide"); const s = $("#pl-skipt"); if (s) s.remove(); };
  if (skip) { clearInterval(PL.tid); return show(); }
  if (!PL.t0) {
    PL.t0 = Date.now(); const lim = plTarget(+PL.w.marks).t * 60; $("#pl-go").textContent = "■ Stop";
    PL.tid = setInterval(() => { const s = Math.round((Date.now() - PL.t0) / 1000), c = $("#pl-clock"); if (!c) return clearInterval(PL.tid);
      c.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); c.classList.toggle("pl-over", s > lim); }, 1000);
  } else {
    clearInterval(PL.tid); $("#pl-min").value = Math.max(1, Math.round((Date.now() - PL.t0) / 60000)); $("#pl-go").disabled = true; show();
  }
};
window.plScore = (i, v) => { PL.sc[i] = v; [0, 1, 2].forEach(k => $("#pl-s" + i + k).classList.toggle("on", k === v)); };
window.plClose = () => { clearInterval(PL.tid); document.querySelectorAll(".pl-ov").forEach(x => x.remove()); };
window.plSave = async () => {
  if (PL.sc.some(v => v < 0)) return alert("Score all 5 checks first.");
  const q = PL.w, s = PL.sc.reduce((a, b) => a + b, 0), LOG = plLS("ansLog", []);
  LOG.push({ ts: Date.now(), qid: q.qid, paper: q.paper || P, date: plDay(), mins: +$("#pl-min").value || 0, words: +$("#pl-wd").value || 0, sc: PL.sc.slice(), fix: $("#pl-fix").value.trim(), marks: q.marks, year: q.year, text: q.text });
  plSV("ansLog", LOG); plClose();
  const st = s < 6 ? "revise" : "attempted"; await patch(q.qid, { status: st }, true);
  const b = (BANKALL || []).find(x => x.qid === q.qid); if (b) b.status = st;
};
/* the old Practice tab is gone: send PYQ-bank "Practise" buttons to the timed writing panel */
window.practise = id => planWrite(id);

document.head.insertAdjacentHTML("beforeend", `<style>
.pl-k{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px}.pl-kc{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.pl-kc b{display:block;font-size:1.5rem}.pl-kc span{color:var(--mut);font-size:.82rem}.pl-bar{height:6px;background:var(--line);border-radius:4px;margin-top:6px;overflow:hidden}.pl-bar i{display:block;height:100%;background:var(--ok)}
.pl-step{border-left:4px solid var(--c)}.pl-step h3{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.pl-step h3>span{background:var(--c);color:#fff;border-radius:50%;width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;font-size:.85rem}
.pl-step h3 small,.pl-lt small{color:var(--mut);font-weight:400;font-size:.8rem}
.pl-t{width:100%;border-collapse:collapse}.pl-t td,.pl-t th{padding:8px 6px;border-top:1px solid var(--line);vertical-align:middle;text-align:left;font-size:.9rem}.pl-t .mut{font-size:.78rem}
.pl-go{white-space:nowrap;text-align:right!important;width:1%}.pl-b{padding:3px 10px;font-size:.78rem;margin:2px 0 2px 6px}
.pl-over{color:#d64545!important}.pl-lg{display:grid;grid-template-columns:150px 1fr 1fr;gap:20px;align-items:start;margin-bottom:12px}.pl-big{font-size:2.2rem;font-weight:700}.pl-big small{font-size:1rem;color:var(--mut)}
.pl-fix{background:color-mix(in srgb,var(--acc) 8%,transparent);border-radius:10px;padding:10px 12px}.pl-fix p{margin:4px 0 0;font-size:.86rem;line-height:1.5}
.pl-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:999;display:flex;align-items:flex-start;justify-content:center;padding:6vh 16px;overflow:auto}
.pl-m{max-width:760px;width:100%;position:relative}.pl-x{position:absolute;right:10px;top:8px;border:0;background:none;font-size:1.4rem;cursor:pointer;color:var(--mut)}
.pl-tm{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.pl-clock{font:700 1.6rem monospace}
.pl-cr{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:5px 0;border-top:1px solid var(--line)}.pl-cr .kw-tick{margin-left:4px;min-width:34px}
.pl-row{display:flex;gap:16px;margin-top:10px;font-size:.86rem;color:var(--mut)}
@media(max-width:800px){.pl-k{grid-template-columns:1fr 1fr}.pl-lg{grid-template-columns:1fr}}
</style>`);
