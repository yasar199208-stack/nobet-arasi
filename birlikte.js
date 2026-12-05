// 🎧 Birlikte dinle: Müzik'te çalan şarkıyı arkadaşlarınla aynı anda dinle.
// Yayını başlatan kişi (DJ) çaldığı şarkıyı ve yerini Firestore'a yazar: listen/{uid}. Dinleyenler aynı şarkıyı aynı saniyeden çalar.
// DJ şarkıyı değiştirince, durdurunca ya da ileri sarınca dinleyenlerde de olur. Dinleyenler listen/{uid}/who altında sayılır.
// Yayındayken "📣 Sohbete duyur" açık olan sohbete davet mesajı gönderir (dakikada en fazla bir kez).
// Ses telefondan telefona gitmez: herkes kendi YouTube oynatıcısından dinler. Kayıt tutulmaz; yayın bitince belge silinir.
import { getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, collection, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

for (let i = 0; i < 150 && !getApps().length; i++) await new Promise((r) => setTimeout(r, 200));
const auth = getAuth(), db = getFirestore();

const FRESH = 150 * 1000;  // bu kadar süredir haber gelmeyen yayın listede görünmez
const BEAT = 40 * 1000;    // DJ "yayındayım" sinyali
const WHO = 45 * 1000;     // dinleyen "buradayım" sinyali
const DRIFT = 6;           // dinleyen bu kadar saniye kayarsa kendiliğinden eşitlenir

const st = document.createElement("style");
st.textContent =
  ".tg-card{margin:0 0 12px;padding:12px;border-radius:16px;background:linear-gradient(135deg,rgba(124,147,255,.16),rgba(240,194,75,.10));border:1px solid rgba(124,147,255,.28)}" +
  ".tg-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}.tg-h b{font-size:15px}" +
  ".tg-live{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:800;color:#ff6b6b}.tg-live i{width:8px;height:8px;border-radius:50%;background:#ff4d4f;animation:tgBlink 1.2s infinite}" +
  ".tg-now{font-size:14px;line-height:1.35;margin:0 0 8px;opacity:.95}.tg-now em{font-style:normal;color:var(--lamp,#f0c24b);font-weight:700}" +
  ".tg-row{display:flex;gap:6px;flex-wrap:wrap}.tg-row button{flex:1;min-width:0;padding:10px 6px!important;font-size:14px!important;font-weight:800!important}" +
  ".tg-go{background:linear-gradient(135deg,#7c93ff,#5b6cf0)!important;color:#fff!important;border:0!important}" +
  ".tg-stop{background:rgba(229,72,77,.18)!important;color:#ff8a80!important;border:1px solid rgba(229,72,77,.4)!important}" +
  ".tg-tip{font-size:13px;color:var(--mute,#8da0b6);margin:0}" +
  ".tg-list{display:flex;flex-direction:column;gap:6px;margin-top:10px}" +
  ".tg-it{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.18)}" +
  ".tg-it .tg-av{flex:0 0 34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#ff7aa2,#7c93ff);font-size:17px}" +
  ".tg-it div{flex:1;min-width:0}.tg-it b{display:block;font-size:14px}.tg-it span{display:block;font-size:12.5px;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".tg-it button{flex:0 0 auto;padding:8px 12px!important;font-size:13.5px!important;font-weight:800!important}" +
  "@keyframes tgBlink{50%{opacity:.25}}";
document.head.appendChild(st);

const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
// Telefonun saati yanlışsa düzelt: sitenin sunucu saatine bak (DJ ile dinleyen aynı saati kullansın)
let skew = 0;
fetch("manifest.webmanifest?t=" + Date.now(), { method: "HEAD", cache: "no-store" })
  .then((r) => { const d = Date.parse(r.headers.get("date") || ""); if (d) skew = d - Date.now(); }).catch(() => {});
const now = () => Date.now() + skew;
const ms = (t) => (t && typeof t.toMillis === "function" ? t.toMillis() : typeof t === "number" ? t : 0);

let myNick = "";
async function nick() {
  if (myNick) return myNick;
  const u = auth.currentUser;
  try { const s = await getDoc(doc(db, "users", u.uid)); myNick = (s.exists() && s.data().nick) || ""; } catch (e) {}
  return myNick || "Dinleyici";
}

// ---- YouTube oynatıcısından gelen bilgiler (çalan şarkı, saniye, durum) ----
const yt = { v: "", ti: "", t: 0, st: -1, seen: 0, src: "" };
let frameFn = () => null;
function frame() { return frameFn(); }
function cmd(func, args) {
  const f = frame();
  if (!f || !f.contentWindow) return;
  try { f.contentWindow.postMessage(JSON.stringify({ event: "command", func, args: args || [], id: 1, channel: "widget" }), "*"); } catch (e) {}
}
function srcId(src) { const m = /\/embed\/([A-Za-z0-9_-]{11})/.exec(src || ""); return m && m[1] !== "videoseries" ? m[1] : ""; }
window.addEventListener("message", (e) => {
  const f = frame();
  if (!f || e.source !== f.contentWindow) return;
  let d = e.data;
  try { if (typeof d === "string") d = JSON.parse(d); } catch (x) { return; }
  if (!d || !d.event) return;
  if ((d.event === "infoDelivery" || d.event === "initialDelivery") && d.info) {
    const i = d.info;
    if (typeof i.currentTime === "number") { yt.t = i.currentTime; yt.seen = Date.now(); }
    if (typeof i.playerState === "number") yt.st = i.playerState;
    if (i.videoData && i.videoData.video_id) { yt.v = i.videoData.video_id; yt.ti = i.videoData.title || yt.ti; }
  } else if (d.event === "onStateChange" && typeof d.info === "number") yt.st = d.info;
  tick();
});

// ---- Durum ----
let me = null;          // giriş yapan kullanıcı
let hosting = false;    // ben DJ miyim
let last = null;        // DJ olarak en son yazdığım
let lastWrite = 0;
let joined = null;      // dinlediğim yayın: { uid, nick, data }
let card = null, api = null, unList = null, unHost = null, unWho = null, sessions = [], whoN = 0;
let whoTimer = 0, beatTimer = 0;

const hostRef = (uid) => doc(db, "listen", uid);
const whoCol = (uid) => collection(db, "listen", uid, "who");

// DJ: oynatıcının durumunu yaz (değişince hemen, değişmese de 40 sn'de bir)
async function publish(force) {
  if (!hosting || !me) return;
  if (frame() && frame().src !== yt.src) { yt.src = frame().src; if (!yt.seen) yt.v = srcId(yt.src) || yt.v; }
  const v = yt.v || srcId(frame() && frame().src);
  if (!v) return;
  const stt = yt.st === 1 || yt.st === 3 ? 1 : yt.st === 2 ? 2 : (last ? last.st : 1);
  const exp = last ? (last.st === 1 ? last.pos + (now() - last.at) / 1000 : last.pos) : 0;
  const pos = yt.seen ? yt.t : exp;
  const changed = !last || v !== last.v || stt !== last.st || Math.abs(pos - exp) > 4;
  const t = Date.now();
  if (!force && !(changed && t - lastWrite > 2000) && t - lastWrite < BEAT) return;
  last = { uid: me.uid, nick: await nick(), v, ti: String(yt.ti || "YouTube").slice(0, 120), pos: Math.max(0, Math.round(pos * 10) / 10), at: now(), st: stt };
  lastWrite = t;
  try { await setDoc(hostRef(me.uid), Object.assign({}, last, { upd: serverTimestamp() })); }
  catch (e) { toast(e && e.code === "permission-denied" ? "Birlikte dinle için Firestore kuralı eksik." : "Yayın güncellenemedi."); stopHost(true); }
}

async function startHost() {
  if (!me) return toast("Önce giriş yap.");
  if (!frame()) return toast("Önce bir şarkı aç.");
  if (joined) leave(true);
  hosting = true; last = null; lastWrite = 0;
  await publish(true);
  if (!hosting) return;
  clearInterval(beatTimer); beatTimer = setInterval(() => publish(false), 5000);
  if (unWho) unWho();
  unWho = onSnapshot(whoCol(me.uid), (s) => { const t = now(); whoN = s.docs.filter((d) => t - ms(d.data().at) < 2 * WHO + 10000).length; render(); }, () => {});
  toast("🎧 Yayın başladı. Arkadaşların Müzik'ten katılabilir.");
  render();
}
async function stopHost(quiet) {
  if (!hosting) return;
  hosting = false; clearInterval(beatTimer);
  if (unWho) { unWho(); unWho = null; } whoN = 0;
  try { await deleteDoc(hostRef(me.uid)); } catch (e) {}
  if (!quiet) toast("Yayın bitti.");
  render();
}

// Dinleyen: DJ'in durumuna uy
function target(d) { return d.st === 1 ? d.pos + (now() - d.at) / 1000 : d.pos; }
function embed(v, s) { return "https://www.youtube-nocookie.com/embed/" + v + "?autoplay=1&playsinline=1&start=" + Math.max(0, Math.floor(s)) + "&enablejsapi=1&origin=" + encodeURIComponent(location.origin); }
let appliedV = "";
function apply(force) {
  if (!joined || !joined.data) return;
  const d = joined.data, s = target(d);
  const f = frame();
  if (!f || force === "reload") { appliedV = d.v; yt.v = d.v; yt.seen = 0; api.play(embed(d.v, s)); if (d.st === 2) setTimeout(() => cmd("pauseVideo"), 1500); return; }
  const curV = yt.v || appliedV;
  if (curV !== d.v) {
    appliedV = d.v;
    // Oynatıcı yanıt veriyorsa şarkıyı içinden değiştir (çalmaya devam eder); vermiyorsa yeniden yükle
    if (Date.now() - yt.seen < 8000) { cmd("loadVideoById", [{ videoId: d.v, startSeconds: Math.floor(s) }]); yt.v = d.v; }
    else { yt.v = d.v; api.play(embed(d.v, s)); }
    if (d.st === 2) setTimeout(() => cmd("pauseVideo"), 1500);
    return;
  }
  if (d.st === 2 && yt.st !== 2) { cmd("pauseVideo"); cmd("seekTo", [d.pos, true]); return; }
  if (d.st === 1 && yt.st === 2) cmd("playVideo");
  if (force || (yt.seen && Date.now() - yt.seen < 5000 && Math.abs(yt.t - s) > DRIFT)) cmd("seekTo", [s, true]);
}
async function join(x) {
  if (!me) return toast("Önce giriş yap.");
  if (hosting) await stopHost(true);
  leave(true);
  joined = { uid: x.uid, nick: x.nick, data: x };
  appliedV = "";
  apply("reload");
  unHost = onSnapshot(hostRef(x.uid), (s) => {
    if (!joined || joined.uid !== x.uid) return;
    if (!s.exists()) { toast("🎧 " + (joined.nick || "DJ") + " yayını bitirdi."); leave(true); return; }
    joined.data = s.data(); joined.nick = joined.data.nick || joined.nick;
    apply(false); render();
  }, () => {});
  const beat = async () => { if (!joined) return; try { await setDoc(doc(db, "listen", x.uid, "who", me.uid), { nick: (await nick()).slice(0, 30), at: serverTimestamp() }); } catch (e) {} };
  beat(); clearInterval(whoTimer); whoTimer = setInterval(beat, WHO);
  toast("🎧 " + (x.nick || "DJ") + " ile dinliyorsun");
  render();
}
function leave(quiet) {
  if (!joined) return;
  const uid = joined.uid;
  joined = null; clearInterval(whoTimer);
  if (unHost) { unHost(); unHost = null; }
  if (me) deleteDoc(doc(db, "listen", uid, "who", me.uid)).catch(() => {});
  if (!quiet) toast("Birlikte dinlemeden ayrıldın.");
  render();
}

// Oynatıcı kapanınca (✕, başka sekme) yayın / dinleme biter
let tickT = 0;
function tick() {
  if (hosting) publish(false);
  if (Date.now() - tickT > 1000) { tickT = Date.now(); render(); }
}
setInterval(() => {
  if (card && !card.isConnected) { unmount(); return; }
  if (!frame()) { if (hosting) stopHost(true); if (joined) leave(true); }
  if (joined) apply(false);
}, 3000);
addEventListener("pagehide", () => { if (hosting && me) deleteDoc(hostRef(me.uid)).catch(() => {}); if (joined && me) deleteDoc(doc(db, "listen", joined.uid, "who", me.uid)).catch(() => {}); });

function toast(m) { if (api && api.toast) api.toast(m); }

// 📣 Açık olan sohbete davet mesajı gönder (uygulamanın kendi gönderme yoluyla: küfür filtresi ve hız sınırı geçerli)
let lastAnn = 0;
function announce() {
  const f = document.getElementById("sf"), inp = document.getElementById("in");
  if (!f || !inp) return toast("Önce bir sohbet aç.");
  if (Date.now() - lastAnn < 60000) return toast("Az önce duyurdun, biraz bekle.");
  const ti = (last && last.ti) || "müzik";
  const room = ((document.getElementById("rt") || {}).textContent || "sohbete").trim();
  const prev = inp.value;
  inp.value = ("🎧 Birlikte dinliyoruz: " + ti + " — Medya → Müzik'ten \"Katıl\"a bas, aynı anda dinleyelim!").slice(0, 380);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  try { if (f.requestSubmit) f.requestSubmit(); else { const b = f.querySelector("button[type=submit]"); if (b) b.click(); } } catch (e) {}
  lastAnn = Date.now();
  // Yazmakta olduğun bir şey varsa geri koy
  setTimeout(() => { if (prev && !inp.value) { inp.value = prev; inp.dispatchEvent(new Event("input", { bubbles: true })); } }, 400);
  toast("📣 " + room + " sohbetine duyuruldu");
}

// ---- Görünüm ----
let sig = "";
function render() {
  if (!card) return;
  // Sadece bir şey değiştiyse yeniden çiz (dokunurken düğme kaybolmasın)
  const t0 = now();
  const k = JSON.stringify([hosting, !!frame(), last && last.ti, whoN, joined && [joined.uid, joined.nick, joined.data && joined.data.ti, joined.data && joined.data.st],
    sessions.filter((x) => x.uid !== (me && me.uid) && t0 - (ms(x.upd) || x.at || 0) < FRESH).map((x) => [x.uid, x.nick, x.ti, x.st])]);
  if (k === sig && card.childNodes.length) return;
  sig = k;
  card.textContent = "";
  const h = E("div", "tg-h"); h.appendChild(E("b", "", "🎧 Birlikte dinle"));
  if (hosting || joined) { const l = E("span", "tg-live"); l.appendChild(E("i")); l.appendChild(document.createTextNode(hosting ? "YAYINDASIN" : "CANLI")); h.appendChild(l); }
  card.appendChild(h);
  const row = E("div", "tg-row");
  const btn = (t, c, fn) => { const b = E("button", c, t); b.type = "button"; b.onclick = fn; row.appendChild(b); return b; };
  if (hosting) {
    const p = E("p", "tg-now"); p.appendChild(document.createTextNode("Çalıyor: ")); p.appendChild(E("em", "", (last && last.ti) || "…"));
    p.appendChild(document.createTextNode(" · 👥 " + whoN + " kişi dinliyor")); card.appendChild(p);
    btn("📣 Sohbete duyur", "", announce);
    btn("⏹ Yayını bitir", "tg-stop", () => stopHost(false));
    card.appendChild(row);
  } else if (joined) {
    const d = joined.data || {};
    const p = E("p", "tg-now"); p.appendChild(document.createTextNode((joined.nick || "DJ") + " ile dinliyorsun: ")); p.appendChild(E("em", "", d.ti || "…"));
    if (d.st === 2) p.appendChild(document.createTextNode(" · ⏸ durdurdu"));
    card.appendChild(p);
    btn("🔄 Eşitle", "", () => { apply("reload"); toast("🔄 Eşitlendi"); });
    btn("🚪 Ayrıl", "tg-stop", () => leave(false));
    card.appendChild(row);
  } else if (frame()) {
    btn("🎧 Arkadaşlarla birlikte dinle", "tg-go", startHost);
    card.appendChild(row);
  } else card.appendChild(E("p", "tg-tip", "Bir şarkı aç, sonra yayını başlat: arkadaşların aynı şarkıyı aynı anda dinlesin."));
  // Şu an dinlenenler
  const t = now();
  const live = sessions.filter((x) => x.uid !== (me && me.uid) && t - (ms(x.upd) || x.at || 0) < FRESH);
  if (live.length) {
    const ls = E("div", "tg-list");
    ls.appendChild(E("p", "tg-tip", "Şu an dinlenenler:"));
    live.forEach((x) => {
      const it = E("div", "tg-it"); it.appendChild(E("span", "tg-av", "🎧"));
      const tx = E("div"); tx.appendChild(E("b", "", x.nick || "Biri")); tx.appendChild(E("span", "", (x.st === 2 ? "⏸ " : "▶ ") + (x.ti || "YouTube")));
      it.appendChild(tx);
      const on = joined && joined.uid === x.uid;
      const b = E("button", on ? "" : "tg-go", on ? "Dinliyorsun" : "Katıl"); b.type = "button"; b.disabled = !!on;
      b.onclick = () => join(x);
      it.appendChild(b); ls.appendChild(it);
    });
    card.appendChild(ls);
  }
}

function unmount() {
  if (hosting) stopHost(true);
  if (joined) leave(true);
  if (unList) { unList(); unList = null; }
  card = null;
}

// medya-tv.js çağırır: kutu + oynatıcıyla konuşma yolları
export function mount(box, a) {
  if (card && card !== box) unmount();
  api = a; frameFn = a.frame;
  me = auth.currentUser;
  card = box; card.className = "tg-card"; sig = "";
  if (!unList) unList = onSnapshot(collection(db, "listen"), (s) => { sessions = s.docs.map((d) => d.data()); render(); }, () => {});
  render();
  return {
    // Kullanıcı kendisi başka şarkı açtı: dinliyorsa ayrıl (DJ ise yayın yeni şarkıyla sürer)
    userPlay() { if (joined) leave(false); setTimeout(render, 300); }
  };
}
