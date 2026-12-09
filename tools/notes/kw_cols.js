// Add a "Key words to spot" column to the Step 2 tables and make the Match step in the examples explicit
const fs = require("fs"), p = require("path");
const edit = (f, pairs) => {
  const fp = p.join(__dirname, f); let h = fs.readFileSync(fp, "utf8");
  for (const [a, b] of pairs) { if (!h.includes(a)) throw new Error("missing in " + f + ": " + a.slice(0, 60)); h = h.replace(a, b); }
  fs.writeFileSync(fp, h); console.log("ok", f);
};
const head = ['<tr><th>If the question looks like…</th><th>Write these headings</th></tr>', '<tr><th>If the question looks like…</th><th>Key words to spot</th><th>Write these headings</th></tr>'];
const kw = (yr, k) => [yr + '</span></td>', yr + '</span></td><td>' + k + '</td>'];
edit("think_irr.html", [
  ['Find yours and copy its headings.', 'Look for the <b>key words</b> (middle column). Whichever row they match is your type, and its headings are your answer plan.'],
  head,
  kw('(2016)', '"what is…", "role of"'),
  kw('(2021)', '"to what extent", "how far"'),
  kw('(2024)', '"challenges" <b>and</b> "measures taken by the government"'),
  kw('(2020)', '"suggest", "what can be done"'),
  kw('(2019)', '"impact", "elaborate", a named scheme'),
  kw('(GS1; GS3 2025)', '"why", "factors", "causes"'),
  ['Challenges → Measures (one for each challenge) → Gaps still left', 'Challenges → Measures (one for each challenge) → 1–2 lines on what is still missing, in the conclusion'],
  ['<li><b>Match:</b> type 3, so the headings are Challenges → Measures (one for each) → Gaps.</li>',
   '<li><b>Match:</b> the key words are "<u>challenges</u>" and "<u>measures taken by the government</u>". That is row 3. It is not row 4, because the question asks what the government has <i>already done</i>, not what <i>you suggest</i>. So the headings are <b>Challenges → Measures</b>. "State" means list them plainly, so any remaining gaps go in 1–2 lines in the conclusion, not under a separate heading.</li>'],
]);
edit("think_msp.html", [
  ['Find yours and copy its headings.', 'Look for the <b>key words</b> (middle column). Whichever row they match is your type, and its headings are your answer plan.'],
  head,
  kw('(2018)', '"what do you mean", "how will it help"'),
  kw('(2024)', '"importance" <b>and</b> "challenges"'),
  kw('(2017, 2020)', '"affect", "impact", "bane"'),
  kw('(2023, 2026)', '"subsidies", "WTO", "direct and indirect"'),
  kw('(likely)', '"should", "critically examine", "legal guarantee"'),
  ['<li><b>Match:</b> type 2, so the headings are Importance → Problems → Way forward.</li>',
   '<li><b>Match:</b> the key words are "<u>importance</u>" and "<u>challenges</u>". That is row 2. So the headings are <b>Importance → Problems → Way forward</b>. "Discuss" at the end is why a short way forward is added.</li>'],
]);
