// 🕌 Ezan vakitleri (🧰 Nöbet araçları içinde): bulunduğun yerin bugünkü ve haftalık namaz vakitleri, sıradaki vakte kalan süre.
// "Ezan bildirimi" açıksa vakit girince uygulamanın içinde üstte kart çıkar, kısa bir ses ve titreşim olur;
// uygulama arka plandaysa (ama kapatılmamışsa) telefon bildirimi de gelir. Vakitten 5-10-15 dk önce hatırlatma seçilebilir.
// Uyarı sesi: sessiz, kısa zil ya da 🕌 ezan sesi. Ezan sesi telefondan seçilen bir ses dosyasıdır (yalnızca bu telefonda saklanır);
// seçilmemişse sitedeki seslerden (SITE listesi) seçilen çalınır. Ezan okunurken üstteki kartta ⏹ (durdur) düğmesi çıkar.
// Vakitler Diyanet yöntemiyle telefonda hesaplanır (imsak 18°, yatsı 17°, Diyanet temkinleri); resmi takvimle en fazla 1-2 dk fark olabilir.
// Konum yalnızca bu telefonda saklanır. Şehir aramada yalnızca yazdığın isim Open-Meteo'ya gider.
// 🌙 Dini günler: Diyanet takvimindeki kandiller, bayramlar ve önemli günler; bir gün önce ve o gün uygulamada hatırlatılır.
// 🕋 Kıble yönü için Pusula'ya geçilir (pusula.js aynı konumu kullanır).
const KEY = "na_ezan_v1", FK = "na_ezan_son";
const V = [
  { k: "f", n: "İmsak", ic: "🌌", ezan: "Sabah ezanı" },
  { k: "s", n: "Güneş", ic: "🌅", ezan: "Güneş doğuyor" },
  { k: "z", n: "Öğle", ic: "☀️", ezan: "Öğle ezanı" },
  { k: "a", n: "İkindi", ic: "🌤️", ezan: "İkindi ezanı" },
  { k: "m", n: "Akşam", ic: "🌇", ezan: "Akşam ezanı" },
  { k: "i", n: "Yatsı", ic: "🌙", ezan: "Yatsı ezanı" }
];
const DEF = { on: false, loc: null, v: { f: 1, s: 0, z: 1, a: 1, m: 1, i: 1 }, pre: 0, snd: 1 };
// snd: 0 = sessiz, 1 = kısa zil, 2 = ezan sesi
const p2 = (n) => String(n).padStart(2, "0");
const hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes());
const DL = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
function cfg() { const c = Object.assign({}, DEF, ld(KEY, {})); c.v = Object.assign({}, DEF.v, c.v || {}); return c; }
function setCfg(c) { sv(KEY, c); }
// Konum: kendi seçtiğin yer, yoksa Nöbet havası'nda seçili yer
function place(c) { return c.loc || ld("na_hava_yer", null); }

// ---- Vakit hesabı (güneşin konumuna göre) ----
const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI;
const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
function sun(jd) {
  const D = jd - 2451545.0, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g)), 360), e = 23.439 - 0.00000036 * D;
  const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - fix(RA, 24) };
}
// Diyanet temkinleri (dakika): güneş -7, öğle +5, ikindi +4,5, akşam +7,5, yatsı +1,5
const ADJ = { f: 0, s: -7, z: 5, a: 4.5, m: 7.5, i: 1.5 };
const cache = {};
function times(day, lat, lon) {
  const y = day.getFullYear(), m = day.getMonth() + 1, d = day.getDate();
  const ck = y + "-" + m + "-" + d + "|" + lat + "," + lon;
  if (cache[ck]) return cache[ck];
  const tz = -new Date(y, m - 1, d, 12).getTimezoneOffset() / 60;
  const jd0 = 367 * y - Math.floor(7 * (y + Math.floor((m + 9) / 12)) / 4) + Math.floor(275 * m / 9) + d + 1721013.5 - lon / (15 * 24);
  const mid = (t) => fix(12 - sun(jd0 + t).eqt, 24);
  const ang = (a, t, ccw) => {
    const s = sun(jd0 + t), n = mid(t);
    const c = (-Math.sin(rad(a)) - Math.sin(rad(s.decl)) * Math.sin(rad(lat))) / (Math.cos(rad(s.decl)) * Math.cos(rad(lat)));
    const T = deg(Math.acos(Math.max(-1, Math.min(1, c)))) / 15;
    return n + (ccw ? -T : T);
  };
  const asr = (t) => { const s = sun(jd0 + t); return ang(-deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - s.decl)))))), t, false); };
  let t = { f: 5, s: 6, z: 12, a: 13, m: 18, i: 18 };
  for (let k = 0; k < 2; k++) {
    const p = {}; for (const x in t) p[x] = t[x] / 24;
    t = { f: ang(18, p.f, true), s: ang(0.833, p.s, true), z: mid(p.z), a: asr(p.a), m: ang(0.833, p.m, false), i: ang(17, p.i, false) };
  }
  const out = {};
  for (const x in t) {
    const mins = Math.round((t[x] + tz - lon / 15) * 60 + ADJ[x]);
    out[x] = new Date(y, m - 1, d, 0, mins);
  }
  return (cache[ck] = out);
}
function dayOf(off) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + off); return d; }
// Sıradaki vakit (Güneş dahil); yatsıdan sonra yarının imsakı
function nextV(p, now) {
  for (let off = 0; off < 2; off++) {
    const t = times(dayOf(off), p.lat, p.lon);
    for (const v of V) if (t[v.k] > now) return { v, at: t[v.k] };
  }
  return null;
}
function left(ms) {
  const m = Math.max(0, Math.ceil(ms / 60000)), h = Math.floor(m / 60);
  return h ? h + " sa " + (m % 60) + " dk" : m + " dk";
}

