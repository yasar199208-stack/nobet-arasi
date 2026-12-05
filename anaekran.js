// 🏠 Ana ekran kartları (telefon): telefon ana ekranındaki uygulama simgeleri gibi.
// Her kartın simgesi kendine özgü renkte, parlayan yuvarlak köşeli bir kutuda; adı altında. 5'li dizilir, son satır ortalanır.
// Açık olan kart altın halkayla, yeni bildirimi olan kart kırmızı nabızla belirtilir. İlk açılışta kartlar sırayla belirir.
// Kartların sırası sabittir (Odalar, Mesajlar, Vardiya, Medya…), her açılışta aynı yerde durur.
// Başlık rengi temanın yazı ve vurgu renginden gelir: açık temalarda da okunur.
// Sohbet başlığında: ana ekran açıkken hava rozeti gizlenir, oda adı daha az kesilir; gri kaydırma çubukları gizlenir.
// Kurallar "html body" ile güçlendirildi: başka dosyaların (duzen.js, kurum.js) kuralları hangi sırayla yüklenirse yüklensin bunlar geçerli olur.
// Kartların kendisine ve çalışmasına dokunmaz: yazı aynı kalır (textContent değişmez), sadece simge ile ad ayrı kutulara alınır.
const st = document.createElement("style");
st.textContent =
  "@media (max-width:760px){" +
  "aside .brand h1{background:linear-gradient(92deg,var(--text,#fff) 0%,var(--text,#fff) 30%,var(--lamp,#f0c24b) 100%)!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:transparent!important}" +
  "html body .mtabs{display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:12px 4px!important;padding:14px 8px 6px!important}" +
  "html body .mtabs button{position:relative;flex:0 0 calc((100% - 16px) / 5)!important;max-width:calc((100% - 16px) / 5)!important;min-width:0!important;min-height:0!important;grid-column:auto!important;" +
  "display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;flex-wrap:nowrap!important;gap:6px;margin:0!important;padding:2px 0 0!important;" +
  "background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;color:var(--text)!important;font-size:12px!important;font-weight:600!important;line-height:1.15!important;white-space:normal!important;-webkit-tap-highlight-color:transparent;animation:none}" +
  "html body .mtabs button:active{transform:none!important}" +
  "html body .mtabs button[aria-pressed=\"true\"],html body .mtabs button.mnew,html body .mtabs button:hover,html body .mtabs button:focus{background:none!important;border:0!important;box-shadow:none!important;outline:0}" +
  "html body .mtabs button:focus-visible .ae-i{outline:2px solid var(--lamp,#f0c24b);outline-offset:3px}" +
  // Simge kutusu
  "html body .mtabs .ae-i{position:relative;display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:17px;font-size:27px;line-height:1;overflow:hidden;" +
  "background:linear-gradient(145deg,hsl(var(--ae-h,210),82%,62%) 0%,hsl(calc(var(--ae-h,210) + 28),78%,42%) 100%);" +
  "box-shadow:0 6px 16px -4px hsla(var(--ae-h,210),85%,55%,.65),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -3px 6px rgba(0,0,0,.18);" +
  "transition:transform .15s cubic-bezier(.3,1.6,.6,1),box-shadow .2s}" +
  // Üstte cam parıltısı
  "html body .mtabs .ae-i::before{content:'';position:absolute;left:0;right:0;top:0;height:50%;background:linear-gradient(180deg,rgba(255,255,255,.32),rgba(255,255,255,0));border-radius:17px 17px 40% 40%/17px 17px 12px 12px;pointer-events:none}" +
  // Ara sıra kayan ışık
  "html body .mtabs .ae-i::after{content:'';position:absolute;top:-20%;bottom:-20%;width:40%;left:-60%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0));transform:skewX(-18deg);animation:aeShine 7s ease-in-out infinite;animation-delay:calc(var(--ae-n,0) * .35s);pointer-events:none}" +
  "html body .mtabs .ae-e{position:relative;z-index:1;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}" +
  "html body .mtabs .ae-t{display:block;width:100%;padding:0 1px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text);opacity:.92;letter-spacing:-.15px}" +
  "html body .mtabs button:active .ae-i{transform:scale(.88)}" +
  // Açık olan kart: altın halka
  "html body .mtabs button[aria-pressed=\"true\"] .ae-i{box-shadow:0 0 0 2.5px var(--bg,#111a24),0 0 0 5px var(--lamp,#f0c24b),0 8px 20px -4px rgba(240,194,75,.6),inset 0 1px 0 rgba(255,255,255,.45)}" +
  "html body .mtabs button[aria-pressed=\"true\"] .ae-t{color:var(--lamp,#f0c24b);opacity:1;font-weight:800}" +
  // Yeni bildirim: kırmızı nabız
  "html body .mtabs button.mnew{animation:none!important;box-shadow:none!important}" +
  "html body .mtabs button.mnew .ae-i{animation:aePulse 1.5s ease-in-out infinite}" +
  // Okunmamış sayısı: simgenin sağ üst köşesinde
  "html body .mtabs .mbadge{position:absolute!important;top:-4px!important;right:calc(50% - 34px)!important;left:auto!important;z-index:3;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#e5484d!important;color:#fff!important;font-size:11.5px;font-weight:800;line-height:20px;text-align:center;border:2px solid var(--bg,#111a24);box-sizing:border-box}" +
  // İlk açılışta sırayla belirme
  "html body .mtabs.ae-in button{animation:aeIn .5s cubic-bezier(.2,1.4,.5,1) both;animation-delay:calc(var(--ae-n,0) * 45ms)}" +
  "@keyframes aeIn{from{opacity:0;transform:translateY(14px) scale(.7)}to{opacity:1;transform:none}}" +
  "@keyframes aeShine{0%,82%{left:-60%}100%{left:130%}}" +
  "@keyframes aePulse{0%,100%{box-shadow:0 0 0 0 rgba(229,72,77,.75),0 6px 16px -4px hsla(var(--ae-h,210),85%,55%,.65)}50%{box-shadow:0 0 0 7px rgba(229,72,77,0),0 6px 16px -4px hsla(var(--ae-h,210),85%,55%,.65)}}" +
  // Sohbet başlığı: ana ekran açıkken üstteki hava rozeti gizlenir (hava şeridi zaten ana ekranda); oda adına yer açılır
  "html body:not(.tam) .top .hb-chip{display:none!important}" +
  "html body .top h2#rt{font-size:19px!important;letter-spacing:-.2px!important}" +
  "html body .top .hb-chip{padding:0 6px!important;gap:2px!important}html body .top .hb-chip i{font-size:15px!important}" +
  // Oda listesi ve mesajlar: kenarda kalan gri kaydırma çubuğu görünmesin
  "html body #rooms,html body .rooms,html body #log{scrollbar-width:none!important}" +
  "html body #rooms::-webkit-scrollbar,html body .rooms::-webkit-scrollbar,html body #log::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}" +
  "@media (prefers-reduced-motion:reduce){html body .mtabs .ae-i::after,html body .mtabs.ae-in button,html body .mtabs button.mnew .ae-i{animation:none!important}}" +
  "}";
