// 🚌 Ulaşım: nöbetten eve dönüş. Son otobüse geri sayım, renkli hat kartları, eve yol tarifi, BursaKart Mobil kısayolu,
// "aynı yöne giden var mı?" sorusu, taksi ve 🏠 Eve vardım takibi.
// 🚏 Duraklarım: kaydedilen duraklar Yandex Haritalar'da açılır; o durağa yaklaşan otobüsler ve geliş süreleri görünür.
// Otobüslerin canlı yeri ve saatleri BURULAŞ'ın sisteminde; açık verisi olmadığı için sefer saatlerini kullanıcı kendisi yazar.
// Çıkış saati 🗓️ Vardiyam takviminden okunur: nöbet bitmeden 45 dakika önce ekranın sağ altında "🚌 Son otobüse …" rozeti belirir.
// Eve vardım takibi: süre dolunca telefon öter; 1 dakikada "Vardım" denmezse açık sohbete ve seçilen kişiye (WhatsApp) konumlu haber gider.
// Her şey yalnızca bu telefonda saklanır (na_ulasim_v1, na_ulasim_takip). Başka hiçbir dosyaya ve kayda dokunmaz.
const K = "na_ulasim_v1", TK = "na_ulasim_takip", VK = "na_vardiya_v1";
const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const sv = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const p2 = (n) => String(n).padStart(2, "0");
const hm = (t) => { const d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()); };
const mins = (s) => { const p = String(s || "").split(":"); return (+p[0] || 0) * 60 + (+p[1] || 0); };
const ymd = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const clock = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600); return (h ? p2(h) + ":" : "") + p2(Math.floor((s % 3600) / 60)) + ":" + p2(s % 60); };
const COLS = [["#534AB7", "#26215C", "#CECBF6"], ["#D85A30", "#4A1B0C", "#F5C4B3"], ["#378ADD", "#042C53", "#B5D4F4"], ["#1D9E75", "#04342C", "#9FE1CB"], ["#D4537E", "#4B1528", "#F4C0D1"], ["#BA7517", "#412402", "#FAC775"]];
const $ = (i) => document.getElementById(i);
function data() { const d = ld(K, {}); if (!Array.isArray(d.hat)) d.hat = []; if (!d.ev) d.ev = ""; if (!d.kisi) d.kisi = { n: "", p: "" }; if (!Array.isArray(d.durak)) d.durak = []; return d; }

