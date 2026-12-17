/* ===== 16/12/2026: עמוד כניסה לעובדים (כיתוב של עידוד והצלחה, לא של שיווק ללקוחות) – לוגו, מטבעות ₪, סימני הצלחה וגרף עולה. נכנסים רק בלחיצה על "כניסה למערכת" =====
   מופיע פעם אחת בכל פתיחה של האתר בלשונית (sessionStorage) – רענון אוטומטי של האתר לא מחזיר אותו.
   הכול מצויר כאן, בלי קבצים או גופנים מבחוץ. מי שביקש במחשב "פחות תנועה" – מקבל את העמוד בלי אנימציות.
   כל השמות מתחילים ב-splash – כדי לא להתנגש בשמות אחרים באתר. */
(function(){
  try { if (sessionStorage.getItem("saiEntered") === "1" || location.protocol === "file:") return; } catch (e) { return; }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const h = new Date().getHours(), hello = h < 12 ? "בוקר טוב" : h < 17 ? "צהריים טובים" : "ערב טוב";
  document.documentElement.classList.add("splash-on");
  document.body.insertAdjacentHTML("afterbegin", `
<style id="splashCss">
html.splash-on,html.splash-on body{overflow:hidden!important}
#saiSplash{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;overflow:hidden;color:#fff;direction:rtl;
  font-family:system-ui,"Segoe UI",Arial,sans-serif;background:radial-gradient(1200px 700px at 50% 38%,#2f5a52 0%,#1c3733 45%,#0f201d 100%)}
#saiSplash canvas{position:absolute;inset:0;width:100%;height:100%}
#saiSplash .sp-glow{position:absolute;width:70vmin;height:70vmin;border-radius:50%;left:50%;top:42%;transform:translate(-50%,-50%);
  background:radial-gradient(circle,rgba(233,184,114,.28),rgba(233,184,114,0) 65%);animation:spPulse 4s ease-in-out infinite}
#saiSplash .sp-card{position:relative;text-align:center;padding:4vmin 6vmin;max-width:92vw}
#saiSplash .sp-logo{width:clamp(110px,16vmin,170px);height:auto;filter:drop-shadow(0 10px 30px rgba(0,0,0,.45))}
#saiSplash .sp-logo .sp-st{stroke-dasharray:240;stroke-dashoffset:240;animation:spDraw 1.4s .2s cubic-bezier(.6,.1,.3,1) forwards}
#saiSplash .sp-logo .sp-bar{transform-origin:29px 28px;transform:scaleY(0);animation:spRise .7s 1.3s cubic-bezier(.3,1.6,.5,1) forwards}
#saiSplash .sp-logo .sp-dot{opacity:0;animation:spFade .4s 1.8s forwards}
#saiSplash .sp-hello{margin:2.2vmin 0 0;font-size:clamp(1rem,2.2vmin,1.3rem);color:#e9d3a6;opacity:0;animation:spUp .7s 1.6s forwards}
#saiSplash h1{margin:.4vmin 0 0;font-size:clamp(2.2rem,7vmin,4.6rem);font-weight:800;letter-spacing:-.01em;line-height:1.05;
  background:linear-gradient(90deg,#fff 0%,#f6dfae 35%,#fff 55%,#e9b872 80%,#fff 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;
  opacity:0;animation:spUp .8s 1.8s forwards,spShine 6s 2.8s linear infinite}
#saiSplash .sp-slogan{margin:.8vmin 0 0;font-size:clamp(1.1rem,3vmin,1.7rem);color:#f1c48d;font-weight:600;opacity:0;animation:spUp .8s 2.1s forwards}
#saiSplash .sp-bsd{position:absolute;top:14px;right:18px;color:#e9d3a6;font-size:.95rem;opacity:.85;z-index:2}
#saiSplash .sp-prom{display:flex;gap:clamp(8px,2vmin,22px);justify-content:center;flex-wrap:wrap;margin:3vmin 0 0;padding:0;list-style:none}
#saiSplash .sp-prom li{display:flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(233,184,114,.35);
  font-size:clamp(.85rem,1.9vmin,1.05rem);backdrop-filter:blur(2px);opacity:0;animation:spUp .6s forwards}
#saiSplash .sp-prom li:nth-child(1){animation-delay:2.5s}#saiSplash .sp-prom li:nth-child(2){animation-delay:2.75s}#saiSplash .sp-prom li:nth-child(3){animation-delay:3s}
#saiSplash .sp-prom b{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#e9b872;color:#1c3733;font-size:.8rem}
#saiSplash .sp-go{position:relative;overflow:hidden;margin:4.5vmin 0 0;padding:clamp(14px,2.2vmin,20px) clamp(34px,6vmin,64px);border:0;border-radius:999px;cursor:pointer;
  font:inherit;font-size:clamp(1.1rem,2.8vmin,1.5rem);font-weight:800;color:#1c3733;background:linear-gradient(135deg,#f6dfae,#e9b872 45%,#d9844b);
  box-shadow:0 14px 34px -12px rgba(233,150,80,.8),inset 0 1px 0 rgba(255,255,255,.6);opacity:0;animation:spUp .7s 3.3s forwards;transition:transform .15s ease,box-shadow .15s ease}
#saiSplash .sp-go::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.65),transparent);animation:spSweep 2.8s 4s ease-in-out infinite}
#saiSplash .sp-go:hover{transform:translateY(-2px) scale(1.03);box-shadow:0 18px 40px -12px rgba(233,150,80,.95),inset 0 1px 0 rgba(255,255,255,.6)}
#saiSplash .sp-go:focus-visible{outline:3px solid #fff;outline-offset:4px}
#saiSplash .sp-go span{display:inline-block;margin-inline-start:10px;transition:transform .2s}
#saiSplash .sp-go:hover span{transform:translateX(-5px)}
#saiSplash .sp-foot{position:absolute;bottom:2.4vmin;left:0;right:0;text-align:center;font-size:.8rem;color:rgba(255,255,255,.5)}
#saiSplash.sp-out{animation:spOut .75s cubic-bezier(.6,0,.4,1) forwards}
#saiSplash.sp-out .sp-card{animation:spZoom .75s cubic-bezier(.6,0,.4,1) forwards}
@keyframes spDraw{to{stroke-dashoffset:0}}
@keyframes spRise{to{transform:scaleY(1)}}
@keyframes spFade{to{opacity:1}}
@keyframes spUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes spShine{to{background-position:-250% 0}}
@keyframes spPulse{0%,100%{opacity:.7;transform:translate(-50%,-50%) scale(1)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}}
@keyframes spSweep{0%{left:-60%}60%,100%{left:130%}}
@keyframes spOut{to{opacity:0;visibility:hidden}}
@keyframes spZoom{to{transform:scale(1.12);filter:blur(3px)}}
@media (prefers-reduced-motion: reduce){#saiSplash *,#saiSplash{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}}
</style>
<div id="saiSplash" role="dialog" aria-modal="true" aria-label="כניסה למערכת העבודה של המשרד">
  <canvas id="splashCv" aria-hidden="true"></canvas>
  <div class="sp-glow" aria-hidden="true"></div>
  <div class="sp-card">
    <svg class="sp-logo" viewBox="0 0 58 58" aria-hidden="true">
      <rect class="sp-st" x="3" y="3" width="52" height="52" fill="none" stroke="#fff" stroke-width="5"/>
      <path class="sp-st" d="M15 14 V43 H43 V14" fill="none" stroke="#fff" stroke-width="5"/>
      <rect class="sp-bar" x="25" y="0" width="8" height="28" fill="#d9844b"/>
      <rect class="sp-dot" x="25" y="32" width="8" height="7" fill="#d9844b"/>
    </svg>
    <p class="sp-hello" id="splashHello">${hello} 👋</p>
    <h1>בעזרת ה' – יום מוצלח!</h1>
    <p class="sp-slogan">מערכת העבודה של המשרד · ישעיה גליק – בטוח בשבילך</p>
    <ul class="sp-prom"><li><b>✓</b>בסייעתא דשמיא בכל המשימות היום</li><li><b>★</b>ה' יצליח דרכנו</li><li><b>↑</b>ברכה והצלחה במעשה ידינו</li></ul>
    <button type="button" class="sp-go" id="splashGo">כניסה למערכת<span aria-hidden="true">←</span></button>
  </div>
  <div class="sp-bsd" aria-hidden="true">בס"ד</div>
  <div class="sp-foot">"וִיהִי נֹעַם ה' אֱלֹקֵינוּ עָלֵינוּ, וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנָה עָלֵינוּ" · מערכת פנימית לעובדי המשרד</div>
</div>`);

  /* שם העובד בברכה – "בוקר טוב, אפרים" (אם השרת מכיר אותו) */
  fetch("api/whoami", {cache: "no-store"}).then(r => r.json()).then(d => {
    const first = String((d && d.name) || "").trim().split(/\s+/)[0], el = document.getElementById("splashHello");
    if (first && el) el.textContent = `${hello}, ${first} 👋`;
  }).catch(() => {});
  const root = document.getElementById("saiSplash"), cv = document.getElementById("splashCv"), cx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, run = true, t0 = performance.now(), parts = [], burst = [];
  const GOLD = ["#f6dfae", "#e9b872", "#d9a35a", "#f1c48d"];
  const GLYPHS = ["₪", "₪", "₪", "✓", "★", "%", "↑"];
  function size(){ dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function spawn(y){
    const g = GLYPHS[Math.floor(Math.random() * GLYPHS.length)], coin = g === "₪";
    return {x: Math.random() * W, y: y ?? H + 30, r: coin ? 10 + Math.random() * 12 : 8 + Math.random() * 8, g, coin,
      vy: .25 + Math.random() * .7, vx: (Math.random() - .5) * .25, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .02,
      a: .15 + Math.random() * .45, c: GOLD[Math.floor(Math.random() * GOLD.length)], ph: Math.random() * 6.28};
  }
  function coin(p){
    const sx = Math.abs(Math.cos(p.rot)) * .8 + .2;   /* המטבע "מסתובב" */
    cx.save(); cx.translate(p.x, p.y); cx.scale(sx, 1); cx.globalAlpha = p.a;
    const gr = cx.createRadialGradient(-p.r * .3, -p.r * .3, 1, 0, 0, p.r);
    gr.addColorStop(0, "#fff3d6"); gr.addColorStop(.5, "#e9b872"); gr.addColorStop(1, "#a8702e");
    cx.fillStyle = gr; cx.beginPath(); cx.arc(0, 0, p.r, 0, 6.283); cx.fill();
    cx.strokeStyle = "rgba(255,240,200,.7)"; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(0, 0, p.r * .78, 0, 6.283); cx.stroke();
    cx.fillStyle = "#7a4d17"; cx.font = `700 ${p.r * 1.05}px system-ui,Arial`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("₪", 0, 1);
    cx.restore();
  }
  function glyph(p){
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot * .3); cx.globalAlpha = p.a * (.7 + .3 * Math.sin(p.ph));
    cx.fillStyle = p.c; cx.font = `700 ${p.r * 2}px system-ui,Arial`; cx.textAlign = "center"; cx.textBaseline = "middle";
    cx.shadowColor = "rgba(233,184,114,.8)"; cx.shadowBlur = 10; cx.fillText(p.g, 0, 0); cx.restore();
  }
  /* גרף הצלחה עולה בתחתית המסך – מצטייר לאט ומקבל זוהר */
  const PTS = [.08, .14, .11, .22, .19, .31, .28, .42, .39, .55, .5, .66, .74, .88];
  function chart(now){
    const k = Math.min(1, (now - t0 - 600) / 2600); if (k <= 0) return;
    const base = H * .97, top = H * .55, n = PTS.length - 1, upto = k * n;
    const P = i => [W * .04 + (W * .92) * (i / n), base - (base - top) * PTS[i]];
    cx.save();
    const area = cx.createLinearGradient(0, top, 0, base); area.addColorStop(0, "rgba(233,184,114,.22)"); area.addColorStop(1, "rgba(233,184,114,0)");
    cx.beginPath(); cx.moveTo(P(0)[0], base);
    for (let i = 0; i <= Math.floor(upto); i++) cx.lineTo(...P(i));
    const f = upto - Math.floor(upto), last = Math.floor(upto);
    let end = P(last); if (last < n){ const a = P(last), b = P(last + 1); end = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; cx.lineTo(...end); }
    cx.lineTo(end[0], base); cx.closePath(); cx.fillStyle = area; cx.fill();
    cx.beginPath(); cx.moveTo(...P(0)); for (let i = 1; i <= last; i++) cx.lineTo(...P(i)); cx.lineTo(...end);
    cx.strokeStyle = "rgba(246,223,174,.85)"; cx.lineWidth = 3; cx.lineJoin = "round"; cx.shadowColor = "#e9b872"; cx.shadowBlur = 14; cx.stroke();
    cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(end[0], end[1], 4.5 + Math.sin(now / 200) * 1.2, 0, 6.283); cx.fill();
    cx.restore();
  }
  function frame(now){
    if (!run) return;
    cx.clearRect(0, 0, W, H);
    chart(now);
    parts.forEach(p => { p.y -= p.vy; p.x += p.vx + Math.sin((now / 1400) + p.ph) * .15; p.rot += p.vr * 3; p.ph += .03;
      if (p.y < -40) Object.assign(p, spawn()); p.coin ? coin(p) : glyph(p); });
    burst = burst.filter(b => (b.life -= 1) > 0);
    burst.forEach(b => { b.x += b.vx; b.y += b.vy; b.vy += .18; b.rot += .15; b.a = Math.min(1, b.life / 40); b.coin ? coin(b) : glyph(b); });
    requestAnimationFrame(frame);
  }
  size(); addEventListener("resize", size);
  if (!calm){
    const n = Math.round(Math.min(70, Math.max(26, W * H / 26000)));
    for (let i = 0; i < n; i++) parts.push(spawn(Math.random() * H));
    requestAnimationFrame(frame);
  } else { cx.clearRect(0, 0, W, H); t0 = -1e9; chart(performance.now()); }

  /* כניסה: פיצוץ מטבעות מהכפתור, והעמוד נפתח */
  let gone = false;
  function enter(){
    if (gone) return; gone = true;
    try { sessionStorage.setItem("saiEntered", "1"); } catch (e) {}
    const b = document.getElementById("splashGo").getBoundingClientRect(), ox = b.left + b.width / 2, oy = b.top + b.height / 2;
    if (!calm) for (let i = 0; i < 46; i++){ const a = Math.random() * 6.283, s = 4 + Math.random() * 8, p = spawn(oy);
      burst.push(Object.assign(p, {x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4, a: 1, life: 60 + Math.random() * 30})); }
    setTimeout(() => root.classList.add("sp-out"), calm ? 0 : 320);
    setTimeout(() => { run = false; root.remove(); document.getElementById("splashCss")?.remove(); document.documentElement.classList.remove("splash-on");
      try { document.getElementById("gq")?.focus({preventScroll: true}); } catch (e) {} }, calm ? 300 : 1100);
  }
  document.getElementById("splashGo").addEventListener("click", enter);
  root.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); enter(); } });
  setTimeout(() => { try { document.getElementById("splashGo").focus({preventScroll: true}); } catch (e) {} }, calm ? 0 : 3400);
})();
