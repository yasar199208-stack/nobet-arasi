// 🧰 Nöbet araçları: ☰ menüde tek düğme, içinde araç kartları (Nöbet defteri, Devir teslim, Devriye, Fener, Sessiz saatler).
// Araçlar ayrı dosyalarda; her biri window.NA_TOOLS listesine kendini ekler. Ortak sayfa ve yardımcılar window.NA_UI'de.
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const BS = "border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:10px 14px;font-size:15px;cursor:pointer";
const IS = "box-sizing:border-box;width:100%;padding:12px;font-size:16px;border-radius:12px;border:1px solid var(--line,#333);background:transparent;color:inherit;font-family:inherit";
window.NA_TOOLS = window.NA_TOOLS || [];

const st = document.createElement("style");
st.textContent =
  ".na-ov{position:fixed;inset:0;z-index:99990;background:var(--bg,#0f1320);color:var(--text,#eee);display:flex;flex-direction:column;font-family:inherit}" +
  ".na-top{display:flex;align-items:center;gap:10px;padding:12px 14px;padding-top:calc(12px + env(safe-area-inset-top,0px));border-bottom:1px solid var(--line,#333)}" +
  ".na-top b{font-size:18px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
  ".na-body{flex:1;overflow:auto;padding:14px 14px calc(28px + env(safe-area-inset-bottom,0px))}" +
  ".na-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}" +
  "@media (min-width:640px){.na-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}" +
  ".na-tile{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-height:118px;box-sizing:border-box;text-align:left;border:1px solid var(--line,#333);background:rgba(127,150,180,.08);color:inherit;border-radius:16px;padding:14px;cursor:pointer;font:inherit}" +
  ".na-tile:active{transform:scale(.97)}" +
  ".na-tile i{font-style:normal;font-size:30px;line-height:1}" +
  ".na-tile b{font-size:16px}" +
  ".na-tile span{font-size:12.5px;color:var(--mute,#8da0b6);line-height:1.35}" +
  ".na-tile em{font-style:normal;font-size:12px;font-weight:700;color:var(--lamp,#f0c24b)}" +
  ".na-h{font-weight:700;font-size:15px;margin:18px 0 8px}" +
  ".na-mute{color:var(--mute,#8da0b6);font-size:13.5px;line-height:1.5}" +
  ".na-card{border:1px solid var(--line,#333);border-radius:14px;padding:12px;margin-bottom:10px}" +
  ".na-row{display:flex;align-items:center;gap:8px}" +
  ".na-pri{background:var(--lamp,#f0c24b)!important;color:#111!important;border-color:var(--lamp,#f0c24b)!important;font-weight:700}" +
  ".na-wa{background:#25d366!important;color:#05300f!important;border:0!important;font-weight:700}" +
  ".na-chip{flex:none;border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:999px;padding:7px 12px;font-size:14px;cursor:pointer}" +
  ".na-chips{display:flex;flex-wrap:wrap;gap:7px}" +
  ".na-sw{position:relative;flex:none;width:52px;height:30px;border-radius:999px;border:1px solid var(--line,#333);background:rgba(127,150,180,.2);cursor:pointer;padding:0}" +
  ".na-sw:after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .15s}" +
  ".na-sw.on{background:var(--lamp,#f0c24b);border-color:var(--lamp,#f0c24b)}" +
  ".na-sw.on:after{left:25px}" +
  ".mpanel .na-mb{font-weight:700}";
document.head.appendChild(st);

function toast(m) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = m; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2800);
}
function nick() { const m = document.getElementById("me"); return String((m && m.textContent) || "").trim(); }
function wa(text, num) {
  window.open((num ? "https://wa.me/" + num : "https://wa.me/") + "?text=" + encodeURIComponent(text), "_blank", "noopener");
}

// Tam ekran sayfa: telefonun geri tuşu da kapatır
const stack = [];
addEventListener("popstate", () => { const p = stack[stack.length - 1]; if (p) p.close(true); });
function page(title, onClose) {
  const ov = E("div"); ov.className = "na-ov";
  const top = E("div"); top.className = "na-top";
  const bk = E("button", BS, "← Geri"); bk.type = "button";
  top.appendChild(bk); top.appendChild(E("b", "", title));
  ov.appendChild(top);
  const body = E("div"); body.className = "na-body"; ov.appendChild(body);
  ov.style.zIndex = String(99990 + stack.length * 2);
  document.body.appendChild(ov);
  let done = false;
  const p = {
    ov: ov, body: body, top: top,
    close(fromPop) {
      if (done) return; done = true;
      const i = stack.indexOf(p); if (i >= 0) stack.splice(i, 1);
      try { ov.remove(); } catch (e) {}
      try { onClose && onClose(); } catch (e) {}
      if (!fromPop) { try { history.back(); } catch (e) {} }
    }
  };
  bk.onclick = () => p.close(false);
  stack.push(p);
  try { history.pushState({ na: stack.length, vdb: 1 }, ""); } catch (e) {}
  return p;
}

function sw(on, onChange) {
  const b = E("button"); b.type = "button"; b.className = "na-sw" + (on ? " on" : ""); b.setAttribute("role", "switch"); b.setAttribute("aria-checked", on ? "true" : "false");
  b.onclick = () => { on = !on; b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false"); onChange(on); };
  return b;
}

window.NA_UI = { E: E, BS: BS, IS: IS, toast: toast, nick: nick, wa: wa, page: page, sw: sw };

// Araçlar sayfası
let hub = null;
function openHub() {
  if (hub) return;
  hub = page("🧰 Nöbet araçları", () => { hub = null; });
  const g = E("div"); g.className = "na-grid";
  hub.body.appendChild(g);
  const draw = () => {
    g.textContent = "";
    const list = window.NA_TOOLS.slice().sort((a, b) => (a.o || 0) - (b.o || 0));
    list.forEach((t) => {
      const b = E("button"); b.type = "button"; b.className = "na-tile";
      b.appendChild(E("i", "", t.ic)); b.appendChild(E("b", "", t.n)); b.appendChild(E("span", "", t.d));
      let s = ""; try { s = t.status ? t.status() : ""; } catch (e) {}
      if (s) b.appendChild(E("em", "", s));
      b.onclick = () => { try { t.open(); } catch (e) { toast("Araç açılamadı."); } };
      g.appendChild(b);
    });
    if (!list.length) g.appendChild(E("div", "grid-column:1/-1", "Araçlar yükleniyor…"));
  };
  draw();
  const iv = setInterval(() => { if (!hub) { clearInterval(iv); return; } if (stack[stack.length - 1] === hub) draw(); }, 3000);
  hub.body.appendChild(E("p", "margin-top:16px", "Bu araçlardaki her şey yalnızca bu telefonda saklanır. Göndermek istediğinde WhatsApp ile sen gönderirsin.")).className = "na-mute";
}

// ☰ menüye "🧰 Nöbet araçları" düğmesi (Davet ve Yazı boyutu düğmelerinin altına)
let btn = null;
function place() {
  const panel = document.querySelector(".mpanel");
  if (!panel) return;
  if (!btn) { btn = E("button", "", "🧰 Nöbet araçları"); btn.type = "button"; btn.className = "na-mb"; btn.dataset.na = "1"; btn.onclick = () => setTimeout(openHub, 30); }
  const ref = panel.querySelector("[data-yb]") || panel.querySelector("[data-dv]") || panel.querySelector(".du-sep");
  if (ref) { if (ref.nextSibling !== btn) panel.insertBefore(btn, ref.nextSibling); }
  else if (btn.parentNode !== panel) panel.appendChild(btn);
}
setInterval(place, 900);
place();
