// 💬 Mesaj menüsü (telefon): her mesajın altındaki Yanıtla, Tepki, Şikayet et, Engelle, Sabitle, İlet, Sil, Banla bağlantıları gizlenir.
// Mesaja dokununca alttan şık bir menü açılır; menüdeki her düğme mesajın kendi (gizli) düğmesine basar, yani her şey eskisi gibi çalışır.
// Menüye ayrıca "📋 Kopyala" eklenir. Uzun basınca tepki seçici eskisi gibi açılır. Bilgisayarda (geniş ekran) hiçbir şey değişmez.
const PHONE = "(max-width:760px), (hover:none)";
const on = () => matchMedia(PHONE).matches;
const st = document.createElement("style");
st.textContent =
  "@media (max-width:760px), (hover:none){" +
  "html body #log .msg .acts{display:none!important}" +
  "html body #log .msg:has(.acts){position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
  "html body #log .msg:has(.acts)::after{content:'⋯';position:absolute;top:4px;right:10px;font-size:18px;font-weight:900;line-height:1;letter-spacing:1px;color:var(--mute,#8da0b6);opacity:.7;pointer-events:none}" +
  "html body #log .msg:has(.acts) .who{padding-right:24px}" +
  "html body #log .msg.mm-on{box-shadow:0 0 0 2px var(--lamp,#f0c24b)!important;transition:box-shadow .15s}" +
  "}" +
  // Menü
  ".mm-back{position:fixed;inset:0;z-index:2147470000;background:rgba(5,10,18,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:mmFade .18s ease both}" +
  ".mm-sheet{position:fixed;left:0;right:0;bottom:0;z-index:2147470001;max-height:82vh;overflow:auto;padding:8px 14px calc(14px + env(safe-area-inset-bottom,0px));" +
  "background:var(--panel,#16202c);color:var(--text,#e8eef5);border-radius:22px 22px 0 0;border-top:1px solid rgba(255,255,255,.08);box-shadow:0 -12px 40px rgba(0,0,0,.45);animation:mmUp .24s cubic-bezier(.2,1.1,.4,1) both}" +
  ".mm-grab{width:42px;height:5px;border-radius:3px;background:rgba(255,255,255,.22);margin:2px auto 10px}" +
  ".mm-prev{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;margin-bottom:12px;border-radius:14px;background:rgba(127,150,180,.10);border-left:3px solid var(--lamp,#f0c24b)}" +
  ".mm-prev b{display:block;font-size:13px;color:var(--lamp,#f0c24b);margin-bottom:2px}" +
  ".mm-prev span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14.5px;line-height:1.35;opacity:.9}" +
  // Üstte büyük, yuvarlak hızlı düğmeler
  ".mm-quick{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}" +
  ".mm-q{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 2px 10px!important;border:0!important;border-radius:16px!important;background:rgba(127,150,180,.12)!important;color:var(--text,#e8eef5)!important;font-size:12.5px!important;font-weight:700!important;min-width:0}" +
  ".mm-q i{font-style:normal;font-size:24px;line-height:1}" +
  ".mm-q:active{transform:scale(.94)}" +
  // Liste satırları
  ".mm-list{border-radius:16px;overflow:hidden;background:rgba(127,150,180,.08)}" +
  ".mm-row{display:flex;align-items:center;gap:14px;width:100%;padding:14px 16px!important;border:0!important;border-radius:0!important;background:none!important;color:var(--text,#e8eef5)!important;font-size:16px!important;font-weight:600!important;text-align:left}" +
  ".mm-row+.mm-row{border-top:1px solid rgba(255,255,255,.06)!important}" +
  ".mm-row i{font-style:normal;font-size:20px;width:26px;text-align:center}" +
  ".mm-row:active{background:rgba(127,150,180,.15)!important}" +
  ".mm-row.mm-red{color:#ff8a80!important}" +
  ".mm-gap{height:10px}" +
  ".mm-x{display:block;width:100%;margin-top:12px;padding:14px!important;border:0!important;border-radius:16px!important;background:rgba(127,150,180,.14)!important;color:var(--text,#e8eef5)!important;font-size:16px!important;font-weight:700!important}" +
  "@keyframes mmUp{from{transform:translateY(100%)}to{transform:none}}" +
  "@keyframes mmFade{from{opacity:0}to{opacity:1}}" +
  "@media (prefers-reduced-motion:reduce){.mm-back,.mm-sheet{animation:none}}";
document.head.appendChild(st);

const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const fold = (s) => String(s).toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
const EMO = /^\s*((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u20E3|\p{Emoji_Modifier}|\u200D(?:\p{Extended_Pictographic}))*\uFE0F?)\s*/u;
// Simgesi olmayan düğmelere simge
const ICON = { "sikayet et": "⚠\uFE0F", engelle: "⛔" };
// Hızlı düğmeler (üstte, sırasıyla) ve tehlikeli olanlar (altta, kırmızı)
const QUICK = ["yanitla", "tepki", "ilet", "kopyala"];
const RED = ["sikayet", "engelle", "sil", "banla"];
const key = (lbl) => fold(lbl).split(" ")[0] || "";

function toast(m) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = m; t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { t.hidden = true; }, 2500);
}

let back = null, sheet = null, cur = null;
function close() {
  if (back) back.remove();
  if (sheet) sheet.remove();
  back = sheet = null;
  if (cur) cur.classList.remove("mm-on");
  cur = null;
}

