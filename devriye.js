// ⏱️ Devriye zamanlayıcı, 🔦 Fener ve 🌙 Sessiz saatler (🧰 Nöbet araçları içinde). Ayarlar yalnızca bu telefonda saklanır.
const RK = "na_devriye_v1", QK = "na_sessiz_v1";
const p2 = (n) => String(n).padStart(2, "0");
const hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes());
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const U = () => window.NA_UI;

/* ---------- ⏱️ Devriye zamanlayıcı ---------- */
function R() {
  const r = ld(RK, null) || {};
  r.every = [15, 30, 45, 60, 90, 120].indexOf(r.every) >= 0 ? r.every : 60;
  r.rounds = Array.isArray(r.rounds) ? r.rounds.filter((x) => x > Date.now() - 2 * 86400000) : [];
  r.log = r.log !== false; r.wake = r.wake !== false;
  if (r.on && r.next && r.next < Date.now() - 6 * 3600000) r.on = false;   // çok eskide kalmış devriye kendiliğinden kapansın
  return r;
}
let S = R();
const saveR = () => sv(RK, S);

let ac = null;
function audio() {
  try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) {}
  return ac;
}
function beep() {
  const a = audio(); if (!a) return;
  try {
    const t0 = a.currentTime + 0.02;
    [0, 0.25, 0.5, 0.9, 1.15, 1.4].forEach((d, i) => {
      const o = a.createOscillator(), g = a.createGain(), t = t0 + d;
      o.type = "square"; o.frequency.setValueAtTime(i % 3 === 2 ? 1568 : 1175, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.25);
    });
  } catch (e) {}
}

let lock = null;
async function wake(want) {
  try {
    if (want && S.on && S.wake && !document.hidden && navigator.wakeLock) { if (!lock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } }
    else if (lock) { const l = lock; lock = null; await l.release(); }
  } catch (e) { lock = null; }
}
document.addEventListener("visibilitychange", () => { wake(true); if (!document.hidden) tick(); });

function notify(body) {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted" || !navigator.serviceWorker) return;
    navigator.serviceWorker.ready.then((reg) => reg.showNotification("⏰ Tur zamanı!", { body: body, icon: "icon-192.png", badge: "icon-192.png", tag: "na-devriye", renotify: true, vibrate: [400, 150, 400, 150, 400] })).catch(() => {});
  } catch (e) {}
}

let alertEl = null, alertIv = 0;
function stopAlert() { clearInterval(alertIv); alertIv = 0; if (alertEl) { try { alertEl.remove(); } catch (e) {} alertEl = null; } try { navigator.vibrate && navigator.vibrate(0); } catch (e) {} }
function roundDone(at) {
  at = at || Date.now();
  S.rounds.push(at); S.next = Date.now() + S.every * 60000; saveR();
  if (S.log && window.NA_DEFTER_ADD) window.NA_DEFTER_ADD("✅ Tur tamamlandı (" + todayCount() + ". tur)", at);
}
function todayCount() { const d = new Date(); d.setHours(0, 0, 0, 0); return S.rounds.filter((x) => x >= d.getTime()).length; }
function showAlert() {
  if (alertEl) return;
  const E = U() ? U().E : null; if (!E) return;
  const late = Math.floor((Date.now() - S.next) / 60000);
  const ov = E("div", "position:fixed;inset:0;z-index:100050;background:rgba(10,12,20,.94);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center");
  ov.appendChild(E("div", "font-size:64px;line-height:1", "⏰"));
  ov.appendChild(E("div", "font-size:28px;font-weight:800", "Tur zamanı!"));
  ov.appendChild(E("div", "font-size:15px;opacity:.8", late >= 2 ? late + " dakika gecikti" : "Her " + S.every + " dakikada bir tur"));
  const B = "width:100%;max-width:340px;border-radius:14px;padding:15px;font-size:17px;cursor:pointer;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff";
  const ok = E("button", B + ";background:#27ae60;border:0;font-weight:800", "✅ Turu attım"); ok.type = "button";
  ok.onclick = () => { roundDone(); stopAlert(); U().toast("Tur kaydedildi. Sıradaki tur " + hm(new Date(S.next)) + "'de."); };
  const sn = E("button", B, "⏰ 5 dakika ertele"); sn.type = "button";
  sn.onclick = () => { S.next = Date.now() + 5 * 60000; saveR(); stopAlert(); };
  const st = E("button", B + ";font-size:15px;opacity:.85", "⏹ Devriyeyi bitir"); st.type = "button";
  st.onclick = () => { S.on = false; saveR(); stopAlert(); wake(false); };
  ov.appendChild(ok); ov.appendChild(sn); ov.appendChild(st);
  document.body.appendChild(ov);
  alertEl = ov;
  let n = 0;
  const ring = () => { if (n++ > 20) { clearInterval(alertIv); return; } beep(); try { navigator.vibrate && navigator.vibrate([400, 150, 400, 150, 400]); } catch (e) {} };
  ring(); alertIv = setInterval(ring, 3000);
  notify(late >= 2 ? late + " dakika gecikti. Turu attıysan uygulamaya dokun." : "Turunu at, sonra uygulamada “Turu attım”a dokun.");
}
function tick() {
  if (!S.on || !S.next) return;
  if (Date.now() >= S.next) showAlert();
}
setInterval(tick, 1000);

