/* ===== מחשבונים פיננסיים: חיסכון, יעד חיסכון, קצבת פנסיה (שכיר / עצמאי), השוואת תשואות, דמי ניהול בפנסיה =====
   כל החישובים חודשיים, בריבית דריבית. דמי ניהול מהצבירה נגבים כל חודש (1/12 מהשיעור השנתי).
   מס רווחי הון: 25% מהרווח הריאלי (הרווח מעבר להצמדה למדד), כמו בחוק בישראל.
   הקובץ נטען לפני הסקריפט הראשי – הפונקציות משתמשות ב-esc, INV, printSect ו-renderSections בזמן הריצה. */

const CTAX = 0.25;
const cmr = R => Math.pow(1 + (+R || 0) / 100, 1 / 12) - 1;           /* תשואה שנתית → חודשית */
const cNis = v => isFinite(v) ? `${Math.round(v).toLocaleString("he-IL")} ₪` : "—";
const cNis2 = v => isFinite(v) ? `${v.toLocaleString("he-IL", {minimumFractionDigits: 2, maximumFractionDigits: 2})} ₪` : "—";
const cPc = (v, d = 2) => isFinite(v) ? `${(v * 100).toFixed(d)}%` : "—";

/* צבירה חודשית. מחזיר את המצב בסוף התקופה + שורה לכל שנה */
function cGrow({months, init = 0, dep = 0, R = 0, F = 0, I = 0, begin = false, depFee = 0, depIdx = false}){
  const rm = cmr(R), im = cmr(I), fm = (+F || 0) / 1200, dfee = (+depFee || 0) / 100;
  let bal = init, gross = init, basis = init, prin = init;
  const years = [];
  for (let m = 1; m <= months; m++){
    const d = dep * (depIdx ? Math.pow(1 + im, m - 1) : 1);
    if (begin){ bal += d * (1 - dfee); gross += d; basis += d; prin += d; }
    bal *= (1 + rm) * (1 - fm); gross *= (1 + rm); basis *= (1 + im);
    if (!begin){ bal += d * (1 - dfee); gross += d; basis += d; prin += d; }
    if (m % 12 === 0 || m === months) years.push({y: Math.ceil(m / 12), m, bal, gross, basis, prin});
  }
  return {bal, gross, basis, prin, years};
}
const cAfterTax = (bal, basis, exempt) => exempt ? bal : bal - CTAX * Math.max(0, bal - basis);

/* ---------- גרף קווים כללי (SVG) ---------- */
function cLine(series, {fmtY = cNis, xLabel = v => `שנה ${v}`} = {}){
  const s = series.filter(o => o.pts.length);
  if (!s.length) return "";
  const W = 900, H = 300, L = 78, R = 14, T = 14, B = 34;
  const all = s.flatMap(o => o.pts), x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0]));
  let lo = Math.min(0, ...all.map(p => p[1])), hi = Math.max(...all.map(p => p[1])); if (hi === lo) hi = lo + 1;
  const X = x => L + (x - x0) / ((x1 - x0) || 1) * (W - L - R), Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const grid = Array.from({length: 6}, (_, k) => lo + (hi - lo) * k / 5);
  const xt = [...new Set(Array.from({length: 6}, (_, k) => Math.round(x0 + (x1 - x0) * k / 5)))];
  return `<div class="c-legend">${s.map(o => `<span><i style="background:${o.color}"></i>${esc(o.name)}</span>`).join("")}</div>
  <svg class="c-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="גרף">
    ${grid.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" class="g"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" class="ax">${fmtY(v)}</text>`).join("")}
    ${xt.map(x => `<text x="${X(x)}" y="${H - 10}" text-anchor="middle" class="ax">${xLabel(x)}</text>`).join("")}
    ${s.map(o => `<polyline fill="none" stroke="${o.color}" stroke-width="2.4" stroke-linejoin="round"${o.dash ? ' stroke-dasharray="6 4"' : ""} points="${o.pts.map(p => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ")}"/>`).join("")}
  </svg>`;
}
const cKpis = arr => `<div class="c-kpis">${arr.map(([t, v, cls, help]) => `<div class="c-kpi${cls ? " " + cls : ""}"${help ? ` title="${esc(help)}"` : ""}><small>${esc(t)}</small><b>${v}</b>${help ? `<em>${esc(help)}</em>` : ""}</div>`).join("")}</div>`;
const cTable = (cols, rows) => `<div class="tbl dtable c-tbl"><table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

/* ---------- הגדרות השדות של כל מחשבון ---------- */
const CF = {
  num: (k, label, def, help, extra = {}) => ({k, label, type: "num", def, help, ...extra}),
  sel: (k, label, opts, def, help, extra = {}) => ({k, label, type: "sel", opts, def, help, ...extra}),
  chk: (k, label, def, help, extra = {}) => ({k, label, type: "chk", def, help, ...extra})
};
const C_COMMON = [
  CF.num("R", "תשואה שנתית צפויה (%)", 5, "התשואה השנתית הממוצעת שמניחים"),
  CF.num("F", "דמי ניהול שנתיים מהצבירה (%)", 0.5, "נגבים כל חודש מהיתרה"),
  CF.num("I", "אינפלציה שנתית צפויה (%)", 2.5, "לחישוב הערך הריאלי ולחישוב המס על הרווח הריאלי"),
  CF.chk("ex", "חיסכון פטור ממס רווחי הון", false, "למשל קרן השתלמות אחרי 6 שנים"),
  CF.chk("begin", "הפקדה בתחילת החודש", false, "אם לא מסומן – ההפקדה בסוף החודש")
];
const TRACK_PROD = {pension: "פנסיה", invest: "קופת גמל להשקעה", hish: "קרן השתלמות", child: "חיסכון לכל ילד", menahalim: "פוליסות חיסכון", gemel: "קופות גמל"};
const YC_TYPES = {
  pension: {n: "קרן פנסיה", dep: 1, acc: 0.15, ex: true, pct: 18.5},
  invest: {n: "קופת גמל להשקעה", dep: 0, acc: 0.7, ex: false, pct: 0},
  hish: {n: "קרן השתלמות", dep: 0, acc: 0.6, ex: true, pct: 10},
  child: {n: "חיסכון לכל ילד", dep: 0, acc: 0.3, ex: true, pct: 0},
  menahalim: {n: "ביטוח מנהלים", dep: 2, acc: 0.6, ex: true, pct: 18.5}
};

