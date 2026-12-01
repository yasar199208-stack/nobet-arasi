// 🏠 Ana ekran kartları: her kart kendine özgü renkte, yazılar tek satırda kalır, son satırda boşluk kalmaz.
// Uzun adlı kartlar (Gelen kutusu, Duyurular…) iki hücre genişliğinde olur; böylece 4'lü ızgara her zaman tam dolar.
// Yalnızca görünüşü değiştirir; kartların kendisine ve çalışmasına dokunmaz.
const st = document.createElement("style");
st.textContent =
  "@media (max-width:760px){" +
  ".mtabs{grid-auto-flow:row dense!important;gap:8px!important}" +
  // duzen.js'teki "son kart tüm satırı kaplasın" kurallarını kapat; genişliği aşağıdaki data-ae-w belirler
  ".mtabs button{grid-column:auto!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;flex-wrap:nowrap!important;overflow-wrap:normal!important;" +
  "background:linear-gradient(160deg,hsla(var(--ae-h,210),70%,58%,.20),hsla(var(--ae-h,210),70%,45%,.07))!important;" +
  "border-color:hsla(var(--ae-h,210),70%,62%,.38)!important;font-weight:600!important;letter-spacing:-.1px;box-shadow:0 2px 8px rgba(0,0,0,.18)}" +
  ".mtabs button[data-ae-w=\"2\"]{grid-column:span 2!important;font-size:14px!important}" +
  ".mtabs button[aria-pressed=\"true\"]{background:linear-gradient(160deg,rgba(240,194,75,.30),rgba(240,194,75,.10))!important;border-color:var(--lamp,#f0c24b)!important;box-shadow:0 0 0 1px var(--lamp,#f0c24b),0 4px 14px rgba(240,194,75,.18)!important}" +
  ".mtabs button.mnew{border-color:#e5484d!important}" +
  "}";
document.head.appendChild(st);

// Kartın adına göre sabit bir renk tonu (her açılışta aynı kalır)
const HUES = { odalar: 45, mesajlar: 200, vardiya: 150, tema: 285, renkli: 320, medya: 20, ilanlar: 35, kurumlar: 230, cevrimici: 130, goruntu: 260, duyurular: 0, bildirim: 50, gelen: 190 };
const fold = (s) => String(s).toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
function hueOf(label) {
  const k = fold(label), w = k.split(" ")[0] || "";
  if (HUES[w] != null) return HUES[w];
  let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 360;
  return h;
}

let last = "";
function tidy() {
  const w = document.querySelector(".mtabs");
  if (!w || window.innerWidth > 760) return;
  const bs = Array.prototype.filter.call(w.children, (b) => b.tagName === "BUTTON" && !b.hidden && getComputedStyle(b).display !== "none");
  if (!bs.length) return;
  const labels = bs.map((b) => b.textContent.trim());
  const key = labels.join("|") + "|" + window.innerWidth;
  // Renk tonu
  bs.forEach((b, i) => { const h = String(hueOf(labels[i])); if (b.style.getPropertyValue("--ae-h") !== h) b.style.setProperty("--ae-h", h); });
  if (key === last) return;
  last = key;
  // Izgarayı tam doldurmak için en uzun adlı k kart iki hücre kaplar
  const k = (4 - (bs.length % 4)) % 4;
  const order = bs.map((b, i) => [i, labels[i].replace(/[▾▴]/g, "").length]).sort((a, c) => c[1] - a[1]);
  const wide = {}; order.slice(0, k).forEach((x) => { wide[x[0]] = 1; });
  bs.forEach((b, i) => { const v = wide[i] ? "2" : "1"; if (b.dataset.aeW !== v) b.dataset.aeW = v; });
}
setInterval(tidy, 800);
addEventListener("resize", () => { last = ""; tidy(); });
tidy();
