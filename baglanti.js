// 🌐 Çevrimdışı uyarısı: internet gidince ya da çok zayıflayınca üstte uyarı çıkar, gelince "Bağlantı geri geldi" deyip kaybolur.
// Kontrol için yalnızca bu sitenin küçük bir dosyası denenir; Firebase okuması harcamaz.
const PING = "./manifest.webmanifest";
const EVERY = 20000, TIMEOUT = 7000;

const st = document.createElement("style");
st.textContent =
  ".bg-bar{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translate(-50%,-140%);z-index:100002;max-width:calc(100% - 24px);box-sizing:border-box;padding:9px 16px;border-radius:999px;font-size:14px;font-weight:700;line-height:1.3;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.4);transition:transform .25s ease;pointer-events:none}" +
  ".bg-bar.on{transform:translate(-50%,0)}" +
  ".bg-bar.off{background:#c0392b;color:#fff}" +
  ".bg-bar.ok{background:#27ae60;color:#fff}";
document.head.appendChild(st);

let bar = null, down = false, fails = 0, hideT = 0;
function ensure() {
  if (bar && bar.isConnected) return bar;
  bar = document.createElement("div"); bar.className = "bg-bar"; bar.setAttribute("role", "status"); bar.setAttribute("aria-live", "polite");
  document.body.appendChild(bar);
  return bar;
}

function setDown(v, why) {
  if (!document.body) return;
  const b = ensure();
  clearTimeout(hideT);
  if (v) {
    b.className = "bg-bar off on";
    b.textContent = why === "weak" ? "📶 İnternet çok zayıf. Mesajlar geç gidebilir." : "📡 İnternet bağlantısı yok. Mesajlar şu an gitmeyebilir.";
  } else if (down) {
    b.className = "bg-bar ok on";
    b.textContent = "✅ Bağlantı geri geldi";
    hideT = setTimeout(() => { b.className = "bg-bar ok"; }, 2500);
  }
  down = v;
}

async function ping() {
  if (document.hidden) return;
  if (!navigator.onLine) { fails = 2; setDown(true, "off"); return; }
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = setTimeout(() => { try { ctl && ctl.abort(); } catch (e) {} }, TIMEOUT);
  try {
    const r = await fetch(PING + "?ping=" + Date.now(), { method: "HEAD", cache: "no-store", signal: ctl ? ctl.signal : undefined });
    clearTimeout(t);
    if (!r.ok && r.status >= 500) throw new Error("x");
    fails = 0;
    if (down) setDown(false);
  } catch (e) {
    clearTimeout(t);
    fails++;
    if (fails >= 2) setDown(true, navigator.onLine ? "weak" : "off");
  }
}

addEventListener("offline", () => { fails = 2; setDown(true, "off"); });
addEventListener("online", () => { fails = 0; ping(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) ping(); });
setInterval(ping, EVERY);
setTimeout(() => { if (!navigator.onLine) setDown(true, "off"); }, 1500);
