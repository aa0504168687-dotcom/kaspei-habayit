/* ===== מצגת הדרכה לעובדים – לשונית "מדריך לעובדים" =====
   שקופית אחת במסך, ניווט בחצים/מקש/לחיצה, הדמיה מצוירת של מסכי האתר.
   התוכן ניתן לעריכה במצב עריכה: הטקסטים נקראים מ-window.GUIDE_SLIDES,
   ואותו מבנה נשמר ב-STORE כפעולות "gedit" (טקסט, סדר, הוספה, הסתרה). */

const GDEMO = {
  /* קוביות הניווט (מ-3.12.2026: שש קוביות לפי סוג העבודה) */
  nav: () => `<div class="gd gd-nav">
    <div class="gd-side"><b class="gd-t">ניווט</b>${[
      ["🏠", "עמוד הבית"], ["📧", "לקוחות, מיילים ושיחות"], ["🏢", "חברות הביטוח"], ["💰", "פנסיה והשקעות"],
      ["🧮", "מחשבונים והשוואות"], ["📚", "הדרכה וידע"]]
      .map(([i, t], k) => `<div class="gd-h${k === 2 ? " on" : ""}"><span class="gd-ic">${i}</span><b>${t}</b><small>${k === 1 ? "10 לשוניות" : k === 2 ? "6 לשוניות" : k === 3 ? "8 לשוניות" : ""}</small></div>`).join("")}</div>
    <div class="gd-main">
      <div class="gd-crumbs"><span>חברות הביטוח</span></div>
      <div class="gd-h2">🏢 חברות הביטוח</div>
      <p class="gd-note">כל הלשוניות של הקטגוריה מוצגות בכרטיסים בתוך העמוד – בוחרים כרטיס והוא נפתח:</p>
      <div class="gd-grid">${["📞 יצירת קשר", "🖥️ שולחן עבודה לסוכן", "🪪 פרטי סוכן", "🏷 הנחות", "📊 דמי ניהול",
        "🧮 מקסימום סכום ביטוח"].map((t, i) =>
        `<div class="gd-card${i === 1 ? " sel" : ""}"><b>${t}</b></div>`).join("")}</div>
    </div></div>`,

  /* לשונית המיילים – פס מצבים, מסננים ושורה אחת פתוחה */
  mail: () => `<div class="gd gd-mail">
    <div class="gd-mbar"><span class="gd-pill on">ממתינים 14</span><span class="gd-pill">✓ בוצע ידנית 32</span>
      <span class="gd-pill">🤖 סיווג אוטומטי 51</span><span class="gd-pill">↩️ ענינו 87</span><span class="gd-pill">הכול 184</span></div>
    <div class="gd-mfil"><span class="gd-sel">כל 90 הימים ▾</span><span class="gd-sel on">מי מטפל: שלי ▾</span>
      <span class="gd-sel">כל השולחים ▾</span><span class="gd-chk">☐ עוד לא ענינו</span><span class="gd-chk">☐ עם קבצים</span></div>
    <div class="gd-row"><span class="gd-av">ר</span><div class="gd-mrow"><div><b>לקוח לדוגמה</b> <small>&lt;client@example.co.il&gt;</small></div>
      <div class="gd-sub">בקשה לעדכון אמצעי תשלום</div></div><div class="gd-when">היום</div></div>
    <div class="gd-row open"><span class="gd-av">ש</span><div class="gd-mrow"><div><b>שירות לקוחות לדוגמה</b></div>
      <div class="gd-sub">אישור קבלת טופס ביטול</div></div><div class="gd-when">לפני שעתיים</div></div>
    <div class="gd-detail">
      <div class="gd-st">⏳ ממתין לתשובה שלנו · ההודעה האחרונה מהפונה לפני שעתיים</div>
      <div class="gd-field"><b>📌 מה לעשות</b><span>לעבור על הטופס ולאשר</span></div>
      <div class="gd-field"><b>👤 מי מטפל</b><span>נציג משרד</span></div>
      <div class="gd-field"><b>💬 הערה</b><span>ביקשתי אישור מהמנהל</span></div>
      <div class="gd-actions"><span class="gd-btn done">✓ בוצע</span><span class="gd-btn">✉️ Gmail</span></div>
    </div></div>`,

  /* חיפוש לקוח */
  search: () => `<div class="gd gd-search">
    <div class="gd-h2">🔎 חיפוש לקוח</div>
    <div class="gd-input">דוד לוי<span class="gd-caret"></span></div>
    <div class="gd-tbl"><div class="gd-tr gd-th"><span>שם</span><span>ת״ז</span><span>טלפון</span><span></span></div>
      <div class="gd-tr"><span>דוד לוי</span><span>***1234</span><span>050-0000000</span><span class="gd-chip">📇 כרטיס מלא ←</span></div>
      <div class="gd-tr"><span>דוד לוי (ב)</span><span>***5678</span><span>052-0000000</span><span class="gd-chip">📇 כרטיס מלא ←</span></div></div>
    <p class="gd-note">הלקוחות מפיירברי · החיפוש סלחני: גרשיים, מקפים ואפס מוביל לא מפריעים.</p></div>`,

  /* הכרטיס המלא של לקוח מפיירברי */
  fbcard: () => `<div class="gd gd-search">
    <div class="gd-h2">📇 דוד לוי <small class="gd-sub">לקוח</small></div>
    <div class="gd-mbar"><span class="gd-pill on">ת״ז ***1234</span><span class="gd-pill on">050-0000000</span><span class="gd-pill on">סטטוס: פעיל</span><span class="gd-pill">כל השדות ▾</span></div>
    <div class="gd-tbl"><div class="gd-tr gd-th"><span>פיננסי</span><span>מוצר</span><span>חברה</span><span>סטטוס</span></div>
      ${[["קרן פנסיה", "פנסיה", "חברה א׳", "פעיל"], ["קרן השתלמות", "השתלמות", "חברה ב׳", "בטיפול"]]
        .map(([a, b, c, d]) => `<div class="gd-tr"><span>${a}</span><span>${b}</span><span>${c}</span><span class="gd-chip">${d}</span></div>`).join("")}</div>
    <div class="gd-mbar"><span class="gd-pill">📋 פוליסת לקוח · 2</span><span class="gd-pill">✔ משימה · 1</span><span class="gd-pill">📞 שיחת טלפון · 14</span><span class="gd-pill">✉️ מיילים · 5</span></div>
    <p class="gd-note">דוגמה בלבד. לחיצה על שורה פותחת את הרשומה עצמה.</p></div>`,

  /* 📞 שיחות טלפון */
  fbcalls: () => `<div class="gd gd-search">
    <div class="gd-h2">📞 שיחות טלפון</div>
    <div class="gd-mbar"><span class="gd-pill">כל הנציגים ▾</span><span class="gd-pill">נכנסת ▾</span><span class="gd-pill on">היום</span><span class="gd-pill">7 ימים</span><span class="gd-pill">☐ רק עם סיכום</span></div>
    <div class="gd-tbl"><div class="gd-tr gd-th"><span>מתי</span><span>סוג</span><span>לקוח</span><span>הקלטה</span></div>
      ${[["09:40", "⬅️ נכנסת · נענתה", "דוד לוי", "🎧 ↗"], ["10:15", "➡️ יוצאת · לא נענתה", "משה כהן", ""], ["11:02", "⬅️ נכנסת · נענתה", "יעקב פרידמן", "🎧 ↗"]]
        .map(([a, b, c, d]) => `<div class="gd-tr"><span>${a}</span><span>${b}</span><span class="gd-chip">${c}</span><span>${d}</span></div>`).join("")}</div>
    <p class="gd-note">דוגמה בלבד. לחיצה על שיחה – הסיכום של Voicenter; על שם הלקוח – הכרטיס המלא.</p></div>`,

  /* מחשבון */
  calc: () => `<div class="gd gd-calc">
    <div class="gd-h2">🧮 מחשבון חיסכון</div>
    <div class="gd-two">
      <div class="gd-form"><label>הפקדה חודשית</label><div class="gd-input">800 ₪</div>
        <label>מספר שנים</label><div class="gd-input">20</div><label>תשואה שנתית</label><div class="gd-input">4.5%</div>
        <div class="gd-btn go">חשב</div></div>
      <div class="gd-out"><small>הצפי לצבירה</small><b>≈ 312,000 ₪</b><small>להמחשה בלבד – לא התחייבות</small></div>
    </div></div>`,

  /* מחשבון ביטוח בריאות – בני משפחה, כיסויים, ותוצאה לכל חברה (מספרים לדוגמה) */
  hcalc: () => `<div class="gd gd-calc">
    <div class="gd-h2">🩺 מחשבון ביטוח בריאות</div>
    <div class="gd-mbar"><span class="gd-pill on">מבוטח ראשי · 40</span><span class="gd-pill on">בת זוג · 38</span><span class="gd-pill">+ ילד/ה</span></div>
    <div class="gd-mfil"><span class="gd-chk">☑ בסיס (תרופות, השתלות, ניתוחים בחו״ל)</span><span class="gd-chk">☑ ייעוץ ובדיקות</span><span class="gd-chk">☑ מחלות קשות · 100,000 ₪</span><span class="gd-sel on">הנחה: בריאות / מחלות קשות</span><span class="gd-pill">📝 הערה להנחה</span></div>
    <div class="gd-tbl"><div class="gd-tr gd-th"><span>חברה</span><span>לפני הנחה</span><span>הנחה</span><span>לחודש</span></div>
      ${[["חברה א׳", "150 ₪", "30%", "105 ₪"], ["חברה ב׳", "159 ₪", "25%", "119 ₪"], ["חברה ג׳", "156 ₪", "0%", "156 ₪"]]
        .map(([a, b, c, d], i) => `<div class="gd-tr"><span>${a}</span><span>${b}</span><span>${c}</span><span class="${i ? "" : "gd-chip"}">${d}</span></div>`).join("")}</div>
    <p class="gd-note">המספרים לדוגמה בלבד.</p></div>`,

  /* קיצורים: חיפוש עליון + סרגל "בקיצור" */
  quick: () => `<div class="gd gd-quick">
    <div class="gd-h2">חיפוש עליון</div>
    <div class="gd-input">הפקדה<span class="gd-caret"></span><small class="gd-kbd">Ctrl+K</small></div>
    <div class="gd-res"><div class="gd-ri on">🏧 פרטי הפקדה – חשבונות ומיילים<small>מעבר ללשונית</small></div>
      <div class="gd-ri">🔢 סמלי קופה לנש״מ ומערכת השכר<small>מעבר ללשונית</small></div></div>
    <div class="gd-h2" style="margin-top:12px">🔗 קיצורי דרך</div>
    <div class="gd-mbar"><span class="gd-pill on">📧 מיילים לטיפול ✕</span><span class="gd-pill">📂 קבצים ✕</span><span class="gd-pill">🖥️ שולחן עבודה ✕</span><span class="gd-pill">＋ הוספת הלשונית הזו</span></div>
  </div>`,

  /* הסימונים ברשימת המיילים */
  marks: () => `<div class="gd gd-marks">
    ${[["✓ טופל · רחל", "pos", "חידוש פוליסה – אישור"], ["↩️ ענינו", "info", "שאלה על דמי ניהול"], ["🤖 אוטומטי", "mute", "קבלה על תשלום"], ["⏳ הבטחנו לחזור", "warn", "בירור מול חברת הביטוח"]]
      .map(([b, k, s]) => `<div class="gd-row"><span class="gd-av">${b.charAt(0)}</span><div class="gd-mrow"><div><b>${s}</b></div><div class="gd-sub">לקוח לדוגמה</div></div><span class="gd-tag ${k}">${b}</span></div>`).join("")}
  </div>`,

  /* כללי עבודה */
  rules: () => `<div class="gd gd-rules">${[["🚫", "לא מוחקים ולא מזיזים", "שינוי מבנה – רק דרך ישעיה"], ["🔑", "סיסמה אישית", "לא מעבירים לאף אחד"], ["🔒", "פרטיות לקוח", "המידע נשאר בתוך המערכת"]]
    .map(([i, t, s]) => `<div class="gd-rule"><span class="gd-big">${i}</span><b>${t}</b><small>${s}</small></div>`).join("")}</div>`,

  /* תקלות */
  trouble: () => `<div class="gd gd-trouble">
    <div class="gd-tbl"><div class="gd-tr gd-th"><span>מה קורה</span><span>מה עושים</span></div>
      ${[["העמוד לא מגיב", "Ctrl+F5"], ["לשונית מציגה שגיאה", "רענון, ואם חוזר – לישעיה"], ["המיילים לא מתעדכנים", "🔄 רענון"], ["שכחתי סיסמה", "פונים לישעיה"]]
        .map(([a, b]) => `<div class="gd-tr"><span>${a}</span><span class="gd-fix">${b}</span></div>`).join("")}</div>
    <div class="gd-st" style="margin-top:8px">⚠️ לשונית אחת נפלה? שאר האתר ממשיך לעבוד כרגיל.</div>
  </div>`,

  /* עמוד הבית */
  home: () => `<div class="gd gd-home">
    <div class="gd-h2">עמוד הבית</div>
    <div class="gd-grid">${[["📧", "לקוחות, מיילים ושיחות"], ["🏢", "חברות הביטוח"], ["💰", "פנסיה והשקעות"], ["🧮", "מחשבונים והשוואות"], ["📚", "הדרכה וידע"]]
      .map(([i, t]) => `<div class="gd-card big"><span class="gd-ic">${i}</span><b>${t}</b></div>`).join("")}</div></div>`,
};

