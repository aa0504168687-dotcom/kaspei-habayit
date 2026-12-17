/* עותק "מידע כללי" – אין כאן שרת ואין נתוני לקוחות.
   כל בקשה לשרת נענית מכאן: נתונים כלליים מהקובץ general_data.js, וכל השאר – ריק. */
(function(){
  window.SAI_GENERAL = true;
  const ok = d => Promise.resolve(new Response(JSON.stringify(d), {status: 200, headers: {"Content-Type": "application/json"}}));
  const real = window.fetch.bind(window);
  window.fetch = function(url, opt){
    const u = String(url && url.url || url).replace(/^\/+/, "").split("?")[0];
    if (!/^api\//.test(u)) return /^https?:/.test(u) ? real(url, opt) : Promise.reject(new Error("לא זמין בעותק"));
    if (u === "api/store") return (opt && opt.method === "POST") ? ok({ok: false}) : ok(window.GEN_STORE || {});
    if (u === "api/indices") return ok(window.GEN_INDICES || {});
    if (u === "api/whoami") return ok({admin: false, logged: false, user: "", name: ""});
    if (u === "api/version") return ok({v: "general"});
    if (u === "api/quick"){   /* הסימניות נשמרות בדפדפן הזה בלבד */
      if (opt && opt.method === "POST"){ try { const d = JSON.parse(opt.body || "{}"); localStorage.setItem("genQuick", JSON.stringify(d.list || [])); } catch (e) {} return ok({ok: true}); }
      let l = null; try { l = JSON.parse(localStorage.getItem("genQuick") || "null"); } catch (e) {}
      return ok({list: Array.isArray(l) ? l : ["health", "agent", "contacthub"]});
    }
    return Promise.reject(new Error("לא זמין בעותק המידע הכללי"));
  };
  try { localStorage.removeItem("saiQuickCache"); } catch (e) {}
  const css = document.createElement("style");
  css.textContent = `#xMorning,#xHealthBtn,#xSnzBtn,#xMineBtn,#xCallBtn,#xCardBtn,#chatFab,#chat,#editBtn,#logoutBtn,#mailHeroBtn,.nav-part-client{display:none!important}
  .gen-tag{display:inline-block;margin-inline-start:8px;padding:2px 10px;border-radius:999px;background:#e4efdf;color:#2f4a3f;font-size:.8rem;font-weight:700}`;
  document.head.appendChild(css);
  document.addEventListener("DOMContentLoaded", () => {
    document.title = "מידע כללי – " + document.title;
    const sl = document.querySelector("#saiSplash .sp-slogan"); if (sl) sl.textContent = "מידע כללי למשרד · ישעיה גליק – בטוח בשבילך";
    const b = document.querySelector(".titlebar .clean-brand, .titlebar"); if (b && !document.querySelector(".gen-tag")) b.insertAdjacentHTML("beforeend", '<span class="gen-tag">📚 מידע כללי בלבד</span>');
  });
})();
