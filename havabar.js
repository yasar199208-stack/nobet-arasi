// 🌦️ Hava rozeti ve şeridi: sohbet ekranının üst çubuğunda küçük "☁️ 6°" rozeti, ana ekranda (oda listesinin üstünde)
// modern bir hava şeridi. Dokununca 🌦️ Nöbet havası açılır. Konum ve önbellek hava.js ile ortak; 30 dakikada bir yenilenir.
const YK = "na_hava_yer", CK = "na_hava_cache";
const p2 = (n) => String(n).padStart(2, "0");
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

function wx(c, night) {
  if (c === 0) return [night ? "🌙" : "☀️", "Açık", night ? "night" : "clear"];
  if (c === 1) return [night ? "🌙" : "🌤️", "Az bulutlu", night ? "night" : "clear"];
  if (c === 2) return [night ? "☁️" : "⛅", "Parçalı bulutlu", night ? "night" : "cloud"];
  if (c === 3) return ["☁️", "Kapalı", "cloud"];
  if (c === 45 || c === 48) return ["🌫️", "Sisli", "fog"];
  if (c >= 51 && c <= 57) return ["🌦️", "Çisenti", "rain"];
  if (c >= 61 && c <= 67) return ["🌧️", c >= 65 ? "Kuvvetli yağmur" : "Yağmurlu", "rain"];
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ["🌨️", "Karlı", "snow"];
  if (c >= 80 && c <= 82) return ["🌧️", "Sağanak", "rain"];
  if (c >= 95) return ["⛈️", "Fırtına", "storm"];
  return ["🌡️", "", "cloud"];
}