// ---- Uyarı: üstte kart + ses + titreşim (+ arka plandaysa telefon bildirimi) ----
const st = document.createElement("style");
st.textContent =
  ".ez-ban{position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:2147480500;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:18px;" +
  "background:linear-gradient(135deg,#0f5b4e,#14806b);color:#fff;box-shadow:0 16px 40px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.18);animation:ezIn .35s ease-out}" +
  ".ez-ban .ez-i{flex:0 0 44px;height:44px;border-radius:14px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:24px}" +
  ".ez-ban div{flex:1;min-width:0}.ez-ban b{display:block;font-size:16px}.ez-ban span{display:block;font-size:13.5px;opacity:.9}" +
  ".ez-ban button{flex:none;border:0;border-radius:12px;padding:9px 14px;background:#fff;color:#0f5b4e;font-weight:800;font-size:14px}" +
  ".ez-ban button.ez-stop{width:44px;padding:9px 0;font-size:16px;background:rgba(255,255,255,.18);color:#fff;border:1px solid rgba(255,255,255,.4)}" +
  "@keyframes ezIn{from{transform:translateY(-120%);opacity:0}to{transform:none;opacity:1}}" +
  ".ez-big{text-align:center;padding:16px 12px;border-radius:18px;background:linear-gradient(135deg,rgba(20,128,107,.28),rgba(15,91,78,.12));border:1px solid rgba(20,160,130,.35);margin-bottom:12px}" +
  ".ez-big small{display:block;font-size:13px;opacity:.8}.ez-big b{display:block;font-size:30px;margin:4px 0}.ez-big span{font-size:15px;font-weight:700;color:var(--lamp,#f0c24b)}" +
  ".ez-list{display:flex;flex-direction:column;gap:6px}" +
  ".ez-row{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(127,150,180,.1)}" +
  ".ez-row.now{box-shadow:inset 0 0 0 2px var(--lamp,#f0c24b);background:rgba(240,194,75,.12)}.ez-row.past{opacity:.55}" +
  ".ez-row i{font-style:normal;font-size:20px;width:28px;text-align:center}.ez-row b{flex:1;font-size:16px}.ez-row em{font-style:normal;font-size:18px;font-weight:800;font-variant-numeric:tabular-nums}" +
  ".ez-row button{flex:none;border:0;background:none;font-size:19px;padding:2px 4px;cursor:pointer;opacity:.9}" +
  ".ez-dg{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:14px;background:rgba(127,150,180,.1);margin-bottom:6px}.ez-dg i{font-style:normal;font-size:22px;width:30px;text-align:center}.ez-dg div{flex:1;min-width:0}.ez-dg b{display:block;font-size:15px}.ez-dg span{display:block;font-size:12.5px;color:var(--mute,#8da0b6)}.ez-dg em{flex:none;font-style:normal;font-size:13px;font-weight:800;color:var(--lamp,#f0c24b);text-align:right}" +
  ".ez-dg.soon{background:linear-gradient(135deg,rgba(124,93,250,.22),rgba(20,128,107,.14));box-shadow:inset 0 0 0 1.5px rgba(160,130,255,.5)}" +
  ".ez-kb{display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;padding:12px 14px;border-radius:16px;border:1px solid rgba(18,161,90,.45);background:linear-gradient(135deg,rgba(18,161,90,.2),rgba(18,161,90,.06));color:inherit;font-size:15.5px;font-weight:700;text-align:left;cursor:pointer}.ez-kb small{display:block;font-weight:500;font-size:12.5px;color:var(--mute,#8da0b6)}" +
  ".ez-wk{width:100%;border-collapse:collapse;font-size:13.5px;font-variant-numeric:tabular-nums}.ez-wk th,.ez-wk td{padding:6px 2px;text-align:center;border-bottom:1px solid rgba(127,150,180,.18)}.ez-wk th{font-size:12px;color:var(--mute,#8da0b6)}.ez-wk tr.td td{font-weight:800;color:var(--lamp,#f0c24b)}";
