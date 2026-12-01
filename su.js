// 💧 Su ve mola hatırlatıcı (🧰 Nöbet araçları içinde): belirlediğin aralıkla "su iç, biraz yürü" der; içtiğin bardakları sayar.
// İstersen yalnızca vardiya saatlerinde (Vardiya takviminden) hatırlatır. Uygulama açıkken çalışır. Ayarlar bu telefonda saklanır.
const SK = "na_su_v1";
const p2 = (n) => String(n).padStart(2, "0");
const hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes());
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const today = () => { const d = new Date(); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); };

function S() {
  const s = ld(SK, null) || {};
  s.every = [45, 60, 90, 120].indexOf(s.every) >= 0 ? s.every : 90;
  s.goal = s.goal > 0 && s.goal <= 20 ? s.goal : 8;
  s.shiftOnly = s.shiftOnly !== false;
  if (s.day !== today()) { s.day = today(); s.cups = 0; }
  s.cups = s.cups || 0;
  return s;
}
let st = S();
const save = () => sv(SK, st);

// Şu an vardiyada mıyım? (Vardiya takviminden)
function onShift() {
  const D = ld("na_vardiya_v1", {}) || {};
  const T = {}; (D.types || []).forEach((t) => { T[t.id] = t; });
  const now = new Date();
  for (let i = -1; i <= 0; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const k = d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
    const e = (D.days || {})[k], t = e && T[e.t];
    if (!t || t.off || !/^\d\d:\d\d$/.test(t.s || "") || !/^\d\d:\d\d$/.test(t.e || "")) continue;
    const s = new Date(d); s.setHours(+t.s.slice(0, 2), +t.s.slice(3), 0, 0);
    const en = new Date(d); en.setHours(+t.e.slice(0, 2), +t.e.slice(3), 0, 0);
    if (en <= s) en.setDate(en.getDate() + 1);
    if (now >= s && now < en) return true;
  }
  return false;
}
const active = () => st.on && (!st.shiftOnly || onShift());

function drink(n) {
  st = S(); st.cups = Math.max(0, st.cups + n); st.next = Date.now() + st.every * 60000; save();
  if (n > 0 && st.cups === st.goal && window.NA_UI) window.NA_UI.toast("🎉 Bugünkü " + st.goal + " bardak hedefin tamam!");
}

let card = null;
function remind() {
  if (card || !document.body) return;
  const tips = ["Bir bardak su iç ve 2–3 dakika yürü.", "Su iç; omuzlarını ve boynunu esnet.", "Bir bardak su, kısa bir tur: kan dolaşımın açılsın.", "Su iç; gözlerini ekrandan ayırıp uzağa bak."];
  card = E("div", "position:fixed;left:12px;right:12px;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:100004;max-width:520px;margin:0 auto;background:var(--panel,#18273b);color:var(--text,#eee);border:1px solid #5ec8f2;border-radius:16px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.45)");
  card.appendChild(E("b", "display:block;font-size:17px", "💧 Su ve mola zamanı"));
  card.appendChild(E("div", "font-size:14.5px;margin:4px 0 10px;line-height:1.45", tips[Math.floor(Math.random() * tips.length)] + " (Bugün " + st.cups + "/" + st.goal + " bardak)"));
  const row = E("div", "display:flex;gap:8px");
  const ok = E("button", "flex:1;border:0;background:#5ec8f2;color:#06212c;font-weight:800;border-radius:12px;padding:12px;font-size:15px;cursor:pointer", "💧 İçtim"); ok.type = "button";
  ok.onclick = () => { drink(1); close(); };
  const later = E("button", "flex:1;border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:12px;font-size:15px;cursor:pointer", "⏰ 15 dk sonra"); later.type = "button";
  later.onclick = () => { st.next = Date.now() + 15 * 60000; save(); close(); };
  row.appendChild(ok); row.appendChild(later); card.appendChild(row);
  document.body.appendChild(card);
  try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (e) {}
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)(), t0 = a.currentTime + 0.02;
    [[880, 0], [1320, 0.14]].forEach((n) => { const o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = n[0]; g.gain.setValueAtTime(0.0001, t0 + n[1]); g.gain.exponentialRampToValueAtTime(0.35, t0 + n[1] + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + 0.25); o.connect(g); g.connect(a.destination); o.start(t0 + n[1]); o.stop(t0 + n[1] + 0.3); });
    setTimeout(() => { try { a.close(); } catch (e) {} }, 1500);
  } catch (e) {}
  function close() { try { card.remove(); } catch (e) {} card = null; }
}
setInterval(() => {
  st = S();
  if (!active()) return;
  if (!st.next || st.next < Date.now() - 6 * 3600000) { st.next = Date.now() + st.every * 60000; save(); return; }
  if (Date.now() >= st.next) { st.next = Date.now() + st.every * 60000; save(); remind(); }
}, 15000);