function openDevriye() {
  const u = U(), E = u.E, P = u.page("⏱️ Devriye zamanlayıcı", () => { clearInterval(iv); });
  const b = P.body;
  const big = E("div", "text-align:center;margin:8px 0 4px"); b.appendChild(big);
  const cd = E("div", "font-size:56px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.1"); big.appendChild(cd);
  const sub = E("div", "font-size:14px;color:var(--mute,#8da0b6);margin-top:4px"); big.appendChild(sub);
  const ctl = E("div"); b.appendChild(ctl);
  const rest = E("div"); b.appendChild(rest);

  function upd() {
    if (S.on && S.next) {
      const ms = Math.max(0, S.next - Date.now()), m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60;
      cd.textContent = p2(m) + ":" + p2(s);
      sub.textContent = "Sıradaki tur " + hm(new Date(S.next)) + " · bugün " + todayCount() + " tur";
    } else { cd.textContent = "--:--"; sub.textContent = "Devriye kapalı · bugün " + todayCount() + " tur"; }
  }
  const iv = setInterval(upd, 1000);

  function draw() {
    ctl.textContent = ""; rest.textContent = "";
    ctl.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", "Kaç dakikada bir tur?"));
    const ch = E("div"); ch.className = "na-chips";
    [15, 30, 45, 60, 90, 120].forEach((m) => {
      const c = E("button", "", m < 60 ? m + " dk" : m === 60 ? "1 saat" : m === 90 ? "1,5 saat" : "2 saat"); c.type = "button"; c.className = "na-chip";
      if (S.every === m) { c.style.borderColor = "var(--lamp,#f0c24b)"; c.style.fontWeight = "700"; c.style.background = "rgba(240,194,75,.12)"; }
      c.onclick = () => { S.every = m; if (S.on) S.next = Date.now() + m * 60000; saveR(); draw(); upd(); };
      ch.appendChild(c);
    });
    ctl.appendChild(ch);
    const go = E("button", u.BS + ";width:100%;margin-top:16px;padding:14px;font-size:17px", S.on ? "⏹ Devriyeyi durdur" : "▶️ Devriyeyi başlat"); go.type = "button";
    if (!S.on) go.className = "na-pri";
    go.onclick = async () => {
      audio();
      if (S.on) { S.on = false; saveR(); stopAlert(); wake(false); }
      else {
        S.on = true; S.next = Date.now() + S.every * 60000; saveR();
        wake(true);
        u.toast("Devriye başladı. İlk tur " + hm(new Date(S.next)) + "'de.");
        draw(); upd();
        try { if ("Notification" in window && Notification.permission === "default") await Notification.requestPermission(); } catch (e) {}
        return;
      }
      draw(); upd();
    };
    ctl.appendChild(go);
    const now = E("button", u.BS + ";width:100%;margin-top:8px;padding:12px", "✅ Turu şimdi attım"); now.type = "button";
    now.onclick = () => { audio(); if (!S.on) { S.on = true; wake(true); } roundDone(); stopAlert(); u.toast("Tur kaydedildi. Sıradaki tur " + hm(new Date(S.next)) + "'de."); draw(); upd(); };
    ctl.appendChild(now);

    const t1 = E("div"); t1.className = "na-row"; t1.style.cssText = "justify-content:space-between;margin-top:18px";
    t1.appendChild(E("span", "font-size:14.5px", "📒 Turları nöbet defterine yaz"));
    t1.appendChild(u.sw(S.log, (v) => { S.log = v; saveR(); }));
    rest.appendChild(t1);
    const t2 = E("div"); t2.className = "na-row"; t2.style.cssText = "justify-content:space-between;margin-top:12px";
    t2.appendChild(E("span", "font-size:14.5px", "📱 Devriye sırasında ekran kapanmasın"));
    t2.appendChild(u.sw(S.wake, (v) => { S.wake = v; saveR(); wake(v); }));
    rest.appendChild(t2);

    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const today = S.rounds.filter((x) => x >= d0.getTime()).sort((a, c) => c - a);
    rest.appendChild(E("div", "font-weight:700;font-size:15px;margin:20px 0 8px", "Bugünkü turlar"));
    if (!today.length) rest.appendChild(E("div", "font-size:14px;color:var(--mute,#8da0b6)", "Bugün henüz tur kaydı yok."));
    else rest.appendChild(E("div", "font-size:15px;line-height:1.8", today.map((x, i) => "✅ " + hm(new Date(x)) + "  (" + (today.length - i) + ". tur)").join("\n"))).style.whiteSpace = "pre-line";
    const n = E("p", "margin-top:18px"); n.className = "na-mute";
    n.textContent = "Önemli: Uyarı, uygulama açıkken kesin çalar. Uygulama arka plandayken telefon bir süre sonra uygulamayı uyutabilir ve uyarı gecikebilir. En güvenlisi devriye boyunca uygulamayı açık bırakmak (“ekran kapanmasın” açık). Bildirim izni verirsen uyarı, kilit ekranında da bildirim olarak görünür.";
    rest.appendChild(n);
  }
  draw(); upd();
}

