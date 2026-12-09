// Framework upgrades: TTQP read, own-words headings, grouping, margin plan, score-more box, drill, model answer (irrigation)
const fs = require("fs"), p = require("path");
const edit = (f, pairs) => {
  const fp = p.join(__dirname, f); let h = fs.readFileSync(fp, "utf8");
  for (const [a, b] of pairs) { if (!h.includes(a)) throw new Error("missing in " + f + ": " + a.slice(0, 70)); h = h.replace(a, b); }
  fs.writeFileSync(fp, h); console.log("ok", f);
};
const read1 = ['<li>Underline the <b>task word</b> and <b>count the parts</b>. If the question has 2 parts, your answer has 2 headings. Give them equal words.</li>',
  '<li>Split the question into 4 pieces: <b>Task word</b> (what to do) · <b>Topic</b> · <b>Qualifier</b> · <b>Parts</b>. Qualifiers are words like "recent", "efficient", "for price stability", "in India". <b>Marks hide in the qualifier</b>: an answer that ignores it reads as a memorised essay.</li><li>2 parts = 2 headings. Give them equal words.</li>'];
const own = ['and its headings are your answer plan.</p>', 'and its headings are your answer plan. <b>Use the question\'s own words in your headings</b>, so the examiner can see at a glance that every part was answered.</p>'];
const extra = `<h4>Before you write: put the plan in the margin (15 seconds)</h4>
<p>Write a one-line plan in pencil at the top of the page. It stops you from drifting while you write.</p>
<div class="box"><b>PLAN_LINE</b></div>

<h4>Score more: 6 habits that lift an answer</h4>
<div class="tk-mn">
<div><b>1</b><u>Verdict early</u>: for "to what extent" or "critically examine", give your view in the intro and repeat it in the conclusion.</div>
<div><b>2</b><u>Pick the intro by the task</u>: definition for "what is", data for "challenges", tension + thesis for "to what extent", a current event for recent issues.</div>
<div><b>3</b><u>Claim → evidence → so what</u>: start each point with a bold 2–4 word claim, add 1 fact or example, then say why it matters.</div>
<div><b>4</b><u>Mirror</u>: in two-part answers, keep the same order under both headings, so each challenge meets its fix.</div>
<div><b>5</b><u>One deeper lens</u>: scale (field vs basin), time (short vs long term) or stakeholder. One line from it is your insight point.</div>
<div><b>6</b><u>Close with verdict + condition + vision</u>: "X is necessary but not sufficient; with A and B it can deliver Y (SDG, Viksit Bharat)."</div>
</div>
<p class="mut" style="font-size:.85rem">Last 20 seconds: every part answered? qualifier used? verdict clear? 1 diagram? 5–6 key words underlined?</p>

<h4>Practice drill that trains the brain</h4>
<p>Take 5 PYQs from this topic. For each, do <b>only the margin plan</b> in 1 minute; don't write the answer. 5 plans take about 10 minutes. After 3–4 rounds, planning becomes automatic in the exam.</p>

<h4>Don't waste time on</h4>`;
const group = (txt) => ['<h4>Step 4 · Finish', `<p><b>Then group your letters into 2–3 sub-headings</b>, so the examiner sees structure, not a long list: ${txt}.</p>\n\n<h4>Step 4 · Finish`];