const CALCS = {
  /* 1. מחשבון חיסכון */
  "calc-save": {
    intro: "כמה יצטבר בסוף התקופה: הפקדה חד-פעמית ו/או הפקדה חודשית, בריבית דריבית – לפני ואחרי דמי ניהול, אחרי מס רווחי הון, ובערך ריאלי (בכסף של היום).",
    fields: [CF.num("init", "הפקדה חד-פעמית בהתחלה (₪)", 10000), CF.num("dep", "הפקדה חודשית (₪)", 1000), CF.num("Y", "מספר שנות חיסכון", 20), ...C_COMMON],
    calc(v){
      const months = Math.round(v.Y * 12);
      if (months <= 0) return "<p class='muted'>יש להזין מספר שנים.</p>";
      const g = cGrow({months, init: v.init, dep: v.dep, R: v.R, F: v.F, I: v.I, begin: v.begin});
      const after = cAfterTax(g.bal, g.basis, v.ex), real = after / Math.pow(1 + v.I / 100, v.Y);
      return {summary: [["סך ההפקדות (ללא רווחים)", cNis(g.prin)], ["צבירה לפני דמי ניהול ומס", cNis(g.gross)], ["צבירה אחרי דמי ניהול", cNis(g.bal)],
          [v.ex ? "אחרי דמי ניהול (פטור ממס)" : "אחרי דמי ניהול ומס", cNis(after), "hi"], ["ערך ריאלי (בכסף של היום)", cNis(real), "", "הצבירה אחרי מס, מחולקת באינפלציה המצטברת"],
          ["דמי הניהול ששולמו (בערך)", cNis(g.gross - g.bal), "neg"], ["רווח נקי", cNis(after - g.prin), "pos"]],
        chart: cLine([{name: "צבירה אחרי דמי ניהול", color: "#2f6f9f", pts: [[0, v.init], ...g.years.map(r => [r.y, r.bal])]},
          {name: "לפני דמי ניהול", color: "#9fb7b2", dash: true, pts: [[0, v.init], ...g.years.map(r => [r.y, r.gross])]},
          {name: "סך ההפקדות", color: "#c0662b", pts: [[0, v.init], ...g.years.map(r => [r.y, r.prin])]}]),
        table: cTable(["שנה", "סך ההפקדות", "לפני דמי ניהול", "אחרי דמי ניהול", v.ex ? "פטור ממס" : "אחרי מס"],
          g.years.map(r => [r.y, cNis(r.prin), cNis(r.gross), cNis(r.bal), cNis(cAfterTax(r.bal, r.basis, v.ex))]))};
    }
  },
  /* 2. מחשבון יעד חיסכון (חיסכון הפוך) */
  "calc-goal": {
    intro: "חיסכון הפוך: כמה צריך להפקיד – חד-פעמית או כל חודש – כדי להגיע לסכום יעד. כולל דמי ניהול, מס רווחי הון, ויעד בערכים ריאליים (שהסכום ישמור על ערכו).",
    fields: [CF.num("T", "סכום היעד (₪)", 500000), CF.num("Y", "בתוך כמה שנים", 20), ...C_COMMON],
    calc(v){
      const months = Math.round(v.Y * 12); if (months <= 0) return "<p class='muted'>יש להזין מספר שנים.</p>";
      const infl = Math.pow(1 + v.I / 100, v.Y), base = {months, R: v.R, I: v.I, begin: v.begin};
      const need = (o) => { const a = cGrow({...base, ...o, F: 0}), b = cGrow({...base, ...o, F: v.F});
        const t = cAfterTax(b.bal, b.basis, v.ex);
        return [v.T / a.gross, v.T / b.bal, v.T / t, v.T * infl / t]; };
      const L = need({init: 1}), M = need({dep: 1});
      const rows = [["בלי דמי ניהול ומס", 0], ["עם דמי ניהול", 1], [v.ex ? "עם דמי ניהול (פטור ממס)" : "עם דמי ניהול ומס", 2], ["כדי שהיעד ישמור על ערכו (ריאלי)", 3]];
      return {summary: [["הפקדה חד-פעמית נדרשת", cNis(L[2]), "hi"], ["או: הפקדה חודשית נדרשת", cNis(M[2]), "hi"], ["חד-פעמית – יעד ריאלי", cNis(L[3])], ["חודשית – יעד ריאלי", cNis(M[3])]],
        table: cTable(["חישוב", "הפקדה חד-פעמית", "הפקדה חודשית"], rows.map(([t, i]) => [t, `<b>${cNis(L[i])}</b>`, `<b>${cNis(M[i])}</b>`])),
        chart: cLine([{name: "צבירה בהפקדה חודשית", color: "#2f6f9f", pts: [[0, 0], ...cGrow({...base, dep: M[2], F: v.F}).years.map(r => [r.y, r.bal])]},
          {name: "צבירה בהפקדה חד-פעמית", color: "#2f8a6b", pts: [[0, L[2]], ...cGrow({...base, init: L[2], F: v.F}).years.map(r => [r.y, r.bal])]}])};
    }
  },
  /* 3. קצבת פנסיה בגיל פרישה – שכיר / עצמאי */
  "calc-pension": {
    intro: "כמה קצבת פנסיה חודשית תהיה בגיל הפרישה: לפי גובה ההפרשה (שכיר – אחוזי עובד, מעסיק ופיצויים; עצמאי – אחוז מההכנסה או סכום קבוע), התשואה, דמי הניהול ומקדם ההמרה. הקצבה = הצבירה בפרישה חלקי המקדם.",
    fields: [
      CF.sel("emp", "סוג החוסך", [["sal", "שכיר"], ["self", "עצמאי"]], "sal", "", {rerender: true}),
      CF.num("age", "גיל היום", 35), CF.num("ret", "גיל פרישה", 67),
      CF.num("bal0", "צבירה קיימת בקרן (₪)", 0),
      CF.num("sal", "שכר ברוטו חודשי (₪)", 12000, "", {show: v => v.emp === "sal"}),
      CF.num("ee", "הפרשת עובד (%)", 6, "", {show: v => v.emp === "sal"}),
      CF.num("er", "הפרשת מעסיק – תגמולים (%)", 6.5, "", {show: v => v.emp === "sal"}),
      CF.num("sev", "הפרשת מעסיק – פיצויים (%)", 8.33, "", {show: v => v.emp === "sal"}),
      CF.sel("smode", "אופן ההפרשה", [["pct", "אחוז מההכנסה"], ["amt", "סכום חודשי קבוע"]], "pct", "", {rerender: true, show: v => v.emp === "self"}),
      CF.num("inc", "הכנסה חודשית חייבת (₪)", 15000, "", {show: v => v.emp === "self" && v.smode !== "amt"}),
      CF.num("spct", "אחוז הפרשה מההכנסה (%)", 16.5, "", {show: v => v.emp === "self" && v.smode !== "amt"}),
      CF.num("samt", "הפקדה חודשית (₪)", 2000, "", {show: v => v.emp === "self" && v.smode === "amt"}),
      CF.num("coef", "מקדם המרה לקצבה", 200, "הצבירה חלקי המקדם = הקצבה. לרוב בין 190 ל-220 – לפי הקרן, הגיל והמין"),
      CF.num("R", "תשואה שנתית צפויה (%)", 4),
      CF.num("dfee", "דמי ניהול מההפקדה (%)", 1.5),
      CF.num("F", "דמי ניהול מהצבירה (%)", 0.2),
      CF.num("gw", "עלייה שנתית בהפקדה (%)", 1, "עליית שכר / הכנסה צפויה"),
      CF.num("I", "אינפלציה שנתית צפויה (%)", 2.5, "להצגת הקצבה בכסף של היום")
    ],
    calc(v){
      const months = Math.round((v.ret - v.age) * 12);
      if (months <= 0) return "<p class='muted'>גיל הפרישה צריך להיות גדול מהגיל היום.</p>";
      if (!(v.coef > 0)) return "<p class='muted'>יש להזין מקדם המרה.</p>";
      const dep0 = v.emp === "sal" ? v.sal * (v.ee + v.er + v.sev) / 100
        : v.smode === "amt" ? v.samt : v.inc * v.spct / 100;
      const grow = (R, coef) => {
        const rm = cmr(R), gm = cmr(v.gw), fm = v.F / 1200, df = v.dfee / 100;
        let bal = +v.bal0 || 0, prin = bal; const years = [];
        for (let m = 1; m <= months; m++){
          const d = dep0 * Math.pow(1 + gm, m - 1);
          bal = (bal + d * (1 - df)) * (1 + rm) * (1 - fm); prin += d;
          if (m % 12 === 0 || m === months) years.push({y: Math.ceil(m / 12), bal, prin});
        }
        return {bal, prin, years, pen: bal / coef};
      };
      const g = grow(v.R, v.coef), infl = Math.pow(1 + v.I / 100, months / 12);
      const split = v.emp === "sal" ? [["מזה: עובד", cNis(v.sal * v.ee / 100)], ["מזה: מעסיק (תגמולים + פיצויים)", cNis(v.sal * (v.er + v.sev) / 100)]] : [];
      const coefs = [180, 190, 200, 210, 220], rets = [3, 4, 5, 6];
      return {summary: [["קצבה חודשית צפויה (ברוטו)", cNis(g.pen), "hi"], ["הקצבה בכסף של היום", cNis(g.pen / infl), "", "הקצבה מחולקת באינפלציה המצטברת עד הפרישה"],
          ["צבירה בגיל הפרישה", cNis(g.bal)], ["הפקדה חודשית היום", cNis(dep0)], ...split,
          ["סך ההפקדות עד הפרישה", cNis(g.prin)], ["שנים עד הפרישה", String(Math.round(months / 12))]],
        chart: cLine([{name: "צבירה בקרן", color: "#2f6f9f", pts: [[0, +v.bal0 || 0], ...g.years.map(r => [r.y, r.bal])]},
          {name: "סך ההפקדות", color: "#c0662b", pts: [[0, +v.bal0 || 0], ...g.years.map(r => [r.y, r.prin])]}], {xLabel: y => `גיל ${Math.round(+v.age + y)}`}),
        table: `<h4 class="c-sub">הקצבה החודשית לפי מקדם ותשואה</h4>` +
          cTable(["תשואה \\ מקדם", ...coefs.map(String)], rets.map(R => { const b = grow(R, 1).bal;
            return [`${R}%`, ...coefs.map(c => R === +v.R && c === +v.coef ? `<b>${cNis(b / c)}</b>` : cNis(b / c))]; })) +
          `<h4 class="c-sub">התפתחות הצבירה</h4>` +
          cTable(["גיל", "סך ההפקדות", "צבירה", "קצבה לפי הצבירה"], g.years.filter((r, i) => i % (g.years.length > 25 ? 2 : 1) === 0 || i === g.years.length - 1)
            .map(r => [Math.round(+v.age + r.y), cNis(r.prin), cNis(r.bal), cNis(r.bal / v.coef)]))};
    }
  },
  /* 4. השוואת תשואות – ריבית דריבית */
  "calc-yield": {
    intro: "השוואה בין שתי אפשרויות תשואה: כמה כסף יהיה ללקוח בגיל הפרישה בכל אפשרות, ומה הפער. אפשר להזין תשואה ידנית או לבחור מסלולים כשרים מהנתונים שבאתר (מתעדכנים כל יום).",
    fields: [
      CF.sel("type", "סוג החיסכון", Object.entries(YC_TYPES).map(([k, t]) => [k, t.n]), "pension", "", {rerender: true}),
      CF.num("fd", "דמי ניהול מההפקדות (%)", 1), CF.num("fa", "דמי ניהול מהצבירה (%)", 0.15),
      CF.num("bal0", "צבירה קיימת (₪)", 100000),
      CF.sel("dmode", "אופן הזנת ההפקדה", [["dep", "סכום הפקדה חודשי"], ["sal", "שכר חודשי"]], "dep", "", {rerender: true}),
      CF.num("dep", "הפקדה חודשית (₪)", 2000, "", {show: v => v.dmode === "dep"}),
      CF.num("sal", "שכר חודשי (₪)", 12000, "", {show: v => v.dmode === "sal"}),
      CF.num("pct", "אחוז הפקדה מהשכר (%)", 18.5, "בפנסיה: 18.5% (6% עובד + 6.5% מעסיק + 6% פיצויים)", {show: v => v.dmode === "sal"}),
      CF.num("age", "גיל נוכחי", 35), CF.num("ret", "גיל פרישה / סוף החיסכון", 67),
      CF.num("I", "אינפלציה שנתית צפויה (%)", 2.5),
      CF.chk("begin", "הפקדה בתחילת החודש", false),
      CF.chk("ex", "פטור ממס רווחי הון", true),
      CF.sel("rmode", "אופן הזנת התשואה", [["manual", "הזנה ידנית"], ["track", "בחירת מסלולים מהאתר"]], "manual", "", {rerender: true}),
      CF.num("R1", "תשואה – אפשרות 1 (%)", 5, "", {show: v => v.rmode === "manual"}),
      CF.num("R2", "תשואה – אפשרות 2 (%)", 6.5, "", {show: v => v.rmode === "manual"}),
      CF.sel("per", "תקופת התשואה לחישוב", [["2", "שנה אחרונה"], ["3", "ממוצע שנתי – 3 שנים"], ["4", "ממוצע שנתי – 5 שנים"]], "4", "", {show: v => v.rmode === "track"}),
      {k: "t1", label: "מסלול – אפשרות 1", type: "track", def: "", show: v => v.rmode === "track"},
      {k: "t2", label: "מסלול – אפשרות 2", type: "track", def: "", show: v => v.rmode === "track"}
    ],
    onType(v){ const t = YC_TYPES[v.type]; if (!t) return; v.fd = t.dep; v.fa = t.acc; v.ex = t.ex; if (t.pct) v.pct = t.pct; },
    calc(v){
      const months = Math.round((v.ret - v.age) * 12); if (months <= 0) return "<p class='muted'>גיל הפרישה צריך להיות גדול מהגיל הנוכחי.</p>";
      const dep = v.dmode === "sal" ? v.sal * v.pct / 100 : v.dep;
      const pick = k => (INV.kret || [])[+v[k]];
      const annR = (t) => { const c = parseFloat(t?.ret?.[+v.per - 1]); if (!isFinite(c)) return NaN; const yrs = {2: 1, 3: 3, 4: 5}[v.per]; return (Math.pow(1 + c / 100, 1 / yrs) - 1) * 100; };
      const R1 = v.rmode === "track" ? annR(pick("t1")) : v.R1, R2 = v.rmode === "track" ? annR(pick("t2")) : v.R2;
      if (!isFinite(R1) || !isFinite(R2)) return "<p class='muted'>יש לבחור שני מסלולים עם נתוני תשואה לתקופה שנבחרה.</p>";
      const run = R => cGrow({months, init: v.bal0, dep, R, F: v.fa, I: v.I, begin: v.begin, depFee: v.fd});
      const a = run(R1), b = run(R2), infl = Math.pow(1 + v.I / 100, months / 12);
      const ta = cAfterTax(a.bal, a.basis, v.ex), tb = cAfterTax(b.bal, b.basis, v.ex);
      const n1 = v.rmode === "track" ? `${pick("t1").co} – ${pick("t1").name}` : "אפשרות 1", n2 = v.rmode === "track" ? `${pick("t2").co} – ${pick("t2").name}` : "אפשרות 2";
      return {summary: [[`${n1} (${R1.toFixed(2)}%)`, cNis(ta), ta >= tb ? "hi" : ""], [`${n2} (${R2.toFixed(2)}%)`, cNis(tb), tb > ta ? "hi" : ""],
          ["הפער בין האפשרויות", cNis(Math.abs(ta - tb)), "pos", `לטובת ${ta >= tb ? n1 : n2}`], ["הפער בכסף של היום", cNis(Math.abs(ta - tb) / infl)],
          ["הפקדה חודשית בחישוב", cNis(dep)], ["סך ההפקדות", cNis(a.prin)]],
        chart: cLine([{name: n1, color: "#2f6f9f", pts: [[0, v.bal0], ...a.years.map(r => [r.y, r.bal])]}, {name: n2, color: "#c0662b", pts: [[0, v.bal0], ...b.years.map(r => [r.y, r.bal])]}],
          {xLabel: y => `גיל ${Math.round(+v.age + y)}`}),
        table: cTable(["גיל", n1, n2, "פער"], a.years.map((r, i) => [Math.round(+v.age + r.y), cNis(r.bal), cNis(b.years[i].bal), cNis(Math.abs(r.bal - b.years[i].bal))]))};
    }
  },
  /* 5. השוואת דמי ניהול בפנסיה – נקודת איזון */
  "calc-fees": {
    intro: "מה עדיף: דמי ניהול נמוכים מהצבירה וגבוהים מההפקדה, או להפך? המחשבון מוצא את סכום הצבירה ואת התאריך שבהם כדאי לעבור ממסלול אחד לשני, וכמה זה שווה עד הפרישה.",
    fields: [CF.num("bal0", "צבירה נוכחית (₪)", 100000), CF.num("age", "גיל נוכחי", 30), CF.num("ret", "גיל פרישה", 67),
      CF.sel("dmode", "אופן הזנת ההפקדה", [["dep", "סכום הפקדה חודשי"], ["sal", "שכר חודשי"]], "dep", "", {rerender: true}),
      CF.num("dep", "הפקדה חודשית (₪)", 2000, "", {show: v => v.dmode === "dep"}),
      CF.num("sal", "שכר חודשי (₪)", 12000, "ההפקדה = 18.5% מהשכר", {show: v => v.dmode === "sal"}),
      CF.num("R", "תשואה שנתית צפויה (%)", 5),
      CF.num("d1", "אפשרות 1 – מההפקדות (%)", 1), CF.num("a1", "אפשרות 1 – מהצבירה (%)", 0.1),
      CF.num("d2", "אפשרות 2 – מההפקדות (%)", 0), CF.num("a2", "אפשרות 2 – מהצבירה (%)", 0.3)],
    calc(v){
      const D = v.dmode === "sal" ? v.sal * 0.185 : v.dep, months = Math.round((v.ret - v.age) * 12), rm = cmr(v.R);
      if (months <= 0) return "<p class='muted'>גיל הפרישה צריך להיות גדול מהגיל הנוכחי.</p>";
      const opt = [{d: v.d1 / 100, a: v.a1 / 100}, {d: v.d2 / 100, a: v.a2 / 100}];
      const cost = (o, B) => o.d * D + o.a / 12 * B;
      const step = (B, o) => (B + D * (1 - o.d)) * (1 + rm) * (1 - o.a / 12);
      const cheapNow = cost(opt[0], v.bal0) <= cost(opt[1], v.bal0) ? 0 : 1, other = 1 - cheapNow;
      const BE = opt[0].a !== opt[1].a ? 12 * D * (opt[0].d - opt[1].d) / (opt[1].a - opt[0].a) : NaN;
      /* מסלול מיטבי: נשארים בזול עד נקודת האיזון ואז עוברים */
      let B = v.bal0, sw = -1, saved = 0;
      const willSwitch = isFinite(BE) && BE > v.bal0 && opt[other].a < opt[cheapNow].a;
      for (let m = 1; m <= months; m++){
        const cur = sw < 0 ? cheapNow : other;
        if (sw < 0) saved += cost(opt[other], B) - cost(opt[cheapNow], B);
        B = step(B, opt[cur]);
        if (sw < 0 && willSwitch && B >= BE) sw = m;
      }
      const best = B;
      const fv = o => { let b = v.bal0; for (let m = 1; m <= months; m++) b = step(b, o); return b; };
      const fv1 = fv(opt[0]), fv2 = fv(opt[1]), stay = fv(opt[cheapNow]);
      const swDate = sw > 0 ? (d => (d.setMonth(d.getMonth() + sw), d.toLocaleDateString("he-IL", {month: "long", year: "numeric"})))(new Date()) : "";
      const nm = i => `אפשרות ${i + 1}`;
      const yrs = []; { let b1 = v.bal0, b2 = v.bal0; for (let m = 1; m <= months; m++){ b1 = step(b1, opt[0]); b2 = step(b2, opt[1]); if (m % 12 === 0) yrs.push([m / 12, b1, b2]); } }
      return {summary: [["המסלול המשתלם כרגע", nm(cheapNow), "hi"], ["חיסכון חודשי כרגע", cNis2(Math.abs(cost(opt[0], v.bal0) - cost(opt[1], v.bal0)))],
          ["נקודת האיזון (צבירה)", willSwitch ? cNis(BE) : "אין – המסלול הנוכחי עדיף עד הפרישה"],
          ...(willSwitch ? [["מתי כדאי לעבור ל" + nm(other), sw > 0 ? `${swDate} (בעוד ${sw} חודשים)` : "לא לפני הפרישה"], ["חיסכון בדמי ניהול עד המעבר", cNis(saved)],
            ["הפסד אם נשארים ב" + nm(cheapNow) + " עד הפרישה", cNis(best - stay), "neg"]] : []),
          ["צבירה בפרישה – אפשרות 1", cNis(fv1)], ["צבירה בפרישה – אפשרות 2", cNis(fv2)], ...(willSwitch ? [["צבירה בפרישה – עם מעבר בזמן", cNis(best), "pos"]] : [])],
        chart: cLine([{name: "אפשרות 1", color: "#2f6f9f", pts: yrs.map(r => [r[0], r[1]])}, {name: "אפשרות 2", color: "#c0662b", pts: yrs.map(r => [r[0], r[2]])}], {xLabel: y => `גיל ${Math.round(+v.age + y)}`}),
        table: cTable(["גיל", "אפשרות 1", "אפשרות 2", "הפרש"], yrs.filter((r, i) => i % (yrs.length > 25 ? 2 : 1) === 0 || i === yrs.length - 1).map(r => [Math.round(+v.age + r[0]), cNis(r[1]), cNis(r[2]), cNis(r[2] - r[1])]))};
    }
  }
};

