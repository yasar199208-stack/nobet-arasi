// 🛟 "İyiyim" kontrolü (yalnız çalışan görevli güvenliği): seçilen aralıkla (15-60 dk) ekranda "İyi misin?" sorulur.
// ✅ İyiyim'e basınca süre baştan başlar. Basılmazsa telefon alarm çalar; bekleme süresi de dolarsa
// uygulaması açık olan bütün arkadaşların ekranında kırmızı "cevap vermiyor" uyarısı çıkar (telefonun kapansa ya da
// uygulama kapansa bile, çünkü süre Firestore'da durur: iyiyim/{uid}). Seçilen sohbet açıksa oraya da otomatik mesaj gider.
// Kontrol açıkken ekran açık tutulur (telefonu şarja tak). Nöbet bitince "Kontrolü bitir" denir; 14 saatte kendiliğinden kapanır.
// Firestore'da yalnızca takma ad, sohbet adı ve bir sonraki kontrol saati durur; kontrol bitince silinir.
import { getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, collection, onSnapshot, serverTimestamp, Timestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

for (let i = 0; i < 150 && !getApps().length; i++) await new Promise((r) => setTimeout(r, 200));
const auth = getAuth(), db = getFirestore();

const LK = "na_iyiyim_v1", SEENK = "na_iyiyim_gordum";
const IVS = [15, 30, 45, 60], GRS = [5, 10];
const MAXH = 14;
const $ = (i) => document.getElementById(i);
const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const sv = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const p2 = (n) => String(n).padStart(2, "0");
const hm = (t) => { const d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()); };
// Sunucu saatine göre (telefon saati yanlışsa)
let skew = 0;
fetch("manifest.webmanifest?t=" + Date.now(), { method: "HEAD", cache: "no-store" }).then((r) => { const d = Date.parse(r.headers.get("date") || ""); if (d) skew = d - Date.now(); }).catch(() => {});
const now = () => Date.now() + skew;
const ms = (t) => (t && typeof t.toMillis === "function" ? t.toMillis() : typeof t === "number" ? t : t && t.seconds ? t.seconds * 1000 : 0);

const st = document.createElement("style");
st.textContent =
  ".iy-pill{position:fixed;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top,0px));z-index:2147480400;display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:1px solid rgba(46,160,90,.6);background:rgba(10,40,25,.92);color:#bff5d2;font-size:13px;font-weight:800;box-shadow:0 6px 16px rgba(0,0,0,.35);cursor:pointer}" +
  ".iy-pill.warn{background:#b71c1c;color:#fff;border-color:#ff8a80;animation:iyP 1s infinite}" +
  "@keyframes iyP{50%{transform:translateX(-50%) scale(1.06)}}" +
  ".iy-ask{position:fixed;inset:0;z-index:2147482000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;background:rgba(6,12,20,.94);color:#fff}" +
  ".iy-ask.late{background:rgba(120,10,10,.96)}" +
  ".iy-ask h2{margin:0;font-size:30px}.iy-ask p{margin:0;font-size:16px;opacity:.9;max-width:340px;line-height:1.45}" +
  ".iy-ask .ok{border:0;border-radius:50%;width:220px;height:220px;font-size:30px;font-weight:900;color:#fff;background:radial-gradient(circle at 35% 30%,#5ee08f,#1f9d55 70%);box-shadow:0 0 0 10px rgba(46,160,90,.25),0 20px 40px rgba(0,0,0,.45)}" +
  ".iy-ask .ok b{display:block;font-size:70px;line-height:1;margin-bottom:6px}" +
  ".iy-ask .help{border:0;border-radius:14px;padding:13px 22px;font-size:16px;font-weight:800;background:#e53935;color:#fff}" +
  ".iy-al{position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:2147481000;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:18px;background:linear-gradient(135deg,#b71c1c,#e53935);color:#fff;box-shadow:0 16px 40px rgba(0,0,0,.5);animation:iyIn .3s ease-out}" +
  ".iy-al i{font-style:normal;font-size:28px;animation:iyB 1s infinite}.iy-al div{flex:1;min-width:0}.iy-al b{display:block;font-size:15.5px}.iy-al span{display:block;font-size:13px;opacity:.95}" +
  ".iy-al button{flex:none;border:0;border-radius:12px;padding:9px 13px;background:#fff;color:#b71c1c;font-weight:900;font-size:14px}" +
  "@keyframes iyB{50%{opacity:.3}}@keyframes iyIn{from{transform:translateY(-120%)}to{transform:none}}" +
  ".iy-big{text-align:center;padding:18px 12px;border-radius:18px;margin-bottom:12px;background:linear-gradient(135deg,rgba(46,160,90,.25),rgba(46,160,90,.08));border:1px solid rgba(70,200,120,.45)}" +
  ".iy-big b{display:block;font-size:34px;margin:4px 0}.iy-big small{font-size:13.5px;opacity:.85}" +
  ".iy-chk{width:100%;border:0!important;border-radius:16px!important;padding:16px!important;font-size:18px!important;font-weight:900!important;background:linear-gradient(135deg,#2ea05a,#1f7a44)!important;color:#fff!important;margin-bottom:10px}";
