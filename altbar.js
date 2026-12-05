// ✨ Sade alt çubuk (telefon): yazı kutusunun altındaki 10 düğme tek satıra iner.
// Görünür kalanlar: ➕ (menü), yazı kutusu, 😊 emoji ve sağda 🎙️ sesli mesaj; yazmaya başlayınca 🎙️ yerine ➤ Gönder gelir.
// Fotoğraf, GIF, şekilli yazı, anket, oyun, hızlı yanıt, sesle yaz gibi düğmeler ➕ menüsünde renkli simgelerle durur.
// Düğmelerin kendisine dokunulmaz: gizlenirler, menüdeki simge onların kendi düğmesine basar; her şey eskisi gibi çalışır.
// Menünün arka planı temanın panel renginden gelir: açık temalarda da yazılar okunur.
// Bilgisayarda (geniş ekran) hiçbir şey değişmez.
const st = document.createElement("style");
st.textContent =
  "@media (max-width:760px){" +
  "html body #sf{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:6px!important;grid-template-columns:none!important}" +
  "html body #sf>.nab-h{display:none!important}" +
  "html body #sf>#in{order:1;flex:1 1 auto!important;min-width:0!important;width:auto!important;height:46px!important;border-radius:23px!important;padding:0 16px!important;margin:0!important;grid-column:auto!important}" +
  "html body #sf>.nab-plus{order:0}html body #sf>.ebtn{order:2}html body #sf>.nab-mic{order:3}html body #sf>.nab-send{order:4}" +
  // Yuvarlak düğmeler
  "html body #sf>.nab-plus,html body #sf>.nab-send,html body #sf>.nab-mic,html body #sf>.ebtn{flex:0 0 46px!important;width:46px!important;height:46px!important;min-width:0!important;padding:0!important;margin:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;grid-column:auto!important;-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.3,1.6,.5,1),box-shadow .2s,opacity .2s}" +
  "html body #sf>.ebtn{flex-basis:40px!important;width:40px!important;background:none!important;border:0!important;font-size:24px!important;opacity:.85}" +
  "html body #sf>.nab-plus{border:0!important;color:#1a1300!important;font-size:30px!important;font-weight:400!important;line-height:1!important;background:linear-gradient(145deg,#ffe08a,#f0b429)!important;box-shadow:0 6px 16px -4px rgba(240,180,41,.7),inset 0 1px 0 rgba(255,255,255,.6)!important}" +
  "html body #sf>.nab-plus.nab-on{transform:rotate(45deg) scale(1.05);background:linear-gradient(145deg,#ff8a80,#e5484d)!important;color:#fff!important;box-shadow:0 6px 16px -4px rgba(229,72,77,.7),inset 0 1px 0 rgba(255,255,255,.4)!important}" +
  "html body #sf>.nab-send{border:0!important;font-size:0!important;color:#1a1300!important;background:linear-gradient(145deg,#ffe08a,#f0b429)!important;box-shadow:0 6px 16px -4px rgba(240,180,41,.75),inset 0 1px 0 rgba(255,255,255,.6)!important}" +
  "html body #sf>.nab-send::before{content:'➤';font-size:21px;line-height:1;margin-left:3px}" +
  "html body #sf>.nab-mic{border:0!important;font-size:22px!important;background:linear-gradient(145deg,#ff9a8b,#e5484d)!important;box-shadow:0 6px 16px -4px rgba(229,72,77,.6),inset 0 1px 0 rgba(255,255,255,.45)!important}" +
  "html body #sf>.nab-plus:active,html body #sf>.nab-send:active,html body #sf>.nab-mic:active{transform:scale(.88)}" +
  // Boşken 🎙️, yazınca ➤
  "html body #sf.nab-ready:not(.nab-typing)>.nab-send{display:none!important}" +
  "html body #sf.nab-typing>.nab-mic{display:none!important}" +
  "html body #sf.nab-typing>.nab-send{animation:nabPop .28s cubic-bezier(.3,1.6,.5,1)}" +
  "html body #sf:not(.nab-typing)>.nab-mic{animation:nabPop .28s cubic-bezier(.3,1.6,.5,1)}" +
  "}" +
  "@media (min-width:761px){.nab-plus{display:none!important}}" +
  // ➕ menüsü
  ".nab-back{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147469000;background:rgba(5,10,18,.5);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);animation:nabFade .2s ease both}" +
  ".nab-sheet{position:fixed;left:10px;right:10px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:2147469001;padding:16px 10px 12px;border-radius:24px;" +
  "background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,0) 50%),var(--panel,#16202c);border:1px solid var(--line,rgba(255,255,255,.09));box-shadow:0 20px 50px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06);animation:nabUp .32s cubic-bezier(.2,1.2,.4,1) both;transform-origin:12% 100%}" +
  ".nab-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 4px}" +
  ".nab-t{display:flex;flex-direction:column;align-items:center;gap:7px;padding:0!important;border:0!important;background:none!important;color:var(--text,#e8eef5)!important;font-size:12px!important;font-weight:600!important;min-width:0;-webkit-tap-highlight-color:transparent;animation:nabIn .4s cubic-bezier(.2,1.5,.5,1) both;animation-delay:calc(var(--n,0) * 35ms)}" +
  ".nab-t span:last-child{display:block;width:100%;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".nab-i{position:relative;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:18px;font-size:27px;overflow:hidden;" +
  "background:linear-gradient(145deg,hsl(var(--h),82%,62%),hsl(calc(var(--h) + 28),78%,42%));box-shadow:0 8px 18px -6px hsla(var(--h),85%,55%,.7),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -3px 6px rgba(0,0,0,.18);transition:transform .15s cubic-bezier(.3,1.6,.6,1)}" +
  ".nab-i::before{content:'';position:absolute;left:0;right:0;top:0;height:50%;background:linear-gradient(180deg,rgba(255,255,255,.32),rgba(255,255,255,0));pointer-events:none}" +
  ".nab-i b{position:relative;font-weight:400;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}" +
  ".nab-t:active .nab-i{transform:scale(.86)}" +
  ".nab-t.nab-act .nab-i{box-shadow:0 0 0 2.5px var(--panel,#16202c),0 0 0 5px var(--lamp,#f0c24b)}" +
  "@keyframes nabUp{from{opacity:0;transform:translateY(24px) scale(.92)}to{opacity:1;transform:none}}" +
  "@keyframes nabFade{from{opacity:0}to{opacity:1}}" +
  "@keyframes nabIn{from{opacity:0;transform:translateY(12px) scale(.6)}to{opacity:1;transform:none}}" +
  "@keyframes nabPop{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}" +
  "@media (prefers-reduced-motion:reduce){.nab-back,.nab-sheet,.nab-t,html body #sf>*{animation:none!important}}";
document.head.appendChild(st);

const $ = (i) => document.getElementById(i);
const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const mob = () => window.innerWidth <= 760;
// Kısa adlar ve renk tonları (düğmenin başlığına göre)
const NAMES = [
  [/fotoğraf/i, "Fotoğraf", 205], [/gif/i, "GIF", 300], [/şekilli|yazı stili/i, "Yazı stili", 265],
  [/anket/i, "Anket", 150], [/oyun/i, "Oyun", 20], [/hızlı/i, "Hızlı yanıt", 45], [/sesle yaz/i, "Sesle yaz", 185],
  [/sesli mesaj/i, "Sesli mesaj", 355], [/konum/i, "Konum", 120], [/dosya|belge/i, "Belge", 230]
];
function info(b) {
  const t = (b.title || b.getAttribute("aria-label") || b.textContent || "").trim();
  for (const n of NAMES) if (n[0].test(t)) return [n[1], n[2]];
  let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 360;
  return [t.slice(0, 14) || "Seçenek", h];
}
const isSend = (b) => b.type === "submit" || /^gönder$/i.test(b.textContent.trim());

let plus = null, back = null, sheet = null, busy = false;
function close() {
  if (back) back.remove(); if (sheet) sheet.remove();
  back = sheet = null;
  if (plus) { plus.classList.remove("nab-on"); plus.setAttribute("aria-expanded", "false"); }
}
function open() {
  const f = $("sf"); if (!f) return;
  const list = Array.from(f.querySelectorAll(":scope > button.nab-h"));
  if (!list.length) return;
  back = E("div", "nab-back"); back.onclick = close;
  sheet = E("div", "nab-sheet"); sheet.setAttribute("role", "menu");
  const g = E("div", "nab-grid");
  list.forEach((b, n) => {
    const [name, hue] = info(b);
    const t = E("button", "nab-t"); t.type = "button"; t.setAttribute("role", "menuitem");
    t.style.setProperty("--n", String(n));
    if (b.getAttribute("aria-pressed") === "true" || b.classList.contains("on")) t.classList.add("nab-act");
    const ic = E("span", "nab-i"); ic.style.setProperty("--h", String(hue));
    ic.appendChild(E("b", "", (b.textContent || "•").trim().slice(0, 3)));
    t.appendChild(ic); t.appendChild(E("span", "", name));
    // Dokunuş bitince bas: GIF gibi "dışarı dokununca kapan" pencereler hemen kapanmasın
    t.onclick = (e) => { e.preventDefault(); e.stopPropagation(); close(); setTimeout(() => b.click(), 0); };
    g.appendChild(t);
  });
  sheet.appendChild(g);
  // Bulanık arka plan alt çubuğun üstünde biter: ➕/× net görünür ve basılabilir
  const top = f.getBoundingClientRect().top;
  if (top > 0 && top < innerHeight) {
    back.style.bottom = Math.round(innerHeight - top) + "px";
    sheet.style.bottom = Math.round(innerHeight - top + 8) + "px";
  }
  document.body.appendChild(back); document.body.appendChild(sheet);
  plus.classList.add("nab-on"); plus.setAttribute("aria-expanded", "true");
  if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
}

// Formdaki düğmeleri sınıflandır: kalanlar görünür, diğerleri menüye
function tidy() {
  const f = $("sf"), inp = $("in");
  if (!f || !inp) return false;
  busy = true;
  if (!plus || !plus.isConnected) {
    plus = E("button", "nab-plus", "+"); plus.type = "button"; plus.title = "Ekle"; plus.setAttribute("aria-label", "Ekle: fotoğraf, GIF, anket, oyun…"); plus.setAttribute("aria-expanded", "false");
    plus.onclick = (e) => { e.preventDefault(); if (sheet) close(); else open(); };
    f.insertBefore(plus, f.firstChild);
  }
  let mic = null, send = null;
  Array.from(f.children).forEach((b) => {
    if (b.tagName !== "BUTTON" || b === plus) return;
    if (isSend(b)) { send = b; b.classList.add("nab-send"); b.classList.remove("nab-h"); if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", "Gönder"); return; }
    if (b.classList.contains("ebtn")) { b.classList.remove("nab-h"); return; }
    if (b.id === "smx-vmb") { mic = b; b.classList.add("nab-mic"); b.classList.remove("nab-h"); return; }
    if (!b.classList.contains("nab-h")) b.classList.add("nab-h");
  });
  // Sesli mesaj düğmesi yoksa Gönder hep görünür
  f.classList.toggle("nab-ready", !!(mic && send));
  typing();
  busy = false;
  return true;
}
function typing() {
  const f = $("sf"), inp = $("in");
  if (f && inp) f.classList.toggle("nab-typing", !!inp.value.trim());
}
document.addEventListener("input", (e) => { if (e.target && e.target.id === "in") typing(); }, true);
document.addEventListener("submit", (e) => { if (e.target && e.target.id === "sf") setTimeout(typing, 50); }, true);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet) close(); });
// Yazı kutusu kodla değişince (gönderildi, yanıt eklendi, emoji eklendi) de güncelle
setInterval(typing, 400);

let mo = null;
function watch() {
  const f = $("sf");
  if (!f) return false;
  if (!mo) { mo = new MutationObserver(() => { if (!busy) tidy(); }); mo.observe(f, { childList: true }); }
  return tidy();
}
let tries = 0;
const iv = setInterval(() => { if (watch() || ++tries > 80) clearInterval(iv); }, 250);
addEventListener("resize", () => { if (!mob()) close(); });
