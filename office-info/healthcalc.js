/* ===== מחשבון ביטוח בריאות (19/11/2026) =====
   בוחרים בני משפחה (גיל, זכר/נקבה, תפקיד), מסמנים כיסויים, בוחרים חברות ואחוז הנחה – ומקבלים מחיר חודשי
   לכל חברה והשוואה ביניהן.
   המחירים: טבלה אחת של שורות מחיר (כיסוי + חברה + טווח גילאים + זכר/נקבה/תפקיד אם רלוונטי).
   - ישעיה מוסיף/מתקן מחירים ידנית בתוך המחשבון – נשמר בשרת (data_hprices.json) ומשותף לכל העובדים.
   כל השמות הגלובליים בקובץ מתחילים ב-hc / HC, כדי לא להתנגש בשמות של index.html (שם כפול מפיל את כל הדף). */

const HC_COVS = [
  /* בסיס = מחיר אחד לשלושת הכיסויים יחד (תרופות, השתלות, ניתוחים בחו"ל). המזהה נשאר "drugs" כדי ששורות המחיר השמורות ימשיכו לעבוד */
  {id: "drugs", g: "בסיס", t: "בסיס – תרופות, השתלות וניתוחים בחו\"ל", d: "מחיר אחד לשלושת הכיסויים; פוליסה אחידה בכל החברות"},
  {id: "surgil", g: "ניתוחים בישראל", t: "ניתוחים בישראל – מהשקל הראשון", d: "ללא תלות בשב\"ן"},
  {id: "surgshaban", g: "ניתוחים בישראל", t: "ניתוחים בישראל – משלים שב\"ן", d: "זול יותר; מופעל אחרי השב\"ן"},
  {id: "surgsh5k", g: "ניתוחים בישראל", t: "ניתוחים בישראל – משלים שב\"ן, השתתפות 5,000 ₪", d: "ניתוחים פרטיים בארץ; השתתפות עצמית 5,000 ₪ לניתוח"},
  {id: "consult", g: "אמבולטורי ושירותים", t: "ייעוץ ובדיקות", d: "התייעצויות, בדיקות, היריון"},
  {id: "fast", g: "אמבולטורי ושירותים", t: "אבחון רפואי מהיר", d: "מגיל 21", min: 21},
  {id: "online", g: "אמבולטורי ושירותים", t: "רופא אונליין", d: "ייעוץ מקוון"},
  {id: "home", g: "אמבולטורי ושירותים", t: "רופא ומעבדה בבית", d: "ביקור רופא ובדיקות מעבדה בבית"},
  {id: "comp", g: "אמבולטורי ושירותים", t: "רפואה משלימה", d: "דיקור, רפלקסולוגיה, כירופרקטיקה…"},
  {id: "kids", g: "אמבולטורי ושירותים", t: "אבחונים וטיפולים לילד", d: "לילדים עד גיל 20", max: 20},
  {id: "escort", g: "אמבולטורי ושירותים", t: "ליווי רפואי אחרי אירוע משמעותי", d: "מגיל 21", min: 21},
  /* 23/11/2026 – כיסויים שיש בתעריפונים ולא היו במחשבון (בקשת ישעיה) */
  {id: "tech", g: "אמבולטורי ושירותים", t: "טיפולים בטכנולוגיות מתקדמות ואביזרים רפואיים", d: "תא לחץ, הזרקות, טיפול בכאב, אביזרים רפואיים"},
  {id: "treat", g: "אמבולטורי ושירותים", t: "נספח טיפולים / סל טיפולים כללי", d: "פיזיותרפיה, טיפולים פרא-רפואיים, מרפאות כאב…"},
  {id: "sport", g: "אמבולטורי ושירותים", t: "רפואת ספורט", d: "אורתופד/קרדיולוג, פיזיותרפיה, פינוי באמבולנס"},
  {id: "crisis", g: "אמבולטורי ושירותים", t: "ניהול משברים (בר גפן)", d: "סיוע מול ביטוח לאומי, מס ומשרדי ממשלה אחרי אירוע רפואי"},
  {id: "ci", g: "פיצוי", t: "מחלות קשות", d: "פיצוי חד-פעמי; המחיר בטבלה הוא ל-100,000 ₪ ומחושב לפי הסכום שנבחר"}
];
/* מחלות קשות: המחיר בטבלה הוא לכל 100,000 ₪ פיצוי, והחישוב מכפיל לפי הסכום שנבחר (ברירת מחדל 100,000 ₪) */
const HC_CI_UNIT = 100000;
const HC_SURG = ["surgil", "surgshaban", "surgsh5k"];
const HC_MAXAGE = 76; /* גיל אחרון בטבלאות – גילאים מעל 76 לא מוצגים ולא נשמרים (בקשת ישעיה, 22/11/2026) */
const HC_ROLES = {main: "מבוטח ראשי", spouse: "בן/בת זוג", child: "ילד/ה"};
/* ישעיה יכול להוסיף כיסויים ולשנות שמות – נשמר בשרת ב-data_hprices.json (k:"c"), ומתעדכן אצל כולם */
let HCOV = null;
const hcCustom = () => (hcStore().find(r => r.k === "c") || {}).list || {};
const hcBaseCovs = () => {
  const cu = hcCustom();
  return HC_COVS.map(c => ({...c, t: cu[c.id] || c.t})).concat((cu._extra || []).map(c => ({g: "כיסויים נוספים", d: "כיסוי שהוסף ידנית", ...c})));
};
const hcCovList = () => HCOV || hcBaseCovs();
const HC_SITE = "מהאתר – \"השוואת מוצרים\" (מחירון לפני הנחות)";
const HC_KIDAGE = "גבול הגיל ילד/מבוגר לא מופיע באתר (הונח: ילד עד 20) – לוודא";

/* אין מחירי התחלה: ישעיה ממלא את כל המחירים ידנית ב"✏️ מילוי מחירים לפי חברה" (נשמר בשרת, data_hprices.json). 22/11/2026 */
const HC_SEED = [];

/* חברות שלא מוצגות במחשבון בכלל (לא בבחירה, לא בתוצאות ולא במילוי המחירים). מנורה הוחזרה – בקשת ישעיה 24/11/2026 */
const HC_HIDECOS = [];
/* ---------- מצב המחשבון (נשמר רק במחשב הזה, בלי שמות – רק גילאים) ---------- */
const HC = (() => {
  const def = {people: [{role: "main", age: "40", gnd: "m"}], covs: ["drugs", "surgil", "consult"],
    cos:["הראל", "מגדל", "כלל", "הפניקס", "מנורה", "איילון"], disc: {}, discCi: {}, discNote: {}, ciSum: String(HC_CI_UNIT), fco: "", fcov: ""};
  try { const s = JSON.parse(localStorage.getItem("hcState") || "null");
    /* מצב שמור מלפני האיחוד: השתלות/ניתוחים בחו"ל כבר כלולים בבסיס – מוחקים אותם וממפים לבסיס */
    if (s && Array.isArray(s.covs)){ const old = ["transplant", "surgabroad"];
      if (s.covs.some(c => old.includes(c)) && !s.covs.includes("drugs")) s.covs.unshift("drugs");
      s.covs = s.covs.filter(c => !old.includes(c)); }
    if (s && Array.isArray(s.people) && s.people.length){ const st = {...def, ...s, discCi: s.discCi || {}, discNote: s.discNote || {}};
      if (Array.isArray(st.cos)) st.cos = st.cos.filter(c => !HC_HIDECOS.includes(c)); /* מצב שמור שעוד כולל חברה מוסתרת */
      return st; } } catch (e) {}
  return def;
})();
const hcSave = () => { try { localStorage.setItem("hcState", JSON.stringify(HC)); } catch (e) {} };
const hcCos = () => (typeof COMPANIES_ALL !== "undefined" ? COMPANIES_ALL : ["הראל", "מגדל", "כלל", "הפניקס", "מנורה", "איילון"]).filter(c => !HC_HIDECOS.includes(c));
const hcE = s => (typeof esc === "function" ? esc(s) : String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c])));
const hcNis = n => (Math.round(n * 100) / 100).toLocaleString("he-IL", {minimumFractionDigits: 2, maximumFractionDigits: 2}) + " ₪";
const hcAdmin = () => typeof ME !== "undefined" && !!ME.admin;
const hcCov = id => hcCovList().find(c => c.id === id) || {t: id};

/* ---------- טבלת המחירים: מהשרת אם ישעיה כבר שמר, אחרת – מחירי ההתחלה מהאתר ---------- */
function hcStore(){ return (typeof STORE !== "undefined" && Array.isArray(STORE.hprices)) ? STORE.hprices : []; }
function hcRows(){ const st = hcStore(); return st.some(r => r.k === "meta") ? st.filter(r => r.k === "p") : HC_SEED; }
/* שתי הנחות נפרדות לכל חברה: בריאות (pct) ומחלות קשות (pctCi) – לפעמים שונות */
function hcDefDisc(co, ci){ const d = hcStore().find(r => r.k === "d" && r.co === co); return d ? +(ci ? d.pctCi : d.pct) || 0 : 0; }
function hcDisc(co, ci){ const m = ci ? HC.discCi : HC.disc;
  return m[co] != null && m[co] !== "" ? Math.min(100, Math.max(0, +m[co] || 0)) : hcDefDisc(co, ci); }
/* הערה חופשית ליד ההנחה (למשל "בתוקף עד 30/11", "רק עם שב"ן"). ריק במחשב הזה = ההערה ששמורה כברירת מחדל */
function hcDefNote(co){ const d = hcStore().find(r => r.k === "d" && r.co === co); return d && d.note ? String(d.note) : ""; }
function hcNote(co){ const v = HC.discNote[co]; return v != null ? String(v).trim() : hcDefNote(co); }
/* סכום הפיצוי במחלות קשות שנבחר (0 = לא הוזן) ושם הכיסוי בתוצאות – כולל הסכום */
function hcCiSum(){ const n = +String(HC.ciSum ?? "").replace(/[,\s₪]/g, ""); return n > 0 ? n : 0; }
const hcInt = n => Math.round(n).toLocaleString("he-IL");
function hcCovT(id){ return id === "ci" ? `${hcCov("ci").t} – פיצוי ${hcInt(hcCiSum())} ₪` : hcCov(id).t; }

/* עישון: sm = "" אם המחיר לא מחולק, אחרת "n" (לא מעשן) או "s" (מעשן). ברירת מחדל – לא מעשן */
const HC_SMS = [["n", "לא מעשן"], ["s", "מעשן"]];
const hcSm = per => per.sm === "s" ? "s" : "n";
const hcSmTxt = s => ({n: "לא מעשן", s: "מעשן"})[s] || "";
/* שורת המחיר המתאימה לאדם: גיל בטווח, זכר/נקבה ותפקיד אם צוינו. אם יש כמה – הכי ספציפית ואז הטווח הצר */
function hcFind(cov, co, per){
  const age = +per.age;
  /* מעשן/לא מעשן: שורה עם עישון מצוין מתאימה רק לאותו מצב; שורה בלי עישון מתאימה לשניהם */
  const m = hcRows().filter(r => r.cov === cov && r.co === co && age >= +r.from && age <= +r.to
    && (!r.gnd || r.gnd === per.gnd) && (!r.role || r.role === per.role)
    && (!r.sm || r.sm === hcSm(per)));
  m.sort((a, b) => ((b.role ? 2 : 0) + (b.gnd ? 1 : 0) + (b.sm ? 1 : 0)) - ((a.role ? 2 : 0) + (a.gnd ? 1 : 0) + (a.sm ? 1 : 0)) || (a.to - a.from) - (b.to - b.from));
  return m[0] || null;
}
/* עלות כיסוי אחד לאדם אחד בחברה אחת */
function hcCell(cov, co, per, depth){
  const c = hcCov(cov), age = +per.age;
  if (per.age === "" || isNaN(age)) return {st: "noage"};
  if ((c.min != null && age < c.min) || (c.max != null && age > c.max)) return {st: "skip"};
  if (cov === "ci" && !hcCiSum()) return {st: "skip"};
  const r = hcFind(cov, co, per);
  if (!r) return {st: "missing"};
  if (r.na) return {st: "na", r};
  if (r.same){
    if (HC.covs.includes(r.same)) return {st: "incl", r, v: 0, in: r.same};
    if (depth) return {st: "missing"};
    const x = hcCell(r.same, co, per, 1);
    return x.st === "ok" ? {st: "ok", r, v: x.v, via: r.same, verify: x.verify} : x;
  }
  if (r.price == null || r.price === "") return {st: "missing"};
  /* מחלות קשות: המחיר בטבלה ל-100,000 ₪ – מכפילים לפי הסכום שנבחר */
  const v = cov === "ci" ? +r.price * hcCiSum() / HC_CI_UNIT : +r.price;
  return {st: "ok", r, v, verify: !!r.verify};
}
/* הסכום הוא רק גבול תחתון: חסרים מחירים או שיש פריט שלא נמכר */
const hcLow = r => !!(r.missing || r.na);
function hcCalcAll(){
  const ppl = HC.people.filter(p => p.age !== "");
  const hasCi = HC.covs.includes("ci");
  return HC.cos.map(co => {
    let hSum = 0, ciSum = 0, missing = 0, na = 0, verify = 0;
    const covs = HC.covs.map(cov => {
      const cells = ppl.map(per => hcCell(cov, co, per));
      let v = 0;
      cells.forEach(x => { if (x.st === "ok"){ v += x.v; if (x.verify) verify++; } else if (x.st === "missing") missing++; else if (x.st === "na") na++; });
      if (cov === "ci") ciSum += v; else hSum += v;
      return {cov, cells, v, miss: cells.filter(x => x.st === "missing").length, na: cells.filter(x => x.st === "na").length,
        incl: cells.some(x => x.st === "incl"), any: cells.some(x => x.st !== "skip")};
    });
    /* הנחה נפרדת לבריאות ולמחלות קשות */
    const pct = hcDisc(co), pctCi = hcDisc(co, 1);
    const hAfter = hSum * (1 - pct / 100), ciAfter = ciSum * (1 - pctCi / 100);
    const sum = hSum + ciSum, after = hAfter + ciAfter;
    return {co, note: hcNote(co), sum, hSum, ciSum, pct, pctCi, hAfter, ciAfter, hasCi, after, save: sum - after, missing, na, verify, covs, ok: !missing && !na};
  });
}
/* כשחסרים מחירים – בכל זאת נותנים מחיר על מה שידוע (בקשת ישעיה 29/11/2026):
   noData = לחברה אין אף מחיר לבחירה הזו (לא מציגים "לפחות 0 ₪").
   cAfter = מחיר אחרי הנחה רק על הפריטים (כיסוי × אדם) שיש להם מחיר בכל החברות שיש להן נתונים – כך ההשוואה הוגנת.
   מחזיר כמה פריטים נספרו בהשוואה, ואילו כיסויים נשארו בחוץ */