document.head.appendChild(st);

// ---- Ses ----
let ac = null;
function beep(loud) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const seq = loud ? [[1300, 0], [900, 0.25], [1300, 0.5], [900, 0.75]] : [[880, 0], [1100, 0.3]];
    seq.forEach((q) => {
      const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + q[1];
      o.type = loud ? "square" : "sine"; o.frequency.value = q[0];
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(loud ? 0.5 : 0.3, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + 0.25);
    });
  } catch (e) {}
  try { navigator.vibrate && navigator.vibrate(loud ? [600, 200, 600, 200, 600] : [300, 150, 300]); } catch (e) {}
}
function toast(m) { const t = $("toast"); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200); }
function sendText(text) {
  const f = $("sf"), inp = $("in");
  if (!f || !inp || f.offsetParent === null) return false;
  inp.value = text.slice(0, 400); inp.dispatchEvent(new Event("input", { bubbles: true }));
  try { if (f.requestSubmit) f.requestSubmit(); else { const b = f.querySelector("button:not([type=button])"); if (b) b.click(); } return true; } catch (e) { return false; }
}
const roomName = () => (($("rt") || {}).textContent || "").trim();

// ---- Benim kontrolüm ----
// S = { iv: dk, gr: dk, room, due: ms, start: ms, sent: bool }
let S = ld(LK, null), lock = null, ask = null, pill = null, myNick = "";
async function nick() {
  if (myNick) return myNick;
  try { const u = auth.currentUser; const s = await getDoc(doc(db, "users", u.uid)); myNick = (s.exists() && s.data().nick) || ""; } catch (e) {}
  return myNick;
}
async function publish() {
  const u = auth.currentUser; if (!u || !S) return false;
  try {
    await setDoc(doc(db, "iyiyim", u.uid), { nick: await nick(), room: String(S.room || "").slice(0, 60), due: Timestamp.fromMillis(S.due), gr: S.gr, upd: serverTimestamp() });
    return true;
  } catch (e) { toast(e && e.code === "permission-denied" ? "İyiyim kontrolü için Firestore kuralı eksik." : "Kontrol sunucuya yazılamadı; internetini kontrol et."); return false; }
}
async function startCheck(iv, gr) {
  if (!auth.currentUser) { toast("Önce giriş yap."); return; }
  S = { iv, gr, room: roomName(), due: now() + iv * 60000, start: now(), sent: false };
  sv(LK, S);
  await publish();
  keepAwake();
  draw(); toast("🛟 İyiyim kontrolü başladı: " + iv + " dakikada bir sorulacak.");
}
async function checkIn() {
  if (!S) return;
  S.due = now() + S.iv * 60000; S.sent = false; sv(LK, S);
  closeAsk();
  await publish();
  draw(); toast("✅ Teşekkürler, bir sonraki kontrol " + hm(S.due) + "'de.");
}
async function stopCheck(quiet) {
  S = null; sv(LK, null); closeAsk();
  try { if (lock) lock.release(); } catch (e) {} lock = null;
  const u = auth.currentUser; if (u) { try { await deleteDoc(doc(db, "iyiyim", u.uid)); } catch (e) {} }
  draw(); if (!quiet) toast("🛟 İyiyim kontrolü bitti.");
}
async function keepAwake() {
  if (!S || document.hidden) return;
  try { if (navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request("screen"); } catch (e) {}
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) { keepAwake(); tick(); } });

