// ☰ Modern menü görünümü: profil kartı, renkli simgeli "Sık kullanılanlar", anahtarlı ayarlar, kompakt satırlar.
// Menüdeki düğmelerin yeri, yazısı (textContent) ve çalışması değişmez; yalnızca görünüşleri değişir.
// Sıralama ve bölüm başlıkları menuduzen.js'ten gelir (CSS order). Uzun yazılar ekranda kısa adla görünür (ör. "Oda bildirimi"),
// "Mesaj sesi: açık" gibi ayarlar sağda anahtar, "Yazı boyutu: Normal" gibi seçimler sağda küçük etiket olarak gösterilir.
const st = document.createElement("style");
const P = "html body .mpanel";
st.textContent =
  // Panel
  P + "{background:linear-gradient(165deg,rgba(255,255,255,.07),rgba(255,255,255,0) 45%),var(--panel,#16202c)!important;border:1px solid rgba(255,255,255,.09)!important;border-radius:24px!important;padding:14px 12px 16px!important;box-shadow:0 24px 60px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06)!important;scrollbar-width:none!important;transform-origin:top right}" +
  P + "::-webkit-scrollbar{display:none!important;width:0!important}" +
  P + ":not([hidden]){display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-content:flex-start!important;row-gap:7px!important;animation:msIn .26s cubic-bezier(.2,1.1,.4,1) both}" +
  P + ">*{flex:0 0 100%!important;box-sizing:border-box!important;margin:0!important}" +
  // Profil kartı
  P + " .du-me{position:relative;display:flex!important;align-items:center;gap:14px;padding:16px 14px!important;margin:0 0 6px!important;border:0!important;border-radius:20px;overflow:hidden;" +
  "background:linear-gradient(135deg,rgba(240,194,75,.28),rgba(124,147,255,.22) 60%,rgba(255,122,162,.18))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}" +
  P + " .du-me::after{content:'';position:absolute;right:-30px;top:-40px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.18),rgba(255,255,255,0) 70%);pointer-events:none}" +
  P + " .du-me i{width:56px!important;height:56px!important;font-size:24px!important;box-shadow:0 0 0 3px var(--panel,#16202c),0 0 0 5px var(--lamp,#f0c24b),0 8px 18px rgba(0,0,0,.35)}" +
  P + " .du-me b{font-size:19px!important;letter-spacing:-.2px}" +
  P + " .du-me small{display:inline-block!important;margin-top:5px!important;padding:3px 10px;border-radius:12px;background:rgba(0,0,0,.25);font-size:12.5px!important;color:var(--text,#e8eef5)!important;opacity:.9}" +
  // Bölüm başlıkları
  P + " .mn-h{border:0!important;padding:12px 6px 0!important;margin:0!important;font-size:12px!important;font-weight:800!important;letter-spacing:.6px!important;text-transform:uppercase;color:var(--mute,#8da0b6)!important;opacity:.9}" +
  P + " .mn-h.first{padding-top:2px!important}" +
  // Satırlar
  P + " button.ms-row:not([hidden]){position:relative;display:flex!important;align-items:center!important;gap:12px!important;min-height:50px!important;padding:7px 12px 7px 8px!important;margin:0!important;border:0!important;border-radius:15px!important;" +
  "background:rgba(127,150,180,.09)!important;color:var(--text,#e8eef5)!important;font-size:15.5px!important;font-weight:600!important;text-align:left!important;box-shadow:none!important;-webkit-tap-highlight-color:transparent;transition:transform .12s,background .15s}" +
  P + " button.ms-row:active{transform:scale(.97);background:rgba(127,150,180,.18)!important}" +
  P + " .ms-row .ms-t{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  P + " .ms-t[data-l]{font-size:0!important}" +
  P + " .ms-t[data-l]::before{content:attr(data-l);font-size:15.5px}" +
  // Renkli simge kutusu
  P + " .ms-i{position:relative;flex:0 0 36px;width:36px;height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:19px;line-height:1;overflow:hidden;" +
  "background:linear-gradient(145deg,hsl(var(--ms-h,210),80%,60%),hsl(calc(var(--ms-h,210) + 28),76%,42%));box-shadow:0 4px 10px -3px hsla(var(--ms-h,210),85%,55%,.6),inset 0 1px 0 rgba(255,255,255,.4)}" +
  P + " .ms-i::before{content:'';position:absolute;left:0;right:0;top:0;height:50%;background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,0));pointer-events:none}" +
  P + " .ms-i b{position:relative;font-weight:400;filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}" +
  // Sağ taraf: ok, etiket ya da anahtar
  P + " .ms-row.ms-go::after{content:'›';font-size:24px;font-weight:300;line-height:1;opacity:.4;margin-left:2px}" +
  P + " .ms-row[data-v]::after{content:attr(data-v);flex:none;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:4px 10px;border-radius:12px;font-size:12.5px;font-weight:700;background:rgba(240,194,75,.16);color:var(--lamp,#f0c24b)}" +
  P + " .ms-row.ms-sw::after{content:'';flex:none;width:46px;height:28px;border-radius:14px;transition:background .2s;background:radial-gradient(circle at 14px 14px,#fff 10px,transparent 11px),rgba(127,150,180,.35);box-shadow:inset 0 1px 3px rgba(0,0,0,.25)}" +
  P + " .ms-row.ms-sw.ms-on::after{background:radial-gradient(circle at 32px 14px,#fff 10px,transparent 11px),linear-gradient(135deg,#4cd964,#2fb84d)}" +
  // Tehlikeli satırlar
  P + " button.ms-row.ms-red:not([hidden]){color:#ff8a80!important;background:rgba(229,72,77,.09)!important}" +
  P + " .ms-row.ms-red .ms-i{--ms-h:356}" +
  // ⭐ Sık kullanılanlar: 4'lü renkli simge
  P + " button.ms-fav:not([hidden]){flex:0 0 25%!important;max-width:25%!important;display:flex!important;flex-direction:column!important;align-items:center!important;gap:7px!important;min-height:0!important;padding:6px 2px 4px!important;margin:0!important;border:0!important;border-radius:16px!important;background:none!important;box-shadow:none!important;" +
  "color:var(--text,#e8eef5)!important;font-size:12.5px!important;font-weight:700!important;-webkit-tap-highlight-color:transparent}" +
  P + " .ms-fav .ms-i{flex:0 0 54px;width:54px;height:54px;border-radius:17px;font-size:27px;box-shadow:0 8px 18px -5px hsla(var(--ms-h,210),85%,55%,.7),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -3px 6px rgba(0,0,0,.15)}" +
  P + " .ms-fav .ms-t{display:block;width:100%;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  P + " .ms-fav .ms-t[data-l]::before{font-size:12.5px}" +
  P + " .ms-fav:active .ms-i{transform:scale(.88)}" +
  // 🆘 Acil durum: büyük kırmızı düğme
  P + " button.du-sos.ms-sos:not([hidden]){display:flex!important;align-items:center!important;justify-content:center!important;gap:10px!important;min-height:54px!important;margin:4px 0 2px!important;padding:10px 14px!important;border:0!important;border-radius:16px!important;" +
  "background:linear-gradient(135deg,#ff6b6b,#d63031)!important;color:#fff!important;font-size:16px!important;font-weight:800!important;box-shadow:0 10px 24px -8px rgba(229,72,77,.8),inset 0 1px 0 rgba(255,255,255,.3)!important;animation:msSos 2.4s ease-in-out infinite}" +
  P + " .ms-sos .ms-i{flex:0 0 auto;width:auto;height:auto;background:none;box-shadow:none;font-size:22px}" +
  P + " .ms-sos .ms-i::before{display:none}" +
  P + " .ms-sos .ms-t{flex:0 1 auto;white-space:normal;text-align:left;line-height:1.2}" +
  P + " .ms-sos .ms-t[data-l]::before{font-size:16.5px;font-weight:800}" +
  P + " .ms-sos .ms-t[data-s]::after{content:attr(data-s);display:block;font-size:12.5px;font-weight:600;opacity:.9;margin-top:2px}" +
  P + " button.ms-sos:active{transform:scale(.97)}" +
  "@keyframes msIn{from{opacity:0;transform:translateY(-10px) scale(.96)}to{opacity:1;transform:none}}" +
  "@keyframes msSos{0%,100%{box-shadow:0 10px 24px -8px rgba(229,72,77,.8),0 0 0 0 rgba(229,72,77,.45),inset 0 1px 0 rgba(255,255,255,.3)}50%{box-shadow:0 10px 24px -8px rgba(229,72,77,.8),0 0 0 6px rgba(229,72,77,0),inset 0 1px 0 rgba(255,255,255,.3)}}" +
  "@media (prefers-reduced-motion:reduce){" + P + "," + P + " .ms-sos{animation:none!important}}";
