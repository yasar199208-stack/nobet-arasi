// 🔤 Yazı boyutu: ☰ menüden sohbet yazılarını küçült ya da büyüt. Seçim bu telefonda saklanır.
const KEY = "na_yazi_boyut";
const SIZES = [["k", "Küçük", 0.9], ["n", "Normal", 1], ["b", "Büyük", 1.15], ["cb", "Çok büyük", 1.3]];
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };

const st = document.createElement("style");
document.head.appendChild(st);
const css = document.createElement("style");
css.textContent =
  ".yb-sb{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}" +
  ".yb-sh{width:100%;max-width:560px;box-sizing:border-box;background:var(--panel,#18273b);color:var(--text,#eee);border-top:3px solid var(--lamp,#f0c24b);border-radius:20px 20px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px))}" +
  ".yb-sh h3{margin:0 0 4px;font-size:19px}" +
  ".yb-sh p.yb-n{margin:0 0 10px;color:var(--mute,#8da0b6);font-size:14px}" +
  ".yb-ex{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:var(--mine,rgba(127,150,180,.15));line-height:1.45}" +
  ".yb-o{display:flex;align-items:center;justify-content:space-between;width:100%;box-sizing:border-box;border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:12px 14px;margin-top:8px;cursor:pointer;text-align:left}" +
  ".yb-o.on{border-color:var(--lamp,#f0c24b);background:rgba(240,194,75,.12);font-weight:700}" +
  ".yb-cl{display:block;width:100%;border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:12px;margin-top:14px;font-size:16px;cursor:pointer}";
document.head.appendChild(css);

function cur() { let k = "n"; try { k = localStorage.getItem(KEY) || "n"; } catch (e) {} return SIZES.find((s) => s[0] === k) || SIZES[1]; }
function apply() {
  const f = cur()[2];
  st.textContent = f === 1 ? "" :
    "#log .msg p:not(.big){font-size:" + f + "em!important;line-height:1.4}" +
    "#log .msg .who{font-size:" + Math.max(0.9, f * 0.95) + "em}" +
    "#log .rpl-q .rpl-txt,#log .rpl-q .rpl-who{font-size:" + Math.round(13 * f) + "px!important}" +
    "#log .note{font-size:" + f + "em}" +
    "#in{font-size:" + Math.round(16 * f) + "px!important}";
}
apply();

let sheet = null;
function closeSheet() { if (sheet) { try { sheet.remove(); } catch (e) {} sheet = null; } }
function openSheet() {
  closeSheet();
  const sb = E("div"); sb.className = "yb-sb";
  const sh = E("div"); sh.className = "yb-sh";
  sh.appendChild(E("h3", "", "🔤 Yazı boyutu"));
  const n = E("p", "", "Sohbetteki mesaj yazılarının boyutu."); n.className = "yb-n"; sh.appendChild(n);
  const ex = E("div", "", "Nöbet nasıl geçiyor? Bu gece hava çok soğuk ☕"); ex.className = "yb-ex"; sh.appendChild(ex);
  const draw = () => {
    ex.style.fontSize = cur()[2] + "em";
    sh.querySelectorAll(".yb-o").forEach((b) => b.classList.toggle("on", b.dataset.k === cur()[0]));
  };
  SIZES.forEach((s) => {
    const b = E("button", "font-size:" + Math.round(16 * s[2]) + "px"); b.type = "button"; b.className = "yb-o"; b.dataset.k = s[0];
    b.appendChild(E("span", "", "Aa  " + s[1])); b.appendChild(E("span", "", s[0] === cur()[0] ? "✓" : ""));
    b.onclick = () => {
      try { localStorage.setItem(KEY, s[0]); } catch (e) {}
      apply(); label();
      sh.querySelectorAll(".yb-o").forEach((o) => { o.lastChild.textContent = o.dataset.k === s[0] ? "✓" : ""; });
      draw();
    };
    sh.appendChild(b);
  });
  const c = E("button", "", "Tamam"); c.type = "button"; c.className = "yb-cl"; c.onclick = closeSheet; sh.appendChild(c);
  sb.appendChild(sh);
  sb.onclick = (e) => { if (e.target === sb) closeSheet(); };
  document.body.appendChild(sb);
  sheet = sb; draw();
}

// ☰ menüye "🔤 Yazı boyutu: …" düğmesi (davet düğmesinin altına, yoksa üst grubun altına)
let btn = null;
function label() { if (btn) { const t = "🔤 Yazı boyutu: " + cur()[1]; if (btn.textContent !== t) btn.textContent = t; } }
function place() {
  const panel = document.querySelector(".mpanel");
  if (!panel) return;
  if (!btn) { btn = E("button"); btn.type = "button"; btn.dataset.yb = "1"; btn.onclick = () => { setTimeout(openSheet, 30); }; label(); }
  const ref = panel.querySelector("[data-dv]") || panel.querySelector(".du-sep");
  if (ref) { if (ref.nextSibling !== btn) panel.insertBefore(btn, ref.nextSibling); }
  else if (btn.parentNode !== panel) panel.appendChild(btn);
}
setInterval(place, 900);
place();