edit("think_irr.html", [
  read1, own,
  group('<b>Supply side</b> (W) · <b>Use side</b> (A, E) · <b>Equity and rules</b> (T, R)'),
  ['<h4>Don\'t waste time on</h4>', extra.replace("PLAN_LINE", 'Example: Intro: 56%, >60% GW, CGWB 730 · H1 recent challenges: Supply W | Use A E | Equity+rules T R · H2 measures: same 3 · Diagram: power trap · End: Shah, SDG 6.4')],
  ['<li><b>Read:</b> 2 parts, (i) recent challenges and (ii) government measures. So 2 headings.</li>',
   '<li><b>Read:</b> task word "state". Topic: irrigation. Qualifiers: "<u>recent times</u>" (so use climate, CGWB 2025, the power trap) and "<u>efficient</u> irrigation management" (so lead with efficiency measures, not dam building). 2 parts, so 2 headings.</li>'],
]);
edit("think_msp.html", [
  read1, own,
  group('<b>Farmer and region</b> (P, R) · <b>Consumer and budget</b> (I, E) · <b>Crops and world</b> (C, S)'),
  ['<h4>Don\'t waste time on</h4>', extra.replace("PLAN_LINE", 'Example: Intro: 926 vs 411 LMT · H1 importance: farmer floor, consumer ceiling, shocks · H2 storage problems: excess+cost, losses, state mismatch · Diagram: price band · End: Build-Pay-Organise-Track, SDG 2')],
  ['<li><b>Read:</b> 2 parts, (i) importance and (ii) storage problems. So 2 headings.</li>',
   '<li><b>Read:</b> task word "elucidate" + "discuss". Qualifiers: "<u>for stabilising prices</u>" (so importance means price stability, not just food security) and "<u>storage</u>" (so problems are about storing, not PDS leakages). 2 parts, so 2 headings.</li>'],
]);

// model answer for irrigation 2024, appended after the worked example
const ma = `

<h4>Model answer: GS3 2024 (15 marks, about 260 words)</h4>
<div class="box">
<p>India now irrigates about <b>56% of its net sown area</b>, but over 60% of that rests on groundwater, and CGWB 2025 marks <b>730 units as over-exploited</b>. The recent challenge is less about reaching more land and more about <b>wasteful, unsustainable use</b>.</p>
<p><b>Recent challenges: from shortage of supply to waste and over-extraction</b></p>
<ul>
<li><i>Supply side</i>: <b>Falling water tables</b>: extraction is about 61% nationally and far higher in Punjab, Haryana and Rajasthan. <b>Idle canal capacity</b>: silted canals and delayed projects keep the area actually irrigated well below the potential created. <b>Climate stress</b>: an erratic monsoon pushes farmers toward wells.</li>
<li><i>Use side</i>: <b>Wasteful application</b>: flood irrigation is only 35–40% efficient, and paddy and sugarcane are grown in dry zones. <b>The free-power trap</b>: flat-rate electricity encourages over-pumping and strains DISCOMs.</li>
<li><i>Equity and rules</i>: <b>Tail-end neglect</b>: farmers at the end of a canal get the least water, and small farmers cannot afford drip. <b>Weak governance</b>: low water charges, weak water-user associations, and groundwater that is barely regulated.</li>
</ul>
<p class="mut">[Diagram: free power → over-pumping → falling water table → deeper, costlier wells → more power demand, with PM-KUSUM and Atal Bhujal marked where they break the cycle]</p>
<p><b>Measures for efficient irrigation management</b> (same order)</p>
<ul>
<li><i>Supply side</i>: <b>PMKSY (AIBP, Har Khet Ko Pani)</b> to finish projects and close the gap between potential and use · <b>Amrit Sarovar, Catch the Rain</b> for recharge.</li>
<li><i>Use side</i>: <b>Per Drop More Crop</b>, with over 115 lakh ha under drip and sprinklers · <b>PM-KUSUM</b>, with solar pumps and solar feeders to cut dependence on free power.</li>
<li><i>Equity and rules</i>: <b>M-CADWM (2025)</b> brings piped water to the farm gate for tail-end farmers · <b>Atal Bhujal</b> (village water budgets), <b>CGWA</b> guidelines and <b>NAQUIM</b> aquifer mapping.</li>
</ul>
<p>These measures mark a welcome shift from <b>building supply to managing demand</b>, but coverage is still small and groundwater is largely unregulated. With smart power pricing, crop diversification and stronger water-user associations, as the <b>Mihir Shah Committee</b> advised, India can achieve "more crop per drop" and <b>SDG 6.4</b>.</p>
</div>
`;
const fi = p.join(__dirname, "think_irr.html");
fs.writeFileSync(fi, fs.readFileSync(fi, "utf8").trimEnd() + ma);
console.log("model answer added");