document.head.appendChild(st);

const fold = (s) => String(s).toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z: ]/g, " ").replace(/\s+/g, " ").trim();
const EMO = /^\s*((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u20E3|\p{Emoji_Modifier}|\u200D(?:\p{Extended_Pictographic}))*\uFE0F?)/u;
// Renk tonları (yazının başına göre)
const HUE = [
  [/^durum/, 350], [/^nobet/, 22], [/^sesli/, 265], [/^bilgi/, 205], [/bildirim(i)? (acik|kapali)|^bu oda/, 45],
  [/^arkadaslar/, 210], [/^mesaj alma/, 325], [/^arkadasini/, 150], [/^engel/, 10], [/^yazi/, 235], [/^mesaj sesi/, 185],
  [/^bildirim tonu/, 280], [/tema|renk/, 300], [/^profil/, 295], [/^sikayet/, 30], [/^cikis/, 15], [/^hesabi/, 356]
];
// Kısa adlar ve anahtar/etiket gösterimi (yazının tamamı DOM'da aynen kalır)
function shape(b, rest) {
  const k = fold(rest);
  const r = { l: "", v: "", sw: null };
  // Açık/kapalı yazısı değişen düğmeler: kimliğine göre sabit ad + anahtar
  if (b.id === "mtb" || /bu odanin bildirimi|bu oda sessiz/.test(k)) { r.l = "Oda bildirimi"; r.sw = !/kapali|sessiz/.test(k); return r; }
  if (b.id === "snd") { r.l = "Mesaj sesi"; r.sw = !/kapali|sessiz/.test(k); return r; }
  const m = /^([^:]+):\s*(.+)$/.exec(rest.trim());
  if (m) {
    const val = m[2].trim(), vk = fold(val);
    if (vk === "acik" || vk === "kapali") { r.l = m[1].trim(); r.sw = vk === "acik"; return r; }
    r.l = m[1].trim();
    r.v = val === val.toLocaleUpperCase("tr") && val.length > 3 ? val.charAt(0) + val.slice(1).toLocaleLowerCase("tr") : val;
    return r;
  }
  if (b.id === "sosb") return r;
  const p = /^(.+?)\s*\((.+)\)\s*$/.exec(rest.trim());
  if (p && p[1].length >= 3) r.l = p[1];
  return r;
}
const isRed = (b, k) => b.id === "out" || b.classList.contains("du-del") || /^(tum|bu sohbeti|bu odadaki|tum odalar|hesabi sil)/.test(k) || /^(🧨|🗑)/.test((b.textContent || "").trim());

