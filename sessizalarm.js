// 🤫 Sessiz alarm: tehdit altındayken ses ve ışık çıkarmadan yardım iste.
// Ekranda gerçekten çalışan sıradan bir hesap makinesi görünür. Gizli hareket yapılınca açık olan sohbete
// konumla birlikte kırmızı "ACİL DURUM (sessiz alarm)" mesajı gider; telefonda ses, titreşim ve görünür bir değişiklik olmaz.
// Gizli hareketler: 1 1 2 yazıp = 'ye bas  YA DA  = tuşuna 2 saniye basılı tut.
// Gönderildiğini yalnız sen anlarsın: ekranın en üst köşesindeki küçük nokta yeşile döner.
// Çıkmak için: ← Geri ya da telefonun geri tuşu. Mesaj normal sohbet mesajı olarak gider (oda bildirimi de çalışır).
const LK = "na_sessiz_alarm_v1";
const $ = (i) => document.getElementById(i);
const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const p2 = (n) => String(n).padStart(2, "0");
const hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes());
const roomName = () => (($("rt") || {}).textContent || "").trim();
const chatOpen = () => { const f = $("sf"); return !!(f && f.offsetParent !== null && roomName()); };

const st = document.createElement("style");
st.textContent =
  ".sa-calc{display:flex;flex-direction:column;gap:10px;max-width:420px;margin:0 auto;user-select:none;-webkit-user-select:none}" +
  ".sa-scr{position:relative;min-height:110px;border-radius:18px;background:rgba(127,150,180,.1);padding:14px 16px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end;overflow:hidden}" +
  ".sa-scr small{font-size:16px;color:var(--mute,#8da0b6);min-height:20px;word-break:break-all;text-align:right}" +
  ".sa-scr b{font-size:44px;font-weight:600;line-height:1.1;word-break:break-all;text-align:right;font-variant-numeric:tabular-nums}" +
  ".sa-dot{position:absolute;left:10px;top:10px;width:5px;height:5px;border-radius:50%;background:rgba(127,150,180,.35)}" +
  ".sa-dot.ok{background:#2ea05a}.sa-dot.no{background:#e53935}" +
  ".sa-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}" +
  ".sa-keys button{height:68px;border-radius:18px;border:0;background:rgba(127,150,180,.16);color:inherit;font:inherit;font-size:26px;font-weight:600;-webkit-tap-highlight-color:transparent;touch-action:manipulation}" +
  ".sa-keys button:active{filter:brightness(1.4)}" +
  ".sa-keys .op{background:rgba(127,150,180,.3);color:var(--lamp,#f0c24b)}" +
  ".sa-keys .eq{background:var(--lamp,#f0c24b);color:var(--lamp-ink,#111)}" +
  ".sa-keys .z{grid-column:span 2}" +
  ".sa-big{display:block;width:100%;border:0!important;border-radius:16px!important;padding:15px!important;font-size:17px!important;font-weight:900!important;background:linear-gradient(135deg,#37474f,#263238)!important;color:#fff!important;margin-top:12px}" +
  ".sa-box{padding:12px 14px;border-radius:14px;background:rgba(127,150,180,.1);font-size:14.5px;line-height:1.5;margin-bottom:10px}" +
  ".sa-box b{display:block;margin-bottom:4px;font-size:15px}" +
  ".sa-warn{padding:11px 13px;border-radius:14px;background:rgba(229,57,53,.14);border:1px solid rgba(229,57,53,.5);font-size:14px;font-weight:700;margin-bottom:10px}";
document.head.appendChild(st);

// ---- Konum: hesap makinesi açılınca arka planda hazırlanır ----
let pos = null, wid = null;
function startGeo() {
  if (!navigator.geolocation || wid != null) return;
  try { wid = navigator.geolocation.watchPosition((p) => { pos = p.coords; }, () => {}, { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 }); } catch (e) {}
}
function stopGeo() { try { if (wid != null) navigator.geolocation.clearWatch(wid); } catch (e) {} wid = null; }
function waitPos(ms) {
  if (pos) return Promise.resolve(pos);
  return new Promise((res) => {
    const t0 = Date.now();
    const iv = setInterval(() => { if (pos || Date.now() - t0 > ms) { clearInterval(iv); res(pos); } }, 250);
  });
}

function sendText(text) {
  const f = $("sf"), inp = $("in");
  if (!f || !inp) return false;
  const prev = inp.value;
  inp.value = text.slice(0, 400);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  try { if (f.requestSubmit) f.requestSubmit(); else { const b = f.querySelector("button:not([type=button])"); if (b) b.click(); } } catch (e) { return false; }
  setTimeout(() => { if (prev && !inp.value) inp.value = prev; }, 500);
  return true;
}