/* ---------- 🔦 Fener ---------- */
let fl = { stream: null, track: null, on: false, blink: 0 };
async function torch(v) {
  if (!fl.track) return false;
  try { await fl.track.applyConstraints({ advanced: [{ torch: v }] }); fl.on = v; return true; } catch (e) { return false; }
}
async function torchStart() {
  if (fl.track) return torch(true);
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
  try {
    fl.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    fl.track = fl.stream.getVideoTracks()[0];
    const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.srcObject = fl.stream; v.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none"; document.body.appendChild(v); fl.vid = v;
    try { await v.play(); } catch (e) {}
    const caps = fl.track.getCapabilities ? fl.track.getCapabilities() : {};
    if (!caps.torch) { torchStop(); return false; }
    return torch(true);
  } catch (e) { torchStop(); return false; }
}
function torchStop() {
  clearInterval(fl.blink); fl.blink = 0;
  try { if (fl.track) fl.track.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {}); } catch (e) {}
  try { if (fl.stream) fl.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
  try { if (fl.vid) fl.vid.remove(); } catch (e) {}
  fl = { stream: null, track: null, on: false, blink: 0 };
}

function openFener() {
  const u = U(), E = u.E;
  let screen = null;
  const P = u.page("🔦 Fener", () => { torchStop(); if (screen) screen.remove(); });
  const b = P.body;
  const big = E("button", "display:block;margin:20px auto 10px;width:190px;height:190px;border-radius:50%;border:3px solid var(--line,#333);background:rgba(127,150,180,.1);color:inherit;font-size:64px;cursor:pointer", "🔦"); big.type = "button";
  const info = E("div", "text-align:center;font-size:16px;font-weight:700;min-height:22px", "Açmak için dokun");
  const msg = E("p", "text-align:center;margin-top:8px"); msg.className = "na-mute";
  b.appendChild(big); b.appendChild(info); b.appendChild(msg);
  const paint = () => {
    big.style.background = fl.on || fl.blink ? "var(--lamp,#f0c24b)" : "rgba(127,150,180,.1)";
    big.style.boxShadow = fl.on || fl.blink ? "0 0 60px rgba(240,194,75,.7)" : "none";
    info.textContent = fl.blink ? "🆘 Yanıp sönüyor" : fl.on ? "Fener açık" : "Açmak için dokun";
  };
  let busy = false;
  big.onclick = async () => {
    if (busy) return; busy = true;
    if (fl.blink) { clearInterval(fl.blink); fl.blink = 0; await torch(false); }
    else if (fl.on) await torch(false);
    else {
      info.textContent = "Açılıyor…";
      const ok = await torchStart();
      if (!ok) msg.textContent = "Bu telefonda fener uygulamanın içinden açılamıyor (kamera izni verilmedi ya da telefon desteklemiyor). Aşağıdaki “Ekran feneri”ni kullanabilir ya da telefonun hızlı ayarlarındaki feneri açabilirsin.";
      else msg.textContent = "İlk açılışta kamera izni istenir; fener kamera ışığını kullanır, fotoğraf çekilmez.";
    }
    busy = false; paint();
  };
  const sos = E("button", u.BS + ";width:100%;margin-top:16px;padding:13px", "🆘 Yanıp sönsün (SOS ışığı)"); sos.type = "button";
  sos.onclick = async () => {
    if (fl.blink) { clearInterval(fl.blink); fl.blink = 0; await torch(false); paint(); return; }
    if (!(await torchStart())) { msg.textContent = "Bu telefonda fener uygulamanın içinden açılamıyor. “Ekran feneri”ni kullanabilirsin."; paint(); return; }
    const pat = [1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0];
    let i = 0; fl.blink = setInterval(() => { torch(!!pat[i++ % pat.length]); }, 220);
    paint();
  };
  b.appendChild(sos);
  const scr = E("button", u.BS + ";width:100%;margin-top:8px;padding:13px", "⬜ Ekran feneri (ekranı beyaz yap)"); scr.type = "button";
  scr.onclick = () => {
    screen = E("div", "position:fixed;inset:0;z-index:100060;background:#fff;color:#999;display:flex;align-items:flex-end;justify-content:center;padding-bottom:40px;font-size:15px", "Kapatmak için dokun");
    screen.onclick = () => { screen.remove(); screen = null; };
    document.body.appendChild(screen);
  };
  b.appendChild(scr);
}