/* ברירת המחדל של המצגת – עובדים */
window.GUIDE_SLIDES = window.GUIDE_SLIDES || [
  {id: "g1", kicker: "ברוכים הבאים", title: "איך עובדים עם אתר המשרד",
   sub: "מדריך קצר – 12 שקופיות, 7 דקות",
   body: ["כל העבודה היומיומית של המשרד נמצאת במקום אחד: לקוחות, קבצים, מחשבונים, פניות ומיילים.",
          "המצגת הזאת מסבירה לפי סדר העבודה בפועל, לא לפי סדר הלשוניות. אפשר לחזור אליה בכל רגע מ**הדרכה וידע**."],
   demo: "home"},

  {id: "g2", kicker: "שלב 1 · ניווט", title: "הכול מתחיל מהקוביות",
   sub: "בצד שמאל (בטלפון – בראש המסך)",
   body: ["בכל קובייה יש עמוד בחירה משל עצמו: לוחצים על הקובייה, וכל הלשוניות שלה מוצגות **בכרטיסים בתוך העמוד**.",
          "בוחרים כרטיס – והוא נפתח כמו לשונית רגילה. אין רשימות נפתחות ואין חלונות קופצים.",
          "**מ-17.12.2026 התפריט מחולק לשני חלקים:** **👤 לקוחות, מיילים ושיחות** – כל מה שנוגע ללקוח מסוים (מיילים, חיפוש לקוח, פיירברי, שיחות, מחולל מיילים, מסלקה), ו**📚 מידע כללי** – כל השאר.",
          "בחלק של המידע הכללי: **🏢 חברות הביטוח** (יצירת קשר, שולחן עבודה לסוכן, הנחות, דמי ניהול) · **💰 פנסיה והשקעות** (תשואות, מסלולים כשרים, תעודות, הפקדות, מעסיקים) · **🧮 מחשבונים והשוואות** (כולל השוואת ביטוחי בריאות) · **📚 הדרכה וידע** (קבצים וטפסים, מדריכים, מאגר ידע, סרטונים, המצגת הזו).",
          "**📞 יצירת קשר מסודר בקבוצות (מ-19.12.2026)** – גבייה, ביטולים, שליחה להפקה ושליחת פוליסה לבנקים עברו מ\"חברות הביטוח\" לתוך **יצירת קשר**. בפנים שלוש קבוצות: **📤 שליחה לחברות ולבנקים** · **👥 אנשי קשר בחברות** · **📬 תיבות מייל וטלפונים**.",
          "**🆕 מה חדש באתר** – נמצא בקובייה **הדרכה וידע**.",
          "**לשוניות מאוחדות (מ-9.12.2026)** – נושאים קרובים הם עכשיו כרטיס אחד, ובראש הלשונית יש **כפתורי מעבר**: **לקוח** (חיפוש לקוח + פיירברי) · **שיחות טלפון** (רשימה + רישום שיחה) · **כשרות** (מסלולים + תעודות) · **הפקדות וקופות** (פרטי הפקדה, סמלי קופה, קודי מוסד) · **מחשבון חיסכון** (כמה יצטבר / כמה להפקיד) · **נהלים וידע** (מדריכי תהליך + מאגר ידע) · **שליחות** (להפקה + לבנקים).",
          "**מ-14.12.2026** – המסך כבר לא קופץ כשעוברים בין לשוניות, ובלשונית **לקוח** יש שוב כפתור **👤 כרטיס לקוח**.",
          "**הכותרת למעלה נקייה יותר** – הכפתורים 📞 שיחה, 👤 כרטיס לקוח, 📚 חוברת ו-⚙️ תוספות הורדו, כי לכל אחד יש לשונית. \"יצירת קשר\" נשאר בכפתור הירוק העליון ובקובייה **חברות הביטוח**."],
   demo: "nav", tip: "כל לשונית נמצאת בקובייה אחת בלבד. לא מוצאים? כותבים את השם בחיפוש למעלה."},

  {id: "g3", kicker: "שלב 1 · קיצורים", title: "שלושה קיצורים שחוסכים זמן",
   sub: "",
   body: ["**חיפוש עליון (`Ctrl+K`)** – כותבים נושא, חברה או מילה, והאתר מראה את הלשוניות המתאימות. ליד כל תוצאה כתוב **באיזו קובייה** היא נמצאת – כך לומדים איפה כל דבר.",
          "**⭐ המועדפים שלי** – לחיצה על ☆ ליד כרטיס או שורה מוסיפה אותם לעמוד הבית. האזור מופיע בעמוד הבית רק כשיש בו משהו.",
          "**🔖 הסימניות שלי** (מ-15.12.2026, בראש תפריט הצד; בטלפון – בתחילת הפס העליון) – הקיצורים האישיים שלכם, כל אחד בצבע של הקובייה שלו: פותחים לשונית ולוחצים `＋ הוספה לסימניות`, ו-`✕` (מופיע כשעומדים על השורה) מוריד. כל עובד רואה רק את הקיצורים שלו, בכל מחשב שנכנס ממנו.",
          "**חזרה אחרי רענון** – האתר זוכר איפה הייתם, גם אחרי עדכון גרסה."],
   demo: "quick", tip: "אם משהו נראה תקוע: `Ctrl+F5`. זה פותר את רוב המקרים."},

  {id: "g4", kicker: "שלב 2 · מיילים", title: "מיילים לטיפול – מסננים קודם",
   sub: "התפקיד שלכם: לעבור על הממתינים, להבין מה נדרש, ולסמן בסוף",
   body: ["חמישה מצבים: **ממתינים · ✓ בוצע ידנית · 🤖 סיווג אוטומטי · ↩️ ענינו · הכול**. מתחילים תמיד ב\"ממתינים\".",
          "מסננים לפי **תיבת מייל**, **מי מטפל**, **שולח** ו**טווח זמן** – ואפשר גם \"עוד לא ענינו\" או \"עם קבצים\".",
          "כל עובד רואה רק את התיבות שהוא הורשה לראות."],
   demo: "mail", warn: "לחיצה על **✓ בוצע** לא מוחקת את המייל. היא רק מעבירה אותו מ״ממתינים״ ל״בוצע״ — ההודעה נשארת ב-Gmail ובאתר."},

  {id: "g5", kicker: "שלב 2 · מיילים", title: "ארבעה שדות לכל שרשור",
   sub: "נפתחת השיחה המלאה, ומתחתיה מה שממלאים",
   body: ["**📌 מה לעשות** – שורה אחת קצרה. אם האתר מציע הצעה, לוחצים `✓` כדי לאשר אותה.",
          "**👤 מי מטפל** – אחראי אחד בלבד. זה מה שמונע פנייה שנשכחת.",
          "**💬 הערה** – פנימית, לא נשלחת ללקוח. למשל: \"ביקשתי אישור, ממתין לתשובה\".",
          "**✓ בוצע** – בסוף, ורק אחרי שהטיפול באמת נעשה. אפשר תמיד להחזיר בלחיצה."],
   demo: "mail"},

  {id: "g6", kicker: "שלב 2 · מיילים", title: "מה אומרים הסימונים",
   sub: "",
   body: ["**✓ טופל · שם** – מישהו סימן כבוצע, והשם מופיע ליד.",
          "**↩️ ענינו** – ההודעה האחרונה בשרשור היא תשובה שלנו.",
          "**🤖** – זיהוי אוטומטי של מייל שנסגר (למשל קבלה, קוד כניסה או דיוור). אם זה טעות – מחזירים לממתינים. תשובה או העברה של לקוח (RE: / FW:) **לא** נסגרת לבד, ו\"בלי אוטומטיים\" לא מסתיר מייל אוטומטי שיש בו מה לטפל.",
          "**📅 חודש וחצי אחרונים** – המיילים לטיפול כוללים רק מיילים מ-45 הימים האחרונים. מייל ישן יותר יורד מהרשימה (ב-Gmail הוא נשאר).",
          "**📞 תא קולי (Voicenter)** – הקלטה **קצרה מ-10 שניות** (ניתוק / שקט) עוברת לבד ל\"טופלו\" ולא מופיעה בממתינים. הקלטה ארוכה יותר – נשארת לטיפול. ב-Gmail עצמו שום דבר לא נמחק.",
          "**⏳ הבטחנו לחזור** – ענינו, אבל כתבנו שנחזור, ולכן זה עדיין ממתין. לעקוב ולהוציא מהרשימה.",
          "**⭐ מסומן בכוכב / ❗ חשוב / 🏷 לטיפול בהמשך** – סומן כך ב-Gmail, ולכן נשאר **תמיד** בממתינים, גם אם ענינו אחרונים. יוצא רק כשמסמנים `✓ בוצע`."],
   demo: "marks", tip: "סדר טוב ליום: \"ממתינים · ללא מטפל\" → מפיקים דוח → מחלקים. בסוף היום: \"ממתינים · שלי\" ומוודאים שלא נשאר כלום."},

  {id: "g7", kicker: "שלב 3 · כלי המשרד", title: "חיפוש לקוח",
   sub: "",
   body: ["הלקוחות מגיעים **מפיירברי** ומתעדכנים כל שעה. מחפשים לפי שם, ת״ז, טלפון או מספר לקוח – גרשיים, מקפים ואפס מוביל לא מפריעים.",
          "בכל תוצאה יש `📇 כרטיס מלא ←` – הוא פותח את הלקוח עם **פיננסי, פוליסות, משימות, שיחות ומיילים**.",
          "אם הלקוח לא נמצא – בודקים את הכתיב לפני הקביעה שאין אותו במאגר.",
          "אסור לשלוח נתוני לקוח לכתובת פרטית או לאתר חיצוני. הכול נשאר במערכת."],
   demo: "search", tip: "מה מופיע ראשון בכרטיס, ואילו עמודות בטבלאות פיננסי ופוליסות – ישעיה קובע ב-`⚙️`, וזה חל על כולם."},

  {id: "g7f", kicker: "שלב 3 · כלי המשרד", title: "כרטיס לקוח מלא ופיירברי באתר",
   sub: "כל הנתונים מפיירברי – בלי לצאת מהאתר",
   body: ["בראש הכרטיס – **הפרטים החשובים** שישעיה בחר. מתחת: `כל השדות` למי שצריך עוד.",
          "בהמשך – **🔗 קשור ללקוח**: פיננסי, פוליסות, משימות, שיחות טלפון ומיילים. בפיננסי ובפוליסות רואים מוצר, חברה, סטטוס, תאריכים ודמי ניהול / פרמיה. לחיצה על שורה פותחת את כל הפרטים שלה, ו`→ חזרה` מחזיר.",
          "**🕒 ציר זמן** (כפתור בראש כרטיס הלקוח, מ-14.12.2026) – כל מה שקרה עם הלקוח ברשימה אחת, מהחדש לישן ובחלוקה לחודשים: שיחות, מיילים, משימות, פיננסי ופוליסות. כפתורי הסינון למעלה מראים סוג אחד בלבד, ולחיצה על שורה פותחת אותה.",
          "הלשונית **פיירברי – כל הנתונים** (בקובייה \"לקוחות, מיילים ושיחות\") מראה את שבעת הסוגים – לקוח, פיננסי, פוליסת לקוח, משימה, שיחת טלפון, מיילים ומעסיק – עם חיפוש אחד על הכול."],
   demo: "fbcard",
   warn: "באתר **רק צופים**. שינוי בפרטי לקוח עושים בפיירברי עצמו – והוא יופיע כאן בעדכון הבא (עד שעה, או `🔄 רענון מפיירברי`)."},

  {id: "g7c", kicker: "שלב 3 · כלי המשרד", title: "שיחות טלפון",
   sub: "כל השיחות מהמרכזיה – באתר",
   body: ["הלשונית **📞 שיחות טלפון** (בקובייה \"לקוחות, מיילים ושיחות\") מראה את השיחות שהמרכזיה (Voicenter) רושמת בפיירברי – החדשות ראשונות.",
          "מסננים לפי **נציג, סוג** (נכנסת / יוצאת), **סטטוס** (נענתה / לא נענתה), **תאריכים** – או מחפשים מספר טלפון, שם לקוח או מילה מהסיכום. `רק עם סיכום` – רק שיחות שיש להן סיכום של Voicenter.",
          "לחיצה על שיחה פותחת את **הסיכום**. `כל פרטי השיחה ←` מראה גם את התמלול. לחיצה על שם הלקוח פותחת את **הכרטיס המלא** – ושם, בטבלת \"שיחת טלפון\", כל השיחות שלו.",
          "**שמיעת הקלטה:** בשיחה הפתוחה יש נגן ▶️ – הוא עובד כשמחוברים ל-Voicenter באותו דפדפן. אם הנגן לא מצליח, מופיע קישור לפתיחת ההקלטה אצלם. הקלטות לפני 01/2026 (המרכזיה הקודמת) כבר לא זמינות."],
   demo: "fbcalls",
   warn: "השיחות מתעדכנות מפיירברי כל שעה – שיחה מלפני כמה דקות עוד לא תופיע."},

  {id: "g8", kicker: "שלב 3 · כלי המשרד", title: "קבצים, פניות ומחשבונים",
   sub: "",
   body: ["**קבצים משותפים** – חיפוש בכל התיקיות, ו`👁 צפייה` פותחת כל קובץ בתוך האתר בלי להוריד (גם אקסל, וורד ו-TIFF). `⧉` מעתיק קישור ישיר.",
          "**⧉ העתקה בלחיצה** – ליד כל נתון בכרטיסים ובטבלאות (מספר סוכן, ת\"ז, טלפון, קוד וכו') – וגם בלשוניות תשואות, כשרות, איזון אקטוארי, מדדים, סמלי קופה, שיחות ומעסיקים – יש סמל `⧉` קטן (במחשבונים אין). לוחצים – והערך מועתק, ואפשר להדביק אותו בכל מקום.",
          "**✏️ פנייה / הערה** – בכל לשונית ובכל פריט. מדווחים על נתון שגוי בלי לצאת מהעמוד. אין לתקן נתונים לבד. בפינה השמאלית התחתונה יש גם עיגול קטן ✏️ – אותה פנייה מכל מקום בעמוד.",
          "**👔 מעסיקים** (בקובייה **פנסיה והשקעות**) – בכל כרטיס מעסיק יש **📧 מיילים**, **☎ טלפונים** (כמה שרוצים, שורה לכל אחד, עם `⧉` להעתקה) ו**הערות**. הכול מופיע בחיפוש.",
          "**📖 מאגר ידע – בעיות ופתרונות** (בקובייה **הדרכה וידע**) – **כל עובד** לוחץ `➕ בעיה ופתרון חדשים` ורושם מה קרה ואיך פתרו. השם שלך נשמר על הרשומה, ואפשר לערוך רק את מה שכתבת. הכול מופיע בחיפוש ובצ'אט.",
          "**ℹ️ הסבר על מסלול כשר** (לשונית **מסלולים כשרים**) – ליד כל מסלול לוחצים `ℹ️ הסבר`: במה מושקע, רמת סיכון, למי מתאים, תשואות ותעודת הכשרות. משם: `📄 PDF עם הלוגו` ללקוח, `⧉ העתקת הטקסט` להדבקה במייל, או `➕ לסמן` כמה מסלולים ל-PDF אחד משותף.",
          "**📜 פתיחת תעודת כשרות** (לשונית **תעודות כשרות ותוקף**) – `פתיחת התעודה ↗` פותח עותק נקי ששמור במשרד, בלי השיבוש של נטפרי. כל העותקים נמצאים גם בלשונית **קבצים**, בתיקייה **תעודות כשרות**. תעודה שלא הצלחנו לשמור נפתחת מהאתר של החברה.",
          "**📜 קובץ תעודה שהוחלף** (רק אצל ישעיה, בעמוד הבית) – פעם בשבוע האתר בודק אם חברה החליפה את קובץ תעודת הכשרות באתר שלה. אם כן – מופיעה התראה עם קישור לתעודה, כדי לפתוח ולבדוק את תאריך התוקף החדש.",
          "**🗂️ עדכונים לאתר** (בקובייה **ניהול**, רק במחשב של ישעיה) – מעלים תעודת כשרות חדשה: האתר קורא בה את החברה, הגוף, הנושא והתוקף, מציג לבדיקה, ואחרי `✓ אישור` הלשונית **תעודות כשרות ותוקף** מתעדכנת ו-`פתיחת התעודה` פותח את הקובץ שהועלה. קובץ אחר (דמי ניהול, מכתב על שינוי) נכנס לרשימת **ממתינים לעדכון** – ו-Claude מעדכן את האתר כשכותבים לו \"תעדכן מהקבצים\".",
          "**🎨 עיצוב רגוע ונקי** – מ-3.12.2026 זה העיצוב הקבוע: רקע בהיר, ירוק אחד ומעט צבעים. מי שרוצה עיצוב אחר לוחץ למעלה על `🎨 סגנון` ובוחר – הבחירה נשמרת רק במחשב שלו. מ-7.12.2026: אותיות גדולות וברורות יותר, כפתורים נוחים ללחיצה, מסגרת כחולה סביב המקום שבו נמצאים כשעובדים עם המקלדת (Tab), ובטלפון הקוביות מסודרות בשני טורים. בתפריט `🎨 סגנון` יש שלוש בחירות: רגוע ונקי, כהה, גדול וקריא.",
          "**עמוד הבית (מ-15.12.2026)** – בראשו **מה מחכה לי היום**: כמה מיילים שלי, תזכורות להיום, כמה ממתינים במשרד וכמה מחכים 3+ ימים, ומתחת – רשימת המיילים שמשויכים אליך. לחיצה על מספר פותחת את הרשימה. ומתחת **🗂 כל מה שיש באתר** (מ-22.12.2026): כל הלשוניות לפי נושאים, ולחיצה על שם פותחת אותה. הכניסה לשולחנות העבודה של החברות נמצאת בלשונית **🖥️ שולחן עבודה לסוכן**.",
          "**מסך פתיחה (מ-19.12.2026)** – כשפותחים את האתר מופיעים לשנייה אחת רק הרקע והלוגו, והאתר נפתח לבד. אין צורך ללחוץ על כלום.",
          "**עיצוב נקי (מ-15.12.2026)** – פס לבן אחד למעלה: הלוגו (לחיצה = עמוד הבית), החיפוש, הנורה של המיילים וכפתור **⚙**. בתוך ⚙ נמצאים גודל האותיות, הסגנון ומצב העריכה. הסינון לפי חברה מופיע רק בתוך לשוניות. מי שמעדיף את העיצוב הקודם: ⚙ ← `↩ לחזור לעיצוב הקודם` (ולחזרה – הכפתור `✨ עיצוב נקי` למעלה).",
          "**א- / א+** (בתוך ⚙) – מקטינים או מגדילים את כל האותיות באתר. הבחירה נשמרת רק במחשב שלך.",
          "**🕘 אחרונים** – בסרגל הקיצורים מופיעות אוטומטית 5 הלשוניות האחרונות שפתחת, בלי צורך להוסיף אותן. `→ חזרה` (מעל הסינון לפי חברה) מחזיר ללשונית הקודמת.",
          "**מחשבונים** – ממלאים ולוחצים לחשב. בכל הדפסה / PDF מופיעה בתחתית הסתייגות (לא ייעוץ השקעות, לפי תשואות העבר). ב**איזון אקטוארי** מסמנים כמה קרנות ומשווים ביניהן.",
          "**📞 רישום שיחה** – בקובייה **לקוחות, מיילים ושיחות**, בלשונית **שיחות טלפון** (כפתור ✍️ רישום שיחה חדשה). **📚 חוברת ללקוח** – בקובייה **הדרכה וידע**."],
   demo: "calc", warn: "תוצאות מחשבון הן אומדן להמחשה בלבד. אין להציג אותן ללקוח כהתחייבות."},

  {id: "g8h", kicker: "שלב 3 · כלי המשרד", title: "מחשבון ביטוח בריאות",
   sub: "מחיר חודשי לכל המשפחה, והשוואה בין החברות",
   body: ["לשונית נפרדת בקובייה **מחשבונים והשוואות** בתפריט: `🩺 מחשבון ביטוח בריאות` (מ-19/12/2026 – כבר לא בתוך עמוד הבריאות).",
          "ממלאים **בני משפחה**, מסמנים **כיסויים**, ובוחרים **חברות והנחות**: הנחה לבריאות והנחה נפרדת למחלות קשות.",
          "ליד כל הנחה יש שדה **הערה** חופשי (למשל \"בתוקף עד 30/11\"). ההערה מוצגת בכרטיס של החברה ובטבלת ההשוואה, ו`💾 שמירת ההנחות כברירת מחדל` שומר אותה לכל העובדים.",
          "**בסיס** הוא סימון אחד ומחיר אחד לשלושת הכיסויים: תרופות, השתלות וניתוחים בחו\"ל.",
          "**ניתוחים בישראל** – שלוש אפשרויות, בוחרים אחת: **מהשקל הראשון**, **משלים שב\"ן**, או **משלים שב\"ן בהשתתפות 5,000 ₪**.",
          "גם כתבי שירות ונספחים: **טכנולוגיות מתקדמות ואביזרים**, **נספח טיפולים**, **רפואת ספורט** ו**ניהול משברים (בר גפן)**.",
          "במחלות קשות ממלאים **סכום פיצוי** (ברירת מחדל 100,000 ₪), והמחיר מחושב לפיו – לפי גבר/אישה ומעשן/לא מעשן.",
          "המחירים ממולאים ידנית ב`📝 מילוי ועדכון מחירים`: בוחרים חברה, ולכל כיסוי ממלאים מחיר לפי **טווח גילאים** או `🔢 שורה לכל גיל`. מחלות קשות – לפי גיל, גבר ואישה. אפשר להדביק טבלה מאקסל ואז `💾 שמירת המחירים`.",
          "לכל כיסוי טווחי גילאים משלו (עד גיל 76). נוח יותר באקסל? `⬇️ הורדה לאקסל`, מתקנים, ו`⬆️ העלאה מאקסל` – המחירים של החברה מוחלפים במה שבקובץ.",
          "מקבלים מחיר לכל חברה לפני ואחרי הנחה, וטבלת השוואה. ללקוח: `📋 העתקת סיכום` או `🖨️ הדפסה`.",
          "החברות בטבלה: **איילון, כלל, מגדל, הראל, הפניקס ומנורה**. כל המחירים אומתו מול **סופריסק** (24/11/2026, ללא הנחה), וכלל, מגדל ואיילון עודכנו לפיו. בהפניקס הניתוחים שונים לגבר ולאישה, ומחירי ילדים שם הם הערכה. גם מחלות קשות (כלל, מגדל, איילון) תואמות לסופריסק. **מנורה** מוצגת לפי בקשת ישעיה, אבל עוד אין לה מחירים במחשבון – עד שיוזנו היא תופיע עם \"חסר מחיר\"."],
   demo: "hcalc",
   warn: "המחירים משוערים. כשחסר מחיר לכיסוי, החברה מקבלת מחיר **\"לפחות\"** על מה שידוע, עם פירוט מה חסר. את \"הזול\" קובעים לפי **השוואה על הכיסויים המשותפים** (רק מה שיש לו מחיר בכל החברות). חברה בלי מחירים מופיעה בסוף עם \"—\". על מחיר חסר מעדכנים את ישעיה, לא מנחשים.",
   tip: "רק ישעיה מעדכן מחירים, וכל עדכון מגיע לכל העובדים."},

  {id: "g8r", kicker: "שלב 3 · כלי המשרד", title: "מחשבון ביטוח חיים – ריסק",
   sub: "השוואה בין כל החברות ל-8 שנים",
   body: ["נמצא בקובייה **מחשבונים והשוואות** – הלשונית `מחשבון ביטוח חיים – ריסק`.",
          "ממלאים **גיל, סכום ביטוח, גבר/אישה ומעשן/ת**. אפשר `+ הוספת בן/בת זוג`.",
          "**חברות להשוואה** – הפניקס, מנורה, מגדל, הראל וכלל; מסמנים אילו להציג. ⚠️ ליד שם חברה = עדיין אין לה תעריף במחשבון.",
          "כל התעריפים אומתו מול **סופריסק** (24/11/2026, ללא הנחה). בהראל אין הצטרפות לפני גיל 21; להראל ולכלל עדיין אין מסלולי הנחה – אפשר לבחור **מתווה ידני**.",
          "בטבלה, לכל חברה: **מסלול הנחה** (★ = ברירת המחדל), מחיר חודשי בשנה 1 לפני ואחרי הנחה, **סה\"כ ל-8 שנים** וממוצע חודשי.",
          "עמודת **מעשן / לא מעשן** מראה בכמה המחיר עולה למעשן.",
          "**מתווה ידני** – בוחרים אותו במסלול של החברה וממלאים % הנחה לכל שנה. `פירוט לשנים` מציג את החישוב שנה אחרי שנה.",
          "החברה הזולה ל-8 שנים מסומנת ב-★. ללקוח: `📋 העתקת סיכום ללקוח`.",
          "ישעיה מוסיף מסלולי הנחה וקובע **ברירת מחדל** לכל חברה, תחת `מסלולי ההנחה וברירות המחדל`."],
   demo: "calc",
   warn: "\"חסר תעריף\" = אין עדיין מחירים לחברה – מעדכנים את ישעיה, לא מנחשים. החישוב הוא הערכה; המחיר הסופי לפי הצעת החברה.",
   tip: "בהפניקס ההנחה רק לגילאי 30–55 ובפרמיה מעל 200 ₪ – אחרת מופיעה אזהרה שנדרש אישור חריג."},

  {id: "g9", kicker: "כללי עבודה", title: "שלושה כללים שאין עליהם ויכוח",
   sub: "",
   body: ["**לא מוחקים ולא משנים סדר.** לא מזיזים לשוניות בין קטגוריות ולא משנים שמות של עמודים – שינוי כזה משפיע מיידית על כל העובדים.",
          "**סיסמה אישית** – לא מעבירים, גם לא לעמית, ולא כותבים בקובץ במחשב.",
          "**פרטיות לקוח** – נתונים נשארים בתוך המערכת בלבד."],
   demo: "rules", warn: "צריך שינוי בסדר או בשם של לשונית? פונים לישעיה. הוא עושה זאת במצב עריכה, עם אפשרות ביטול."},

  {id: "g10", kicker: "סיום", title: "כשמשהו לא עובד",
   sub: "",
   body: ["**העמוד לא מגיב** – `Ctrl+F5`. אם זה חוזר, מדווחים עם צילום מסך.",
          "**תפריט הצד נעלם** – לוחצים על `☰ תפריט הצד` בצד ימין, או מרעננים. (עדכוני גרסה מגיעים לבד, תוך פחות מדקה.)",
          "**לשונית אחת מציגה שגיאה** – שאר האתר ממשיך לעבוד. מרעננים; אם נשאר – מעבירים את ההודעה לישעיה.",
          "**המיילים לא מתעדכנים** – לוחצים על `🔄 רענון`. המיילים נבדקים מעצמם כל עשר דקות.",
          "**שכחתי סיסמה** – פונים לישעיה. אין לאפס לבד."],
   demo: "trouble", tip: "המדריך המלא נמצא גם כקובץ PDF. ואם יש הצעה לשיפור – כפתור הפנייה הוא בדיוק בשביל זה."},
];

