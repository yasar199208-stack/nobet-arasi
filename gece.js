// 🔴 Gece görüşü modu (🧰 Nöbet araçları içinde): ekranı kırmızı ve karanlık yapar. Karanlıkta gözün alışkanlığı bozulmaz,
// ekran ışığı uzaktan daha az fark edilir. Açıkken sağ altta küçük 🔴 düğmesi çıkar, ona dokununca kapanır.
const GK = "na_gece_v1";
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
function G() { const g = ld(GK, null) || {}; g.on = !!g.on; g.dim = typeof g.dim === "number" ? Math.max(0, Math.min(0.75, g.dim)) : 0.35; return g; }

let red = null, dark = null, quick = null;
function apply() {
  const g = G();
  if (!document.body) return;
  if (g.on) {
    if (!red) { red = E("div", "position:fixed;inset:0;z-index:2147483600;pointer-events:none;background:#ff1a00;mix-blend-mode:multiply"); }
    if (!dark) { dark = E("div", "position:fixed;inset:0;z-index:2147483601;pointer-events:none;background:#000"); }
    if (!quick) {
      quick = E("button", "position:fixed;right:10px;bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:2147483602;width:40px;height:40px;border-radius:50%;border:1px solid #600;background:#200;color:#f33;font-size:18px;cursor:pointer;opacity:.85", "🔴");
      quick.type = "button"; quick.title = "Gece görüşü modunu kapat"; quick.setAttribute("aria-label", "Gece görüşü modunu kapat");
      quick.onclick = () => { const x = G(); x.on = false; sv(GK, x); apply(); };
    }
    dark.style.opacity = String(g.dim);
    [red, dark, quick].forEach((e) => { if (e.parentNode !== document.body) document.body.appendChild(e); });
    try { document.querySelector('meta[name="theme-color"]') && document.querySelector('meta[name="theme-color"]').setAttribute("content", "#000000"); } catch (e) {}
  } else {
    [red, dark, quick].forEach((e) => { if (e && e.parentNode) e.remove(); });
    try { document.querySelector('meta[name="theme-color"]') && document.querySelector('meta[name="theme-color"]').setAttribute("content", "#0f1a2a"); } catch (e) {}
  }
}
if (document.body) apply(); else addEventListener("DOMContentLoaded", apply);
// Sonradan açılan pencereler (kilit ekranı vb.) kırmızı katmanın üstüne çıkmasın
setInterval(() => { if (G().on && red && document.body.lastElementChild !== quick) [red, dark, quick].forEach((e) => document.body.appendChild(e)); }, 1500);

function openGece() {
  const U = window.NA_UI;
  const P = U.page("🔴 Gece görüşü modu");
  const b = P.body;
  const g = G();
  const r1 = E("div"); r1.className = "na-row"; r1.style.cssText = "justify-content:space-between;margin:6px 0 12px";
  r1.appendChild(E("b", "font-size:16px", "Gece görüşü modu"));
  r1.appendChild(U.sw(g.on, (v) => { const x = G(); x.on = v; sv(GK, x); apply(); }));
  b.appendChild(r1);
  b.appendChild(E("p", "", "Ekranı kırmızı ve loş yapar. Karanlık devriyede gözlerin ekrana bakınca kamaşmaz, karanlığa alışkanlığın bozulmaz; ekran ışığı uzaktan da daha az fark edilir.")).className = "na-mute";
  b.appendChild(E("div", "font-weight:700;font-size:15px;margin:18px 0 8px", "Karartma"));
  const rg = E("input", "width:100%;accent-color:#e53935"); rg.type = "range"; rg.min = "0"; rg.max = "75"; rg.step = "5"; rg.value = String(Math.round(g.dim * 100));
  const lab = E("div", "font-size:14px;color:var(--mute,#8da0b6);margin-top:4px", "%" + rg.value);
  rg.oninput = () => { const x = G(); x.dim = +rg.value / 100; sv(GK, x); lab.textContent = "%" + rg.value; apply(); };
  b.appendChild(rg); b.appendChild(lab);
  const n = E("p", "margin-top:16px"); n.className = "na-mute";
  n.textContent = "Açıkken sağ altta küçük 🔴 düğmesi durur; ona dokununca mod hemen kapanır. Telefonun parlaklığını da en düşüğe almak etkiyi artırır.";
  b.appendChild(n);
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "gece", o: 7, ic: "🔴", n: "Gece görüşü", d: "Kırmızı, loş ekran", open: openGece, status: () => (G().on ? "Açık" : "") });