function closeAsk() { if (ask) { ask.remove(); ask = null; } }
function showAsk(late) {
  if (!ask) {
    ask = document.createElement("div"); ask.className = "iy-ask"; ask.setAttribute("role", "alertdialog");
    const h = document.createElement("h2"); h.textContent = "🛟 İyi misin?";
    const p = document.createElement("p");
    const ok = document.createElement("button"); ok.type = "button"; ok.className = "ok";
    const bi = document.createElement("b"); bi.textContent = "✅"; ok.appendChild(bi); ok.appendChild(document.createTextNode("İYİYİM"));
    ok.onclick = () => checkIn();
    const hp = document.createElement("button"); hp.type = "button"; hp.className = "help"; hp.textContent = "🆘 Yardım lazım";
    hp.onclick = () => {
      closeAsk();
      const ok2 = sendText("🆘 YARDIM LAZIM: " + (myNick || "Ben") + " yardım istiyor! (İyiyim kontrolü)");
      toast(ok2 ? "🆘 Sohbete yardım mesajı gönderildi." : "Sohbet açık değil. ☰ menüdeki 🆘 Acil durum'u kullan.");
    };
    ask.appendChild(h); ask.appendChild(p); ask.appendChild(ok); ask.appendChild(hp);
    document.body.appendChild(ask);
  }
  ask.classList.toggle("late", !!late);
  ask.querySelector("p").textContent = late ? "Cevap vermezsen birazdan arkadaşlarına \"cevap vermiyor\" uyarısı gidecek." : "Nöbetin nasıl gidiyor? İyiysen aşağıdaki düğmeye bas.";
}
let lastBeep = 0;
function tick() {
  if (!S) { if (pill) { pill.remove(); pill = null; } return; }
  const t = now();
  if (t - S.start > MAXH * 3600000) { stopCheck(true); toast("🛟 İyiyim kontrolü " + MAXH + " saat sonra kendiliğinden kapandı."); return; }
  const left = S.due - t, grace = S.gr * 60000;
  if (left <= 0) {
    const late = -left > grace / 2;
    showAsk(late);
    if (t - lastBeep > (late ? 4000 : 8000)) { lastBeep = t; beep(late); }
    // Bekleme süresi doldu: seçilen sohbet açıksa oraya da yaz (arkadaşların ekranına uyarı zaten Firestore'dan gider)
    if (-left > grace && !S.sent && S.room && roomName() === S.room) {
      if (sendText("🛟 UYARI: " + (myNick || "Bir arkadaşımız") + " " + Math.round(-left / 60000) + " dakikadır İyiyim kontrolüne cevap vermiyor! Lütfen kontrol edin.")) { S.sent = true; sv(LK, S); }
    }
  }
  drawPill(left);
}
function drawPill(left) {
  if (!pill) { pill = document.createElement("div"); pill.className = "iy-pill"; pill.onclick = () => { if (S && S.due - now() <= 0) showAsk(false); else openPage(); }; document.body.appendChild(pill); }
  const m = Math.max(0, Math.ceil(left / 60000));
  pill.classList.toggle("warn", left <= 0);
  pill.textContent = left <= 0 ? "🛟 İyi misin? Dokun" : "🛟 " + m + " dk";
  pill.title = "İyiyim kontrolü";
}
setInterval(tick, 5000);

// ---- Arkadaşların kontrolleri: süresi geçenler için kırmızı uyarı ----
let others = [], alertEl = null, alertKey = "";
function watchOthers() {
  onSnapshot(collection(db, "iyiyim"), (s) => { others = s.docs.map((d) => Object.assign({ uid: d.id }, d.data())); checkOthers(); }, () => {});
}
function checkOthers() {
  const me = auth.currentUser; if (!me) return;
  const t = now(), seen = ld(SEENK, {});
  const late = others.filter((o) => o.uid !== me.uid && t > ms(o.due) + (o.gr || 5) * 60000 && t < ms(o.due) + 6 * 3600000 && seen[o.uid] !== ms(o.due));
  if (!late.length) { if (alertEl) { alertEl.remove(); alertEl = null; alertKey = ""; } return; }
  const o = late[0], k = o.uid + "|" + ms(o.due) + "|" + late.length;
  const mins = Math.round((t - ms(o.due)) / 60000);
  if (!alertEl) { alertEl = document.createElement("div"); alertEl.className = "iy-al"; alertEl.setAttribute("role", "alert"); document.body.appendChild(alertEl); }
  alertEl.textContent = "";
  const i = document.createElement("i"); i.textContent = "🛟"; alertEl.appendChild(i);
  const d = document.createElement("div");
  const b = document.createElement("b"); b.textContent = (o.nick || "Bir arkadaş") + " cevap vermiyor!"; d.appendChild(b);
  const sp = document.createElement("span"); sp.textContent = mins + " dakikadır İyiyim kontrolüne basmadı" + (o.room ? " · " + o.room : "") + (late.length > 1 ? " · +" + (late.length - 1) + " kişi daha" : ""); d.appendChild(sp);
  alertEl.appendChild(d);
  const ok = document.createElement("button"); ok.type = "button"; ok.textContent = "Gördüm";
  ok.onclick = () => { const sn = ld(SEENK, {}); sn[o.uid] = ms(o.due); sv(SEENK, sn); checkOthers(); };
  alertEl.appendChild(ok);
  if (alertKey !== k) { alertKey = k; beep(true); setTimeout(() => beep(true), 1500); }
}
setInterval(checkOthers, 20000);