document.head.appendChild(st);

// Kartın adına göre sabit renk tonu
const HUES = { odalar: 38, mesajlar: 205, vardiya: 155, tema: 280, renkli: 330, medya: 12, ilanlar: 28, kurumlar: 228, cevrimici: 125, goruntu: 258, duyurular: 352, bildirim: 48, gelen: 188 };
const fold = (s) => String(s).toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
function hueOf(label) {
  const k = fold(label), w = k.split(" ")[0] || "";
  if (HUES[w] != null) return HUES[w];
  let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 360;
  return h;
}
// Sabit sıra: en çok kullanılanlar başta. Listede olmayan yeni bir kart sona eklenir.
// Düğmelerin yeri değişmez, sadece görünüş sırası (CSS order) belirlenir.
const ORDER = ["odalar", "mesajlar", "vardiya", "medya", "duyurular", "gelen", "cevrimici", "goruntu", "ilanlar", "kurumlar", "tema", "renkli", "bildirim"];
function rankOf(label) {
  const w = fold(label).split(" ")[0] || "";
  const r = ORDER.indexOf(w);
  return r >= 0 ? r : -1;
}
// Baştaki emoji (birleşik emojiler dahil)
const EMO = /^\s*((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u20E3|\p{Emoji_Modifier}|\u200D(?:\p{Extended_Pictographic}))*\uFE0F?)/u;