let busy = false;
// Düğmeyi "simge + yazı" yapısına çevir; yazının tamamı (textContent) aynen kalır
function wrap(b) {
  const kids = Array.from(b.childNodes);
  const i = b.querySelector(":scope > .ms-i"), t = b.querySelector(":scope > .ms-t");
  if (i && t && !kids.some((n) => n.nodeType === 3 && n.textContent.trim())) return t.textContent;
  const extra = kids.filter((n) => n.nodeType === 1 && !n.classList.contains("ms-i") && !n.classList.contains("ms-t"));
  const text = kids.filter((n) => n.nodeType === 3 || (n.nodeType === 1 && (n.classList.contains("ms-i") || n.classList.contains("ms-t")))).map((n) => n.textContent).join("");
  const m = EMO.exec(text);
  const ic = document.createElement("span"); ic.className = "ms-i";
  const e = document.createElement("b"); e.textContent = m ? m[0] : "•"; ic.appendChild(e);
  const lb = document.createElement("span"); lb.className = "ms-t"; lb.textContent = m ? text.slice(m[0].length) : text;
  kids.forEach((n) => { if (extra.indexOf(n) < 0) n.remove(); });
  b.insertBefore(lb, b.firstChild); b.insertBefore(ic, lb);
  return lb.textContent;
}
function set(el, attr, v) { if (v) { if (el.getAttribute(attr) !== v) el.setAttribute(attr, v); } else if (el.hasAttribute(attr)) el.removeAttribute(attr); }

function tidy() {
  const p = document.querySelector(".mpanel");
  if (!p || p.hidden) return;
  busy = true;
  Array.prototype.forEach.call(p.children, (b) => {
    if (b.tagName !== "BUTTON") return;
    const rest = wrap(b);
    const k = fold(rest), o = +(b.style.order || 0);
    const fav = o >= 11 && o <= 14, sos = b.id === "sosb" || b.classList.contains("du-sos");
    b.classList.toggle("ms-fav", fav && !sos);
    b.classList.toggle("ms-sos", sos);
    b.classList.toggle("ms-row", !fav && !sos);
    if (b.style.getPropertyValue("--ms-n") !== String(o)) b.style.setProperty("--ms-n", String(o));
    let h = 210; for (const x of HUE) if (x[0].test(k)) { h = x[1]; break; }
    if (b.style.getPropertyValue("--ms-h") !== String(h)) b.style.setProperty("--ms-h", String(h));
    const s = shape(b, rest);
    const t = b.querySelector(":scope > .ms-t");
    const SHORT = { "nobet araclari": "Araçlar", "sesli oda": "Sesli oda" };
    if (t) set(t, "data-l", sos ? "Acil durum" : fav ? (SHORT[k] || (s.l || rest.trim()).replace(/\s*\(.*\)\s*$/, "")) : s.l);
    if (t) set(t, "data-s", sos ? (/\((.+)\)/.exec(rest) || [0, "Arkadaşlarına haber ver"])[1].replace(/^./, (c) => c.toLocaleUpperCase("tr")) : "");
    set(b, "data-v", !fav && !sos ? s.v : "");
    b.classList.toggle("ms-sw", !fav && s.sw !== null);
    b.classList.toggle("ms-on", !fav && s.sw === true);
    b.classList.toggle("ms-red", !fav && !sos && isRed(b, k));
    b.classList.toggle("ms-go", !fav && !sos && s.sw === null && !s.v && !isRed(b, k));
  });
  busy = false;
}

let mo = null;
function watch() {
  const p = document.querySelector(".mpanel");
  if (!p) return false;
  if (!mo) {
    mo = new MutationObserver(() => { if (!busy) tidy(); });
    mo.observe(p, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden", "style", "class"] });
  }
  tidy();
  return true;
}
let tries = 0;
const iv = setInterval(() => { if (watch() || ++tries > 120) clearInterval(iv); }, 250);
setInterval(tidy, 1200);
