// ⚡ Uyanıklık testi: ekranda rastgele anlarda yeşil daire çıkar, gördüğün an dokunursun (10 kez, yaklaşık 1 dakika).
// Tepki süren ölçülür: "Dinçsin" / "Yorgunluk var" gibi sonuç ve öneri verir. Geçmiş testlerle karşılaştırır,
// böylece sabaha karşı ne kadar yavaşladığını sayıyla görürsün. Tıbbi bir ölçüm değildir; yalnızca fikir verir.
// Sonuçlar yalnızca bu telefonda saklanır (na_uyanik_v1).
const K = "na_uyanik_v1", N = 10;
const ld = () => { try { const v = JSON.parse(localStorage.getItem(K)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const sv = (v) => { try { localStorage.setItem(K, JSON.stringify(v.slice(0, 40))); } catch (e) {} };
const p2 = (n) => String(n).padStart(2, "0");
const hm = (t) => { const d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()); };
const dm = (t) => { const d = new Date(t); return p2(d.getDate()) + "." + p2(d.getMonth() + 1); };
const med = (a) => { const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2)) : 0; };
function grade(m, lapse, fs) {
  if (m < 330 && lapse === 0 && fs <= 1) return ["🟢", "Dinçsin", "Dikkatin yerinde. Böyle devam.", "#2ea05a"];
  if (m < 400 && lapse <= 1) return ["🟡", "İdare eder", "Hafif yavaşlama var. Bir bardak su iç, birkaç dakika yürü.", "#f0c24b"];
  if (m < 480 && lapse <= 2) return ["🟠", "Yorgunluk var", "Dikkatin düşüyor. Ayağa kalk, 5 dakika tur at, yüzünü soğuk suyla yıka, ışığı aç.", "#fb8c00"];
  return ["🔴", "Çok yorgunsun", "Tepkin belirgin şekilde yavaş. Hareket et, yüzünü yıka, mümkünse bir arkadaşınla konuş. Araç kullanma. Molan varsa kısa (15-20 dk) bir şekerleme iyi gelir.", "#e53935"];
}

const st = document.createElement("style");
st.textContent =
  ".uy-pad{position:relative;height:min(58vh,420px);border-radius:22px;background:rgba(127,150,180,.1);display:flex;align-items:center;justify-content:center;text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;overflow:hidden}" +
  ".uy-pad.go{background:rgba(46,160,90,.08)}.uy-pad.fs{background:rgba(229,57,53,.2)}" +
  ".uy-dot{width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7dffad,#1f9d55 70%);box-shadow:0 0 0 14px rgba(46,160,90,.25)}" +
  ".uy-msg{font-size:18px;font-weight:800;line-height:1.4;padding:0 20px}.uy-msg small{display:block;font-size:14px;font-weight:600;opacity:.75;margin-top:6px}" +
  ".uy-ms{position:absolute;top:12px;right:14px;font-size:15px;font-weight:800;font-variant-numeric:tabular-nums;opacity:.85}" +
  ".uy-prog{position:absolute;top:12px;left:14px;font-size:14px;font-weight:700;opacity:.7}" +
  ".uy-res{padding:16px;border-radius:18px;margin-bottom:12px;color:#fff}.uy-res b{display:block;font-size:24px}.uy-res span{display:block;font-size:15px;line-height:1.45;margin-top:6px}" +
  ".uy-stat{display:flex;gap:8px;margin-bottom:12px}.uy-stat div{flex:1;padding:10px;border-radius:14px;background:rgba(127,150,180,.1);text-align:center}.uy-stat b{display:block;font-size:20px;font-variant-numeric:tabular-nums}.uy-stat span{font-size:12px;color:var(--mute,#8da0b6)}" +
  ".uy-h{display:flex;align-items:center;gap:8px;font-size:13.5px;margin:5px 0;font-variant-numeric:tabular-nums}.uy-h em{font-style:normal;width:74px;flex:none;color:var(--mute,#8da0b6)}.uy-h i{display:block;height:12px;border-radius:6px}.uy-h b{flex:none;width:60px;text-align:right}";
document.head.appendChild(st);

