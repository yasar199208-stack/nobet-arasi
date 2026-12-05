// Medya paneli: radyo, canlı TV, müzik linki.
// TV ya da müzik çalarken panel kapatılırsa oynatıcı küçük pencereye iner ve çalmaya devam eder; uygulamada gezilebilir.
// Küçük pencere ✥ tutamağından (ya da alttaki çubuktan) sürüklenerek ekranda istenen yere taşınır; yeri hatırlanır.
// Üstteki sarı şeritten her boyutta sürüklenir.
// ↔ düğmesi pencereyi orta / küçük / çok küçük / en küçük / büyük yapar; boyut da hatırlanır.
// TV çalarken ⏮ / ⏭ ile küçük pencereden de kanal, müzik listesinde şarkı değiştirilir.
// ⏰ Uyku zamanlayıcısı: seçilen süre dolunca radyo, TV ve müzik kendiliğinden kapanır (1 dakika önce uyarır).
// Kalan süre başlıktaki ⏰ düğmesinde ve küçük pencerenin sarı şeridinde görünür.
import { view as radyo, stop, playing, setOnState } from "./medya-radyo.js?v=1";
import { tvView, musicView, full, skip } from "./medya-tv.js?v=4";
const $ = (i) => document.getElementById(i);
let panel = null, body = null, tabs = {}, cur = "r", mini = null, grip = null;
const PK = "na_medya_yer", SK = "na_medya_boy", SIZES = [230, 160, 120, 90, 300];
const mst = document.createElement("style");
mst.textContent =
  ".md-bar{display:flex;align-items:center;gap:10px;margin-top:8px}.md-fs{padding:8px 12px;font-size:14px;font-weight:700}.md-tip{font-size:12px;color:var(--mute)}" +
  ".md-full{position:fixed!important;inset:0!important;z-index:2147480000!important;background:#000!important;display:flex!important;align-items:center;justify-content:center;margin:0!important}" +
  ".md-full iframe{width:100vw!important;height:100vh!important;aspect-ratio:auto!important;border-radius:0!important}.md-full .md-bar,.md-full .md-mc{display:none!important}" +
  ".md-x{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:10px;z-index:2147480001;border:0;border-radius:10px;padding:8px 12px;background:rgba(0,0,0,.6);color:#fff;font-weight:700}" +
  ".md-pl:fullscreen{background:#000;display:flex;align-items:center;justify-content:center}.md-pl:fullscreen iframe{width:100%!important;height:100%!important;aspect-ratio:auto!important;border-radius:0!important}.md-pl:fullscreen .md-bar,.md-pl:fullscreen .md-mc{display:none!important}" +
  ".md-mc{display:none}" +
  ".panel.md-mini{inset:auto!important;right:10px!important;bottom:calc(150px + env(safe-area-inset-bottom,0px))!important;width:var(--mdw,230px)!important;padding:0!important;background:transparent!important;display:block!important;z-index:50!important}" +
  ".panel.md-mini .sheet{width:var(--mdw,230px)!important;padding:0!important;border-radius:12px!important;overflow:hidden!important;border:2px solid var(--lamp)!important;box-shadow:0 8px 24px rgba(0,0,0,.5)}" +
  ".panel.md-mini .sheet :not(.md-pl):not(.md-pl *):not(:has(.md-pl)){display:none!important}" +
  ".panel.md-mini .md-pl iframe{border-radius:0!important}.panel.md-mini .md-bar{display:none!important}.panel.md-mini .md-pl~a{display:none!important}" +
  ".panel.md-mini .md-mc{display:flex;gap:4px;padding:4px;background:var(--panel);touch-action:none}.panel.md-mini .md-mc button{flex:1;min-width:0;padding:6px 0;font-size:15px}.panel.md-mini.md-s .md-mc{gap:2px;padding:3px}.panel.md-mini.md-s .md-mc button{padding:4px 0;font-size:13px}.panel.md-mini .md-mc .md-drag{cursor:grab;background:rgba(240,194,75,.18)}" +
  ".panel.md-mini .md-mc .md-sk{display:none}.panel.md-mini .md-tv .md-mc .md-sk,.panel.md-mini .md-list .md-mc .md-sk{display:block}.panel.md-mini.md-s .md-mc .md-drag{display:none}" +
  ".panel.md-mini.md-xs .md-mc{gap:1px;padding:2px}.panel.md-mini.md-xs .md-mc button{padding:3px 0;font-size:12px}.panel.md-mini.md-xs .md-mc .md-up,.panel.md-mini.md-xs .md-mc .md-fsb{display:none}" +
  ".panel.md-mini.md-xxs .md-mc .md-sk{display:none!important}" +
  ".md-grip{display:none}.panel.md-mini .md-grip{display:flex;align-items:center;justify-content:center;height:18px;background:var(--lamp);color:#1a1a1a;font-size:12px;font-weight:800;letter-spacing:2px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}" +
  ".md-pl:fullscreen .md-grip,.md-full .md-grip{display:none!important}" +
  ".md-slp{padding:8px 11px!important;font-size:14px!important;font-weight:800!important;margin-left:auto;margin-right:6px;border-radius:12px!important}.md-slp.on{background:linear-gradient(135deg,#7c93ff,#5b6cf0)!important;color:#fff!important;border-color:transparent!important}" +
  ".md-slm{position:fixed;z-index:2147480002;display:flex;flex-direction:column;gap:4px;padding:8px;border-radius:16px;background:var(--panel,#16202c);color:var(--text,#e8eef5);border:1px solid rgba(127,150,180,.3);box-shadow:0 14px 36px rgba(0,0,0,.5);min-width:170px}" +
  ".md-slm b{font-size:13px;padding:4px 6px 6px;opacity:.85}.md-slm button{text-align:left;padding:10px 12px!important;font-size:15px!important;border-radius:11px!important;background:rgba(127,150,180,.13)!important;border:1px solid transparent!important;color:inherit!important;font-weight:600}.md-slm button.off{color:#ff8a80!important}";
