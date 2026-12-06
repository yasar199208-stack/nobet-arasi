// 📢 Siren ve flaş (🧰 Nöbet araçları içinde): tehlike anında dikkat çekmek ya da caydırmak için.
// Telefon yüksek sesle siren çalar, ekran kırmızı-beyaz yanıp söner, fener (varsa) çakar, telefon titrer.
// Üç mod: siren + ışık, sadece ışık (sessiz), sadece ses. Ekran açık kalır. Durdurmak için büyük DURDUR düğmesi.
// Hiçbir şey kaydedilmez ve gönderilmez.
const st = document.createElement("style");
st.textContent =
  ".sr-big{display:block;width:210px;height:210px;margin:18px auto 10px;border-radius:50%;border:0;cursor:pointer;font-size:24px;font-weight:900;color:#fff;line-height:1.25;" +
  "background:radial-gradient(circle at 35% 30%,#ff6b6b,#c62828 70%);box-shadow:0 0 0 8px rgba(229,57,53,.25),0 18px 40px rgba(229,57,53,.45)}" +
  ".sr-big b{display:block;font-size:64px;line-height:1;margin-bottom:6px}" +
  ".sr-modes{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(127,150,180,.13);margin:6px 0 10px}.sr-modes button{flex:1;border:0!important;background:none!important;color:inherit!important;padding:10px 4px!important;border-radius:10px!important;font-weight:700;font-size:14px;opacity:.75}" +
  ".sr-modes button.on{opacity:1;background:#e53935!important;color:#fff!important}" +
  ".sr-ov{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;background:#e00;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}" +
  ".sr-ov.w{background:#fff;color:#c00}.sr-ov.dark{background:#000;color:#fff}" +
  ".sr-ov h1{margin:0;font-size:46px;font-weight:900;letter-spacing:2px;text-align:center}" +
  ".sr-ov button{border:0;border-radius:22px;padding:22px 46px;font-size:26px;font-weight:900;background:#111;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.45)}" +
  ".sr-ov small{font-size:15px;font-weight:700;opacity:.85;text-align:center;padding:0 20px}";
document.head.appendChild(st);

// ---- Ses: iki tonlu yükselip alçalan siren ----
let ac = null, nodes = null;
function sirenOn() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    const g = ac.createGain(); g.gain.value = 0.9; g.connect(out);
    const o1 = ac.createOscillator(), o2 = ac.createOscillator();
    o1.type = "sawtooth"; o2.type = "square";
    // LFO: frekansı 650 ↔ 1550 Hz arasında gezdirir (≈1,3 sn)
    const lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.type = "triangle"; lfo.frequency.value = 0.75; lg.gain.value = 450;
    lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    o1.frequency.value = 1100; o2.frequency.value = 1100;
    const g2 = ac.createGain(); g2.gain.value = 0.35; o2.connect(g2); g2.connect(g);
    o1.connect(g);
    o1.start(); o2.start(); lfo.start();
    nodes = [o1, o2, lfo, g, out];
  } catch (e) {}
}
function sirenOff() {
  if (!nodes) return;
  nodes.forEach((n) => { try { if (n.stop) n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
  nodes = null;
}

// ---- Fener (arka kamera ışığı) ----
let fl = null;
async function torchStart() {
  if (fl) return !!fl.ok;
  fl = { ok: false };
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    const t = s.getVideoTracks()[0];
    const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.srcObject = s;
    v.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none"; document.body.appendChild(v);
    try { await v.play(); } catch (e) {}
    const caps = t.getCapabilities ? t.getCapabilities() : {};
    fl = { ok: !!caps.torch, s, t, v };
    if (!fl.ok) torchStop();
    return fl && fl.ok;
  } catch (e) { fl = null; return false; }
}
function torch(on) { if (fl && fl.ok) fl.t.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {}); }
function torchStop() {
  if (!fl) return;
  try { if (fl.t) fl.t.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {}); } catch (e) {}
  try { if (fl.s) fl.s.getTracks().forEach((x) => x.stop()); } catch (e) {}
  try { if (fl.v) fl.v.remove(); } catch (e) {}
  fl = null;
}