document.head.appendChild(st);

let ac = null;
function chime() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    [[659, 0], [784, 0.45], [988, 0.9]].forEach((q) => {
      const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + q[1];
      o.type = "sine"; o.frequency.value = q[0];
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.3);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + 1.4);
    });
  } catch (e) {}
}
// ---- 🕌 Ezan sesi: telefondan seçilen dosya (IndexedDB) ya da sitedeki ezan.mp3 ----
const IDB = "na_ezan_db";
function idb(mode, fn) {
  return new Promise((res, rej) => {
    try {
      const o = indexedDB.open(IDB, 1);
      o.onupgradeneeded = () => o.result.createObjectStore("f");
      o.onerror = () => rej(o.error);
      o.onsuccess = () => {
        const tx = o.result.transaction("f", mode), r = fn(tx.objectStore("f"));
        tx.oncomplete = () => { res(r && "result" in r ? r.result : undefined); o.result.close(); };
        tx.onerror = () => { rej(tx.error); o.result.close(); };
      };
    } catch (e) { rej(e); }
  });
}
const getOwn = () => idb("readonly", (s) => s.get("ses")).catch(() => null);
const setOwn = (v) => idb("readwrite", (s) => (v ? s.put(v, "ses") : s.delete("ses")));
// Sitedeki hazır sesler (GitHub'a yüklenen dosyalar); olmayanlar listede görünmez
const SITE = [
  { f: "ElevenLabs_audio_elevenlabs-v4_Ezan vakti geld_2026-12-05T20_11_25.mp3", n: "Ezan vakti geldi (2,5 dk)" },
  { f: "ElevenLabs_audio_elevenlabs-v4_[resonant, sole_2026-12-05T20_01_45.mp3", n: "Kısa ezan sesi (4 sn)" },
  { f: "ElevenLabs_audio_elevenlabs-v4_Namaz vakti gel_2026-12-05T20_00_32.mp3", n: "Namaz vakti geldi (1 sn)" },
  { f: "ezan.mp3", n: "Ezan (ezan.mp3)" }
];
const url = (f) => f.split("/").map(encodeURIComponent).join("/");
let siteList = null;
async function sites() {
  if (siteList) return siteList;
  const ok = await Promise.all(SITE.map(async (x) => {
    try { const r = await fetch(url(x.f), { method: "HEAD", cache: "no-store" }); return r.ok && !/text\/html/.test(r.headers.get("content-type") || ""); }
    catch (e) { return false; }
  }));
  siteList = SITE.filter((x, i) => ok[i]);
  return siteList;
}
// Seçili site sesi (seçilmemişse listedeki ilk ses)
async function siteSel() { const l = await sites(), c = cfg(); return l.find((x) => x.f === c.ss) || l[0] || null; }
let au = null, auUrl = "";
function stopEzan() {
  if (au) { try { au.pause(); } catch (e) {} au = null; }
  if (auUrl) { try { URL.revokeObjectURL(auUrl); } catch (e) {} auUrl = ""; }
  if (ban) { const s = ban.querySelector(".ez-stop"); if (s) s.remove(); }
}
// Ezanı çal; çalamazsa (dosya yok / tarayıcı izin vermedi) false döner
async function playEzan() {
  stopEzan();
  const own = await getOwn();
  let src = "";
  if (own && own.blob) { auUrl = URL.createObjectURL(own.blob); src = auUrl; }
  else { const s = await siteSel(); if (s) src = url(s.f); }
  if (!src) return false;
  au = new Audio(src); au.preload = "auto";
  au.onended = () => stopEzan();
  try { await au.play(); return true; } catch (e) { au = null; return false; }
}
let ban = null, banT = 0;
function banner(icon, title, sub) {
  if (ban) ban.remove();
  ban = document.createElement("div"); ban.className = "ez-ban"; ban.setAttribute("role", "alert");
  const i = document.createElement("span"); i.className = "ez-i"; i.textContent = icon;
  const tx = document.createElement("div");
  const b = document.createElement("b"); b.textContent = title; const s = document.createElement("span"); s.textContent = sub;
  tx.appendChild(b); tx.appendChild(s);
  const ok = document.createElement("button"); ok.type = "button"; ok.textContent = "Tamam";
  ok.onclick = () => { stopEzan(); if (ban) { ban.remove(); ban = null; } };
  ban.appendChild(i); ban.appendChild(tx); ban.appendChild(ok);
  document.body.appendChild(ban);
  clearTimeout(banT); banT = setTimeout(function hideLater() {
    // Ezan okunurken kart kapanmasın
    if (au && !au.paused) { banT = setTimeout(hideLater, 15000); return; }
    if (ban) { ban.remove(); ban = null; }
  }, 90000);
}
// Kartın içine "⏹ Durdur" ya da (tarayıcı kendiliğinden çalmaya izin vermediyse) "▶ Ezanı dinle"
function banSound(playing) {
  if (!ban) return;
  const old = ban.querySelector(".ez-stop"); if (old) old.remove();
  const b = document.createElement("button"); b.type = "button"; b.className = "ez-stop";
  b.textContent = playing ? "⏹" : "▶"; b.title = playing ? "Ezanı durdur" : "Ezanı dinle"; b.setAttribute("aria-label", b.title);
  b.onclick = async () => { if (playing) { stopEzan(); return; } const ok = await playEzan(); if (ok) banSound(true); };
  ban.insertBefore(b, ban.lastChild);
}
function alertV(v, at, early, c, p) {
  const title = early ? early + " dk sonra " + v.ezan.toLocaleLowerCase("tr") : v.k === "s" ? "🌅 Güneş doğuyor" : "🕌 " + v.ezan + " vakti";
  const sub = v.n + " " + hm(at) + (p && p.n ? " · " + p.n : "");
  banner(v.k === "s" ? "🌅" : "🕌", title.replace(/^🕌 |^🌅 /, ""), sub);
  // Güneş'te ezan okunmaz: kısa zil
  if (c.snd === 2 && !early && v.k !== "s") playEzan().then((ok) => { if (ok) banSound(true); else { chime(); banSound(false); } });
  else if (c.snd) chime();
  try { navigator.vibrate && navigator.vibrate([200, 120, 200]); } catch (e) {}
  // Uygulama arka plandaysa telefon bildirimi (izin verilmişse)
  try {
    if (document.hidden && "Notification" in window && Notification.permission === "granted" && navigator.serviceWorker) {
      navigator.serviceWorker.ready.then((r) => r.showNotification(title, { body: sub, tag: "ezan", icon: "icon-192.png", badge: "icon-192.png", renotify: true })).catch(() => {});
    }
  } catch (e) {}
}
// Her 15 saniyede bir: vakit girdiyse (ya da hatırlatma zamanıysa) bir kez uyar
function check() {
  const c = cfg(); if (!c.on) return;
  const p = place(c); if (!p) return;
  const now = Date.now(), done = ld(FK, {});
  const t = times(dayOf(0), p.lat, p.lon), key = new Date().toDateString();
  let changed = false;
  V.forEach((v) => {
    if (!c.v[v.k]) return;
    const at = t[v.k].getTime();
    const slots = c.pre ? [[at - c.pre * 60000, "p", c.pre], [at, "v", 0]] : [[at, "v", 0]];
    slots.forEach((s) => {
      const id = key + "|" + v.k + s[1];
      if (done[id] || now < s[0] || now > s[0] + 10 * 60000) return;
      done[id] = 1; changed = true;
      alertV(v, t[v.k], s[2], c, p);
    });
  });
  if (changed) {
    // Sadece bugünün kayıtlarını tut
    Object.keys(done).forEach((k) => { if (k.indexOf(key) !== 0) delete done[k]; });
    sv(FK, done);
  }
}
// ---- 🌙 Dini günler (Diyanet İşleri Başkanlığı 2026-2027 dini günler takvimi) ----
// [tarih, ad, simge, gece mi (kandil gecesi o günün akşamıdır)]
const DINI = [
  ["2026-12-10", "Üç Ayların Başlangıcı ve Regaip Kandili", "🌙", 1],
  ["2027-01-04", "Miraç Kandili", "🌙", 1],
  ["2027-01-22", "Berat Kandili", "🌙", 1],
  ["2027-02-08", "Ramazan başlangıcı (ilk oruç)", "🌙", 0],
  ["2027-03-05", "Kadir Gecesi", "✨", 1],
  ["2027-03-08", "Ramazan Bayramı arefesi", "🕌", 0],
  ["2027-03-09", "Ramazan Bayramı (3 gün)", "🎉", 0],
  ["2027-05-15", "Kurban Bayramı arefesi", "🕌", 0],
  ["2027-05-16", "Kurban Bayramı (4 gün)", "🐑", 0],
  ["2027-06-06", "Hicri Yılbaşı", "📅", 0],
  ["2027-06-15", "Aşure Günü", "🥣", 0],
  ["2027-08-13", "Mevlid Kandili", "🌙", 1],
  ["2027-12-02", "Regaip Kandili", "🌙", 1],
  ["2027-12-24", "Miraç Kandili", "🌙", 1]
];
const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const dDate = (s) => { const p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
const daysTo = (s) => { const t = new Date(); t.setHours(12, 0, 0, 0); return Math.round((dDate(s) - t) / 86400000); };
function upcoming(n) { return DINI.filter((x) => daysTo(x[0]) >= 0).slice(0, n || 99); }
function whenTxt(x) { const d = daysTo(x[0]); return d === 0 ? (x[3] ? "Bu gece" : "Bugün") : d === 1 ? (x[3] ? "Yarın akşam" : "Yarın") : d + " gün kaldı"; }
const dayTxt = (x) => { const d = dDate(x[0]); return d.getDate() + " " + AY[d.getMonth()] + " " + d.getFullYear() + " " + GUN[d.getDay()]; };
// Hatırlatma: ezan bildirimi açıksa (ya da ayrıca açıldıysa), bir gün önce ve o gün sabah 8'den sonra bir kez
function dgOn(c) { return c.dg == null ? !!c.on : !!c.dg; }
function checkDini() {
  const c = cfg(); if (!dgOn(c) || new Date().getHours() < 8) return;
  const done = ld("na_ezan_dini", {}), key = new Date().toDateString();
  upcoming(2).forEach((x) => {
    const d = daysTo(x[0]); if (d > 1) return;
    const id = x[0] + "|" + d; if (done[id]) return;
    done[id] = key;
    const msg = d === 0 ? (x[3] ? "Hayırlı kandiller 🤲" : /Bayram/.test(x[1]) && !/arefe/.test(x[1]) ? "Bayramınız mübarek olsun 🤲" : "Hayırlı günler") : dayTxt(x);
    banner(x[2], whenTxt(x) + ": " + x[1], msg);
    if (c.snd) chime();
  });
  sv("na_ezan_dini", done);
}
setInterval(check, 15000);
setTimeout(check, 3000);
setInterval(checkDini, 60000);
setTimeout(checkDini, 6000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { check(); checkDini(); } });

