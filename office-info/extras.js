/* ===== תוספות לאתר (19/11/2026) =====
   כל התוספות נמצאות בקובץ הזה בלבד, ולכל אחת יש מתג הפעלה/כיבוי בחלון "⚙️ תוספות" (נשמר בכל מחשב בנפרד).
   ביטול מלא של כל השיפורים: "ביטול כל השיפורים - חזרה למצב הקודם.bat" בתיקיית האתר.
   הקובץ לא משנה שום נתון קיים – הוא רק מוסיף כפתורים ותצוגה מעל האתר. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const E = s => (typeof esc === "function" ? esc(s) : String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c])));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const isAdmin = () => typeof ME !== "undefined" && !!ME.admin;
  const curSect = () => (typeof activeSect !== "undefined" ? activeSect : "");
  const sectTitle = id => {
    if (id === "home") return "עמוד הבית";
    if (id === "health") return "השוואת ביטוחי בריאות";
    const grp = ((typeof NAV_CUBES !== "undefined" ? NAV_CUBES : []).find(c => c.sect === id) || {}).title;
    if (grp) return grp;
    const s = (typeof OFFICE !== "undefined" ? OFFICE : []).find(x => x.id === id);
    return s ? s.title : id;
  };
  const onServer = /^https?:$/.test(location.protocol);

  /* ---------- המתגים ---------- */
  /* הוסרו מהאתר לבקשת ישעיה (20/11/2026) – עומס. כבויות אצל כולם ולא מופיעות ברשימת התוספות.
     הקוד נשאר; להחזרה מוחקים את השם מהרשימה. */
  const FEATS_GONE = ["toTop", "wide", "notes", "offline", "mailKeys", "templates", "snooze",
                      /* 14/12/2026: "clientCard" הוחזר לבקשת ישעיה – רק בתוך הלשונית "לקוח" (הכפתור בכותרת נשאר מוסתר) */
                      "compare", "quickReply", "views", "bulk", "undoDone", "shortcuts",
                      /* 20/11 – הכפתורים "📋 שלי" ו"🧰 כלים ▾" הוסרו. מה שהיה בתוך "כלים" (📞 שיחה, 📚 חוברת, ⚙️ תוספות) חוזר לשורת הכותרת */
                      "myTasks", "compactHeader"];
  const FEATS = [
    ["crumbs", "🧭 סרגל מסלול + חזרה", "סרגל למעלה שמראה מאיפה הגעת ולאן עברת. חץ חזרה לשלב הקודם (גם כפתור \"חזרה\" של הדפדפן והעכבר עובדים), ולחיצה על כל שלב חוזרת אליו – כולל המייל שהיה פתוח והמקום בעמוד"],
    ["toTop", "⬆️ חזרה למעלה + כותרות טבלה קבועות", "כפתור לחזרה לראש העמוד, וכותרות הטבלאות נשארות בזמן גלילה"],
    ["highlight", "🖍️ הדגשת מילת החיפוש", "המילה שחיפשת מודגשת בצהוב בתוצאות"],
    ["wide", "↔️ רוחב מלא", "כפתור שמקפל את תפריט הצד, לעבודה על טבלאות רחבות (חוזר מעצמו ברענון, או בכפתור \"☰ תפריט הצד\")"],
    ["coColors", "🎨 צבע קבוע לכל חברה", "כל חברת ביטוח מקבלת צבע משלה בכפתורי הסינון ובסמלים"],
    ["offline", "📡 הודעה כשהשרת כבוי", "פס אדום ברור כשאין חיבור לשרת האתר"],
    ["banner", "📢 הודעה לכל העובדים", "פס הודעה בראש האתר שישעיה כותב, ומופיע אצל כולם"],
    ["notes", "📝 פתק אישי לכל עמוד", "פתק שרק אתה רואה, נשמר במחשב הזה"],
    ["mailHealth", "🟢 נורית מצב תיבות המייל", "נקודה צבעונית בכותרת שמראה אם כל התיבות מסתנכרנות (במחשב של ישעיה)"],
    ["mailKeys", "⌨️ קיצורי מקלדת במיילים", "כשמייל פתוח: ↓ / ↑ למייל הבא / הקודם, E – בוצע, Esc – סגירה"],
    ["templates", "💬 תשובות מוכנות", "בעמוד המיילים: ספריית נוסחים קבועים להעתקה בלחיצה, משותפת לכל המשרד"],
    ["printName", "🧾 שם הלקוח בהדפסה", "לפני הדפסה / PDF – שואל עבור מי, ומוסיף את השם לכותרת ולשם הקובץ"],
    ["xls", "📊 ייצוא טבלה לאקסל", "כפתור קטן ליד כל טבלה, שמוריד אותה כקובץ שנפתח באקסל"],
    /* שלב 2 */
    ["snooze", "⏰ להזכיר לחזור ללקוח", "במיילים: כפתור \"להזכיר\" – בוחרים מתי, והמייל מופיע בתזכורות בכותרת כשמגיע הזמן (משותף לכל המשרד)"],
    ["dupes", "📬 \"הגיע גם ל...\"", "במיילים: מייל זהה שהגיע לכמה תיבות מוצג פעם אחת (בשרת) – והסימון מראה לאילו תיבות עוד הגיע"],
    ["weekly", "📈 דוח שבועי במיילים", "כפתור בעמוד המיילים: כמה הגיעו, כמה טופלו, כמה פתוחים וזמן המתנה ממוצע – לפי נציג"],
    ["clientCard", "👤 כרטיס לקוח", "כפתור בכותרת: מקלידים ת\"ז / פוליסה / שם – ורואים את פרטי הלקוח ואת כל המיילים שמזכירים אותו"],
    ["compare", "⚖️ השוואה בין חברות", "ליד סינון החברות: בוחרים 2–3 חברות ורואים רק אותן בטבלאות, זו ליד זו"],
    ["booklet", "📚 חוברת ללקוח", "כפתור בכותרת: בוחרים כמה עמודים (מחשבונים, השוואות) ומדפיסים הכול כקובץ PDF אחד"],
    ["scenarios", "🔀 שני תרחישים במחשבון", "במחשבונים: שומרים תוצאה כ\"תרחיש א'\", משנים נתונים, ורואים את שני התרחישים זה ליד זה"],
    /* שלב 3 */
    ["myTasks", "📋 המשימות שלי", "כפתור בכותרת: כל המיילים והשיחות שמשויכים אליך ועוד פתוחים, והתזכורות שקבעת"],
    ["morning", "☀️ מה מחכה לי היום", "בעמוד הבית: כמה שלי, תזכורות להיום, כמה ממתינים במשרד וכמה מחכים 3+ ימים, ורשימת המיילים שמשויכים אליי"],
    ["quickReply", "↩️ תשובה מהירה", "במייל פתוח: בוחרים נוסח מוכן – הוא מועתק, ה-Gmail נפתח על המייל, ולוחצים \"השב\" ומדביקים"],
    ["views", "⭐ תצוגות שמורות במיילים", "שומרים שילוב סינונים (למשל: ללא מטפל + עם קבצים) ופותחים אותו בלחיצה"],
    ["notify", "🔔 התראות", "הודעה קופצת כשמייל חדש משויך אליך או כשמגיע זמן של תזכורת שקבעת"],
    ["chart", "📊 גרף פעילות", "בדוח השבועי: כמה מיילים נכנסו וכמה סומנו בוצע בכל יום, בחודש האחרון"],
    ["calls", "📞 רישום שיחת טלפון", "כפתור בכותרת: טופס קצר לשיחה שהתקבלה – נכנס לרשימת המיילים לטיפול, עם מטפל ומשימה, ומופיע בכרטיס הלקוח"],
    /* שלב 4 */
    ["compactHeader", "🧰 תפריט כלים מרוכז", "הכפתורים הפחות שימושיים בכותרת (כרטיס לקוח, שיחה, חוברת, רוחב מלא, תוספות…) עוברים לתפריט אחד – והכותרת חוזרת לשורה אחת"],
    ["bulk", "☑️ כמה מיילים בבת אחת", "תיבת סימון ליד כל מייל: מסמנים כמה, ואז בוצע / שיוך לנציג / להזכיר – לכולם יחד"],
    ["undoDone", "↺ ביטול מהיר אחרי \"בוצע\"", "אחרי סימון בוצע מופיעה הודעה עם כפתור ביטול, למקרה שלחצו בטעות"],
    ["shortcuts", "⌨️ קיצורי מקלדת לכל האתר", "Alt+M מיילים, Alt+H בית, Alt+L המשימות שלי, Alt+K כרטיס לקוח, Alt+T שיחה, ? – רשימת כל הקיצורים"]
  ].filter(f => !FEATS_GONE.includes(f[0]));
  const FEATS_OFF = [];   // תוספות שמתחילות כבויות (כדי לא לשנות מה שהעובדים רגילים לראות)
  let FLAGS = Object.assign(Object.fromEntries(FEATS.map(f => [f[0], !FEATS_OFF.includes(f[0])])), LS.get("xFlags", {}));
  FEATS_GONE.forEach(k => { FLAGS[k] = false; });   /* גם מי שהדליק אותן בעבר */
  const on = k => !!FLAGS[k];
  const setFlag = (k, v) => { FLAGS[k] = v; LS.set("xFlags", FLAGS); applyAll(); };

  /* ---------- עיצוב ---------- */
  const css = `
  .x-btn{display:inline-flex;align-items:center;gap:4px;cursor:pointer}
  #xTop{position:fixed;left:22px;bottom:96px;z-index:60;width:44px;height:44px;border-radius:50%;border:0;background:var(--brand,#2e4744);color:#fff;font-size:1.2rem;box-shadow:0 6px 16px rgba(0,0,0,.25);cursor:pointer;opacity:0;pointer-events:none;transition:opacity .2s}
  #xTop.show{opacity:.9;pointer-events:auto}#xTop:hover{opacity:1}
  body.x-sticky .sect table thead th{position:sticky;top:64px;z-index:3;background:var(--surface,#fff);box-shadow:0 1px 0 var(--border,#ddd)}
  mark.xhl{background:#ffe58a;color:inherit;border-radius:3px;padding:0 1px}
  body.x-wide .side{display:none!important}body.x-wide main.layout{display:block!important;max-width:none}
  #xSideBack{display:none;position:fixed;top:50%;right:0;z-index:60;transform:translateY(-50%);writing-mode:vertical-rl;padding:14px 8px;border:0;border-radius:10px 0 0 10px;background:var(--brand,#1b322f);color:#fff;font:inherit;font-weight:700;cursor:pointer;box-shadow:0 2px 10px #0004}
  body.x-wide #xSideBack{display:block}
  .x-dot{width:12px;height:12px;border-radius:50%;display:inline-block;background:#9aa}
  .x-dot.g{background:#2e9d5b}.x-dot.o{background:#e0a012}.x-dot.r{background:#d13b2e;box-shadow:0 0 0 3px rgba(209,59,46,.25)}
  #xHealthPop,#xFeat,#xTplBox{position:fixed;z-index:300;background:var(--surface,#fff);color:var(--text,#222);border:1px solid var(--border,#ccc);border-radius:14px;box-shadow:0 18px 40px rgba(0,0,0,.25)}
  #xHealthPop{top:70px;left:20px;width:min(460px,92vw);padding:12px 14px;font-size:.86rem;line-height:1.55}
  #xHealthPop li{margin:4px 0}
  #xOffline,#xBanner{position:sticky;top:0;z-index:31;padding:9px 16px;text-align:center;font-weight:700}
  #xOffline{background:#c62828;color:#fff}
  #xBanner{background:#fff4d6;color:#5a4300;border-bottom:1px solid #f0d58a;font-weight:600}
  #xBanner button{border:0;background:transparent;cursor:pointer;font:inherit;margin-inline-start:10px;color:inherit;opacity:.7}
  .x-notebtn{margin-inline-start:6px;font-size:.8rem;border:1px solid var(--border,#ccc);background:var(--surface,#fff);border-radius:999px;padding:2px 10px;cursor:pointer;font-weight:600;vertical-align:middle}
  .x-note{margin:6px 0 12px;background:#fffbea;border:1px solid #f1e2a8;border-radius:12px;padding:8px 10px}
  .x-note textarea{width:100%;min-height:60px;border:0;background:transparent;font:inherit;resize:vertical;outline:none}
  .x-note small{color:var(--muted,#888)}
  #xTpl{position:fixed;left:22px;bottom:150px;z-index:60;border:0;border-radius:999px;background:var(--orange,#d9844b);color:#fff;padding:9px 15px;font:inherit;font-weight:700;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.25)}
  #xTplBox{left:22px;bottom:200px;width:min(440px,92vw);max-height:70vh;overflow:auto;padding:12px 14px}
  #xTplBox h4{margin:0 0 8px}.x-tpl{border:1px solid var(--border,#ddd);border-radius:10px;padding:8px 10px;margin:6px 0}
  .x-tpl p{margin:4px 0;white-space:pre-wrap;font-size:.86rem}.x-tpl .x-row{display:flex;gap:6px;justify-content:flex-end}
  .x-tpl.demo{border-style:dashed;opacity:.85}
  .x-small{border:1px solid var(--border,#ccc);background:var(--surface,#fff);border-radius:8px;padding:3px 9px;cursor:pointer;font:inherit;font-size:.8rem}
  #xTplBox input,#xTplBox textarea,#xFeat textarea{width:100%;box-sizing:border-box;font:inherit;border:1px solid var(--border,#ccc);border-radius:8px;padding:6px 8px;margin:4px 0}
  .x-xls{float:left;margin:0 0 4px;font-size:.75rem;border:1px solid var(--border,#ccc);background:var(--surface,#fff);border-radius:8px;padding:2px 8px;cursor:pointer;opacity:.6}
  .x-xls:hover{opacity:1}
  #xFeat{top:50%;left:50%;transform:translate(-50%,-50%);width:min(620px,94vw);max-height:86vh;overflow:auto;padding:16px 18px}
  #xFeat h3{margin:0 0 4px}#xFeat label{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-bottom:1px solid var(--border,#eee);cursor:pointer}
  #xFeat label small{display:block;color:var(--muted,#777)}#xFeat input[type=checkbox]{margin-top:4px;width:18px;height:18px}
  #xFeat .x-foot{display:flex;gap:8px;justify-content:space-between;margin-top:12px;flex-wrap:wrap}
  #xShade{position:fixed;inset:0;background:rgba(0,0,0,.3);z-index:299}
  /* שלב 3 */
  #xMorning{margin:10px 0 16px;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,#fff7e8,#fdf1dc);border:1px solid #f0d9a8;color:#4a3a14}
  #xMorning .x-mrow{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px}
  #xMorning .x-stat{background:#fff;border:1px solid #f0d9a8;border-radius:12px;padding:6px 12px;cursor:pointer;font:inherit;color:inherit;text-align:center;min-width:92px}
  #xMorning .x-stat b{display:block;font-size:1.35rem;line-height:1.2}#xMorning .x-stat small{font-size:.76rem;opacity:.8}
  #xMorning .x-stat.warn b{color:#b3261e}#xMorning .x-stat:hover{border-color:var(--orange,#d9844b)}
  #xMorning .x-mx{float:left;border:0;background:none;cursor:pointer;opacity:.6;font:inherit}
  #xMorning .x-mh{margin:0 0 4px;font-size:1.1rem}
  #xMorning .x-mrow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
  #xMorning .x-mlist{list-style:none;margin:10px 0 4px;padding:0;border-top:1px solid var(--border,#e5e7eb)}
  #xMorning .x-mlist li{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid var(--border,#e5e7eb)}
  #xMorning .x-mlist .x-lnk{flex:1;display:flex;gap:10px;min-width:0;text-align:right;background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}
  #xMorning .x-mlist .x-lnk span{color:var(--muted,#6b7280);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #xMorning .x-mlist .x-lnk:hover b{text-decoration:underline}
  #xMorning .x-mlist small{color:var(--muted,#6b7280);white-space:nowrap}
  #xMorning .x-mnone{margin:10px 0 4px;color:var(--muted,#6b7280)}
  #xMorning .x-mfoot{display:block;margin-top:6px;opacity:.8}
  @media (max-width:560px){#xMorning .x-mrow{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .x-badge{display:inline-block;min-width:18px;padding:0 5px;border-radius:999px;background:var(--orange,#d9844b);color:#fff;font-size:.72rem;font-weight:800;line-height:18px;text-align:center;margin-inline-start:3px}
  #xViews{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 10px;font-size:.84rem}
  #xViews .x-vw{display:inline-flex;align-items:center;border:1px solid var(--border,#ccc);border-radius:999px;background:var(--surface,#fff);overflow:hidden}
  #xViews .x-vw button{border:0;background:none;cursor:pointer;font:inherit;padding:3px 10px;color:inherit}
  #xViews .x-vw button+button{padding:3px 7px;opacity:.55;border-inline-start:1px solid var(--border,#ddd)}
  #xViews .x-vw:hover{border-color:var(--orange,#d9844b)}
  #xQrPop{position:fixed;z-index:310;background:var(--surface,#fff);border:1px solid var(--border,#ccc);border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.25);padding:10px 12px;width:300px;max-height:60vh;overflow:auto;font-size:.86rem}
  #xQrPop button.x-qr{display:block;width:100%;text-align:start;border:1px solid var(--border,#ddd);background:var(--surface,#fff);border-radius:8px;padding:6px 9px;margin:5px 0;cursor:pointer;font:inherit}
  #xQrPop button.x-qr:hover{border-color:var(--orange,#d9844b)}#xQrPop button.x-qr small{display:block;color:var(--muted,#888);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #xToast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:500;background:#24302e;color:#fff;border-radius:12px;padding:10px 16px;box-shadow:0 10px 26px rgba(0,0,0,.35);font-size:.9rem;max-width:min(560px,92vw);display:flex;gap:10px;align-items:center}
  #xToast button{border:0;border-radius:8px;padding:4px 10px;cursor:pointer;font:inherit}
  #xBox .x-form{display:grid;grid-template-columns:1fr 1fr;gap:8px}#xBox .x-form label{display:flex;flex-direction:column;gap:3px;font-size:.84rem}
  #xBox .x-form .full{grid-column:1/-1}
  .x-chart{margin:10px 0 4px}.x-chart svg{width:100%;height:auto;display:block}
  .x-leg{display:flex;gap:14px;font-size:.8rem;color:var(--muted,#777)}.x-leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-inline-end:4px;vertical-align:middle}
  @media print{#xMorning,#xViews,#xQrPop,#xToast{display:none!important}}
  /* שלב 4 */
  .x-tmenu{position:relative;display:inline-block}
  #xToolsDrop{position:absolute;top:calc(100% + 6px);inset-inline-end:0;z-index:320;background:var(--surface,#fff);border:1px solid var(--border,#ccc);border-radius:14px;box-shadow:0 16px 36px rgba(0,0,0,.22);padding:8px;display:flex;flex-direction:column;gap:6px;min-width:220px}
  #xToolsDrop[hidden]{display:none}
  #xToolsDrop > button,#xToolsDrop > span{width:100%;justify-content:flex-start;text-align:start}
  .x-sel{width:17px;height:17px;margin:0 2px 0 6px;cursor:pointer;flex:none;accent-color:var(--orange,#d9844b)}
  article.m-row.x-picked{outline:2px solid var(--orange,#d9844b);outline-offset:-2px}
  #xBulk{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:450;background:#24302e;color:#fff;border-radius:14px;padding:8px 12px;box-shadow:0 12px 30px rgba(0,0,0,.35);display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:.88rem;max-width:94vw}
  #xBulk button,#xBulk select{border:0;border-radius:8px;padding:5px 10px;cursor:pointer;font:inherit}
  #xBulk .go{background:var(--orange,#d9844b);color:#fff;font-weight:700}#xBulk .ghost{background:transparent;color:#fff;opacity:.8;border:1px solid rgba(255,255,255,.35)}
  #xKeys td{padding:4px 8px}#xKeys kbd{display:inline-block;border:1px solid var(--border,#bbb);border-bottom-width:2px;border-radius:6px;padding:0 6px;font:inherit;font-size:.82rem;background:var(--surface-2,#f4f4f4);margin:0 1px}
  .x-sug{display:inline-flex;align-items:center;gap:4px;border:1px dashed var(--border,#bbb);border-radius:999px;padding:2px 4px 2px 10px;margin:3px;font-size:.82rem}
  @media print{#xBulk,.x-sel,#xToolsDrop{display:none!important}}
  /* סרגל מסלול */
  /* לבקשת ישעיה (20/11): הסרגל נשאר למעלה ולא נגרר עם הגלילה (היה sticky ומכסה תוכן) */
  #xCrumbs{position:relative;top:auto!important;z-index:25;display:flex;align-items:center;gap:6px;margin:0 0 10px;padding:6px 10px;background:var(--surface,#fff);border:1px solid var(--border,#ddd);border-radius:12px;box-shadow:0 4px 12px -8px rgba(0,0,0,.25);font-size:.84rem;overflow:hidden}
  #xCrumbs .x-nav{flex:none;border:1px solid var(--border,#ccc);background:var(--surface,#fff);color:inherit;border-radius:999px;padding:3px 11px;cursor:pointer;font:inherit;font-weight:700}
  #xCrumbs .x-nav:disabled{opacity:.35;cursor:default}
  #xCrumbs .x-nav:not(:disabled):hover{border-color:var(--orange,#d9844b);color:var(--orange,#d9844b)}
  #xCrumbs .x-trail{display:flex;align-items:center;gap:2px;overflow-x:auto;white-space:nowrap;scrollbar-width:none;flex:1;min-width:0}
  #xCrumbs .x-trail::-webkit-scrollbar{display:none}
  #xCrumbs .x-cr{border:0;background:transparent;color:var(--muted,#777);cursor:pointer;font:inherit;padding:2px 6px;border-radius:6px;max-width:230px;overflow:hidden;text-overflow:ellipsis}
  #xCrumbs .x-cr:hover{background:var(--surface-2,#f1f4f3);color:var(--text,#222)}
  #xCrumbs .x-cr.cur{color:var(--text,#222);font-weight:700;cursor:default;background:var(--surface-2,#f1f4f3)}
  #xCrumbs .x-cr.fwd{opacity:.5}
  #xCrumbs .x-sep{color:var(--muted,#aaa);flex:none}
  @media print{#xCrumbs{display:none!important}}
  /* שלב 2 */
  #xBox{position:fixed;z-index:300;top:50%;left:50%;transform:translate(-50%,-50%);width:min(860px,95vw);max-height:88vh;overflow:auto;padding:16px 18px;background:var(--surface,#fff);color:var(--text,#222);border:1px solid var(--border,#ccc);border-radius:14px;box-shadow:0 18px 40px rgba(0,0,0,.25)}
  #xBox h3{margin:0 0 8px;display:flex;justify-content:space-between;gap:8px;align-items:center}
  #xBox table{width:100%;border-collapse:collapse;font-size:.86rem;margin:6px 0}#xBox th,#xBox td{border-bottom:1px solid var(--border,#eee);padding:5px 6px;text-align:start;vertical-align:top}
  #xBox th{background:var(--bg,#f6f6f6);position:sticky;top:-16px}
  #xBox input:not([type=checkbox]),#xBox select,#xBox textarea{font:inherit;border:1px solid var(--border,#ccc);border-radius:8px;padding:5px 8px;box-sizing:border-box;background:var(--surface,#fff);color:inherit}
  #xBox .x-muted{color:var(--muted,#888);font-size:.8rem}#xBox .x-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0 10px}
  #xBox a.x-lnk,#xBox button.x-lnk{color:var(--brand,#2e4744);text-decoration:underline;cursor:pointer;background:none;border:0;font:inherit;padding:0;text-align:start}
  #xShade2{position:fixed;inset:0;background:rgba(0,0,0,.3);z-index:299}
  .x-snz{white-space:nowrap}.x-snzt{display:inline-flex;align-items:center;gap:4px;font-size:.8rem;background:#eef4ff;color:#244a8a;border-radius:999px;padding:2px 10px;font-weight:600}
  .x-snzt.due{background:#fff0d9;color:#8a4b00;box-shadow:0 0 0 2px #f3b45c}.x-snzt button{border:0;background:none;cursor:pointer;color:inherit;opacity:.7;font:inherit}
  #xSnzPop{position:fixed;z-index:310;background:var(--surface,#fff);border:1px solid var(--border,#ccc);border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.25);padding:10px 12px;width:270px;font-size:.86rem}
  #xSnzPop .x-row{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#xSnzPop input{font:inherit;width:100%;box-sizing:border-box;margin:3px 0;border:1px solid var(--border,#ccc);border-radius:8px;padding:4px 7px}
  #xSnzBtn.due{background:#fff0d9;color:#8a4b00;font-weight:700}
  .x-also{display:inline-block;margin-inline-start:8px;font-size:.76rem;background:#eef7f0;color:#256b3a;border-radius:999px;padding:1px 9px;font-weight:600}
  .x-auto-own{font-size:.72rem;color:var(--muted,#888);margin-inline-start:2px}
  .x-secbtn{margin-inline-start:6px;font-size:.8rem;border:1px solid var(--border,#ccc);background:var(--surface,#fff);border-radius:999px;padding:2px 10px;cursor:pointer;font-weight:600;vertical-align:middle}
  #xCmpBar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 0;font-size:.85rem}
  #xCmpBar .chip[aria-pressed=true]{outline:2px solid var(--orange,#d9844b)}
  .x-cmphide{display:none!important}
  .x-scn{margin:12px 0;border:1px dashed var(--border,#bbb);border-radius:12px;padding:10px 12px;background:var(--surface,#fff)}
  .x-scn table{width:100%;border-collapse:collapse;font-size:.88rem}.x-scn th,.x-scn td{padding:4px 6px;border-bottom:1px solid var(--border,#eee);text-align:start}
  .x-scn .up{color:#1f7a3d;font-weight:700}.x-scn .dn{color:#b3261e;font-weight:700}
  .x-bk-ok{color:#1f7a3d}.x-bk-bad{color:#b3261e;font-weight:700}
  @media print{
    body.x-booklet .sect{display:none!important}
    body.x-booklet .sect.x-bk{display:block!important;break-before:page}
    body.x-booklet .sect.x-bk:first-of-type{break-before:auto}
    .x-snz,.x-snzt,#xSnzPop,#xBox,#xShade2,#xCmpBar,.x-secbtn,.x-scn-btn{display:none!important}
  }
  @media print{#xTop,#xOffline,#xBanner,.x-note,.x-notebtn,.x-xls,#xTpl,#xTplBox,#xHealthPop,#xFeat,#xShade{display:none!important}}`;
  document.head.insertAdjacentHTML("beforeend", `<style id="xCss">${css}</style>`);

  /* ---------- כפתורים בכותרת ---------- */
  const tools = $(".titlebar .tools");
  function toolsInit() {
    if (!tools || $("#xFeatBtn")) return;
    tools.insertAdjacentHTML("beforeend",
      `<button class="theme-btn" type="button" id="xWideBtn" title="קיפול תפריט הצד">↔️</button>` +
      `<button class="theme-btn" type="button" id="xHealthBtn" title="מצב הסנכרון של תיבות המייל"><span class="x-dot" id="xDot"></span></button>` +
      `<button class="theme-btn" type="button" id="xSnzBtn" title="מיילים שביקשתם להזכיר לחזור אליהם" hidden>⏰ <span id="xSnzN">0</span></button>` +
      `<button class="theme-btn" type="button" id="xMineBtn" title="המיילים והשיחות שמשויכים אליך ועוד פתוחים">📋 שלי<span class="x-badge" id="xMineN" hidden></span></button>` +
      `<button class="theme-btn" type="button" id="xCallBtn" title="רישום שיחת טלפון שהתקבלה – נכנס למיילים לטיפול">📞 שיחה</button>` +
      `<button class="theme-btn" type="button" id="xCardBtn" title="כרטיס לקוח: פרטים וכל המיילים לפי ת&quot;ז / פוליסה / שם">👤 כרטיס לקוח</button>` +
      `<button class="theme-btn" type="button" id="xBookBtn" title="חוברת ללקוח: כמה עמודים בהדפסה אחת">📚 חוברת</button>` +
      `<button class="theme-btn" type="button" id="xFeatBtn" title="הפעלה וכיבוי של התוספות">⚙️ תוספות</button>`);
    document.body.insertAdjacentHTML("beforeend",
      `<button type="button" id="xTop" title="חזרה לראש העמוד">↑</button>` +
      `<button type="button" id="xSideBack" title="החזרת תפריט הצד (עמוד הבית, המשרד, מחשבונים, כלים)">☰ תפריט הצד</button>`);
  }

  /* ---------- הדגשת החיפוש ---------- */
  function highlight() {
    const q = (($("#gq") || {}).value || "").trim();
    if (!on("highlight") || q.length < 2) return;
    const root = $("#dataSections"); if (!root) return;
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest("script,style,textarea,input,select,button,mark") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const nodes = []; let n;
    while ((n = tw.nextNode()) && nodes.length < 400) { rx.lastIndex = 0; if (rx.test(n.nodeValue)) nodes.push(n); }
    nodes.forEach(t => {
      const f = document.createDocumentFragment(); let last = 0; const s = t.nodeValue; rx.lastIndex = 0; let m;
      while ((m = rx.exec(s))) {
        f.append(s.slice(last, m.index));
        const mk = document.createElement("mark"); mk.className = "xhl"; mk.textContent = m[0]; f.append(mk);
        last = m.index + m[0].length;
      }
      f.append(s.slice(last)); t.replaceWith(f);
    });
  }

  /* ---------- צבע לכל חברה ---------- */
  const CO_COLOR = {"הראל": "#1e63b5", "מגדל": "#0f8a8a", "כלל": "#2e7d32", "הפניקס": "#e0681a", "מנורה": "#c62828", "איילון": "#7b4fa0"};
  function coColors() {
    $$(".chip[data-co]").forEach(c => {
      const col = on("coColors") ? CO_COLOR[c.dataset.co] : "";
      c.style.borderInlineStart = col ? `4px solid ${col}` : "";
    });
    $$(".cobadge").forEach(b => {
      if (!on("coColors")) { if (b.dataset.xco) { b.style.background = ""; delete b.dataset.xco; } return; }
      const t = ((b.nextElementSibling && b.nextElementSibling.textContent) || (b.parentElement && b.parentElement.textContent) || "").trim();
      const name = Object.keys(CO_COLOR).filter(k => t.startsWith(k) || t.includes(k + " ") || t === k);
      if (name.length === 1) { b.style.background = CO_COLOR[name[0]]; b.dataset.xco = "1"; }
    });
  }

  /* ---------- פתק אישי ---------- */
  function notes() {
    $$(".x-notebtn,.x-note").forEach(x => { if (!on("notes")) x.remove(); });
    if (!on("notes")) return;
    const id = curSect(), sec = $("#s-" + CSS.escape(id)); if (!sec || id === "home") return;
    const h = $("h2.sec-title", sec); if (!h || $(".x-notebtn", h)) return;
    const txt = LS.get("xnote:" + id, "");
    h.insertAdjacentHTML("beforeend", `<button type="button" class="x-notebtn" data-xnote="${E(id)}" title="פתק אישי לעמוד הזה – רק אתה רואה אותו">📝 ${txt ? "הפתק שלי" : "פתק"}</button>`);
    if (txt) noteBox(sec, id, txt);
  }
  function noteBox(sec, id, txt) {
    if ($(".x-note", sec)) return $(".x-note textarea", sec);
    const h = $("h2.sec-title", sec);
    h.insertAdjacentHTML("afterend", `<div class="x-note"><textarea data-xnotetxt="${E(id)}" placeholder="פתק אישי לעמוד הזה – נשמר רק במחשב הזה, אף אחד אחר לא רואה אותו">${E(txt || "")}</textarea><small>📝 פתק אישי · נשמר אוטומטית במחשב הזה</small></div>`);
    return $(".x-note textarea", sec);
  }

  /* ---------- ייצוא לאקסל ---------- */
  function xlsButtons() {
    $$(".x-xls").forEach(b => { if (!on("xls")) b.remove(); });
    if (!on("xls")) return;
    const sec = $("#s-" + CSS.escape(curSect())); if (!sec) return;
    $$("table", sec).forEach((t, i) => {
      if (t.rows.length < 2 || t.closest(".m-card,.x-note") || (t.previousElementSibling && t.previousElementSibling.classList.contains("x-xls"))) return;
      t.insertAdjacentHTML("beforebegin", `<button type="button" class="x-xls" data-xxls="${i}" title="הורדת הטבלה כקובץ שנפתח באקסל">📊 לאקסל</button>`);
    });
  }
  function xlsDownload(btn) {
    const t = btn.nextElementSibling; if (!t || t.tagName !== "TABLE") return;
    const cell = c => `"${c.innerText.replace(/\s+/g, " ").trim().replace(/"/g, '""')}"`;
    const csv = [...t.rows].map(r => [...r.cells].map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], {type: "text/csv;charset=utf-8"}));
    a.download = `${sectTitle(curSect()).replace(/[\\/:*?"<>|]/g, "-")} - ${new Date().toLocaleDateString("he-IL").replace(/\./g, "-")}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  /* ---------- הודעה לכל העובדים ---------- */
  function bannerItem() {
    const n = (typeof STORE !== "undefined" && STORE.news) || [];
    return [...n].reverse().find(x => x.banner && !x.hide && x.text);
  }
  function bannerRender() {
    let b = $("#xBanner");
    const it = on("banner") ? bannerItem() : null;
    if (!it || LS.get("xBannerX", "") === it.id) { if (b) b.remove(); return; }
    if (!b) { const tb = $(".titlebar"); if (!tb) return; tb.insertAdjacentHTML("afterend", `<div id="xBanner"></div>`); b = $("#xBanner"); }
    b.innerHTML = `📢 ${E(it.text)}<button type="button" data-xbx="${E(it.id)}" title="הסתרה במחשב הזה">✕</button>`;
  }

  /* ---------- שרת כבוי ---------- */
  let offFails = 0;
  async function offlineCheck() {
    if (!onServer || !on("offline")) { const o = $("#xOffline"); if (o) o.remove(); return; }
    let ok = false;
    try { const c = new AbortController(); const t = setTimeout(() => c.abort(), 8000); const r = await fetch("api/version", {cache: "no-store", signal: c.signal}); clearTimeout(t); ok = r.status < 500; } catch (e) { ok = false; }
    offFails = ok ? 0 : offFails + 1;
    let o = $("#xOffline");
    if (offFails >= 2) {
      if (!o) { document.body.insertAdjacentHTML("afterbegin", `<div id="xOffline">⚠️ אין חיבור לשרת האתר – המחשב הראשי כבוי או מנותק. מה שמוצג הוא מהטעינה האחרונה ולא מתעדכן. פנו לישעיה.</div>`); }
    } else if (o) o.remove();
  }

  /* ---------- נורית תיבות המייל ---------- */
  let health = null;
  async function healthCheck() {
    const btn = $("#xHealthBtn"); if (!btn) return;
    btn.hidden = !on("mailHealth") || !isAdmin() || !onServer;
    if (btn.hidden) return;
    try { health = await (await fetch("api/mail/health", {cache: "no-store"})).json(); } catch (e) { return; }
    const sts = (health.accounts || []).map(a => a.status || "");
    const lvl = !sts.length ? "" : sts.some(s => s.startsWith("⚠️")) ? "r" : sts.some(s => /🚫|⚠️/.test(s)) ? "o" : "g";
    $("#xDot").className = "x-dot " + lvl;
    btn.title = lvl === "r" ? "יש תיבת מייל שלא מסתנכרנת – לחיצה לפרטים" : lvl === "o" ? "חלק מהמיילים לא הגיעו – לחיצה לפרטים" : "כל תיבות המייל מסתנכרנות";
  }
  function healthPop() {
    let p = $("#xHealthPop"); if (p) { p.remove(); return; }
    const a = (health && health.accounts) || [];
    document.body.insertAdjacentHTML("beforeend", `<div id="xHealthPop"><b>📬 מצב תיבות המייל</b>${health && health.updated ? ` <small>· סנכרון אחרון ${new Date(health.updated * 1000).toLocaleTimeString("he-IL", {hour: "2-digit", minute: "2-digit"})}</small>` : ""}
      <ul>${a.map(x => `<li><b>${E(x.label)}</b>: ${E(x.status || "עוד לא סונכרן")}</li>`).join("") || "<li>אין תיבות מחוברות</li>"}</ul>
      <button type="button" class="x-small" data-xgo="mail">לעמוד המיילים ←</button></div>`);
  }

  /* ---------- קיצורי מקלדת במיילים ---------- */
  function mailKey(e) {
    if (!on("mailKeys") || curSect() !== "mail" || typeof MAILS === "undefined" || !MAILS.open || typeof mOpen !== "function") return false;
    if (e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || "") || (e.target || {}).isContentEditable) return false;
    const rows = $$("article.m-row").map(r => { const t = $("[data-mopen]", r); return t ? t.dataset.mopen : (r.classList.contains("open") ? MAILS.open : ""); });
    const i = rows.indexOf(MAILS.open), k = e.key.toLowerCase();
    if ((k === "arrowdown" || k === "arrowup") && i >= 0) {
      const nx = rows[i + (k === "arrowdown" ? 1 : -1)]; if (!nx) return true;
      mOpen(nx); setTimeout(() => { const r = $("article.m-row.open"); if (r) r.scrollIntoView({block: "start", behavior: "smooth"}); }, 120);
      return true;
    }
    if (k === "e" || k === "ק") { const b = $(`article.m-row.open [data-mdone][data-v="1"]`); if (b) { b.click(); return true; } }
    if (k === "escape") { mOpen(MAILS.open); return true; }
    return false;
  }

  /* ---------- תשובות מוכנות ---------- */
  const TPL_DEMO = [
    ["קיבלנו", "שלום,\nקיבלנו את פנייתך, ונחזור אליך עד סוף יום העבודה.\nבברכה,"],
    ["חסר מסמך", "שלום,\nכדי להמשיך בטיפול חסר לנו: ____.\nנודה לשליחתו בהקדם.\nבברכה,"],
    ["מצורף אישור", "שלום,\nמצורף האישור שביקשת. אם יש שאלה נוספת – נשמח לעזור.\nבברכה,"],
    ["הועבר לחברה", "שלום,\nהבקשה הועברה לחברת הביטוח, ונעדכן ברגע שתתקבל תשובה.\nבברכה,"]
  ];
  function tplBtn() {
    let b = $("#xTpl");
    const show = on("templates") && curSect() === "mail";
    if (!show) { if (b) b.remove(); const x = $("#xTplBox"); if (x) x.remove(); return; }
    if (!b) document.body.insertAdjacentHTML("beforeend", `<button type="button" id="xTpl" title="נוסחים קבועים להעתקה">💬 תשובות מוכנות</button>`);
  }
  function tplRender() {
    const list = (typeof STORE !== "undefined" && STORE.templates) || [];
    const card = (t, demo, i) => `<div class="x-tpl${demo ? " demo" : ""}"><b>${E(t.title)}</b>${demo ? " <small>(דוגמה)</small>" : ""}<p>${E(t.text)}</p>
      <div class="x-row"><button type="button" class="x-small" data-xtcopy="${demo ? "d" : "s"}${i}">📋 העתקה</button>${!demo ? `<button type="button" class="x-small" data-xtdel="${E(t.id)}" title="מחיקה">✕</button>` : ""}</div></div>`;
    let box = $("#xTplBox");
    if (!box) { document.body.insertAdjacentHTML("beforeend", `<div id="xTplBox"></div>`); box = $("#xTplBox"); }
    box.innerHTML = `<h4>💬 תשובות מוכנות <small style="font-weight:400">– משותף לכל המשרד</small> <button type="button" class="x-small" data-xtclose style="float:left">✕</button></h4>
      ${list.map((t, i) => card(t, false, i)).join("")}
      ${list.length ? "" : TPL_DEMO.map((t, i) => card({title: t[0], text: t[1]}, true, i)).join("")}
      <details${list.length ? "" : " open"}><summary><b>➕ נוסח חדש</b></summary>
        <input id="xTplT" maxlength="60" placeholder="שם קצר, למשל: קיבלנו את הפנייה">
        <textarea id="xTplX" rows="4" maxlength="2000" placeholder="הנוסח המלא"></textarea>
        <button type="button" class="x-small" data-xtadd>שמירה לכל המשרד</button></details>
      <p style="font-size:.78rem;color:var(--muted,#888);margin:8px 0 0">⌨️ כשמייל פתוח: ↓ / ↑ – מייל הבא / הקודם · E – בוצע · Esc – סגירה</p>`;
  }
  async function tplSave() {
    if (typeof saveStore !== "function") return false;
    return await saveStore("templates");
  }

  /* ---------- שם הלקוח בהדפסה ---------- */
  function printHook() {
    if (typeof window.printSect !== "function" || window.printSect.__x) return;
    const orig = window.printSect;
    const wrapped = function () {
      if (!on("printName")) return orig.apply(this, arguments);
      const n = prompt("עבור מי ההדפסה? (שם הלקוח יופיע בראש הדף ובשם הקובץ – אפשר להשאיר ריק)", LS.get("xPrintName", ""));
      if (n === null) return;
      LS.set("xPrintName", n.trim());
      const realPrint = window.print, oldTitle = document.title;
      window.print = function () {
        window.print = realPrint;
        const ph = $("#printHead");
        if (n.trim() && ph) ph.textContent += ` · עבור: ${n.trim()}`;
        document.title = [sectTitle(curSect()), n.trim(), new Date().toLocaleDateString("he-IL")].filter(Boolean).join(" - ");
        try { realPrint.call(window); } finally { setTimeout(() => { document.title = oldTitle; }, 1500); }
      };
      try { return orig.apply(this, arguments); } finally { window.print = realPrint; }
    };
    wrapped.__x = true;
    window.printSect = wrapped;
  }

  /* ===================== שלב 2 ===================== */
  const SS = {
    get(k, d) { try { const v = sessionStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function boxClose() { ["#xBox", "#xShade2"].forEach(s => { const x = $(s); if (x) x.remove(); }); }
  function box(title, html) {
    boxClose();
    document.body.insertAdjacentHTML("beforeend", `<div id="xShade2"></div><div id="xBox" role="dialog"><h3><span>${title}</span><button type="button" class="x-small" data-xboxclose>✕ סגירה</button></h3><div id="xBoxIn">${html}</div></div>`);
    return $("#xBoxIn");
  }
  const post = async (url, body) => (await fetch(url, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)})).json();
  const getj = async url => (await fetch(url, {cache: "no-store"})).json();
  const mailItems = () => (typeof MAILS !== "undefined" && MAILS.data && MAILS.data.items) || [];
  const rowId = row => { const b = $("[data-mdone]", row); return b ? b.dataset.mdone : ""; };
  const fmtTs = ts => new Date(ts * 1000).toLocaleString("he-IL", {day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit"});
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const hm = d => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

  /* פתיחת מייל מסוים מכל מקום (כרטיס לקוח, תזכורות) */
  function openMail(id) {
    boxClose(); const p = $("#xSnzPop"); if (p) p.remove();
    if (typeof navigateSect === "function" && curSect() !== "mail") navigateSect("mail");
    let n = 0, relaxed = false;
    const t = setInterval(() => {
      n++;
      if (typeof mOpen === "function" && mailItems().some(m => m.id === id)) {
        if (MAILS.open !== id) mOpen(id);
        setTimeout(() => {
          const r = $("article.m-row.open");
          if (r) { r.scrollIntoView({block: "start", behavior: "smooth"}); return; }
          if (!relaxed) {   // המייל מוסתר בגלל הסינונים – פותחים את כל הסינונים ומנסים שוב
            relaxed = true;
            Object.assign(MAILS, {st: "all", q: "", from: "", days: 0, owner: "", wait: false, att: false, acct: "", hideAuto: false, page: 0});
            if (typeof renderSections === "function") renderSections();
            setTimeout(() => { if (MAILS.open !== id) mOpen(id); setTimeout(() => { const r2 = $("article.m-row.open"); if (r2) r2.scrollIntoView({block: "start", behavior: "smooth"}); }, 300); }, 200);
          }
        }, 300);
        clearInterval(t);
      } else if (n > 60) { clearInterval(t); alert("המייל לא נמצא ברשימה – ייתכן שכבר נמחק מ-Gmail"); }
    }, 250);
  }

  /* ---------- ⏰ להזכיר לחזור ללקוח ---------- */
  let SNZ = null;
  const snzList = () => SNZ || (typeof STORE !== "undefined" && STORE.snooze) || [];
  const snzDate = s => new Date(s.until.length === 10 ? s.until + "T08:00" : s.until.replace(" ", "T"));
  const snzDue = s => snzDate(s) <= new Date();
  const snzFmt = s => snzDate(s).toLocaleDateString("he-IL", {weekday: "short", day: "numeric", month: "numeric"}) + (s.until.length > 10 ? " " + s.until.slice(11) : "");
  async function snzLoad() {
    if (!onServer || !on("snooze")) return;
    try { const r = await post("api/snooze", {op: "list"}); if (Array.isArray(r.items)) { SNZ = r.items; snzHeader(); snzDecorate(); } } catch (e) {}
  }
  function snzHeader() {
    const b = $("#xSnzBtn"); if (!b) return;
    const all = snzList(), due = all.filter(snzDue);
    b.hidden = !on("snooze") || !all.length;
    $("#xSnzN").textContent = due.length ? `${due.length} לחזור עכשיו` : String(all.length);
    b.classList.toggle("due", !!due.length);
    b.title = due.length ? "יש מיילים שהגיע הזמן לחזור אליהם – לחיצה לרשימה" : "תזכורות לחזור ללקוח – לחיצה לרשימה";
  }
  function snzDecorate() {
    $$(".x-snz,.x-snzt").forEach(x => x.remove());
    if (!on("snooze") || curSect() !== "mail") return;
    const map = Object.fromEntries(snzList().map(s => [s.id, s]));
    $$("article.m-row").forEach(row => {
      const id = rowId(row), foot = $(".m-foot", row); if (!id || !foot) return;
      const s = map[id], sp = $(".m-sp", foot);
      const html = s ? `<span class="x-snzt${snzDue(s) ? " due" : ""}" title="${E((s.note ? s.note + " · " : "") + "נקבע ע\"י " + (s.by || ""))}">⏰ ${snzDue(s) ? "הגיע הזמן לחזור" : "להזכיר"}: ${E(snzFmt(s))}<button type="button" data-xsnzdel="${E(id)}" title="ביטול התזכורת">✕</button></span>`
        : `<button type="button" class="m-btn x-snz" data-xsnz="${E(id)}" title="להזכיר לחזור למייל הזה בתאריך מסוים">⏰ להזכיר</button>`;
      if (sp) sp.insertAdjacentHTML("beforebegin", html); else foot.insertAdjacentHTML("beforeend", html);
    });
  }
  function snzPop(btn) {
    const old = $("#xSnzPop"); if (old) old.remove();
    const day = n => { const x = new Date(); x.setDate(x.getDate() + n); if (x.getDay() === 6) x.setDate(x.getDate() + 1); return ymd(x) + " 09:00"; };   // לא בשבת – עובר ליום ראשון
    const in2 = new Date(Date.now() + 2 * 3600e3);
    const q = [["בעוד שעתיים", ymd(in2) + " " + hm(in2)], ["מחר", day(1)], ["בעוד 3 ימים", day(3)], ["בעוד שבוע", day(7)], ["בעוד שבועיים", day(14)]];
    document.body.insertAdjacentHTML("beforeend", `<div id="xSnzPop" data-id="${E(btn.dataset.xsnz)}"><b>⏰ להזכיר לחזור למייל</b>
      <input id="xSnzNote" maxlength="200" placeholder="הערה (לא חובה) – למשל: לבדוק אם הגיע אישור">
      <div class="x-row">${q.map(([t, v]) => `<button type="button" class="x-small" data-xsnzset="${E(v)}">${t}</button>`).join("")}</div>
      <label>או תאריך אחר: <input type="date" id="xSnzD" min="${ymd(new Date())}"></label>
      <div class="x-row"><button type="button" class="x-small" data-xsnzset="">שמירה לתאריך שבחרתי</button></div>
      <small style="color:var(--muted,#888)">התזכורת משותפת לכל המשרד, ומופיעה בכותרת (⏰) כשמגיע הזמן.</small></div>`);
    const p = $("#xSnzPop"), r = btn.getBoundingClientRect();
    p.style.top = Math.min(r.bottom + 6, innerHeight - p.offsetHeight - 10) + "px";
    p.style.left = Math.max(10, Math.min(r.left, innerWidth - p.offsetWidth - 10)) + "px";
  }
  async function snzSet(until) {
    const p = $("#xSnzPop"); if (!p) return;
    until = until || (($("#xSnzD") || {}).value ? $("#xSnzD").value + " 09:00" : "");
    if (!until) { alert("צריך לבחור מתי להזכיר"); return; }
    const id = p.dataset.id, m = mailItems().find(x => x.id === id) || {};
    const r = await post("api/snooze", {op: "set", id, until, subject: m.subject || "", note: ($("#xSnzNote").value || "").trim()});
    if (r.error) { alert(r.error); return; }
    SNZ = r.items; p.remove(); snzHeader(); snzDecorate();
  }
  async function snzDel(id) {
    const r = await post("api/snooze", {op: "del", id});
    if (r.error) { alert(r.error); return; }
    SNZ = r.items; snzHeader(); snzDecorate(); if ($("#xBox [data-xsnzlist]")) snzListOpen();
  }
  function snzListOpen() {
    const all = [...snzList()].sort((a, b) => snzDate(a) - snzDate(b));
    box("⏰ תזכורות לחזור ללקוח", `<span data-xsnzlist hidden></span>${all.length ? `<table><thead><tr><th>מתי</th><th>המייל</th><th>הערה</th><th>מי קבע</th><th></th></tr></thead><tbody>${all.map(s => `<tr${snzDue(s) ? ' style="background:#fff6e6"' : ""}>
      <td>${snzDue(s) ? "🔔 " : ""}${E(snzFmt(s))}</td><td><button type="button" class="x-lnk" data-xopenmail="${E(s.id)}">${E(s.subject || "(בלי נושא)")}</button></td>
      <td>${E(s.note || "")}</td><td>${E(s.by || "")}</td><td><button type="button" class="x-small" data-xsnzdel="${E(s.id)}" title="ביטול">✕</button></td></tr>`).join("")}</tbody></table>`
      : "<p>אין תזכורות. בעמוד המיילים יש כפתור ⏰ להזכיר בכל מייל.</p>"}`);
  }

  /* ---------- 📬 כפילויות + שיוך אוטומטי (סימון) ---------- */
  function mailMarks() {
    $$(".x-also,.x-auto-own").forEach(x => x.remove());
    if (curSect() !== "mail") return;
    const map = Object.fromEntries(mailItems().map(m => [m.id, m]));
    $$("article.m-row").forEach(row => {
      const m = map[rowId(row)]; if (!m) return;
      if (on("dupes") && m.also && m.also.length) { const l = $(".m-l1", row); if (l) l.insertAdjacentHTML("beforeend", `<span class="x-also" title="אותו מייל בדיוק הגיע גם לתיבות האלה – מוצג כאן פעם אחת">📬 גם ב: ${E(m.also.join(", "))}</span>`); }
      const o = $(".m-own", row), sel = o && $("select", o);
      if (m.autoOwner && sel && sel.value === m.owner) o.insertAdjacentHTML("beforeend", `<span class="x-auto-own" title="שויך אוטומטית לפי כלל – אפשר לשנות">אוטו׳</span>`);
    });
  }

  /* ---------- 📈 דוח שבועי ---------- */
  function secBtns() {
    $$(".x-secbtn").forEach(b => b.remove());
    const sec = $("#s-mail"), h = sec && $("h2.sec-title", sec);
    if (h && on("weekly") && curSect() === "mail") h.insertAdjacentHTML("beforeend", `<button type="button" class="x-secbtn" data-xweek="0" title="סיכום שבועי לפי נציג">📈 דוח שבועי</button>`);
  }
  const weekStart = off => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay() - 7 * off); return d; };   // השבוע מתחיל ביום ראשון
  const parseDoneAt = s => {
    const m = /^(\d{1,2})[\/.](\d{1,2})[,\s]+(\d{1,2}):(\d{2})/.exec(s || ""); if (!m) return null;
    const now = new Date(), d = new Date(now.getFullYear(), +m[2] - 1, +m[1], +m[3], +m[4]);
    if (d - now > 86400e3) d.setFullYear(d.getFullYear() - 1);
    return d;
  };
  function weeklyOpen(off) {
    const items = mailItems();
    if (!items.length) { box("📈 דוח שבועי", "<p>המיילים עוד לא נטענו – פתחו את עמוד המיילים ונסו שוב.</p>"); return; }
    const s = weekStart(off), e = new Date(+s + 7 * 86400e3), inW = d => d && d >= s && d < e;
    const handled = typeof mHandled === "function" ? mHandled : (m => !!m.done);
    const R = {}, r = k => (R[k || "ללא מטפל"] = R[k || "ללא מטפל"] || {got: 0, done: 0, open: 0, age: 0, old: 0});
    items.forEach(m => {
      const d = new Date(m.ts * 1000);
      if (inW(d)) r(m.owner).got++;
      if (m.done && inW(parseDoneAt(m.doneAt))) r(m.doneBy || m.owner).done++;
      if (!handled(m)) { const x = r(m.owner), a = (Date.now() - d) / 86400e3; x.open++; x.age += a; if (a >= 3) x.old++; }
    });
    const T = {got: 0, done: 0, open: 0, age: 0, old: 0};
    Object.values(R).forEach(x => Object.keys(T).forEach(k => { T[k] += x[k]; }));
    const avg = x => x.open ? (x.age / x.open).toFixed(1) : "–";
    const rows = Object.entries(R).sort((a, b) => b[1].open - a[1].open);
    const lbl = ["השבוע", "שבוע שעבר", "לפני שבועיים", "לפני 3 שבועות"];
    box("📈 דוח שבועי – מיילים לפי נציג", `<div class="x-bar">${lbl.map((t, i) => `<button type="button" class="chip" data-xweek="${i}" aria-pressed="${i === off}">${t}</button>`).join("")}
        <span class="x-muted">${s.toLocaleDateString("he-IL")} – ${new Date(+e - 1).toLocaleDateString("he-IL")}</span></div>
      <button type="button" class="x-xls" data-xxls="0" style="float:none;opacity:1">📊 לאקסל</button>
      <table><thead><tr><th>נציג</th><th>הגיעו בשבוע (לפי שיוך)</th><th>סומנו "בוצע" בשבוע</th><th>פתוחים עכשיו</th><th>מתוכם 3+ ימים</th><th>המתנה ממוצעת (ימים)</th></tr></thead>
      <tbody>${rows.map(([k, x]) => `<tr><td><b>${E(k)}</b></td><td>${x.got}</td><td>${x.done}</td><td>${x.open}</td><td>${x.old ? `<b style="color:#b3261e">${x.old}</b>` : 0}</td><td>${avg(x)}</td></tr>`).join("")}
      <tr style="font-weight:700"><td>סה"כ</td><td>${T.got}</td><td>${T.done}</td><td>${T.open}</td><td>${T.old}</td><td>${avg(T)}</td></tr></tbody></table>
      <p class="x-muted">"פתוחים עכשיו" = ממתינים כרגע (לא תלוי בשבוע שנבחר). "הגיעו" נספר לפי מי שמשויך למייל. מבוסס על המיילים שאתה רשאי לראות, מ-90 הימים האחרונים.</p><div id="xChart"></div>`);
    try { chartInto($("#xChart")); } catch (e) { console.error(e); }
  }

  /* ---------- 👤 כרטיס לקוח ---------- */
  function cardOpen() {
    box("👤 כרטיס לקוח", `<div class="x-bar"><input id="xCardQ" placeholder='ת"ז, מספר פוליסה, טלפון או שם' style="flex:1;min-width:240px" value="${E(SS.get("xCardQ", ""))}">
      <button type="button" class="x-small" data-xcardgo>🔎 חיפוש</button></div>
      <div id="xCardRes"><p class="x-muted">החיפוש עובר על רשימת הלקוחות ועל כל המיילים – כולל התוכן המלא של כל מייל.</p></div>`);
    setTimeout(() => { const i = $("#xCardQ"); if (i) { i.focus(); i.select(); } }, 30);
  }
  async function cardSearch() {
    const q = ($("#xCardQ").value || "").trim(), out = $("#xCardRes");
    if (q.length < 3) { out.innerHTML = "<p>צריך לפחות 3 תווים</p>"; return; }
    SS.set("xCardQ", q);
    out.innerHTML = "<p>מחפש…</p>";
    const [cl, ml] = await Promise.all([
      getj("api/clients?n=20&q=" + encodeURIComponent(q)).catch(() => ({error: "שגיאה בחיפוש הלקוחות"})),
      getj("api/mail/find?q=" + encodeURIComponent(q)).catch(() => ({items: [], error: "שגיאה בחיפוש המיילים"}))]);
    const snz = Object.fromEntries(snzList().map(s => [s.id, s]));
    let h = `<h4 style="margin:6px 0">📇 לקוחות${cl.total ? ` (${cl.total})` : ""}</h4>`;
    h += cl.error ? `<p class="x-muted">${E(cl.error)}</p>` : !(cl.rows || []).length ? `<p class="x-muted">לא נמצא לקוח ברשימה</p>`
      : `${(cl.ids || []).length ? `<p class="x-muted">לחיצה על לקוח פותחת את הכרטיס המלא – פיננסי, פוליסות, משימות ושיחות.</p>` : ""}
        <div style="overflow:auto"><table><thead><tr>${(cl.ids || []).length ? "<th></th>" : ""}${(cl.cols || []).map(c => `<th>${E(c)}</th>`).join("")}</tr></thead><tbody>${cl.rows.slice(0, 20).map((r, i) => {
          const id = (cl.ids || [])[i];   /* מפיירברי: לחיצה על השורה = הכרטיס המלא (המאזין ב-clients.js) */
          return `<tr${id ? ` data-clfb="${E(id)}" style="cursor:pointer" title="לכרטיס הלקוח המלא"` : ""}>${id ? `<td style="white-space:nowrap"><button type="button" class="x-small">📇 כרטיס מלא</button></td>` : ""}${(Array.isArray(r) ? r : Object.values(r)).map(v => `<td>${E(v == null ? "" : v)}</td>`).join("")}</tr>`;
        }).join("")}</tbody></table></div>${cl.total > 20 ? `<p class="x-muted">מוצגים 20 מתוך ${cl.total} – כדאי לחפש מדויק יותר</p>` : ""}`;
    const items = ml.items || [];
    h += `<h4 style="margin:14px 0 6px">✉️ מיילים שמזכירים את "${E(q)}" (${items.length}${items.length >= 150 ? "+" : ""})</h4>`;
    h += ml.error && !items.length ? `<p class="x-muted">${E(ml.error)}</p>` : !items.length ? `<p class="x-muted">לא נמצאו מיילים</p>`
      : `<table><thead><tr><th>מתי</th><th>מאת</th><th>נושא</th><th>נמצא ב</th><th>מצב</th><th>מטפל</th></tr></thead><tbody>${items.map(m => `<tr>
        <td style="white-space:nowrap">${E(fmtTs(m.ts))}</td><td>${E(m.fromName || m.from || "")}</td>
        <td><button type="button" class="x-lnk" data-xopenmail="${E(m.id)}">${E(m.subject || "(בלי נושא)")}</button>${snz[m.id] ? ` <span class="x-snzt">⏰ ${E(snzFmt(snz[m.id]))}</span>` : ""}</td>
        <td>${m.where === "body" ? "תוכן המייל" : "נושא / שולח"}</td><td>${m.done ? "✓ בוצע" : "ממתין"}</td><td>${E(m.owner || "")}</td></tr>`).join("")}</tbody></table>`;
    out.innerHTML = h;
  }

  /* ---------- ⚖️ השוואה בין חברות ---------- */
  const coList = () => (typeof COMPANIES_ALL !== "undefined" ? COMPANIES_ALL : Object.keys(CO_COLOR));
  const coRx = c => ({"מנורה": /מנורה|מבטחים/, "איילון": /איילון|אילון/}[c] || new RegExp(c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  function cmpBar() {
    const cb = $(".cobar"); let bar = $("#xCmpBar");
    if (!on("compare") || !cb) { if (bar) bar.remove(); cmpApply(); return; }
    const sel = LS.get("xCmp", []);
    if (!bar) { cb.insertAdjacentHTML("beforeend", `<div id="xCmpBar" style="flex-basis:100%"></div>`); bar = $("#xCmpBar"); }
    bar.innerHTML = `<span class="cobar-l">⚖️ השוואה בין:</span>${coList().map(c => `<button class="chip" type="button" data-xcmp="${E(c)}" aria-pressed="${sel.includes(c)}">${E(c)}</button>`).join("")}` +
      (sel.length ? `<button type="button" class="x-small" data-xcmp="">✕ ביטול ההשוואה</button><span class="x-muted" style="font-size:.78rem;color:var(--muted,#888)">${sel.length < 2 ? "בחרו עוד חברה" : "בטבלאות מוצגות רק החברות שנבחרו"}</span>`
        : `<span style="font-size:.78rem;color:var(--muted,#888)">בוחרים 2–3 חברות – ורואים רק אותן בטבלאות</span>`);
    cmpApply();
  }
  function cmpApply() {
    $$(".x-cmphide").forEach(x => x.classList.remove("x-cmphide"));
    const sel = on("compare") ? LS.get("xCmp", []) : [];
    const cb = $(".cobar"), sec = $(".sect.active");
    if (sel.length < 2 || !cb || cb.style.display === "none" || !sec) return;
    const all = coList(), which = t => all.filter(c => coRx(c).test(t));
    const keep = t => { const w = which(t); return !w.length || w.some(c => sel.includes(c)); };
    $$("table", sec).forEach(t => {
      const head = t.tHead && t.tHead.rows[0];
      const cols = head ? [...head.cells].map((c, i) => [i, which(c.textContent)]).filter(([, w]) => w.length === 1) : [];
      if (cols.length >= 2) {   // החברות הן עמודות – מסתירים עמודות של חברות שלא נבחרו
        const hide = cols.filter(([, w]) => !sel.includes(w[0])).map(([i]) => i);
        [...t.rows].forEach(r => { if (r.cells.length === head.cells.length) hide.forEach(i => r.cells[i].classList.add("x-cmphide")); });
      } else {                  // החברות הן שורות – מסתירים שורות של חברות שלא נבחרו
        [...t.tBodies].forEach(b => [...b.rows].forEach(r => { if (!keep([...r.cells].slice(0, 2).map(c => c.textContent).join(" "))) r.classList.add("x-cmphide"); }));
      }
    });
    $$("details.card > summary, .card > h3, .card > h4", sec).forEach(h => { if (!keep(h.textContent.slice(0, 80))) h.parentElement.classList.add("x-cmphide"); });
  }

  /* ---------- 📚 חוברת ללקוח ---------- */
  function bookOpen() {
    const list = (typeof PRINTABLE !== "undefined" ? PRINTABLE : []).filter(id => $("#s-" + CSS.escape(id)));
    box("📚 חוברת ללקוח – כמה עמודים בהדפסה אחת", `<p class="x-muted">מסמנים עמודים, וכל אחד מודפס בדף נפרד באותו קובץ. מחשבונים מודפסים עם הנתונים שמולאו בהם עכשיו.</p>
      <div class="x-bar"><input id="xBkName" maxlength="80" placeholder="שם הלקוח (לא חובה) – יופיע בראש כל דף" value="${E(LS.get("xPrintName", ""))}" style="flex:1"></div>
      <div style="columns:2;column-gap:20px">${list.map(id => `<label style="display:block;padding:3px 0;cursor:pointer"><input type="checkbox" data-xbk="${E(id)}"${id === curSect() ? " checked" : ""}> ${E(sectTitle(id))}</label>`).join("") || "<p>אין עמודים להדפסה</p>"}</div>
      <div class="x-bar" style="justify-content:flex-end"><button type="button" class="x-small" data-xbkgo>🖨️ הדפסה / שמירה כ-PDF</button></div>`);
  }
  function bookPrint() {
    const ids = $$("[data-xbk]:checked").map(x => x.dataset.xbk);
    if (!ids.length) { alert("צריך לסמן לפחות עמוד אחד"); return; }
    const name = ($("#xBkName").value || "").trim(); LS.set("xPrintName", name);
    boxClose();
    ids.forEach(id => { const s = $("#s-" + CSS.escape(id)); if (s) s.classList.add("x-bk"); });
    document.body.classList.add("x-booklet");
    const ph = $("#printHead"), pf = $("#printFoot");
    if (ph) ph.textContent = `הופק ע"י ישעיה גליק – בטוח בשבילך · נתי קלמן סוכנות לביטוח בע"מ · ${new Date().toLocaleDateString("he-IL")}${name ? " · עבור: " + name : ""}`;
    if (pf) pf.textContent = typeof PRINT_DISCLAIMER !== "undefined" ? PRINT_DISCLAIMER
      : "ישעיה גליק אינו יועץ השקעות. המידע והחישובים מוצגים להמחשה בלבד, מבוססים על תשואות העבר, ואינם התחייבות, תחזית או המלצה.";
    const old = document.title;
    document.title = ["חוברת", name, new Date().toLocaleDateString("he-IL")].filter(Boolean).join(" - ");
    const done = () => { document.body.classList.remove("x-booklet"); $$(".x-bk").forEach(x => x.classList.remove("x-bk")); document.title = old; removeEventListener("afterprint", done); };
    addEventListener("afterprint", done);
    setTimeout(() => window.print(), 80);
  }

  /* ---------- 🔀 שני תרחישים במחשבון ---------- */
  const scnSnap = id => {
    const res = $("#cres-" + CSS.escape(id));
    const k = res ? $$(".c-kpi", res).map(x => [(($("small", x) || {}).textContent || "").trim(), (($("b", x) || {}).textContent || "").trim()]) : [];
    const f = $$(`[data-cf^="${id}|"]`).map(i => {
      const L = i.closest("label"), t = L ? [...L.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(" ").trim() : i.dataset.cf;
      return [t, i.type === "checkbox" ? (i.checked ? "כן" : "לא") : i.tagName === "SELECT" ? ((i.selectedOptions[0] || {}).text || i.value) : i.value];
    });
    return {k, f, at: new Date().toLocaleTimeString("he-IL", {hour: "2-digit", minute: "2-digit"})};
  };
  function scnRender() {
    $$(".x-scn").forEach(x => { if (!on("scenarios") || !document.getElementById("cres-" + x.id.slice(5))) x.remove(); });
    if (!on("scenarios")) return;
    const sec = $(".sect.active"); if (!sec) return;
    $$("[id^='cres-']", sec).forEach(res => {
      const id = res.id.slice(5), wrap = res.closest(".c-wrap") || res;
      let el = document.getElementById("xscn-" + id);
      if (!el) { wrap.insertAdjacentHTML("afterend", `<div class="x-scn" id="xscn-${E(id)}"></div>`); el = document.getElementById("xscn-" + id); }
      scnFill(id, el);
    });
  }
  function scnFill(id, el) {
    const A = SS.get("xScn:" + id, null);
    if (!A) { el.innerHTML = `<button type="button" class="x-small x-scn-btn" data-xscn="${E(id)}">🔀 שמירת התוצאה כ"תרחיש א'" – ואז משנים נתונים ורואים את שני התרחישים זה ליד זה</button>`; return; }
    const B = scnSnap(id);
    const num = s => { const m = String(s).replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? +m[0] : NaN; };
    const rowsK = A.k.map(([t, v]) => { const b = (B.k.find(x => x[0] === t) || ["", ""])[1], d = num(b) - num(v);
      return `<tr><td>${E(t)}</td><td>${E(v)}</td><td><b>${E(b)}</b></td><td>${isFinite(d) && d ? (d > 0 ? "▲" : "▼") : b === v ? "=" : ""}</td></tr>`; });
    const diffF = A.f.filter(([t, v]) => { const b = B.f.find(x => x[0] === t); return b && b[1] !== v; })
      .map(([t, v]) => `<tr><td>${E(t)}</td><td>${E(v)}</td><td><b>${E(B.f.find(x => x[0] === t)[1])}</b></td><td></td></tr>`);
    el.innerHTML = `<b>🔀 השוואת תרחישים</b> <small style="color:var(--muted,#888)">· תרחיש א' נשמר ב-${E(A.at)}</small>
      <table><thead><tr><th></th><th>תרחיש א'</th><th>תרחיש ב' (עכשיו)</th><th></th></tr></thead><tbody>${rowsK.join("")}
      ${diffF.length ? `<tr><th colspan="4">מה שונה בנתונים</th></tr>${diffF.join("")}` : `<tr><td colspan="4" style="color:var(--muted,#888)">עוד לא שינית נתונים – שנו משהו בטופס, וההשוואה מתעדכנת מיד</td></tr>`}</tbody></table>
      <div class="x-scn-btn" style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button type="button" class="x-small" data-xscn="${E(id)}">💾 המצב הנוכחי יהיה תרחיש א'</button><button type="button" class="x-small" data-xscndel="${E(id)}">✕ הסרת ההשוואה</button></div>`;
  }

  /* ---------- כלי ניהול (רק ישעיה) ---------- */
  const PATH_HE = {"/api/mail/state": "מייל – סימון / שיוך / משימה", "/api/mail/manual": "מייל ידני", "/api/mail/refresh": "רענון מיילים", "/api/store": "שמירת נתונים באתר",
    "/api/snooze": "תזכורת לחזור ללקוח", "/api/reminders": "לוח תזכורות", "/api/feedback": "פנייה חדשה", "/api/feedback/update": "טיפול בפנייה", "/api/mail/rules": "כללי מיילים",
    "/api/mail/block": "חסימת שולח", "/api/mail/public": "שולח גלוי לכולם", "/api/mail/accounts": "תיבות מייל", "/api/users": "משתמשים", "/api/auto/run": "בדיקה אוטומטית", "/api/watch": "מעקב דפים", "/api/auto/seen": "דף שהשתנה – נבדק"};
  const STORE_HE = {edits: "עריכות", guides: "מדריכים", news: "מה חדש / הודעה", kb: "מאגר ידע", employers: "מעסיקים", videos: "סרטונים", risktracks: "מסלולי ריסק", alerts: "התראות", templates: "תשובות מוכנות", assign: "שיוך אוטומטי", hprices: "מחירי ביטוח בריאות"};
  function auditDesc(x, subj) {
    const p = [];
    if (x.id && subj[x.id]) p.push(`"${subj[x.id]}"`);
    if (x.done !== undefined) p.push(/^(true|1)$/i.test(x.done) ? "✓ סומן בוצע" : "↺ בוטל בוצע");
    if (x.owner !== undefined) p.push(x.owner ? "שויך ל" + x.owner : "הוסר מטפל");
    if (x.keep !== undefined && /^(true|1)$/i.test(x.keep)) p.push("הוחזר לממתינים");
    if (x.task) p.push("משימה: " + x.task);
    if (x.until) p.push("להזכיר ב-" + x.until);
    if (x.name) p.push(STORE_HE[x.name] || x.name);
    if (x.op) p.push({add: "הוספה", del: "מחיקה", set: "קביעה", done: "סימון"}[x.op] || x.op);
    if (x.status) p.push("סטטוס: " + x.status);
    if (x.label) p.push(x.label);
    if (x.n !== undefined) p.push(`(${x.n} פריטים)`);
    return p.join(" · ");
  }
  let AUD = [];
  async function auditOpen() {
    const inn = box("📜 יומן פעולות", "<p>טוען…</p>");
    try { AUD = ((await getj("api/audit")).items || []).slice().reverse(); } catch (e) { inn.innerHTML = "<p>שגיאה בטעינה</p>"; return; }
    inn.innerHTML = `<div class="x-bar"><input id="xAudQ" placeholder="סינון לפי שם עובד או מילה" style="flex:1"><span class="x-muted">${AUD.length} פעולות אחרונות</span></div><div id="xAudT"></div>
      <p class="x-muted">נרשמות פעולות של שינוי בלבד (סימון מיילים, שמירות, פניות). סיסמאות וקודים אף פעם לא נרשמים.</p>`;
    auditRows("");
  }
  function auditRows(q) {
    const subj = Object.fromEntries(mailItems().map(m => [m.id, m.subject]));
    const rows = AUD.map(x => [x, PATH_HE[x.path] || x.path, auditDesc(x, subj)])
      .filter(([x, a, d]) => !q || (x.who + " " + a + " " + d).includes(q)).slice(0, 400);
    $("#xAudT").innerHTML = rows.length ? `<table><thead><tr><th>מתי</th><th>מי</th><th>מה</th><th>פרטים</th></tr></thead><tbody>${rows.map(([x, a, d]) =>
      `<tr><td style="white-space:nowrap">${E(x.ts)}</td><td>${E(x.who)}</td><td>${E(a)}</td><td>${E(d)}</td></tr>`).join("")}</tbody></table>` : "<p>אין פעולות</p>";
  }
  async function linksOpen() {
    let sec = $("#s-portals");
    if (!sec || !$('a[href^="http"]', sec)) { if (typeof navigateSect === "function") navigateSect("portals"); await new Promise(r => setTimeout(r, 500)); sec = $("#s-portals"); }
    const links = sec ? [...new Map($$('a[href^="http"]', sec).map(a => [a.href, (a.textContent || "").trim().slice(0, 80) || a.href])).entries()] : [];
    const inn = box("🔗 בדיקת קישורים בעמוד הפורטלים", links.length ? `<p>בודק ${links.length} קישורים… (עד דקה)</p>` : "<p>לא נמצאו קישורים בעמוד הפורטלים.</p>");
    if (!links.length) return;
    let res;
    try { res = (await post("api/linkcheck", {urls: links.map(l => l[0])})).items || {}; } catch (e) { inn.innerHTML = "<p>שגיאה בבדיקה</p>"; return; }
    const nf = links.filter(([u]) => res[u] && res[u].why === "חסום בנטפרי");
    const bad = links.filter(([u]) => res[u] && !res[u].ok && res[u].why !== "חסום בנטפרי");
    const tbl = (arr, why) => `<table><thead><tr><th>הקישור</th><th>כתובת</th><th>${why}</th></tr></thead><tbody>${arr.map(([u, t]) =>
      `<tr><td>${E(t)}</td><td dir="ltr" style="word-break:break-all"><a class="x-lnk" href="${E(u)}" target="_blank" rel="noopener">${E(u)}</a></td><td>${E(res[u].why || ("קוד " + res[u].code))}</td></tr>`).join("")}</tbody></table>`;
    inn.innerHTML = `<p><b class="x-bk-ok">✓ ${links.length - bad.length - nf.length} תקינים</b> · <b class="${bad.length ? "x-bk-bad" : "x-bk-ok"}">${bad.length} לא עונים / שבורים</b>${nf.length ? ` · ${nf.length} חסומים בנטפרי` : ""}</p>
      ${bad.length ? `<h4>❌ לבדוק ולתקן</h4>${tbl(bad, "מה קרה")}<p class="x-muted">"קוד 404" = הדף לא קיים יותר. URLError / timeout = האתר לא ענה – כדאי לנסות לפתוח ידנית לפני שמתקנים.</p>` : ""}
      ${nf.length ? `<h4>🛡️ חסומים בנטפרי (לא בהכרח שבורים)</h4>${tbl(nf, "")}` : ""}`;
  }
  let AS = [];
  function assignOpen(keep) {
    const reps = (typeof MAILS !== "undefined" && MAILS.data && MAILS.data.reps) || ["ישעיה"];
    if (!keep) AS = JSON.parse(JSON.stringify((typeof STORE !== "undefined" && STORE.assign) || []));
    const W = [["both", "שולח / נושא / תוכן"], ["from", "שולח בלבד"], ["subject", "נושא בלבד"]];
    const row = (r, i) => `<tr><td><input data-xas="${i}|text" value="${E(r.text || "")}" maxlength="80" placeholder="למשל: harel.co.il או תביעה" style="width:100%"></td>
      <td><select data-xas="${i}|where">${W.map(([v, t]) => `<option value="${v}"${(r.where || "both") === v ? " selected" : ""}>${t}</option>`).join("")}</select></td>
      <td><select data-xas="${i}|owner"><option value="">בחירת נציג</option>${[...new Set([...reps, r.owner].filter(Boolean))].map(n => `<option${r.owner === n ? " selected" : ""}>${E(n)}</option>`).join("")}</select></td>
      <td><button type="button" class="x-small" data-xasdel="${i}" title="מחיקת הכלל">✕</button></td></tr>`;
    box("🧭 שיוך אוטומטי לנציגים", `<p class="x-muted">מייל בלי מטפל שמכיל את הטקסט – משויך אוטומטית לנציג. הכלל הראשון שמתאים קובע. מי שבוחר מטפל ידנית – הבחירה שלו קובעת.</p>
      <table><thead><tr><th>אם מופיע</th><th>איפה מחפשים</th><th>הנציג</th><th></th></tr></thead><tbody>${AS.map(row).join("") || `<tr><td colspan="4" class="x-muted">אין עדיין כללים</td></tr>`}</tbody></table>
      <div class="x-bar"><button type="button" class="x-small" data-xasadd>➕ כלל חדש</button><span style="flex:1"></span><button type="button" class="x-small" data-xassave>💾 שמירה</button></div>
      ${assignSuggest()}`);
  }
  /* הצעות לכללים: השולחים (או הדומיינים) עם הכי הרבה מיילים ממתינים בלי מטפל */
  function assignSuggest() {
    const items = mailItems();
    if (!items.length) return `<p class="x-muted">💡 פתחו פעם אחת את "מיילים לטיפול" – ואז יופיעו כאן הצעות לכללים.</p>`;
    const pub = /^(gmail|googlemail|walla|yahoo|hotmail|outlook|live|icloud|012|netvision|bezeqint|zahav|013net|smile)\./i;
    const handled = typeof mHandled === "function" ? mHandled : (m => !!m.done), cnt = {};
    items.filter(m => !m.owner && !handled(m) && !m.auto && m.from && !m.manual).forEach(m => {
      const dom = (m.from.split("@")[1] || "").toLowerCase(), k = dom && !pub.test(dom) ? dom : m.from.toLowerCase();
      cnt[k] = (cnt[k] || 0) + 1;
    });
    const used = new Set(AS.map(r => String(r.text || "").toLowerCase()));
    const sug = Object.entries(cnt).filter(([k]) => !used.has(k)).sort((a, b) => b[1] - a[1]).slice(0, 12);
    return sug.length ? `<div style="margin-top:8px"><b>💡 הצעות</b> <span class="x-muted">– מאיפה מגיעים הכי הרבה מיילים ממתינים בלי מטפל. ➕ מוסיף כלל, ואז בוחרים נציג ושומרים:</span><div>${sug.map(([k, n]) =>
      `<span class="x-sug" dir="ltr">${E(k)} <b>(${n})</b><button type="button" class="x-small" data-xassug="${E(k)}" title="הוספת כלל">➕</button></span>`).join("")}</div></div>` : "";
  }
  async function assignSave() {
    if (typeof STORE === "undefined" || typeof saveStore !== "function") return;
    STORE.assign = AS.map(r => ({text: String(r.text || "").trim(), where: r.where || "both", owner: r.owner || ""})).filter(r => r.text && r.owner);
    if (await saveStore("assign")) { boxClose(); if (typeof mReload === "function") mReload(); alert(`נשמר ✓ – ${STORE.assign.length} כללים. המיילים מתעדכנים.`); }
  }

  /* ===================== שלב 3 ===================== */
  /* 08/12/2026: "סיכום להיום" נוסף שנייה אחרי הפתיחה ודחף את כל עמוד הבית למטה. עכשיו מציגים מיד את המספרים
     מהפעם הקודמת (רק מספרים, בלי פרטי מיילים), והם מתעדכנים במקום בלי שהעמוד יזוז. */
  let SUM = null, sumAt = 0;
  try { const c = LS.get("xSumCache", null); if (c && c.day && (Date.now() - new Date(c.day + "T00:00:00")) < 3 * 864e5) SUM = {open: c.open, old: c.old, unassigned: c.unassigned, me: c.me, mine: Array.from({length: c.mineN || 0}, () => ({}))}; } catch (e) {}
  async function sumLoad(force) {
    if (!onServer) return null;
    if (!force && SUM && sumAt && Date.now() - sumAt < 60000) return SUM;
    try { const r = await getj("api/mail/summary"); if (r && Array.isArray(r.mine)) { SUM = r; sumAt = Date.now();
      try { LS.set("xSumCache", {day: ymd(new Date()), open: r.open, old: r.old, unassigned: r.unassigned, me: r.me, mineN: r.mine.length}); } catch (e) {} } } catch (e) {}
    try { mineBadge(); morningRender(); } catch (e) {}
    return SUM;
  }
  const meName = () => (SUM && SUM.me) || (typeof ME !== "undefined" && ME.name) || "";
  let toastT = 0;
  function toast(msg, btn, fn) {
    const old = $("#xToast"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", `<div id="xToast" role="status"><span>${E(msg)}</span>${btn ? `<button type="button" data-xtoastgo>${E(btn)}</button>` : ""}<button type="button" data-xtoastx style="background:transparent;color:#fff">✕</button></div>`);
    toast.fn = fn || null; clearTimeout(toastT); toastT = setTimeout(() => { const t = $("#xToast"); if (t) t.remove(); }, btn ? 15000 : 6000);
  }
  /* מעבר למיילים עם סינון מסוים */
  function mailWith(f) {
    if (typeof MAILS === "undefined") return;
    boxClose();
    Object.assign(MAILS, {q: "", from: "", days: 0, owner: "", wait: false, att: false, acct: "", page: 0, open: ""}, f);
    if (typeof mSaveFilt === "function") mSaveFilt();
    if (curSect() !== "mail" && typeof navigateSect === "function") navigateSect("mail"); else if (typeof renderSections === "function") renderSections();
  }

  /* ---------- 📋 המשימות שלי ---------- */
  function mineBadge() {
    const b = $("#xMineBtn"), n = $("#xMineN"); if (!b) return;
    b.hidden = !on("myTasks") || !onServer;
    const due = snzList().filter(s => s.by === meName() && snzDue(s)).length, k = SUM ? SUM.mine.length + due : 0;
    n.hidden = !k; n.textContent = k;
  }
  async function mineOpen() {
    const inn = box("📋 המשימות שלי", "<p>טוען…</p>");
    await sumLoad(true); await snzLoad();
    if (!SUM) { inn.innerHTML = "<p>לא ניתן לטעון – האם השרת פועל?</p>"; return; }
    const me = meName(), snz = snzList().filter(s => s.by === me).sort((a, b) => snzDate(a) - snzDate(b));
    const subj = Object.fromEntries(SUM.mine.map(m => [m.id, m.subject]));
    inn.innerHTML = `<p class="x-muted">${E(me)} · מה שמשויך אליך ועוד לא טופל. לחיצה על נושא פותחת אותו.</p>
      <h4 style="margin:10px 0 4px">✉️ מיילים ושיחות פתוחים שלי (${SUM.mine.length})</h4>
      ${SUM.mine.length ? `<table><thead><tr><th>מתי</th><th>מאת</th><th>נושא</th><th>מה לעשות</th></tr></thead><tbody>${SUM.mine.map(m => `<tr>
        <td style="white-space:nowrap">${E(fmtTs(m.ts))}</td><td>${E(m.fromName || m.from || "")}</td>
        <td><button type="button" class="x-lnk" data-xopenmail="${E(m.id)}">${E(m.subject || "(בלי נושא)")}</button>${m.autoOwner ? ' <small class="x-muted">(שויך אוטומטית)</small>' : ""}</td>
        <td>${E(m.task || m.note || "")}</td></tr>`).join("")}</tbody></table>
        <button type="button" class="x-small" data-xmailowner="${E(me)}">לרשימת המיילים שלי ←</button>` : `<p>אין מיילים פתוחים שמשויכים אליך 👍</p>`}
      <h4 style="margin:14px 0 4px">⏰ תזכורות שקבעתי (${snz.length})</h4>
      ${snz.length ? `<table><thead><tr><th>מתי</th><th>המייל</th><th>הערה</th></tr></thead><tbody>${snz.map(s => `<tr${snzDue(s) ? ' style="background:#fff6e6"' : ""}>
        <td>${snzDue(s) ? "🔔 " : ""}${E(snzFmt(s))}</td><td><button type="button" class="x-lnk" data-xopenmail="${E(s.id)}">${E(s.subject || subj[s.id] || "(בלי נושא)")}</button></td><td>${E(s.note || "")}</td></tr>`).join("")}</tbody></table>` : "<p class='x-muted'>אין תזכורות</p>"}`;
  }

  /* ---------- ☀️ סיכום בוקר (עמוד הבית) ---------- */
  function morningRender() {
    const old = $("#xMorning");
    const hi = $("#s-home .home-hi");
    if (!on("morning") || curSect() !== "home" || !hi || !SUM || LS.get("xMornX", "") === ymd(new Date())) { if (old) old.remove(); return; }
    const me = meName(), today = snzList().filter(s => snzDate(s) <= new Date(new Date().setHours(23, 59, 59)) && (s.by === me || isAdmin()));
    /* 15/12/2026: "מה מחכה לי היום" – ארבעה מספרים בלבד (בלי כפילות), ומתחת: המיילים שמשויכים אליי.
       "בלי מטפל" מוצג כשורה קטנה – ורק כשהוא שונה מ"ממתינים" (כשאף מייל לא שויך זה אותו מספר פעמיים) */
    const st = (n, t, act, warn) => `<button type="button" class="x-stat${warn && n ? " warn" : ""}" data-xmorn="${act}"><b>${n}</b><small>${t}</small></button>`;
    const mine = SUM.mine.filter(m => m && m.id).slice(0, 5);
    const list = mine.length ? `<ul class="x-mlist">${mine.map(m => `<li><button type="button" class="x-lnk" data-xopenmail="${E(m.id)}"><b>${E(m.fromName || m.from || "")}</b><span>${E(m.subject || "(בלי נושא)")}</span></button><small>${E(fmtTs(m.ts))}</small></li>`).join("")}</ul>
        ${SUM.mine.length > mine.length ? `<button type="button" class="x-small" data-xmorn="mine">כל ה-${SUM.mine.length} שלי ←</button>` : ""}`
      : `<p class="x-mnone">אין מיילים פתוחים שמשויכים אליך 👍</p>`;
    const html = `<div id="xMorning"><button type="button" class="x-mx" data-xmornx title="להסתיר עד מחר" aria-label="להסתיר עד מחר">✕</button><h3 class="x-mh">מה מחכה לי היום</h3>
      <div class="x-mrow">${st(SUM.mine.length, "שלי", "mine")}${st(today.length, "תזכורות להיום", "snz", true)}${st(SUM.open, "ממתינים במשרד", "open")}${st(SUM.old, "מחכים 3+ ימים", "old", true)}</div>
      ${list}
      <small class="x-mfoot">${SUM.unassigned && SUM.unassigned !== SUM.open ? `<button type="button" class="x-lnk" data-xmorn="unassigned">${SUM.unassigned} בלי מטפל</button> · ` : ""}לחיצה על מספר פותחת את הרשימה. לא כולל מיילים אוטומטיים.</small></div>`;
    if (old) old.outerHTML = html; else hi.insertAdjacentHTML("afterend", html);
  }

  /* ---------- ↩️ תשובה מהירה ---------- */
  function qrButtons() {
    $$(".x-qrbtn").forEach(b => b.remove());
    if (!on("quickReply") || curSect() !== "mail") return;
    $$("article.m-row.open").forEach(row => {
      const g = $('.m-foot a.m-btn[href*="mail.google"]', row); if (!g) return;
      g.insertAdjacentHTML("afterend", `<button type="button" class="m-btn x-qrbtn" data-xqr="${E(rowId(row))}" title="נוסח מוכן: מועתק, וה-Gmail נפתח על המייל">↩️ תשובה מהירה</button>`);
    });
  }
  function qrPop(btn) {
    const old = $("#xQrPop"); if (old) { old.remove(); if (old.dataset.id === btn.dataset.xqr) return; }
    const list = ((typeof STORE !== "undefined" && STORE.templates) || []).map(t => [t.title, t.text]);
    const all = list.length ? list : TPL_DEMO;
    document.body.insertAdjacentHTML("beforeend", `<div id="xQrPop" data-id="${E(btn.dataset.xqr)}"><b>↩️ בוחרים נוסח</b>
      ${all.map((t, i) => `<button type="button" class="x-qr" data-xqrpick="${i}"><b>${E(t[0])}</b><small>${E(t[1].replace(/\n/g, " "))}</small></button>`).join("")}
      <small style="color:var(--muted,#888)">הנוסח מועתק, ה-Gmail נפתח על המייל הזה – לוחצים "השב" ומדביקים (Ctrl+V).${list.length ? "" : " (אלה נוסחי דוגמה – מוסיפים נוסחים קבועים ב\"💬 תשובות מוכנות\")"}</small></div>`);
    const p = $("#xQrPop"), r = btn.getBoundingClientRect();
    p.style.top = Math.max(10, Math.min(r.bottom + 6, innerHeight - p.offsetHeight - 10)) + "px";
    p.style.left = Math.max(10, Math.min(r.left, innerWidth - p.offsetWidth - 10)) + "px";
    qrPop.all = all;
  }
  async function qrPick(i) {
    const p = $("#xQrPop"); if (!p) return;
    const id = p.dataset.id, m = mailItems().find(x => x.id === id) || {}, t = (qrPop.all || [])[i]; if (!t) return;
    // פנייה בשם – רק כשזה נראה כמו שם של אדם (2–3 מילים, בלי מקף / מספרים / שם של חברה או מערכת)
    const raw = (m.fromName || "").split(/[<("|]/)[0].trim(), words = raw.split(/\s+/).filter(Boolean);
    const nm = raw && !/[@\d\-–_]/.test(raw) && words.length >= 2 && words.length <= 3 &&
      !/ביטוח|בע"?מ|חברה|חברת|מערכת|שירות|סוכנות|משרד|בנק|קופ|פנסי|גמל|מגדל|הראל|כלל|הפניקס|מנורה|איילון|noreply|no-reply|info|admin/i.test(raw) ? raw : "";
    const txt = nm ? t[1].replace(/^שלום,?/, `שלום ${nm},`) : t[1];
    const row = $$("article.m-row.open").find(r => rowId(r) === id), g = row && $('a.m-btn[href*="mail.google"]', row);
    p.remove();
    let ok = true; try { await navigator.clipboard.writeText(txt); } catch (e) { ok = false; }
    if (g) window.open(g.href, "_blank", "noopener");
    if (ok) toast("📋 הנוסח הועתק. ב-Gmail לוחצים \"השב\" ומדביקים (Ctrl+V)."); else prompt("העתיקו (Ctrl+C) ואז הדביקו ב-Gmail:", txt);
  }

  /* ---------- ⭐ תצוגות שמורות במיילים ---------- */
  const VIEW_KEYS = ["acct", "st", "days", "owner", "from", "wait", "att", "hideAuto", "q"];
  function viewsBar() {
    const old = $("#xViews");
    const bar = $("#s-mail .m-bar");
    // "מחכים 3+ ימים" מסיכום הבוקר – אפשרות שאין ברשימה המקורית, כדי שהבחירה תוצג נכון
    const ds = $('#s-mail select[data-mf="days"]');
    if (ds && typeof MAILS !== "undefined" && +MAILS.days === -3 && !$('option[value="-3"]', ds)) { ds.insertAdjacentHTML("beforeend", '<option value="-3">ישנים מ-3 ימים</option>'); ds.value = "-3"; }
    if (!on("views") || curSect() !== "mail" || !bar) { if (old) old.remove(); return; }
    const vs = LS.get("xViews", []);
    const html = `<div id="xViews"><button type="button" class="x-small" data-xviewme title="רק המיילים הפתוחים שמשויכים אליך">👤 שלי</button><b>⭐ תצוגות שמורות:</b>${vs.map((v, i) => `<span class="x-vw"><button type="button" data-xview="${i}" title="פתיחת התצוגה">${E(v.n)}</button><button type="button" data-xviewdel="${i}" title="מחיקה">✕</button></span>`).join("") || '<span style="color:var(--muted,#888)">עדיין אין</span>'}
      <button type="button" class="x-small" data-xviewadd title="שומר את הסינונים שבחרת עכשיו">➕ שמירת הסינון הנוכחי</button></div>`;
    if (old) old.outerHTML = html; else bar.insertAdjacentHTML("afterend", html);
  }

  /* ---------- 🔔 התראות ---------- */
  const canNotif = () => "Notification" in window && window.isSecureContext;
  function notifyOne(title, body, id) {
    if (canNotif() && Notification.permission === "granted") {
      try { const n = new Notification(title, {body, tag: id || title}); n.onclick = () => { focus(); if (id) openMail(id); n.close(); }; return; } catch (e) {}
    }
    toast(`${title} – ${body}`, id ? "פתיחה" : "", id ? () => openMail(id) : null);
  }
  /* silent = הבדיקה הראשונה אחרי פתיחת האתר: רק רושמים מה כבר קיים, בלי לקפוץ (לבקשת ישעיה, 20/11 –
     "שלא יקפוץ בכלל ויפתח יפה"). מה שכבר מחכה מופיע ממילא במונה "📋 המשימות שלי" ובכפתור התזכורות.
     התראות קופצות רק על מה שמגיע בזמן שהאתר פתוח. */
  async function notifyTick(silent) {
    if (!on("notify") || !onServer) return;
    await sumLoad(true); if (!SUM) return;
    const seen = LS.get("xSeenMine", null), ids = SUM.mine.map(m => m.id);
    if (seen && !silent) {
      const nw = SUM.mine.filter(m => !seen.includes(m.id));
      if (nw.length === 1) notifyOne("✉️ מייל חדש שויך אליך", nw[0].subject || "", nw[0].id);
      else if (nw.length > 1) notifyOne(`✉️ ${nw.length} מיילים חדשים שויכו אליך`, nw.slice(0, 3).map(m => m.subject).join(" · "), "");
    }
    LS.set("xSeenMine", [...new Set([...(seen || []), ...ids])].slice(-1500));
    await snzLoad();
    const done = LS.get("xSnzNotified", []), me = meName();
    snzList().filter(s => s.by === me && snzDue(s) && !done.includes(s.id + s.until)).forEach(s => { if (!silent) notifyOne("⏰ הגיע הזמן לחזור ללקוח", s.subject || s.note || "", s.id); done.push(s.id + s.until); });
    LS.set("xSnzNotified", done.slice(-500));
  }

  /* ---------- 📊 גרף פעילות (בדוח השבועי) ---------- */
  async function chartInto(el) {
    if (!on("chart") || !el) return;
    el.innerHTML = '<p class="x-muted">טוען גרף…</p>';
    await sumLoad(true);
    const days = [];
    for (let k = 29; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); days.push(ymd(d)); }
    const map = Object.fromEntries(((SUM && SUM.daily) || []).map(([d, a, b]) => [d, [a, b]]));
    const rows = days.map(d => [d, ...(map[d] || [0, 0])]), max = Math.max(1, ...rows.map(r => Math.max(r[1], r[2])));
    const W = 720, H = 190, pb = 22, bw = W / rows.length, sc = (H - pb - 14) / max;
    const bars = rows.map(([d, a, b], i) => {
      const x = W - (i + 1) * bw, dd = new Date(d + "T12:00"), wk = dd.getDay();
      return `<g><title>${dd.toLocaleDateString("he-IL", {weekday: "short", day: "numeric", month: "numeric"})}: נכנסו ${a}, סומנו בוצע ${b}</title>
        <rect x="${(x + bw * 0.12).toFixed(1)}" y="${(H - pb - a * sc).toFixed(1)}" width="${(bw * 0.36).toFixed(1)}" height="${(a * sc).toFixed(1)}" fill="#7a95b8" rx="1.5"/>
        <rect x="${(x + bw * 0.5).toFixed(1)}" y="${(H - pb - b * sc).toFixed(1)}" width="${(bw * 0.36).toFixed(1)}" height="${(b * sc).toFixed(1)}" fill="#3f9a63" rx="1.5"/>
        ${wk === 0 ? `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 6}" font-size="10" text-anchor="middle" fill="#888">${dd.getDate()}/${dd.getMonth() + 1}</text>` : ""}</g>`;
    }).join("");
    const tot = rows.reduce((s, r) => [s[0] + r[1], s[1] + r[2]], [0, 0]);
    el.innerHTML = `<h4 style="margin:14px 0 2px">📊 30 הימים האחרונים</h4>
      <div class="x-leg"><span><i style="background:#7a95b8"></i>נכנסו (${tot[0]})</span><span><i style="background:#3f9a63"></i>סומנו "בוצע" (${tot[1]})</span><span>· תאריך = יום ראשון · מעבר עם העכבר על עמודה מראה את המספרים</span></div>
      <div class="x-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="מיילים שנכנסו וסומנו בוצע בכל יום"><line x1="0" x2="${W}" y1="${H - pb}" y2="${H - pb}" stroke="#ccc"/>${bars}</svg></div>
      <p class="x-muted">לא כולל מיילים אוטומטיים. "סומנו בוצע" = סימון ידני בלבד (לא כולל "ענינו" מ-Gmail).</p>`;
  }

  /* ---------- 📞 רישום שיחת טלפון ---------- */
  async function callOpen() {
    await sumLoad();
    const reps = (SUM && SUM.reps) || (typeof MAILS !== "undefined" && MAILS.data && MAILS.data.reps) || [meName()];
    box("📞 רישום שיחת טלפון", `<div class="x-form">
      <label>שם הלקוח / ת"ז<input id="xCallWho" maxlength="60" placeholder="למשל: משה כהן או 012345678"></label>
      <label>טלפון<input id="xCallTel" maxlength="20" dir="ltr" placeholder="050-0000000"></label>
      <label class="full">נושא השיחה<input id="xCallSubj" maxlength="150" placeholder="למשל: שאל על החזר בקשה לבדיקה"></label>
      <label class="full">מה ביקש / פרטים<textarea id="xCallNote" rows="3" maxlength="300"></textarea></label>
      <label>מה לעשות<input id="xCallTask" maxlength="200" placeholder="למשל: לחזור אליו עד מחר"></label>
      <label>מי מטפל<select id="xCallOwner"><option value="">—</option>${reps.map(r => `<option${r === meName() ? " selected" : ""}>${E(r)}</option>`).join("")}</select></label>
    </div><div class="x-bar" style="justify-content:flex-end;margin-top:10px"><button type="button" class="x-small" data-xcallsave>💾 שמירה – נכנס למיילים לטיפול</button></div>
    <p class="x-muted">השיחה נרשמת ברשימת "מיילים לטיפול" (מסומנת ✍️ ידני), עם המטפל והמשימה, ומופיעה בכרטיס הלקוח ובחיפוש.</p>`);
    setTimeout(() => { const i = $("#xCallWho"); if (i) i.focus(); }, 30);
  }
  async function callSave() {
    const v = id => (($("#" + id) || {}).value || "").trim();
    const who = v("xCallWho"), tel = v("xCallTel"), subj = v("xCallSubj");
    if (!who && !tel) { alert("צריך לכתוב לפחות שם או טלפון"); return; }
    const r = await post("api/mail/manual", {from: [who, tel].filter(Boolean).join(" · ").slice(0, 80), subject: "📞 שיחה: " + (subj || "שיחת טלפון"),
      note: v("xCallNote"), task: v("xCallTask"), owner: v("xCallOwner")});
    if (r.error) { alert(r.error); return; }
    boxClose(); toast("📞 השיחה נרשמה – מופיעה במיילים לטיפול");
    if (typeof mReload === "function" && typeof MAILS !== "undefined" && MAILS.data) mReload().then(() => { if (curSect() === "mail" && typeof renderSections === "function") renderSections(); });
    sumLoad(true);
  }

  /* ===================== שלב 4 ===================== */
  /* ---------- 🧰 תפריט כלים מרוכז ---------- */
  const MENU_IDS = ["xCardBtn", "xCallBtn", "xBookBtn", "xWideBtn", "xFeatBtn"];
  function compactHeader() {
    if (!tools) return;
    let wrap = $("#xTmenu");
    if (on("compactHeader")) {
      if (!wrap) {
        tools.insertAdjacentHTML("beforeend", `<span class="x-tmenu" id="xTmenu"><button class="theme-btn" type="button" id="xToolsBtn" aria-haspopup="true" aria-expanded="false" title="כלים ותוספות">🧰 כלים ▾</button><div id="xToolsDrop" role="menu" hidden></div></span>`);
        wrap = $("#xTmenu");
      }
      const drop = $("#xToolsDrop");
      MENU_IDS.forEach(id => { const el = document.getElementById(id); if (el && el.parentElement !== drop) drop.appendChild(el); });
    } else if (wrap) {
      MENU_IDS.forEach(id => { const el = document.getElementById(id); if (el) tools.insertBefore(el, wrap); });
      wrap.remove();
    }
  }
  function toolsDrop(show) {
    const d = $("#xToolsDrop"), b = $("#xToolsBtn"); if (!d) return;
    d.hidden = show === undefined ? !d.hidden : !show;
    if (b) b.setAttribute("aria-expanded", String(!d.hidden));
  }

  /* ---------- ☑️ כמה מיילים בבת אחת ---------- */
  const SEL = new Set();
  const nowHe = () => new Date().toLocaleString("he-IL", {day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"});
  function bulkDecorate() {
    $$(".x-sel").forEach(x => x.remove());
    $$("article.m-row.x-picked").forEach(r => r.classList.remove("x-picked"));
    if (!on("bulk") || curSect() !== "mail") { SEL.clear(); bulkBar(); return; }
    $$("article.m-row").forEach(row => {
      const id = rowId(row), top = $(".m-top", row); if (!id || !top) return;
      top.insertAdjacentHTML("afterbegin", `<input type="checkbox" class="x-sel" data-xsel="${E(id)}" title="בחירה – לפעולה על כמה מיילים יחד" aria-label="בחירת המייל"${SEL.has(id) ? " checked" : ""}>`);
      row.classList.toggle("x-picked", SEL.has(id));
    });
    bulkBar();
  }
  function bulkBar() {
    const b = $("#xBulk");
    if (!SEL.size || !on("bulk") || curSect() !== "mail") { if (b) b.remove(); return; }
    const reps = (typeof MAILS !== "undefined" && MAILS.data && MAILS.data.reps) || (SUM && SUM.reps) || [];
    const html = `<b>☑️ נבחרו ${SEL.size}</b><button type="button" class="go" data-xbulk="done">✓ בוצע לכולם</button>
      <select data-xbulkown aria-label="שיוך לנציג"><option value="">👤 שיוך ל…</option>${reps.map(r => `<option>${E(r)}</option>`).join("")}<option value="-">הסרת המטפל</option></select>
      <button type="button" class="ghost" data-xbulk="snz">⏰ להזכיר מחר</button><button type="button" class="ghost" data-xbulk="page">☑️ כל העמוד</button><button type="button" class="ghost" data-xbulk="clear">✕ ניקוי הבחירה</button>`;
    if (b) b.innerHTML = html; else document.body.insertAdjacentHTML("beforeend", `<div id="xBulk" role="toolbar" aria-label="פעולה על המיילים שנבחרו">${html}</div>`);
  }
  async function bulkDo(kind, val) {
    if (kind === "page") { $$("article.m-row").forEach(r => { const id = rowId(r); if (id) SEL.add(id); }); bulkDecorate(); return; }
    if (kind === "clear") { SEL.clear(); bulkDecorate(); return; }
    const ids = [...SEL]; if (!ids.length) return;
    if (kind === "done" && ids.length > 3 && !confirm(`לסמן ${ids.length} מיילים כ"בוצע"?`)) return;
    const b = $("#xBulk"); if (b) b.innerHTML = `<b>⏳ מעדכן ${ids.length} מיילים…</b>`;
    let ok = 0;
    for (const id of ids) {
      const m = mailItems().find(x => x.id === id) || {};
      if (kind === "snz") {
        const d = new Date(); d.setDate(d.getDate() + 1); if (d.getDay() === 6) d.setDate(d.getDate() + 1);
        const r = await post("api/snooze", {op: "set", id, until: ymd(d) + " 09:00", subject: m.subject || ""}).catch(() => ({}));
        if (r.items) { SNZ = r.items; ok++; }
        continue;
      }
      const f = kind === "done" ? {done: true} : {owner: val === "-" ? "" : val};
      const r = await post("api/mail/state", Object.assign({id}, f)).catch(() => ({error: 1}));
      if (!r.error) { ok++; Object.assign(m, f, kind === "done" ? {doneBy: meName(), doneAt: nowHe()} : {}, kind === "owner" ? {autoOwner: 0} : {}); }
    }
    SEL.clear();
    if (typeof renderSections === "function") renderSections();
    const what = kind === "done" ? "סומנו בוצע" : kind === "snz" ? "יוזכרו מחר ב-09:00" : val === "-" ? "הוסר מהם המטפל" : `שויכו ל${val}`;
    toast(`✓ ${ok} מיילים ${what}${ok < ids.length ? ` (${ids.length - ok} נכשלו)` : ""}`, kind === "done" ? "↺ ביטול" : "", kind === "done" ? async () => {
      for (const id of ids) { await post("api/mail/state", {id, done: false}).catch(() => {}); const m = mailItems().find(x => x.id === id); if (m) Object.assign(m, {done: false, doneBy: "", doneAt: ""}); }
      if (typeof renderSections === "function") renderSections(); toast("↺ בוטל – המיילים חזרו לממתינים");
    } : null);
  }
  /* תיבת הסימון יושבת בתוך שורת המייל – שלא תפתח את המייל */
  document.addEventListener("click", e => {
    const s = e.target.closest(".x-sel"); if (!s) return;
    e.stopPropagation();
    s.checked ? SEL.add(s.dataset.xsel) : SEL.delete(s.dataset.xsel);
    const row = s.closest("article.m-row"); if (row) row.classList.toggle("x-picked", s.checked);
    bulkBar();
  }, true);

  /* ---------- ↺ ביטול מהיר אחרי "בוצע" ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest('[data-mdone][data-v="1"]'); if (!b || !on("undoDone")) return;
    const id = b.dataset.mdone, m = mailItems().find(x => x.id === id) || {};
    setTimeout(() => toast(`✓ סומן בוצע: ${(m.subject || "").slice(0, 60)}`, "↺ ביטול", async () => {
      if (typeof mailSet === "function") await mailSet(id, {done: false}); else await post("api/mail/state", {id, done: false});
      if (typeof renderSections === "function") renderSections();
    }), 250);
  }, true);

  /* ---------- ⌨️ קיצורי מקלדת ---------- */
  const KEYS = [
    [["Ctrl", "K"], "חיפוש בכל האתר"], [["Alt", "←"], "חזרה לשלב הקודם (גם כפתור החזרה בעכבר)"], [["Alt", "→"], "קדימה"],
    [["Alt", "H"], "עמוד הבית"], [["Alt", "M"], "מיילים לטיפול"], [["Alt", "L"], "המשימות שלי"], [["Alt", "K"], "כרטיס לקוח"], [["Alt", "T"], "רישום שיחת טלפון"],
    [["?"], "החלון הזה"], [["Esc"], "סגירת חלון / מייל פתוח / מצב הצגה"],
    [["↓", "↑"], "במייל פתוח: המייל הבא / הקודם"], [["E"], "במייל פתוח: סימון בוצע"]];
  function keysHelp() {
    box("⌨️ קיצורי מקלדת", `<table id="xKeys"><tbody>${KEYS.map(([k, t]) => `<tr><td style="white-space:nowrap" dir="ltr">${k.map(x => `<kbd>${E(x)}</kbd>`).join(k.length > 1 && k[0].length > 1 ? " + " : " ")}</td><td>${E(t)}</td></tr>`).join("")}</tbody></table>
      <p class="x-muted">הקיצורים עובדים בכל שפת מקלדת (גם בעברית). לא פועלים בזמן הקלדה בתיבת טקסט.</p>`);
  }
  function siteKey(e) {
    if (!on("shortcuts")) return false;
    const t = e.target || {};
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || "") || t.isContentEditable) return false;
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      const go = {KeyH: () => navigateSect("home"), KeyM: () => (typeof openMailTab === "function" ? openMailTab() : navigateSect("mail")),
        KeyL: () => on("myTasks") && mineOpen(), KeyK: () => on("clientCard") && cardOpen(), KeyT: () => on("calls") && callOpen()}[e.code];
      if (go) { go(); return true; }
      return false;
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "?" || (e.code === "Slash" && e.shiftKey))) { keysHelp(); return true; }
    return false;
  }

  /* ---------- 🧭 סרגל מסלול + חזרה לשלב הקודם ----------
     כל "מקום" = לשונית + מייל פתוח + חיפוש + חברה מסוננת + מיקום הגלילה.
     משתמשים בהיסטוריה של הדפדפן, כך שגם כפתור "חזרה" של הדפדפן / העכבר / Alt+← עושים אותו דבר. */
  const NAV = {list: [], i: 0, restoring: false, qTimer: 0};
  const navCur = () => ({s: curSect() || "home", m: curSect() === "mail" && typeof MAILS !== "undefined" ? (MAILS.open || "") : "",
    q: (($("#gq") || {}).value || "").trim(), co: typeof activeCo !== "undefined" ? (activeCo || "") : ""});
  const navKey = x => [x.s, x.m, x.q, x.co].join("|");
  function navLabel(x) {
    if (x.q) return `🔎 "${x.q.slice(0, 30)}"`;
    if (x.m) { const m = mailItems().find(y => y.id === x.m) || {}; return "✉️ " + ((m.subject || x.subj || "מייל").slice(0, 40)); }
    return sectTitle(x.s) + (x.co ? ` · ${x.co}` : "");
  }
  const navSave = () => SS.set("xNav", {list: NAV.list.slice(-60), i: Math.min(NAV.i, 59)});
  function navInit() {
    const st = SS.get("xNav", null), hs = history.state;
    if (st && hs && typeof hs.xn === "number" && st.list[hs.xn]) { NAV.list = st.list; NAV.i = hs.xn; }
    else { NAV.list = [Object.assign(navCur(), {y: scrollY})]; NAV.i = 0; try { history.replaceState({xn: 0}, ""); } catch (e) {} }
    navSave();
  }
  function navTrack() {
    if (!on("crumbs") || NAV.restoring || (NAV.hold && Date.now() < NAV.hold)) return;
    const c = navCur(), last = NAV.list[NAV.i];
    if (last && navKey(last) === navKey(c)) return;
    // הקלדה בחיפוש: לא שלב לכל אות – מעדכנים את אותו שלב עד שמפסיקים להקליד
    if (last && last.q && c.q && last.s === c.s && !c.m) { Object.assign(last, c); navSave(); navBar(); return; }
    if (c.m) { const m = mailItems().find(y => y.id === c.m); if (m) c.subj = m.subject; }
    c.y = 0;
    // המקום בעמוד שעוזבים – כפי שהיה רגע לפני הלחיצה (הגלילה האוטומטית של המעבר לא נחשבת)
    if (last && NAV.pre && Date.now() - NAV.pre.t < 4000) last.y = NAV.pre.y;
    NAV.pre = null;
    NAV.list = NAV.list.slice(0, NAV.i + 1); NAV.list.push(c);
    if (NAV.list.length > 60) NAV.list = NAV.list.slice(-60);
    NAV.i = NAV.list.length - 1;
    try { history.pushState({xn: NAV.i}, ""); } catch (e) {}
    navSave(); navBar();
  }
  function navRestore(i) {
    const x = NAV.list[i]; if (!x) return;
    NAV.restoring = true; NAV.i = i; navSave();
    try {
      if (x.s !== curSect() && typeof navigateSect === "function") navigateSect(x.s);
      const gq = $("#gq");
      if (gq && gq.value.trim() !== x.q) { gq.value = x.q; gq.dispatchEvent(new Event("input", {bubbles: true})); }
      if (typeof activeCo !== "undefined" && (activeCo || "") !== x.co) { activeCo = x.co; if (typeof renderSections === "function") renderSections(); }
      if (x.s === "mail" && typeof MAILS !== "undefined") {
        if (x.m && MAILS.open !== x.m && typeof mOpen === "function") {
          let n = 0;   // המיילים אולי עוד נטענים – מחכים להם (עד 10 שניות), ובינתיים לא רושמים שלב חדש
          NAV.hold = Date.now() + 11000;
          const t = setInterval(() => {
            n++;
            if (mailItems().some(m => m.id === x.m)) { clearInterval(t); if (MAILS.open !== x.m) mOpen(x.m); setTimeout(() => { scrollTo({top: x.y || 0}); NAV.hold = 0; }, 500); }
            else if (n > 40) { clearInterval(t); NAV.hold = 0; }
          }, 250);
        }
        else if (!x.m && MAILS.open) { MAILS.open = ""; if (typeof renderSections === "function") renderSections(); }
      }
    } catch (e) { console.error("nav restore", e); }
    // פעמיים: הגלילה החלקה של המעבר בין לשוניות עלולה עוד לרוץ בפעם הראשונה
    setTimeout(() => { scrollTo({top: x.y || 0, behavior: "instant"}); }, 350);
    setTimeout(() => { scrollTo({top: x.y || 0, behavior: "instant"}); NAV.restoring = false; navBar(); }, 800);
    navBar();
  }
  function navBar() {
    let bar = $("#xCrumbs");
    if (!on("crumbs")) { if (bar) bar.remove(); return; }
    const slot = $(".cobar") || $("#quickSlot"); if (!slot) return;   // בראש אזור התוכן – מעל סינון החברות
    if (!bar) { slot.insertAdjacentHTML("beforebegin", `<nav id="xCrumbs" aria-label="המסלול שלך באתר"></nav>`); bar = $("#xCrumbs"); }
    const tb = $(".titlebar"); bar.style.top = (tb && getComputedStyle(tb).position === "sticky" ? tb.offsetHeight + 4 : 4) + "px";
    const from = Math.max(0, NAV.i - 6), to = Math.min(NAV.list.length, NAV.i + 3);
    const crumbs = NAV.list.slice(from, to).map((x, k) => {
      const j = from + k, cls = j === NAV.i ? " cur" : j > NAV.i ? " fwd" : "";
      return `${k ? '<span class="x-sep">‹</span>' : ""}<button type="button" class="x-cr${cls}" data-xnavgo="${j}"${j === NAV.i ? ' aria-current="page"' : ""} title="${E(j === NAV.i ? "אתה כאן" : "חזרה לכאן")}">${E(navLabel(x))}</button>`;
    }).join("");
    bar.innerHTML = `<button type="button" class="x-nav" data-xnav="-1" title="חזרה לשלב הקודם (גם Alt+← או כפתור החזרה בעכבר)"${NAV.i ? "" : " disabled"}>→ חזרה</button>
      <span class="x-trail">${from ? '<span class="x-sep">…</span>' : ""}${crumbs}</span>
      <button type="button" class="x-nav" data-xnav="1" title="קדימה"${NAV.i < NAV.list.length - 1 ? "" : " disabled"}>←</button>`;
    /* רק גלילה הצידה בתוך פס המסלול. scrollIntoView גלל גם את כל העמוד – ואחרי "בוצע" / חסימה הרשימה קפצה לראש (22/11/2026) */
    const cur = $(".x-cr.cur", bar), tr = $(".x-trail", bar);
    if (cur && tr && tr.scrollWidth > tr.clientWidth) {
      const c = cur.getBoundingClientRect(), t = tr.getBoundingClientRect();
      if (c.left < t.left) tr.scrollLeft -= t.left - c.left;
      else if (c.right > t.right) tr.scrollLeft += c.right - t.right;
    }
  }
  addEventListener("popstate", e => {
    if (!on("crumbs") || !e.state || typeof e.state.xn !== "number") return;
    navRestore(e.state.xn);
  });
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => { if (!NAV.restoring) NAV.pre = {y: Math.round(scrollY), t: Date.now()}; }, true));
  let navScrollT = 0;
  addEventListener("scroll", () => {
    if (NAV.restoring || !NAV.list[NAV.i]) return;
    clearTimeout(navScrollT); navScrollT = setTimeout(() => { if (!NAV.restoring && NAV.list[NAV.i]) { NAV.list[NAV.i].y = Math.round(scrollY); navSave(); } }, 250);
  }, {passive: true});

  /* ---------- חלון התוספות ---------- */
  function featOpen() {
    featClose();
    const it = bannerItem();
    document.body.insertAdjacentHTML("beforeend", `<div id="xShade"></div><div id="xFeat" role="dialog" aria-label="תוספות">
      <h3>⚙️ תוספות לאתר</h3><p style="margin:0 0 8px;color:var(--muted,#777);font-size:.85rem">מסמנים מה להפעיל. הבחירה נשמרת במחשב הזה בלבד, וכל עובד בוחר לעצמו.</p>
      ${FEATS.map(f => `<label><input type="checkbox" data-xflag="${f[0]}"${on(f[0]) ? " checked" : ""}><span><b>${E(f[1])}</b><small>${E(f[2])}</small></span></label>`).join("")}
      ${!canNotif() ? `<p style="font-size:.8rem;color:var(--muted,#888);margin:8px 0 0">🔔 בחיבור הזה הדפדפן לא מאפשר התראות קופצות – ההתראות יופיעו כהודעה בתוך האתר.</p>`
        : Notification.permission === "default" ? `<p style="margin:8px 0 0"><button type="button" class="x-small" data-xnotifok>🔔 לאפשר התראות קופצות גם כשהאתר ברקע</button></p>`
        : Notification.permission === "denied" ? `<p style="font-size:.8rem;color:var(--muted,#888);margin:8px 0 0">🔔 ההתראות הקופצות נחסמו בדפדפן – ההתראות יופיעו כהודעה בתוך האתר.</p>` : ""}
      ${isAdmin() ? `<h4 style="margin:14px 0 4px">📢 הודעה לכל העובדים</h4>
        <textarea id="xBanTxt" rows="2" maxlength="300" placeholder="למשל: שימו לב – אתר מגדל לא עובד היום">${E(it ? it.text : "")}</textarea>
        <div style="display:flex;gap:8px"><button type="button" class="x-small" data-xban="set">📢 פרסום לכולם</button>${it ? `<button type="button" class="x-small" data-xban="del">הסרת ההודעה</button>` : ""}</div>
        <h4 style="margin:14px 0 4px">🛠 כלי ניהול</h4>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="x-small" data-xtool="audit">📜 יומן פעולות</button>
          <button type="button" class="x-small" data-xtool="assign">🧭 שיוך אוטומטי לנציגים</button>
          <button type="button" class="x-small" data-xtool="links">🔗 בדיקת קישורים שבורים בפורטלים</button></div>
        <p style="font-size:.78rem;color:var(--muted,#888)">↩️ ביטול מלא של כל השיפורים: בתיקיית האתר – "ביטול כל השיפורים - חזרה למצב הקודם.bat". הנתונים לא נפגעים.</p>` : ""}
      <div class="x-foot"><span><button type="button" class="x-small" data-xall="1">הפעלת הכול</button> <button type="button" class="x-small" data-xall="0">כיבוי הכול</button></span><button type="button" class="x-small" data-xfclose>סגירה</button></div></div>`);
  }
  function featClose() { ["#xFeat", "#xShade"].forEach(s => { const x = $(s); if (x) x.remove(); }); }

  /* ---------- הפעלה ---------- */
  function applyAll() {
    toolsInit();
    document.body.classList.toggle("x-sticky", on("toTop"));
    const tp = $("#xTop"); if (tp && !on("toTop")) tp.classList.remove("show");
    const wb = $("#xWideBtn"); if (wb) wb.hidden = !on("wide");
    const cdb = $("#xCardBtn"); if (cdb) cdb.hidden = !on("clientCard") || !onServer;
    const bkb = $("#xBookBtn"); if (bkb) bkb.hidden = !on("booklet");
    const clb = $("#xCallBtn"); if (clb) clb.hidden = !on("calls") || !onServer;
    try { compactHeader(); } catch (e) { console.error(e); }
    try { mineBadge(); } catch (e) {}
    try { snzHeader(); } catch (e) {}
    /* קיפול תפריט הצד לא נשמר בין רענונים – אחרת עובד יכול להיתקע בלי תפריט ובלי "עמוד הבית" */
    if (!applyAll.done) { applyAll.done = true; LS.set("xWide", false); }
    document.body.classList.toggle("x-wide", on("wide") && LS.get("xWide", false));
    afterRender();
    bannerRender(); offlineCheck(); healthCheck();
  }
  let rafPending = false;
  function afterRender() {
    rafPending = false;
    try { highlight(); } catch (e) { console.error(e); }
    try { coColors(); } catch (e) { console.error(e); }
    try { notes(); } catch (e) { console.error(e); }
    try { xlsButtons(); } catch (e) { console.error(e); }
    try { bannerRender(); } catch (e) { console.error(e); }
    try { tplBtn(); } catch (e) { console.error(e); }
    try { printHook(); } catch (e) { console.error(e); }
    try { snzDecorate(); snzHeader(); } catch (e) { console.error(e); }
    try { mailMarks(); secBtns(); } catch (e) { console.error(e); }
    try { cmpBar(); } catch (e) { console.error(e); }
    try { scnRender(); } catch (e) { console.error(e); }
    try { if (on("morning") && curSect() === "home" && !SUM) sumLoad(); morningRender(); } catch (e) { console.error(e); }
    try { qrButtons(); viewsBar(); mineBadge(); } catch (e) { console.error(e); }
    try { bulkDecorate(); } catch (e) { console.error(e); }
    try { navTrack(); navBar(); } catch (e) { console.error(e); }
  }
  /* גיבוי לניווט: לחיצה על כפתור של סעיף שאחריה הסעיף לא השתנה (הניווט של האתר לא הגיב –
     קרה שהאתר נפתח על לשונית פנימית והלחיצות "נבלעו") – מנסים שוב דרך navigateSect.
     לא נוגעים בלחיצות שעובדות, ולא בלחיצות שבתוך גיליונות (שם יש התנהגות אחרת בכוונה). */
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-sect],[data-nsgoto],[data-goto]");
    if (!el || e.target.closest("[data-menuopen],[data-nsopen]")) return;
    const want = el.dataset.sect || el.dataset.nsgoto || el.dataset.goto || "";
    if (!want || want === "mail" || want === "banks" || /^g-/.test(want)) return;   /* אלה פותחות גיליון בכוונה */
    setTimeout(() => {
      try {
        if (typeof activeSect !== "undefined" && activeSect !== want && typeof navigateSect === "function") navigateSect(want);
      } catch (err) { console.error("nav retry:", err); }
    }, 80);
  }, true);


  const ds = $("#dataSections");
  /* setTimeout ולא requestAnimationFrame – כדי שיעבוד גם כשהחלון ברקע (למשל רענון מיילים אוטומטי) */
  if (ds) new MutationObserver(() => { if (!rafPending) { rafPending = true; setTimeout(afterRender, 30); } }).observe(ds, {childList: true});

  document.addEventListener("click", async e => {
    const c = s => e.target.closest(s); let x;
    /* שלב 4 */
    if (c("#xToolsBtn")) { toolsDrop(); return; }
    if (!c("#xTmenu") && $("#xToolsDrop") && !$("#xToolsDrop").hidden) toolsDrop(false);
    else if (c("#xToolsDrop button")) setTimeout(() => toolsDrop(false), 0);
    if ((x = c("[data-xbulk]"))) { await bulkDo(x.dataset.xbulk); return; }
    if (c("[data-xviewme]")) { mailWith({st: "open", owner: meName()}); return; }
    if ((x = c("[data-xassug]"))) { AS.push({text: x.dataset.xassug, where: "from", owner: ""}); assignOpen(true); return; }
    /* שלב 3 */
    if (!c("#xQrPop") && !c("[data-xqr]") && $("#xQrPop")) $("#xQrPop").remove();
    if (c("[data-xtoastx]")) { const t = $("#xToast"); if (t) t.remove(); return; }
    if (c("[data-xtoastgo]")) { const t = $("#xToast"); if (t) t.remove(); if (toast.fn) toast.fn(); return; }
    if (c("#xMineBtn")) { mineOpen(); return; }
    if (c("#xCallBtn")) { callOpen(); return; }
    if (c("[data-xcallsave]")) { await callSave(); return; }
    if ((x = c("[data-xmailowner]"))) { mailWith({st: "open", owner: x.dataset.xmailowner}); return; }
    if (c("[data-xmornx]")) { LS.set("xMornX", ymd(new Date())); morningRender(); return; }
    if ((x = c("[data-xmorn]"))) {
      const k = x.dataset.xmorn;
      if (k === "mine") mineOpen(); else if (k === "snz") { await snzLoad(); snzListOpen(); }
      else mailWith({st: "open", hideAuto: true, owner: k === "unassigned" ? "-" : "", days: k === "old" ? -3 : 0});
      return;
    }
    if ((x = c("[data-xqr]"))) { qrPop(x); return; }
    if ((x = c("[data-xqrpick]"))) { await qrPick(+x.dataset.xqrpick); return; }
    if ((x = c("[data-xview]"))) { const v = LS.get("xViews", [])[+x.dataset.xview]; if (v) mailWith(v.f); return; }
    if ((x = c("[data-xviewdel]"))) { const vs = LS.get("xViews", []); if (confirm(`למחוק את התצוגה "${(vs[+x.dataset.xviewdel] || {}).n}"?`)) { vs.splice(+x.dataset.xviewdel, 1); LS.set("xViews", vs); viewsBar(); } return; }
    if (c("[data-xviewadd]")) {
      const n = (prompt("שם לתצוגה (למשל: הראל בלי מטפל):", "") || "").trim(); if (!n) return;
      const f = Object.fromEntries(VIEW_KEYS.map(k => [k, MAILS[k]]));
      LS.set("xViews", [...LS.get("xViews", []).filter(v => v.n !== n), {n: n.slice(0, 40), f}].slice(-15)); viewsBar(); return;
    }
    if (c("[data-xnotifok]")) { try { await Notification.requestPermission(); } catch (er) {} featOpen(); return; }
    if ((x = c("[data-xnav]"))) { if (!x.disabled) history.go(+x.dataset.xnav); return; }
    if ((x = c("[data-xnavgo]"))) { const d = +x.dataset.xnavgo - NAV.i; if (d) history.go(d); return; }
    /* שלב 2 */
    if (!c("#xSnzPop") && !c("[data-xsnz]") && $("#xSnzPop")) $("#xSnzPop").remove();
    if (c("[data-xboxclose]") || c("#xShade2")) { boxClose(); return; }
    if ((x = c("[data-xsnz]"))) { snzPop(x); return; }
    if ((x = c("[data-xsnzset]"))) { await snzSet(x.dataset.xsnzset); return; }
    if ((x = c("[data-xsnzdel]"))) { await snzDel(x.dataset.xsnzdel); return; }
    if (c("#xSnzBtn")) { await snzLoad(); snzListOpen(); return; }
    if ((x = c("[data-xopenmail]"))) { openMail(x.dataset.xopenmail); return; }
    if ((x = c("[data-xweek]"))) { weeklyOpen(+x.dataset.xweek || 0); return; }
    if (c("#xCardBtn")) { cardOpen(); return; }
    if (c("[data-xcardgo]")) { await cardSearch(); return; }
    if ((x = c("[data-xcmp]"))) {
      const v = x.dataset.xcmp; let sel = LS.get("xCmp", []);
      sel = !v ? [] : sel.includes(v) ? sel.filter(s => s !== v) : [...sel, v];
      LS.set("xCmp", sel); cmpBar(); return;
    }
    if (c("#xBookBtn")) { bookOpen(); return; }
    if (c("[data-xbkgo]")) { bookPrint(); return; }
    if ((x = c("[data-xscn]"))) { SS.set("xScn:" + x.dataset.xscn, scnSnap(x.dataset.xscn)); scnRender(); return; }
    if ((x = c("[data-xscndel]"))) { SS.set("xScn:" + x.dataset.xscndel, null); scnRender(); return; }
    if ((x = c("[data-xtool]"))) { featClose(); ({audit: auditOpen, links: linksOpen, assign: () => assignOpen(false)})[x.dataset.xtool](); return; }
    if (c("[data-xasadd]")) { AS.push({text: "", where: "both", owner: ""}); assignOpen(true); return; }
    if ((x = c("[data-xasdel]"))) { AS.splice(+x.dataset.xasdel, 1); assignOpen(true); return; }
    if (c("[data-xassave]")) { await assignSave(); return; }
    if (c("#xTop")) { scrollTo({top: 0, behavior: "smooth"}); return; }
    if (c("#xWideBtn")) { const v = !LS.get("xWide", false); LS.set("xWide", v); document.body.classList.toggle("x-wide", v); return; }
    if (c("#xSideBack")) { LS.set("xWide", false); document.body.classList.remove("x-wide"); return; }
    if (c("#xHealthBtn")) { await healthCheck(); healthPop(); return; }
    if (!c("#xHealthPop") && $("#xHealthPop")) $("#xHealthPop").remove();
    if ((x = c("[data-xgo]"))) { const p = $("#xHealthPop"); if (p) p.remove(); if (typeof navigateSect === "function") navigateSect(x.dataset.xgo); return; }
    if ((x = c("[data-xnote]"))) { const sec = $("#s-" + CSS.escape(x.dataset.xnote)); if (sec) { const ex = $(".x-note", sec); if (ex && !ex.querySelector("textarea").value) ex.remove(); else noteBox(sec, x.dataset.xnote, LS.get("xnote:" + x.dataset.xnote, "")).focus(); } return; }
    if ((x = c("[data-xxls]"))) { xlsDownload(x); return; }
    if ((x = c("[data-xbx]"))) { LS.set("xBannerX", x.dataset.xbx); bannerRender(); return; }
    if (c("#xFeatBtn")) { featOpen(); return; }
    if (c("#xShade") || c("[data-xfclose]")) { featClose(); return; }
    if ((x = c("[data-xall]"))) { FEATS.forEach(f => { FLAGS[f[0]] = x.dataset.xall === "1"; }); LS.set("xFlags", FLAGS); applyAll(); featOpen(); return; }
    if ((x = c("[data-xban]"))) {
      if (typeof STORE === "undefined" || typeof saveStore !== "function") return;
      const txt = (($("#xBanTxt") || {}).value || "").trim();
      STORE.news = (STORE.news || []).filter(n => !n.banner);
      if (x.dataset.xban === "set") {
        if (!txt) { alert("צריך לכתוב את ההודעה"); return; }
        const id = typeof rid === "function" ? rid() : Math.random().toString(36).slice(2, 10);
        STORE.news.push({id, ts: typeof nowStr === "function" ? nowStr() : new Date().toLocaleString("he-IL"), text: txt, banner: true});
      }
      if (await saveStore("news")) { LS.set("xBannerX", ""); bannerRender(); featOpen(); if (typeof renderSections === "function") renderSections(); }
      return;
    }
    if (c("#xTpl")) { if ($("#xTplBox")) $("#xTplBox").remove(); else tplRender(); return; }
    if (c("[data-xtclose]")) { $("#xTplBox").remove(); return; }
    if ((x = c("[data-xtcopy]"))) {
      const k = x.dataset.xtcopy, t = k[0] === "d" ? TPL_DEMO[+k.slice(1)][1] : ((STORE.templates || [])[+k.slice(1)] || {}).text || "";
      try { await navigator.clipboard.writeText(t); x.textContent = "✓ הועתק"; } catch (er) { prompt("העתיקו (Ctrl+C):", t); }
      setTimeout(() => { x.textContent = "📋 העתקה"; }, 1400); return;
    }
    if (c("[data-xtadd]")) {
      const title = ($("#xTplT").value || "").trim(), text = ($("#xTplX").value || "").trim();
      if (!title || !text) { alert("צריך למלא שם ונוסח"); return; }
      STORE.templates = [...(STORE.templates || []), {id: typeof rid === "function" ? rid() : Date.now().toString(36), title, text, by: (typeof ME !== "undefined" && ME.name) || ""}];
      if (await tplSave()) tplRender(); return;
    }
    if ((x = c("[data-xtdel]"))) {
      if (!confirm("למחוק את הנוסח הזה אצל כל המשרד?")) return;
      STORE.templates = (STORE.templates || []).filter(t => t.id !== x.dataset.xtdel);
      if (await tplSave()) tplRender(); return;
    }
  });
  document.addEventListener("change", e => {
    if (e.target.matches && e.target.matches("[data-xbulkown]")) { const v = e.target.value; if (v) bulkDo("owner", v); return; }
    const as = e.target.closest("[data-xas]");
    if (as) { const [i, k] = as.dataset.xas.split("|"); if (AS[+i]) AS[+i][k] = as.value; return; }
    if (e.target.closest("[data-cf]") && on("scenarios")) setTimeout(scnRender, 60);
    const f = e.target.closest("[data-xflag]");
    if (f) setFlag(f.dataset.xflag, f.checked);
  });
  document.addEventListener("input", e => {
    if (e.target.id === "xAudQ") { auditRows(e.target.value.trim()); return; }
    const as = e.target.closest("[data-xas]");
    if (as) { const [i, k] = as.dataset.xas.split("|"); if (AS[+i]) AS[+i][k] = as.value; return; }
    if (e.target.closest("[data-cf]") && on("scenarios")) setTimeout(scnRender, 60);
    const t = e.target.closest("[data-xnotetxt]");
    if (t) { LS.set("xnote:" + t.dataset.xnotetxt, t.value); const b = $(`[data-xnote="${CSS.escape(t.dataset.xnotetxt)}"]`); if (b) b.textContent = t.value ? "📝 הפתק שלי" : "📝 פתק"; }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.id === "xCardQ") { e.preventDefault(); cardSearch(); return; }
    if (e.key === "Escape" && ($("#xBox") || $("#xSnzPop"))) { boxClose(); const p = $("#xSnzPop"); if (p) p.remove(); return; }
    if (e.key === "Escape" && $("#xFeat")) { featClose(); return; }
    if (e.key === "Escape" && $("#xToolsDrop") && !$("#xToolsDrop").hidden) { toolsDrop(false); return; }
    if (mailKey(e) || siteKey(e)) e.preventDefault();
  });
  addEventListener("scroll", () => { const t = $("#xTop"); if (t) t.classList.toggle("show", on("toTop") && scrollY > 500); }, {passive: true});

  navInit();
  applyAll();
  addEventListener("resize", () => { try { navBar(); } catch (e) {} });
  setInterval(offlineCheck, 45000);
  setInterval(healthCheck, 5 * 60000);
  setInterval(() => { try { bannerRender(); } catch (e) {} }, 60000);
  setTimeout(() => { healthCheck(); bannerRender(); snzLoad(); }, 3000);
  /* נקרא מ-initOffice ברגע שידוע מי המשתמש – לפני שהדף מוצג, כדי שכפתורי הכותרת לא יופיעו/ייעלמו אחר כך */
  window.saiAfterMe = () => { try { healthCheck(); } catch (e) {} try { mineBadge(); } catch (e) {} };
  setInterval(snzLoad, 2 * 60000);       // תזכורות של עובדים אחרים
  setTimeout(() => { if (on("notify")) notifyTick(true); else if (on("myTasks")) sumLoad(); }, 6000);  // בפתיחה – בלי לקפוץ
  setInterval(() => { if (on("notify")) notifyTick(); else if (on("myTasks") || on("morning")) sumLoad(true); }, 4 * 60000);
  setInterval(() => { try { snzHeader(); } catch (e) {} }, 60000);
})();