/* ---------- מצב המצגת (נשמר בזיכרון המקומי של הדפדפן) ---------- */
const GD = window.GD = Object.assign({idx: 0, full: false}, window.GD || {});

function gdSlides(){
  return (window.GUIDE_SLIDES || []).filter(s => s && !s._deleted);
}

function renderGuide(q){
  const all = gdSlides();
  if (!all.length) return {html: `<p class="empty">עדיין אין שקופיות במצגת.</p>`, hits: 0};
  if (q){ /* בחיפוש: מציינים שיש התאמה, ולא פותחים את המצגת */
    const t = q.toLowerCase();
    const hit = all.some(s => (s.title + " " + s.sub + " " + (s.body || []).join(" ")).toLowerCase().includes(t));
    return {html: hit ? `<p class="muted">יש התאמה במדריך לעובדים – נקו את החיפוש כדי לפתוח את המצגת.</p>` : "", hits: hit ? 1 : 0};
  }
  if (GD.idx >= all.length) GD.idx = 0;
  GD.done = GD.done || {};
  const s = all[GD.idx];
  const demo = (GDEMO[s.demo] || (() => ""))();
  const dots = all.map((x, i) => `<button type="button" class="gdot${i === GD.idx ? " on" : ""}${GD.done[x.id] ? " seen" : ""}" data-gslide="${i}" title="${esc(x.title)}" aria-label="שקופית ${i + 1}">${i + 1}</button>`).join("");
  const items = (s.body || []).map((b, i) => b ? `<li${edAttrG(i)}>${gRich(b)}</li>` : "").join("");
  const edNew = (typeof EDIT !== "undefined" && EDIT) ? `<button type="button" class="gbtn" data-gnew="1">➕ שקופית</button>` : "";
  /* הורדה: כל השקופיות נכתבות לקובץ PDF בדפדפן (חלון הדפסה → "שמירה כ-PDF") */
  const SHARED = "files/" + encodeURIComponent("מדריכים לעובדים") + "/";
  const dl = `<a class="gbtn go2" href="${SHARED}${encodeURIComponent("מצגת-מדריך-לעובדים.pdf")}?dl=1" download title="קובץ PDF צבעוני – שקופית בכל עמוד">⬇ המצגת (PDF)</a>`
    + `<a class="gbtn" href="${SHARED}${encodeURIComponent("מדריך-העבודה-עם-האתר.pdf")}?dl=1" download title="המדריך המלא לעובדים – קובץ PDF">📘 המדריך המלא (PDF)</a>`
    + `<button type="button" class="gbtn" data-gdl="1" title="הדפסה או שמירה כ-PDF של הגרסה הנוכחית, כולל שינויים שנעשו במצב עריכה">🖨 הדפסה</button>`;
  const navBtns = `<div class="gnav">
      <button type="button" class="gbtn" data-gprev="1"${GD.idx === 0 ? " disabled" : ""}>→ הקודם</button>
      <span class="gcount">${GD.idx + 1} / ${all.length}</span>
      <button type="button" class="gbtn go" data-gnext="1"${GD.idx === all.length - 1 ? " disabled" : ""}>הבא ←</button>
      <span class="gsp"></span>${dl}${edNew}
      <button type="button" class="gbtn" data-gfull="1" title="מסך מלא (Esc ליציאה)">⛶ מסך מלא</button>
      <button type="button" class="gbtn" data-glist="1">☰ רשימת השקופיות</button>
      <span class="gkeys">מעבר בין שקופיות: חיצי המקלדת ← → · בטלפון: החלקה ימינה/שמאלה</span></div>`;
  const progress = `<div class="gprog"><span style="width:${((GD.idx + 1) / all.length) * 100}%"></span></div>`;
  return {hits: 0, html: `${progress}
    <div class="gp${GD.full ? " full" : ""}" id="guideStage" tabindex="0">
      <div class="gp-head"><span class="gp-kicker">${esc(s.kicker || "")}</span><span class="gp-num">שקופית ${GD.idx + 1} מתוך ${all.length}</span>${dots}</div>
      <h2 class="gp-title">${esc(s.title)}</h2>
      ${s.sub ? `<p class="gp-sub">${esc(s.sub)}</p>` : ""}
      <div class="gp-body${demo ? " two" : ""}">
        <div class="gp-text"><ul class="gp-list">${items}</ul></div>
        ${demo ? `<div class="gp-demo">${demo}</div>` : ""}
      </div>
      ${s.tip ? `<div class="gp-box tip">${gRich(s.tip)}</div>` : ""}
      ${s.warn ? `<div class="gp-box warn">${gRich(s.warn)}</div>` : ""}
      ${navBtns}
    </div>
    ${GD.listOpen ? gdListPanel(all) : ""}`};
}