// ---- Sayfa ----
let pg = null, pgT = 0;
function openPage() {
  const U = window.NA_UI;
  if (!U || pg) return;
  const { E, BS } = U;
  pg = U.page("🛟 İyiyim kontrolü", () => { clearInterval(pgT); pg = null; });
  draw();
  pgT = setInterval(draw, 15000);
}
function draw() {
  if (!pg) return;
  const U = window.NA_UI, { E, BS } = U, b = pg.body;
  b.textContent = "";
  if (S) {
    const left = S.due - now();
    const big = E("div"); big.className = "iy-big";
    big.appendChild(E("small", "", "Bir sonraki kontrol"));
    big.appendChild(E("b", "", left > 0 ? Math.ceil(left / 60000) + " dk" : "ŞİMDİ"));
    big.appendChild(E("small", "", hm(S.due) + " · " + S.iv + " dakikada bir · bekleme " + S.gr + " dk" + (S.room ? " · " + S.room : "")));
    b.appendChild(big);
    const c = E("button", BS, "✅ İyiyim"); c.type = "button"; c.className = "iy-chk"; c.onclick = checkIn; b.appendChild(c);
    const x = E("button", BS + ";width:100%", "⏹ Kontrolü bitir"); x.type = "button";
    x.onclick = () => { if (confirm("Nöbetin bitti mi? İyiyim kontrolü kapatılsın mı?")) stopCheck(false); };
    b.appendChild(x);
    const n = E("p", "margin-top:14px"); n.className = "na-mute";
    n.textContent = "Kontrol açıkken ekran açık kalır; telefonu şarja tak. Telefonu kilitlersen ya da uygulamayı kapatırsan soru gelmez ama süre dolunca arkadaşlarına yine uyarı gider. Nöbet bitince Kontrolü bitir'e basmayı unutma.";
    b.appendChild(n);
    return;
  }
  b.appendChild(E("p", "margin:0 0 12px", "Gece tek başına nöbet tutarken: belirli aralıklarla \"İyi misin?\" diye sorulur. Cevap vermezsen telefon öter; yine cevap gelmezse uygulaması açık olan arkadaşlarının ekranına kırmızı uyarı gider.")).className = "na-mute";
  let iv = 30, gr = 5;
  b.appendChild(E("div", "", "Ne sıklıkla sorulsun?")).className = "na-h";
  const c1 = E("div"); c1.className = "na-chips"; b.appendChild(c1);
  b.appendChild(E("div", "", "Cevap vermezsem kaç dakika beklensin?")).className = "na-h";
  const c2 = E("div"); c2.className = "na-chips"; b.appendChild(c2);
  const chips = (w, list, get, set, suf) => {
    w.textContent = "";
    list.forEach((v) => { const x = E("button", "", v + " " + suf); x.type = "button"; x.className = "na-chip"; if (get() === v) { x.style.borderColor = "#2ea05a"; x.style.fontWeight = "800"; x.style.background = "rgba(46,160,90,.15)"; } x.onclick = () => { set(v); chips(w, list, get, set, suf); }; w.appendChild(x); });
  };
  chips(c1, IVS, () => iv, (v) => { iv = v; }, "dakikada bir");
  chips(c2, GRS, () => gr, (v) => { gr = v; }, "dakika");
  const rn = roomName();
  const r = E("div", "margin-top:14px;padding:10px 12px;border-radius:12px;background:rgba(127,150,180,.1);font-size:14px");
  r.textContent = rn ? "💬 Cevap vermezsen \"" + rn + "\" sohbetine de otomatik uyarı yazılır (o sohbet açıksa). Başka bir sohbet seçmek için önce o sohbeti açıp buraya gel." : "💬 Şu an açık bir sohbet yok. Uyarı yine de uygulaması açık olan herkese gider.";
  b.appendChild(r);
  const go = E("button", BS, "🛟 Kontrolü başlat"); go.type = "button"; go.className = "iy-chk"; go.style.marginTop = "14px";
  go.onclick = () => startCheck(iv, gr);
  b.appendChild(go);
  const n = E("p", "margin-top:6px"); n.className = "na-mute";
  n.textContent = "Firestore'da yalnızca takma adın, sohbet adı ve bir sonraki kontrol saati durur; kontrolü bitirince silinir. Uyarı yalnızca uygulaması açık olan arkadaşlarına görünür.";
  b.appendChild(n);
}

// Başlangıç: giriş yapılınca dinlemeye başla, açık kalan kontrol varsa sürdür
let started = false;
onAuthStateChanged(auth, (u) => {
  if (!u || started) return;
  started = true;
  watchOthers();
  // Süre dolmadıysa sunucudaki kaydı tazele (dolduysa dokunma: arkadaşlar uyarıyı görsün)
  if (S) { if (S.due > now()) publish(); keepAwake(); tick(); }
});

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "iyiyim", o: 0.8, ic: "🛟", n: "İyiyim kontrolü", d: "Yalnız nöbette: cevap vermezsen arkadaşlarına uyarı", open: openPage,
  status: () => (S ? "🟢 Açık · " + Math.max(0, Math.ceil((S.due - now()) / 60000)) + " dk" : "") });
