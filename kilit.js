// 🔒 Uygulama kilidi: uygulama açılırken (ve arka plandan dönünce) 4 haneli PIN sorar. Ayar 🧰 Nöbet araçları içinde.
// PIN'in kendisi saklanmaz, yalnızca karma (hash) değeri bu telefonda durur. Unutursan: çıkış yapılır, şifrenle yeniden girersin.
const KK = "na_kilit_v1";
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };

async function hash(pin, salt) {
  const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + pin)));
  return Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
}
function cfg() { const c = ld(KK, null); return c && c.h && c.salt ? c : null; }

const st = document.createElement("style");
st.textContent =
  ".kl-ov{position:fixed;inset:0;z-index:2147483000;background:var(--bg,#0f1320);color:var(--text,#eee);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;font-family:inherit;user-select:none;-webkit-user-select:none}" +
  ".kl-ov h2{margin:0;font-size:20px}" +
  ".kl-dots{display:flex;gap:16px;margin:4px 0 6px}" +
  ".kl-dots i{width:16px;height:16px;border-radius:50%;border:2px solid var(--lamp,#f0c24b)}" +
  ".kl-dots i.on{background:var(--lamp,#f0c24b)}" +
  ".kl-ov.err .kl-dots{animation:klsh .35s}" +
  "@keyframes klsh{0%,100%{transform:none}25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}" +
  ".kl-pad{display:grid;grid-template-columns:repeat(3,76px);gap:14px}" +
  ".kl-pad button{width:76px;height:76px;border-radius:50%;border:1px solid var(--line,#333);background:rgba(127,150,180,.1);color:inherit;font-size:28px;font-weight:600;cursor:pointer;font-family:inherit}" +
  ".kl-pad button:active{background:rgba(240,194,75,.3)}" +
  ".kl-pad button.kl-e{border:0;background:transparent;font-size:22px}" +
  ".kl-msg{min-height:20px;font-size:14px;color:#ff8a80;text-align:center}" +
  ".kl-fg{border:0;background:transparent;color:var(--mute,#8da0b6);text-decoration:underline;font-size:14px;cursor:pointer;margin-top:6px}";
document.head.appendChild(st);

// PIN ekranı: mode "unlock" (aç) ya da "set" (yeni PIN belirle). done(pin) çağrılır.
function pinScreen(mode, title, done, cancel) {
  const ov = E("div"); ov.className = "kl-ov";
  ov.appendChild(E("div", "font-size:44px", mode === "unlock" ? "🔒" : "🔑"));
  const h = E("h2", "", title); ov.appendChild(h);
  const dots = E("div"); dots.className = "kl-dots"; for (let i = 0; i < 4; i++) dots.appendChild(E("i")); ov.appendChild(dots);
  const msg = E("div"); msg.className = "kl-msg"; ov.appendChild(msg);
  const pad = E("div"); pad.className = "kl-pad"; ov.appendChild(pad);
  let val = "", busy = false;
  const paint = () => dots.querySelectorAll("i").forEach((d, i) => d.classList.toggle("on", i < val.length));
  const api = {
    el: ov, title: (t) => { h.textContent = t; }, msg: (t) => { msg.textContent = t; },
    err: (t) => { msg.textContent = t; ov.classList.remove("err"); void ov.offsetWidth; ov.classList.add("err"); try { navigator.vibrate && navigator.vibrate(120); } catch (e) {} val = ""; paint(); },
    clear: () => { val = ""; paint(); }, close: () => { try { ov.remove(); } catch (e) {} }, busy: (v) => { busy = v; }
  };
  const press = async (k) => {
    if (busy) return;
    if (k === "⌫") { val = val.slice(0, -1); paint(); return; }
    if (val.length >= 4) return;
    val += k; paint();
    if (val.length === 4) { const v = val; setTimeout(() => done(v, api), 120); }
  };
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].forEach((k) => {
    const b = E("button", "", k); b.type = "button";
    if (!k) { b.className = "kl-e"; b.style.visibility = "hidden"; }
    else if (k === "⌫") b.className = "kl-e";
    b.onclick = () => press(k);
    pad.appendChild(b);
  });
  if (cancel) { const c = E("button", "", "Vazgeç"); c.type = "button"; c.className = "kl-fg"; c.onclick = () => { api.close(); cancel(); }; ov.appendChild(c); }
  document.body.appendChild(ov);
  return api;
}

let locked = false, fails = 0, waitUntil = 0;
function lockNow() {
  const c = cfg(); if (!c || locked) return;
  locked = true;
  try { document.activeElement && document.activeElement.blur(); } catch (e) {}
  const s = pinScreen("unlock", "PIN'ini gir", async (v, api) => {
    if (Date.now() < waitUntil) { api.err(Math.ceil((waitUntil - Date.now()) / 1000) + " saniye bekle."); return; }
    api.busy(true);
    const ok = (await hash(v, c.salt)) === c.h;
    api.busy(false);
    if (ok) { fails = 0; locked = false; api.close(); return; }
    fails++;
    if (fails >= 5) { waitUntil = Date.now() + 30000; fails = 0; api.err("Çok fazla yanlış deneme. 30 saniye bekle."); }
    else api.err("Yanlış PIN (" + (5 - fails) + " hakkın kaldı)");
  });
  const fg = E("button", "", "PIN'imi unuttum"); fg.type = "button"; fg.className = "kl-fg";
  fg.onclick = () => {
    if (!confirm("PIN kilidi kaldırılacak ve hesabından çıkış yapılacak. Sonra e-posta ve şifrenle yeniden giriş yaparsın. Devam edilsin mi?")) return;
    try { localStorage.removeItem(KK); } catch (e) {}
    const out = document.getElementById("out");
    s.close(); locked = false;
    if (out) out.click(); else location.reload();
  };
  s.el.appendChild(fg);
}