/* ---------- 🌙 Sessiz saatler ---------- */
function Q() { const q = ld(QK, null) || {}; q.s = /^\d\d:\d\d$/.test(q.s) ? q.s : "08:00"; q.e = /^\d\d:\d\d$/.test(q.e) ? q.e : "16:00"; q.on = !!q.on; return q; }
const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
function inQuiet(q) {
  const d = new Date(), n = d.getHours() * 60 + d.getMinutes(), s = mins(q.s), e = mins(q.e);
  if (s === e) return false;
  return s < e ? n >= s && n < e : n >= s || n < e;
}
const sndOn = () => { try { return localStorage.getItem("snd") !== "0"; } catch (e) { return true; } };
let qPrev = null;
function qTick() {
  const q = Q(), want = q.on && inQuiet(q), btn = document.getElementById("snd");
  if (!btn) return;
  let auto = false; try { auto = localStorage.getItem("na_sessiz_auto") === "1"; } catch (e) {}
  if (want && qPrev !== true) {
    if (sndOn()) { btn.click(); try { localStorage.setItem("na_sessiz_auto", "1"); } catch (e) {} if (U()) U().toast("🌙 Sessiz saatler başladı, mesaj sesi kapatıldı."); }
    qPrev = true;
  } else if (!want && qPrev !== false) {
    if (auto && !sndOn()) { btn.click(); if (U()) U().toast("🔔 Sessiz saatler bitti, mesaj sesi açıldı."); }
    try { localStorage.removeItem("na_sessiz_auto"); } catch (e) {}
    qPrev = false;
  }
}
setInterval(qTick, 20000);
setTimeout(qTick, 3000);

