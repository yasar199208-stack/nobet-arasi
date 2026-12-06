// 🧰 Nöbet araçları: ☰ menüde tek düğme, içinde gruplara ayrılmış araç kartları; kullanılmayanlar gizlenebilir.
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
  ".na-pri{background:var(--lamp,#f0c24b)!important;color:var(--lamp-ink,#111)!important;border-color:var(--lamp,#f0c24b)!important;font-weight:700}" +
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
// İç içe sayfada (ör. Ezan vakitleri → Pusula) ← Geri'ye basınca sadece üstteki kapansın: kendi history.back()'imizin olayı atlanır
const stack = [];
let skipPop = 0;
addEventListener("popstate", () => { if (skipPop > 0) { skipPop--; return; } const p = stack[stack.length - 1]; if (p) p.close(true); });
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
      if (!fromPop) { try { skipPop++; history.back(); setTimeout(() => { skipPop = 0; }, 1500); } catch (e) {} }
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

// Araçlar sayfası: kartlar gruplara ayrılır; kullanılmayan kartlar "✏️ Kartları düzenle" ile gizlenebilir
const HK = "na_araclar_gizli";
const GROUPS = [
  ["🚨 Güvenlik ve acil durum", ["olay", "salarm", "supheli", "kayip", "iyiyim", "siren", "rehber", "damga", "tatbikat"]],
  ["🛡️ Nöbet", ["gorev", "devriye", "defter", "sesnot", "ziyaret", "anahtar", "nokta", "devir", "fener", "gece", "hava", "pusula"]],
  ["🕌 İbadet", ["ezan", "dini"]],
  ["📒 Kayıt ve belgeler", ["tutanak", "rapor", "belge", "yedek"]],
  ["💚 Sağlık ve gelişim", ["uyku", "su", "uyanik", "sinav"]],
  ["⚙️ Ayarlar", ["sessiz", "kilit"]]
];
function hidden() { try { const a = JSON.parse(localStorage.getItem(HK)); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function setHidden(a) { try { localStorage.setItem(HK, JSON.stringify(a)); } catch (e) {} }
let hub = null;
function openHub() {
  if (hub) return;
  hub = page("🧰 Nöbet araçları", () => { hub = null; });
  let edit = false;
  const wrap = E("div"); hub.body.appendChild(wrap);
  const tile = (t, hid) => {
    const b = E("button"); b.type = "button"; b.className = "na-tile";
    if (edit) b.style.cssText = hid ? "opacity:.4;border-style:dashed" : "border-color:var(--lamp,#f0c24b)";
    b.appendChild(E("i", "", t.ic)); b.appendChild(E("b", "", t.n)); b.appendChild(E("span", "", t.d));
    let s = ""; try { s = !edit && t.status ? t.status() : ""; } catch (e) {}
    if (edit) s = hid ? "🙈 Gizli (göstermek için dokun)" : "👁️ Görünür (gizlemek için dokun)";
    if (s) b.appendChild(E("em", "", s));
    b.onclick = () => {
      if (edit) { const h = hidden(); const i = h.indexOf(t.id); if (i >= 0) h.splice(i, 1); else h.push(t.id); setHidden(h); draw(); return; }
      try { t.open(); } catch (e) { toast("Araç açılamadı."); }
    };
    return b;
  };
  const draw = () => {
    wrap.textContent = "";
    const list = window.NA_TOOLS.slice().sort((a, b) => (a.o || 0) - (b.o || 0));
    if (!list.length) { wrap.appendChild(E("div", "", "Araçlar yükleniyor…")); return; }
    const h = hidden(), used = {};
    const groups = GROUPS.map((g) => [g[0], g[1].map((id) => list.find((t) => t.id === id)).filter(Boolean)]);
    groups.forEach((g) => g[1].forEach((t) => { used[t.id] = 1; }));
    const rest = list.filter((t) => !used[t.id]);
    if (rest.length) groups.push(["🧩 Diğer", rest]);
    let shown = 0;
    groups.forEach((g) => {
      const items = g[1].filter((t) => edit || h.indexOf(t.id) < 0);
      if (!items.length) return;
      wrap.appendChild(E("div", "font-weight:700;font-size:14px;color:var(--mute,#8da0b6);margin:" + (shown ? "18px" : "2px") + " 2px 8px", g[0]));
      const gr = E("div"); gr.className = "na-grid";
      items.forEach((t) => gr.appendChild(tile(t, h.indexOf(t.id) >= 0)));
      wrap.appendChild(gr); shown++;
    });
    if (!shown) wrap.appendChild(E("p", "", "Bütün kartları gizledin. Aşağıdaki “✏️ Kartları düzenle” ile geri getirebilirsin.")).className = "na-mute";
    const eb = E("button", BS + ";width:100%;margin-top:18px", edit ? "✅ Bitti" : "✏️ Kartları düzenle" + (h.length ? " (" + h.length + " gizli)" : "")); eb.type = "button";
    if (edit) eb.className = "na-pri";
    eb.onclick = () => { edit = !edit; draw(); };
    wrap.appendChild(eb);
    if (edit) wrap.appendChild(E("p", "margin-top:8px", "Kullanmadığın kartlara dokunup gizle; ekran sadeleşsin. Gizlenen araçların ayarları ve kayıtları silinmez.")).className = "na-mute";
    else wrap.appendChild(E("p", "margin-top:12px", "Bu araçlardaki her şey yalnızca bu telefonda saklanır. Göndermek istediğinde WhatsApp ile sen gönderirsin.")).className = "na-mute";
  };
  draw();
  const iv = setInterval(() => { if (!hub) { clearInterval(iv); return; } if (!edit && stack[stack.length - 1] === hub) draw(); }, 3000);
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
