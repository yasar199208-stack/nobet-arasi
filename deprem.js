// 🌍 Deprem bildirimi: Türkiye ve çevresindeki son depremler; yakınında hissedilir bir deprem olunca uyarı.
// Veri kaynakları sırayla denenir: AFAD → EMSC (Avrupa-Akdeniz Sismoloji Merkezi) → USGS. Hangisi açılırsa o kullanılır.
// Uyarı uygulama açıkken (arka planda da olsa) çalışır; uygulama tamamen kapalıyken bildirim için sunucu gerekir (sonra eklenecek).
// Bu bir ERKEN UYARI değildir: deprem olduktan birkaç dakika sonra haber verir. Amaç: olay anı rehberini hemen açmak,
// ekibe ve ailene haber vermek. Konum olarak 🌤️ Nöbet havası'nda seçtiğin yer kullanılır (ya da burada seçersin).
const SK = "na_deprem_v1", YK = "na_hava_yer";
const BOX = { minlat: 34.5, maxlat: 43.5, minlon: 24.5, maxlon: 45.5 };
const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const p2 = (n) => String(n).padStart(2, "0");
const hm = (t) => { const d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()); };
const dm = (t) => { const d = new Date(t); return p2(d.getDate()) + "." + p2(d.getMonth() + 1); };
const ago = (t) => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? "az önce" : m < 60 ? m + " dk önce" : m < 1440 ? Math.floor(m / 60) + " sa önce" : Math.floor(m / 1440) + " gün önce"; };
const iso = (t) => new Date(t).toISOString().slice(0, 19);
function km(a, b, c, d) { const R = 6371, r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); return Math.round(2 * R * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y))); }
function cfg() { const c = ld(SK, {}); if (c.on == null) c.on = true; if (!c.mag) c.mag = 4; if (!c.rad) c.rad = 150; if (!Array.isArray(c.seen)) c.seen = []; return c; }
const place = () => { const y = ld(YK, null); return y && typeof y.lat === "number" ? y : null; };

const st = document.createElement("style");
st.textContent =
  ".dp-it{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:14px;background:rgba(127,150,180,.1);margin-bottom:7px;color:inherit;text-decoration:none}" +
  ".dp-m{flex:none;width:52px;height:52px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:19px;color:#fff;line-height:1}" +
  ".dp-m small{font-size:10px;font-weight:700;opacity:.85;margin-top:2px}" +
  ".dp-it div.t{flex:1;min-width:0}.dp-it b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dp-it span{display:block;font-size:12.5px;color:var(--mute,#8da0b6);margin-top:2px}" +
  ".dp-it.near{border:1px solid rgba(229,57,53,.6);background:rgba(229,57,53,.1)}" +
  ".dp-al{position:fixed;inset:0;z-index:2147482100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:rgba(120,20,10,.96);color:#fff}" +
  ".dp-al i{font-style:normal;font-size:64px;animation:dpS .5s infinite alternate}@keyframes dpS{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}" +
  ".dp-al h2{margin:0;font-size:30px}.dp-al p{margin:0;font-size:17px;line-height:1.5;max-width:360px}" +
  ".dp-al button{width:100%;max-width:340px;border:0;border-radius:16px;padding:15px;font-size:17px;font-weight:900}" +
  ".dp-al .g{background:#fff;color:#b71c1c}.dp-al .x{background:rgba(255,255,255,.18);color:#fff}" +
  ".dp-src{font-size:12px;color:var(--mute,#8da0b6);margin:6px 0 10px}";
document.head.appendChild(st);
const COL = (m) => m >= 6 ? "#6a1b9a" : m >= 5 ? "#c62828" : m >= 4 ? "#ef6c00" : m >= 3 ? "#f9a825" : "#607d8b";

