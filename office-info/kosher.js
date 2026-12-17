/* ===== מסלולים כשרים: בחירת כמה חברות ביחד + הורדה ל-PDF (עם הלוגו) ולאקסל לשליחה ללקוח =====
   משתמש ב-C_BRAND, C_LOGO ו-C_CLIENT מ-calcs.js (נקראים רק בזמן לחיצה). */
const KSEL = new Set();
let KOS_LAST = [];
const kosBodies = codes => [...codes].map(k => INV.bodies[k]).filter(Boolean).join(", ");
function kosCoChips(){
  return `<div class="chips kos-cos"><span class="cobar-l">חברות (אפשר לבחור כמה):</span>
    <button class="chip" type="button" data-kcoall="1" aria-pressed="${!KSEL.size}">כל החברות</button>
    ${INV_COS.map(c => `<button class="chip" type="button" data-kcos="${esc(c)}" aria-pressed="${KSEL.has(c)}">${KSEL.has(c) ? "✓ " : ""}${esc(c)}</button>`).join("")}</div>`;
}
function kosExportBar(n){
  return `<div class="kos-exp"><input class="c-client" data-cclient="1" placeholder="שם הלקוח – יופיע ב-PDF (לא חובה)" value="${esc(C_CLIENT)}">
    <button type="button" class="go" data-kexp="pdf">📄 הורדה ל-PDF עם הלוגו</button>
    <button type="button" class="go" data-kexp="xls">📊 הורדה לאקסל</button>
    <span class="muted">${n} מסלולים ייכללו בקובץ</span></div>`;
}
function kosTitle(){
  const cos = [...KSEL];
  const parts = [invState.kprod || "", cos.length ? cos.join(", ") : (activeCo || "")].filter(Boolean);
  return "מסלולי השקעה כשרים" + (parts.length ? " – " + parts.join(" · ") : "");
}
function kosRows(){
  return KOS_LAST.map(r => [r.prod, r.c, r.name, r.num, kosBodies(r.codes),
    isNaN(parseFloat(r.ex[0])) ? "" : parseFloat(r.ex[0]).toFixed(1) + "%", r.ex[1] || ""]);
}
const KOS_COLS = ["מוצר", "חברה", "מסלול", "מס' מסלול", "כשרות", "חשיפה למניות", "השקעה עיקרית"];
function kosFileName(ext){
  return `${kosTitle().replace(/[\\/:*?"<>|]/g, "")} ${new Date().toLocaleDateString("he-IL").replace(/\./g, "-")}.${ext}`;
}
function kosExcel(){
  /* קובץ Excel (XML) – נפתח באקסל מימין לשמאל, עם כותרת ושורת פרטי המשרד */
  const x = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const cell = (v, st) => `<Cell${st ? ` ss:StyleID="${st}"` : ""}><Data ss:Type="String">${x(v)}</Data></Cell>`;
  const rows = kosRows();
  const xml = `<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:x="urn:schemas-microsoft-com:office:excel">
<Styles><Style ss:ID="t"><Font ss:Bold="1" ss:Size="14" ss:Color="#2E4744"/></Style><Style ss:ID="s"><Font ss:Color="#666666"/></Style>
<Style ss:ID="h"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#2E4744" ss:Pattern="Solid"/></Style></Styles>
<Worksheet ss:Name="מסלולים כשרים"><Table>
${[60, 70, 230, 70, 160, 80, 200].map(w => `<Column ss:Width="${w}"/>`).join("")}
<Row>${cell(`${C_BRAND.name} – ${C_BRAND.slogan} · ${C_BRAND.agency} · ${C_BRAND.phone}`, "s")}</Row>
<Row>${cell(kosTitle(), "t")}</Row>
<Row>${cell(`${C_CLIENT ? "הוכן עבור: " + C_CLIENT + " · " : ""}תאריך: ${new Date().toLocaleDateString("he-IL")}`, "s")}</Row>
<Row></Row>
<Row>${KOS_COLS.map(c => cell(c, "h")).join("")}</Row>
${rows.map(r => `<Row>${r.map(v => cell(v)).join("")}</Row>`).join("\n")}
<Row></Row>
<Row>${cell("מקור: אתר מיטב (meitav-ins.co.il/kosher), rhon.co.il. לפני הצטרפות כדאי לוודא שתעודת הכשרות בתוקף.", "s")}</Row>
</Table><WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><DisplayRightToLeft/></WorksheetOptions></Worksheet></Workbook>`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([xml], {type: "application/vnd.ms-excel"}));
  a.download = kosFileName("xls");
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function kosPdf(){
  /* דף נקי עם הלוגו בראש – נפתח חלון ההדפסה, ושם בוחרים "שמירה כ-PDF" */
  const rows = kosRows();
  const doc = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>${esc(kosFileName("pdf").replace(/\.pdf$/, ""))}</title><style>
    @page{size:A4 landscape;margin:12mm}
    body{font-family:"Segoe UI",Arial,sans-serif;color:#222;margin:0}
    .top{display:flex;align-items:center;gap:14px;border-bottom:3px solid #d9844b;padding-bottom:10px;margin-bottom:12px}
    .top .bn{font-size:22px;font-weight:800;color:#2e4744;display:block}.top .bs{color:#d9844b;font-weight:700}.top small{display:block;color:#555}
    .top ul{margin:0 auto 0 0;padding:0;list-style:none;font-size:12px;color:#2e4744}.top li::before{content:"✓ ";color:#d9844b;font-weight:800}
    h1{font-size:18px;margin:4px 0 2px;color:#2e4744}.meta{color:#666;font-size:12px;margin:0 0 10px}
    table{width:100%;border-collapse:collapse;font-size:11.5px}th{background:#2e4744;color:#fff;padding:6px;text-align:right}
    td{border-bottom:1px solid #ddd;padding:5px 6px;vertical-align:top}tr:nth-child(even) td{background:#f5f7f6}thead{display:table-header-group}tr{page-break-inside:avoid}
    .note{font-size:11px;color:#666;margin-top:10px}
    .foot{margin-top:14px;border-top:2px solid #2e4744;padding-top:8px;font-size:12px}.foot b{display:block;color:#2e4744;margin-bottom:3px}
    *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  </style></head><body>
    <div class="top">${C_LOGO}<div><b class="bn">${esc(C_BRAND.name)}</b><span class="bs">${esc(C_BRAND.slogan)}</span><small>${esc(C_BRAND.agency)} · ${esc(C_BRAND.phone)}</small></div>
      <ul>${C_BRAND.promises.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>
    <h1>${esc(kosTitle())}</h1>
    <p class="meta">${C_CLIENT ? `הוכן עבור: <b>${esc(C_CLIENT)}</b> · ` : ""}הוכן ע"י: ${esc((typeof ME !== "undefined" && ME.name) || C_BRAND.name)} · תאריך: ${new Date().toLocaleDateString("he-IL")} · ${rows.length} מסלולים</p>
    <table><thead><tr>${KOS_COLS.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map(v => `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>
    <p class="note">מקור: אתר מיטב (meitav-ins.co.il/kosher), חשיפה למניות: rhon.co.il. לפני הצטרפות כדאי לוודא שתעודת הכשרות בתוקף.</p>
    <p class="note"><b>${esc(typeof PRINT_DISCLAIMER !== "undefined" ? PRINT_DISCLAIMER : "ישעיה גליק אינו יועץ השקעות. המידע מבוסס על תשואות העבר ואינו התחייבות או המלצה.")}</b></p>
    <div class="foot"><b>${esc(C_BRAND.pitch)}</b>📞 ${esc(C_BRAND.phone)} · ${esc(C_BRAND.name)} – ${esc(C_BRAND.slogan)} · ${esc(C_BRAND.agency)}</div>
  </body></html>`;
  const f = document.createElement("iframe");
  f.style.cssText = "position:fixed;width:0;height:0;border:0;left:-9999px";
  document.body.appendChild(f);
  f.contentDocument.open(); f.contentDocument.write(doc); f.contentDocument.close();
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }, 300);
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-kcoall]")){ KSEL.clear(); renderSections(); return; }
  const c = e.target.closest("[data-kcos]");
  if (c){ const v = c.dataset.kcos; KSEL.has(v) ? KSEL.delete(v) : KSEL.add(v); renderSections(); return; }
  const x = e.target.closest("[data-kexp]");
  if (x){ if (!KOS_LAST.length){ alert("אין מסלולים להורדה לפי הסינון."); return; } x.dataset.kexp === "pdf" ? kosPdf() : kosExcel(); }
});