/* טקסט עם **הדגשה** ו-`קוד` */
function gRich(t){
  return esc(t || "")
    .replace(/\*\*(.+?)\*\*/g, '<b class="gr-b">$1</b>')
    .replace(/`(.+?)`/g, '<code class="gr-c">$1</code>')
    .replace(/\n/g, "<br>");
}
/* עריכה: רק להצגת סימני עריכה על הפריט (העריכה עצמה דרך חלון העריכה של האתר) */
function edAttrG(i){
  if (typeof EDIT === "undefined" || !EDIT) return "";
  return ` data-gedit="${i}" title="לחיצה לעריכת השורה" class="ged"`;
}

function gdListPanel(all){
  return `<div class="gpanel" id="gListPanel">
    <div class="gpanel-h"><b>☰ רשימת השקופיות</b><button type="button" class="gbtn" data-glist="1">✕ סגירה</button></div>
    <div class="gpanel-body">${all.map((s, i) => `<button type="button" class="gitem${i === GD.idx ? " on" : ""}" data-gslide="${i}">
      <b>${i + 1}. ${esc(s.title)}</b><small>${esc(s.kicker || "")}</small></button>`).join("")}</div>
    ${(typeof EDIT !== "undefined" && EDIT) ? `<div class="gpanel-f"><button type="button" class="gbtn go" data-gnew="1">➕ שקופית חדשה</button>
      <span class="muted">⬆⬇ לשינוי סדר · 🗑 להשבתה</span></div>` : ""}</div>`;
}