// ---- Veri ----
async function getJ(url, ms) {
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = setTimeout(() => { try { ctl && ctl.abort(); } catch (e) {} }, ms || 9000);
  try { const r = await fetch(url, { signal: ctl ? ctl.signal : undefined, cache: "no-store" }); if (!r.ok) throw new Error("http " + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
const SRC = {
  afad: { n: "AFAD", async f(h) {
    const end = Date.now(), u = "https://deprem.afad.gov.tr/apiv2/event/filter?start=" + iso(end - h * 3600000) + "&end=" + iso(end + 600000) +
      "&minlat=" + BOX.minlat + "&maxlat=" + BOX.maxlat + "&minlon=" + BOX.minlon + "&maxlon=" + BOX.maxlon + "&minmag=2&orderby=timedesc&limit=200";
    const a = await getJ(u);
    if (!Array.isArray(a)) throw new Error("x");
    return a.map((e) => ({ id: "A" + e.eventID, t: Date.parse(String(e.date).replace(" ", "T") + (/[zZ+]/.test(String(e.date).slice(10)) ? "" : "Z")), m: +e.magnitude, la: +e.latitude, lo: +e.longitude, d: +e.depth,
      p: e.location || [e.district, e.province].filter(Boolean).join(", ") || e.country || "" }));
  } },
  emsc: { n: "EMSC", async f(h) {
    const u = "https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=200&minmag=2&orderby=time&start=" + iso(Date.now() - h * 3600000) +
      "&minlat=" + BOX.minlat + "&maxlat=" + BOX.maxlat + "&minlon=" + BOX.minlon + "&maxlon=" + BOX.maxlon;
    const j = await getJ(u);
    return (j.features || []).map((f) => { const p = f.properties || {}; return { id: "E" + (p.unid || f.id), t: Date.parse(p.time), m: +p.mag, la: +p.lat, lo: +p.lon, d: +p.depth, p: near(+p.lat, +p.lon, tr(p.flynn_region || "").replace(/^Türkiye$/, "")) }; });
  } },
  usgs: { n: "USGS", async f(h) {
    const u = "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&orderby=time&minmagnitude=2.5&starttime=" + iso(Date.now() - h * 3600000) +
      "&minlatitude=" + BOX.minlat + "&maxlatitude=" + BOX.maxlat + "&minlongitude=" + BOX.minlon + "&maxlongitude=" + BOX.maxlon;
    const j = await getJ(u);
    return (j.features || []).map((f) => { const p = f.properties || {}, g = (f.geometry || {}).coordinates || []; return { id: "U" + f.id, t: p.time, m: +p.mag, la: +g[1], lo: +g[0], d: +g[2], p: near(+g[1], +g[0], "") }; });
  } }
};
// İl merkezleri (EMSC / USGS yer adı vermediğinde "Bursa yakını (12 km)" yazmak için)
const IL = "Adana 37.00 35.32|Adıyaman 37.76 38.28|Afyonkarahisar 38.76 30.54|Ağrı 39.72 43.05|Amasya 40.65 35.83|Ankara 39.93 32.86|Antalya 36.89 30.71|Artvin 41.18 41.82|Aydın 37.85 27.84|Balıkesir 39.65 27.88|Bilecik 40.14 29.98|Bingöl 38.88 40.50|Bitlis 38.40 42.11|Bolu 40.74 31.61|Burdur 37.72 30.29|Bursa 40.19 29.06|Çanakkale 40.15 26.41|Çankırı 40.60 33.62|Çorum 40.55 34.95|Denizli 37.78 29.09|Diyarbakır 37.91 40.24|Edirne 41.68 26.56|Elazığ 38.68 39.22|Erzincan 39.75 39.49|Erzurum 39.90 41.27|Eskişehir 39.78 30.52|Gaziantep 37.07 37.38|Giresun 40.91 38.39|Gümüşhane 40.46 39.48|Hakkari 37.58 43.74|Hatay 36.20 36.16|Isparta 37.76 30.55|Mersin 36.81 34.64|İstanbul 41.01 28.98|İzmir 38.42 27.14|Kars 40.60 43.10|Kastamonu 41.38 33.78|Kayseri 38.73 35.48|Kırklareli 41.73 27.22|Kırşehir 39.15 34.16|Kocaeli 40.77 29.92|Konya 37.87 32.48|Kütahya 39.42 29.98|Malatya 38.35 38.31|Manisa 38.61 27.43|Kahramanmaraş 37.58 36.94|Mardin 37.31 40.74|Muğla 37.22 28.36|Muş 38.75 41.51|Nevşehir 38.62 34.71|Niğde 37.97 34.68|Ordu 40.98 37.88|Rize 41.02 40.52|Sakarya 40.78 30.40|Samsun 41.29 36.33|Siirt 37.93 41.94|Sinop 42.03 35.15|Sivas 39.75 37.02|Tekirdağ 40.98 27.51|Tokat 40.31 36.55|Trabzon 41.00 39.72|Tunceli 39.11 39.55|Şanlıurfa 37.17 38.79|Uşak 38.68 29.41|Van 38.50 43.38|Yozgat 39.82 34.81|Zonguldak 41.45 31.79|Aksaray 38.37 34.03|Bayburt 40.26 40.23|Karaman 37.18 33.22|Kırıkkale 39.85 33.51|Batman 37.88 41.13|Şırnak 37.52 42.46|Bartın 41.63 32.34|Ardahan 41.11 42.70|Iğdır 39.92 44.04|Yalova 40.65 29.27|Karabük 41.20 32.62|Kilis 36.72 37.12|Osmaniye 37.07 36.25|Düzce 40.84 31.16".split("|").map((x) => { const a = x.split(" "); return [a[0], +a[1], +a[2]]; });
function near(la, lo, fb) {
  let best = null, bd = 1e9;
  IL.forEach((c) => { const d = km(la, lo, c[1], c[2]); if (d < bd) { bd = d; best = c[0]; } });
  return bd <= 60 ? best + " yakını (" + bd + " km)" : (fb ? fb + " · " : "") + "en yakın il " + best + " (" + bd + " km)";
}
function tr(s) { return String(s).replace(/WESTERN TURKEY|EASTERN TURKEY|CENTRAL TURKEY|TURKEY|Turkey|Türkiye/g, "Türkiye").replace(/AEGEAN SEA/, "Ege Denizi").replace(/SEA OF MARMARA/, "Marmara Denizi").replace(/BLACK SEA/, "Karadeniz").replace(/EASTERN MEDITERRANEAN SEA/, "Doğu Akdeniz").replace(/GREECE/, "Yunanistan").replace(/DODECANESE IS\.-TURKEY BORDER REG/, "Onikiadalar - Türkiye sınırı"); }
let lastSrc = "", lastList = [], lastAt = 0, busy = false;
async function fetchQ(h) {
  const c = cfg(), order = ["afad", "emsc", "usgs"];
  if (c.src && order.indexOf(c.src) > 0) { order.splice(order.indexOf(c.src), 1); order.unshift(c.src); }
  for (const k of order) {
    try {
      const a = (await SRC[k].f(h)).filter((e) => e.t && !isNaN(e.m) && !isNaN(e.la)).sort((x, y) => y.t - x.t);
      a.forEach((e) => { if (e.t > Date.now() + 15 * 60000) e.t -= 3 * 3600000; }); // saat dilimi yanlış gelirse (Türkiye saati) düzelt
      if (c.src !== k) { const C = cfg(); C.src = k; sv(SK, C); }
      lastSrc = SRC[k].n; return a;
    } catch (e) {}
  }
  throw new Error("kaynak yok");
}

// ---- Uyarı (uygulama açıkken) ----
function fits(e, c, y) {
  if (y) { const d = km(y.la != null ? y.la : y.lat, y.lon, e.la, e.lo); return (e.m >= c.mag && d <= c.rad) || (e.m >= 6 && d <= 600); }
  return e.m >= 5;
}
async function check() {
  const c = cfg();
  if (!c.on || busy) return;
  busy = true;
  try {
    const a = await fetchQ(2); lastList = a; lastAt = Date.now();
    const C = cfg(), y = place(), first = !C.init;
    a.forEach((e) => {
      const key = e.la.toFixed(1) + e.lo.toFixed(1) + Math.round(e.t / 120000); // kaynak değişse de aynı deprem iki kez uyarmasın
      if (C.seen.indexOf(key) >= 0) return;
      C.seen.push(key);
      if (!first && Date.now() - e.t < 30 * 60000 && fits(e, C, y)) alarm(e, y);
    });
    C.seen = C.seen.slice(-200); C.init = 1; sv(SK, C);
  } catch (e) {} finally { busy = false; }
}
let al = null;
function alarm(e, y) {
  const d = y ? km(y.lat, y.lon, e.la, e.lo) : null;
  const txt = "M" + e.m.toFixed(1) + " · " + (e.p || "Türkiye") + (d != null ? " · " + d + " km uzakta" : "") + " · " + hm(e.t);
  try { navigator.vibrate && navigator.vibrate([400, 150, 400, 150, 400]); } catch (x) {}
  try { if (document.hidden && "Notification" in window && Notification.permission === "granted") new Notification("🌍 Deprem: M" + e.m.toFixed(1), { body: txt, tag: "dp-" + e.id, requireInteraction: true }); } catch (x) {}
  try { const A = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.35, 0.7].forEach((s) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 880; g.gain.value = 0.25; o.connect(g); g.connect(A.destination); o.start(A.currentTime + s); o.stop(A.currentTime + s + 0.22); }); setTimeout(() => { try { A.close(); } catch (x) {} }, 1500); } catch (x) {}
  try { if (e.id !== "test" && window.NA_DEFTER_ADD) window.NA_DEFTER_ADD("🌍 Deprem bildirildi: " + txt); } catch (x) {}
  if (al) al.remove();
  al = document.createElement("div"); al.className = "dp-al"; al.setAttribute("role", "alertdialog");
  const add = (t, x, c) => { const n = document.createElement(t); if (c) n.className = c; n.textContent = x; al.appendChild(n); return n; };
  add("i", "🌍"); add("h2", "Deprem: M" + e.m.toFixed(1));
  add("p", (e.p || "Türkiye") + (d != null ? "\n📍 Sana " + d + " km uzaklıkta" : "") + "\n" + hm(e.t) + " (" + ago(e.t) + ") · Derinlik " + (isNaN(e.d) ? "?" : Math.round(e.d)) + " km").style.whiteSpace = "pre-line";
  add("p", "Sarsıntı sürüyorsa: çök, kapan, tutun. Bittiyse rehberi aç, alanı kontrol et, ekibine haber ver.").style.fontSize = "15px";
  const g = add("button", "🧭 Deprem rehberini aç", "g");
  g.onclick = () => { al.remove(); al = null; startGuide(e); };
  const ws = add("button", "📣 Ekibe 'iyiyim' yaz", "x");
  ws.onclick = () => { al.remove(); al = null; teamMsg(e, d); };
  const x = add("button", "Kapat", "x");
  x.onclick = () => { al.remove(); al = null; };
  document.body.appendChild(al);
}
// Olay anı rehberinde "Deprem" olayını hazır başlat (açık başka olay yoksa)
function startGuide(e) {
  const cur = ld("na_olay_aktif", null);
  if (!cur) sv("na_olay_aktif", { id: Date.now().toString(36), k: "deprem", at: e.t || Date.now(), yer: "", done: {}, log: [[e.t || Date.now(), "🌍 Deprem fark edildi (M" + e.m.toFixed(1) + " · " + (e.p || "") + ")"]] });
  const t = (window.NA_TOOLS || []).find((x) => x.id === "olay");
  if (t) t.open(); else if (window.NA_UI) window.NA_UI.toast("Olay anı rehberi bulunamadı.");
}
function teamMsg(e, d) {
  const f = document.getElementById("sf"), inp = document.getElementById("in");
  if (!f || !inp || f.offsetParent === null) { window.NA_UI && window.NA_UI.toast("Önce ekibinin odasını aç."); return; }
  inp.value = ("🌍 Deprem (M" + e.m.toFixed(1) + ", " + (e.p || "") + ") · Ben iyiyim, bulunduğum yerde sorun yok. Herkes durumunu yazsın.").slice(0, 400);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  try { f.requestSubmit ? f.requestSubmit() : f.querySelector("button:not([type=button])").click(); } catch (x) {}
}
// Açıkken 2 dakikada bir, arka plandayken 5 dakikada bir bak
let lastCheck = 0;
setInterval(() => { const gap = document.hidden ? 5 * 60000 : 2 * 60000; if (Date.now() - lastCheck >= gap) { lastCheck = Date.now(); check(); } }, 30000);
setTimeout(() => { lastCheck = Date.now(); check(); }, 8000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - lastCheck > 60000) { lastCheck = Date.now(); check(); } });

