// ☰ Menü düzeni: menüdeki düğmeleri başlıklı gruplara ayırır (Sık kullanılanlar, Sohbet, Görünüm ve ses, Hesap, Temizle, Yönetici).
// Düğmeler yerinden taşınmaz (başka modüller kendi düğmelerini yönettiği için); yalnızca görünüş sırası CSS "order" ile belirlenir.
const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

const st = document.createElement("style");
st.textContent =
  ".mpanel:not([hidden]){display:flex!important;flex-direction:column}" +
  ".mpanel>*{flex:none}" +
  ".mpanel .du-sep{display:none!important}" +
  ".mpanel .mn-h{font-size:12.5px;font-weight:700;letter-spacing:.3px;color:var(--mute,#8da0b6);padding:12px 6px 6px;margin-top:2px;border-top:1px solid var(--line,#333)}" +
  ".mpanel .mn-h.first{border-top:0;padding-top:4px}" +
  ".mpanel .mn-old{display:none!important}";
document.head.appendChild(st);

// [sıra, kural] — kural: id, sınıf ya da yazının başlangıcı
const RULES = [
  [0, (e) => e.classList.contains("du-me")],
  [1, (e) => e.classList.contains("minfo")],
  // ⭐ Sık kullanılanlar (10)
  [11, (e) => e.classList.contains("dur-chip")],
  [12, (e) => e.dataset.na === "1"],
  [13, (e) => tx(e).indexOf("🎧") === 0],
  [14, (e) => tx(e).indexOf("📚") === 0],
  [15, (e) => e.id === "sosb"],
  // 💬 Sohbet ve arkadaşlar (20)
  [21, (e) => e.id === "mtb"],
  [22, (e) => e.id === "fb"],
  [23, (e) => e.classList.contains("dmpref")],
  [24, (e) => e.dataset.dv === "1"],
  [25, (e) => e.id === "unb"],
  // 🎨 Görünüm ve ses (30)
  [31, (e) => e.dataset.yb === "1"],
  [32, (e) => e.id === "snd"],
  [33, (e) => e.id === "tone"],
  [34, (e) => /^🎨|^🌈|tema/i.test(tx(e))],
  // 👤 Hesap (40)
  [41, (e) => e.id === "pb"],
  [42, (e) => e.classList.contains("fbmenu")],
  [43, (e) => e.id === "out"],
  [44, (e) => e.classList.contains("du-del") || tx(e) === "🗑️ Hesabı sil"],
  // 🧹 Temizle (50) — başlığı clear.js'ten
  [50, (e) => e.tagName !== "BUTTON" && (tx(e) === "Temizle" || tx(e) === "🧹 Temizle")],
  [51, (e) => e.tagName === "BUTTON" && tx(e).indexOf("🧹") === 0],
  [52, (e) => e.tagName === "BUTTON" && tx(e).indexOf("🗑️ Tüm mesajlarımı") === 0],
  // 🛡️ Yönetici (60) — başlığı clear.js'ten
  [60, (e) => e.tagName !== "BUTTON" && (tx(e) === "Yönetici" || tx(e) === "🛡️ Yönetici")],
  [61, (e) => e.tagName === "BUTTON" && tx(e).indexOf("🛡️") === 0],
  [62, (e) => e.tagName === "BUTTON" && tx(e).indexOf("🚫 Banlı") === 0],
  [63, (e) => e.tagName === "BUTTON" && tx(e).indexOf("🧨") === 0]
];
const HEADS = [[10, "⭐ Sık kullanılanlar"], [20, "💬 Sohbet ve arkadaşlar"], [30, "🎨 Görünüm ve ses"], [40, "👤 Hesap"], [45, "🧩 Diğer"]];
function tx(e) { return (e.textContent || "").trim(); }

const heads = {};
function tag() {
  const panel = document.querySelector(".mpanel");
  if (!panel) return;
  // Kendi başlıklarımız
  HEADS.forEach((h) => {
    let el = heads[h[0]];
    if (!el || !el.isConnected) { el = heads[h[0]] = E("div", "mn-h", h[1]); el.dataset.mn = "1"; panel.appendChild(el); }
    el.style.order = String(h[0]);
  });
  const used = {};
  let other = 0;
  Array.prototype.forEach.call(panel.children, (e) => {
    if (e.dataset.mn) return;
    let o = null;
    for (let i = 0; i < RULES.length; i++) if (RULES[i][1](e)) { o = RULES[i][0]; break; }
    if (o == null) { if (e.tagName === "BUTTON") { o = 46; if (!e.hidden) other++; } else if (e.classList.contains("du-sep")) o = 9; else o = 46; }
    if (e.style.order !== String(o)) e.style.order = String(o);
    // clear.js başlıklarını bizim başlık görünümüne uydur
    if ((o === 50 || o === 60) && !e.classList.contains("mn-h")) { e.classList.add("mn-h"); e.style.borderTop = ""; e.style.padding = ""; e.style.margin = ""; e.style.fontSize = ""; e.style.color = ""; if (o === 50) e.textContent = "🧹 Temizle"; else e.textContent = "🛡️ Yönetici"; }
    if (e.tagName === "BUTTON" && !e.hidden && getComputedStyle(e).display !== "none") used[Math.floor(o / 10) * 10 + (o >= 45 && o < 50 ? 5 : 0)] = 1;
  });
  // Boş grupların başlığını gizle; ilk görünen başlığın üst çizgisini kaldır
  let first = true;
  HEADS.slice().sort((a, b) => a[0] - b[0]).forEach((h) => {
    const el = heads[h[0]], on = h[0] === 45 ? other > 0 : !!used[h[0]];
    if (el.hidden !== !on) el.hidden = !on;
    el.style.display = on ? "" : "none";
    el.classList.toggle("first", on && first);
    if (on) first = false;
  });
}

setInterval(tag, 700);
tag();
try {
  new MutationObserver(() => { const p = document.querySelector(".mpanel"); if (p && !p.hidden) tag(); }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["hidden"] });
} catch (e) {}