// ---- Çalıştır / durdur ----
let ov = null, blinkT = 0, vibT = 0, lock = null;
async function start(mode) {
  if (ov) return;
  const snd = mode !== "l", light = mode !== "s";
  ov = document.createElement("div"); ov.className = "sr-ov" + (light ? "" : " dark");
  const h = document.createElement("h1"); h.textContent = snd ? "🚨 DİKKAT 🚨" : "🚨";
  const b = document.createElement("button"); b.type = "button"; b.textContent = "⏹ DURDUR";
  const s = document.createElement("small"); s.textContent = snd ? "Sesi sonuna kadar açmak için telefonun ses tuşuna bas." : "Sessiz mod: sadece ışık.";
  ov.appendChild(h); ov.appendChild(b); ov.appendChild(s);
  b.onclick = (e) => { e.stopPropagation(); stop(); };
  document.body.appendChild(ov);
  try { if (navigator.wakeLock) lock = await navigator.wakeLock.request("screen"); } catch (e) {}
  if (snd) sirenOn();
  const hasT = light ? await torchStart() : false;
  if (!ov) { torchStop(); return; }
  let k = 0;
  blinkT = setInterval(() => {
    k++;
    if (light && ov) ov.classList.toggle("w", k % 2 === 1);
    if (hasT) torch(k % 2 === 1);
  }, 220); // saniyede 3'ten az yanıp sönme (ışığa duyarlı kişiler için daha güvenli)
  const vib = () => { try { navigator.vibrate && navigator.vibrate([500, 150, 500, 150, 500]); } catch (e) {} };
  vib(); vibT = setInterval(vib, 2000);
}
function stop() {
  clearInterval(blinkT); clearInterval(vibT); blinkT = vibT = 0;
  try { navigator.vibrate && navigator.vibrate(0); } catch (e) {}
  sirenOff(); torchStop();
  try { if (lock) lock.release(); } catch (e) {} lock = null;
  if (ov) { ov.remove(); ov = null; }
}
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (blinkT) torch(false); } });

// ---- Sayfa ----
function openSiren() {
  const U = window.NA_UI; if (!U) return;
  const { E } = U;
  let mode = "a";
  const P = U.page("📢 Siren ve flaş", stop);
  const b = P.body;
  const modes = E("div"); modes.className = "sr-modes"; b.appendChild(modes);
  const M = [["a", "🔊 Siren + ışık"], ["l", "🔦 Sadece ışık"], ["s", "🔊 Sadece ses"]];
  const drawM = () => {
    modes.textContent = "";
    M.forEach((m) => { const x = E("button", "", m[1]); x.type = "button"; if (m[0] === mode) x.className = "on"; x.onclick = () => { mode = m[0]; drawM(); }; modes.appendChild(x); });
  };
  drawM();
  const big = E("button"); big.type = "button"; big.className = "sr-big";
  big.appendChild(E("b", "", "📢")); big.appendChild(document.createTextNode("BAŞLAT"));
  big.onclick = () => start(mode);
  b.appendChild(big);
  const tip = E("p", "margin-top:10px"); tip.className = "na-mute";
  tip.textContent = "Tehlike anında dikkat çekmek ya da birini caydırmak için. Telefonun sesini sonuna kadar aç. Fener ışığı her telefonda çalışmayabilir; çalışmazsa ekran yanıp söner. Yardım çağırmak için ☰ menüdeki 🆘 Acil durum düğmesini kullan.";
  b.appendChild(tip);
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "siren", o: 0.95, ic: "📢", n: "Siren ve flaş", d: "Tehlike anında yüksek ses ve ışık", open: openSiren });