// Mesajın düğmelerinden menü öğeleri: [simge, ad, anahtar, tıkla]
function items(msg) {
  const acts = msg.querySelector(".acts");
  const out = [];
  if (acts) Array.from(acts.querySelectorAll("button, a")).forEach((b) => {
    if (b.hidden || b.disabled) return;
    const raw = b.textContent.trim();
    if (!raw) return;
    const m = EMO.exec(raw);
    const lbl = m ? raw.slice(m[0].length).trim() : raw;
    const k = key(lbl);
    out.push([m ? m[1] : (ICON[fold(lbl)] || "•"), lbl || raw, k, () => press(msg, b)]);
  });
  const p = msg.querySelector("p");
  const txt = p ? p.textContent.trim() : "";
  if (txt) out.push(["📋", "Kopyala", "kopyala", () => copy(txt)]);
  return out;
}

async function copy(t) {
  close();
  try { await navigator.clipboard.writeText(t); toast("📋 Mesaj kopyalandı"); }
  catch (e) {
    const a = E("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select();
    try { document.execCommand("copy"); toast("📋 Mesaj kopyalandı"); } catch (x) { toast("Kopyalanamadı."); }
    a.remove();
  }
}

// Mesajın gizli düğmesine bas. Düğmenin yazısı değişirse (ör. "Emin misin?") menüyü güncel hâliyle yeniden aç.
function press(msg, b) {
  const before = b.textContent;
  close();
  b.click();
  setTimeout(() => { if (b.isConnected && b.textContent !== before && msg.isConnected) open(msg); }, 90);
}

function open(msg) {
  close();
  const list = items(msg);
  if (!list.length) return;
  cur = msg; msg.classList.add("mm-on");
  back = E("div", "mm-back"); back.onclick = close;
  sheet = E("div", "mm-sheet"); sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", "Mesaj seçenekleri");
  sheet.appendChild(E("div", "mm-grab"));
  // Önizleme
  const who = msg.querySelector(".who"), p = msg.querySelector("p");
  const name = who && who.firstChild && who.firstChild.nodeType === 3 ? who.firstChild.textContent.trim() : (who ? who.textContent.trim().split(/\s/)[0] : "");
  const pv = E("div", "mm-prev"), pt = E("div");
  pt.appendChild(E("b", "", name || "Mesaj"));
  pt.appendChild(E("span", "", p && p.textContent.trim() ? p.textContent.trim() : (msg.querySelector("img, video, audio") ? "📎 Medya" : "Mesaj")));
  pv.appendChild(pt); sheet.appendChild(pv);
  // Üstte hızlı düğmeler
  const quick = QUICK.map((k) => list.find((x) => x[2] === k)).filter(Boolean);
  if (quick.length) {
    const g = E("div", "mm-quick");
    g.style.gridTemplateColumns = "repeat(" + quick.length + ",1fr)";
    quick.forEach((x) => { const b = E("button", "mm-q"); b.type = "button"; b.appendChild(E("i", "", x[0])); b.appendChild(document.createTextNode(x[1])); b.onclick = x[3]; g.appendChild(b); });
    sheet.appendChild(g);
  }
  const rest = list.filter((x) => quick.indexOf(x) < 0);
  const norm = rest.filter((x) => RED.indexOf(x[2]) < 0), red = rest.filter((x) => RED.indexOf(x[2]) >= 0);
  const row = (x, c) => { const b = E("button", "mm-row" + (c || "")); b.type = "button"; b.appendChild(E("i", "", x[0])); b.appendChild(document.createTextNode(x[1])); b.onclick = x[3]; return b; };
  if (norm.length) { const l = E("div", "mm-list"); norm.forEach((x) => l.appendChild(row(x))); sheet.appendChild(l); }
  if (red.length) { if (norm.length) sheet.appendChild(E("div", "mm-gap")); const l = E("div", "mm-list"); red.forEach((x) => l.appendChild(row(x, " mm-red"))); sheet.appendChild(l); }
  const x = E("button", "mm-x", "Kapat"); x.type = "button"; x.onclick = close; sheet.appendChild(x);
  document.body.appendChild(back); document.body.appendChild(sheet);
  if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
}

// Mesaja kısa dokunuş menüyü açar. Bağlantı, resim, video, ses, tepki düğmeleri ve uzun basma (tepki seçici) eskisi gibi kalır.
let downAt = 0, dx = 0, dy = 0;
document.addEventListener("pointerdown", (e) => { downAt = Date.now(); dx = e.clientX; dy = e.clientY; }, true);
document.addEventListener("click", (e) => {
  if (!on()) return;
  const msg = e.target.closest && e.target.closest("#log .msg");
  if (!msg || !msg.querySelector(".acts")) return;
  if (e.target.closest("a, button, input, textarea, select, label, video, audio, iframe, img, canvas, summary, .etk-rx, .smx-track, [contenteditable]")) return;
  if (Date.now() - downAt > 450) return; // uzun basma: tepki seçici açıldı
  if (Math.abs(e.clientX - dx) + Math.abs(e.clientY - dy) > 12) return; // kaydırma
  const sel = window.getSelection && String(window.getSelection());
  if (sel && sel.trim()) return; // yazı seçiliyorsa
  open(msg);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet) close(); });
// Sohbet değişirse ya da mesaj silinirse menüyü kapat
setInterval(() => { if (cur && !cur.isConnected) close(); }, 700);