let lastSent = 0;
async function fire(dot, room) {
  if (Date.now() - lastSent < 20000) { dot.className = "sa-dot ok"; return; }
  lastSent = Date.now();
  const c = await waitPos(6000);
  const cfg = ld(LK, {});
  let t = "🆘 ACİL DURUM (sessiz alarm) · " + (window.NA_UI ? window.NA_UI.nick() || "Bir arkadaşın" : "Bir arkadaşın") + " tehlikede, sessizce yardım istiyor";
  if (cfg.yer) t += " · 📍 " + cfg.yer;
  t += " · Saat " + hm(new Date()) + " · ARAMAYIN, sesli mesaj atmayın · Yakındaysanız gelin, gerekirse 112'yi arayın";
  if (c) t += " · https://maps.google.com/?q=" + c.latitude.toFixed(5) + "," + c.longitude.toFixed(5);
  const ok = roomName() === room && sendText(t);
  dot.className = "sa-dot " + (ok ? "ok" : "no");
  try { if (window.NA_DEFTER_ADD) window.NA_DEFTER_ADD("🤫 Sessiz alarm gönderildi (" + room + ")" + (c ? " · konumlu" : "")); } catch (e) {}
}

// ---- Hesap makinesi (gerçekten çalışır) ----
function openCalc(room) {
  const U = window.NA_UI;
  let gone = false;
  const P = U.page("🧮 Hesap makinesi", () => { gone = true; stopGeo(); });
  startGeo();
  const { E } = U, b = P.body;
  const w = E("div"); w.className = "sa-calc"; b.appendChild(w);
  const scr = E("div"); scr.className = "sa-scr"; w.appendChild(scr);
  const dot = E("i"); dot.className = "sa-dot"; scr.appendChild(dot);
  const ex = E("small", "", ""), out = E("b", "", "0"); scr.appendChild(ex); scr.appendChild(out);
  let cur = "0", acc = null, op = null, fresh = false, seq = "";
  const fmt = (n) => { if (!isFinite(n)) return "Hata"; const s = String(Math.round(n * 1e10) / 1e10); return s.length > 14 ? n.toExponential(6) : s; };
  const show = () => { out.textContent = cur.replace(".", ","); ex.textContent = acc != null && op ? fmt(acc).replace(".", ",") + " " + op : ""; };
  const calc = (a, b2, o) => o === "+" ? a + b2 : o === "−" ? a - b2 : o === "×" ? a * b2 : o === "÷" ? (b2 === 0 ? NaN : a / b2) : b2;
  const press = (k) => {
    if (/^[0-9]$/.test(k)) { seq = (seq + k).slice(-3); cur = fresh || cur === "0" ? k : (cur.length < 14 ? cur + k : cur); fresh = false; }
    else if (k === ",") { seq = ""; if (fresh) { cur = "0"; fresh = false; } if (cur.indexOf(".") < 0) cur += "."; }
    else if (k === "C") { seq = ""; cur = "0"; acc = null; op = null; fresh = false; }
    else if (k === "⌫") { seq = ""; cur = cur.length > 1 ? cur.slice(0, -1) : "0"; }
    else if (k === "%") { seq = ""; cur = fmt(parseFloat(cur) / 100); fresh = true; }
    else if (k === "=") {
      if (seq === "112" && !op) { fire(dot, room); }
      seq = "";
      if (op != null && acc != null) { cur = fmt(calc(acc, parseFloat(cur), op)); acc = null; op = null; }
      fresh = true;
    } else { // işlem
      seq = "";
      const v = parseFloat(cur);
      acc = acc != null && op && !fresh ? calc(acc, v, op) : (acc != null && fresh ? acc : v);
      op = k; fresh = true; cur = fmt(acc);
    }
    show();
  };
  const keys = E("div"); keys.className = "sa-keys"; w.appendChild(keys);
  ["C", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ",", "="].forEach((k) => {
    const x = E("button", "", k); x.type = "button";
    if ("÷×−+%⌫C".indexOf(k) >= 0) x.className = "op";
    if (k === "=") x.className = "eq";
    if (k === "0") x.className = "z";
    if (k === "=") {
      let tm = 0, long = false;
      const down = () => { long = false; clearTimeout(tm); tm = setTimeout(() => { long = true; fire(dot, room); }, 2000); };
      const up = () => { clearTimeout(tm); };
      x.addEventListener("pointerdown", down); x.addEventListener("pointerup", up); x.addEventListener("pointerleave", up); x.addEventListener("pointercancel", up);
      x.addEventListener("contextmenu", (e) => e.preventDefault());
      x.onclick = () => { if (long) { long = false; return; } press("="); };
    } else x.onclick = () => press(k);
    keys.appendChild(x);
  });
  show();
  return () => gone;
}