/* ---------- ניווט ---------- */
function gdGo(i){
  const n = gdSlides().length; if (!n) return;
  GD.idx = Math.max(0, Math.min(n - 1, i));
  const all = gdSlides(); if (all[GD.idx]) GD.done[all[GD.idx].id] = true;
  try { localStorage.setItem("guideIdx", String(GD.idx)); } catch (e) {}
  if (typeof renderSections === "function") renderSections();
  const st = document.getElementById("guideStage");
  if (st) st.focus({preventScroll: true});
}
try { const gi = +localStorage.getItem("guideIdx"); if (gi > 0) GD.idx = gi; } catch (e) {}

document.addEventListener("click", e => {
  const t = e.target; if (!t || !t.closest) return;
  /* 0 – כלל האתר הראשונים ראויים; כאן מטפלים רק בלחיצות בתוך אזור המצגת */
  if (!t.closest("#guideStage, #gListPanel")) return;
  if (t.closest("[data-gprev]")){ gdGo(GD.idx - 1); return; }
  if (t.closest("[data-gnext]")){ gdGo(GD.idx + 1); return; }
  const sl = t.closest("[data-gslide]");
  if (sl){ GD.listOpen = false; gdGo(+sl.dataset.gslide); return; }
  if (t.closest("[data-glist]")){ GD.listOpen = !GD.listOpen; renderSections(); return; }
  if (t.closest("[data-gdl]")){ gdPrint(); return; }
  if (t.closest("[data-gfull]")){
    const st = document.getElementById("guideStage"); if (!st) return;
    GD.full = !GD.full; st.classList.toggle("full", GD.full);
    if (GD.full){ try { st.requestFullscreen && st.requestFullscreen(); } catch (e) {} } else { try { document.fullscreenElement && document.exitFullscreen(); } catch (e) {} }
    return;
  }
  if (t.closest("[data-gnew]") && typeof EDIT !== "undefined" && EDIT){
    const title = prompt("שם השקופית החדשה:"); if (!title || !title.trim()) return;
    if (typeof addEdit === "function") addEdit({op: "gnew", id: "g-" + Math.random().toString(36).slice(2, 8), title: title.trim(), desc: `מדריך לעובדים › נוספה שקופית "${title.trim()}"`});
    return;
  }
  const ed = t.closest("[data-gedit]");
  if (ed && typeof EDIT !== "undefined" && EDIT && typeof openModal === "function"){
    const i = +ed.dataset.gedit, s = gdSlides()[GD.idx]; if (!s) return;
    const cur = (s.body || [])[i] || "";
    const ctx = {id: s.id, idx: i, from: cur, desc: `מדריך לעובדים › ${s.title} › שורה ${i + 1}`};
    openModal("✏️ עריכת שורה בשקופית", ctx.desc,
      `<label>שורה ${i + 1}<textarea name="v" rows="3">${esc(cur)}</textarea></label>
       <p class="muted">אפשר **הדגשה** ו-\`קוד\`.</p>
       <label><input type="checkbox" name="del" value="1"> 🗑 הסרת השורה הזאת מהשקופית</label>`,
      async v => {
        if (v.del === "on"){
          if (!confirm("להסיר את השורה מהשקופית? אפשר לשחזר דרך ביטול השינויים.")) return;
          await addEdit({...ctx, op: "gdel", to: ""});
        } else if (v.v !== cur) {
          await addEdit({...ctx, op: "gline", to: v.v});
        }
      });
    return;
  }
});