const st = document.createElement("style");
st.textContent =
  ".ul-hero{border-radius:20px;padding:16px;color:#fff;background:linear-gradient(140deg,#0F6E56,#085041);box-shadow:0 12px 28px -12px rgba(29,158,117,.8);margin-bottom:12px}" +
  ".ul-hero.red{background:linear-gradient(140deg,#c62828,#7f1414);box-shadow:0 12px 28px -12px rgba(229,57,53,.9);animation:ulP 1.2s infinite}" +
  "@keyframes ulP{50%{transform:scale(1.012)}}" +
  ".ul-hero small{display:flex;align-items:center;gap:6px;font-size:13px;opacity:.9;font-weight:700}" +
  ".ul-hero .big{font-size:46px;font-weight:800;line-height:1.1;margin:4px 0;font-variant-numeric:tabular-nums;letter-spacing:-1px}" +
  ".ul-hero .sub{font-size:14.5px;opacity:.95}" +
  ".ul-bar{height:8px;background:rgba(0,0,0,.25);border-radius:4px;margin:12px 0 2px;overflow:hidden}.ul-bar i{display:block;height:8px;background:#5DCAA5;border-radius:4px;transition:width 1s linear}" +
  ".ul-hero.red .ul-bar i{background:#ffab91}" +
  ".ul-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}" +
  ".ul-2 button{border:0;border-radius:13px;padding:12px 8px;font-weight:800;font-size:14.5px;font-family:inherit}" +
  ".ul-w{background:#fff;color:#085041}.ul-d{background:rgba(0,0,0,.28);color:#fff}" +
  ".ul-hat{display:flex;align-items:center;gap:12px;border-radius:16px;padding:12px;margin-bottom:8px;color:#fff;cursor:pointer;border:0;width:100%;text-align:left;font-family:inherit}" +
  ".ul-hat .no{flex:none;min-width:50px;padding:8px 6px;border-radius:12px;text-align:center;font-weight:900;font-size:19px;color:#fff}" +
  ".ul-hat div{flex:1;min-width:0}.ul-hat b{display:block;font-size:16px}.ul-hat span{display:block;font-size:12.5px;margin-top:2px}" +
  ".ul-hat em{font-style:normal;font-size:20px;opacity:.7}" +
  ".ul-inv{border:2px dashed rgba(240,194,75,.6);border-radius:18px;padding:18px;text-align:center;margin-bottom:10px;background:rgba(240,194,75,.07)}" +
  ".ul-inv i{font-style:normal;font-size:40px;display:block}.ul-inv b{display:block;font-size:17px;margin:6px 0 4px}" +
  ".ul-big{display:flex;align-items:center;gap:12px;width:100%;border:1px solid var(--line,#333);background:rgba(127,150,180,.08);color:inherit;border-radius:16px;padding:14px;margin-bottom:8px;font:inherit;text-align:left}" +
  ".ul-big i{font-style:normal;font-size:26px}.ul-big b{display:block;font-size:15.5px}.ul-big span{display:block;font-size:12.5px;color:var(--mute,#8da0b6)}" +
  ".ul-y{border:0!important;background:rgba(127,150,180,.18)!important;border-radius:14px!important;padding:13px 8px!important;font-weight:800!important;font-size:14.5px!important}" +
  ".ul-ring{width:170px;height:170px;border-radius:50%;margin:6px auto 10px;display:flex;flex-direction:column;align-items:center;justify-content:center}" +
  ".ul-ring div{width:140px;height:140px;border-radius:50%;background:var(--bg,#0f1320);display:flex;flex-direction:column;align-items:center;justify-content:center}" +
  ".ul-ring small{font-size:12.5px;color:var(--mute,#8da0b6)}.ul-ring b{font-size:34px;font-weight:800;font-variant-numeric:tabular-nums}" +
  ".ul-home{width:100%;border:0;border-radius:16px;padding:16px;font-size:19px;font-weight:900;color:#fff;background:linear-gradient(135deg,#3B6D11,#27500A);box-shadow:0 10px 24px -10px rgba(99,153,34,.9);font-family:inherit}" +
  ".ul-pill{position:fixed;right:10px;bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:2147480250;border:0;border-radius:999px;padding:9px 14px;font-weight:900;font-size:13.5px;color:#fff;background:linear-gradient(135deg,#1D9E75,#0F6E56);box-shadow:0 8px 20px rgba(0,0,0,.4);font-family:inherit}" +
  ".ul-pill.red{background:linear-gradient(135deg,#e53935,#b71c1c);animation:ulB 1s infinite}.ul-pill.home{background:linear-gradient(135deg,#639922,#3B6D11)}" +
  "@keyframes ulB{50%{transform:scale(1.06)}}" +
  ".ul-al{position:fixed;inset:0;z-index:2147482050;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:rgba(10,40,20,.97);color:#fff}" +
  ".ul-al i{font-style:normal;font-size:60px}.ul-al h2{margin:0;font-size:28px}.ul-al p{margin:0;font-size:16px;line-height:1.5;max-width:340px}" +
  ".ul-al button{width:100%;max-width:340px;border:0;border-radius:16px;padding:16px;font-size:18px;font-weight:900;font-family:inherit}" +
  ".ul-lab{font-size:14px;font-weight:700;margin:14px 0 6px}" +
  ".ul-dk{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:16px;padding:13px 12px;margin-bottom:8px;color:#fff;font-family:inherit;text-align:left;background:linear-gradient(135deg,#185FA5,#0C447C);box-shadow:0 8px 20px -10px rgba(55,138,221,.8)}" +
  ".ul-dk i{font-style:normal;flex:none;width:46px;height:46px;border-radius:13px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:24px}" +
  ".ul-dk div{flex:1;min-width:0}.ul-dk b{display:block;font-size:16px}.ul-dk span{display:block;font-size:12.5px;color:#B5D4F4;margin-top:2px}" +
  ".ul-dk em{font-style:normal;flex:none;font-size:12.5px;font-weight:800;background:#fff;color:#0C447C;border-radius:10px;padding:7px 9px}" +
  ".ul-dk .ed{flex:none;border:0;background:none;color:#fff;font-size:18px;padding:4px;opacity:.8}";
document.head.appendChild(st);

// ---- Vardiya takviminden bugünkü / sıradaki nöbetin bitişi ----
function shiftEnd() {
  const V = ld(VK, null); if (!V || !V.days || !Array.isArray(V.types)) return null;
  const now = Date.now(), base = new Date();
  for (let k = -1; k <= 1; k++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + k), e = V.days[ymd(d)];
    const t = e && V.types.find((x) => x.id === e.t);
    if (!t || t.off || !t.s || !t.e) continue;
    const a = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, mins(t.s)).getTime();
    const len = ((((mins(t.e) - mins(t.s)) % 1440) + 1440) % 1440 || 1440) * 60000, b = a + len;
    if (now >= a - 3600000 && now < b + 2 * 3600000) return { a, b, n: (t.ic || "") + " " + (t.n || "") };
  }
  return null;
}
// Bir hattın, verilen andan sonraki ilk seferi (yürüme süresi düşülerek "çıkman gereken an")
function nextBus(h, from) {
  const L = (h.saat || []).map(mins).sort((x, y) => x - y); if (!L.length) return null;
  const d0 = new Date(from); d0.setHours(0, 0, 0, 0);
  for (let k = 0; k <= 1; k++) for (const m of L) {
    const dep = d0.getTime() + k * 86400000 + m * 60000, go = dep - (h.yur || 0) * 60000;
    if (go >= from) return { dep, go };
  }
  return null;
}
// Şu an gösterilecek en uygun sefer: nöbet bitişinden (yoksa şimdiden) sonraki ilk otobüs, tüm hatlar içinde
function best() {
  const d = data(); if (!d.hat.length) return null;
  const sh = shiftEnd(), from = Math.max(Date.now(), sh ? sh.b : 0);
  let r = null;
  d.hat.forEach((h, i) => { const x = nextBus(h, from); if (x && (!r || x.go < r.go)) r = Object.assign({ h, i }, x); });
  return r ? Object.assign(r, { sh }) : null;
}