const mob = () => window.innerWidth <= 760;
let busy = false;
// Düğmeyi "simge + ad" yapısına çevir. Yazı aynı kalır: "🏠" + " Odalar ▾" = "🏠 Odalar ▾"
function wrap(b) {
  const kids = Array.from(b.childNodes);
  const i = b.querySelector(":scope > .ae-i"), t = b.querySelector(":scope > .ae-t");
  // Zaten düzgünse ve araya düz yazı eklenmemişse dokunma
  if (i && t && !kids.some((n) => n.nodeType === 3 && n.textContent.trim())) return;
  const extra = kids.filter((n) => n.nodeType === 1 && !n.classList.contains("ae-i") && !n.classList.contains("ae-t"));
  let text = kids.filter((n) => n.nodeType === 3 || (n.nodeType === 1 && (n.classList.contains("ae-i") || n.classList.contains("ae-t")))).map((n) => n.textContent).join("");
  const m = EMO.exec(text);
  const emo = m ? m[1] : "•", rest = m ? text.slice(m[0].length) : text;
  const lead = m ? m[0].slice(0, m[0].length - m[1].length) : "";
  const ic = document.createElement("span"); ic.className = "ae-i";
  const e = document.createElement("span"); e.className = "ae-e"; e.textContent = lead + emo; ic.appendChild(e);
  const lb = document.createElement("span"); lb.className = "ae-t"; lb.textContent = rest;
  kids.forEach((n) => { if (extra.indexOf(n) < 0) n.remove(); });
  b.insertBefore(lb, b.firstChild); b.insertBefore(ic, lb);
  b.title = b.title || text.trim();
}
function tidy() {
  const w = document.querySelector(".mtabs");
  if (!w || !mob()) return;
  busy = true;
  const bs = Array.prototype.filter.call(w.children, (b) => b.tagName === "BUTTON");
  bs.forEach((b, n) => {
    wrap(b);
    const h = String(hueOf(b.textContent));
    if (b.style.getPropertyValue("--ae-h") !== h) b.style.setProperty("--ae-h", h);
    // Sıra: listedekiler kendi yerinde, bilinmeyenler sonda (geliş sırasıyla)
    const r = rankOf(b.textContent), o = String(r >= 0 ? r : ORDER.length + n);
    if (b.style.order !== o) b.style.order = o;
    if (b.style.getPropertyValue("--ae-n") !== o) b.style.setProperty("--ae-n", o);
  });
  // İlk kez görünür olunca bir kez sırayla belirsin
  if (!w.dataset.aeSeen && w.offsetHeight > 0) {
    w.dataset.aeSeen = "1";
    w.classList.add("ae-in");
    setTimeout(() => w.classList.remove("ae-in"), 600 + bs.length * 45);
  }
  busy = false;
}
// Başka modüller düğmenin yazısını yenileyince hemen yeniden düzenle (titreme olmasın)
let mo = null;
function watch() {
  const w = document.querySelector(".mtabs");
  if (!w) return false;
  if (!mo) {
    mo = new MutationObserver(() => { if (!busy) tidy(); });
    mo.observe(w, { childList: true, subtree: true, characterData: true });
  }
  tidy();
  return true;
}
let tries = 0;
const iv = setInterval(() => { if (watch() || ++tries > 80) clearInterval(iv); }, 250);
setInterval(tidy, 1500);
addEventListener("resize", tidy);