/* ---------- הורדת כל המצגת כ-PDF: מדפיסים את כל השקופיות (שקופית לעמוד) ----------
   לא מורידים קובץ מהשרת: נבנה חלון הדפסה עם כל השקופיות, והמשתמש בוחר
   "שמירה כ-PDF" ביעד ההדפסה. כך אין תלות בדפדפן מסוים ואין שרת ביניים. */
/* מסמך ההדפסה של המצגת – עצמאי: צבעים בהירים קבועים, A4 לרוחב, שקופית בכל עמוד.
   siteCss = תוכן ה-<style> של האתר (בשביל עיצוב ההדמיות .gd). autoPrint = לפתוח חלון הדפסה.
   משמש גם את כפתור ההורדה באתר וגם את סקריפט בניית קובץ ה-PDF (build_deck_pdf.js). */
function gdDeckDoc(siteCss, autoPrint){
  const all = gdSlides();
  const total = all.length;
  const cover = `<section class="gpage cover">
      <div class="cv-stripe"></div>
      <div class="cv-in">
        <span class="cv-kick">מסמך פנימי · לעובדי המשרד</span>
        <h1>מדריך עבודה לעובדים</h1>
        <p class="cv-sub">איך עובדים עם אתר המשרד – צעד אחר צעד</p>
        <div class="cv-line"></div>
        <ul class="cv-list">
          <li><b>🧭</b>קוביות הניווט והכרטיסים שבתוכן</li>
          <li><b>✉</b>מיילים לטיפול – סינון, טיפול וסימון</li>
          <li><b>🔎</b>כלי המשרד: חיפוש לקוח, קבצים, מחשבונים</li>
          <li><b>🛡</b>כללי זהירות ומה עושים בתקלה</li>
        </ul>
        <div class="cv-foot"><span>${total} שקופיות · 5 דקות קריאה</span><span>ישעיה גליק · נתי קלמן סוכנות לביטוח בע״מ</span></div>
      </div>
      <div class="cv-demo">${GDEMO.home()}</div>
    </section>`;
  const pages = all.map((s, i) => {
    const demo = (GDEMO[s.demo] || (() => ""))();
    const body = (s.body || []).filter(Boolean);
    return `<section class="gpage">
      <div class="pg-stripe"></div>
      <div class="pg-head">
        <span class="gp-kicker">${esc(s.kicker || "")}</span>
        <span class="pg-num">${i + 1} / ${total}</span>
      </div>
      <h1 class="pg-title">${esc(s.title)}</h1>
      ${s.sub ? `<p class="pg-sub">${esc(s.sub)}</p>` : ""}
      <div class="pg-body${demo ? " two" : ""}">
        <div class="pg-text">
          <ol class="pg-list">${body.map(b => `<li>${gRich(b)}</li>`).join("")}</ol>
          ${s.tip ? `<div class="pg-box pg-tip"><b class="bx-ic">💡</b><div>${gRich(s.tip)}</div></div>` : ""}
          ${s.warn ? `<div class="pg-box pg-warn"><b class="bx-ic">⚠️</b><div>${gRich(s.warn)}</div></div>` : ""}
        </div>
        ${demo ? `<div class="pg-demo"><div class="pg-demo-cap">כך זה נראה באתר</div>${demo}</div>` : ""}
      </div>
      <div class="pg-foot"><div class="pg-bar"><span style="width:${((i + 1) / total) * 100}%"></span></div><span>מדריך עבודה – אתר המשרד</span></div>
    </section>`;
  }).join("");
  return `<!doctype html><html lang="he" dir="rtl" data-theme="light"><head><meta charset="utf-8">
<title>מדריך לעובדים – מצגת</title>
<style>${siteCss || ""}</style>
<style>
  :root,:root[data-theme]{--brand:#2e4744;--brand-ink:#fff;--orange:#d9844b;--orange-ink:#a85a26;--bg:#fff;--surface:#fff;--surface-2:#e8eeec;
    --text:#1f2d2b;--muted:#5a6b68;--border:#d6dfdc;--accent:#2e4744;--accent-soft:#e3ebe9;--pos:#1a7f45;--pos-soft:#e4f5ea;
    --neg:#b42318;--neg-soft:#fdeceb;--warn:#a85a26;--warn-soft:#fbefe6}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;box-sizing:border-box}
  @page{size:297mm 210mm;margin:0}
  html,body{margin:0;padding:0;background:#fff!important;color:var(--text)}
  body{font-family:"Heebo","Segoe UI",Arial,sans-serif}
  .gpage{width:297mm;height:210mm;position:relative;overflow:hidden;padding:13mm 20mm 11mm 15mm;display:flex;flex-direction:column;
    page-break-after:always;break-after:page;background:linear-gradient(160deg,#ffffff 0%,#ffffff 62%,#f4f1ec 100%)}
  .gpage:last-child{page-break-after:auto;break-after:auto}
  .pg-stripe{position:absolute;top:0;bottom:0;right:0;width:7mm;background:linear-gradient(180deg,var(--brand),#46655f)}
  .pg-stripe::after{content:"";position:absolute;top:22mm;right:0;width:7mm;height:26mm;background:var(--orange)}
  .pg-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:3mm}
  .gp-kicker{font-size:10.5pt;font-weight:800;color:#fff;background:var(--orange);border-radius:99px;padding:1.2mm 4.5mm}
  .pg-num{font-size:10pt;font-weight:800;color:var(--muted);background:var(--surface-2);border-radius:99px;padding:1mm 4mm}
  .pg-title{font-family:"Frank Ruhl Libre","Heebo",serif;font-size:27pt;line-height:1.15;margin:1mm 0 1.5mm;color:var(--brand)}
  .pg-sub{margin:0 0 3mm;font-size:12.5pt;color:var(--muted)}
  .pg-body{flex:1;display:grid;grid-template-columns:1fr;gap:9mm;min-height:0;align-items:start;margin-top:2mm}
  .pg-body.two{grid-template-columns:minmax(0,1fr) minmax(0,1.08fr)}
  .pg-list{margin:0;padding:0;list-style:none;counter-reset:n;display:flex;flex-direction:column;gap:3mm}
  .pg-list li{counter-increment:n;position:relative;padding:2.6mm 11mm 2.6mm 3mm;background:#fff;border:1px solid var(--border);
    border-radius:3mm;font-size:13pt;line-height:1.5;box-shadow:0 .6mm 1.6mm rgba(20,40,36,.07)}
  .pg-list li::before{content:counter(n);position:absolute;right:2.6mm;top:2.5mm;width:6mm;height:6mm;border-radius:99px;
    background:var(--brand);color:#fff;font-size:9.5pt;font-weight:800;display:grid;place-items:center}
  .pg-list .gr-b{color:var(--orange-ink)}
  .gr-c{font-family:Consolas,monospace;font-size:.88em;background:var(--accent-soft);border:1px solid var(--border);border-radius:1.2mm;padding:0 1.3mm;white-space:nowrap}
  .pg-box{display:flex;gap:3mm;align-items:flex-start;margin-top:3.5mm;border-radius:3mm;padding:3mm 4mm;font-size:11.5pt;line-height:1.5}
  .pg-box .bx-ic{font-size:13pt;line-height:1.2}
  .pg-box.pg-tip{background:var(--pos-soft);border-right:2mm solid var(--pos)}
  .pg-box.pg-warn{background:var(--warn-soft);border-right:2mm solid var(--orange);color:#6d3a17}
  .pg-box .gr-b{color:inherit}
  .pg-demo{background:linear-gradient(160deg,#eef3f1,#e1e9e6);border-radius:4mm;padding:4mm;border:1px solid var(--border)}
  .pg-demo-cap{font-size:9pt;font-weight:800;color:var(--brand);margin-bottom:2.5mm;letter-spacing:.2px}
  .pg-demo-cap::before{content:"🖥  "}
  .pg-demo .gd{font-size:10.4pt;box-shadow:0 2mm 5mm rgba(20,40,36,.14);background:#fff}
  .pg-foot{display:flex;align-items:center;gap:5mm;margin-top:4mm;font-size:8.5pt;color:var(--muted)}
  .pg-bar{flex:1;height:1.6mm;background:var(--surface-2);border-radius:99px;overflow:hidden}
  .pg-bar span{display:block;height:100%;background:linear-gradient(90deg,var(--orange),var(--brand));border-radius:99px}
  /* שער */
  .gpage.cover{background:linear-gradient(135deg,#243b38 0%,#2e4744 55%,#3d5c57 100%);color:#fff;display:grid;grid-template-columns:1.05fr .95fr;gap:10mm;align-items:center;padding:18mm 22mm 16mm 18mm}
  .cv-stripe{position:absolute;top:0;bottom:0;right:0;width:7mm;background:var(--orange)}
  .cv-kick{display:inline-block;font-size:10.5pt;font-weight:800;background:rgba(255,255,255,.14);border-radius:99px;padding:1.2mm 5mm}
  .cover h1{font-family:"Frank Ruhl Libre","Heebo",serif;font-size:40pt;line-height:1.1;margin:6mm 0 2mm}
  .cv-sub{font-size:15pt;margin:0;color:#f3e6d6}
  .cv-line{width:28mm;height:1.6mm;background:var(--orange);border-radius:99px;margin:7mm 0}
  .cv-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3mm;font-size:12.5pt}
  .cv-list li{display:flex;align-items:center;gap:3mm;background:rgba(255,255,255,.08);border-radius:2.5mm;padding:2.2mm 3mm}
  .cv-list b{width:8mm;height:8mm;border-radius:2mm;background:var(--orange);display:grid;place-items:center;font-size:11pt;flex:none}
  .cv-foot{display:flex;flex-direction:column;gap:1mm;margin-top:8mm;font-size:10.5pt;color:#cfdad7}
  .cv-foot span:first-child{color:var(--orange);font-weight:800;font-size:12pt}
  .cv-demo .gd{transform:rotate(-2deg);box-shadow:0 5mm 12mm rgba(0,0,0,.35);background:#fff;color:var(--text);font-size:10pt}
  .cv-demo .gd-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  /* ההדמיות: בלי אנימציות בהדפסה */
  .gd,.gd *{animation:none!important}
  .gd{break-inside:avoid;page-break-inside:avoid}
  /* כותרות: לבטל עיצוב כללי של h1 באתר (צבע/רקע) */
  .pg-title,.cover h1{background:none!important;-webkit-text-fill-color:currentColor!important;text-shadow:none}
  .cover h1{color:#fff!important}
  .pg-title{color:var(--brand)!important}
</style></head><body>${cover}${pages}
${autoPrint ? `<script>window.addEventListener("load",()=>{setTimeout(()=>window.print(),500)});<\/script>` : ""}
</body></html>`;
}