// ---- Sayfa ----
let pg = null;
function openDp() {
  const U = window.NA_UI;
  if (!U || pg) return;
  pg = U.page("🌍 Depremler", () => { pg = null; });
  draw(true);
}
async function draw(load) {
  if (!pg) return;
  const U = window.NA_UI, { E, BS } = U, b = pg.body, c = cfg(), y = place();
  b.textContent = "";
  // Ayarlar
  const r = E("div", "display:flex;align-items:center;gap:10px");
  r.appendChild(E("span", "flex:1;font-size:15px;font-weight:700", "🔔 Yakınımda deprem olunca uyar"));
  r.appendChild(U.sw(c.on, (on) => { const C = cfg(); C.on = on; sv(SK, C); draw(false); if (on && "Notification" in window && Notification.permission === "default") { try { Notification.requestPermission(); } catch (e) {} } }));
  b.appendChild(r);
  if (c.on) {
    const row = (lab, arr, key, fmt) => {
      b.appendChild(E("div", "font-size:13.5px;color:var(--mute,#8da0b6);margin:10px 0 6px", lab));
      const ch = E("div"); ch.className = "na-chips";
      arr.forEach((v) => { const x = E("button", "", fmt(v)); x.type = "button"; x.className = "na-chip"; if (c[key] === v) { x.style.borderColor = "var(--lamp,#f0c24b)"; x.style.fontWeight = "800"; } x.onclick = () => { const C = cfg(); C[key] = v; sv(SK, C); draw(false); }; ch.appendChild(x); });
      b.appendChild(ch);
    };
    row("En az büyüklük", [3, 3.5, 4, 4.5, 5], "mag", (v) => "M" + v.toFixed(1) + "+");
    row("Bana uzaklığı", [50, 100, 150, 300, 500], "rad", (v) => v + " km");
  }
  const pl = E("div", "display:flex;align-items:center;gap:8px;margin:12px 0 4px");
  pl.appendChild(E("span", "flex:1;font-size:14px", y ? "📍 " + (y.n || "Seçili yer") : "📍 Konum seçilmedi: yalnız M5+ depremlerde uyarır"));
  const gb = E("button", BS + ";padding:8px 12px;font-size:13.5px", y ? "Değiştir" : "Konumumu kullan"); gb.type = "button";
  gb.onclick = () => {
    if (!navigator.geolocation) { U.toast("Bu telefonda konum alınamıyor."); return; }
    U.toast("📍 Konum alınıyor…");
    navigator.geolocation.getCurrentPosition((p) => { sv(YK, { lat: Math.round(p.coords.latitude * 100) / 100, lon: Math.round(p.coords.longitude * 100) / 100, n: "Bulunduğun yer" }); U.toast("📍 Konum kaydedildi"); draw(false); },
      () => U.toast("Konum izni verilmedi."), { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  };
  pl.appendChild(gb); b.appendChild(pl);
  if (c.on) b.appendChild(E("p", "margin:4px 0 0", "Uyarı uygulama açıkken (arka planda da olsa) çalışır. M6 ve üstü depremler 600 km'ye kadar her zaman uyarılır.")).className = "na-mute";
  // Liste
  const hd = E("div", "display:flex;align-items:center;gap:8px;margin:18px 0 4px");
  hd.appendChild(E("b", "flex:1;font-size:15px", "🕐 Son 24 saat (M2+)"));
  const rf = E("button", BS + ";padding:7px 12px;font-size:13.5px", "🔄 Yenile"); rf.type = "button"; rf.onclick = () => draw(true);
  hd.appendChild(rf); b.appendChild(hd);
  const src = E("div"); src.className = "dp-src"; b.appendChild(src);
  const box = E("div"); b.appendChild(box);
  let list = lastList.length && Date.now() - lastAt < 120000 && !load ? lastList : null;
  if (!list) {
    src.textContent = "Yükleniyor…";
    try { list = await fetchQ(24); lastList = list; lastAt = Date.now(); }
    catch (e) { src.textContent = "⚠️ Deprem bilgisi alınamadı. İnternetini kontrol et, biraz sonra 🔄 Yenile'ye bas."; return; }
    if (!pg) return;
  }
  src.textContent = "Kaynak: " + lastSrc + " · " + hm(lastAt) + " itibarıyla · " + list.length + " deprem";
  if (!list.length) { box.appendChild(E("p", "", "Son 24 saatte kayda geçen deprem yok.")).className = "na-mute"; return; }
  list.slice(0, 80).forEach((e) => {
    const d = y ? km(y.lat, y.lon, e.la, e.lo) : null;
    const a = E("a"); a.className = "dp-it" + (d != null && d <= c.rad && e.m >= 3 ? " near" : ""); a.href = "https://maps.google.com/?q=" + e.la + "," + e.lo; a.target = "_blank"; a.rel = "noopener";
    const m = E("div"); m.className = "dp-m"; m.style.background = COL(e.m); m.appendChild(document.createTextNode(e.m.toFixed(1))); m.appendChild(E("small", "", "M")); a.appendChild(m);
    const t = E("div"); t.className = "t"; t.appendChild(E("b", "", e.p || "Bilinmeyen yer"));
    t.appendChild(E("span", "", dm(e.t) + " " + hm(e.t) + " · " + ago(e.t) + (d != null ? " · " + d + " km" : "") + (isNaN(e.d) ? "" : " · " + Math.round(e.d) + " km derinlik")));
    a.appendChild(t); box.appendChild(a);
  });
  const tst = E("button", BS + ";width:100%;margin-top:10px", "🧪 Uyarıyı dene (sahte deprem)"); tst.type = "button";
  tst.onclick = () => alarm({ id: "test", t: Date.now() - 60000, m: 4.8, la: y ? y.lat + 0.2 : 40.2, lo: y ? y.lon + 0.2 : 29, d: 8, p: "DENEME (gerçek değil)" }, y);
  b.appendChild(tst);
  b.appendChild(E("p", "margin-top:12px", "Bu bir erken uyarı sistemi değildir; deprem kayda geçtikten birkaç dakika sonra gösterir. Resmî bilgi için AFAD'ı takip et.")).className = "na-mute";
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "deprem", o: 0.69, ic: "🌍", n: "Depremler", d: "Son depremler, yakınındakinde uyarı", open: openDp,
  status: () => { const c = cfg(); if (!lastList.length) return c.on ? "🔔 Uyarı açık" : ""; const e = lastList[0]; return "Son: M" + e.m.toFixed(1) + " · " + ago(e.t); } });
