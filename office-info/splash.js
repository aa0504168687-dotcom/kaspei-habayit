/* ===== מסך כניסה – 19/12/2026, לבקשת ישעיה: רק הרקע והלוגו, שנייה אחת, והאתר נפתח לבד (בלי כיתוב ובלי כפתור).
   הגרסה הקודמת (עם ברכה, מטבעות וכפתור "כניסה למערכת") שמורה ב: גיבויים\2026-12-19\מסך-כניסה-לפני-קיצור
   מופיע פעם אחת בכל פתיחה של האתר בלשונית (sessionStorage) – רענון אוטומטי לא מחזיר אותו.
   כל השמות מתחילים ב-splash – כדי לא להתנגש בשמות אחרים באתר. */
(function(){
  try { if (sessionStorage.getItem("saiEntered") === "1" || location.protocol === "file:") return; } catch (e) { return; }
  const SHOW = 1000, FADE = 350;
  document.documentElement.classList.add("splash-on");
  document.body.insertAdjacentHTML("afterbegin", `
<style id="splashCss">
html.splash-on,html.splash-on body{overflow:hidden!important}
#saiSplash{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;
  background:radial-gradient(1200px 700px at 50% 42%,#2f5a52 0%,#1c3733 45%,#0f201d 100%);transition:opacity ${FADE}ms ease}
#saiSplash .sp-logo{width:clamp(120px,18vmin,180px);height:auto;filter:drop-shadow(0 10px 30px rgba(0,0,0,.45));animation:spIn .45s ease-out both}
#saiSplash.sp-out{opacity:0}
@keyframes spIn{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){#saiSplash .sp-logo{animation:none}}
</style>
<div id="saiSplash" aria-hidden="true">
  <svg class="sp-logo" viewBox="0 0 58 58">
    <rect x="3" y="3" width="52" height="52" fill="none" stroke="#fff" stroke-width="5"/>
    <path d="M15 14 V43 H43 V14" fill="none" stroke="#fff" stroke-width="5"/>
    <rect x="25" y="0" width="8" height="28" fill="#d9844b"/>
    <rect x="25" y="32" width="8" height="7" fill="#d9844b"/>
  </svg>
</div>`);
  try { sessionStorage.setItem("saiEntered", "1"); } catch (e) {}
  const root = document.getElementById("saiSplash");
  setTimeout(() => root.classList.add("sp-out"), SHOW);
  setTimeout(() => { root.remove(); document.getElementById("splashCss")?.remove(); document.documentElement.classList.remove("splash-on");
    try { document.getElementById("gq")?.focus({preventScroll: true}); } catch (e) {} }, SHOW + FADE);
})();