let pg = null;
function openUy() {
  const U = window.NA_UI;
  if (!U || pg) return;
  pg = U.page("⚡ Uyanıklık testi", () => { stop(); pg = null; });
  home();
}
let tm = 0, live = false;
function stop() { clearTimeout(tm); live = false; }
function home() {
  if (!pg) return;
  stop();
  const U = window.NA_UI, { E, BS } = U, b = pg.body, H = ld();
  b.textContent = "";
  b.appendChild(E("p", "margin:0 0 12px", "Yeşil daire çıktığı an ekrana dokun. " + N + " kez tekrarlanır, yaklaşık 1 dakika sürer. Daire çıkmadan dokunursan erken sayılır.")).className = "na-mute";
  const go = E("button", BS + ";width:100%;padding:16px!important;font-size:17px!important;font-weight:900!important", "▶️ Teste başla"); go.type = "button"; go.className = "na-pri";
  go.onclick = run; b.appendChild(go);
  if (H.length) hist(b, H);
  const p = E("p", "margin-top:14px"); p.className = "na-mute";
  p.textContent = "Bu bir tıbbi ölçüm değildir; telefonun ve parmağın da süreye eklenir. En iyi fikri, aynı telefonda farklı saatlerde yaptığın testleri karşılaştırınca verir.";
  b.appendChild(p);
}
function hist(b, H) {
  const { E } = window.NA_UI;
  const all = H.map((h) => h.m), best = Math.min.apply(null, all), avg = Math.round(all.reduce((a, c) => a + c, 0) / all.length);
  const s = E("div"); s.className = "uy-stat";
  const bx = (v, t) => { const d = E("div"); d.appendChild(E("b", "", v)); d.appendChild(E("span", "", t)); s.appendChild(d); };
  bx(best + " ms", "en iyin"); bx(avg + " ms", "ortalaman"); bx(String(H.length), "test");
  b.appendChild(E("div", "font-weight:700;margin:18px 0 8px", "🗂️ Son testler"));
  b.appendChild(s);
  const mx = Math.max.apply(null, H.slice(0, 10).map((h) => h.m).concat([500]));
  H.slice(0, 10).forEach((h) => {
    const g = grade(h.m, h.l, h.f);
    const r = E("div"); r.className = "uy-h";
    r.appendChild(E("em", "", dm(h.at) + " " + hm(h.at)));
    const bar = E("div", "flex:1"); const i = E("i"); i.style.width = Math.max(6, Math.round(h.m * 100 / mx)) + "%"; i.style.background = g[3]; bar.appendChild(i); r.appendChild(bar);
    r.appendChild(E("b", "", g[0] + " " + h.m));
    b.appendChild(r);
  });
}
function run() {
  const U = window.NA_UI, { E } = U, b = pg.body;
  b.textContent = "";
  const pad = E("div"); pad.className = "uy-pad"; b.appendChild(pad);
  const prog = E("div"); prog.className = "uy-prog"; const msv = E("div"); msv.className = "uy-ms";
  const msg = E("div"); msg.className = "uy-msg";
  const dot = E("div"); dot.className = "uy-dot";
  const rts = []; let fs = 0, shown = 0, state = "wait";
  live = true;
  const paint = (text, sub) => { pad.textContent = ""; pad.appendChild(prog); pad.appendChild(msv); msg.textContent = text; if (sub) msg.appendChild(E("small", "", sub)); pad.appendChild(msg); };
  const next = () => {
    if (!live) return;
    if (rts.length >= N) { finish(rts, fs); return; }
    prog.textContent = (rts.length + 1) + " / " + N;
    state = "wait"; pad.className = "uy-pad";
    paint("Bekle…", "Daire çıkınca dokun");
    clearTimeout(tm);
    tm = setTimeout(() => {
      if (!live) return;
      state = "go"; pad.className = "uy-pad go"; pad.textContent = ""; pad.appendChild(prog); pad.appendChild(msv); pad.appendChild(dot);
      shown = performance.now();
      tm = setTimeout(() => { if (state === "go" && live) { rts.push(1500); msv.textContent = "kaçırdın"; state = "res"; setTimeout(next, 700); } }, 1500);
    }, 1800 + Math.random() * 4200);
  };
  pad.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (!live) return;
    if (state === "wait") {
      fs++; clearTimeout(tm); state = "res"; pad.className = "uy-pad fs"; paint("Erken dokundun", "Daireyi bekle");
      try { navigator.vibrate && navigator.vibrate(80); } catch (x) {}
      setTimeout(next, 1100);
    } else if (state === "go") {
      const rt = Math.round(performance.now() - shown);
      clearTimeout(tm); state = "res"; rts.push(rt); msv.textContent = rt + " ms";
      pad.className = "uy-pad"; paint(rt + " ms", rt < 350 ? "👍" : rt < 500 ? "" : "Yavaş");
      setTimeout(next, 650);
    }
  });
  paint("Hazır ol", "Başlıyor…");
  tm = setTimeout(next, 1200);
}
function finish(rts, fs) {
  stop();
  if (!pg) return;
  const U = window.NA_UI, { E, BS } = U, b = pg.body;
  const m = med(rts), lapse = rts.filter((x) => x >= 500).length, g = grade(m, lapse, fs);
  const H = ld(); const prevAvg = H.length ? Math.round(H.reduce((a, h) => a + h.m, 0) / H.length) : 0;
  H.unshift({ at: Date.now(), m, l: lapse, f: fs }); sv(H);
  b.textContent = "";
  const r = E("div"); r.className = "uy-res"; r.style.background = g[3];
  r.appendChild(E("b", "", g[0] + " " + g[1])); r.appendChild(E("span", "", g[2])); b.appendChild(r);
  const s = E("div"); s.className = "uy-stat";
  const bx = (v, t) => { const d = E("div"); d.appendChild(E("b", "", v)); d.appendChild(E("span", "", t)); s.appendChild(d); };
  bx(m + " ms", "tepki süren"); bx(String(lapse), "geç kalma"); bx(String(fs), "erken dokunma");
  b.appendChild(s);
  if (prevAvg) {
    const df = m - prevAvg;
    b.appendChild(E("div", "font-size:15px;font-weight:700;margin:0 0 12px", df > 30 ? "📉 Ortalamandan " + df + " ms daha yavaşsın." : df < -30 ? "📈 Ortalamandan " + (-df) + " ms daha hızlısın." : "➖ Ortalamana yakınsın."));
  }
  const again = E("button", BS + ";width:100%;padding:14px!important;font-weight:800!important", "🔁 Tekrar dene"); again.type = "button"; again.className = "na-pri"; again.onclick = run; b.appendChild(again);
  const bk = E("button", BS + ";width:100%;margin-top:8px", "🗂️ Geçmiş"); bk.type = "button"; bk.onclick = home; b.appendChild(bk);
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "uyanik", o: 3.2, ic: "⚡", n: "Uyanıklık testi", d: "1 dakikada ne kadar dinç olduğunu ölç", open: openUy,
  status: () => { const H = ld(); if (!H.length) return ""; const h = H[0], g = grade(h.m, h.l, h.f); return g[0] + " " + g[1] + " · " + hm(h.at); } });