function openSu() {
  const U = window.NA_UI;
  const P = U.page("💧 Su ve mola");
  const b = P.body;
  function draw() {
    b.textContent = ""; st = S();
    const big = E("div", "text-align:center;margin:6px 0 10px");
    big.appendChild(E("div", "font-size:30px;letter-spacing:2px", Array.from({ length: st.goal }, (_, i) => (i < st.cups ? "💧" : "◌")).join("")));
    big.appendChild(E("div", "font-size:22px;font-weight:800;margin-top:6px", st.cups + " / " + st.goal + " bardak"));
    b.appendChild(big);
    const r = E("div", "display:flex;gap:8px");
    const add = E("button", U.BS + ";flex:2;padding:14px;font-size:17px;background:#5ec8f2!important;color:#06212c!important;border:0!important;font-weight:800", "💧 Bir bardak içtim"); add.type = "button"; add.onclick = () => { drink(1); draw(); };
    const sub = E("button", U.BS + ";flex:1;padding:14px", "−1"); sub.type = "button"; sub.onclick = () => { drink(-1); draw(); };
    r.appendChild(add); r.appendChild(sub); b.appendChild(r);

    const r1 = E("div"); r1.className = "na-row"; r1.style.cssText = "justify-content:space-between;margin-top:20px";
    r1.appendChild(E("b", "font-size:16px", "Hatırlatıcı"));
    r1.appendChild(U.sw(!!st.on, (v) => { st = S(); st.on = v; st.next = Date.now() + st.every * 60000; save(); draw(); if (v) U.toast("💧 Hatırlatıcı açık. İlk hatırlatma " + hm(new Date(st.next)) + "'de."); }));
    b.appendChild(r1);
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", "Ne sıklıkla?"));
    const ch = E("div"); ch.className = "na-chips";
    [[45, "45 dk"], [60, "1 saat"], [90, "1,5 saat"], [120, "2 saat"]].forEach((x) => {
      const c = E("button", "", x[1]); c.type = "button"; c.className = "na-chip";
      if (st.every === x[0]) { c.style.borderColor = "#5ec8f2"; c.style.fontWeight = "700"; c.style.background = "rgba(94,200,242,.12)"; }
      c.onclick = () => { st = S(); st.every = x[0]; st.next = Date.now() + x[0] * 60000; save(); draw(); };
      ch.appendChild(c);
    });
    b.appendChild(ch);
    const r2 = E("div"); r2.className = "na-row"; r2.style.cssText = "justify-content:space-between;margin-top:16px";
    r2.appendChild(E("span", "font-size:14.5px", "🗓️ Sadece vardiya saatlerimde hatırlat"));
    r2.appendChild(U.sw(st.shiftOnly, (v) => { st = S(); st.shiftOnly = v; save(); draw(); }));
    b.appendChild(r2);
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", "Günlük hedef"));
    const gr = E("div"); gr.className = "na-row";
    const m = E("button", U.BS + ";flex:none;width:48px", "−"), pl = E("button", U.BS + ";flex:none;width:48px", "+"); m.type = pl.type = "button";
    m.onclick = () => { st = S(); st.goal = Math.max(1, st.goal - 1); save(); draw(); };
    pl.onclick = () => { st = S(); st.goal = Math.min(20, st.goal + 1); save(); draw(); };
    gr.appendChild(m); gr.appendChild(E("b", "flex:1;text-align:center;font-size:17px", st.goal + " bardak")); gr.appendChild(pl);
    b.appendChild(gr);
    const stt = E("div", "margin-top:16px"); stt.className = "na-card";
    stt.textContent = !st.on ? "Hatırlatıcı kapalı." : st.shiftOnly && !onShift() ? "Hatırlatıcı açık; şu an vardiyada görünmüyorsun, vardiya başlayınca hatırlatacak." : "Sıradaki hatırlatma: " + (st.next ? hm(new Date(st.next)) : "-");
    b.appendChild(stt);
    b.appendChild(E("p", "margin-top:12px", "Hatırlatma, uygulama açıkken (ya da arka planda yeni bırakılmışken) gelir. Bardak sayısı her gün sıfırlanır.")).className = "na-mute";
  }
  draw();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "su", o: 13, ic: "💧", n: "Su ve mola", d: "Su iç, biraz yürü hatırlatıcısı", open: openSu,
  status: () => { const s = S(); return s.on || s.cups ? s.cups + "/" + s.goal + " bardak" : ""; } });