// ---- Yardımcılar ----
function sendText(text) {
  const f = $("sf"), inp = $("in");
  if (!f || !inp || f.offsetParent === null) return false;
  inp.value = text.slice(0, 400); inp.dispatchEvent(new Event("input", { bubbles: true }));
  try { f.requestSubmit ? f.requestSubmit() : f.querySelector("button:not([type=button])").click(); } catch (e) { return false; }
  return true;
}
const roomOpen = () => { const f = $("sf"); return !!(f && f.offsetParent !== null && (($("rt") || {}).textContent || "").trim()); };
function waNum(p) { let n = String(p || "").replace(/\D/g, ""); if (n.length === 11 && n[0] === "0") n = "9" + n; else if (n.length === 10 && n[0] === "5") n = "90" + n; return n.length >= 11 ? n : ""; }
function openDir() {
  const d = data();
  if (!d.ev) { window.NA_UI.toast("Önce ev adresini ya da semtini kaydet."); editHome(); return; }
  window.open("https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(d.ev) + "&travelmode=transit", "_blank", "noopener");
}
function openKart() { window.open("https://play.google.com/store/search?q=" + encodeURIComponent("BursaKart Mobil") + "&c=apps", "_blank", "noopener"); }
function openTaxi() { window.open("https://www.google.com/maps/search/" + encodeURIComponent("taksi durağı"), "_blank", "noopener"); }
function askRide() {
  const U = window.NA_UI, d = data();
  if (!roomOpen()) { U.toast("Önce ekibinin odasını aç, sonra tekrar dene."); return; }
  const sh = shiftEnd(), yon = d.semt || d.ev || "";
  const t = "🚗 Nöbetten " + (sh ? hm(sh.b) + "'de " : "") + "çıkıyorum" + (yon ? " · " + yon + " yönüne gidiyorum" : "") + " · Aynı yöne giden ya da arabası olan var mı?";
  if (!confirm("Açık sohbete şu mesaj gitsin mi?\n\n" + t)) return;
  sendText(t); U.toast("📣 Soruldu");
}

// ---- Eve vardım takibi ----
let alEl = null, alT = 0;
function takip() { return ld(TK, null); }
function startTakip(min) {
  const d = data();
  sv(TK, { at: Date.now(), due: Date.now() + min * 60000, min, room: roomOpen() ? (($("rt") || {}).textContent || "").trim() : "" });
  try { window.NA_DEFTER_ADD && window.NA_DEFTER_ADD("🏠 Eve dönüş başladı (" + min + " dk" + (d.kisi.n ? ", haber verilecek: " + d.kisi.n : "") + ")"); } catch (e) {}
  pill(); draw();
}
function done(msg) {
  sv(TK, null); clearTimeout(alT); if (alEl) { alEl.remove(); alEl = null; }
  try { window.NA_DEFTER_ADD && window.NA_DEFTER_ADD("🏠 Eve varıldı"); } catch (e) {}
  if (msg) window.NA_UI && window.NA_UI.toast("✅ İyi istirahatler!");
  pill(); draw();
}
function beep() {
  try { navigator.vibrate && navigator.vibrate([500, 200, 500, 200, 500]); } catch (e) {}
  try { const A = new (window.AudioContext || window.webkitAudioContext)(); [0, .4, .8, 1.2].forEach((s) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 990; g.gain.value = .3; o.connect(g); g.connect(A.destination); o.start(A.currentTime + s); o.stop(A.currentTime + s + .25); }); setTimeout(() => { try { A.close(); } catch (e) {} }, 2000); } catch (e) {}
}
function ask() {
  const T = takip(); if (!T || T.asked) return;
  T.asked = Date.now(); sv(TK, T);
  beep();
  try { if (document.hidden && "Notification" in window && Notification.permission === "granted") new Notification("🏠 Eve vardın mı?", { body: "1 dakika içinde cevap vermezsen haber gönderilecek.", tag: "ul-takip", requireInteraction: true }); } catch (e) {}
  if (alEl) alEl.remove();
  alEl = document.createElement("div"); alEl.className = "ul-al"; alEl.setAttribute("role", "alertdialog");
  const add = (t, x) => { const n = document.createElement(t); n.textContent = x; alEl.appendChild(n); return n; };
  add("i", "🏠"); add("h2", "Eve vardın mı?");
  const cd = add("p", "");
  const ok = add("button", "✅ Vardım, her şey yolunda"); ok.style.background = "#639922"; ok.style.color = "#fff"; ok.onclick = () => done(true);
  const more = add("button", "⏱️ 15 dakika daha"); more.style.background = "rgba(255,255,255,.16)"; more.style.color = "#fff";
  more.onclick = () => { const X = takip(); if (X) { X.due = Date.now() + 15 * 60000; delete X.asked; sv(TK, X); } clearTimeout(alT); alEl.remove(); alEl = null; pill(); draw(); };
  document.body.appendChild(alEl);
  const tick = () => { const X = takip(); if (!X || !X.asked) return; const left = 60000 - (Date.now() - X.asked); if (left <= 0) { warn(); return; } cd.textContent = "Cevap vermezsen " + Math.ceil(left / 1000) + " saniye sonra haber gönderilecek."; alT = setTimeout(tick, 500); };
  tick();
}
function warn() {
  const T = takip(); if (!T || T.sent) return;
  T.sent = Date.now(); sv(TK, T);
  const d = data(), nick = (window.NA_UI && window.NA_UI.nick()) || "Arkadaşın";
  const go = (pos) => {
    const loc = pos ? " · Son konumu: https://maps.google.com/?q=" + pos.latitude.toFixed(5) + "," + pos.longitude.toFixed(5) : "";
    const msg = "⚠️ " + nick + " nöbetten " + hm(T.at) + "'de eve doğru yola çıktı, " + T.min + " dakikada varacaktı ama 'eve vardım' demedi. Bir arayın / kontrol edin." + loc;
    if (roomOpen()) sendText("🆘 ACİL DURUM (eve varamadı) · " + msg);
    try { window.NA_DEFTER_ADD && window.NA_DEFTER_ADD("⚠️ Eve vardım cevabı gelmedi, haber gönderildi"); } catch (e) {}
    const n = waNum(d.kisi.p);
    if (n) setTimeout(() => { try { location.href = "https://wa.me/" + n + "?text=" + encodeURIComponent(msg); } catch (e) {} }, 800);
  };
  if (alEl) { const p = alEl.querySelector("p"); if (p) p.textContent = "Haber gönderiliyor… İyiysen yine de 'Vardım'a bas."; }
  try { navigator.geolocation.getCurrentPosition((p) => go(p.coords), () => go(null), { enableHighAccuracy: true, timeout: 8000, maximumAge: 120000 }); } catch (e) { go(null); }
}

