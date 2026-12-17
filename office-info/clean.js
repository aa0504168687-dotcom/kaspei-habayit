/* ===== 15/12/2026: "עיצוב נקי" – החלק שמזיז דברים למקום (העיצוב עצמו ב-clean.css) =====
   1. הלוגו עובר לפס הלבן העליון, והפס הירוק יורד.
   2. כל הכפתורים של התצוגה (גודל אותיות, סגנון, מצב עריכה…) נכנסים לכפתור ⚙ אחד.
   3. קיצורי הדרך עוברים לראש תפריט הצד, תחת "🔖 הסימניות שלי" (כל סימנייה בצבע של הקובייה שלה).
   כיבוי: ⚙ ← "לחזור לעיצוב הקודם" (נשמר רק במחשב הזה). הדלקה מחדש: הכפתור "✨ עיצוב נקי" למעלה.
   כל השמות כאן מתחילים ב-clean – כדי לא להתנגש בשמות אחרים באתר. */
(function(){
  const root = document.documentElement;
  const cleanOn = () => root.dataset.clean === "1";
  const cleanSet = v => { try { localStorage.setItem("saiClean", v ? "1" : "0"); } catch (e) {} location.reload(); };

  const tb = document.querySelector(".titlebar .wrap"), tools = tb && tb.querySelector(".tools");
  if (!tb || !tools) return;

  if (!cleanOn()){
    /* בעיצוב הקודם – כפתור אחד קטן לחזרה לעיצוב הנקי */
    tools.insertAdjacentHTML("beforeend", `<button type="button" class="theme-btn" id="cleanBack" title="פס עליון אחד, תפריט פשוט ופחות שורות מעל התוכן">✨ עיצוב נקי</button>`);
    document.getElementById("cleanBack").addEventListener("click", () => cleanSet(true));
    return;
  }

  /* 1. לוגו + שם בפס העליון (לחיצה = עמוד הבית) */
  tb.firstElementChild.insertAdjacentHTML("afterbegin", `<button type="button" class="clean-brand" data-goto="home" title="עמוד הבית">
    <svg width="34" height="34" viewBox="0 0 58 58" aria-hidden="true"><rect x="3" y="3" width="52" height="52" fill="none" stroke="#2f4a3f" stroke-width="6"/>
      <path d="M15 14 V43 H43 V14" fill="none" stroke="#2f4a3f" stroke-width="6"/><rect x="25" y="0" width="8" height="28" fill="#d9844b"/><rect x="25" y="32" width="8" height="7" fill="#d9844b"/></svg>
    <span><b>ישעיה גליק</b><small>בטוח בשבילך</small></span></button>`);

  /* 2. כפתור ⚙ – כל כפתורי התצוגה בפנים. נורת המייל (xHealthBtn) והחיפוש נשארים בחוץ */
  tools.insertAdjacentHTML("beforeend", `<button type="button" class="clean-gear" id="cleanGear" aria-haspopup="true" aria-expanded="false" aria-controls="cleanPanel" title="תצוגה והגדרות">⚙</button>
    <div class="clean-panel" id="cleanPanel" hidden><div class="cp-h">תצוגה והגדרות</div><div class="cp-body" id="cleanPanelBody"></div>
    <button type="button" class="cp-old" id="cleanOff">↩ לחזור לעיצוב הקודם</button></div>`);
  const gear = document.getElementById("cleanGear"), panel = document.getElementById("cleanPanel"), body = document.getElementById("cleanPanelBody");
  const KEEP = new Set(["gq", "xHealthBtn", "cleanGear", "cleanPanel"]);
  const cleanMove = () => [...tools.children].forEach(c => { if (!KEEP.has(c.id)) body.appendChild(c); });
  cleanMove();
  new MutationObserver(cleanMove).observe(tools, {childList: true});   /* כפתור שנוסף אחר כך – גם הוא נכנס ל-⚙ */
  const cleanPanel = open => { panel.hidden = !open; gear.setAttribute("aria-expanded", open ? "true" : "false"); };
  gear.addEventListener("click", e => { e.stopPropagation(); cleanPanel(panel.hidden); });
  document.addEventListener("click", e => {
    if (panel.hidden || e.target.closest("#cleanPanel, #styleMenu")) return;
    cleanPanel(false);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden){ cleanPanel(false); gear.focus(); } });
  document.getElementById("cleanOff").addEventListener("click", () => cleanSet(false));

  /* 3. "⭐ שלי" בראש תפריט הצד. התפריט נבנה מחדש בכל מעבר – אז מוסיפים שוב, רק כשמשהו השתנה */
  const nav = document.getElementById("mainNav");
  let cleanKey = "";
  function cleanMine(){
    if (!nav || typeof quickLoad !== "function") return;
    const list = quickLoad(), cur = typeof activeSect === "string" ? activeSect : "";
    /* הסינון לפי חברה – לא בעמוד הבית ולא בעמודי הקוביות (שם בוחרים לשונית, לא חברה) */
    const cb = document.querySelector(".cobar"); if (cb) cb.classList.toggle("clean-hide", !cur || cur === "home" || cur.startsWith("g-"));
    root.classList.toggle("clean-athome", !cur || cur === "home");   /* בעמוד הבית אין "→ חזרה" */
    const can = !!cur && cur !== "home" && quickOk(cur) && !list.includes(cur) && list.length < 12;
    const key = list.join(",") + "|" + cur + "|" + can;
    const box = nav.querySelector(".clean-mine");
    if (box && key === cleanKey) return;
    cleanKey = key;
    /* כל סימנייה בצבע של הקובייה שלה (עבודה יומית – ירוק, חברות הביטוח – כחול…) */
    const grp = id => id === "health" ? "calcs" : ((typeof OFFICE !== "undefined" && OFFICE.find(x => x.id === id)) || {}).group || "";
    const rows = list.map(id => { const s = SECTIONS.find(x => x.id === id); return s ? `<span class="cm-row" data-g="${esc(grp(id))}">
        <button type="button" data-sect="${esc(id)}" aria-current="${cur === id}"><span class="nav-ico">${ico(id)}</span>${esc(s.title)}</button>
        <button type="button" class="cm-del" data-qdel="${esc(id)}" title="הסרה מהסימניות" aria-label="הסרת ${esc(s.title)} מהסימניות">✕</button></span>` : ""; }).join("");
    const html = `<div class="cm-t">🔖 הסימניות שלי</div>${rows ? `<div class="cm-grid">${rows}</div>` : `<div class="cm-empty">פותחים לשונית ולוחצים "＋ הוספה לסימניות"</div>`}
      ${can ? `<button type="button" class="cm-add" data-qadd="1" title="הלשונית שפתוחה עכשיו תופיע כאן">＋ הוספה לסימניות</button>` : ""}
      <div class="cm-sep"></div><div class="cm-t">תפריט</div>`;
    if (box) box.innerHTML = html; else nav.insertAdjacentHTML("afterbegin", `<div class="clean-mine">${html}</div>`);
  }
  if (nav){
    new MutationObserver(() => { if (!nav.querySelector(".clean-mine")) cleanKey = ""; cleanMine(); }).observe(nav, {childList: true});
    const qs = document.getElementById("quickSlot");
    if (qs) new MutationObserver(cleanMine).observe(qs, {childList: true, subtree: true});   /* קיצור נוסף/הוסר, או עברו לשונית */
    cleanMine();
  }
})();