function hcCommon(res){
  const okSt = x => x.st === "ok" || x.st === "incl";
  const live = res.filter(r => r.covs.some(c => c.cells.some(okSt)));
  res.forEach(r => { r.noData = !live.includes(r); r.cH = 0; r.cCi = 0; r.cAfter = 0; });
  const out = {live, counted: 0, dropCov: {}};
  if (!live.length) return out;
  live[0].covs.forEach((c0, ci) => c0.cells.forEach((x0, pi) => {
    const xs = live.map(r => r.covs[ci].cells[pi]);
    if (xs.every(x => x.st === "skip")) return;
    if (!xs.every(okSt)){ out.dropCov[c0.cov] = (out.dropCov[c0.cov] || 0) + 1; return; }
    out.counted++;
    live.forEach((r, k) => { if (xs[k].st === "ok"){ if (c0.cov === "ci") r.cCi += xs[k].v; else r.cH += xs[k].v; } });
  }));
  live.forEach(r => { r.cAfter = r.cH * (1 - r.pct / 100) + r.cCi * (1 - r.pctCi / 100); });
  return out;
}
/* שמות הכיסויים שחסר להם מחיר / שלא נמכרים בחברה – לתצוגה */
const hcMissNames = r => r.covs.filter(c => c.miss).map(c => hcCovT(c.cov));
const hcNaNames = r => r.covs.filter(c => c.na).map(c => hcCovT(c.cov));
/* תיאור ההנחה לתצוגה: "25%" או "בריאות 25% · מחלות קשות 10%" */
function hcDiscTxt(r){ return r.hasCi && r.pctCi !== r.pct ? `בריאות ${r.pct}% · מחלות קשות ${r.pctCi}%` : `${r.pct}%`; }

