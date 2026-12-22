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
  /* עמוד הבית החדש */
  #s-home .home-hi{display:none!important}
  html[data-clean="1"] #s-home .portals{grid-auto-rows:auto!important;flex:none!important}
  html[data-clean="1"] #s-home .blk:last-child{flex:none!important}
  html[data-clean="1"] #s-home .portal{padding:14px 8px!important}
  .gen-home{display:flex;flex-direction:column;gap:18px;margin-bottom:18px}
  .gh-hero{position:relative;text-align:center;padding:clamp(22px,4vh,40px) 16px;border-radius:20px;color:#fff;background:linear-gradient(135deg,#24403a,#2f4a3f 55%,#3d5c4f);box-shadow:0 10px 30px rgba(36,64,58,.18)}
  .gh-bsd{position:absolute;top:10px;right:16px;font-size:.85rem;opacity:.8}
  .gh-hero h2{margin:0;font-size:clamp(1.3rem,2.4vw,1.9rem);font-weight:800;color:#fff}
  .gh-date{margin:6px 0 16px;color:#e9d3a6;font-size:.95rem}
  .gh-search{display:flex;align-items:center;gap:10px;max-width:640px;margin:0 auto;padding:4px 18px;border-radius:999px;background:#fff;box-shadow:0 6px 18px rgba(0,0,0,.15)}
  .gh-search input{flex:1;border:0;outline:0;font:inherit;font-size:1.05rem;padding:12px 0;background:transparent;color:#1d2b27}
  .gh-grid{columns:250px;column-gap:16px}
  .gh-cat{break-inside:avoid;margin:0 0 16px;background:#fff;border:1px solid #ebe7dd;border-top:5px solid var(--c);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
  .gh-head{display:flex;align-items:center;gap:10px;width:100%;padding:14px 16px;border:0;background:var(--bg);cursor:pointer;font:inherit;color:var(--c);text-align:right}
  .gh-head b{font-size:1.1rem;flex:1;white-space:nowrap}.gh-head small{font-size:.8rem;opacity:.8;white-space:nowrap}
  .gh-ic{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#fff;font-size:1.25rem;box-shadow:0 2px 6px rgba(0,0,0,.06)}
  .gh-links{display:flex;flex-direction:column;padding:6px}
  .gh-link{display:flex;align-items:center;gap:10px;padding:9px 10px;border:0;border-radius:10px;background:transparent;cursor:pointer;font:inherit;font-size:.95rem;color:#2a2f2c;text-align:right}
  .gh-link span{width:22px;text-align:center}
  .gh-link:hover,.gh-link:focus-visible{background:var(--bg);color:var(--c)}
  .gh-head:hover{filter:brightness(.97)}
  .gen-tag{display:inline-block;margin-inline-start:8px;padding:2px 10px;border-radius:999px;background:#e4efdf;color:#2f4a3f;font-size:.8rem;font-weight:700}`;
  document.head.appendChild(css);
  document.addEventListener("DOMContentLoaded", () => {
    document.title = "מידע כללי – " + document.title;
    const sl = document.querySelector("#saiSplash .sp-slogan"); if (sl) sl.textContent = "מידע כללי למשרד · ישעיה גליק – בטוח בשבילך";
    const b = document.querySelector(".titlebar .clean-brand, .titlebar"); if (b && !document.querySelector(".gen-tag")) b.insertAdjacentHTML("beforeend", '<span class="gen-tag">📚 מידע כללי בלבד</span>');
    genHome();
    /* עמוד הבית נבנה מחדש בכל מעבר – מחזירים את התצוגה החדשה בכל פעם */
    const ds = document.getElementById("dataSections") || document.body;
    new MutationObserver(() => { const h = document.getElementById("s-home"); if (h && !h.querySelector(".gen-home")) genHome(); }).observe(ds, {childList: true, subtree: true});
  });
  /* 17/12/2026: עמוד בית מסודר – ברכה, חיפוש גדול, וארבע קטגוריות עם כל הלשוניות שלהן בלחיצה אחת */
  const GEN_CATS = [
    {gid: "cos", ic: "🏢", t: "חברות הביטוח", c: "#2f5687", bg: "#eef3fa"},
    {gid: "contacts", go: "contacthub", ic: "📞", t: "יצירת קשר", c: "#b0506a", bg: "#fbeff2"},
    {gid: "pension", ic: "💰", t: "פנסיה והשקעות", c: "#8a6a2c", bg: "#faf5ea"},
    {gid: "calcs", ic: "🧮", t: "מחשבונים והשוואות", c: "#a8632e", bg: "#fcf3ea"},
    {gid: "learn", ic: "📚", t: "הדרכה וידע", c: "#6b4485", bg: "#f5f0f9"}];
  const esc2 = x => String(x).replace(/[&<>"]/g, m => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[m]));
  /* 22/12/2026: כל לשונית מקבלת קישור ישיר – גם מה שמאוחד בלשונית אחת (למשל "כשרות") */
  function genList(gid){
    const ok = x => x && x.group === gid && visibleSect(x);
    if (gid === "contacts") return GROUP_ORDER.contacts.map(id => OFFICE.find(x => x.id === id)).filter(ok);
    return cubeItems(gid).flatMap(s => { const m = saiMergeOf(s.id); if (!m) return [s];
      const l = m.parts.map(p => OFFICE.find(x => x.id === p[0])).filter(ok); return l.length ? l : [s]; });
  }
  function genHome(){
    const h = document.getElementById("s-home"); if (!h || h.querySelector(".gen-home")) return;
    let items; try { items = GEN_CATS.map(c => ({...c, list: genList(c.gid)})); } catch (e) { return; }
    const hi = h.querySelector(".home-hi"), date = hi && hi.querySelector("p") ? hi.querySelector("p").textContent : "";
    const hr = new Date().getHours(), hello = hr < 12 ? "בוקר טוב" : hr < 17 ? "צהריים טובים" : "ערב טוב";
    const icon = id => { try { return ico(id); } catch (e) { return "▪"; } };
    const wrap = document.createElement("div"); wrap.className = "gen-home";
    wrap.innerHTML = `<div class="gh-hero"><div class="gh-bsd">בס"ד</div><h2>${hello}, שיהיה יום מוצלח בעזרת ה'</h2><p class="gh-date">${esc2(date)}</p>
      <label class="gh-search"><span aria-hidden="true">🔎</span><input type="search" id="ghQ" placeholder="מה מחפשים? חברה, טלפון, מייל, מסלול, טופס…" autocomplete="off"></label></div>
      <div class="gh-grid">${items.map(c => `<section class="gh-cat" style="--c:${c.c};--bg:${c.bg}">
        <button type="button" class="gh-head" data-goto="${c.go || "g-" + c.gid}"><span class="gh-ic">${c.ic}</span><b>${c.t}</b><small>${c.list.length} ←</small></button>
        <div class="gh-links">${c.list.map(s => `<button type="button" class="gh-link" data-goto="${s.id}"><span>${icon(s.id)}</span>${esc2(s.title)}</button>`).join("")}</div></section>`).join("")}</div>`;
    h.prepend(wrap);
    const q = wrap.querySelector("#ghQ"), gq = document.getElementById("gq");
    if (q && gq) q.addEventListener("input", () => { gq.value = q.value; gq.dispatchEvent(new Event("input", {bubbles: true})); if (q.value) gq.focus(); });
  }
})();
