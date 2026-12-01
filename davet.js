// 🚪 Davet bağlantısı: ☰ menüden arkadaşına "Nöbet Arası'na katıl" linki gönder (WhatsApp, diğer uygulamalar, kopyala).
// Link ile gelen kişiye bir kez "… seni davet etti, hoş geldin" kartı gösterilir. Hiçbir şey sunucuya yazılmaz.
const SITE = "https://yasar199208-stack.github.io/nobet-arasi/";
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const BS = "display:block;width:100%;box-sizing:border-box;border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:12px 14px;font-size:16px;cursor:pointer;margin-top:10px;text-align:center";
const clean = (s) => String(s || "").replace(/[<>"'&\n\r\t]/g, "").trim().slice(0, 24);

const st = document.createElement("style");
st.textContent =
  ".dv-sb{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}" +
  ".dv-sh{width:100%;max-width:560px;max-height:88%;overflow:auto;box-sizing:border-box;background:var(--panel,#18273b);color:var(--text,#eee);border-top:3px solid var(--lamp,#f0c24b);border-radius:20px 20px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px))}" +
  ".dv-sh h3{margin:0 0 6px;font-size:19px}" +
  ".dv-sh p{margin:0 0 4px;color:var(--mute,#8da0b6);font-size:14px;line-height:1.5}" +
  ".dv-pre{margin:12px 0 2px;padding:12px;border-radius:12px;background:rgba(127,150,180,.12);font-size:14px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}" +
  ".dv-sh .dv-wa{background:#25d366;color:#05300f;border:0;font-weight:700}" +
  ".dv-wel{position:fixed;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top,0px));z-index:100001;max-width:520px;margin:0 auto;background:var(--panel,#18273b);color:var(--text,#eee);border:1px solid var(--lamp,#f0c24b);border-radius:16px;padding:14px 46px 14px 14px;box-shadow:0 10px 30px rgba(0,0,0,.45);font-size:15px;line-height:1.5}" +
  ".dv-wel b{display:block;font-size:17px;margin-bottom:2px}" +
  ".dv-wel button{position:absolute;right:8px;top:8px;width:32px;height:32px;border-radius:50%;border:1px solid var(--line,#333);background:transparent;color:inherit;font-size:14px;cursor:pointer}";
document.head.appendChild(st);

function myNick() { const m = document.getElementById("me"); return clean(m && m.textContent); }
function link() { const n = myNick(); return SITE + (n ? "?davet=" + encodeURIComponent(n) : ""); }
function text() {
  const n = myNick();
  return "Selam! 👋 Özel güvenlik görevlileri için sohbet uygulaması Nöbet Arası'nı kullanıyorum. Nöbetteki meslektaşlarla sohbet, vardiya takvimi, sesli oda… Sen de katıl" + (n ? ", beni “" + n + "” adıyla bulabilirsin" : "") + ":\n" + link();
}

function toast(m) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = m; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3000);
}

async function copy(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch (e) {}
  try {
    const ta = E("textarea", "position:fixed;left:-9999px;top:0"); ta.value = s; document.body.appendChild(ta);
    ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch (e) { return false; }
}

let sheet = null;
function closeSheet() { if (sheet) { try { sheet.remove(); } catch (e) {} sheet = null; } }
function openSheet() {
  closeSheet();
  const sb = E("div"); sb.className = "dv-sb";
  const sh = E("div"); sh.className = "dv-sh";
  sh.appendChild(E("h3", "", "🚪 Arkadaşını davet et"));
  sh.appendChild(E("p", "", "Nöbetteki meslektaşlarına davet linki gönder. Linke dokunan kişi uygulamaya gelir ve seni kimin davet ettiğini görür."));
  const pre = E("div", "", text()); pre.className = "dv-pre"; sh.appendChild(pre);
  const wa = E("button", BS, "💬 WhatsApp'tan gönder"); wa.type = "button"; wa.className = "dv-wa";
  wa.onclick = () => { window.open("https://wa.me/?text=" + encodeURIComponent(text()), "_blank", "noopener"); };
  sh.appendChild(wa);
  if (navigator.share) {
    const sb2 = E("button", BS, "📤 Başka uygulamayla paylaş"); sb2.type = "button";
    sb2.onclick = async () => { try { await navigator.share({ title: "Nöbet Arası", text: text() }); } catch (e) {} };
    sh.appendChild(sb2);
  }
  const cp = E("button", BS, "📋 Linki kopyala"); cp.type = "button";
  cp.onclick = async () => { const ok = await copy(text()); cp.textContent = ok ? "✅ Kopyalandı" : "Kopyalanamadı, yazıyı basılı tutup kopyala"; setTimeout(() => { cp.textContent = "📋 Linki kopyala"; }, 2500); };
  sh.appendChild(cp);
  const cl = E("button", BS, "Kapat"); cl.type = "button"; cl.onclick = closeSheet; sh.appendChild(cl);
  sb.appendChild(sh);
  sb.onclick = (e) => { if (e.target === sb) closeSheet(); };
  document.body.appendChild(sb);
  sheet = sb;
}

// ☰ menüye "🚪 Arkadaşını davet et" düğmesi (üst grubun hemen altına)
let btn = null;
function place() {
  const panel = document.querySelector(".mpanel");
  if (!panel) return;
  if (!btn) {
    btn = E("button", "", "🚪 Arkadaşını davet et"); btn.type = "button"; btn.dataset.dv = "1";
    btn.onclick = () => { setTimeout(openSheet, 30); };
  }
  const sep = panel.querySelector(".du-sep");
  if (sep) { if (sep.nextSibling !== btn) panel.insertBefore(btn, sep.nextSibling); }
  else if (btn.parentNode !== panel) panel.appendChild(btn);
}
setInterval(place, 900);
place();

// Davet linkiyle gelindiyse: bir kez hoş geldin kartı
(function welcome() {
  let by = "";
  try { by = clean(new URLSearchParams(location.search).get("davet")); } catch (e) {}
  if (!by) return;
  try { const u = new URL(location.href); u.searchParams.delete("davet"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (e) {}
  try { if (localStorage.getItem("na_davet_by")) return; localStorage.setItem("na_davet_by", by); } catch (e) {}
  const show = () => {
    const w = E("div"); w.className = "dv-wel";
    w.appendChild(E("b", "", "👋 Hoş geldin!"));
    w.appendChild(document.createTextNode("“" + by + "” seni Nöbet Arası'na davet etti. Giriş yaptıktan sonra Arkadaşlar bölümünden onu bulabilirsin."));
    const x = E("button", "", "✕"); x.type = "button"; x.setAttribute("aria-label", "Kapat"); x.onclick = () => w.remove();
    w.appendChild(x);
    document.body.appendChild(w);
    setTimeout(() => { try { w.remove(); } catch (e) {} }, 15000);
  };
  if (document.body) setTimeout(show, 1200); else addEventListener("DOMContentLoaded", () => setTimeout(show, 1200));
})();