/* ---------- מצב + ציור ---------- */
const CSTATE = {};
function cVals(id){
  const c = CALCS[id];
  if (!CSTATE[id]){ CSTATE[id] = {}; c.fields.forEach(f => CSTATE[id][f.k] = f.def); }
  return CSTATE[id];
}
function cNum(v, f){ return f.type === "num" ? (v === "" ? "" : +v) : v; }
function cField(id, f, v){
  if (f.show && !f.show(v)) return "";
  const val = v[f.k];
  if (f.type === "chk") return `<label class="c-chk"><input type="checkbox" data-cf="${id}|${f.k}"${val ? " checked" : ""}> ${esc(f.label)}${f.help ? `<small>${esc(f.help)}</small>` : ""}</label>`;
  if (f.type === "sel") return `<label>${esc(f.label)}<select data-cf="${id}|${f.k}">${f.opts.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(val) ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>${f.help ? `<small>${esc(f.help)}</small>` : ""}</label>`;
  if (f.type === "track"){
    const prod = TRACK_PROD[v.type], list = (INV.kret || []).map((r, i) => [i, r]).filter(([, r]) => r.prod === prod && isFinite(parseFloat(r.ret[+v.per - 1])));
    return `<label>${esc(f.label)}<select data-cf="${id}|${f.k}"><option value="">בחרו מסלול…</option>${list.sort((a, b) => (a[1].co + a[1].name).localeCompare(b[1].co + b[1].name, "he")).map(([i, r]) =>
      `<option value="${i}"${String(i) === String(val) ? " selected" : ""}>${esc(r.co)} – ${esc(r.name)} (${esc(r.ret[+v.per - 1])}%)</option>`).join("")}</select><small>מסלולים כשרים בלבד · ${list.length} מסלולים</small></label>`;
  }
  return `<label>${esc(f.label)}<input type="number" step="any" inputmode="decimal" data-cf="${id}|${f.k}" value="${esc(val)}">${f.help ? `<small>${esc(f.help)}</small>` : ""}</label>`;
}
function cResults(id){
  const c = CALCS[id], raw = cVals(id), v = {};
  c.fields.forEach(f => v[f.k] = cNum(raw[f.k], f));
  c.fields.filter(f => f.type === "num" && f.grp === undefined && f.k !== "init" && f.k !== "bal0").forEach(f => { if (v[f.k] === "") v[f.k] = 0; });
  let r; try { r = c.calc(v); } catch (e) { r = `<p class="muted">שגיאה בחישוב: ${esc(e.message)}</p>`; }
  if (typeof r === "string") return r;
  const sumIn = c.fields.filter(f => (!f.show || f.show(raw)) && raw[f.k] !== "" && raw[f.k] !== 0 && raw[f.k] !== false && f.grp !== "saved")
    .map(f => `<span>${esc(f.label)}: <b>${f.type === "chk" ? "כן" : f.type === "sel" ? esc((f.opts.find(o => String(o[0]) === String(raw[f.k])) || [])[1] || "") : f.type === "track" ? esc((INV.kret[+raw[f.k]] || {}).name || "") : esc(raw[f.k])}</b></span>`).join("");
  const title = (typeof OFFICE !== "undefined" && (OFFICE.find(s => s.id === id) || {}).title) || "";
  return `<div class="c-actions"><input class="c-client" data-cclient="1" placeholder="שם הלקוח – יופיע בדוח (לא חובה)" value="${esc(C_CLIENT)}">
      <button type="button" class="go" data-cprint="color">🖨️ דוח ללקוח – צבעוני / PDF</button><button type="button" class="go" data-cprint="bw">🖨️ דוח ללקוח – שחור-לבן</button></div>
    ${cBrandHead(title)}
    <div class="c-inputs-print"><b>הנתונים שהוזנו:</b> ${sumIn}</div>
    ${cKpis(r.summary)}${r.chart ? `<div class="blk c-chart">${r.chart}</div>` : ""}${r.table || ""}
    <p class="muted c-note">החישוב הוא הערכה בלבד: תשואה קבועה, דמי ניהול חודשיים, ומס רווחי הון של 25% על הרווח הריאלי. אינו מהווה ייעוץ או התחייבות לתשואה.</p>
    ${cBrandFoot()}`;
}
/* ---------- מיתוג הדוח המודפס: הלוגו והפרטים של המשרד ---------- */
const C_BRAND = {
  name: "ישעיה גליק", slogan: "בטוח בשבילך", agency: "נתי קלמן סוכנות לביטוח בע\"מ", phone: "03-5286264",
  promises: ["המחיר הזול ביותר", "השירות המסור ביותר", "ההתחייבות החזקה ביותר"],
  pitch: "רוצים לדעת איך זה נראה אצלכם? נבדוק יחד את תיק הפנסיה, החיסכון והביטוח שלכם – ונמצא איפה אפשר לשלם פחות ולקבל יותר."
};
let C_CLIENT = ""; try { C_CLIENT = sessionStorage.getItem("cClient") || ""; } catch (e) {}
const C_LOGO = `<svg width="54" height="54" viewBox="0 0 58 58" aria-hidden="true"><rect x="3" y="3" width="52" height="52" fill="none" stroke="#2e4744" stroke-width="6"/><path d="M15 14 V43 H43 V14" fill="none" stroke="#2e4744" stroke-width="6"/><rect x="25" y="0" width="8" height="28" fill="#d9844b"/><rect x="25" y="32" width="8" height="7" fill="#d9844b"/></svg>`;
const cMeta = () => `${C_CLIENT ? `הוכן עבור: <b>${esc(C_CLIENT)}</b> · ` : ""}הוכן ע"י: ${esc((typeof ME !== "undefined" && ME.name) || C_BRAND.name)} · תאריך: ${new Date().toLocaleDateString("he-IL")}`;
function cBrandHead(title){
  return `<div class="c-brand"><div class="c-brand-top">${C_LOGO}<div class="c-bt"><b class="c-bn">${esc(C_BRAND.name)}</b><span class="c-bs">${esc(C_BRAND.slogan)}</span><small>${esc(C_BRAND.agency)}</small></div>
      <ul class="c-prom">${C_BRAND.promises.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>
    <h2 class="c-rt">${esc(title)}</h2><p class="c-meta">${cMeta()}</p></div>`;
}
function cBrandFoot(){
  return `<div class="c-brand-foot"><b>${esc(C_BRAND.pitch)}</b><span>📞 ${esc(C_BRAND.phone)} · ${esc(C_BRAND.name)} – ${esc(C_BRAND.slogan)} · ${esc(C_BRAND.agency)}</span></div>`;
}
document.addEventListener("input", e => {
  if (!e.target.dataset?.cclient) return;
  C_CLIENT = e.target.value; try { sessionStorage.setItem("cClient", C_CLIENT); } catch (err) {}
  document.querySelectorAll(".c-meta").forEach(m => m.innerHTML = cMeta());
});
function renderCalc(id, q){
  const c = CALCS[id]; if (!c) return {html: "", hits: 0};
  if (q || (typeof activeCo !== "undefined" && activeCo)) return {html: "", hits: 0};
  const v = cVals(id);
  const plain = c.fields.filter(f => f.grp === undefined), grps = [...new Set(c.fields.filter(f => f.grp !== undefined).map(f => f.grp))];
  const grpTitle = g => g === "kids" ? "👶 הילדים – גיל היום (משאירים ריק אם אין)" : g === "saved" ? "💰 כמה כבר נחסך לכל ילד (לא חובה)" : `מסלול ${"אבגד"[g]}'`;
  return {html: `<div class="notice">${esc(c.intro)}</div>
    <div class="c-wrap"><form class="c-form" data-cform="${id}" onsubmit="return false">
      <div class="c-grid">${plain.map(f => cField(id, f, v)).join("")}</div>
      ${grps.map(g => `<fieldset class="c-grp"><legend>${esc(grpTitle(g))}</legend><div class="c-grid">${c.fields.filter(f => f.grp === g).map(f => cField(id, f, v)).join("")}</div></fieldset>`).join("")}
      <div class="c-btns"><button type="button" class="go" data-creset="${id}">ניקוי – חזרה לערכי ברירת המחדל</button></div>
    </form>
    <div class="c-res" id="cres-${id}">${cResults(id)}</div></div>`, hits: 0};
}
document.addEventListener("input", e => {
  const k = e.target.dataset?.cf; if (!k || e.target.tagName === "SELECT") return;
  const [id, f] = k.split("|"); cVals(id)[f] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
  const box = document.getElementById("cres-" + id); if (box) box.innerHTML = cResults(id);
});
document.addEventListener("change", e => {
  const k = e.target.dataset?.cf; if (!k) return;
  const [id, f] = k.split("|"), v = cVals(id), fd = CALCS[id].fields.find(x => x.k === f);
  v[f] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
  if (f === "type" && CALCS[id].onType){ CALCS[id].onType(v); v.t1 = v.t2 = ""; }
  if (f === "per"){ v.t1 = v.t2 = ""; }
  if (e.target.tagName === "SELECT" && (fd?.rerender || f === "type" || f === "per")) renderSections();
  else { const box = document.getElementById("cres-" + id); if (box) box.innerHTML = cResults(id); }
});
document.addEventListener("click", e => {
  const r = e.target.closest("[data-creset]"); if (r){ delete CSTATE[r.dataset.creset]; renderSections(); return; }
  const p = e.target.closest("[data-cprint]"); if (!p) return;
  document.body.classList.toggle("print-bw", p.dataset.cprint === "bw");
  document.body.classList.add("print-calc");
  if (typeof printDisclaimerSet === "function") printDisclaimerSet("");  /* "אינו יועץ השקעות / תשואות העבר / אין התחייבות" בתחתית */
  window.print();
  setTimeout(() => document.body.classList.remove("print-bw", "print-calc"), 500);
});

