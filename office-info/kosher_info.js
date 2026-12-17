/* ===== הסבר לכל מסלול כשר + שליחה ללקוח (PDF עם הלוגו / העתקת טקסט) =====
   כפתור ℹ️ ליד כל מסלול בלשונית "מסלולים כשרים". ההסבר נבנה מ:
   - סוג המסלול (KINF_TYPES – נוסח אחד לכל סוג, ניתן לעריכה ב"מצב עריכה" → "הסברים למסלולים כשרים"),
   - חשיפה למניות ובמה מושקע (INV.expo), תשואות (INV.kret), תעודת כשרות (INV.certs).
   משתמש ב-esc, INV, C_BRAND, C_LOGO, C_CLIENT, PRINT_DISCLAIMER מהאתר (נקראים רק בזמן לחיצה).
   כל השמות כאן מתחילים ב-kinf / KINF כדי שלא יתנגשו בשמות אחרים באתר. */
window.KINF_TYPES = [
  {name: "כספי (שקלי)", match: "כספי|שקלי טווח קצר",
   what: "הכסף מושקע בפיקדונות ובאג\"ח קצרות מאוד בשקלים, בלי מניות. הערך כמעט לא יורד, אבל גם התשואה נמוכה – קרובה לריבית בבנק.",
   fit: "למי שצריך את הכסף בקרוב, או למי שלא מוכן לאף ירידה בערך החיסכון."},
  {name: "אג\"ח עם מעט מניות", match: "עד 25% מניות",
   what: "רוב הכסף באג\"ח (הלוואות לממשלות ולחברות גדולות), ועד רבע ממנו במניות. התנודות קטנות יחסית.",
   fit: "לטווח בינוני, למי שרוצה קצת יותר תשואה ממסלול כספי, עם סיכון נמוך-בינוני."},
  {name: "אג\"ח ממשלתי", match: "אג״ח|אג\"ח|אג''ח",
   what: "הכסף מושקע באג\"ח – הלוואות לממשלה (ולפעמים לחברות גדולות) שמחזירות ריבית. כמעט בלי מניות.",
   fit: "למי שמתקרב לפרישה או רוצה יציבות, ומוכן לתשואה צנועה יותר."},
  {name: "למקבלי קצבה", match: "מקבלי קצבה",
   what: "מסלול מיוחד לכסף של מי שמקבל פנסיה חודשית מהקרן. ההשקעה שמרנית יחסית, כדי לשמור על יציבות הקצבה.",
   fit: "מיועד למקבלי קצבה – לא לחוסכים שעוד לא פרשו."},
  {name: "קיימות", match: "קיימות|הוגנות",
   what: "עוקב אחרי מדד של חברות גדולות בארה\"ב שנבחרו לפי כללי התנהלות הוגנת. כמעט כל הכסף במניות.",
   fit: "חיסכון לטווח ארוך (10 שנים ומעלה), למי שמוכן לעליות וירידות חדות בדרך."},
  {name: "S&P 500", match: "S&P",
   what: "עוקב אחרי מדד S&P 500 – 500 החברות הגדולות בארה\"ב. כמעט כל הכסף במניות, והתשואה תלויה בשוק האמריקאי ובשער הדולר.",
   fit: "חיסכון לטווח ארוך (10 שנים ומעלה), למי שמוכן לעליות וירידות חדות בדרך."},
  {name: "נאסד\"ק", match: "נאסד",
   what: "עוקב אחרי מדד נאסד\"ק 100 – 100 החברות הגדולות בבורסת נאסד\"ק בארה\"ב, רובן חברות טכנולוגיה. תנודתי יותר מ-S&P 500.",
   fit: "לטווח ארוך מאוד, למי שמוכן לתנודות חזקות."},
  {name: "מדדי מניות", match: "מדדי מניות|מדדים למקבלי",
   what: "עוקב אחרי כמה מדדי מניות בעולם (למשל ארה\"ב, אירופה וישראל). כמעט כל הכסף במניות, מפוזר בין מדינות ותחומים.",
   fit: "חיסכון לטווח ארוך, למי שמוכן לעליות וירידות ורוצה פיזור רחב."},
  {name: "מניות", match: "מניות סחיר|מניות עולמי",
   what: "כמעט כל הכסף במניות שנסחרות בבורסה, בארץ ובעולם. מנהלי ההשקעות בוחרים את המניות ואת המשקל של כל תחום.",
   fit: "חיסכון לטווח ארוך, למי שמוכן לעליות וירידות חדות."},
  {name: "מדדים גמיש", match: "גמיש",
   what: "עוקב אחרי מדדים, חלק מהכסף במניות וחלק באג\"ח. החלוקה יכולה להשתנות לפי החלטת החברה, בטווח שקבוע בתקנון.",
   fit: "לטווח בינוני-ארוך, למי שרוצה איזון בין סיכון ליציבות."},
  {name: "הלכה (כללי)", match: "הלכה",
   what: "מסלול כללי שמנוהל לפי כללי ההלכה. הכסף מפוזר בין אג\"ח של ממשלות וחברות, ומניות בארץ ובעולם.",
   fit: "חיסכון כללי לטווח בינוני-ארוך. רמת הסיכון – לפי החלק שמושקע במניות."}
];
/* מה זה המוצר – שורה אחת לכל מוצר */
const KINF_PROD = {
  "פנסיה": "קרן פנסיה – חיסכון לפרישה שמשלם קצבה חודשית, וכולל גם ביטוח לנכות ולשאירים.",
  "קופות גמל": "קופת גמל – חיסכון לפרישה מהמשכורת (תגמולים ופיצויים), נמשך בדרך כלל כקצבה.",
  "קופת גמל להשקעה": "קופת גמל להשקעה – חיסכון פרטי שאפשר למשוך בכל עת; אם מושכים כקצבה אחרי גיל 60 – בלי מס רווחים.",
  "קרן השתלמות": "קרן השתלמות – חיסכון לטווח בינוני; אחרי 6 שנים אפשר למשוך בלי מס (בתנאים הקבועים בחוק).",
  "פוליסות חיסכון": "פוליסת חיסכון – חיסכון בחברת ביטוח שאפשר למשוך בכל עת.",
  "חיסכון לכל ילד": "חיסכון לכל ילד – הכסף שהמדינה מפקידה כל חודש לכל ילד, עד גיל 18."
};
const KINF_SEL = new Set();   /* מסלולים שסומנו ל-PDF משותף */