// ---- Sağ altta rozet ----
let pl = null;
function pill() {
  const T = takip(); let txt = "", cls = "ul-pill";
  if (T) {
    const left = T.due - Date.now();
    if (left <= 0 && !T.asked) ask();
    txt = left > 0 ? "🏠 Eve " + Math.ceil(left / 60000) + " dk" : "🏠 Eve vardın mı?"; cls += " home" + (left <= 0 ? " red" : "");
  } else {
    const sh = shiftEnd(), now = Date.now();
    if (sh && now >= sh.b - 45 * 60000 && now <= sh.b + 90 * 60000) {
      const r = best();
      if (r) { const left = r.go - now; txt = "🚌 " + r.h.no + " · " + (left > 0 ? Math.ceil(left / 60000) + " dk" : "kaçtı"); if (left < 10 * 60000) cls += " red"; }
      else if (now < sh.b) txt = "🚌 Eve dönüş";
    }
  }
  if (!txt || pg) { if (pl) { pl.remove(); pl = null; } return; }
  if (!pl) { pl = document.createElement("button"); pl.type = "button"; pl.onclick = () => openUl(); document.body.appendChild(pl); }
  pl.className = cls; pl.textContent = txt;
}
setInterval(pill, 5000);
setTimeout(pill, 3000);