function gdPrint(){
  if (!gdSlides().length) return;
  /* העיצוב של ההדמיות נלקח מהאתר עצמו, כדי שהקובץ ייראה בדיוק כמו המסך */
  const siteCss = [...document.querySelectorAll("style")].map(n => n.textContent).join("\n");
  const win = window.open("", "_blank");
  if (!win){ alert("הדפדפן חסם חלון חדש. צריך לאפשר חלונות קופצים לאתר הזה ולנסות שוב."); return; }
  win.document.open(); win.document.write(gdDeckDoc(siteCss, true)); win.document.close();
}
window.gdDeckDoc = gdDeckDoc;

/* החלקה בטלפון: שמאלה = הבא, ימינה = הקודם (כמו החיצים) */
let gdTouch = null;
document.addEventListener("touchstart", e => {
  const st = e.target && e.target.closest && e.target.closest("#guideStage");
  gdTouch = st && e.touches.length === 1 ? {x: e.touches[0].clientX, y: e.touches[0].clientY} : null;
}, {passive: true});
document.addEventListener("touchend", e => {
  if (!gdTouch || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - gdTouch.x, dy = e.changedTouches[0].clientY - gdTouch.y;
  gdTouch = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) gdGo(GD.idx + (dx < 0 ? 1 : -1));
}, {passive: true});

