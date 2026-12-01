// 🌦️ Nöbet havası (🧰 Nöbet araçları içinde): bulunduğun yerin saat saat havası ve nöbete göre uyarılar (kalın giyin, yağmurluk al…).
// Hava verisi ücretsiz Open-Meteo servisinden gelir. Konum yalnızca bu telefonda saklanır; servise sadece enlem/boylam gider.
const YK = "na_hava_yer", CK = "na_hava_cache";
const p2 = (n) => String(n).padStart(2, "0");
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const DL = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

// WMO hava kodları
function wx(c, night) {
  if (c === 0) return [night ? "🌙" : "☀️", "Açık"];
  if (c === 1) return [night ? "🌙" : "🌤️", "Az bulutlu"];
  if (c === 2) return ["⛅", "Parçalı bulutlu"];
  if (c === 3) return ["☁️", "Kapalı"];
  if (c === 45 || c === 48) return ["🌫️", "Sis"];
  if (c >= 51 && c <= 57) return ["🌦️", "Çisenti"];
  if (c >= 61 && c <= 67) return ["🌧️", c >= 65 ? "Kuvvetli yağmur" : "Yağmur"];
  if (c >= 71 && c <= 77) return ["🌨️", "Kar"];
  if (c >= 80 && c <= 82) return ["🌧️", "Sağanak"];
  if (c === 85 || c === 86) return ["🌨️", "Kar sağanağı"];
  if (c >= 95) return ["⛈️", "Gök gürültülü fırtına"];
  return ["🌡️", ""];
}