const st = document.createElement("style");
st.textContent =
  // Üst çubuk rozeti
  ".hb-chip{flex:none;display:inline-flex;align-items:center;gap:3px;height:40px;padding:0 8px;margin:0 1px;border-radius:12px;border:1px solid var(--line,#333);background:rgba(127,150,180,.10);color:var(--text,#eee);font:600 15px/1 inherit;cursor:pointer;white-space:nowrap;font-variant-numeric:tabular-nums}" +
  ".hb-chip i{font-style:normal;font-size:17px}" +
  ".hb-chip.warn{border-color:#ff8a3d}" +
  ".hb-chip:active{transform:scale(.93)}" +
  "@media (max-width:380px){.hb-chip{padding:0 6px;font-size:14px;gap:2px}.hb-chip i{font-size:15px}}" +
  // Ana ekran şeridi
  ".hb-strip{position:relative;display:flex;align-items:center;gap:12px;margin:10px 10px 2px;padding:12px 14px;border-radius:18px;color:#fff;cursor:pointer;overflow:hidden;border:0;width:calc(100% - 20px);box-sizing:border-box;text-align:left;font:inherit;box-shadow:0 6px 18px rgba(0,0,0,.25)}" +
  ".hb-strip:active{transform:scale(.985)}" +
  ".hb-strip:after{content:'';position:absolute;right:-30px;top:-40px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.08)}" +
  ".hb-strip.clear{background:linear-gradient(135deg,#2f80ed,#56ccf2)}" +
  ".hb-strip.night{background:linear-gradient(135deg,#141e46,#3a4a8c)}" +
  ".hb-strip.cloud{background:linear-gradient(135deg,#3b4a5e,#6b7d93)}" +
  ".hb-strip.rain{background:linear-gradient(135deg,#1f3b5a,#3f6f97)}" +
  ".hb-strip.snow{background:linear-gradient(135deg,#5b7da3,#a9c3dd)}" +
  ".hb-strip.storm{background:linear-gradient(135deg,#2b1b4a,#5b3f8c)}" +
  ".hb-strip.fog{background:linear-gradient(135deg,#4b5563,#8a96a8)}" +
  ".hb-strip.none{background:rgba(127,150,180,.12);color:var(--text,#eee);box-shadow:none;border:1px dashed var(--line,#333)}" +
  ".hb-ic{flex:none;font-size:40px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,.25))}" +
  ".hb-mid{flex:1;min-width:0;position:relative;z-index:1}" +
  ".hb-t{display:flex;align-items:baseline;gap:8px}" +
  ".hb-t b{font-size:30px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}" +
  ".hb-t span{font-size:14px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".hb-s{font-size:12.5px;opacity:.85;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".hb-w{flex:none;position:relative;z-index:1;max-width:44%;font-size:12.5px;font-weight:700;line-height:1.3;padding:6px 9px;border-radius:12px;background:rgba(0,0,0,.22);text-align:center}" +
  ".hb-go{flex:none;font-size:22px;opacity:.7;position:relative;z-index:1}";
document.head.appendChild(st);

function place() { const y = ld(YK, null); return y && y.lat != null ? y : null; }
function cache(y) { const c = ld(CK, null); return y && c && c.k === y.lat + "," + y.lon && c.d && c.d.current ? c : null; }

let busy = false;
async function refresh(force) {
  const y = place(); if (!y || busy) return;
  const c = cache(y);
  if (!force && c && Date.now() - c.at < 30 * 60000) return;
  if (!navigator.onLine) return;
  busy = true;
  try {
    const u = "https://api.open-meteo.com/v1/forecast?latitude=" + y.lat + "&longitude=" + y.lon +
      "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day" +
      "&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,is_day" +
      "&timezone=auto&forecast_days=3";
    const r = await fetch(u);
    if (r.ok) { sv(CK, { k: y.lat + "," + y.lon, at: Date.now(), d: await r.json() }); draw(); }
  } catch (e) {}
  busy = false;
}

// Önümüzdeki 12 saatin en önemli uyarısı
function warn(d) {
  const H = d.hourly || {}, now = Date.now(), rows = [];
  (H.time || []).forEach((tm, i) => { const h = new Date(tm).getTime(); if (h >= now - 3600000 && h < now + 12 * 3600000) rows.push({ h: new Date(tm), t: H.temperature_2m[i], f: H.apparent_temperature[i], p: (H.precipitation_probability || [])[i] || 0, mm: (H.precipitation || [])[i] || 0, c: H.weather_code[i], w: H.wind_speed_10m[i] }); });
  if (!rows.length) return null;
  const at = (r) => p2(r.h.getHours()) + ":00";
  const storm = rows.find((r) => r.c >= 95); if (storm) return ["⛈️ " + at(storm) + " fırtına", 3];
  const snow = rows.find((r) => (r.c >= 71 && r.c <= 77) || r.c === 85 || r.c === 86); if (snow) return ["❄️ " + at(snow) + " kar", 3];
  const rain = rows.find((r) => r.p >= 60 || r.mm >= 0.5); if (rain) return ["☔ " + at(rain) + " yağmur", 2];
  const minF = Math.min.apply(null, rows.map((r) => r.f));
  if (minF <= 0) return ["🥶 Gece " + Math.round(minF) + "°, kat kat giyin", 2];
  const wind = Math.max.apply(null, rows.map((r) => r.w)); if (wind >= 40) return ["💨 Kuvvetli rüzgâr", 2];
  if (minF <= 6) return ["🧥 Kalın giyin (" + Math.round(minF) + "°)", 1];
  const maxT = Math.max.apply(null, rows.map((r) => r.t)); if (maxT >= 32) return ["🥵 Sıcak, bol su iç", 1];
  return null;
}

function openHava() {
  const t = (window.NA_TOOLS || []).find((x) => x.id === "hava");
  if (t && window.NA_UI) t.open(); else if (window.NA_UI) window.NA_UI.toast("Hava aracı yükleniyor, birazdan tekrar dene.");
}

let chip = null, strip = null;
function draw() {
  const y = place(), c = cache(y);
  const cur = c && c.d.current, w = cur ? wx(cur.weather_code, cur.is_day === 0) : null, wr = c ? warn(c.d) : null;
  const stale = c && Date.now() - c.at > 3 * 3600000;

  // Üst çubuk rozeti (sohbet ekranı): 🔍'nin hemen sağında
  const top = document.querySelector(".top"), srb = document.getElementById("srb");
  if (top && srb) {
    if (!chip) { chip = E("button", "hb-chip"); chip.type = "button"; chip.onclick = (e) => { e.stopPropagation(); openHava(); }; }
    if (srb.nextSibling !== chip) srb.parentNode.insertBefore(chip, srb.nextSibling);
    const show = !!(cur && !stale);
    chip.hidden = !show;
    if (show) {
      const txt = Math.round(cur.temperature_2m) + "°";
      if (chip.dataset.v !== w[0] + txt + (wr ? wr[0] : "")) {
        chip.dataset.v = w[0] + txt + (wr ? wr[0] : "");
        chip.textContent = ""; chip.appendChild(E("i", "", w[0])); chip.appendChild(document.createTextNode(txt));
        chip.title = (y.n || "") + ": " + w[1] + ", " + txt + (wr ? " · " + wr[0] : "");
        chip.setAttribute("aria-label", "Hava durumu: " + chip.title);
        chip.classList.toggle("warn", !!(wr && wr[1] >= 2));
      }
    }
  }

  // Ana ekran şeridi: "Nöbet Arası" başlığının altında, oda kartlarının üstünde
  const brand = document.querySelector("aside .brand");
  if (brand) {
    if (!strip) { strip = E("button", "hb-strip"); strip.type = "button"; strip.onclick = openHava; }
    if (brand.nextSibling !== strip) brand.parentNode.insertBefore(strip, brand.nextSibling);
    const key = cur ? [w[0], Math.round(cur.temperature_2m), Math.round(cur.apparent_temperature), wr ? wr[0] : "", y.n, stale ? 1 : 0].join("|") : "none|" + (y ? "y" : "");
    if (strip.dataset.v === key) return;
    strip.dataset.v = key;
    strip.textContent = "";
    if (!cur) {
      strip.className = "hb-strip none";
      strip.appendChild(E("span", "hb-ic", "🌦️"));
      const m = E("div", "hb-mid");
      m.appendChild(E("div", "", y ? "Hava durumu yükleniyor…" : "Nöbet havasını burada gör"));
      m.appendChild(E("div", "hb-s", y ? "İnternet bağlantısı bekleniyor" : "Konumunu seçmek için dokun"));
      strip.appendChild(m); strip.appendChild(E("span", "hb-go", "›"));
      return;
    }
    strip.className = "hb-strip " + w[2];
    strip.appendChild(E("span", "hb-ic", w[0]));
    const m = E("div", "hb-mid");
    const t = E("div", "hb-t"); t.appendChild(E("b", "", Math.round(cur.temperature_2m) + "°")); t.appendChild(E("span", "", w[1]));
    m.appendChild(t);
    m.appendChild(E("div", "hb-s", "📍 " + (y.n || "Konum") + " · his " + Math.round(cur.apparent_temperature) + "° · 💨 " + Math.round(cur.wind_speed_10m) + " km/sa" + (stale ? " · eski bilgi" : "")));
    strip.appendChild(m);
    if (wr) strip.appendChild(E("span", "hb-w", wr[0])); else strip.appendChild(E("span", "hb-go", "›"));
  }
}

setInterval(draw, 1500);
setInterval(() => refresh(false), 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { refresh(false); draw(); } });
addEventListener("online", () => refresh(false));
setTimeout(() => { draw(); refresh(false); }, 1200);