/* ===== חישוב מתוך הצ'אט: מזהים שאלת חישוב, מוציאים את המספרים מהשאלה ומריצים את המחשבון המתאים ===== */
function cParseNums(text){
  const t = text.replace(/(\d),(\d{3})/g, "$1$2").replace(/(\d),(\d{3})/g, "$1$2")
    .replace(/חצי מיליון/g, "500000 ₪").replace(/רבע מיליון/g, "250000 ₪").replace(/(^|[^\d\s.])(מיליון|מליון)/g, "$1 1 מיליון").replace(/(^|[^\d.\s])(\s+)(מיליון|מליון)/g, "$1$2 1 מיליון");
  const re = /(\d+(?:\.\d+)?)\s*(אלף|אלפים|א'|K|k|מיליון|מליון|מיליון\b)?\s*(₪|ש"ח|ש״ח|שח|שקל(?:ים)?)?\s*(%|אחוז(?:ים)?|שנים|שנה|שנות|שנ'|חודשים|חודש(?!י)|תשלומים)?/g;
  const out = []; let m;
  while ((m = re.exec(t))){
    if (!m[0].trim()) { re.lastIndex++; continue; }
    let v = parseFloat(m[1]); const sc = m[2] || "";
    if (/אלף|אלפים|א'|K|k/.test(sc)) v *= 1000; if (/מיליון|מליון/.test(sc)) v *= 1e6;
    const u = m[4] || "", before = t.slice(Math.max(0, m.index - 28), m.index), after = t.slice(m.index + m[0].length, m.index + m[0].length + 22);
    out.push({v, unit: /%|אחוז/.test(u) ? "pct" : /שנ/.test(u) ? "yr" : /חודש|תשלומים/.test(u) ? "mo" : "", money: !!(m[3] || sc), before, after, i: m.index});
  }
  return out;
}
function cDetect(q){
  if (/נקודת (ה)?איזון|דמי ניהול.{0,40}(מההפקד|מהצביר).{0,60}(מול|לעומת|או|אפשרות)/.test(q)) return "calc-fees";
  if (/קצב[הת]|פנסיה.{0,25}(חודשי|בפרישה|בגיל)|גיל (ה)?פרישה|מקדם/.test(q)) return "calc-pension";
  if (/(השוואת תשואות|תשואה של .{0,12}(מול|לעומת))|(\d\s*%.{0,25}(מול|לעומת|או).{0,25}\d\s*%)/.test(q) && !/דמי ניהול/.test(q)) return "calc-yield";
  if (/כמה (צריך|צריכים|אני צריך|צריכה) (לחסוך|להפקיד|לשים)|להגיע ל|יעד/.test(q)) return "calc-goal";
  if (/כמה (יצטבר|יהיה|יהיו|אקבל|אצבור|נצבור|יגיע)|ריבית דריבית|אחסוך|אפקיד|נפקיד|נחסוך|חיסכון של|לחסוך/.test(q)) return "calc-save";
  return "";
}
function cFromQuestion(q){
  const id = cDetect(q); if (!id) return null;
  const N = cParseNums(q), v = {}, used = new Set(), miss = [];
  const pick = (pred) => { const n = N.find((x, k) => !used.has(k) && pred(x)); if (!n) return undefined; used.add(N.indexOf(n)); return n.v; };
  const near = (x, re) => re.test(x.before);
  const isMonthly = x => /^\s*(ש"ח|₪)?\s*(בחודש|לחודש|חודשי|כל חודש)/.test(x.after) || /(חודשי|חודשית|בחודש|כל חודש|הפקדה)\s*(של)?\s*$/.test(x.before);
  const isBal = x => /(צבירה|צבור|יש לי|חסכתי|קיים|קיימת|חד.פעמי|הפקדה ראשונה)[^\d]{0,12}$/.test(x.before);
  const pctFee = x => x.unit === "pct" && /דמי ניהול|ד"נ|ד״נ/.test(x.before);
  const pctInfl = x => x.unit === "pct" && /אינפלציה|מדד/.test(x.before);
  const yrs = x => x.unit === "yr" && !/גיל|בגיל/.test(x.before);
  const money = x => !x.unit && (x.money || x.v >= 100);
  if (/פטור/.test(q)) v.ex = true;
  if (/תחילת החודש/.test(q)) v.begin = true;
  const I = pick(pctInfl); if (I !== undefined) v.I = I;
  if (id === "calc-pension"){
    v.emp = /עצמאי/.test(q) ? "self" : "sal";
    const coef = N.findIndex((x, k) => !used.has(k) && !x.unit && /מקדם\s*(של)?\s*$/.test(x.before)); if (coef >= 0){ used.add(coef); v.coef = N[coef].v; }
    const ret = N.findIndex((x, k) => !used.has(k) && /פרישה|לפרוש|פורש/.test(x.before) && x.v < 90); if (ret >= 0){ used.add(ret); v.ret = N[ret].v; }
    const age = N.findIndex((x, k) => !used.has(k) && !x.unit && /(גיל|בן|בת)\s*$/.test(x.before) && x.v < 90); if (age >= 0){ used.add(age); v.age = N[age].v; }
    const R = pick(x => x.unit === "pct" && /תשואה/.test(x.before)); if (R !== undefined) v.R = R;
    const F = pick(x => pctFee(x) && /צביר/.test(x.before + x.after)); if (F !== undefined) v.F = F;
    const DF = pick(x => pctFee(x)); if (DF !== undefined) v.dfee = DF;
    const b0 = pick(x => money(x) && isBal(x)); if (b0 !== undefined) v.bal0 = b0;
    if (v.emp === "sal"){ const s = pick(money); if (s !== undefined) v.sal = s; else miss.push("השכר החודשי"); }
    else {
      const p = pick(x => x.unit === "pct"); const m = pick(money);
      if (p !== undefined){ v.smode = "pct"; v.spct = p; if (m !== undefined) v.inc = m; else miss.push("ההכנסה החודשית"); }
      else if (m !== undefined){ if (/הכנס|מרוויח/.test(q) && !/מפקיד|הפקד|מפריש/.test(q)){ v.smode = "pct"; v.inc = m; } else { v.smode = "amt"; v.samt = m; } }
      else miss.push("ההכנסה או ההפקדה החודשית");
    }
    if (v.age === undefined) miss.push("הגיל היום");
  } else if (id === "calc-yield"){
    const ps = N.filter(x => x.unit === "pct" && !pctFee(x) && !pctInfl(x)); if (ps[0]) v.R1 = ps[0].v; if (ps[1]) v.R2 = ps[1].v; ps.forEach(x => used.add(N.indexOf(x)));
    v.rmode = "manual"; v.dmode = "dep";
    const b0 = pick(x => money(x) && isBal(x));
    const d = pick(x => money(x) && isMonthly(x)); if (d !== undefined) v.dep = d;
    v.bal0 = b0 ?? pick(money) ?? 0;
    const age = N.find(x => /גיל|בן |בת /.test(x.before) && !x.unit); if (age) v.age = age.v;
    const y = pick(yrs); if (y !== undefined){ v.age = v.age ?? 40; v.ret = v.age + y; }
    if (v.R1 === undefined || v.R2 === undefined) miss.push("שתי התשואות להשוואה (למשל 5% מול 7%)");
  } else if (id === "calc-fees"){
    const ps = N.filter(x => x.unit === "pct");
    const dep = ps.filter(x => /^\s*(מההפקד|מהפקד|מהפקדה)/.test(x.after)), acc = ps.filter(x => /^\s*(מהצביר|מצביר)/.test(x.after));
    if (dep.length >= 2 && acc.length >= 2){ v.d1 = dep[0].v; v.d2 = dep[1].v; v.a1 = acc[0].v; v.a2 = acc[1].v; }
    else if (ps.length >= 4){ [v.d1, v.a1, v.d2, v.a2] = ps.map(x => x.v); }
    else miss.push("דמי הניהול של שתי האפשרויות (מההפקדה ומהצבירה)");
    ps.forEach(x => used.add(N.indexOf(x)));
    const b0 = pick(x => money(x) && isBal(x)); if (b0 !== undefined) v.bal0 = b0;
    const d = pick(x => money(x) && isMonthly(x)); if (d !== undefined){ v.dmode = "dep"; v.dep = d; }
    if (v.bal0 === undefined){ const b = pick(money); if (b !== undefined) v.bal0 = b; }
    const ages = N.filter(x => /גיל|בן |בת /.test(x.before)); if (ages[0]) v.age = ages[0].v; if (ages[1]) v.ret = ages[1].v;
  } else {
    const Fv = pick(pctFee); if (Fv !== undefined) v.F = Fv;
    const R = pick(x => x.unit === "pct"); if (R !== undefined) v.R = R;
    const Y = pick(yrs) ?? (n => n !== undefined ? n / 12 : undefined)(pick(x => x.unit === "mo")); if (Y !== undefined) v.Y = Y;
    if (id === "calc-goal"){ v.T = pick(money); if (v.T === undefined) miss.push("סכום היעד"); }
    else {
      const i0 = pick(x => money(x) && isBal(x));
      const d = pick(x => money(x) && isMonthly(x)); if (d !== undefined) v.dep = d; else v.dep = 0;
      const i = i0 ?? pick(money); v.init = i ?? 0;
      if (!v.dep && !v.init) miss.push("סכום ההפקדה (חודשית או חד-פעמית)");
    }
    if (v.Y === undefined) miss.push("מספר שנים");
  }
  Object.keys(v).forEach(k => v[k] === undefined && delete v[k]);
  return {id, v, miss};
}
function calcChat(question){
  const r = cFromQuestion(question); if (!r) return false;
  const c = CALCS[r.id], title = (OFFICE.find(s => s.id === r.id) || {}).title || "";
  if (r.miss.length && r.miss.length >= 2 || (r.miss.length && !Object.keys(r.v).length)){
    chatMsg("a", `נראה שזו שאלה ל<b>${esc(title)}</b>. כדי לחשב חסר לי: <b>${esc(r.miss.join(", "))}</b>.<br>אפשר לכתוב שוב עם הנתונים, או לפתוח את המחשבון ולמלא שם.
      <div class="src-btns"><button type="button" class="hit-go" data-calcopen="${esc(JSON.stringify({id: r.id, v: r.v}))}">🧮 פתיחת ${esc(title)}</button></div>`);
    return true;
  }
  const keep = CSTATE[r.id]; delete CSTATE[r.id];
  const st = cVals(r.id); Object.assign(st, r.v);
  const vv = {}; c.fields.forEach(f => vv[f.k] = cNum(st[f.k], f));
  c.fields.filter(f => f.type === "num" && f.grp === undefined && f.k !== "init" && f.k !== "bal0").forEach(f => { if (vv[f.k] === "") vv[f.k] = 0; });
  let res; try { res = c.calc(vv); } catch (e) { res = null; }
  const used = c.fields.filter(f => (!f.show || f.show(st)) && f.grp === undefined && st[f.k] !== "" && st[f.k] !== false)
    .map(f => `${f.label.replace(/ \(.+\)$/, "")}: <b>${f.type === "chk" ? "כן" : f.type === "sel" ? esc((f.opts.find(o => String(o[0]) === String(st[f.k])) || [])[1] || "") : esc(st[f.k])}${r.v[f.k] === undefined && f.type !== "chk" && f.type !== "sel" ? "*" : ""}</b>`);
  const snapshot = JSON.stringify({id: r.id, v: {...st}});
  if (keep) CSTATE[r.id] = keep; else delete CSTATE[r.id];
  if (!res || typeof res === "string"){ chatMsg("a", `ניסיתי לחשב ב${esc(title)}, אבל חסרים נתונים. <div class="src-btns"><button type="button" class="hit-go" data-calcopen="${esc(snapshot)}">🧮 פתיחת המחשבון</button></div>`); return true; }
  chatMsg("a calc-ans", `<div class="hit-h">🧮 חישבתי ב<b>${esc(title)}</b>:</div>
    <ul class="calc-ans-l">${res.summary.slice(0, 7).map(([t, val, cls]) => `<li${cls === "hi" ? ' class="hi"' : ""}>${esc(t)}: <b>${val}</b></li>`).join("")}</ul>
    <details class="hit-more"><summary>הנתונים שבחישוב (* = ערך ברירת מחדל)</summary><p>${used.join(" · ")}</p></details>
    ${r.miss.length ? `<p class="muted">לא מצאתי בשאלה: ${esc(r.miss.join(", "))} – השתמשתי בברירת המחדל.</p>` : ""}
    <div class="src-btns"><button type="button" class="hit-go" data-calcopen="${esc(snapshot)}">🧮 פתיחה במחשבון עם הנתונים (גרף, טבלה ודוח ללקוח)</button></div>
    <p class="muted c-note">הערכה בלבד – תשואה קבועה, מס רווחי הון 25% על הרווח הריאלי.</p>`);
  return true;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-calcopen]"); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  let d; try { d = JSON.parse(b.dataset.calcopen); } catch (err) { return; }
  delete CSTATE[d.id]; Object.assign(cVals(d.id), d.v);
  goSect(d.id);
  if (matchMedia("(max-width:640px)").matches) document.getElementById("chatClose")?.click();
}, true);