function kinfType(t){
  const hay = `${t.name} ${t.ex[1] || ""}`;
  return (window.KINF_TYPES || []).find(x => x.match && x.match.split("|").some(w => w.trim() && hay.includes(w.trim())))
    || {name: "מסלול כשר", what: "מסלול השקעה כשר. פרטי ההשקעה – לפי \"במה מושקע\" והחלק שמושקע במניות.", fit: "לפי רמת הסיכון של המסלול."};
}
function kinfFind(num){
  for (const [prod, cos] of Object.entries(INV.kosher || {}))
    for (const [co, list] of Object.entries(cos || {}))
      for (const s of list || []){ const [name, n, codes] = s.split("|"); if (n === num) return {prod, co, name, num, codes, ex: INV.expo[num] || []}; }
  return null;
}
function kinfRisk(p){
  if (isNaN(p)) return {lvl: "", txt: "לא ידוע", cls: ""};
  if (p < 20) return {lvl: "נמוכה", txt: "סיכון נמוך – רוב הכסף לא במניות", cls: "lo"};
  if (p < 60) return {lvl: "בינונית", txt: "סיכון בינוני – חלק מהכסף במניות", cls: "mid"};
  return {lvl: "גבוהה", txt: "סיכון גבוה – רוב הכסף במניות, צפויות עליות וירידות", cls: "hi"};
}
const KINF_PKEY = {"פנסיה": /פנסי|מקפת/, "קופות גמל": /גמל/, "קופת גמל להשקעה": /להשקעה/, "קרן השתלמות": /השתלמות/, "פוליסות חיסכון": /פוליס|חיסכון/, "חיסכון לכל ילד": /ילד/};
function kinfCerts(t){
  return [...t.codes].map(code => {
    /* תעודה של אותה חברה ואותו גוף; עדיפות: אותו מוצר ובתוקף → אותו מוצר → בתוקף → כל תעודה */
    const stOf = c => typeof certStatus === "function" ? certStatus(c[4]) : null;
    const okC = c => { const s = stOf(c); return !s || s.cls !== "exp"; };
    const prodC = c => (KINF_PKEY[t.prod] || /$^/).test(c[2]);
    const same = (INV.certs || []).filter(c => c[0] === t.co && c[1] === code);
    const exact = c => String(c[2]).split(/,\s*/).includes(t.prod);
    const c = same.find(c => exact(c) && okC(c)) || same.find(c => prodC(c) && okC(c)) || same.find(prodC) || same.find(okC) || same[0];
    const st = c ? stOf(c) : null;
    return {body: INV.bodies[code] || code, until: c ? c[3] : "", url: c ? c[5] : "", ok: st ? st.cls !== "exp" : null};
  });
}
function kinfRet(num){
  const r = (INV.kret || []).find(x => x.num === num);
  if (!r) return null;
  const f = v => isNaN(parseFloat(v)) ? "—" : parseFloat(v).toFixed(1) + "%";
  return {y1: f(r.ret[1]), y3: f(r.ret[2]), y5: f(r.ret[3])};
}
/* כל המידע על מסלול אחד */
function kinfData(num){
  const t = kinfFind(num); if (!t) return null;
  const p = parseFloat(t.ex[0]);
  return {...t, type: kinfType(t), p, risk: kinfRisk(p), certs: kinfCerts(t), ret: kinfRet(num), prodTxt: KINF_PROD[t.prod] || ""};
}
/* טקסט פשוט – להעתקה למייל */
function kinfText(d){
  const L = [`${d.name} (מס' מסלול ${d.num})`, `${d.co} · ${d.prod}`, ""];
  if (d.prodTxt) L.push(d.prodTxt);
  L.push(`במה מושקע: ${d.type.what}`);
  if (d.ex[1]) L.push(`השקעה עיקרית: ${d.ex[1]}`);
  L.push(`חשיפה למניות: ${isNaN(d.p) ? "לא ידוע" : d.p.toFixed(1) + "%"} – ${d.risk.txt}`);
  L.push(`למי מתאים בדרך כלל: ${d.type.fit}`);
  if (d.ret) L.push(`תשואה מצטברת (נכון ל${INV.asOf || "חודש האחרון"}): שנה ${d.ret.y1} · 3 שנים ${d.ret.y3} · 5 שנים ${d.ret.y5}`);
  L.push(`כשרות: ${d.certs.map(c => c.body + (c.until ? ` (תעודה עד ${c.until})` : "")).join(", ")}`);
  L.push("", "המידע אינו המלצה אישית ואינו ייעוץ השקעות. תשואות העבר אינן מבטיחות תשואות בעתיד. לפני הצטרפות יש להתייעץ עם הסוכן.");
  L.push(`${C_BRAND.name} · ${C_BRAND.agency} · ${C_BRAND.phone}`);
  return L.join("\n");
}
function kinfCardHtml(d, forPrint){
  const certs = d.certs.map(c => `<li>${esc(c.body)}${c.until ? ` – תעודה עד ${esc(c.until)}` : ""}${c.ok === false ? " <b class=\"kinf-exp\">(התעודה שבאתר פגה – לבדוק אם חודשה)</b>" : ""}${!forPrint && c.url ? ` · <a href="${esc(window.certHref ? certHref(c.url) : c.url)}" target="_blank" rel="noopener">לתעודה</a>` : ""}</li>`).join("");
  return `<div class="kinf-card">
    <h3>${esc(d.name)}</h3>
    <p class="kinf-sub">${esc(d.co)} · ${esc(d.prod)} · מס' מסלול <b>${esc(d.num)}</b> · סוג: ${esc(d.type.name)}</p>
    ${d.prodTxt ? `<p class="kinf-prod">${esc(d.prodTxt)}</p>` : ""}
    <dl>
      <dt>במה מושקע</dt><dd>${esc(d.type.what)}${d.ex[1] ? `<br><small>השקעה עיקרית: ${esc(d.ex[1])}</small>` : ""}</dd>
      <dt>רמת סיכון</dt><dd><span class="kinf-risk ${d.risk.cls}"><i><b style="width:${isNaN(d.p) ? 0 : Math.min(d.p, 100)}%"></b></i>${isNaN(d.p) ? "לא ידוע" : d.p.toFixed(1) + "% במניות"}</span> ${esc(d.risk.txt)}</dd>
      <dt>למי מתאים בדרך כלל</dt><dd>${esc(d.type.fit)}</dd>
      ${d.ret ? `<dt>תשואה מצטברת</dt><dd>שנה <b>${d.ret.y1}</b> · 3 שנים <b>${d.ret.y3}</b> · 5 שנים <b>${d.ret.y5}</b> <small>(נכון ל${esc(INV.asOf || "חודש האחרון")})</small></dd>` : ""}
      <dt>כשרות</dt><dd><ul>${certs}</ul></dd>
    </dl></div>`;
}
const KINF_NOTE = "המידע אינו המלצה אישית ואינו ייעוץ השקעות. תשואות העבר אינן מבטיחות תשואות בעתיד. לפני הצטרפות יש להתייעץ עם הסוכן.";
function kinfOpen(num){
  const d = kinfData(num); if (!d) return;
  kinfClose();
  const w = document.createElement("div");
  w.id = "kinfM"; w.className = "kinf-m";
  w.innerHTML = `<div class="kinf-box" role="dialog" aria-label="הסבר על המסלול">
    <button type="button" class="kinf-x" data-kinfx="1" aria-label="סגירה">✕</button>
    ${kinfCardHtml(d, false)}
    <p class="kinf-note">${esc(KINF_NOTE)}</p>
    <div class="kinf-acts">
      <input class="c-client" data-cclient="1" placeholder="שם הלקוח – יופיע ב-PDF (לא חובה)" value="${esc(typeof C_CLIENT !== "undefined" ? C_CLIENT : "")}">
      <button type="button" class="go" data-kinfpdf="${esc(num)}">📄 PDF עם הלוגו</button>
      <button type="button" class="go" data-kinfcopy="${esc(num)}">⧉ העתקת הטקסט</button>
      <button type="button" class="go ghost" data-kinfsel="${esc(num)}">${KINF_SEL.has(num) ? "✓ מסומן – להסיר" : "➕ לסמן ל-PDF משותף"}</button>
    </div></div>`;
  document.body.appendChild(w);
}
function kinfClose(){ document.getElementById("kinfM")?.remove(); }
/* פס מעל הטבלה כשסומנו מסלולים */
function kinfBar(){
  if (!KINF_SEL.size) return "";
  return `<div class="kos-exp kinf-bar">ℹ️ סימנת <b>${KINF_SEL.size}</b> מסלולים להסבר
    <button type="button" class="go" data-kinfpdf="__sel">📄 PDF אחד עם ההסבר לכולם</button>
    <button type="button" class="go ghost" data-kinfclear="1">ניקוי הסימון</button></div>`;
}
function kinfPdf(nums){
  const list = nums.map(kinfData).filter(Boolean);
  if (!list.length) return;
  const title = list.length === 1 ? `הסבר על מסלול ${list[0].name}` : `הסבר על ${list.length} מסלולי השקעה כשרים`;
  const client = typeof C_CLIENT !== "undefined" ? C_CLIENT : "";
  const fname = `${title} ${new Date().toLocaleDateString("he-IL").replace(/\./g, "-")}`.replace(/[\\/:*?"<>|]/g, "");
  const doc = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>${esc(fname)}</title><style>
    @page{size:A4;margin:12mm}
    body{font-family:"Segoe UI",Arial,sans-serif;color:#222;margin:0}
    .top{display:flex;align-items:center;gap:14px;border-bottom:3px solid #d9844b;padding-bottom:10px;margin-bottom:12px}
    .top img,.top svg{max-height:60px}
    .top .bn{font-size:22px;font-weight:800;color:#2e4744;display:block}.top .bs{color:#d9844b;font-weight:700}.top small{display:block;color:#555}
    h1{font-size:18px;margin:4px 0 2px;color:#2e4744}.meta{color:#666;font-size:12px;margin:0 0 10px}
    .kinf-card{border:1px solid #cfd8d6;border-radius:8px;padding:10px 14px;margin:0 0 12px;page-break-inside:avoid}
    .kinf-card h3{margin:0 0 2px;color:#2e4744;font-size:16px}.kinf-sub{margin:0 0 6px;color:#555;font-size:12px}.kinf-prod{margin:0 0 6px;font-size:12.5px;color:#2e4744}
    dl{margin:0;display:grid;grid-template-columns:120px 1fr;gap:4px 10px;font-size:12.5px}dt{font-weight:700;color:#2e4744}dd{margin:0}dd ul{margin:0;padding-inline-start:18px}
    .kinf-risk{display:inline-flex;align-items:center;gap:6px;font-weight:700}.kinf-risk i{display:inline-block;width:80px;height:8px;background:#e5e7eb;border-radius:4px;overflow:hidden}
    .kinf-risk b{display:block;height:100%;background:#2f8a6b}.kinf-risk.mid b{background:#d9a13b}.kinf-risk.hi b{background:#c0662b}
    .kinf-exp{color:#b42318}
    .note{font-size:11px;color:#666;margin-top:8px}
    .foot{margin-top:14px;border-top:2px solid #2e4744;padding-top:8px;font-size:12px}.foot b{display:block;color:#2e4744;margin-bottom:3px}
    *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  </style></head><body>
    <div class="top">${C_LOGO}<div><b class="bn">${esc(C_BRAND.name)}</b><span class="bs">${esc(C_BRAND.slogan)}</span><small>${esc(C_BRAND.agency)} · ${esc(C_BRAND.phone)}</small></div></div>
    <h1>${esc(title)}</h1>
    <p class="meta">${client ? `הוכן עבור: <b>${esc(client)}</b> · ` : ""}הוכן ע"י: ${esc((typeof ME !== "undefined" && ME.name) || C_BRAND.name)} · תאריך: ${new Date().toLocaleDateString("he-IL")}</p>
    ${list.map(d => kinfCardHtml(d, true)).join("")}
    <p class="note">מקורות: אתר מיטב (meitav-ins.co.il/kosher), rhon.co.il, ותעודות הכשרות שבאתרי החברות. ${esc(KINF_NOTE)}</p>
    <p class="note"><b>${esc(typeof PRINT_DISCLAIMER !== "undefined" ? PRINT_DISCLAIMER : "")}</b></p>
    <div class="foot"><b>${esc(C_BRAND.pitch || "")}</b>📞 ${esc(C_BRAND.phone)} · ${esc(C_BRAND.name)} – ${esc(C_BRAND.slogan)} · ${esc(C_BRAND.agency)}</div>
  </body></html>`;
  const f = document.createElement("iframe");
  f.style.cssText = "position:fixed;width:0;height:0;border:0;left:-9999px";
  document.body.appendChild(f);
  f.contentDocument.open(); f.contentDocument.write(doc); f.contentDocument.close();
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }, 300);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-kinf]");
  if (b){ e.preventDefault(); kinfOpen(b.dataset.kinf); return; }
  if (e.target.closest("[data-kinfx]") || e.target.id === "kinfM"){ kinfClose(); return; }
  const p = e.target.closest("[data-kinfpdf]");
  if (p){ const v = p.dataset.kinfpdf; kinfPdf(v === "__sel" ? [...KINF_SEL] : [v]); return; }
  const c = e.target.closest("[data-kinfcopy]");
  if (c){ const d = kinfData(c.dataset.kinfcopy); if (!d) return;
    navigator.clipboard.writeText(kinfText(d)).then(() => { c.textContent = "✓ הועתק – אפשר להדביק במייל"; setTimeout(() => c.textContent = "⧉ העתקת הטקסט", 2000); }).catch(() => alert("ההעתקה לא הצליחה – סמן את הטקסט והעתק ידנית."));
    return; }
  const s = e.target.closest("[data-kinfsel]");
  if (s){ const v = s.dataset.kinfsel; KINF_SEL.has(v) ? KINF_SEL.delete(v) : KINF_SEL.add(v);
    s.textContent = KINF_SEL.has(v) ? "✓ מסומן – להסיר" : "➕ לסמן ל-PDF משותף";
    if (typeof renderSections === "function") renderSections(); return; }
  if (e.target.closest("[data-kinfclear]")){ KINF_SEL.clear(); if (typeof renderSections === "function") renderSections(); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") kinfClose(); });