function openSessiz() {
  const u = U(), E = u.E, P = u.page("🌙 Sessiz saatler");
  const b = P.body;
  let q = Q();
  const save = () => { sv(QK, q); qTick(); stat(); };
  const r1 = E("div"); r1.className = "na-row"; r1.style.cssText = "justify-content:space-between;margin:6px 0 14px";
  r1.appendChild(E("b", "font-size:16px", "Sessiz saatler"));
  const swb = u.sw(q.on, (v) => { q.on = v; save(); });
  r1.appendChild(swb);
  b.appendChild(r1);
  const p = E("p", "", "Bu saatler arasında mesaj sesi kendiliğinden kapanır, saat bitince yeniden açılır. Gece nöbetinden sonra uyurken işe yarar."); p.className = "na-mute"; b.appendChild(p);
  const tr = E("div"); tr.className = "na-row"; tr.style.cssText = "gap:12px;margin-top:14px";
  const ins = {};
  const mk = (lab, key) => {
    const w = E("label", "flex:1;display:flex;flex-direction:column;gap:6px;font-size:14px;color:var(--mute,#8da0b6)", lab);
    const i = E("input", u.IS); i.type = "time"; i.value = q[key]; ins[key] = i;
    i.onchange = () => { if (/^\d\d:\d\d$/.test(i.value)) { q[key] = i.value; save(); } };
    w.appendChild(i); return w;
  };
  tr.appendChild(mk("Başlangıç", "s")); tr.appendChild(mk("Bitiş", "e"));
  b.appendChild(tr);
  b.appendChild(E("div", "font-weight:700;font-size:15px;margin:18px 0 8px", "Hazır ayarlar"));
  const ch = E("div"); ch.className = "na-chips";
  [["☀️ Gece nöbeti sonrası", "08:00", "16:00"], ["🌙 Gece uykusu", "23:00", "07:00"], ["🌆 Gündüz nöbeti sonrası", "21:00", "06:00"]].forEach((x) => {
    const c = E("button", "", x[0] + " (" + x[1] + "–" + x[2] + ")"); c.type = "button"; c.className = "na-chip";
    c.onclick = () => {
      q.s = x[1]; q.e = x[2]; ins.s.value = x[1]; ins.e.value = x[2];
      if (!q.on) swb.click(); else save();
      u.toast("Sessiz saatler: " + x[1] + "–" + x[2]);
    };
    ch.appendChild(c);
  });
  b.appendChild(ch);
  const sbox = E("div", "margin-top:18px"); sbox.className = "na-card"; b.appendChild(sbox);
  function stat() { sbox.textContent = !q.on ? "Kapalı." : inQuiet(q) ? "🌙 Şu an sessiz saatlerdesin (" + q.s + "–" + q.e + "). Mesaj sesi kapalı." : "Açık: " + q.s + "–" + q.e + " arası mesaj sesi kapanacak."; }
  stat();
  const n = E("p", "margin-top:14px"); n.className = "na-mute";
  n.textContent = "Not: Bu ayar uygulamanın içindeki mesaj sesini kapatır. Uygulama kapalıyken gelen telefon bildirimlerini susturmak için telefonun “Rahatsız etmeyin” özelliğini kullan.";
  b.appendChild(n);
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push(
  { id: "devriye", o: 3, ic: "⏱️", n: "Devriye", d: "Tur zamanı gelince uyarır", open: openDevriye,
    status: () => (S.on && S.next ? "Sıradaki tur " + hm(new Date(S.next)) : todayCount() ? "Bugün " + todayCount() + " tur" : "") },
  { id: "fener", o: 4, ic: "🔦", n: "Fener", d: "Flaşı yak, SOS ışığı", open: openFener, status: () => (fl.on || fl.blink ? "Açık" : "") },
  { id: "sessiz", o: 5, ic: "🌙", n: "Sessiz saatler", d: "Uyurken mesaj sesi kapansın", open: openSessiz,
    status: () => { const q = Q(); return q.on ? (inQuiet(q) ? "Şu an sessiz" : q.s + "–" + q.e) : ""; } }
);