// ---- Sayfa ----
let pg = null, tk = 0;
function openUl() {
  const U = window.NA_UI;
  if (!U || pg) return;
  pg = U.page("🚌 Ulaşım", () => { clearInterval(tk); pg = null; pill(); });
  draw();
  if ("Notification" in window && Notification.permission === "default") { try { Notification.requestPermission(); } catch (e) {} }
}
function draw() {
  if (!pg) return;
  clearInterval(tk);
  const U = window.NA_UI, { E, BS } = U, b = pg.body, d = data(), T = takip();
  b.textContent = "";
  if (T) { drawTakip(b, T); pill(); return; }
  // 1) Geri sayım kartı
  const r = best();
  if (r) {
    const hero = E("div"); hero.className = "ul-hero"; b.appendChild(hero);
    const sm = E("small", "", "🚌 " + (r.sh && Date.now() < r.sh.b ? "Nöbet " + hm(r.sh.b) + "'de bitiyor · çıkman gereken an" : "Sıradaki otobüse çıkman gereken an"));
    const big = E("div", "", ""); big.className = "big";
    const sub = E("div", "", r.h.no + " " + (r.h.ad || "") + " · " + hm(r.dep) + (r.h.yur ? " · durağa " + r.h.yur + " dk yürüme" : "")); sub.className = "sub";
    const bar = E("div"); bar.className = "ul-bar"; const bi = E("i"); bar.appendChild(bi);
    hero.appendChild(sm); hero.appendChild(big); hero.appendChild(sub); hero.appendChild(bar);
    const two = E("div"); two.className = "ul-2"; hero.appendChild(two);
    const a = E("button", "", "🗺️ Yol tarifi"); a.type = "button"; a.className = "ul-w"; a.onclick = openDir; two.appendChild(a);
    const k = E("button", "", "💳 BursaKart"); k.type = "button"; k.className = "ul-d"; k.onclick = openKart; two.appendChild(k);
    const t0 = Date.now(), span = Math.max(60000, r.go - t0);
    const tick = () => {
      const left = r.go - Date.now();
      big.textContent = left > 0 ? clock(left) : "Kaçtı";
      bi.style.width = Math.max(2, Math.min(100, 100 - (left / span) * 100)) + "%";
      hero.classList.toggle("red", left < 10 * 60000);
      if (left <= -60000) draw();
    };
    tick(); tk = setInterval(tick, 1000);
  }
  // 2) Hatlarım
  b.appendChild(E("div", "", "🚏 Hatlarım")).className = "ul-lab";
  if (!d.hat.length) {
    const inv = E("div"); inv.className = "ul-inv";
    inv.appendChild(E("i", "", "🚌")); inv.appendChild(E("b", "", "Sık bindiğin hattı ekle"));
    inv.appendChild(E("div", "font-size:13.5px;color:var(--mute,#8da0b6);margin-bottom:12px", "Hat numarasını ve nöbet çıkışına yakın sefer saatlerini bir kere yaz; çıkışta son otobüse geri sayım kendiliğinden başlar."));
    const ad = E("button", BS + ";padding:12px 18px!important;font-weight:800!important", "➕ Hat ekle"); ad.type = "button"; ad.className = "na-pri"; ad.onclick = () => editHat(null);
    inv.appendChild(ad); b.appendChild(inv);
  } else {
    d.hat.forEach((h, i) => {
      const c = COLS[(h.c != null ? h.c : i) % COLS.length], nb = nextBus(h, Date.now());
      const x = E("button"); x.type = "button"; x.className = "ul-hat"; x.style.background = c[1];
      const no = E("span", "", h.no); no.className = "no"; no.style.background = c[0]; x.appendChild(no);
      const tx = E("div"); tx.appendChild(E("b", "", h.ad || "Hat " + h.no));
      const L = (h.saat || []).slice().sort((p, q) => mins(p) - mins(q));
      const s = E("span", "", nb ? "Sıradaki " + hm(nb.dep) + (L.length ? " · son " + L[L.length - 1] : "") : "Sefer saati girilmedi — dokun, ekle"); s.style.color = c[2]; tx.appendChild(s);
      x.appendChild(tx); x.appendChild(E("em", "", "✏️"));
      x.onclick = () => editHat(i);
      b.appendChild(x);
    });
    const ad = E("button", BS + ";width:100%", "➕ Hat ekle"); ad.type = "button"; ad.onclick = () => editHat(null); b.appendChild(ad);
  }
  // 2b) Duraklarım (Yandex Haritalar'da yaklaşan otobüsler)
  b.appendChild(E("div", "", "🚏 Duraklarım · yaklaşan otobüsler")).className = "ul-lab";
  if (!d.durak.length) {
    const inv = E("div"); inv.className = "ul-inv"; inv.style.borderColor = "rgba(55,138,221,.6)"; inv.style.background = "rgba(55,138,221,.07)";
    inv.appendChild(E("i", "", "🚏")); inv.appendChild(E("b", "", "Durağını ekle"));
    inv.appendChild(E("div", "font-size:13.5px;color:var(--mute,#8da0b6);margin-bottom:12px", "Nöbet yerindeki ve evindeki durağı bir kere kaydet; tek dokunuşla o durağa gelecek otobüsleri ve kaç dakika kaldığını gör."));
    const ad = E("button", BS + ";padding:12px 18px!important;font-weight:800!important", "➕ Durak ekle"); ad.type = "button"; ad.className = "na-pri"; ad.onclick = () => editDurak(null);
    inv.appendChild(ad); b.appendChild(inv);
  } else {
    d.durak.forEach((k, i) => {
      const x = E("div"); x.className = "ul-dk"; x.setAttribute("role", "button"); x.tabIndex = 0;
      x.appendChild(E("i", "", k.ic || "🚏"));
      const w = E("div"); w.appendChild(E("b", "", k.ad)); w.appendChild(E("span", "", k.not || "Dokun: yaklaşan otobüsleri gör")); x.appendChild(w);
      x.appendChild(E("em", "", "Gelenler ›"));
      const ed = E("button", "", "✏️"); ed.type = "button"; ed.className = "ed"; ed.setAttribute("aria-label", "Durağı düzenle");
      ed.onclick = (e) => { e.stopPropagation(); editDurak(i); }; x.appendChild(ed);
      x.onclick = () => openDurak(k);
      b.appendChild(x);
    });
    if (d.durak.length < 6) { const ad = E("button", BS + ";width:100%", "➕ Durak ekle"); ad.type = "button"; ad.onclick = () => editDurak(null); b.appendChild(ad); }
  }
  // 3) Kısayollar
  b.appendChild(E("div", "", "🧭 Eve dönüş")).className = "ul-lab";
  const big = (ic, t, s, fn) => { const x = E("button"); x.type = "button"; x.className = "ul-big"; x.appendChild(E("i", "", ic)); const w = E("div"); w.appendChild(E("b", "", t)); w.appendChild(E("span", "", s)); x.appendChild(w); x.onclick = fn; b.appendChild(x); };
  big("🏠", "Eve nasıl dönerim?", d.ev ? "Google Haritalar'da toplu taşıma tarifi · " + d.ev : "Önce ev adresini ya da semtini kaydet", d.ev ? openDir : editHome);
  big("💳", "BursaKart Mobil", "Bakiye, sefer saatleri, otobüs nerede", openKart);
  const two = E("div"); two.className = "ul-2"; b.appendChild(two);
  const y1 = E("button", BS, "🤝 Aynı yöne?"); y1.type = "button"; y1.className = "ul-y"; y1.style.cssText += ";background:#EF9F27!important;color:#412402!important"; y1.onclick = askRide; two.appendChild(y1);
  const y2 = E("button", BS, "🚕 Taksi"); y2.type = "button"; y2.className = "ul-y"; y2.style.cssText += ";background:#FAC775!important;color:#412402!important"; y2.onclick = openTaxi; two.appendChild(y2);
  // 4) Eve vardım takibi
  b.appendChild(E("div", "", "🛡️ Eve vardım takibi")).className = "ul-lab";
  b.appendChild(E("p", "margin:0 0 8px", "Yola çıkarken süre seç. Süre dolunca telefon öter; 1 dakikada 'Vardım' demezsen açık sohbete ve seçtiğin kişiye konumunla haber gider. Uygulama arka planda açık kalmalı.")).className = "na-mute";
  const ch = E("div"); ch.className = "na-chips"; b.appendChild(ch);
  [20, 30, 45, 60, 90].forEach((m) => { const c = E("button", "", m + " dk"); c.type = "button"; c.className = "na-chip"; c.style.fontWeight = "800"; c.onclick = () => { if (!d.kisi.p && !roomOpen() && !confirm("Haber verilecek kişi seçmedin ve açık sohbet yok. Yine de başlasın mı?")) return; startTakip(m); }; ch.appendChild(c); });
  const kb = E("button", BS + ";width:100%;margin-top:8px", d.kisi.n ? "👤 Haber verilecek: " + d.kisi.n + " (değiştir)" : "👤 Haber verilecek kişiyi seç"); kb.type = "button"; kb.onclick = editKisi; b.appendChild(kb);
  const hb = E("button", BS + ";width:100%;margin-top:8px", d.ev ? "🏠 Ev: " + d.ev + " (değiştir)" : "🏠 Ev adresini kaydet"); hb.type = "button"; hb.onclick = editHome; b.appendChild(hb);
  b.appendChild(E("p", "margin-top:12px", "Otobüslerin canlı yeri BursaKart Mobil'de görünür; buradaki saatler senin yazdıklarındır. Her şey yalnızca bu telefonda saklanır.")).className = "na-mute";
  pill();
}
function drawTakip(b, T) {
  const U = window.NA_UI, { E, BS } = U, d = data();
  const ring = E("div"); ring.className = "ul-ring"; const inner = E("div"); const sm = E("small", "", "Eve kalan"), bg = E("b", "", ""); inner.appendChild(sm); inner.appendChild(bg); ring.appendChild(inner); b.appendChild(ring);
  const info = E("div", "text-align:center;font-size:14px;color:var(--mute,#8da0b6);margin-bottom:14px", "🛡️ Yola çıkış " + hm(T.at) + " · Varmazsan haber gidecek: " + ([d.kisi.n, T.room ? T.room + " sohbeti" : ""].filter(Boolean).join(" ve ") || "kimse seçilmedi"));
  b.appendChild(info);
  const h = E("button", "", "🏠 Eve vardım"); h.type = "button"; h.className = "ul-home"; h.onclick = () => done(true); b.appendChild(h);
  const two = E("div"); two.className = "ul-2"; b.appendChild(two);
  const p = E("button", BS, "⏱️ +15 dk"); p.type = "button"; p.className = "ul-y"; p.onclick = () => { const X = takip(); if (!X) return; X.due = Math.max(X.due, Date.now()) + 15 * 60000; delete X.asked; sv(TK, X); draw(); }; two.appendChild(p);
  const c = E("button", BS, "✕ Vazgeç"); c.type = "button"; c.className = "ul-y"; c.onclick = () => { if (confirm("Takip kapatılsın mı?")) { sv(TK, null); draw(); } }; two.appendChild(c);
  const dir = E("button", BS + ";width:100%;margin-top:8px", "🗺️ Yol tarifi"); dir.type = "button"; dir.onclick = openDir; b.appendChild(dir);
  const tick = () => {
    const X = takip(); if (!X) { draw(); return; }
    const left = X.due - Date.now(), tot = X.due - X.at;
    bg.textContent = left > 0 ? clock(left) : "00:00";
    const pc = Math.max(0, Math.min(100, (left / tot) * 100));
    ring.style.background = "conic-gradient(" + (left < 5 * 60000 ? "#e53935" : "#639922") + " " + pc + "%, rgba(127,150,180,.18) 0)";
    if (left <= 0 && !X.asked) ask();
  };
  tick(); tk = setInterval(tick, 1000);
}
// ---- Duraklar ----
const YX = /^https:\/\/([a-z0-9-]+\.)*yandex\.(com\.tr|com|ru|tr)\/(maps|harita)\b/i;
function cleanUrl(t) { const m = String(t || "").match(/https:\/\/[^\s"'<>]+/); return m ? m[0] : ""; }
function searchUrl(q) { return "https://yandex.com.tr/harita/11504/bursa/?text=" + encodeURIComponent(q + " durak"); }
function openDurak(k) {
  const u = k.url && YX.test(k.url) ? k.url : searchUrl(k.ad);
  window.open(u, "_blank", "noopener");
}
function editDurak(i) {
  const U = window.NA_UI, { E, BS, IS, toast } = U, d = data(), k = i != null ? Object.assign({}, d.durak[i]) : { ad: "", url: "", not: "", ic: "🚏" };
  const P = U.page(i != null ? "✏️ " + k.ad : "➕ Durak ekle"), b = P.body;
  const lab = (t) => b.appendChild(E("div", "", t)).className = "ul-lab";
  lab("Durağın adı *"); const ad = E("input", IS); ad.placeholder = "Buttim İstasyonu, Görükle Kampüs…"; ad.maxLength = 40; ad.value = k.ad; b.appendChild(ad);
  lab("Simge"); const ic = E("div"); ic.className = "na-chips"; b.appendChild(ic);
  const drawI = () => { ic.textContent = ""; [["🚏", "Durak"], ["🛡️", "Nöbet yeri"], ["🏠", "Ev"], ["🚇", "İstasyon"]].forEach((o) => { const c = E("button", "", o[0] + " " + o[1]); c.type = "button"; c.className = "na-chip"; if (k.ic === o[0]) { c.style.borderColor = "var(--lamp,#f0c24b)"; c.style.fontWeight = "800"; } c.onclick = () => { k.ic = o[0]; drawI(); }; ic.appendChild(c); }); };
  drawI();
  lab("Not (isteğe bağlı)"); const nt = E("input", IS); nt.placeholder = "Eve dönüş · 1/K ve 38 geçiyor"; nt.maxLength = 40; nt.value = k.not || ""; b.appendChild(nt);
  lab("Yandex Haritalar bağlantısı");
  const st1 = E("div", "font-size:13.5px;line-height:1.6;padding:10px 12px;border-radius:12px;background:rgba(127,150,180,.1)");
  st1.textContent = "1) Aşağıdaki \"🔎 Yandex'te bul\" düğmesine bas. 2) Açılan haritada durağına dokun; yaklaşan otobüsler çıkar. 3) Paylaş düğmesiyle bağlantıyı kopyala, buraya yapıştır. Bağlantı eklemezsen durak adıyla arama açılır.";
  b.appendChild(st1);
  const fb = E("button", BS + ";width:100%;margin-top:8px", "🔎 Yandex'te bul"); fb.type = "button";
  fb.onclick = () => { if (!ad.value.trim()) { toast("Önce durağın adını yaz."); ad.focus(); return; } window.open(searchUrl(ad.value.trim()), "_blank", "noopener"); };
  b.appendChild(fb);
  const u = E("input", IS + ";margin-top:8px"); u.placeholder = "https://yandex.com.tr/harita/…"; u.maxLength = 400; u.value = k.url || ""; u.inputMode = "url"; b.appendChild(u);
  const ok = E("button", BS + ";width:100%;margin-top:16px;padding:14px!important;font-weight:900!important", "💾 Kaydet"); ok.type = "button"; ok.className = "na-pri";
  ok.onclick = () => {
    if (!ad.value.trim()) { toast("Durağın adını yaz."); ad.focus(); return; }
    const url = cleanUrl(u.value);
    if (u.value.trim() && !YX.test(url)) { toast("Bu bir Yandex Haritalar bağlantısı değil. Boş bırakabilirsin."); u.focus(); return; }
    const D = data(), rec = { ad: ad.value.trim().slice(0, 40), url: url, not: nt.value.trim().slice(0, 40), ic: k.ic || "🚏" };
    if (i != null) D.durak[i] = rec; else D.durak.push(rec);
    sv(K, D); P.close(false); toast("💾 Durak kaydedildi"); setTimeout(draw, 300);
  };
  b.appendChild(ok);
  if (i != null) {
    const del = E("button", BS + ";width:100%;margin-top:8px", "🗑️ Durağı sil"); del.type = "button";
    del.onclick = () => { if (!confirm(k.ad + " silinsin mi?")) return; const D = data(); D.durak.splice(i, 1); sv(K, D); P.close(false); setTimeout(draw, 300); };
    b.appendChild(del);
  }
}
// ---- Düzenleme sayfaları ----
function editHat(i) {
  const U = window.NA_UI, { E, BS, IS, toast } = U, d = data(), h = i != null ? Object.assign({}, d.hat[i]) : { no: "", ad: "", saat: [], yur: 5, c: d.hat.length % COLS.length };
  const P = U.page(i != null ? "✏️ Hat " + h.no : "➕ Hat ekle"), b = P.body;
  const lab = (t) => b.appendChild(E("div", "", t)).className = "ul-lab";
  lab("Hat numarası *"); const no = E("input", IS); no.placeholder = "1/K, 38, B/12, BursaRay…"; no.maxLength = 12; no.value = h.no; b.appendChild(no);
  lab("Nereye gidiyor?"); const ad = E("input", IS); ad.placeholder = "Görükle, Kent Meydanı…"; ad.maxLength = 30; ad.value = h.ad || ""; b.appendChild(ad);
  lab("Sefer saatleri (nöbet çıkışına yakın olanlar yeter)");
  const sa = E("input", IS); sa.placeholder = "07:50 08:12 08:35 23:45"; sa.value = (h.saat || []).join(" "); b.appendChild(sa);
  b.appendChild(E("p", "margin:6px 0 0", "Saatleri BursaKart Mobil'deki sefer saatlerinden bak, aralarına boşluk koyarak yaz. Duraktan geçiş saatini yazarsan daha doğru olur.")).className = "na-mute";
  lab("Durağa yürüme (dakika)"); const yc = E("div"); yc.className = "na-chips"; b.appendChild(yc);
  const drawY = () => { yc.textContent = ""; [0, 3, 5, 8, 10, 15].forEach((m) => { const c = E("button", "", m ? m + " dk" : "Yok"); c.type = "button"; c.className = "na-chip"; if (h.yur === m) { c.style.borderColor = "var(--lamp,#f0c24b)"; c.style.fontWeight = "800"; } c.onclick = () => { h.yur = m; drawY(); }; yc.appendChild(c); }); };
  drawY();
  lab("Renk"); const cc = E("div", "display:flex;gap:10px;flex-wrap:wrap"); b.appendChild(cc);
  const drawC = () => { cc.textContent = ""; COLS.forEach((c, k) => { const x = E("button"); x.type = "button"; x.setAttribute("aria-label", "Renk " + (k + 1)); x.style.cssText = "width:40px;height:40px;border-radius:12px;border:3px solid " + (h.c === k ? "#fff" : "transparent") + ";background:" + c[0]; x.onclick = () => { h.c = k; drawC(); }; cc.appendChild(x); }); };
  drawC();
  const ok = E("button", BS + ";width:100%;margin-top:18px;padding:14px!important;font-weight:900!important", "💾 Kaydet"); ok.type = "button"; ok.className = "na-pri";
  ok.onclick = () => {
    if (!no.value.trim()) { toast("Hat numarasını yaz."); no.focus(); return; }
    const saat = (sa.value.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/g) || []).map((x) => { const q = x.split(/[:.]/); return p2(+q[0]) + ":" + q[1]; });
    const D = data(), rec = { no: no.value.trim().slice(0, 12), ad: ad.value.trim().slice(0, 30), saat: Array.from(new Set(saat)).slice(0, 60), yur: h.yur || 0, c: h.c };
    if (i != null) D.hat[i] = rec; else D.hat.push(rec);
    sv(K, D); P.close(false); toast("💾 Kaydedildi" + (saat.length ? " · " + saat.length + " sefer" : "")); setTimeout(draw, 300);
  };
  b.appendChild(ok);
  if (i != null) {
    const del = E("button", BS + ";width:100%;margin-top:8px", "🗑️ Hattı sil"); del.type = "button";
    del.onclick = () => { if (!confirm(h.no + " hattı silinsin mi?")) return; const D = data(); D.hat.splice(i, 1); sv(K, D); P.close(false); setTimeout(draw, 300); };
    b.appendChild(del);
  }
}
function editHome() {
  const U = window.NA_UI, { E, BS, IS, toast } = U, d = data();
  const P = U.page("🏠 Ev adresi"), b = P.body;
  b.appendChild(E("div", "", "Adres ya da semt")).className = "ul-lab";
  const a = E("input", IS); a.placeholder = "Görükle Mah., Nilüfer, Bursa"; a.maxLength = 120; a.value = d.ev; b.appendChild(a);
  b.appendChild(E("p", "margin:6px 0 0", "Tam adres yazmak zorunda değilsin; mahalle ve ilçe yeter. Yalnızca bu telefonda saklanır ve sadece Google Haritalar'a gönderilir.")).className = "na-mute";
  const loc = E("button", BS + ";width:100%;margin-top:10px", "📍 Şu an evdeyim, konumumu kaydet"); loc.type = "button";
  loc.onclick = () => { if (!navigator.geolocation) { toast("Konum alınamıyor."); return; } toast("📍 Konum alınıyor…"); navigator.geolocation.getCurrentPosition((p) => { a.value = p.coords.latitude.toFixed(5) + "," + p.coords.longitude.toFixed(5); toast("📍 Alındı, şimdi Kaydet'e bas."); }, () => toast("Konum izni verilmedi."), { enableHighAccuracy: true, timeout: 15000 }); };
  b.appendChild(loc);
  b.appendChild(E("div", "", "Semt (\"aynı yöne giden var mı?\" mesajında görünür)")).className = "ul-lab";
  const s = E("input", IS); s.placeholder = "Görükle"; s.maxLength = 30; s.value = d.semt || ""; b.appendChild(s);
  const ok = E("button", BS + ";width:100%;margin-top:16px;padding:14px!important;font-weight:900!important", "💾 Kaydet"); ok.type = "button"; ok.className = "na-pri";
  ok.onclick = () => { const D = data(); D.ev = a.value.trim(); D.semt = s.value.trim(); sv(K, D); P.close(false); toast("💾 Kaydedildi"); setTimeout(draw, 300); };
  b.appendChild(ok);
}
function editKisi() {
  const U = window.NA_UI, { E, BS, IS, toast } = U, d = data();
  const P = U.page("👤 Haber verilecek kişi"), b = P.body;
  b.appendChild(E("p", "margin:0 0 6px", "Eve vardım demezsen bu kişiye WhatsApp'tan konumlu mesaj hazırlanır (eşin, ailenden biri ya da ekip arkadaşın).")).className = "na-mute";
  b.appendChild(E("div", "", "Adı")).className = "ul-lab";
  const n = E("input", IS); n.placeholder = "Ayşe"; n.maxLength = 30; n.value = d.kisi.n; b.appendChild(n);
  b.appendChild(E("div", "", "Telefonu (WhatsApp)")).className = "ul-lab";
  const p = E("input", IS); p.type = "tel"; p.inputMode = "tel"; p.placeholder = "0532 123 45 67"; p.maxLength = 20; p.value = d.kisi.p; b.appendChild(p);
  const ok = E("button", BS + ";width:100%;margin-top:16px;padding:14px!important;font-weight:900!important", "💾 Kaydet"); ok.type = "button"; ok.className = "na-pri";
  ok.onclick = () => {
    if (p.value.trim() && !waNum(p.value)) { toast("Telefon numarası eksik görünüyor."); return; }
    const D = data(); D.kisi = { n: n.value.trim(), p: p.value.trim() }; sv(K, D); P.close(false); toast("💾 Kaydedildi"); setTimeout(draw, 300);
  };
  b.appendChild(ok);
  if (d.kisi.p) {
    const t = E("button", BS + ";width:100%;margin-top:8px", "🧪 Deneme mesajı aç"); t.type = "button";
    t.onclick = () => window.open("https://wa.me/" + waNum(d.kisi.p) + "?text=" + encodeURIComponent("🧪 Nöbet Arası denemesi: Eve vardım takibinde seni seçtim. Bir gün 'eve varamadı' mesajı gelirse beni ara."), "_blank", "noopener");
    b.appendChild(t);
  }
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "ulasim", o: 2.6, ic: "🚌", n: "Ulaşım", d: "Son otobüs, eve dönüş, eve vardım takibi", open: openUl,
  status: () => { const T = takip(); if (T) return "🏠 Eve dönüş takibi açık"; const r = best(); return r ? "🚌 " + r.h.no + " · " + hm(r.dep) : (data().hat.length ? "" : "Hattını ekle"); } });