// ---- Kurulum sayfası ----
let pg = null;
function openSetup() {
  const U = window.NA_UI;
  if (!U || pg) return;
  const { E, BS, IS } = U;
  pg = U.page("🤫 Sessiz alarm", () => { pg = null; });
  const b = pg.body, cfg = ld(LK, {});
  const room = roomName(), open = chatOpen();
  const bx = (h, t) => { const d = E("div"); d.className = "sa-box"; d.appendChild(E("b", "", h)); d.appendChild(document.createTextNode(t)); b.appendChild(d); };
  bx("Ne işe yarar?", "Tehdit altındayken siren ya da arama durumu kötüleştirebilir. Bu araç ekranda sıradan bir hesap makinesi gösterir. Gizli hareketi yapınca açık olan sohbete konumunla birlikte kırmızı acil durum mesajı gider. Telefonda ses, titreşim ya da görünür bir değişiklik olmaz.");
  bx("Gizli hareket", "1 1 2 yazıp = tuşuna bas  ya da  = tuşuna 2 saniye basılı tut. Gönderilince ekranın sol üst köşesindeki küçücük nokta yeşile döner (kırmızıysa gidemedi).");
  bx("Nasıl kullanılır?", "Nöbete başlarken uyarının gideceği odayı (ya da bir arkadaşınla özel sohbeti) aç, ➕ menüsünden 🤫 Sessiz alarm'a gir, Hesap makinesini aç'a bas. Telefonu öyle bırak; tehlike anında hesap yapıyormuş gibi gizli hareketi yap.");
  if (!open) b.appendChild(E("div", "", "⚠️ Şu an açık bir sohbet yok. Önce uyarının gideceği odayı ya da özel sohbeti aç, sonra buraya tekrar gel.")).className = "sa-warn";
  else b.appendChild(E("div", "", "📣 Alarm şu sohbete gidecek: " + room)).className = "sa-box";
  b.appendChild(E("div", "font-size:14px;font-weight:700;margin:12px 0 6px", "📍 Görev yerin (mesaja eklenir, konum alınamazsa işe yarar)"));
  const yer = E("input", IS); yer.placeholder = "ör. Doğa Sitesi ana giriş kulübesi"; yer.maxLength = 70; yer.value = cfg.yer || "";
  yer.onchange = () => { const c = ld(LK, {}); c.yer = yer.value.trim(); sv(LK, c); };
  b.appendChild(yer);
  const go = E("button", BS, "🧮 Hesap makinesini aç"); go.type = "button"; go.className = "sa-big";
  go.onclick = () => {
    if (!chatOpen()) { U.toast("Önce uyarının gideceği sohbeti aç."); return; }
    const c = ld(LK, {}); c.yer = yer.value.trim(); sv(LK, c);
    const r = roomName();
    pg.close(false);
    setTimeout(() => openCalc(r), 350);
  };
  b.appendChild(go);
  const tst = E("button", BS + ";width:100%;margin-top:8px", "🧪 Deneme mesajı gönder"); tst.type = "button";
  tst.onclick = () => {
    if (!chatOpen()) { U.toast("Önce sohbeti aç."); return; }
    if (!confirm(roomName() + " sohbetine deneme mesajı gönderilsin mi? (Acil durum değil diye yazar)")) return;
    sendText("🧪 Sessiz alarm denemesi · Acil durum değil · Gerçek alarmda bu sohbete kırmızı ACİL DURUM mesajı ve konumum gelir.");
    U.toast("Deneme mesajı gönderildi.");
  };
  b.appendChild(tst);
  const tip = E("p", "margin-top:12px"); tip.className = "na-mute";
  tip.textContent = "Arkadaşlarına önceden söyle: 'sessiz alarm' mesajı gelirse seni aramasınlar, sesli mesaj atmasınlar; yakındalarsa gelsinler ya da 112'yi arasınlar. Gerçek bir tehlikede, güvenliysen 112'yi kendin de ara.";
  b.appendChild(tip);
}

// ➕ menüsüne "Sessiz alarm"
function addBtn() {
  const f = $("sf"); if (!f || f.querySelector(".sa-btn")) return;
  const x = document.createElement("button"); x.type = "button"; x.className = "sa-btn"; x.textContent = "🤫"; x.title = "Sessiz alarm";
  x.setAttribute("aria-label", "Sessiz alarm");
  x.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openSetup(); };
  const send = f.querySelector("button:not([type=button])");
  if (send) f.insertBefore(x, send); else f.appendChild(x);
}
setInterval(addBtn, 1200);
addBtn();

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "salarm", o: 0.65, ic: "🤫", n: "Sessiz alarm", d: "Hesap makinesi görünümünde gizli yardım çağrısı", open: openSetup });