/* מקלדת: רק כשהמצגת על המסך ואין שדה קלט בפוקוס */
document.addEventListener("keydown", e => {
  const st = document.getElementById("guideStage"); if (!st || !document.body.contains(st)) return;
  const tag = (document.activeElement || {}).tagName || "";
  if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
  if (e.key === "ArrowLeft" || e.key === "PageDown" || e.key === " "){ e.preventDefault(); gdGo(GD.idx + 1); }
  else if (e.key === "ArrowRight" || e.key === "PageUp"){ e.preventDefault(); gdGo(GD.idx - 1); }
  else if (e.key === "Home"){ e.preventDefault(); gdGo(0); }
  else if (e.key === "End"){ e.preventDefault(); gdGo(gdSlides().length - 1); }
  else if (e.key === "Escape" && GD.full){ GD.full = false; st.classList.remove("full"); try { document.fullscreenElement && document.exitFullscreen(); } catch (er) {} }
});

/* חיבור למורכב העריכה של האתר: פעולות המצגת מוחלות על GUIDE_SLIDES.
   שתי משפחות: g<...> (שורה/שקופית) ו-gg<...> (גוף השקופית: טקסט, הדגשה, כותרת משנה).
   קידומת gg נבחרה כדי שלא להתנגש ב-"gline" וכו'. */
function guideApplyEdits(ops){
  const base = JSON.parse(JSON.stringify(window.GUIDE_SLIDES || []));
  if (!Array.isArray(base) || !base.length) return;
  window.GUIDE_SLIDES = base;
  (ops || []).forEach(op => {
    const s = base.find(x => x.id === op.id);
    if (op.op === "gnew"){ base.push({id: op.id, kicker: "שקופית חדשה", title: op.title, sub: "", body: [], demo: null}); return; }
    if (!s){ op._bad = true; return; }
    if (op.op === "gren"){ if (s.title !== op.from) { op._bad = true; return; } s.title = op.to; return; }
    if (op.op === "gline"){
      s.body = s.body || [];
      if (String(s.body[op.idx] ?? "") !== String(op.from ?? "")){ op._bad = true; return; }
      s.body[op.idx] = op.to; return;
    }
    if (op.op === "gdel"){
      s.body = s.body || [];
      if (String(s.body[op.idx] ?? "") !== String(op.from ?? "")){ op._bad = true; return; }
      s.body[op.idx] = ""; return;   /* השורה נשארת במקומה – ביטול השינויים מחזיר אותה */
    }
    if (op.op === "gadd"){ (s.body = s.body || []).push(op.to); return; }
    if (op.op === "ggren"){ if (s.title !== op.from) { op._bad = true; return; } s.title = op.to; return; }
    if (op.op === "ggsub"){ if ((s.sub || "") !== (op.from || "")) { op._bad = true; return; } s.sub = op.to; return; }
    if (op.op === "ggkick"){ if ((s.kicker || "") !== (op.from || "")) { op._bad = true; return; } s.kicker = op.to; return; }
    if (op.op === "ggtip"){ if ((s.tip || "") !== (op.from || "")) { op._bad = true; return; } s.tip = op.to; return; }
    if (op.op === "ggwarn"){ if ((s.warn || "") !== (op.from || "")) { op._bad = true; return; } s.warn = op.to; return; }
    if (op.op === "ggadd"){ (s.body = s.body || []).push(op.to); return; }
  });
}
window.guideApplyEdits = guideApplyEdits;
window.renderGuide = renderGuide;