document.head.appendChild(mst);
// ---- ⏰ Uyku zamanlayıcısı ----
let slpEnd = 0, slpT = 0, slpWarn = 0, slpBtn = null, slpMenu = null;
const SLP = [15, 30, 45, 60, 90];
function slpLeft() { return slpEnd ? Math.max(1, Math.ceil((slpEnd - Date.now()) / 60000)) : 0; }
function slpShow() {
  const m = slpLeft();
  if (slpBtn) { slpBtn.textContent = m ? "⏰ " + m + " dk" : "⏰"; slpBtn.classList.toggle("on", !!m); slpBtn.title = m ? "Uyku zamanlayıcısı: " + m + " dk sonra kapanır" : "Uyku zamanlayıcısı"; }
  if (grip) grip.textContent = m ? "• ⏰ " + m + " dk •" : "• • •";
}
function slpSet(min) {
  clearInterval(slpT); slpEnd = 0; slpWarn = 0;
  if (min) {
    slpEnd = Date.now() + min * 60000;
    slpT = setInterval(() => {
      const left = slpEnd - Date.now();
      if (left <= 0) { slpFire(); return; }
      if (left <= 60000 && !slpWarn) { slpWarn = 1; toast("⏰ 1 dakika sonra kapanacak"); }
      slpShow();
    }, 10000);
    toast("⏰ " + min + " dakika sonra kapanacak");
  } else toast("⏰ Zamanlayıcı kapatıldı");
  slpShow();
}
function slpFire() {
  clearInterval(slpT); slpEnd = 0; slpWarn = 0;
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
  try { stop(); } catch (e) {}
  close();
  slpShow();
  toast("😴 Süre doldu, medya kapatıldı. İyi dinlenmeler!");
}
function slpClose() { if (slpMenu) { slpMenu.remove(); slpMenu = null; } }
function slpOpen(e) {
  e.stopPropagation();
  if (slpMenu) { slpClose(); return; }
  slpMenu = el("div", "md-slm");
  slpMenu.appendChild(el("b", "", slpEnd ? "⏰ " + slpLeft() + " dk kaldı" : "⏰ Ne zaman kapansın?"));
  SLP.forEach((m) => {
    const b = el("button", "", m + " dakika sonra"); b.type = "button";
    b.onclick = (x) => { x.stopPropagation(); slpClose(); slpSet(m); };
    slpMenu.appendChild(b);
  });
  if (slpEnd) { const o = el("button", "off", "✕ Zamanlayıcıyı kapat"); o.type = "button"; o.onclick = (x) => { x.stopPropagation(); slpClose(); slpSet(0); }; slpMenu.appendChild(o); }
  document.body.appendChild(slpMenu);
  const r = slpBtn.getBoundingClientRect();
  slpMenu.style.top = (r.bottom + 6) + "px";
  slpMenu.style.right = Math.max(8, innerWidth - r.right) + "px";
}
document.addEventListener("click", (e) => { if (slpMenu && !slpMenu.contains(e.target) && e.target !== slpBtn) slpClose(); }, true);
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
// Küçük pencerenin yeri
const PROPS = ["left", "top", "right", "bottom"];
function unplace() { if (panel) PROPS.forEach((k) => panel.style.removeProperty(k)); }
function place(x, y) {
  const w = panel.offsetWidth || 230, h = panel.offsetHeight || 175;
  x = Math.min(Math.max(4, x), innerWidth - w - 4); y = Math.min(Math.max(4, y), innerHeight - h - 4);
  panel.style.setProperty("left", x + "px", "important"); panel.style.setProperty("top", y + "px", "important");
  panel.style.setProperty("right", "auto", "important"); panel.style.setProperty("bottom", "auto", "important");
  return [x, y];
}
// Boyut: 230 (orta) → 160 (küçük) → 120 (çok küçük) → 90 (en küçük) → 300 (büyük)
// Çok küçükte ⬆ ve ⛶ gizlenir (büyütmek için ↔ ya da Medya düğmesi); en küçükte ⏮ ⏭ yerine videonun üstündeki ❮ ❯ kullanılır
function size(w) {
  panel.style.setProperty("--mdw", w + "px");
  panel.classList.toggle("md-s", w < 200);
  panel.classList.toggle("md-xs", w < 140);
  panel.classList.toggle("md-xxs", w < 100);
  try { localStorage.setItem(SK, String(w)); } catch (e) {}
}
function curSize() { const w = +(localStorage.getItem(SK) || 230); return SIZES.indexOf(w) >= 0 ? w : 230; }
function restore() { try { const p = JSON.parse(localStorage.getItem(PK) || "null"); if (p) requestAnimationFrame(() => place(p[0], p[1])); } catch (e) {} }
// Sürükle: tutamaktan ya da çubuğun boş yerinden; 8 pikselden az kıpırdarsa dokunuş sayılır
function dragOn(bar) {
  let on = false, sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
  bar.addEventListener("pointerdown", (e) => {
    if (!panel.classList.contains("md-mini")) return;
    const r = panel.getBoundingClientRect(); on = true; moved = false; sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
    try { bar.setPointerCapture(e.pointerId); } catch (x) {}
  });
  bar.addEventListener("pointermove", (e) => {
    if (!on) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
    moved = true; e.preventDefault();
    const p = place(ox + dx, oy + dy);
    try { localStorage.setItem(PK, JSON.stringify(p)); } catch (x) {}
  });
  const end = () => { on = false; };
  bar.addEventListener("pointerup", end); bar.addEventListener("pointercancel", end);
  // Sürüklemeden sonra düğmeye basılmış sayılmasın
  bar.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
}
// Gerçekten kapat: oynatıcıyı da durdur
function close() {
  if (panel) { panel.hidden = true; panel.classList.remove("md-mini"); unplace(); }
  if (body) body.textContent = "";
}
// Kapat'a basınca: TV/müzik çalıyorsa küçük pencereye in, yoksa kapat
function hide() {
  const pl = body && body.querySelector(".md-pl");
  if (!pl) { close(); return; }
  panel.classList.add("md-mini");
  if (!mini) {
    mini = el("div", "md-mc");
    // Önceki / sonraki kanal ya da şarkı (TV ya da müzik listesi çalarken görünür)
    [["⏮", -1, "Önceki"], ["⏭", 1, "Sonraki"]].forEach((q) => {
      const b = el("button", "md-sk", q[0]); b.type = "button"; b.title = q[2];
      b.onclick = (e) => { e.stopPropagation(); const n = skip(q[1]); if (n) toast(n); };
      mini.appendChild(b);
    });
    const dg = el("button", "md-drag", "✥"); dg.type = "button"; dg.title = "Sürükleyerek taşı";
    dg.onclick = (e) => { e.stopPropagation(); };
    mini.appendChild(dg);
    dragOn(mini);
    const rs = el("button", "", "↔"); rs.type = "button"; rs.title = "Pencere boyutu";
    rs.onclick = (e) => {
      e.stopPropagation();
      const w = SIZES[(SIZES.indexOf(curSize()) + 1) % SIZES.length]; size(w);
      const r = panel.getBoundingClientRect(); requestAnimationFrame(() => { const p = place(r.left, r.top); try { localStorage.setItem(PK, JSON.stringify(p)); } catch (x) {} });
      toast(w < 100 ? "En küçük pencere" : w < 140 ? "Çok küçük pencere" : w < 200 ? "Küçük pencere" : w > 250 ? "Büyük pencere" : "Orta pencere");
    };
    mini.appendChild(rs);
    const up = el("button", "md-up", "⬆"); up.type = "button"; up.title = "Büyüt";
    up.onclick = (e) => { e.stopPropagation(); panel.classList.remove("md-mini"); unplace(); };
    const fs = el("button", "md-fsb", "⛶"); fs.type = "button"; fs.title = "Tam ekran";
    fs.onclick = (e) => { e.stopPropagation(); const p = body.querySelector(".md-pl"); if (p) full(p); };
    const x = el("button", "", "✕"); x.type = "button"; x.title = "Kapat";
    x.onclick = (e) => { e.stopPropagation(); close(); };
    mini.appendChild(up); mini.appendChild(fs); mini.appendChild(x);
  }
  // Sarı tutma şeridi: her boyutta buradan sürüklenir
  if (!grip) { grip = el("div", "md-grip", "• • •"); grip.title = "Sürükleyerek taşı"; dragOn(grip); slpShow(); }
  pl.insertBefore(grip, pl.firstChild);
  pl.appendChild(mini);
  size(curSize());
  restore();
}
function build() {
  panel = el("div", "panel");
  panel.hidden = true;
  const sheet = el("div", "sheet"), head = el("div", "sh");
  head.appendChild(el("h2", "", "📻 Medya"));
  slpBtn = el("button", "md-slp", "⏰"); slpBtn.type = "button"; slpBtn.onclick = slpOpen; slpShow();
  head.appendChild(slpBtn);
  const x = el("button", "", "Kapat");
  x.type = "button"; x.onclick = () => { slpClose(); hide(); };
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
  if (panel.classList.contains("md-mini")) { panel.classList.remove("md-mini"); unplace(); panel.hidden = false; return; }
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
