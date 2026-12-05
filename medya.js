// Medya paneli: radyo, canlı TV, müzik linki.
// TV ya da müzik çalarken panel kapatılırsa oynatıcı küçük pencereye iner ve çalmaya devam eder; uygulamada gezilebilir.
import { view as radyo, stop, playing, setOnState } from "./medya-radyo.js?v=1";
import { tvView, musicView, full } from "./medya-tv.js?v=2";
const $ = (i) => document.getElementById(i);
let panel = null, body = null, tabs = {}, cur = "r", mini = null;
const mst = document.createElement("style");
mst.textContent =
  ".md-bar{display:flex;align-items:center;gap:10px;margin-top:8px}.md-fs{padding:8px 12px;font-size:14px;font-weight:700}.md-tip{font-size:12px;color:var(--mute)}" +
  ".md-full{position:fixed!important;inset:0!important;z-index:2147480000!important;background:#000!important;display:flex!important;align-items:center;justify-content:center;margin:0!important}" +
  ".md-full iframe{width:100vw!important;height:100vh!important;aspect-ratio:auto!important;border-radius:0!important}.md-full .md-bar,.md-full .md-mc{display:none!important}" +
  ".md-x{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:10px;z-index:2147480001;border:0;border-radius:10px;padding:8px 12px;background:rgba(0,0,0,.6);color:#fff;font-weight:700}" +
  ".md-pl:fullscreen{background:#000;display:flex;align-items:center;justify-content:center}.md-pl:fullscreen iframe{width:100%!important;height:100%!important;aspect-ratio:auto!important;border-radius:0!important}.md-pl:fullscreen .md-bar,.md-pl:fullscreen .md-mc{display:none!important}" +
  ".md-mc{display:none}" +
  ".panel.md-mini{inset:auto!important;right:10px!important;bottom:calc(150px + env(safe-area-inset-bottom,0px))!important;width:230px!important;padding:0!important;background:transparent!important;display:block!important;z-index:50!important}" +
  ".panel.md-mini .sheet{width:230px!important;padding:0!important;border-radius:12px!important;overflow:hidden!important;border:2px solid var(--lamp)!important;box-shadow:0 8px 24px rgba(0,0,0,.5)}" +
  ".panel.md-mini .sheet :not(.md-pl):not(.md-pl *):not(:has(.md-pl)){display:none!important}" +
  ".panel.md-mini .md-pl iframe{border-radius:0!important}.panel.md-mini .md-bar{display:none!important}.panel.md-mini .md-pl~a{display:none!important}" +
  ".panel.md-mini .md-mc{display:flex;gap:4px;padding:4px;background:var(--panel)}.panel.md-mini .md-mc button{flex:1;padding:6px 0;font-size:15px}";
document.head.appendChild(mst);
function el(t, c, x) {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (x) e.textContent = x;
  return e;
}
function toast(m) {
  const t = $("toast");
  if (!t) return;
  t.textContent = m; t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { t.hidden = true; }, 3200);
}
function show(k) {
  cur = k;
  Object.keys(tabs).forEach((x) => { tabs[x].style.borderColor = x === k ? "var(--lamp)" : ""; tabs[x].style.fontWeight = x === k ? "800" : ""; });
  // Her sekmeye yeni bir kutu: geç yüklenen radyo listesi TV/müzik ekranının üstüne yazılmasın
  body.textContent = "";
  const box = el("div", ""); body.appendChild(box);
  if (k === "r") radyo(box, el, toast);
  else if (k === "t") tvView(box, el);
  else musicView(box, el, toast);
}
// Gerçekten kapat: oynatıcıyı da durdur
function close() {
  if (panel) { panel.hidden = true; panel.classList.remove("md-mini"); }
  if (body) body.textContent = "";
}
// Kapat'a basınca: TV/müzik çalıyorsa küçük pencereye in, yoksa kapat
function hide() {
  const pl = body && body.querySelector(".md-pl");
  if (!pl) { close(); return; }
  panel.classList.add("md-mini");
  if (!mini) {
    mini = el("div", "md-mc");
    const up = el("button", "", "⬆"); up.type = "button"; up.title = "Büyüt";
    up.onclick = (e) => { e.stopPropagation(); panel.classList.remove("md-mini"); };
    const fs = el("button", "", "⛶"); fs.type = "button"; fs.title = "Tam ekran";
    fs.onclick = (e) => { e.stopPropagation(); const p = body.querySelector(".md-pl"); if (p) full(p); };
    const x = el("button", "", "✕"); x.type = "button"; x.title = "Kapat";
    x.onclick = (e) => { e.stopPropagation(); close(); };
    mini.appendChild(up); mini.appendChild(fs); mini.appendChild(x);
  }
  pl.appendChild(mini);
}
function build() {
  panel = el("div", "panel");
  panel.hidden = true;
  const sheet = el("div", "sheet"), head = el("div", "sh");
  head.appendChild(el("h2", "", "📻 Medya"));
  const x = el("button", "", "Kapat");
  x.type = "button"; x.onclick = hide;
  head.appendChild(x); sheet.appendChild(head);
  const row = el("div", "");
  row.style.cssText = "display:flex;gap:6px;margin-bottom:10px";
  [["r", "📻 Radyo"], ["t", "📺 TV"], ["m", "🎵 Müzik"]].forEach((p) => {
    const b = el("button", "", p[1]);
    b.type = "button"; b.style.cssText = "flex:1;padding:10px 4px;font-size:15px";
    b.onclick = () => show(p[0]);
    tabs[p[0]] = b; row.appendChild(b);
  });
  sheet.appendChild(row);
  body = el("div", "");
  sheet.appendChild(body);
  panel.appendChild(sheet);
  panel.onclick = (e) => { if (e.target === panel) hide(); };
  document.body.appendChild(panel);
}
function open() {
  if (!panel) build();
  // Küçük pencerede çalıyorsa büyüt, yeniden başlatma
  if (panel.classList.contains("md-mini")) { panel.classList.remove("md-mini"); panel.hidden = false; return; }
  panel.hidden = false;
  show(cur);
}
function mount() {
  const w = document.querySelector(".mtabs");
  if (!w) return false;
  if (!w.querySelector(".mdtab")) {
    const b = el("button", "mdtab", "📻 Medya");
    b.type = "button"; b.onclick = open;
    w.appendChild(b);
  }
  return true;
}
let n = 0;
const iv = setInterval(() => { if (mount() || ++n > 60) clearInterval(iv); }, 300);