/* ---------- תצוגה ---------- */
function hcCss(){
  if (document.getElementById("hcCss")) return;
  document.head.insertAdjacentHTML("beforeend", `<style id="hcCss">
  #hcRoot .hc-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin:10px 0}
  #hcRoot .hc-p{border:1px solid var(--line,#ddd);border-radius:12px;padding:12px;background:var(--card,#fff)}
  #hcRoot .hc-p h4{margin:0 0 8px}
  #hcRoot .hc-per{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line,#ddd)}
  #hcRoot .hc-per select,#hcRoot .hc-per input{font:inherit;padding:4px 6px}
  #hcRoot .hc-per input[type=number]{width:70px}
  #hcRoot .hc-g{font-weight:700;margin:8px 0 2px;font-size:.85rem;color:var(--muted,#777)}
  #hcRoot label.hc-ck{display:flex;gap:6px;align-items:flex-start;padding:3px 0;cursor:pointer}
  #hcRoot label.hc-ck small{color:var(--muted,#777);display:block;font-size:.78rem}
  #hcRoot .hc-co{display:grid;grid-template-columns:22px 70px 84px 84px minmax(120px,1fr);gap:8px;align-items:center;padding:4px 0}
  #hcRoot .hc-co input[type=number]{width:64px;font:inherit;padding:3px 5px}
  #hcRoot .hc-co input[type=text]{width:100%;box-sizing:border-box;font:inherit;font-size:.85rem;padding:3px 6px}
  #hcRoot .hc-dnote{display:block;color:#5a4a00;background:#fff6d6;border-radius:6px;padding:2px 6px;margin-top:4px;font-size:.8rem;white-space:normal}
  #hcRoot td .hc-dnote{display:inline-block}
  #hcRoot .hc-co b{min-width:62px;border-inline-start:4px solid var(--co,#888);padding-inline-start:6px}
  #hcRoot .hc-coh{padding:0}#hcRoot .hc-coh b{border:0}
  #hcRoot .hc-coh small{color:var(--muted,#777);font-size:.78rem;font-weight:700}
  #hcRoot label.hc-cisum{display:flex;gap:6px;align-items:center;margin:0 26px 6px 0;font-size:.9rem}
  #hcRoot label.hc-cisum input{width:110px;font:inherit;padding:3px 6px}
  #hcRoot .hc-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0}
  #hcRoot .hc-card{border:1px solid var(--line,#ddd);border-top:5px solid var(--co,#888);border-radius:12px;padding:10px 12px;background:var(--card,#fff);position:relative}
  #hcRoot .hc-card.best{box-shadow:0 0 0 3px #2f8a6b55}
  #hcRoot .hc-card .big{font-size:1.45rem;font-weight:800;margin:4px 0}
  #hcRoot .hc-card .tag{position:absolute;top:-11px;inset-inline-start:10px;background:#2f8a6b;color:#fff;border-radius:10px;padding:1px 8px;font-size:.75rem}
  #hcRoot .hc-card small{display:block;color:var(--muted,#777)}
  #hcRoot .hc-card.hc-nodata{opacity:.7;border-top-style:dashed}
  #hcRoot .hc-card small.hc-cmn{color:var(--text,#333);background:#eef5f1;border-radius:6px;padding:2px 6px;margin:2px 0 4px}
  #hcRoot .hc-warn{color:#b3261e;font-size:.8rem;margin-top:4px}
  #hcRoot .hc-vf{color:#a06a00;font-size:.8rem}
  #hcRoot table.hc-t td,#hcRoot table.hc-t th{text-align:center;white-space:nowrap}
  #hcRoot table.hc-t th{position:static!important;top:auto!important}
  #hcRoot table.hc-t td:first-child{min-width:150px}
  #hcRoot table.hc-t td.hc-src{white-space:normal;text-align:start;min-width:160px;max-width:280px}
  #hcRoot table.hc-t td .vid-x{margin:0 2px}
  #hcRoot table.hc-t td:first-child,#hcRoot table.hc-t th:first-child{text-align:start;white-space:normal}
  #hcRoot .hc-miss{color:#b3261e;font-weight:700}
  #hcRoot .hc-na{color:#777}
  #hcRoot .hc-min{background:#2f8a6b1f;font-weight:700}
  #hcRoot .hc-tot td{font-weight:800;border-top:2px solid var(--line,#bbb)}
  #hcRoot .hc-act{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
  #hcRoot .hc-adm{margin-top:18px}
  #hcRoot .hc-adm summary{cursor:pointer;font-weight:700}
  #hcRoot .hc-src{font-size:.75rem;color:var(--muted,#888)}
  #hcRoot .hc-plus{border:0;background:none;color:inherit;cursor:pointer;text-decoration:underline;font:inherit;padding:0}
  #hcRoot .hc-grid{border:1px solid var(--line,#ddd);border-radius:12px;padding:12px;margin:10px 0;background:var(--card,#fff)}
  #hcRoot .hc-grid h4{margin:10px 0 4px}
  #hcRoot .hc-grid .chip.on{background:#2f6f8f;color:#fff;border-color:#2f6f8f}
  #hcRoot .hc-gt table.hc-t td,#hcRoot .hc-gt table.hc-t th{padding:3px 4px}
  #hcRoot .hc-gt table.hc-t td:first-child{min-width:0}
  #hcRoot .hc-gt table.hc-t th{white-space:normal;font-size:.74rem;min-width:72px;max-width:96px;vertical-align:bottom;line-height:1.2}
  #hcRoot .hc-gt input[type=text]{width:68px;font:inherit;padding:3px 4px;text-align:center;border:1px solid var(--line,#ccc);border-radius:6px}
  #hcRoot .hc-gt input.hc-age{width:44px;background:#f4f7fa}
  #hcRoot .hc-gt input:disabled{background:#eee;color:#aaa}
  #hcRoot .hc-gna td{font-size:.78rem;color:var(--muted,#777)}
  #hcRoot .hc-gt{max-height:520px;overflow:auto}
  #hcRoot .hc-gt thead th{position:sticky!important;top:0!important;z-index:1}
  #hcRoot .hc-gci{max-width:420px}
  #hcRoot .hc-gsave{position:sticky;bottom:0;background:var(--card,#fff);padding:8px 0;border-top:1px solid var(--line,#ddd);align-items:center}
  @media print{#hcRoot .hc-in,#hcRoot .hc-act,#hcRoot .hc-adm,#hcRoot .hc-plus{display:none!important}}
  </style>`);
}
function hcPeopleHtml(){
  return HC.people.map((p, i) => `<div class="hc-per">
    <select data-hcp="${i}|role" aria-label="תפקיד">${Object.entries(HC_ROLES).map(([k, l]) => `<option value="${k}"${p.role === k ? " selected" : ""}>${l}</option>`).join("")}</select>
    <label>גיל <input type="number" min="0" max="120" data-hcp="${i}|age" value="${hcE(p.age)}"></label>
    <select data-hcp="${i}|gnd" aria-label="זכר/נקבה"><option value="m"${p.gnd === "m" ? " selected" : ""}>זכר</option><option value="f"${p.gnd === "f" ? " selected" : ""}>נקבה</option></select>
    <select data-hcp="${i}|sm" aria-label="עישון">${HC_SMS.map(([k, l]) => `<option value="${k}"${hcSm(p) === k ? " selected" : ""}>${l}</option>`).join("")}</select>
    ${HC.people.length > 1 ? `<button type="button" class="vid-x" data-hcdel="${i}" title="הסרה">✕</button>` : ""}</div>`).join("");
}
function hcCovsHtml(){
  let g = "";
  return hcCovList().map(c => {
    const head = c.g !== g ? `<div class="hc-g">${hcE(c.g)}</div>` : ""; g = c.g;
    const ci = c.id === "ci" ? `<label class="hc-cisum">סכום הפיצוי <input type="number" min="0" step="10000" data-hccisum="1" value="${hcE(HC.ciSum ?? "")}" aria-label="סכום פיצוי מחלות קשות"> ₪</label>` : "";
    return head + `<label class="hc-ck"><input type="checkbox" data-hccov="${c.id}"${HC.covs.includes(c.id) ? " checked" : ""}><span>${hcE(c.t)}<small>${hcE(c.d)}</small></span></label>` + ci;
  }).join("");
}
function hcCosHtml(){
  const col = typeof CO_COLOR !== "undefined" ? CO_COLOR : {};
  const val = (m, co, ci) => hcE(m[co] != null && m[co] !== "" ? m[co] : hcDefDisc(co, ci));
  return `<div class="hc-co hc-coh"><span></span><b></b><small>הנחה בריאות</small><small>הנחה מחלות קשות</small><small>הערה להנחה</small></div>` +
    hcCos().map(co => `<div class="hc-co" style="--co:${col[co] || "#888"}">
    <input type="checkbox" data-hcco="${hcE(co)}"${HC.cos.includes(co) ? " checked" : ""} aria-label="${hcE(co)}"><b>${hcE(co)}</b>
    <label><input type="number" min="0" max="100" step="1" data-hcdisc="${hcE(co)}" value="${val(HC.disc, co)}" aria-label="הנחה בריאות – ${hcE(co)}">%</label>
    <label><input type="number" min="0" max="100" step="1" data-hcdiscci="${hcE(co)}" value="${val(HC.discCi, co, 1)}" aria-label="הנחה מחלות קשות – ${hcE(co)}">%</label>
    <input type="text" maxlength="120" data-hcdnote="${hcE(co)}" value="${hcE(HC.discNote[co] != null ? HC.discNote[co] : hcDefNote(co))}" placeholder="למשל: בתוקף עד…" aria-label="הערה להנחה – ${hcE(co)}"></div>`).join("");
}
function renderHealthCalc(){
  hcCss();
  const html = `<div id="hcRoot">
    <div class="notice">מחשבון מחיר חודשי לביטוח בריאות לכל המשפחה. מזינים את בני המשפחה, מסמנים כיסויים, בוחרים חברות ואחוז הנחה – והחישוב וההשוואה מתעדכנים מיד.
      המחירים הם מחירון חודשי לפני הנחות, מתוך הנתונים שבאתר ומה שעודכן ידנית; כל חברה מצמידה למדד מתאריך אחר, ולכן התוצאה משוערת. המחיר הסופי – לפי הצעת החברה.</div>
    <div class="hc-in">
      <div class="hc-p"><h4>👨‍👩‍👧 בני המשפחה</h4>${hcPeopleHtml()}
        <div class="hc-act"><button type="button" class="ed-add" data-hcadd="spouse">+ בן/בת זוג</button><button type="button" class="ed-add" data-hcadd="child">+ ילד/ה</button></div></div>
      <div class="hc-p"><h4>🩺 כיסויים</h4>
        <div class="chips"><button type="button" class="chip" data-hcpreset="basic">בסיס</button><button type="button" class="chip" data-hcpreset="std">בסיס + ניתוחים + ייעוץ</button><button type="button" class="chip" data-hcpreset="all">הכול</button><button type="button" class="chip" data-hcpreset="none">ניקוי</button></div>
        ${hcCovsHtml()}
        ${hcAdmin() ? `<div class="hc-act"><button type="button" class="al-more" data-hccovedit="1" title="הוספת כיסוי חדש או שינוי שם של כיסוי קיים – מתעדכן אצל כל העובדים">✏️ עריכת הכיסויים</button></div>` : ""}</div>
      <div class="hc-p"><h4>🏢 חברות ואחוז הנחה</h4>${hcCosHtml()}
        ${hcAdmin() ? `<div class="hc-act"><button type="button" class="al-more" data-hcsavedisc="1" title="ההנחות שכתובות עכשיו ייטענו אוטומטית בכל חישוב, אצל כל העובדים">💾 שמירת ההנחות כברירת מחדל</button></div>` : ""}</div>
    </div>
    <div id="hcOut"></div>
    <details class="hc-adm"${HC.adm || (hcAdmin() && !hcRows().length) ? " open" : ""} data-hcadm="1"><summary>📝 ${hcAdmin() ? "מילוי ועדכון מחירים" : "טבלת המחירים"} (${hcRows().length} שורות)</summary><div id="hcGrid"></div><div id="hcTbl"></div></details>
  </div>`;
  setTimeout(() => { hcOut(); hcGridOut(); hcTbl(); }, 0);
  return {html, hits: 0};
}
function hcCellHtml(x, co, cov){
  const per = x.per;
  if (x.st === "skip") return `<span class="hc-na">—</span>`;
  if (x.st === "na") return `<span class="hc-na">לא נמכר</span>`;
  if (x.st === "incl") return `<span class="hc-na">כלול ב${hcE(hcCov(x.in).t)}</span>`;
  if (x.st === "missing") return `<span class="hc-miss">חסר מחיר</span>${hcAdmin() ? ` <button type="button" class="hc-plus" data-hcaddp="${hcE(cov)}|${hcE(co)}|${hcE(per ? per.age : "")}|${hcE(per ? per.gnd : "")}|${hcE(per ? per.role : "")}">➕</button>` : ""}`;
  return hcNis(x.v) + (x.verify ? ` <span class="hc-vf" title="${hcE(HC_KIDAGE)}">⚠</span>` : "");
}
function hcOut(){
  const out = document.getElementById("hcOut"); if (!out) return;
  const ppl = HC.people.filter(p => p.age !== "");
  if (!ppl.length){ out.innerHTML = `<p class="muted">יש להזין גיל לפחות לאדם אחד.</p>`; return; }
  if (!HC.covs.length || !HC.cos.length){ out.innerHTML = `<p class="muted">יש לסמן לפחות כיסוי אחד וחברה אחת.</p>`; return; }
  const res = hcCalcAll();
  /* מחיר חלקי: כל חברה מקבלת מחיר על מה שידוע. ההשוואה ו"הזול ביותר" – על הפריטים שיש להם מחיר בכל החברות */
  const {live, counted, dropCov} = hcCommon(res);
  const partial = live.some(hcLow);
  const canBest = live.length > 1 && counted > 0;
  const best = canBest ? Math.min(...live.map(r => r.cAfter)) : null;
  const isBest = r => canBest && !r.noData && Math.abs(r.cAfter - best) < 0.005;
  const bestTag = partial ? "הזול בכיסויים המשותפים" : "הזול ביותר";
  const col = typeof CO_COLOR !== "undefined" ? CO_COLOR : {};
  const order = [...res].sort((a, b) => (a.noData - b.noData) || a.cAfter - b.cAfter || a.after - b.after);
  const dropTxt = Object.keys(dropCov).map(c => hcCovT(c)).join(", ");
  /* שלוש אפשרויות הניתוחים בישראל הן חלופות – בדרך כלל בוחרים אחת */
  const both = HC.covs.filter(id => HC_SURG.includes(id)).length > 1;
  const cards = order.map(r => r.noData ? `<div class="hc-card hc-nodata" style="--co:${col[r.co] || "#888"}">
    <b>${hcE(r.co)}</b><div class="big">—</div>
    <small>אין עדיין מחירים לחברה הזו לכיסויים ולגילאים שנבחרו${hcAdmin() ? " – אפשר להוסיף ב\"📝 מילוי ועדכון מחירים\"" : ""}.</small>
    ${r.note ? `<span class="hc-dnote">📝 ${hcE(r.note)}</span>` : ""}</div>` : `<div class="hc-card${isBest(r) ? " best" : ""}" style="--co:${col[r.co] || "#888"}">
    ${isBest(r) ? `<span class="tag">${bestTag}</span>` : ""}
    <b>${hcE(r.co)}</b><div class="big">${hcLow(r) ? "לפחות " : ""}${hcNis(r.after)}</div>
    ${partial && canBest ? `<small class="hc-cmn">בהשוואה על הכיסויים המשותפים: <b>${hcNis(r.cAfter)}</b></small>` : ""}
    <small>לחודש, אחרי הנחה: ${hcDiscTxt(r)}</small><small>לפני הנחה: ${hcNis(r.sum)}${r.save ? ` · חיסכון: ${hcNis(r.save)}` : ""}</small>
    ${r.hasCi && r.ciSum ? `<small>מתוכם מחלות קשות: ${hcNis(r.ciAfter)}</small>` : ""}
    ${r.note ? `<span class="hc-dnote">📝 ${hcE(r.note)}</span>` : ""}
    ${r.missing ? `<div class="hc-warn">⚠ המחיר כולל רק את מה שידוע. חסר מחיר: ${hcE(hcMissNames(r).join(", "))}</div>` : ""}
    ${r.na ? `<div class="hc-warn">⚠ לא נמכר בחברה הזו: ${hcE(hcNaNames(r).join(", "))}</div>` : ""}
    ${r.verify ? `<div class="hc-vf">⚠ ${r.verify} מחירים לפי גבול גיל משוער (ילד/מבוגר) – לוודא</div>` : ""}</div>`).join("");
  /* טבלה מפורטת: שורה לכל כיסוי, עמודה לכל חברה – סכום לכל המשפחה */
  const rowsCov = HC.covs.map(cov => {
    const vals = res.map(r => r.covs.find(c => c.cov === cov));
    const okVals = vals.filter(v => v.any && !v.miss && !v.na && !v.incl && v.v > 0).map(v => v.v);
    const mn = okVals.length > 1 ? Math.min(...okVals) : null;
    return `<tr><td>${hcE(hcCovT(cov))}</td>${vals.map((v, i) => {
      if (!v.any) return `<td class="hc-na">—</td>`;
      let h = v.v ? hcNis(v.v) : "";
      if (v.incl && !v.v) h = `<span class="hc-na">כלול</span>`;
      if (v.miss) h += `${h ? "<br>" : ""}<span class="hc-miss">חסר ל-${v.miss}</span>${hcAdmin() ? ` <button type="button" class="hc-plus" data-hcaddp="${hcE(cov)}|${hcE(res[i].co)}|||">➕</button>` : ""}`;
      if (v.na) h += `${h ? "<br>" : ""}<span class="hc-na">לא נמכר (${v.na})</span>`;
      return `<td class="${mn != null && v.v === mn && !v.miss ? "hc-min" : ""}">${h || "—"}</td>`;
    }).join("")}</tr>`;
  }).join("");
  const table = `<div class="tbl"><table class="hc-t"><thead><tr><th>כיסוי (כל המשפחה)</th>${res.map(r => `<th style="color:${col[r.co] || "inherit"}">${hcE(r.co)}</th>`).join("")}</tr></thead>
    <tbody>${rowsCov}
    <tr class="hc-tot"><td>סה"כ לפני הנחה</td>${res.map(r => `<td>${r.noData ? "—" : hcNis(r.sum)}</td>`).join("")}</tr>
    ${HC.covs.includes("ci")
      ? `<tr><td>הנחה – בריאות</td>${res.map(r => `<td>${r.pct}%</td>`).join("")}</tr>
         <tr><td>הנחה – מחלות קשות</td>${res.map(r => `<td>${r.pctCi}%</td>`).join("")}</tr>`
      : `<tr><td>הנחה</td>${res.map(r => `<td>${r.pct}%</td>`).join("")}</tr>`}
    ${res.some(r => r.note) ? `<tr><td>הערה להנחה</td>${res.map(r => `<td>${r.note ? `<span class="hc-dnote">${hcE(r.note)}</span>` : "—"}</td>`).join("")}</tr>` : ""}
    <tr class="hc-tot"><td>סה"כ לחודש אחרי הנחה</td>${res.map(r => `<td class="${!partial && isBest(r) ? "hc-min" : ""}">${r.noData ? "—" : (hcLow(r) ? "לפחות " : "") + hcNis(r.after)}</td>`).join("")}</tr>
    <tr><td>לשנה (אחרי הנחה)</td>${res.map(r => `<td>${r.noData ? "—" : (hcLow(r) ? "לפחות " : "") + hcNis(r.after * 12)}</td>`).join("")}</tr>
    ${partial && canBest ? `<tr class="hc-tot"><td>השוואה על הכיסויים המשותפים (לחודש, אחרי הנחה)</td>${res.map(r => `<td class="${isBest(r) ? "hc-min" : ""}">${r.noData ? "—" : hcNis(r.cAfter)}</td>`).join("")}</tr>` : ""}</tbody></table></div>`;
  /* פירוט לכל אדם */
  const perPerson = ppl.map(per => `<h4 style="margin:12px 0 4px">${hcE(HC_ROLES[per.role] || "")}, גיל ${hcE(per.age)} (${per.gnd === "f" ? "נקבה" : "זכר"})</h4>
    <div class="tbl"><table class="hc-t"><thead><tr><th>כיסוי</th>${res.map(r => `<th>${hcE(r.co)}</th>`).join("")}</tr></thead><tbody>
    ${HC.covs.map(cov => `<tr><td>${hcE(hcCovT(cov))}</td>${res.map(r => { const x = {...hcCell(cov, r.co, per), per}; return `<td>${hcCellHtml(x, r.co, cov)}</td>`; }).join("")}</tr>`).join("")}
    </tbody></table></div>`).join("");
  const noDataTxt = res.filter(r => r.noData).map(r => r.co).join(", ");
  const partialMsg = partial
    ? `ℹ️ לחלק מהכיסויים / הגילאים חסר מחיר, ולכן כל חברה מקבלת מחיר על מה שידוע ("לפחות").${canBest ? ` כדי להשוות בצורה הוגנת – "השוואה על הכיסויים המשותפים" סופרת רק את מה שיש לו מחיר בכל החברות${dropTxt ? ` (בלי: ${hcE(dropTxt)})` : ""}, ולפיה נקבע "${bestTag}".` : " אין מספיק כיסויים משותפים כדי לקבוע מי הזול."}`
    : "";
  const noDataMsg = noDataTxt ? ` אין עדיין מחירים ל${hcE(noDataTxt)} – ${noDataTxt.includes(",") ? "הן מוצגות" : "היא מוצגת"} בסוף בלי מחיר.` : "";
  out.innerHTML = `${partialMsg || noDataMsg ? `<div class="alert"><span>${partialMsg || "ℹ️"}${noDataMsg}${hcAdmin() ? " השלמת מחירים: ➕ בטבלה למטה." : ""}</span></div>` : ""}${both ? `<div class="alert red"><span>⚠ סומנו כמה אפשרויות של ניתוחים בישראל (מהשקל הראשון / משלים שב\"ן / משלים שב\"ן בהשתתפות 5,000 ₪) – בדרך כלל בוחרים אחת מהן.</span></div>` : ""}
    <div class="hc-cards">${cards}</div>
    <div class="hc-act"><button type="button" class="print-btn" data-hccopy="1">📋 העתקת סיכום ללקוח</button><button type="button" class="print-btn" data-print="hcalc">🖨️ הדפסה / PDF ללקוח</button></div>
    ${table}
    <details><summary><b>👤 פירוט לכל אחד מבני המשפחה</b></summary>${perPerson}</details>
    <p class="hc-src">⚠ = המחיר לפי גבול גיל משוער בין ילד למבוגר. "חסר מחיר" = אין עדיין מחיר בטבלה לגיל / לחברה הזו${hcAdmin() ? " – לחיצה על ➕ מוסיפה אותו" : " – ישעיה יכול להוסיף"}. "לפחות" = הסכום לא כולל פריטים בלי מחיר.</p>`;
}
function hcSummaryText(){
  const all = hcCalcAll(); hcCommon(all);
  /* ללקוח: רק חברות שיש להן מחיר. מחיר חלקי – עם פירוט מה לא כלול */
  const res = all.filter(r => !r.noData).sort((a, b) => a.cAfter - b.cAfter || a.after - b.after);
  const ppl = HC.people.filter(p => p.age !== "").map(p => `${HC_ROLES[p.role]} ${p.age}`).join(", ");
  const notIn = r => [...hcMissNames(r), ...hcNaNames(r)];
  return [`הצעת מחיר משוערת – ביטוח בריאות (${new Date().toLocaleDateString("he-IL")})`,
    `מבוטחים: ${ppl}`, `כיסויים: ${HC.covs.map(c => hcCovT(c)).join(", ")}`, "",
    ...res.map(r => `${r.co}: ${hcLow(r) ? "לפחות " : ""}${hcNis(r.after)} לחודש${r.save ? ` (לפני הנחה ${hcNis(r.sum)}, הנחה: ${hcDiscTxt(r)})` : ""}${hcLow(r) ? ` – לא כולל: ${notIn(r).join(", ")}` : ""}`),
    "", "המחירים משוערים, לפי מחירוני החברות לפני הצמדה עדכנית למדד. המחיר הסופי נקבע בהצעת החברה ובפוליסה.",
    "ישעיה גליק – בטוח בשבילך · נתי קלמן סוכנות לביטוח בע\"מ"].join("\n");
}

/* ---------- טבלת המחירים (צפייה לכולם, עריכה רק לישעיה) ---------- */
function hcTbl(){
  const box = document.getElementById("hcTbl"); if (!box) return;
  const all = hcRows();
  const rows = all.filter(r => (!HC.fcov || r.cov === HC.fcov) && (!HC.fco || r.co === HC.fco))
    .sort((a, b) => hcCovList().findIndex(c => c.id === a.cov) - hcCovList().findIndex(c => c.id === b.cov) || a.co.localeCompare(b.co, "he") || a.from - b.from);
  const sel = (attr, cur, opts) => `<select ${attr}><option value="">הכול</option>${opts.map(([v, l]) => `<option value="${hcE(v)}"${v === cur ? " selected" : ""}>${hcE(l)}</option>`).join("")}</select>`;
  const who = r => [r.gnd === "m" ? "זכר" : r.gnd === "f" ? "נקבה" : "", r.role ? HC_ROLES[r.role] : ""].filter(Boolean).join(", ") || "כולם";
  const val = r => r.na ? "לא נמכר" : r.same ? `כלול ב${hcCov(r.same).t}` : (r.price == null || r.price === "" ? "—" : hcNis(+r.price) + (r.cov === "ci" ? ` ל-${hcInt(HC_CI_UNIT)} ₪` : ""));
  box.innerHTML = `<h4 style="margin:14px 0 4px">📋 כל שורות המחיר</h4><p class="muted">${hcAdmin() ? "כל שינוי נשמר בשרת ומתעדכן אצל כל העובדים. כאן גם מחירים מיוחדים (לפי זכר/נקבה / תפקיד) – \"➕ הוספת מחירים\"." : "רק ישעיה יכול לעדכן מחירים."}
    ${all.length ? "" : " עדיין אין מחירים במחשבון."}</p>
    <div class="hc-act"><label>כיסוי ${sel("data-hcf=\"cov\"", HC.fcov, hcCovList().map(c => [c.id, c.t]))}</label>
      <label>חברה ${sel("data-hcf=\"co\"", HC.fco, hcCos().map(c => [c, c]))}</label>
      ${hcAdmin() ? `<button type="button" class="ed-add" data-hcaddp="${hcE(HC.fcov)}|${hcE(HC.fco)}|||">➕ הוספת מחירים</button>` : ""}</div>
    <div class="tbl"><table class="hc-t"><thead><tr><th>כיסוי</th><th>חברה</th><th>גילאים</th><th>למי</th><th>מחיר חודשי</th><th>הערה / מקור</th>${hcAdmin() ? "<th></th>" : ""}</tr></thead><tbody>
    ${rows.map(r => `<tr><td>${hcE(hcCov(r.cov).t)}</td><td>${hcE(r.co)}</td><td>${r.from}–${r.to}</td><td>${hcE(who(r))}</td><td>${hcE(val(r))}${r.verify ? ` <span class="hc-vf" title="${hcE(HC_KIDAGE)}">⚠</span>` : ""}</td>
      <td class="hc-src">${hcE(r.note || "")}${r.note ? "<br>" : ""}${r.srcTxt ? hcE(r.srcTxt) : r.src === "site" ? hcE(HC_SITE) : `עודכן ידנית${r.upd ? " " + hcE(r.upd) : ""}`}</td>
      ${hcAdmin() ? `<td><button type="button" class="vid-x" data-hcedit="${hcE(r.id)}" title="עריכה">✏️</button><button type="button" class="vid-x" data-hcrm="${hcE(r.id)}" title="מחיקה">🗑</button></td>` : ""}</tr>`).join("") || `<tr><td colspan="7" class="empty">אין שורות מחיר לסינון הזה.</td></tr>`}
    </tbody></table></div>`;
}
/* שמירה בשרת: כל הטבלה + ההנחות + שמות הכיסויים. סימון "meta" = מעכשיו הטבלה של ישעיה היא המקור (לא מחירי ההתחלה).
   prices/discs = null פירושם "לא נוגעים" – נשארים כפי שהם */
async function hcPersist(prices, discs, covs){
  if (typeof STORE === "undefined" || typeof saveStore !== "function") return false;
  const st = hcStore(), oldDiscs = st.filter(r => r.k === "d"), oldCovs = st.filter(r => r.k === "c");
  const prev = STORE.hprices;
  STORE.hprices = [st.find(r => r.k === "meta") || {k: "meta", upd: (typeof todayISO === "function" ? todayISO() : "")},
    ...(prices || st.filter(r => r.k === "p")),
    ...(discs || oldDiscs),
    ...(covs ? [{k: "c", list: covs}] : oldCovs)];
  const ok = await saveStore("hprices");
  if (!ok) STORE.hprices = prev;
  return ok;
}
function hcModal(title, r, onSave){
  const covOpts = hcCovList().map(c => `<option value="${c.id}"${r.cov === c.id ? " selected" : ""}>${hcE(c.t)}</option>`).join("");
  const coOpts = hcCos().map(c => `<option${r.co === c ? " selected" : ""}>${hcE(c)}</option>`).join("");
  const isNew = !r.id;
  openModal(title, "המחיר החודשי לפני הנחה. נשמר בשרת ומתעדכן אצל כל העובדים.",
    `<label>כיסוי<select name="cov">${covOpts}</select></label>
     <label>חברה<select name="co">${coOpts}</select></label>
     <div class="rk-row"><label>מגיל<input type="number" name="from" min="0" max="120" value="${hcE(r.from ?? "")}"></label><label>עד גיל<input type="number" name="to" min="0" max="120" value="${hcE(r.to ?? "")}"></label></div>
     <label>מחיר חודשי (₪) <small class="muted">– במחלות קשות: המחיר לכל ${hcInt(HC_CI_UNIT)} ₪ פיצוי</small><input type="number" name="price" step="0.01" min="0" value="${hcE(r.price ?? "")}"></label>
     <div class="rk-row"><label>זכר/נקבה<select name="gnd"><option value="">כולם</option><option value="m"${r.gnd === "m" ? " selected" : ""}>זכר</option><option value="f"${r.gnd === "f" ? " selected" : ""}>נקבה</option></select></label>
       <label>תפקיד<select name="role"><option value="">כולם</option>${Object.entries(HC_ROLES).map(([k, l]) => `<option value="${k}"${r.role === k ? " selected" : ""}>${l}</option>`).join("")}</select></label></div>
     <label class="ed-delrow"><input type="checkbox" name="na"${r.na ? " checked" : ""}> החברה לא מוכרת את הכיסוי הזה לגילאים האלה</label>
     <label>הערה (לא חובה)<input name="note" value="${hcE(r.note || "")}" placeholder="למשל: לפי מחירון 01/2026"></label>
     ${isNew ? `<label>או הדבקה של טבלה שלמה מאקסל – שורה לכל טווח: מגיל, עד גיל, מחיר (מופרדים בטאב, פסיק או רווח)<textarea name="bulk" rows="5" placeholder="0	20	8.40&#10;21	30	14.10&#10;31	40	24.18"></textarea></label>` : ""}`,
    onSave);
}
/* ---------- עריכת הכיסויים (רק לישעיה): שינוי שם, כיסוי חדש, הסרה ----------
   השמות והכיסויים החדשים נשמרים בשרת; המחירים נשארים לפי מזהה הכיסוי, ולכן שינוי שם לא נוגע בהם. */
function hcOpenCovEditor(){
  const custom = hcCustom(), list = hcBaseCovs(); /* כולל גם את הכיסויים שהוספו */
  const rows = list.map(c => `<tr>
    <td><input value="${hcE(c.t)}" data-hciamp="${hcE(c.id)}"></td><td>${c.id === "ci" ? "מחלות קשות (גבר / אישה)" : hcE(c.g || "")}</td>
    <td>${HC_COVS.some(z => z.id === c.id) ? `<button type="button" class="vid-x" data-hcirest="${hcE(c.id)}" title="חזרה לשם המקורי: ${hcE((HC_COVS.find(z => z.id === c.id) || {}).t || "")}">↺</button>` : `<button type="button" class="vid-x" data-hcirm="${hcE(c.id)}" title="מחיקת הכיסוי">✕</button>`}</td></tr>`).join("");
  openModal("✏️ עריכת הכיסויים", "שינוי שם מתעדכן אצל כל העובדים ומשאיר את המחירים במקומם. כיסוי חדש מקבל עמודה ריקה למילוי מחירים. <b>מחלות קשות</b> נשארת תמיד, ומחשבת גבר ואישה בנפרד.",
    `<div class="tbl"><table class="hc-t"><thead><tr><th>שם הכיסוי</th><th>היכן מוצג</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
     <label>כיסוי חדש<input name="newcov" placeholder="למשל: השתלות בחו&quot;ל – הרחבה" maxlength="80"></label>
     <label>קבוצה <small class="muted">(כותרת מעל הכיסויים ברשימה)</small><input name="newg" value="כיסויים נוספים" maxlength="40"></label>`,
    async v => {
      const map = {}, extra = [...(custom._extra || [])];
      const rowsNow = [...document.querySelectorAll("[data-hciamp]")];
      const nameOf = id => { const c = list.find(z => z.id === id) || {}; const el = rowsNow.find(e => e.dataset.hciamp === id); return {c, val: el ? el.value.trim() : c.t}; };
      const name = String(v.newcov || "").trim(), g = String(v.newg || "").trim() || "כיסויים נוספים";
      const changes = rowsNow.map(e => nameOf(e.dataset.hciamp)).filter(({c, val}) => { const orig = c.id === "ci" ? c.t : (custom[c.id] || c.t); return val && val !== orig; });
      if (changes.some(({val}) => val.length > 80)){ alert("שם הכיסוי ארוך מדי (עד 80 תווים)."); return; }
      if (name){
        const id = "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        extra.push({id, t: name, g, d: "כיסוי שהוסף ידנית"});
      }
      changes.forEach(({c, val}) => {
        if (c.id === "ci" || HC_COVS.some(z => z.id === c.id)) map[c.id] = val; /* כיסוי בסיס: שם אחר מהמקורי */
        else { const e = extra.find(z => z.id === c.id); if (e) e.t = val; }   /* כיסוי שהוסף: השם נשמר ברשימה שלו */
      });
      map._extra = extra;
      if (await hcPersist(null, null, map)){ HCOV = null; hcRerender(); alert("הכיסויים עודכנו אצל כל העובדים."); }
      else alert("השמירה נכשלה – לנסות שוב.");
    });
}
function hcReadRow(v, base){
  const num = x => (x === "" || x == null || isNaN(+x)) ? null : +x;
  return {...base, k: "p", cov: v.cov, co: v.co, from: num(v.from) ?? 0, to: num(v.to) ?? 120, price: v.na === "on" ? null : num(v.price),
    gnd: v.gnd || "", role: v.role || "", na: v.na === "on" ? 1 : 0, note: v.note || "", src: "manual", upd: (typeof todayISO === "function" ? todayISO() : ""), verify: 0, same: ""};
}
const hcId = () => "m" + Math.random().toString(36).slice(2, 9);
/* המחשבון יושב בלשונית בתוך עמוד הבריאות (#hcalcp) – בונים מחדש רק אותו */
function hcRerender(){
  const p = document.getElementById("hcalcp");
  if (p && document.getElementById("hcRoot") && p.contains(document.getElementById("hcRoot")) && typeof hcalcPanel === "function") hcalcPanel();
  else if (typeof renderSections === "function") renderSections();
}

/* ---------- ✏️ מילוי מחירים לפי חברה (רק לישעיה) ----------
   טבלה אחת לכל חברה: שורה לכל טווח גילאים, עמודה לכל כיסוי. מחלות קשות – טבלה נפרדת עם גבר / אישה.
   בשמירה שורות סמוכות עם אותו מחיר מתאחדות. מחירים מיוחדים (לפי תפקיד / זכר/נקבה / "כלול ב…") נשארים כמו שהם ונערכים בטבלה למטה. */
const HC_GCOVS = () => hcCovList().filter(c => c.id !== "ci");
const HC_BANDS = [[0, 20], [21, 30], [31, 40], [41, 50], [51, 55], [56, 60], [61, 65], [66, 70], [71, HC_MAXAGE]];
const HC_CIBANDS = [[0, 17], ...Array.from({length: HC_MAXAGE - 17}, (_, i) => [18 + i, 18 + i])];
/* עמודות מחלות קשות בטבלת המילוי: key בתא, רשימת התאים שבהם הערך "נחשב", שם התצוגה */
const CI_KEY = ["m", "ms", "f", "fs"];
const HC_CICOLS = [["m", "גבר"], ["ms", "גבר מעשן"], ["f", "אישה"], ["fs", "אישה מעשנת"]];
const hcCiShow = (smOn, k, c) => smOn || (k === "ms" || k === "fs") ? c[k] : (k === "m" ? c.m : c.f);
let HCG = null; /* טיוטת המילוי של החברה שנבחרה (לא נשמרת עד "שמירה") */
/* עישון במחלות קשות הוא חלק מטבלת המילוי (עמודות מעשן) – לא "מחיר מיוחד", אחרת נשמר פעמיים */
const hcSpecial = r => !!(r.role || r.same || (r.cov !== "ci" && (r.gnd || r.sm)));
const hcNum = s => { const x = String(s ?? "").replace(/[₪,\s]/g, ""); return x === "" ? null : +x; };
/* טווחי הגילאים מתוך השורות הקיימות (כל נקודת התחלה/סוף = גבול), או ברירת המחדל אם אין */
function hcBandsFrom(rows, def){
  if (!rows.length) return def.map(b => [...b]);
  const cuts = new Set([0]); rows.forEach(r => { cuts.add(+r.from); if (+r.to < HC_MAXAGE) cuts.add(+r.to + 1); });
  const c = [...cuts].filter(x => x >= 0 && x <= HC_MAXAGE).sort((a, b) => a - b);
  return c.map((x, i) => [x, i < c.length - 1 ? c[i + 1] - 1 : HC_MAXAGE]);
}
function hcGridLoad(co){
  /* גילאים מעל HC_MAXAGE לא מוצגים ולא נשמרים יותר */
  const mine = hcRows().filter(r => r.co === co && !hcSpecial(r)).map(r => r.na ? r : {...r, to: Math.min(+r.to, HC_MAXAGE)}).filter(r => r.na || +r.from <= HC_MAXAGE);
  const main = mine.filter(r => r.cov !== "ci" && !r.na), ci = mine.filter(r => r.cov === "ci" && !r.na);
  const bands = hcBandsFrom(main, HC_BANDS), cib = hcBandsFrom(ci, HC_CIBANDS);
  /* כיסוי שהוסר (עדיין יש לו מחירים) נשאר בעמודות המילוי, כדי שהשמירה לא תמחק את המחירים שלו */
  const known = [...new Set(['ci', ...hcRows().filter(r => !hcSpecial(r)).map(r => r.cov)])];
  known.forEach(id => { if (!hcCovList().some(c => c.id === id)) hcCovList().push({id, t: hcCov(id).t + " (כיסוי שהוסר)", d: "כיסוי שהוסר – נשאר עד שמוחקים את המחירים שלו", g: "אחר"}); });
  const find = (rs, b) => rs.find(r => +r.from <= b[0] && +r.to >= b[1]);
  const str = r => r && r.price != null && r.price !== "" ? String(r.price) : "";
  const v = {}, na = {};
  HC_GCOVS().forEach(c => { if (mine.some(r => r.cov === c.id && r.na)) na[c.id] = 1; v[c.id] = bands.map(b => str(find(main.filter(r => r.cov === c.id), b))); });
  /* מחלות קשות: גבר/אישה × מעשן/לא מעשן. שורה בלי עישון מתאימה לשניהם (מוצגת בשתי העמודות, והשמירה מאחדת) */
  /* שורה בלי זכר/נקבה (מחיר אחד לכולם) מוצגת אצל הגבר וגם אצל האישה – אחרת היא לא נראית בטבלה ונמחקת בשמירה */
  const cell = (s, b, sm) => str(find(ci.filter(r => r.gnd === s && r.sm === sm), b) || find(ci.filter(r => r.gnd === s && !r.sm), b) || find(ci.filter(r => !r.gnd && !r.sm), b));
  const cis = cib.map(b => ({
    m: cell("m", b, "n"), ms: cell("m", b, "s"),
    f: cell("f", b, "n"), fs: cell("f", b, "s")}));
  HCG = {co, bands, v, na, cib, ci: cis, ciSm: cis.some(x => x.ms !== x.m || x.fs !== x.f), ciNa: mine.some(r => r.cov === "ci" && r.na), dirty: false};
}
function hcGridHtml(){
  if (!hcAdmin()) return "";
  const co = HC.gco && hcCos().includes(HC.gco) ? HC.gco : hcCos()[0];
  if (!HCG || HCG.co !== co) hcGridLoad(co);
  const all = hcRows();
  /* עמודות המילוי נקבעות כשנבחרה החברה – הוספת כיסוי תגיע בדף הבא, והשמירה לא תמחק כיסוי שהוסר */
  if (!HCG.cols) HCG.cols = HC_GCOVS();
  const covs = HCG.cols;
  const inp = (attr, val, dis) => `<input type="text" inputmode="decimal" autocomplete="off" ${attr} value="${hcE(val)}"${dis ? " disabled" : ""}>`;
  const tabs = hcCos().map(c => `<button type="button" class="chip${c === co ? " on" : ""}" data-hcgco="${hcE(c)}">${hcE(c)} <small>(${all.filter(r => r.co === c).length})</small></button>`).join("");
  const spec = all.filter(r => r.co === co && hcSpecial(r)).length;
  const body = HCG.bands.map((b, i) => `<tr><td>${inp(`class="hc-age" data-hcgb="${i}|0" data-r="${i}" data-c="-2" data-g="m"`, b[0])}</td><td>${inp(`class="hc-age" data-hcgb="${i}|1" data-r="${i}" data-c="-1" data-g="m"`, b[1])}</td>
    ${covs.map((c, j) => `<td>${inp(`data-hcgv="${c.id}|${i}" data-r="${i}" data-c="${j}" data-g="m"`, HCG.v[c.id][i], HCG.na[c.id])}</td>`).join("")}
    <td><button type="button" class="vid-x" data-hcgdel="${i}" title="מחיקת שורת הגילאים">✕</button></td></tr>`).join("");
  const cibody = HCG.cib.map((b, i) => `<tr><td>${inp(`class="hc-age" data-hcgcb="${i}|0" data-r="${i}" data-c="-2" data-g="c"`, b[0])}</td><td>${inp(`class="hc-age" data-hcgcb="${i}|1" data-r="${i}" data-c="-1" data-g="c"`, b[1])}</td>
    ${HC_CICOLS.map(([k], j) => HCG.ciSm || (k !== "ms" && k !== "fs") ? `<td>${inp(`data-hcgci="${i}|${k}" data-r="${i}" data-c="${j}" data-g="c"`, HCG.ci[i][k], HCG.ciNa)}</td>` : "").join("")}
    <td><button type="button" class="vid-x" data-hcgcdel="${i}" title="מחיקת שורת הגילאים">✕</button></td></tr>`).join("");
  return `<div class="hc-grid">
    <h4>✏️ מילוי מחירים לפי חברה</h4>
    <p class="muted">בוחרים חברה וממלאים מחיר חודשי (₪, לפני הנחה) לכל טווח גילאים ולכל כיסוי – כמו בתעריפון. תא ריק = אין מחיר. אפשר להעתיק בלוק מאקסל ולהדביק לתוך תא – הוא מתפזר שמאלה ולמטה. "בסיס" = מחיר אחד לתרופות, השתלות וניתוחים בחו"ל יחד.
      לכל כיסוי יכולים להיות גילאים אחרים: אפשר שורות 21–25 ו-26–30 לכיסוי אחד, ושורה 21–30 לכיסוי אחר – רק שבאותו כיסוי הטווחים לא יחפפו. נוח יותר? <b>⬇️ הורדה לאקסל</b>, מתקנים, ו<b>⬆️ העלאה מאקסל</b>.</p>
    <div class="chips">${tabs}</div>
    ${spec ? `<p class="hc-src">ל${hcE(co)} יש עוד ${spec} מחירים מיוחדים (לפי תפקיד / זכר/נקבה / "כלול ב…") – הם נשמרים כמו שהם ונערכים בטבלת המחירים למטה.</p>` : ""}
    <div class="tbl hc-gt"><table class="hc-t"><thead><tr><th>מגיל</th><th>עד גיל</th>${covs.map(c => `<th>${hcE(c.t)}</th>`).join("")}<th></th></tr>
      <tr class="hc-gna"><td colspan="2">לא נמכר</td>${covs.map(c => `<td><input type="checkbox" data-hcgna="${c.id}"${HCG.na[c.id] ? " checked" : ""} aria-label="${hcE(c.t)} לא נמכר"></td>`).join("")}<td></td></tr></thead>
      <tbody>${body}</tbody></table></div>
    <div class="hc-act"><button type="button" class="ed-add" data-hcgadd="m">+ שורת גילאים</button><button type="button" class="chip" data-hcgsplit="m" title="מפרק כל טווח לשורה לכל גיל (0–${HC_MAXAGE}), עם אותו מחיר – אפשר לתקן גיל-גיל">🔢 שורה לכל גיל</button></div>
    <h4>🎗 מחלות קשות – מחיר ל-${hcInt(HC_CI_UNIT)} ₪ פיצוי (לא מעשן)</h4>
    <label class="hc-ck"><input type="checkbox" data-hcgcina="1"${HCG.ciNa ? " checked" : ""}> ${hcE(co)} לא מוכרת מחלות קשות</label>
    <div class="hc-act"><button type="button" class="chip" data-hcgsm="1" title="הוספת עמודות גבר מעשן / אישה מעשנת. כשהן פתוחות, תא ריק בעמודת 'לא מעשן' לוקח את המחיר של המעשן, ותא מעשן ריק לוקח את המחיר של הלא מעשן">${HCG.ciSm ? "✅ עמודות מעשן פתוחות" : "＋ הוספת עמודות מעשן / לא מעשן"}</button></div>
    <p class="hc-src">תא ריק בעמודת המעשן = אותו מחיר כמו ללא מעשן. מחיר זהה לגבר ולאישה – כותבים את אותו מספר בשתי העמודות.</p>
    <div class="tbl hc-gt hc-gci"><table class="hc-t"><thead><tr><th>מגיל</th><th>עד גיל</th>${HC_CICOLS.map(([k, l]) => HCG.ciSm || (k !== "ms" && k !== "fs") ? `<th>${l}</th>` : "").join("")}<th></th></tr></thead><tbody>${cibody}</tbody></table></div>
    <div class="hc-act"><button type="button" class="ed-add" data-hcgadd="c">+ שורת גילאים</button><button type="button" class="chip" data-hcgsplit="c">🔢 שורה לכל גיל</button></div>
    <div class="hc-act hc-gsave"><button type="button" class="print-btn" data-hcgsave="1">💾 שמירת המחירים של ${hcE(co)}</button>
      <button type="button" class="chip" data-hcgreset="1">ביטול שינויים</button>
      <button type="button" class="chip" data-hcgxout="1" title="מוריד את המחירון של ${hcE(co)} כקובץ אקסל – שורה לכל מחיר, וכל כיסוי עם טווחי הגילאים שלו">⬇️ הורדה לאקסל</button>
      <label class="chip" title="מעלה קובץ אקסל במבנה של ההורדה, ומחליף בו את כל המחירים של ${hcE(co)}">⬆️ העלאה מאקסל<input type="file" accept=".xlsx,.csv" data-hcgxin="1" hidden></label>${HCG.dirty ? `<span class="hc-vf">יש שינויים שלא נשמרו</span>` : ""}</div>
  </div>`;
}
function hcGridOut(){ const g = document.getElementById("hcGrid"); if (g) g.innerHTML = hcGridHtml(); }
/* מאחד טווחים סמוכים עם אותו מחיר */
function hcMerge(seg){
  const r = []; [...seg].sort((a, b) => a.from - b.from).forEach(s => { const l = r[r.length - 1]; if (l && l.price === s.price && l.to + 1 === s.from) l.to = s.to; else r.push({...s}); });
  return r;
}
/* בונה את שורות המחיר של החברה מתוך הטיוטה, עם בדיקת תקינות */
const hcBase = co => ({k: "p", co, src: "manual", upd: typeof todayISO === "function" ? todayISO() : "", gnd: "", role: "", note: "", same: "", verify: 0, na: 0});
/* חפיפה נבדקת לכל כיסוי לחוד (ובמחלות קשות – לגבר ולאישה לחוד), ורק בשורות שיש בהן מחיר.
   כך לכל כיסוי יכולים להיות טווחי גילאים משלו באותה טבלה (למשל בסיס 21–25 / 26–30, וניתוחים 21–30). */
function hcOverlaps(segs, name, errs){
  const s = [...segs].sort((p, q) => p.from - q.from);
  s.forEach((x, k) => { if (k && x.from <= s[k - 1].to) errs.push(`${name}: הגילאים ${s[k - 1].from}–${s[k - 1].to} ו-${x.from}–${x.to} חופפים`); });
}
function hcGridRows(){
  const errs = [], out = [], base = hcBase(HCG.co);
  const band = (x, i, name) => { const a = hcNum(x[0]), z = hcNum(x[1]);
    if (a == null || z == null || isNaN(a) || isNaN(z) || a < 0 || z > HC_MAXAGE || z < a || a % 1 || z % 1){ errs.push(`${name}: שורת גילאים ${i + 1} לא תקינה (${x[0] || "?"}–${x[1] || "?"}) – עד גיל ${HC_MAXAGE}`); return null; }
    return [a, z]; };
  const price = (s, what) => { const p = hcNum(s); if (p == null) return null; if (isNaN(p) || p < 0){ errs.push(`${what}: "${s}" אינו מחיר`); return null; } return p; };
  (HCG.cols || HC_GCOVS()).forEach(c => {
    if (HCG.na[c.id]){ out.push({...base, cov: c.id, from: 0, to: 120, price: null, na: 1, id: hcId()}); return; }
    const seg = []; HCG.bands.forEach((x, i) => { if (hcNum(HCG.v[c.id][i]) == null) return; const b = band(x, i, "טבלת הכיסויים"); if (!b) return;
      const p = price(HCG.v[c.id][i], `${c.t}, גילאים ${b[0]}–${b[1]}`); if (p != null) seg.push({from: b[0], to: b[1], price: p}); });
    hcOverlaps(seg, c.t, errs);
    hcMerge(seg).forEach(s => out.push({...base, cov: c.id, ...s, id: hcId()}));
  });
  if (HCG.ciNa) out.push({...base, cov: "ci", from: 0, to: 120, price: null, na: 1, id: hcId()});
  else {
    /* ארבע אפשרויות: גבר/אישה × לא מעשן/מעשן, או מחיר אחד ללא חלוקה. התאים: m, ms, f, fs */
    /* תא ריק בעמודת "לא מעשן" לוקח את המחיר של המעשן (מחיר אחד למין). תא מעשן ריק = אותו מחיר כמו ללא מעשן.
       שורה שכל ארבעת התאים שלה שווים נשמרת כמחיר אחד (בלי חלוקה). חפיפה נבדקת לכל זכר/נקבה ולכל מצב עישון לחוד. */
    /* E* = המחיר בפועל לכל זכר/נקבה × עישון – עליהם בודקים חפיפה (מעשן ולא מעשן באותו גיל אינם חפיפה) */
    const U = [], MB = [], FB = [], MS = [], FS = [], EM = [], EMS = [], EF = [], EFS = [];
    HCG.cib.forEach((x, i) => {
      const c = HCG.ci[i]; if (CI_KEY.every(k => hcNum(c[k]) == null)) return;
      const b = band(x, i, "מחלות קשות"); if (!b) return;
      const w = `מחלות קשות, גילאים ${b[0]}–${b[1]}`, seg = s => ({from: b[0], to: b[1], price: s}); const err0 = errs.length;
      let m = price(c.m, w + " (גבר, לא מעשן)"), ms = price(c.ms, w + " (גבר, מעשן)"),
          f = price(c.f, w + " (אישה, לא מעשנת)"), fs = price(c.fs, w + " (אישה, מעשנת)");
      if (errs.length > err0) return;
      if (m == null) m = ms; if (f == null) f = fs;
      if (ms == null) ms = m; if (fs == null) fs = f;
      if (m == null && f == null) return;
      if (m != null){ EM.push(seg(m)); EMS.push(seg(ms)); }
      if (f != null){ EF.push(seg(f)); EFS.push(seg(fs)); }
      const all = [m, ms, f, fs];
      if (all.every(v => v === all[0])){ U.push(seg(m)); return; }
      if (m != null) MB.push(seg(m));
      if (f != null) FB.push(seg(f));
      if (ms != null && ms !== m) MS.push(seg(ms));
      if (fs != null && fs !== f) FS.push(seg(fs));
    });
    hcOverlaps(EM, "מחלות קשות (גבר, לא מעשן)", errs); hcOverlaps(EMS, "מחלות קשות (גבר, מעשן)", errs);
    hcOverlaps(EF, "מחלות קשות (אישה, לא מעשנת)", errs); hcOverlaps(EFS, "מחלות קשות (אישה, מעשנת)", errs);
    [[U, "", ""], [MB, "m", ""], [FB, "f", ""], [MS, "m", "s"], [FS, "f", "s"]].forEach(([seg, gnd, sm]) => hcMerge(seg).forEach(s => out.push({...base, cov: "ci", gnd, sm, ...s, id: hcId()})));
  }
  return {out, errs: [...new Set(errs)]};
}
/* הדבקה מאקסל לתוך תא: מתפזרת שמאלה (עמודות) ולמטה (שורות); מוסיפה שורות גילאים אם צריך */
function hcGridPaste(t, text){
  const lines = text.replace(/\r/g, "").split("\n").filter((l, i, a) => l !== "" || i < a.length - 1).map(l => l.split("\t"));
  const g = t.dataset.g, r0 = +t.dataset.r, c0 = +t.dataset.c, covs = HCG.cols || HC_GCOVS();
  lines.forEach((cells, dr) => cells.forEach((val, dc) => {
    const r = r0 + dr, c = c0 + dc; val = val.trim();
    const bands = g === "m" ? HCG.bands : HCG.cib;
    while (bands.length <= r && bands.length <= HC_MAXAGE){ bands.push(["", ""]); if (g === "m") covs.forEach(cv => HCG.v[cv.id].push("")); else HCG.ci.push({m: "", f: "", ms: "", fs: ""}); }
    r = Math.min(r, bands.length - 1);
    if (c < 0) bands[r][c + 2] = val;
    else if (g === "m"){ if (covs[c]) HCG.v[covs[c].id][r] = val; }
    else if (c < 4) HCG.ci[r][c ? CI_KEY[c] : "m"] = val;
  }));
  HCG.dirty = true; hcGridOut();
}

/* ---------- אקסל: הורדה והעלאה של מחירון חברה (בלי ספריות חיצוניות) ----------
   שורה לכל מחיר: כיסוי | מגיל | עד גיל | מחיר | זכר/נקבה (רק במחלות קשות).
   כך לכל כיסוי יש טווחי גילאים משלו. "לא נמכר" בעמודת המחיר = החברה לא מוכרת את הכיסוי. */
const HC_XHEAD = ["כיסוי", "מגיל", "עד גיל", "מחיר חודשי ₪", "זכר/נקבה (רק במחלות קשות)", "עישון (רק במחלות קשות)"];
const HC_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function hcCrc(u8){ let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = HC_CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
/* קובץ zip בלי דחיסה (קובץ xlsx הוא zip של קובצי XML) */
function hcZip(files){
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  files.forEach(([name, text]) => {
    const n = enc.encode(name), d = enc.encode(text), crc = hcCrc(d);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 33, true);
    h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    parts.push(h, n, d);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 33, true);
    c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
    cen.push(c, n);
    off += 30 + n.length + d.length;
  });
  const size = cen.reduce((s, p) => s + p.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, e], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
/* sheets: [{name, head, widths, rows: [[...]]}] – שורת כותרת מודגשת ומוקפאת, גיליון מימין לשמאל */
function hcXlsx(sheets){
  const X = s => String(s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', RNS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    PNS = "http://schemas.openxmlformats.org/package/2006/relationships", H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const cell = (v, ref, s) => typeof v === "number" && isFinite(v) ? `<c r="${ref}"${s}><v>${v}</v></c>`
    : v === "" || v == null ? "" : `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${X(v)}</t></is></c>`;
  const ws = sh => H + `<worksheet ${NS}><sheetViews><sheetView workbookViewId="0" rightToLeft="1">${sh.head ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : ""}</sheetView></sheetViews>`
    + `<cols>${sh.widths.map((w, j) => `<col min="${j + 1}" max="${j + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>`
    + sh.rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => cell(v, String.fromCharCode(65 + j) + (i + 1), sh.head && !i ? ' s="1"' : "")).join("")}</row>`).join("")
    + `</sheetData></worksheet>`;
  return hcZip([
    ["[Content_Types].xml", H + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels", H + `<Relationships xmlns="${PNS}"><Relationship Id="rId1" Type="${RNS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", H + `<workbook ${NS} xmlns:r="${RNS}"><sheets>${sheets.map((s, i) => `<sheet name="${X(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", H + `<Relationships xmlns="${PNS}">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${RNS}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="${RNS}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", H + `<styleSheet ${NS}><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDEBF7"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, ws(s)])
  ]);
}
/* קריאת zip (גם דחוס, כמו שאקסל שומר) */
async function hcUnzip(buf){
  const u = new Uint8Array(buf), v = new DataView(buf), dec = new TextDecoder(), ent = {};
  let e = -1;
  /* מוצאים את סוף רשימת הקבצים: "PK\5\6" שגם 16 הבתים שאחריו נופלים בדיוק על תחילת הרשימה (יש קובצי xlsx עם עודף בסוף) */
  for (let i = u.length - 22; i >= 0 && i >= u.length - 65557 - 4096; i--){
    if (v.getUint32(i, true) !== 0x06054b50) continue;
    const cdp = v.getUint32(i + 16, true), cdn = v.getUint16(i + 10, true);
    if (i + 22 + v.getUint16(i + 20, true) > u.length) continue;
    if (cdp + 46 > u.length) continue;
    if (cdn && v.getUint32(cdp, true) !== 0x02014b50) continue;
    e = i; break;
  }
  if (e < 0) throw new Error("הקובץ אינו קובץ אקסל (xlsx)");
  let p = v.getUint32(e + 16, true);
  for (let k = v.getUint16(e + 10, true); k > 0; k--){
    if (p + 46 > u.length || v.getUint32(p, true) !== 0x02014b50) throw new Error("הקובץ פגום – לפתוח ולשמור באקסל ולהעלות שוב");
    const nl = v.getUint16(p + 28, true), el = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true), size = v.getUint32(p + 20, true);
    const ds = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
    ent[dec.decode(u.subarray(p + 46, p + 46 + nl))] = {m: v.getUint16(p + 10, true), d: u.subarray(ds, Math.min(u.length, ds + size))};
    p += 46 + nl + el + cl;
  }
  return async name => {
    const f = ent[name]; if (!f) return null;
    if (f.m === 0) return dec.decode(f.d);
    if (f.m !== 8 || typeof DecompressionStream === "undefined") throw new Error("הדפדפן לא מצליח לפתוח את הקובץ – לשמור אותו מחדש באקסל כ-CSV UTF-8 ולהעלות");
    return dec.decode(await new Response(new Blob([f.d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  };
}
/* הגיליון הראשון בקובץ → {name, rows: [[ערך, ...]]} */
async function hcReadXlsx(buf){
  const get = await hcUnzip(buf), P = new DOMParser(), xml = t => P.parseFromString(t || "<x/>", "application/xml");
  const tag = (el, n) => [...el.getElementsByTagName(n)];
  const sh = tag(xml(await get("xl/workbook.xml")), "sheet")[0]; if (!sh) throw new Error("לא נמצא גיליון בקובץ");
  const rid = sh.getAttribute("r:id"), rel = tag(xml(await get("xl/_rels/workbook.xml.rels")), "Relationship").find(r => r.getAttribute("Id") === rid);
  const tg = rel ? rel.getAttribute("Target") : "worksheets/sheet1.xml", path = tg.startsWith("/") ? tg.slice(1) : "xl/" + tg.replace(/^\.\//, "");
  const wsx = await get(path); if (!wsx) throw new Error("לא נמצא גיליון בקובץ");
  const sst = await get("xl/sharedStrings.xml"), ss = sst ? tag(xml(sst), "si").map(si => tag(si, "t").map(t => t.textContent).join("")) : [];
  const rows = [];
  tag(xml(wsx), "row").forEach(r => {
    const line = [];
    tag(r, "c").forEach(c => {
      const col = (c.getAttribute("r") || "").replace(/\d+/g, "").split("").reduce((s, ch) => s * 26 + ch.charCodeAt(0) - 64, 0) - 1;
      const t = c.getAttribute("t"), ve = tag(c, "v")[0];
      line[col >= 0 ? col : line.length] = t === "s" ? (ss[+(ve && ve.textContent)] ?? "") : t === "inlineStr" ? tag(c, "t").map(x => x.textContent).join("") : ve ? ve.textContent : "";
    });
    rows[Math.max(0, (+r.getAttribute("r") || rows.length + 1) - 1)] = line;
  });
  return {name: sh.getAttribute("name") || "", rows: [...rows].map(r => r || [])};
}
function hcReadCsv(text){
  text = text.replace(/^﻿/, "");
  const first = text.split("\n")[0], sep = first.includes("\t") ? "\t" : first.split(";").length > first.split(",").length ? ";" : ",";
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++){ const ch = text[i];
    if (q){ if (ch === '"'){ if (text[i + 1] === '"'){ cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === sep){ row.push(cur); cur = ""; }
    else if (ch === "\n"){ row.push(cur.replace(/\r$/, "")); rows.push(row); row = []; cur = ""; }
    else cur += ch; }
  if (cur !== "" || row.length){ row.push(cur.replace(/\r$/, "")); rows.push(row); }
  return rows;
}
/* מה שמוצג בטבלה (כולל שינויים שלא נשמרו); לכיסוי בלי מחירים – שורות ריקות לפי טווחי ברירת המחדל, למילוי */
function hcXRows(co){
  const live = HCG && HCG.co === co ? hcGridRows().out : null;
  const rows = live || hcRows().filter(r => r.co === co && !hcSpecial(r));
  const sx = {m: "גבר", f: "אישה"}, out = [];
  (live ? HCG.cols || hcCovList() : hcCovList()).forEach(c => {
    const mine = rows.filter(r => r.cov === c.id).sort((a, b) => String(a.gnd || "").localeCompare(String(b.gnd || "")) || a.from - b.from);
    if (!mine.length){ const CIB0 = c.id === "ci" || c.g === "פיצוי" || String(c.t || "").includes("מחלות קשות"); (CIB0 ? HC_CIBANDS : HC_BANDS).forEach(b => out.push([c.t, b[0], b[1], "", "", ""])); return; }
    const CIB = c.id === "ci" || c.g === "פיצוי" || String(c.t || "").includes("מחלות קשות");
    mine.forEach(r => out.push(r.na ? [c.t, "", "", "לא נמכר", "", ""]
      : [c.t, hcXv(+r.from), hcXv(+r.to), hcXv(+r.price), CIB ? sx[r.gnd] || "" : "", CIB ? hcSmTxt(r.sm) : ""]));
  });
  return out;
}
/* ערך מספריLike לאקסל: מספר נשאר מספר, טקסט (כמו "לא נמכר") נשאר טקסט */
const hcXv = v => (typeof v === "number" ? v : String(v ?? ""));
const HC_XHELP = () => [["איך ממלאים את המחירון"], [""],
  ["כל שורה = מחיר חודשי אחד (₪, לפני הנחה) לכיסוי אחד ולטווח גילאים אחד."],
  ["לכל כיסוי אפשר טווחי גילאים משלו. רק בתוך אותו כיסוי אסור שטווחים יחפפו (למשל 21–30 וגם 26–35)."],
  ["גיל בודד: מגיל ועד גיל אותו מספר (למשל 25 ו-25). אפשר להוסיף שורות ולמחוק שורות כרצונך."],
  ["החברה לא מוכרת כיסוי: כותבים \"לא נמכר\" בעמודת המחיר, בלי גילאים, ומוחקים את שאר השורות של הכיסוי."],
  ["מחיר ריק = אין מחיר, והשורה לא נקלטת."],
  [`מחלות קשות: המחיר הוא לכל ${hcInt(HC_CI_UNIT)} ₪ פיצוי. בעמודת המין: גבר / אישה, או ריק כשהמחיר זהה לשניהם.`],
  ["בעמודת העישון: לא מעשן / מעשן, או ריק כשהמחיר זהה לשניהם."],
  [`טבלה לכל 1,000 ₪ פיצוי? מכפילים ב-100 (למשל 3.45 ← 345) לפי ${hcInt(HC_CI_UNIT)} ₪.`],
  ["את שם הכיסוי משאירים בדיוק כמו ברשימה שלמטה."],
  ["אחרי המילוי שומרים, ובאתר: 📝 מילוי ועדכון מחירים ← בוחרים את החברה ← ⬆️ העלאה מאקסל. כל המחירים של החברה מוחלפים במה שבקובץ."],
  [""], ["שמות הכיסויים:"], ...hcCovList().map(c => [c.t])];
function hcXDownload(co){
  const name = ("מחירון " + co).replace(/[\[\]:*?\/\\]/g, " ").slice(0, 31);
  const blob = hcXlsx([{name, head: true, widths: [50, 9, 9, 14, 22, 18], rows: [HC_XHEAD, ...hcXRows(co)]}, {name: "הסבר", widths: [110], rows: HC_XHELP()}]);
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `מחירון-${co}.xlsx`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
/* בדיקת הקובץ: שם כיסוי מוכר, גילאים תקינים, מחיר, ובלי חפיפה בתוך אותו כיסוי */
function hcXParse(rows){
  const norm = s => String(s ?? "").replace(/["'״׳`]/g, "").replace(/[\s\-–—,]+/g, " ").trim();
  const byName = {}; hcCovList().forEach(c => { byName[norm(c.t)] = c.id; byName[c.id] = c.id; });
  /* בלי עמודת "כיסוי": קובץ של כיסוי אחד עם עמודי גיל/מחיר (למשל טבלת מחלות קשות מאקסל החברה) */
  const isAge = v => { const x = String(v ?? "").trim(); return /^\d{1,3}([.,\-–]\s*\d{1,3})?$/.test(x); };
  /* שורת הכותרות: השורה שבה מתחילים הגילאים בעמודה הראשונה (מעליה – כותרת הגיליון והעמודות) */
  let pIdx = 0, pRow = -1;
  for (let i = 0; i < rows.length; i++){
    const r = rows[i] || [];
    if (!isAge(r[0])) continue;
    pIdx = r.findIndex((v, j) => j > 0 && hcNum(v) != null && hcNum(v) > 0);
    if (pIdx > 0){ pRow = i; break; }
  }
  /* קובץ בלי עמודת "כיסוי": אם יש בגיליון שורה עם שם כיסוי, הוא לא טבלת כיסוי אחד – נפרס רגיל */
  const covTitle = rows.slice(0, 15).some(r => (r || []).some(v => v != null && byName[norm(v)] && norm(v) !== "ci"));
  const noName = pIdx > 0 && !byName[norm((rows[0] || [])[0])] && !covTitle, pI = noName ? pIdx : 3;
  const hcCiName = ((hcCovList().find(c => c.id === "ci") || {}).t) || "מחלות קשות";
  let ratio = 1, hcXHead = null;
  /* "לכל 1,000 ₪" בטבלה – מחירים מוכפלים ב-100 (המחשבון עובד לפי 100,000) */
  if (noName){ const top = rows.slice(0, 8).map(r => (r || []).join(" ")).join(" "); if (/1\s*[.,]?\s*000/.test(top) && !/100\s*[.,]?\s*000/.test(top)) ratio = 100; }
  const errs = [], segs = [], na = new Set();
  rows.forEach((r, i) => {
    if (!(r || []).some(v => String(v ?? "").trim())) return;
    if (noName && i < pRow) return; /* מעל שורת הכותרות (כותרת הגיליון) */
    /* שורת כותרת בקסטה (גיל / גבר מעשן / …) – קובעת אם ואיך מפצלים לפי זכר/נקבה ועישון */
    if (noName && !hcXHead){
      const h = (r || []).map(v => String(v ?? "").trim());
      if (isAge(h[0]) || !h.some(v => /מעשן|מעשנת|גבר|אישה/.test(v))) return;
      hcXHead = h.map(v => /לא\s*מעשנ/.test(v) ? {gnd: /אישה|אשה/.test(v) ? "f" : "m", sm: "n"}
        : /מעשנ/.test(v) ? {gnd: /אישה|אשה/.test(v) ? "f" : "m", sm: "s"}
        : /אישה|אשה/.test(v) ? {gnd: "f", sm: ""} : /גבר/.test(v) ? {gnd: "m", sm: ""} : null);
      return;
    }
    let line = i + 1, [cn, a, b, p, s, sm] = noName ? [hcCiName, r[0], r[0], r[pI], "", ""] : [0, 1, 2, 3, 4, 5].map(j => (r || [])[j]);
    a = String(a ?? "").trim(); b = String(b ?? "").trim(); p = String(p ?? "").trim(); s = String(s ?? "").trim(); sm = String(sm ?? "").trim();
    /* טבלה עם כמה עמודות זכר/נקבה/עישון: כל עמודה מחיר נפרד לאותו טווח גילאים */
    if (noName && hcXHead){
      [a, b] = /[\-–]/.test(a) ? a.split(/[\-–]/).map(x => x.trim()) : [a, a];
      const cell = (h, j) => { const v = String((r || [])[j] ?? "").trim(); return v !== "" && hcNum(v) != null ? Math.round(hcNum(v) * ratio * 100) / 100 : null; };
      hcXHead.forEach((h, j) => { if (!h) return; const pr = cell(h, j); if (pr != null) segs.push({cov: byName[hcCiName], gnd: h.gnd, sm: h.sm || "", from: hcNum(a), to: hcNum(b), price: pr, _line: line}); });
      return;
    }
    /* "0-19" בעמודת גיל אחת = טווח שלם */
    if (noName && /^\d{1,3}\s*[\-–]\s*\d{1,3}$/.test(a)){ [a, b] = a.split(/[\-–]/).map(x => x.trim()); }
    if (!noName && norm(String(cn)) === norm(HC_XHEAD[0])) return;
    /* שורת כותרת (לא כיסוי, לא גילאים) – מדלגים עליה, לא שגיאה */
    if (!noName && !byName[norm(String(cn ?? ""))] && !isAge(a) && !/לא\s*נמכר/.test(p)) return;
    const cov = noName ? byName[hcCiName] : byName[norm(String(cn ?? ""))];
    if (!cov){ errs.push(`שורה ${line}: הכיסוי "${cn}" לא מוכר`); return; }
    if (/לא\s*נמכר/.test(p)){ na.add(cov); return; }
    if (p === "") return;
    const price0 = hcNum(p), from = hcNum(a), to = hcNum(b), price = price0 == null ? null : Math.round(price0 * ratio * 100) / 100;
    if (price == null || isNaN(price) || price < 0){ errs.push(`שורה ${line}: "${p}" אינו מחיר`); return; }
    /* גיל עד HC_MAXAGE – מעליו לא מוכרים */
    if (from == null || to == null || isNaN(from) || isNaN(to) || from < 0 || to > HC_MAXAGE || to < from || from % 1 || to % 1){ errs.push(`שורה ${line}: גילאים לא תקינים (${a || "?"}–${b || "?"}) – עד גיל ${HC_MAXAGE}`); return; }
    let gnd = "";
    if (/^(גבר|זכר|ז|m)$/i.test(s)) gnd = "m"; else if (/^(אישה|אשה|נקבה|נ|f)$/i.test(s)) gnd = "f"; else if (s){ errs.push(`שורה ${line}: זכר/נקבה "${s}" – לכתוב גבר / אישה, או להשאיר ריק`); return; }
    let smk = "";
    if (/^(לא\s*מעשן|לא\s*מעשנת|n)$/i.test(sm)) smk = "n"; else if (/^(מעשן|מעשנת|s)$/i.test(sm)) smk = "s"; else if (sm){ errs.push(`שורה ${line}: עישון "${sm}" – לכתוב לא מעשן / מעשן, או להשאיר ריק`); return; }
    if (smk && !gnd){ errs.push(`שורה ${line}: צוין עישון בלי זכר/נקבה – לכתוב גבר / אישה`); return; }
    segs.push({cov, gnd, sm: smk, from, to, price: Math.round(price * 100) / 100});
  });
  (HCG && HCG.cols || hcCovList()).forEach(c => {
    const mine = segs.filter(x => x.cov === c.id);
    const CIB = c.id === "ci" || c.g === "פיצוי" || String(c.t || "").includes("מחלות קשות") || String(c.t || "").includes("מחלה קשה");
    if (na.has(c.id) && mine.length) errs.push(`${c.t}: כתוב "לא נמכר" וגם יש מחירים`);
    if (CIB){
      /* החפיפה נבדקת לכל זכר/נקבה ולכל מצב עישון לחוד (גבר מעשן ≠ גבר לא מעשן לאותם גילאים) */
      const k = r => (r.gnd || "") + "|" + (r.sm || ""), nm = g => `מחלות קשות – ${g}`;
      const groups = {};
      mine.forEach(r => (groups[k(r)] = groups[k(r)] || []).push(r));              /* לפי זכר/נקבה ועישון מדויקים */
      mine.forEach(r => { if (r.gnd && !r.sm) groups[r.gnd + "|"] = (groups[r.gnd + "|"] || []).concat([r, r]); }); /* שורה בלי עישון חלה על שני המצבים */
      mine.filter(r => !r.gnd && !r.sm).forEach(r => ["m", "f"].forEach(sx => (groups[sx + "|"] = groups[sx + "|"] || []).push(r)));
      Object.entries(groups).forEach(([key, seg]) => {
        const [sx, smx] = key.split("|"), nmk = nm(sx === "f" ? "אישה" : "גבר") + (smx ? ", " + hcSmTxt(smx) : "");
        /* אותה שורה פעמיים (שורה בלי עישון) – ממתיקים ב-to כדי שלא תיחשב כחפיפה עם עצמה */
        hcOverlaps(seg.filter((r, i, arr) => arr.indexOf(r) === i), nmk, errs); });
    }
    else hcOverlaps(mine, c.t, errs);
  });
  return {segs, na, errs: [...new Set(errs)]};
}
/* covs = רשימת הכיסויים שלרגע מילוי הקובץ (כולל כיסוי שהוסר), כדי שכל מה שיש בקובץ יישמר */
function hcXBuild(co, {segs, na}, covs){
  const base = hcBase(co), out = [];
  (covs || hcCovList()).forEach(c => {
    if (na.has(c.id)){ out.push({...base, cov: c.id, from: 0, to: 120, price: null, na: 1, id: hcId()}); return; }
    const mine = segs.filter(x => x.cov === c.id);
    [...new Set(mine.map(x => x.gnd + "|" + (x.sm || "")))].forEach(k => { const [gnd, sm] = k.split("|"); hcMerge(mine.filter(x => x.gnd + "|" + (x.sm || "") === k).map(({from, to, price}) => ({from, to, price})))
      .forEach(s => out.push({...base, cov: c.id, gnd, sm, ...s, id: hcId()})); });
  });
  return out;
}
async function hcXUpload(file){
  const co = HCG.co; let rows, sheet = "";
  try {
    const buf = await file.arrayBuffer();
    if (/\.csv$/i.test(file.name)){ let txt; try { txt = new TextDecoder("utf-8", {fatal: true}).decode(buf); } catch (e) { txt = new TextDecoder("windows-1255").decode(buf); } rows = hcReadCsv(txt); }
    else ({name: sheet, rows} = await hcReadXlsx(buf));
  } catch (e) { alert("לא הצלחתי לקרוא את הקובץ: " + (e.message || e)); return; }
  const mark = sheet + " " + file.name, other = hcCos().find(c => c !== co && mark.includes(c));
  if (other && !mark.includes(co) && !confirm(`הקובץ נראה של ${other}, אבל נבחרה ${co}. להעלות אותו בכל זאת ל${co}?`)) return;
  const p = hcXParse(rows);
  if (p.errs.length){ alert("הקובץ לא נקלט – יש לתקן באקסל ולהעלות שוב:\n\n" + p.errs.slice(0, 15).join("\n") + (p.errs.length > 15 ? `\n…ועוד ${p.errs.length - 15}` : "")); return; }
  const out = hcXBuild(co, p, HCG.cols);
  if (!out.length){ alert("לא נמצאו מחירים בקובץ."); return; }
  if (!confirm(`להחליף את כל המחירים של ${co} ב-${out.length} שורות מהקובץ?${HCG.dirty ? "\nשינויים בטבלה שעוד לא נשמרו יוחלפו." : ""}`)) return;
  const keep = hcRows().filter(r => r.co !== co || hcSpecial(r));
  if (await hcPersist([...keep, ...out])){ HCG = null; hcRerender(); alert(`נקלטו ${out.length} שורות מחיר של ${co}. המחשבון מתעדכן אצל כל העובדים.`); }
  else alert("השמירה נכשלה – לנסות שוב.");
}

/* ---------- אירועים ---------- */
document.addEventListener("input", e => {
  const t = e.target; if (!t.closest || !t.closest("#hcRoot")) return;
  const d = t.dataset || {};
  if (d.hcp){ const [i, k] = d.hcp.split("|"); if (HC.people[+i]) HC.people[+i][k] = t.value; hcSave(); hcOut(); return; }
  if (d.hcdisc){ HC.disc[d.hcdisc] = t.value; hcSave(); hcOut(); return; }
  if (d.hcdiscci){ HC.discCi[d.hcdiscci] = t.value; hcSave(); hcOut(); return; }
  if (d.hcdnote){ HC.discNote[d.hcdnote] = t.value; hcSave(); hcOut(); return; }
  if (d.hccisum){ HC.ciSum = t.value; hcSave(); hcOut(); return; }
  /* טבלת המילוי – מעדכנים רק את הטיוטה (בלי לבנות מחדש, כדי לא לאבד את הסמן) */
  if (HCG && (d.hcgv || d.hcgb || d.hcgcb || d.hcgci)){
    if (d.hcgv){ const [cov, i] = d.hcgv.split("|"); HCG.v[cov][+i] = t.value; }
    else if (d.hcgb){ const [i, k] = d.hcgb.split("|"); HCG.bands[+i][+k] = t.value; }
    else if (d.hcgcb){ const [i, k] = d.hcgcb.split("|"); HCG.cib[+i][+k] = t.value; }
    else { const [i, s] = d.hcgci.split("|"); HCG.ci[+i][s] = t.value; }
    HCG.dirty = true;
  }
});
document.addEventListener("paste", e => {
  const t = e.target; if (!HCG || !t.closest || !t.closest("#hcGrid") || t.dataset.r == null) return;
  const text = (e.clipboardData || window.clipboardData).getData("text");
  if (!/[\t\n]/.test(text.trim())) return; /* ערך בודד – הדבקה רגילה */
  e.preventDefault(); hcGridPaste(t, text);
});
document.addEventListener("change", e => {
  const t = e.target; if (!t.closest || !t.closest("#hcRoot")) return;
  const d = t.dataset || {};
  if (d.hccov){ const ids = hcCovList().map(c => c.id); HC.covs = HC.covs.filter(x => x !== d.hccov && ids.includes(x)); if (t.checked) HC.covs = ids.filter(id => id === d.hccov || HC.covs.includes(id)); hcSave(); hcOut(); return; }
  if (d.hcco){ HC.cos = HC.cos.filter(x => x !== d.hcco); if (t.checked) HC.cos = hcCos().filter(c => c === d.hcco || HC.cos.includes(c)); hcSave(); hcOut(); return; }
  if (d.hcf){ HC[d.hcf === "cov" ? "fcov" : "fco"] = t.value; hcSave(); hcTbl(); return; }
  if (HCG && d.hcgna){ if (t.checked) HCG.na[d.hcgna] = 1; else delete HCG.na[d.hcgna]; HCG.dirty = true; hcGridOut(); return; }
  if (HCG && d.hcgcina){ HCG.ciNa = t.checked; HCG.dirty = true; hcGridOut(); return; }
  if (HCG && d.hcgxin){ const f = t.files && t.files[0]; t.value = ""; if (f) hcXUpload(f); }
});
document.addEventListener("toggle", e => { const t = e.target; if (t.dataset && t.dataset.hcadm){ HC.adm = t.open; hcSave(); } }, true);
document.addEventListener("click", async e => {
  const t = e.target; if (!t.closest || !t.closest("#hcRoot")) return;
  const b = s => t.closest(s);
  let x;
  /* טבלת המילוי לפי חברה */
  if ((x = b("[data-hcgco]"))){
    if (HCG && HCG.dirty && !confirm(`יש שינויים ב${HCG.co} שלא נשמרו. לעבור בלי לשמור?`)) return;
    HC.gco = x.dataset.hcgco; HCG = null; hcSave(); hcGridOut(); return; }
  if (HCG && (x = b("[data-hcgadd]"))){
    if (x.dataset.hcgadd === "m"){ const l = HCG.bands[HCG.bands.length - 1], f = l ? (hcNum(l[1]) ?? 0) + 1 : 0;
      HCG.bands.push([String(Math.min(f, HC_MAXAGE)), String(HC_MAXAGE)]); HC_GCOVS().forEach(c => HCG.v[c.id].push("")); }
    else { const l = HCG.cib[HCG.cib.length - 1], f = l ? (hcNum(l[1]) ?? 0) + 1 : 0; HCG.cib.push([String(Math.min(f, HC_MAXAGE)), String(Math.min(f, HC_MAXAGE))]); HCG.ci.push({m: "", f: ""}); }
    HCG.dirty = true; hcGridOut(); return; }
  /* פירוק לשורה לכל גיל: כל טווח הופך לגילאים בודדים עם אותו מחיר (בשמירה גילאים רצופים עם אותו מחיר מתאחדים בחזרה) */
  if (HCG && (x = b("[data-hcgsplit]"))){
    const ci = x.dataset.hcgsplit === "c", src = ci ? HCG.cib : HCG.bands;
    const val = a => { const i = src.findIndex(bb => hcNum(bb[0]) <= a && hcNum(bb[1]) >= a); return i; };
    const nb = [], nv = {}, nci = [];
    if (!ci) HC_GCOVS().forEach(c => { nv[c.id] = []; });
    for (let a = 0; a <= HC_MAXAGE; a++){ const i = val(a); nb.push([String(a), String(a)]);
      if (ci) nci.push(i >= 0 ? {...HCG.ci[i]} : {m: "", f: "", ms: "", fs: ""}); else HC_GCOVS().forEach(c => nv[c.id].push(i >= 0 ? HCG.v[c.id][i] : "")); }
    if (ci){ HCG.cib = nb; HCG.ci = nci; } else { HCG.bands = nb; HCG.v = nv; }
    HCG.dirty = true; hcGridOut(); return; }
  /* פתיחת עמודות מעשן: התאים הקיימים מתמלאים בכל ארבע העמודות (עד שהמשתמש ידרוס) */
  if (HCG && (x = b("[data-hcgsm]"))){
    HCG.ciSm = !HCG.ciSm;
    if (HCG.ciSm) HCG.ci.forEach(c => { c.ms = c.ms || c.m; c.fs = c.fs || c.f; });
    HCG.dirty = true; hcGridOut(); return; }
  if (HCG && (x = b("[data-hcgdel]"))){ const i = +x.dataset.hcgdel; HCG.bands.splice(i, 1); HC_GCOVS().forEach(c => HCG.v[c.id].splice(i, 1)); HCG.dirty = true; hcGridOut(); return; }
  if (HCG && (x = b("[data-hcgcdel]"))){ const i = +x.dataset.hcgcdel; HCG.cib.splice(i, 1); HCG.ci.splice(i, 1); HCG.dirty = true; hcGridOut(); return; }
  if (HCG && b("[data-hcgxout]")){ hcXDownload(HCG.co); return; }
  if (b("[data-hccovedit]")){ hcOpenCovEditor(); return; }
  if (b("[data-hcgreset]")){ if (HCG && HCG.dirty && !confirm("לבטל את כל השינויים שלא נשמרו?")) return; HCG = null; hcGridOut(); return; }
  if (HCG && b("[data-hcgsave]")){
    const {out, errs} = hcGridRows();
    if (errs.length){ alert("לא נשמר – יש לתקן:\n\n" + errs.slice(0, 12).join("\n") + (errs.length > 12 ? `\n…ועוד ${errs.length - 12}` : "")); return; }
    const co = HCG.co, keep = hcRows().filter(r => r.co !== co || hcSpecial(r));
    if (await hcPersist([...keep, ...out])){ HCG = null; hcRerender(); alert(`נשמרו ${out.length} שורות מחיר של ${co}. המחשבון מתעדכן אצל כל העובדים.`); }
    else alert("השמירה נכשלה – לנסות שוב.");
    return; }
  if ((x = b("[data-hcadd]"))){ const role = x.dataset.hcadd, main = HC.people[0] || {};
    HC.people.push(role === "spouse" ? {role, age: main.age || "", gnd: main.gnd === "f" ? "m" : "f"} : {role, age: "8", gnd: "m"}); hcSave(); hcRerender(); return; }
  if ((x = b("[data-hcdel]"))){ HC.people.splice(+x.dataset.hcdel, 1); hcSave(); hcRerender(); return; }
  if ((x = b("[data-hcpreset]"))){ const p = x.dataset.hcpreset;
    HC.covs = p === "basic" ? ["drugs"] : p === "std" ? ["drugs", "surgil", "consult"]
      : p === "all" ? hcCovList().map(c => c.id).filter(id => id === "surgil" || !HC_SURG.includes(id)) : [];
    hcSave(); hcRerender(); return; }
  if (b("[data-hccopy]")){ const txt = hcSummaryText();
    try { await navigator.clipboard.writeText(txt); x = b("[data-hccopy]"); const o = x.textContent; x.textContent = "✓ הועתק"; setTimeout(() => { x.textContent = o; }, 1500); }
    catch (err) { prompt("העתקה ידנית (Ctrl+C):", txt); } return; }
  if (b("[data-hcsavedisc]")){
    const discs = hcCos().map(co => ({k: "d", co, pct: hcDisc(co), pctCi: hcDisc(co, 1), ...(hcNote(co) ? {note: hcNote(co)} : {})})).filter(r => r.pct || r.pctCi || r.note);
    /* חברה עם הערה אבל בלי אחוז בכלל – שומרים אותה בנפרד כדי שלא תיפול */
    const extra = hcCos().filter(co => !discs.some(d => d.co === co) && (HC.discNote[co] != null || hcDefNote(co)));
    extra.forEach(co => { const n = hcNote(co); if (n) discs.push({k: "d", co, pct: 0, pctCi: 0, note: n}); });
    const prices = hcRows().map(r => ({...r}));
    if (await hcPersist(prices, discs)){ HC.disc = {}; HC.discCi = {}; HC.discNote = {}; hcSave(); hcRerender(); alert("ההנחות (בריאות ומחלות קשות) וההערות נשמרו כברירת מחדל לכל העובדים."); }
    return; }
  if ((x = b("[data-hcaddp]"))){
    const [cov, co, age, gnd, role] = x.dataset.hcaddp.split("|");
    const a = age === "" ? "" : +age;
    hcModal("➕ הוספת מחיר", {cov: cov || HC.covs[0] || "drugs", co: co || hcCos()[0], from: a, to: a, gnd: "", role: ""}, async v => {
      const add = [];
      if (v.bulk){
        v.bulk.split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach(l => {
          const n = l.replace(/₪/g, "").split(/[\t,;]+|\s+/).map(s => s.trim()).filter(Boolean).map(Number);
          if (n.length >= 3 && n.every(z => !isNaN(z))) add.push({...hcReadRow({...v, from: n[0], to: n[1], price: n[2], na: ""}), id: hcId()});
        });
        if (!add.length){ alert("לא זוהו שורות. כל שורה: מגיל, עד גיל, מחיר."); return; }
      } else {
        if (v.na !== "on" && (v.price === "" || isNaN(+v.price))){ alert("יש להזין מחיר (או לסמן שהחברה לא מוכרת)."); return; }
        if (v.from === "" || v.to === ""){ alert("יש להזין טווח גילאים."); return; }
        add.push({...hcReadRow(v), id: hcId()});
      }
      if (await hcPersist([...hcRows(), ...add])){ hcRerender(); }
    });
    return; }
  if ((x = b("[data-hcedit]"))){
    const r = hcRows().find(z => z.id === x.dataset.hcedit); if (!r) return;
    hcModal("✏️ עריכת מחיר", r, async v => {
      if (v.na !== "on" && !r.same && (v.price === "" || isNaN(+v.price))){ alert("יש להזין מחיר (או לסמן שהחברה לא מוכרת)."); return; }
      const nr = {...hcReadRow(v, {id: r.id}), same: r.same && v.price === "" && v.na !== "on" ? r.same : ""};
      if (await hcPersist(hcRows().map(z => z.id === r.id ? nr : z))) hcRerender();
    });
    return; }
  if ((x = b("[data-hcrm]"))){
    const r = hcRows().find(z => z.id === x.dataset.hcrm); if (!r) return;
    if (!confirm(`למחוק את המחיר של ${r.co} – ${hcCov(r.cov).t}, גילאים ${r.from}–${r.to}?`)) return;
    if (await hcPersist(hcRows().filter(z => z.id !== r.id))) hcRerender();
  }
});