async function getJSON(url) {
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = setTimeout(() => { try { ctl && ctl.abort(); } catch (e) {} }, 12000);
  try { const r = await fetch(url, { signal: ctl ? ctl.signal : undefined }); if (!r.ok) throw new Error("http " + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}

async function forecast(y, force) {
  const c = ld(CK, null);
  if (!force && c && c.k === y.lat + "," + y.lon && Date.now() - c.at < 30 * 60000) return c.d;
  const u = "https://api.open-meteo.com/v1/forecast?latitude=" + y.lat + "&longitude=" + y.lon +
    "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day" +
    "&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,is_day" +
    "&timezone=auto&forecast_days=3";
  const d = await getJSON(u);
  sv(CK, { k: y.lat + "," + y.lon, at: Date.now(), d: d });
  return d;
}

// Bugünden itibaren sıradaki saatli vardiya (Vardiya takviminden)
function nextShift() {
  const D = ld("na_vardiya_v1", {}) || {};
  const T = {}; (D.types || []).forEach((t) => { T[t.id] = t; });
  const now = new Date();
  for (let i = -1; i < 3; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const k = d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
    const e = (D.days || {})[k], t = e && T[e.t];
    if (!t || t.off || !/^\d\d:\d\d$/.test(t.s || "") || !/^\d\d:\d\d$/.test(t.e || "")) continue;
    const s = new Date(d); s.setHours(+t.s.slice(0, 2), +t.s.slice(3), 0, 0);
    const en = new Date(d); en.setHours(+t.e.slice(0, 2), +t.e.slice(3), 0, 0);
    if (en <= s) en.setDate(en.getDate() + 1);
    if (en > now) return { s: s, e: en, n: (t.ic ? t.ic + " " : "") + (t.n || "Vardiya"), ts: t.s, te: t.e };
  }
  return null;
}

function warnings(rows) {
  const w = [];
  if (!rows.length) return w;
  const minF = Math.min.apply(null, rows.map((r) => r.f)), maxT = Math.max.apply(null, rows.map((r) => r.t));
  const rain = rows.find((r) => r.p >= 60 || r.mm >= 0.5);
  const snow = rows.find((r) => (r.c >= 71 && r.c <= 77) || r.c === 85 || r.c === 86);
  const storm = rows.find((r) => r.c >= 95);
  const wind = Math.max.apply(null, rows.map((r) => r.w));
  const fog = rows.find((r) => r.c === 45 || r.c === 48);
  if (minF <= 0) w.push("🥶 Dondurucu soğuk: hissedilen en düşük " + Math.round(minF) + "°. Bere, eldiven ve kat kat giyin.");
  else if (minF <= 6) w.push("🧥 Soğuk: hissedilen en düşük " + Math.round(minF) + "°. Kalın giyin.");
  if (snow) w.push("❄️ " + p2(snow.h.getHours()) + ":00 civarı kar bekleniyor. Yerler kayabilir.");
  if (storm) w.push("⛈️ " + p2(storm.h.getHours()) + ":00 civarı fırtına riski. Açıkta durma, elektrikli ekipmandan uzak dur.");
  else if (rain) w.push("☔ " + p2(rain.h.getHours()) + ":00 civarı yağmur (" + rain.p + "%). Yağmurluk al.");
  if (wind >= 50) w.push("💨 Çok kuvvetli rüzgâr (" + Math.round(wind) + " km/sa). Uçabilecek eşyalara dikkat.");
  else if (wind >= 35) w.push("💨 Rüzgârlı (" + Math.round(wind) + " km/sa).");
  if (fog) w.push("🌫️ " + p2(fog.h.getHours()) + ":00 civarı sis. Görüş mesafesi düşük olabilir.");
  if (maxT >= 32) w.push("🥵 Sıcak: en yüksek " + Math.round(maxT) + "°. Bol su iç, gölgede dur.");
  if (!w.length) w.push("👍 Hava nöbet için uygun görünüyor.");
  return w;
}

function rowsFrom(d, from, to) {
  const H = d.hourly || {}, out = [];
  (H.time || []).forEach((tm, i) => {
    const h = new Date(tm);
    if (h >= from && h < to) out.push({ h: h, t: H.temperature_2m[i], f: H.apparent_temperature[i], p: H.precipitation_probability ? H.precipitation_probability[i] || 0 : 0, mm: H.precipitation ? H.precipitation[i] || 0 : 0, c: H.weather_code[i], w: H.wind_speed_10m[i], day: H.is_day ? H.is_day[i] : 1 });
  });
  return out;
}

function openHava() {
  const U = window.NA_UI, E = U.E;
  const P = U.page("🌦️ Nöbet havası");
  const b = P.body;
  let y = ld(YK, null);

  function pickPlace() {
    b.textContent = "";
    b.appendChild(E("p", "margin:0 0 12px", "Havasını görmek istediğin yeri seç. Konumun yalnızca bu telefonda saklanır.")).className = "na-mute";
    const gb = E("button", U.BS + ";width:100%;padding:13px;font-size:16px", "📍 Bulunduğum konumu kullan"); gb.type = "button"; gb.className = "na-pri";
    const msg = E("p", "margin-top:8px"); msg.className = "na-mute";
    gb.onclick = () => {
      if (!navigator.geolocation) { msg.textContent = "Bu telefonda konum alınamıyor. Aşağıdan şehir ara."; return; }
      msg.textContent = "Konum alınıyor…";
      navigator.geolocation.getCurrentPosition((p) => {
        y = { lat: Math.round(p.coords.latitude * 100) / 100, lon: Math.round(p.coords.longitude * 100) / 100, n: "Bulunduğun yer" };
        sv(YK, y); show(true);
      }, () => { msg.textContent = "Konum izni verilmedi ya da konum bulunamadı. Aşağıdan şehir/ilçe ara."; }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
    };
    b.appendChild(gb); b.appendChild(msg);
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:18px 0 8px", "ya da şehir / ilçe ara"));
    const f = E("form"); f.className = "na-row";
    const inp = E("input", U.IS); inp.placeholder = "ör. Bursa, Nilüfer, Kadıköy"; inp.maxLength = 60;
    const sb = E("button", U.BS + ";flex:none", "Ara"); sb.className = "na-pri";
    f.appendChild(inp); f.appendChild(sb); b.appendChild(f);
    const res = E("div", "margin-top:10px"); b.appendChild(res);
    f.onsubmit = async (e) => {
      e.preventDefault();
      const q = inp.value.trim(); if (q.length < 2) return;
      res.textContent = "Aranıyor…";
      try {
        const j = await getJSON("https://geocoding-api.open-meteo.com/v1/search?count=8&language=tr&format=json&name=" + encodeURIComponent(q));
        res.textContent = "";
        const list = (j.results || []);
        if (!list.length) { res.textContent = "Bulunamadı. Farklı yazmayı dene."; return; }
        list.forEach((r) => {
          const nm = r.name + (r.admin1 && r.admin1 !== r.name ? ", " + r.admin1 : "") + (r.country_code && r.country_code !== "TR" ? " (" + r.country + ")" : "");
          const x = E("button", U.BS + ";display:block;width:100%;text-align:left;margin-bottom:8px", "📍 " + nm); x.type = "button";
          x.onclick = () => { y = { lat: Math.round(r.latitude * 100) / 100, lon: Math.round(r.longitude * 100) / 100, n: r.name + (r.admin1 && r.admin1 !== r.name ? ", " + r.admin1 : "") }; sv(YK, y); show(true); };
          res.appendChild(x);
        });
      } catch (er) { res.textContent = "Arama yapılamadı. İnternet bağlantını kontrol et."; }
    };
  }

  async function show(force) {
    b.textContent = "";
    const top = E("div"); top.className = "na-row"; top.style.cssText = "justify-content:space-between;margin-bottom:10px";
    top.appendChild(E("b", "font-size:16px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", "📍 " + y.n));
    const ch = E("button", U.BS + ";flex:none;padding:7px 12px;font-size:14px", "Değiştir"); ch.type = "button"; ch.onclick = pickPlace;
    top.appendChild(ch); b.appendChild(top);
    const box = E("div", "", "Hava durumu yükleniyor…"); box.className = "na-mute"; b.appendChild(box);
    let d;
    try { d = await forecast(y, force); }
    catch (e) {
      const c = ld(CK, null);
      if (c && c.k === y.lat + "," + y.lon) { d = c.d; box.textContent = "⚠️ Güncellenemedi, son alınan bilgi gösteriliyor."; }
      else { box.textContent = "Hava durumu alınamadı. İnternet bağlantını kontrol edip tekrar dene."; const r = E("button", U.BS + ";width:100%;margin-top:10px", "🔄 Tekrar dene"); r.type = "button"; r.onclick = () => show(true); b.appendChild(r); return; }
    }
    if (box.textContent.indexOf("⚠️") !== 0) box.remove();
    const cur = d.current || {};
    const cw = wx(cur.weather_code, cur.is_day === 0);
    const hero = E("div", "display:flex;align-items:center;gap:14px;margin:6px 0 14px");
    hero.appendChild(E("div", "font-size:58px;line-height:1", cw[0]));
    const ht = E("div");
    ht.appendChild(E("div", "font-size:40px;font-weight:800;line-height:1.05", Math.round(cur.temperature_2m) + "°"));
    ht.appendChild(E("div", "font-size:14px;color:var(--mute,#8da0b6)", cw[1] + " · hissedilen " + Math.round(cur.apparent_temperature) + "° · rüzgâr " + Math.round(cur.wind_speed_10m) + " km/sa"));
    hero.appendChild(ht); b.appendChild(hero);

    const now = new Date(); now.setMinutes(0, 0, 0);
    const sh = nextShift();
    let from = now, to = new Date(now.getTime() + 24 * 3600000), title = "Önümüzdeki 24 saat";
    if (sh) { from = sh.s > now ? sh.s : now; to = sh.e; title = "Nöbetin: " + sh.n + " " + sh.ts + "–" + sh.te + (sh.s.toDateString() !== new Date().toDateString() ? " (" + DL[sh.s.getDay()] + ")" : ""); }
    const fs = new Date(from); fs.setMinutes(0, 0, 0);
    const rows = rowsFrom(d, fs, to);
    const wc = E("div"); wc.className = "na-card"; wc.style.borderColor = "var(--lamp,#f0c24b)";
    wc.appendChild(E("b", "display:block;font-size:15px;margin-bottom:6px", "🛡️ " + title));
    warnings(rows).forEach((t) => wc.appendChild(E("div", "font-size:14.5px;line-height:1.5;margin-top:4px", t)));
    b.appendChild(wc);

    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", "Saat saat"));
    const list = rowsFrom(d, now, new Date(Math.max(to.getTime(), now.getTime() + 24 * 3600000)));
    const tb = E("div", "border:1px solid var(--line,#333);border-radius:14px;overflow:hidden");
    list.slice(0, 36).forEach((r, i) => {
      const inSh = sh && r.h >= fs && r.h < sh.e;
      const w = wx(r.c, r.day === 0);
      const row = E("div", "display:grid;grid-template-columns:62px 34px 1fr auto;align-items:center;gap:6px;padding:8px 12px;font-size:14.5px" + (i ? ";border-top:1px solid var(--line,#333)" : "") + (inSh ? ";background:rgba(240,194,75,.10)" : ""));
      row.appendChild(E("b", "font-variant-numeric:tabular-nums", (r.h.getHours() === 0 || i === 0 ? DL[r.h.getDay()] + " " : "") + p2(r.h.getHours()) + ":00"));
      row.appendChild(E("span", "font-size:20px", w[0]));
      row.appendChild(E("span", "", Math.round(r.t) + "°  ·  his " + Math.round(r.f) + "°"));
      row.appendChild(E("span", "font-size:13px;color:var(--mute,#8da0b6);text-align:right", (r.p >= 20 ? "💧" + r.p + "%  " : "") + "💨" + Math.round(r.w)));
      tb.appendChild(row);
    });
    b.appendChild(tb);
    if (sh) b.appendChild(E("p", "margin-top:8px", "Sarı satırlar nöbet saatlerin (Vardiya takviminden).")).className = "na-mute";
    const rf = E("button", U.BS + ";width:100%;margin-top:14px", "🔄 Yenile"); rf.type = "button"; rf.onclick = () => show(true);
    b.appendChild(rf);
    const sh2 = E("button", U.BS + ";width:100%;margin-top:8px", "💬 Nöbet havasını WhatsApp'tan paylaş"); sh2.type = "button"; sh2.className = "na-wa";
    sh2.onclick = () => U.wa("🌦️ " + y.n + " · " + title + "\nŞu an " + Math.round(cur.temperature_2m) + "° (" + cw[1] + ")\n" + warnings(rows).join("\n"));
    b.appendChild(sh2);
    b.appendChild(E("p", "margin-top:14px;font-size:12px", "Hava verisi: Open-Meteo.com (CC BY 4.0). Tahminler değişebilir.")).className = "na-mute";
  }

  if (y && y.lat != null) show(false); else pickPlace();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "hava", o: 6, ic: "🌦️", n: "Nöbet havası", d: "Saat saat hava, nöbete göre uyarı", open: openHava,
  status: () => { const c = ld(CK, null); if (!c || Date.now() - c.at > 3 * 3600000 || !c.d || !c.d.current) return ""; return Math.round(c.d.current.temperature_2m) + "° " + wx(c.d.current.weather_code, c.d.current.is_day === 0)[0]; } });