// Açılışta kilitle (kilit açıksa)
if (cfg()) { if (document.body) lockNow(); else addEventListener("DOMContentLoaded", lockNow); }

// Arka plandan dönünce: seçilen süreden uzun kalındıysa kilitle
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  const c = cfg(); if (!c) return;
  if (document.hidden) { hiddenAt = Date.now(); return; }
  const after = typeof c.after === "number" ? c.after : 60000;
  if (hiddenAt && Date.now() - hiddenAt >= after) lockNow();
  hiddenAt = 0;
});

function setPin(after, cb) {
  let first = "";
  pinScreen("set", "Yeni 4 haneli PIN", async (v, api) => {
    if (!first) { first = v; api.clear(); api.title("PIN'i tekrar gir"); api.msg(""); return; }
    if (v !== first) { first = ""; api.title("Yeni 4 haneli PIN"); api.err("PIN'ler aynı değil, baştan gir."); return; }
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(12))).map((x) => x.toString(16).padStart(2, "0")).join("");
    sv(KK, { h: await hash(v, salt), salt: salt, after: after });
    api.close(); cb(true);
  }, () => cb(false));
}

function openKilit() {
  const U = window.NA_UI;
  const P = U.page("🔒 Uygulama kilidi");
  const b = P.body;
  function draw() {
    b.textContent = "";
    const c = cfg();
    const r1 = E("div"); r1.className = "na-row"; r1.style.cssText = "justify-content:space-between;margin:6px 0 12px";
    r1.appendChild(E("b", "font-size:16px", "PIN kilidi"));
    r1.appendChild(U.sw(!!c, (v) => {
      if (v) setPin(60000, (ok) => { if (ok) U.toast("🔒 Kilit açıldı. Uygulama açılırken PIN sorulacak."); draw(); });
      else {
        const cc = cfg(); if (!cc) { draw(); return; }
        const s = pinScreen("unlock", "Kapatmak için PIN'ini gir", async (pv, api) => {
          if ((await hash(pv, cc.salt)) === cc.h) { try { localStorage.removeItem(KK); } catch (e) {} api.close(); U.toast("Kilit kapatıldı."); draw(); }
          else api.err("Yanlış PIN");
        }, () => draw());
      }
    }));
    b.appendChild(r1);
    b.appendChild(E("p", "", "Açıkken uygulama her açılışta 4 haneli PIN sorar. Telefon başkasının eline geçse bile sohbetlerin görünmez.")).className = "na-mute";
    if (c) {
      b.appendChild(E("div", "font-weight:700;font-size:15px;margin:18px 0 8px", "Arka plandan dönünce ne zaman kilitlensin?"));
      const ch = E("div"); ch.className = "na-chips";
      [[0, "Hemen"], [60000, "1 dakika sonra"], [300000, "5 dakika sonra"], [1800000, "30 dakika sonra"]].forEach((x) => {
        const bt = E("button", "", x[1]); bt.type = "button"; bt.className = "na-chip";
        if ((typeof c.after === "number" ? c.after : 60000) === x[0]) { bt.style.borderColor = "var(--lamp,#f0c24b)"; bt.style.fontWeight = "700"; bt.style.background = "rgba(240,194,75,.12)"; }
        bt.onclick = () => { const cc = cfg(); if (!cc) return; cc.after = x[0]; sv(KK, cc); draw(); };
        ch.appendChild(bt);
      });
      b.appendChild(ch);
      const chg = E("button", U.BS + ";width:100%;margin-top:16px", "🔑 PIN'i değiştir"); chg.type = "button";
      chg.onclick = () => {
        const cc = cfg();
        pinScreen("unlock", "Şu anki PIN'in", async (pv, api) => {
          if ((await hash(pv, cc.salt)) !== cc.h) { api.err("Yanlış PIN"); return; }
          api.close(); setPin(typeof cc.after === "number" ? cc.after : 60000, (ok) => { if (ok) U.toast("PIN değiştirildi."); draw(); });
        }, () => {});
      };
      b.appendChild(chg);
      const tl = E("button", U.BS + ";width:100%;margin-top:8px", "🔒 Şimdi kilitle"); tl.type = "button"; tl.onclick = () => lockNow();
      b.appendChild(tl);
    }
    const n = E("p", "margin-top:16px"); n.className = "na-mute";
    n.textContent = "PIN unutulursa kilit ekranındaki “PIN'imi unuttum” ile kilit kaldırılır ve çıkış yapılır; e-posta ve şifrenle yeniden girersin. PIN'in kendisi hiçbir yere kaydedilmez.";
    b.appendChild(n);
  }
  draw();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "kilit", o: 8, ic: "🔒", n: "Uygulama kilidi", d: "Açılışta 4 haneli PIN sorsun", open: openKilit, status: () => (cfg() ? "Açık" : "") });
