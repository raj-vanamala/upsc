// Build the GS2 part of notes_index.json from gs2_structure.json (285 PYQs, 30 topics)
const fs = require("fs"), p = require("path");
const R = p.join(__dirname, "..", "..");
const S = require(p.join(R, "public/data/gs2_structure.json"));
const IX = p.join(R, "public/data/notes_index.json");
const idx = JSON.parse(fs.readFileSync(IX, "utf8"));

// [id, display title, source topic name in gs2_structure]
const PLAN = [
  { name: "Polity", themes: [
    ["A. Constitution: foundations", [
      ["preamble-morality", "Preamble, constitutional morality and secularism", "Constitutional Morality, Preamble & Secularism"],
      ["fr-dpsp", "Fundamental Rights, DPSP and Article 21", "Fundamental Rights, DPSP & Article 21"],
      ["basic-structure", "Amendment and the basic structure doctrine", "Basic Structure & Amendment"],
      ["special-provisions", "Special provisions: Article 370, 371 and J&K", "Special Provisions (Art 370/371, J&K)"],
      ["comparative", "Comparing the Indian Constitution with other countries", "Comparative Constitutions"]]],
    ["B. Organs of government", [
      ["parliament", "Parliament: functioning, committees and decline", "Parliament: Functioning & Committees"],
      ["executive", "Executive: President, Governor, ordinances and emergency", "Executive Powers (President, Governor, Ordinances, Emergency)"],
      ["judiciary", "Judiciary, tribunals and dispute redressal", "Judiciary, Tribunals & Dispute Redressal"]]],
    ["C. Federalism and local government", [
      ["federalism", "Centre–State relations and federalism", "Union-State Relations & Federalism"],
      ["finance-commission", "Finance Commission and fiscal federalism", "Finance Commission & Fiscal Federalism"],
      ["local-govt", "Local government: Panchayats and urban local bodies", "Local Governance (Panchayats/ULBs)"]]],
    ["D. Bodies, elections and parties", [
      ["const-bodies", "Constitutional, statutory and regulatory bodies", "Constitutional, Statutory & Regulatory Bodies"],
      ["elections", "Elections, ECI and the Representation of the People Act", "Elections & RPA 1951"],
      ["parties-pressure", "Political parties and pressure groups", "Pressure Groups & Parties"]]]]},
  { name: "Governance", themes: [
    ["A. Policy and delivery", [
      ["schemes-policy", "Government schemes and policy design", "Government Schemes & Policy Design"],
      ["e-governance", "e-Governance and digital public infrastructure", "e-Governance & ICT"],
      ["shg-microfinance", "Self-help groups and microfinance", "Self-Help Groups & Microfinance"]]],
    ["B. Accountability and institutions", [
      ["accountability", "Transparency, accountability and citizens' charters", "Accountability, Transparency & Citizens' Charter"],
      ["civil-services", "Civil services and bureaucratic reform", "Civil Services & Bureaucracy"],
      ["ngo-civil-society", "NGOs, civil society and charitable trusts", "NGOs, Civil Society & Charitable Trusts"]]]]},
  { name: "Social Justice", themes: [
    ["A. Vulnerable sections", [
      ["vulnerable", "Women, children and vulnerable sections", "Women, Children & Vulnerable Sections"]]],
    ["B. Human development", [
      ["poverty-hunger", "Poverty, hunger and inequality", "Poverty, Hunger & Inequality"],
      ["education", "Education and skills", "Education & Skills"],
      ["health", "Health", "Health"]]]]},
  { name: "International Relations", themes: [
    ["A. Neighbourhood and regions", [
      ["neighbourhood", "India and its neighbourhood", "India's Neighbourhood"],
      ["regions-energy", "Africa, Central Asia, West Asia and energy security", "Africa, Central Asia, West Asia & Energy Security"],
      ["diaspora", "Indian diaspora", "Indian Diaspora"]]],
    ["B. Major powers and global order", [
      ["major-powers", "Major powers and the Indo-Pacific", "Major Powers & Indo-Pacific (US, Japan, Israel, Russia, China)"],
      ["intl-institutions", "International institutions: UN, WTO, IMF, SCO and others", "International Institutions (UN, WTO, IMF, SCO...)"],
      ["global-order", "Global order and geopolitics", "Global Order & Geopolitics"]]]]},
];

const byT = {};
S.questions.forEach(q => (byT[q.topic] = byT[q.topic] || []).push(q));
const old = {}; (idx.papers.find(x => x.paper === "GS2") || { subjects: [] }).subjects.forEach(s => s.themes.forEach(t => t.topics.forEach(x => old[x.id] = x)));
let used = 0;
const subjects = PLAN.map(sub => {
  const blk = S.blocks.find(b => b.name === sub.name);
  const themes = sub.themes.map(([title, tops]) => ({
    title, topics: tops.map(([id, tt, src]) => {
      const qs = (byT[src] || []).sort((a, b) => b.year - a.year || a.qid.localeCompare(b.qid));
      if (!qs.length) throw new Error("no PYQs for " + src); used += qs.length;
      const o = old[id] || {};
      return { id, src, title: tt, units: [], status: o.status || "planned", ...(o.file ? { file: o.file } : {}), pyqs: qs.map(q => q.qid), rel: o.rel || [] };
    })
  }));
  const yrs = S.questions.filter(q => q.block === sub.name), y26 = yrs.filter(q => q.year === 2026).length;
  return { name: sub.name, units: [], about: `${blk.n} PYQs, 2013-2026, about ${Math.round(blk.n / 14)} questions (${Math.round(blk.marks / 14)} marks) every GS2 paper. 2026 asked ${y26}.`, themes };
});
if (used !== S.questions.length) console.warn("WARNING mapped", used, "of", S.questions.length);
idx.papers = idx.papers.filter(x => x.paper !== "GS2");
idx.papers.unshift({ paper: "GS2", subjects });
idx.updated = new Date().toISOString().slice(0, 10);
fs.writeFileSync(IX, JSON.stringify(idx, null, 1));
console.log("GS2 topics:", subjects.reduce((a, s) => a + s.themes.reduce((b, t) => b + t.topics.length, 0), 0), "PYQs mapped:", used);