// ---- Sayfa ----
let pg = null;
function openEzan() {
  const U = window.NA_UI;
  if (!U || pg) return;
  const { E, BS, IS, toast } = U;
  pg = U.page("🕌 Ezan vakitleri", () => { clearInterval(tk); pg = null; if (au && !ban) stopEzan(); });
  const b = pg.body;
  let tk = 0;

  function pick() {
    b.textContent = "";
    b.appendChild(E("p", "margin:0 0 12px", "Vakitleri hesaplamak için bulunduğun yeri seç. Konumun yalnızca bu telefonda saklanır.")).className = "na-mute";
    const gb = E("button", BS + ";width:100%;padding:13px;font-size:16px", "📍 Bulunduğum konumu kullan"); gb.type = "button"; gb.className = "na-pri";
    const msg = E("p", "margin-top:8px"); msg.className = "na-mute";
    gb.onclick = () => {
      if (!navigator.geolocation) { msg.textContent = "Bu telefonda konum alınamıyor. Aşağıdan şehir ara."; return; }
      msg.textContent = "Konum alınıyor…";
      navigator.geolocation.getCurrentPosition((q) => {
        const c = cfg(); c.loc = { lat: Math.round(q.coords.latitude * 100) / 100, lon: Math.round(q.coords.longitude * 100) / 100, n: "Bulunduğun yer" }; setCfg(c); show();
      }, () => { msg.textContent = "Konum izni verilmedi ya da konum bulunamadı. Aşağıdan şehir/ilçe ara."; }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
    };
    b.appendChild(gb); b.appendChild(msg);
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:18px 0 8px", "ya da şehir / ilçe ara"));
    const f = E("form"); f.className = "na-row";
    const inp = E("input", IS); inp.placeholder = "ör. Bursa, Nilüfer, Kadıköy"; inp.maxLength = 60;
    const sb = E("button", BS + ";flex:none", "Ara"); sb.className = "na-pri";
    f.appendChild(inp); f.appendChild(sb); b.appendChild(f);
    const res = E("div", "margin-top:10px"); b.appendChild(res);
    f.onsubmit = async (e) => {
      e.preventDefault();
      const q = inp.value.trim(); if (q.length < 2) return;
      res.textContent = "Aranıyor…";
      try {
        const r = await fetch("https://geocoding-api.open-meteo.com/v1/search?count=8&language=tr&format=json&name=" + encodeURIComponent(q));
        const j = await r.json();
        res.textContent = "";
        const list = j.results || [];
        if (!list.length) { res.textContent = "Bulunamadı. Farklı yazmayı dene."; return; }
        list.forEach((x) => {
          const nm = x.name + (x.admin1 && x.admin1 !== x.name ? ", " + x.admin1 : "");
          const o = E("button", BS + ";display:block;width:100%;text-align:left;margin-bottom:8px", "📍 " + nm + (x.country_code && x.country_code !== "TR" ? " (" + x.country + ")" : "")); o.type = "button";
          o.onclick = () => { const c = cfg(); c.loc = { lat: Math.round(x.latitude * 100) / 100, lon: Math.round(x.longitude * 100) / 100, n: nm }; setCfg(c); show(); };
          res.appendChild(o);
        });
      } catch (er) { res.textContent = "Arama yapılamadı. İnternet bağlantını kontrol et."; }
    };
  }

  function show() {
    clearInterval(tk);
    const c = cfg(), p = place(c);
    if (!p) { pick(); return; }
    b.textContent = "";
    const top = E("div"); top.className = "na-row"; top.style.cssText = "justify-content:space-between;margin-bottom:10px";
    top.appendChild(E("b", "font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", "📍 " + (p.n || "Seçili yer")));
    const ch = E("button", BS + ";flex:none;padding:7px 12px;font-size:14px", "Değiştir"); ch.type = "button"; ch.onclick = pick;
    top.appendChild(ch); b.appendChild(top);

    const big = E("div"); big.className = "ez-big"; b.appendChild(big);
    const list = E("div"); list.className = "ez-list"; b.appendChild(list);
    const draw = () => {
      const now = new Date(), t = times(dayOf(0), p.lat, p.lon), nx = nextV(p, now), c2 = cfg();
      big.textContent = "";
      if (nx) {
        big.appendChild(E("small", "", "Sıradaki vakit"));
        big.appendChild(E("b", "", nx.v.ic + " " + nx.v.n + " " + hm(nx.at)));
        big.appendChild(E("span", "", left(nx.at - now) + " kaldı"));
      }
      list.textContent = "";
      V.forEach((v) => {
        const r = E("div"); r.className = "ez-row" + (nx && nx.v.k === v.k && nx.at.getDate() === now.getDate() ? " now" : t[v.k] < now ? " past" : "");
        r.appendChild(E("i", "", v.ic)); r.appendChild(E("b", "", v.n)); r.appendChild(E("em", "", hm(t[v.k])));
        const bell = E("button", "", c2.v[v.k] ? "🔔" : "🔕"); bell.type = "button";
        bell.title = c2.v[v.k] ? v.n + " bildirimi açık" : v.n + " bildirimi kapalı";
        bell.onclick = () => { const c3 = cfg(); c3.v[v.k] = c3.v[v.k] ? 0 : 1; setCfg(c3); toast((c3.v[v.k] ? "🔔 " : "🔕 ") + v.n + (c3.v[v.k] ? " bildirimi açıldı" : " bildirimi kapatıldı")); draw(); };
        r.appendChild(bell); list.appendChild(r);
      });
    };
    draw(); tk = setInterval(draw, 20000);

    // 🕋 Kıble yönü: Pusula'yı kıble modunda aç
    const kb = E("button"); kb.type = "button"; kb.className = "ez-kb";
    const kbt = E("div"); kbt.appendChild(document.createTextNode("🕋 Kıble yönünü bul")); kbt.appendChild(E("small", "", "Pusula açılır, kıbleye kaç derece dönmen gerektiğini gösterir"));
    kb.appendChild(kbt);
    kb.onclick = () => {
      const c3 = cfg(); if (!c3.loc && p) { c3.loc = p; setCfg(c3); }
      try { localStorage.setItem("na_pusula_mod", "k"); } catch (e) {}
      const t = (window.NA_TOOLS || []).find((x) => x.id === "pusula");
      if (!t) { toast("Pusula bulunamadı."); return; }
      t.open();
    };
    b.appendChild(kb);

    // 🌙 Dini günler
    b.appendChild(E("div", "", "🌙 Dini günler ve kandiller")).className = "na-h";
    upcoming(4).forEach((x) => b.appendChild(dgRow(E, x)));
    const all = E("button", BS + ";width:100%", "Tümünü gör"); all.type = "button"; all.onclick = () => openDini();
    b.appendChild(all);

    // Ayarlar
    b.appendChild(E("div", "", "Bildirim ayarları")).className = "na-h";
    const sc = E("div"); sc.className = "na-card"; b.appendChild(sc);
    const row1 = E("div"); row1.className = "na-row"; row1.style.justifyContent = "space-between";
    const l1 = E("div"); l1.appendChild(E("b", "display:block;font-size:16px", "🔔 Ezan bildirimi")); l1.appendChild(E("span", "font-size:13px;color:var(--mute,#8da0b6)", "Vakit girince üstte uyarı, ses ve titreşim"));
    row1.appendChild(l1);
    row1.appendChild(U.sw(c.on, (on) => {
      const c3 = cfg(); c3.on = on; if (!c3.loc && p) c3.loc = p; setCfg(c3);
      toast(on ? "🕌 Ezan bildirimi açıldı" : "Ezan bildirimi kapatıldı");
      // Arka planda da bildirim gelsin diye izin iste (zorunlu değil)
      if (on && "Notification" in window && Notification.permission === "default") { try { Notification.requestPermission(); } catch (e) {} }
      if (on && cfg().snd === 1) chime();
    }));
    sc.appendChild(row1);
    sc.appendChild(E("div", "font-size:14px;margin:14px 0 8px", "Ne zaman uyarsın?"));
    const chips = E("div"); chips.className = "na-chips"; sc.appendChild(chips);
    const drawChips = () => {
      chips.textContent = "";
      [[0, "Vakit girince"], [5, "5 dk önce"], [10, "10 dk önce"], [15, "15 dk önce"]].forEach((o) => {
        const cb = E("button", "", o[1]); cb.type = "button"; cb.className = "na-chip";
        if (cfg().pre === o[0]) { cb.style.borderColor = "var(--lamp,#f0c24b)"; cb.style.fontWeight = "800"; }
        cb.onclick = () => { const c3 = cfg(); c3.pre = o[0]; setCfg(c3); drawChips(); };
        chips.appendChild(cb);
      });
    };
    drawChips();
    sc.appendChild(E("p", "margin:6px 0 0;font-size:12.5px")).className = "na-mute";
    sc.lastChild.textContent = "Önce uyar seçilirse vakit girince de ayrıca uyarır.";
    sc.appendChild(E("div", "font-size:14px;margin:16px 0 8px", "🔊 Uyarı sesi"));
    const sch = E("div"); sch.className = "na-chips"; sc.appendChild(sch);
    const sbox = E("div", "margin-top:10px"); sc.appendChild(sbox);
    const fin = E("input"); fin.type = "file"; fin.accept = "audio/*"; fin.style.display = "none"; sc.appendChild(fin);
    fin.onchange = async () => {
      const f = fin.files && fin.files[0]; fin.value = "";
      if (!f) return;
      if (f.size > 20 * 1024 * 1024) { toast("Dosya çok büyük (en fazla 20 MB)."); return; }
      try { await setOwn({ blob: f, n: f.name }); toast("🕌 Ezan sesi kaydedildi"); const c3 = cfg(); c3.snd = 2; setCfg(c3); drawSnd(); }
      catch (e) { toast("Ses kaydedilemedi."); }
    };
    const drawSnd = async () => {
      const c3 = cfg();
      sch.textContent = "";
      [[0, "🔕 Sessiz"], [1, "🔔 Kısa zil"], [2, "🕌 Ezan sesi"]].forEach((o) => {
        const cb = E("button", "", o[1]); cb.type = "button"; cb.className = "na-chip";
        if (c3.snd === o[0]) { cb.style.borderColor = "var(--lamp,#f0c24b)"; cb.style.fontWeight = "800"; }
        cb.onclick = () => { const c4 = cfg(); c4.snd = o[0]; setCfg(c4); stopEzan(); if (o[0] === 1) chime(); drawSnd(); };
        sch.appendChild(cb);
      });
      sbox.textContent = "";
      if (c3.snd !== 2) return;
      const own = await getOwn(), list = await sites(), cur = await siteSel(), site = own ? false : !!cur;
      const info = E("div", "font-size:13.5px;margin-bottom:8px");
      info.textContent = own ? "🎵 Kendi sesin: " + (own.n || "seçtiğin ses") : site ? "Uygulamanın seslerinden birini seç:" : "Henüz ezan sesi yok. Telefonundaki bir ezan ses dosyasını (mp3) seç.";
      sbox.appendChild(info);
      // Uygulamanın hazır sesleri
      if (!own && list.length) {
        const sl = E("div"); sl.className = "na-chips"; sl.style.marginBottom = "10px";
        list.forEach((x) => {
          const xb = E("button", "", (cur && cur.f === x.f ? "✓ " : "") + x.n); xb.type = "button"; xb.className = "na-chip";
          if (cur && cur.f === x.f) { xb.style.borderColor = "var(--lamp,#f0c24b)"; xb.style.fontWeight = "800"; }
          xb.onclick = async () => { const c4 = cfg(); c4.ss = x.f; setCfg(c4); stopEzan(); await drawSnd(); const ok = await playEzan(); if (ok) { au.addEventListener("ended", drawSnd); drawSnd(); } };
          sl.appendChild(xb);
        });
        sbox.appendChild(sl);
      }
      const r = E("div"); r.className = "na-row"; r.style.flexWrap = "wrap";
      const pk = E("button", BS + ";flex:1", own ? "📁 Başka ses seç" : "📁 Kendi sesimi seç"); pk.type = "button"; pk.onclick = () => fin.click();
      r.appendChild(pk);
      if (own || site) {
        const pl = E("button", BS + ";flex:1", au ? "⏹ Durdur" : "▶ Dinle"); pl.type = "button";
        pl.onclick = async () => { if (au) { stopEzan(); drawSnd(); return; } const ok = await playEzan(); if (!ok) toast("Ses çalınamadı."); else { au.addEventListener("ended", drawSnd); } drawSnd(); };
        r.appendChild(pl);
      }
      if (own) { const dl = E("button", BS + ";flex:none", "🗑"); dl.type = "button"; dl.title = "Seçtiğin sesi sil"; dl.onclick = async () => { stopEzan(); await setOwn(null); toast("Ses silindi"); drawSnd(); }; r.appendChild(dl); }
      sbox.appendChild(r);
      const nt2 = E("p", "margin:8px 0 0;font-size:12.5px"); nt2.className = "na-mute";
      nt2.textContent = "Ezan, vakit girince uygulama açıkken okunur; okunurken üstteki karttan durdurabilirsin. Uygulama kapalıyken telefonun normal bildirim sesi çalar.";
      sbox.appendChild(nt2);
    };
    drawSnd();
    const row3 = E("div"); row3.className = "na-row"; row3.style.cssText = "justify-content:space-between;margin-top:16px";
    const l3 = E("div"); l3.appendChild(E("b", "display:block;font-size:15px", "🌙 Kandil ve bayram hatırlatması")); l3.appendChild(E("span", "font-size:13px;color:var(--mute,#8da0b6)", "Bir gün önce ve o gün uygulamada hatırlatır"));
    row3.appendChild(l3);
    row3.appendChild(U.sw(dgOn(c), (on) => { const c3 = cfg(); c3.dg = on; setCfg(c3); toast(on ? "🌙 Hatırlatma açıldı" : "Hatırlatma kapatıldı"); }));
    sc.appendChild(row3);
    const tb = E("button", BS + ";width:100%;margin-top:14px", "▶ Uyarıyı dene"); tb.type = "button";
    tb.onclick = () => { const nx = nextV(p, new Date()); if (nx) alertV(nx.v, nx.at, 0, cfg(), p); };
    sc.appendChild(tb);

    // Haftalık
    b.appendChild(E("div", "", "📅 7 günlük vakitler")).className = "na-h";
    const tbl = E("table"); tbl.className = "ez-wk";
    const hr = E("tr"); ["Gün", "İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"].forEach((h) => hr.appendChild(E("th", "", h))); tbl.appendChild(hr);
    for (let o = 0; o < 7; o++) {
      const d = dayOf(o), t = times(d, p.lat, p.lon), tr = E("tr"); if (!o) tr.className = "td";
      tr.appendChild(E("td", "", o ? DL[d.getDay()] + " " + d.getDate() : "Bugün"));
      V.forEach((v) => tr.appendChild(E("td", "", hm(t[v.k]))));
      tbl.appendChild(tr);
    }
    b.appendChild(tbl);
    const nt = E("p", "margin-top:14px"); nt.className = "na-mute";
    nt.textContent = "Vakitler Diyanet yöntemiyle bu telefonda hesaplanır; resmi takvimle 1-2 dakika fark olabilir. Uyarılar uygulama açıkken ya da arka plandayken gelir; telefon uygulamayı tamamen kapatırsa gelmeyebilir.";
    b.appendChild(nt);
  }
  show();
}

function dgRow(E, x) {
  const d = daysTo(x[0]);
  const r = E("div"); r.className = "ez-dg" + (d <= 7 ? " soon" : "");
  r.appendChild(E("i", "", x[2]));
  const t = E("div"); t.appendChild(E("b", "", x[1])); t.appendChild(E("span", "", dayTxt(x) + (x[3] ? " · akşam" : ""))); r.appendChild(t);
  r.appendChild(E("em", "", whenTxt(x)));
  return r;
}
// 🌙 Dini günler sayfası
let dpg = null;
function openDini() {
  const U = window.NA_UI;
  if (!U || dpg) return;
  const { E } = U;
  dpg = U.page("🌙 Dini günler", () => { dpg = null; });
  const b = dpg.body;
  const list = upcoming();
  const nx = list[0];
  if (nx) {
    const big = E("div"); big.className = "ez-big";
    big.appendChild(E("small", "", "Sıradaki"));
    big.appendChild(E("b", "font-size:24px", nx[2] + " " + nx[1]));
    big.appendChild(E("span", "", whenTxt(nx) + " · " + dayTxt(nx)));
    b.appendChild(big);
  }
  list.forEach((x) => b.appendChild(dgRow(E, x)));
  if (!list.length) b.appendChild(E("p", "", "Takvimdeki günler geçti. Uygulama güncellenince yeni yılın günleri eklenecek.")).className = "na-mute";
  const nt = E("p", "margin-top:12px"); nt.className = "na-mute";
  nt.textContent = "Tarihler Diyanet İşleri Başkanlığının dini günler takvimine göredir. Kandil gecesi, yazan günün akşamıdır. Hatırlatmayı 🕌 Ezan vakitleri → Bildirim ayarları'ndan açıp kapatabilirsin.";
  b.appendChild(nt);
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "dini", o: 4.8, ic: "🌙", n: "Dini günler", d: "Kandiller, bayramlar, önemli günler", open: openDini,
  status: () => { const x = upcoming(1)[0]; return x ? x[1].replace(/ \(.*\)/, "") + " · " + whenTxt(x).toLocaleLowerCase("tr") : ""; } });
window.NA_TOOLS.push({ id: "ezan", o: 4.7, ic: "🕌", n: "Ezan vakitleri", d: "Vakitler ve ezan bildirimi", open: openEzan,
  status: () => { const c = cfg(), p = place(c); if (!p) return ""; const nx = nextV(p, new Date()); return nx ? (c.on ? "🔔 " : "") + nx.v.n + " " + hm(nx.at) + " (" + left(nx.at - new Date()) + ")" : ""; } });
