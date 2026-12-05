// 🧭 Pusula (🧰 Nöbet araçları içinde): telefonun yön sensörüyle kuzeyi ve baktığın yönü gösterir.
// "📌 Bu yönü işaretle" ile bir yönü sabitlersin (örneğin kulübenin ya da çıkışın yönü); dönerken o yöne ne kadar uzak olduğunu gösterir.
// İnternet ya da konum izni gerekmez; hiçbir şey kaydedilmez, sadece işaretlediğin yön bu telefonda saklanır.
const MK = "na_pusula_isaret";
const NAMES = ["Kuzey", "Kuzeydoğu", "Doğu", "Güneydoğu", "Güney", "Güneybatı", "Batı", "Kuzeybatı"];
const SHORT = ["K", "KD", "D", "GD", "G", "GB", "B", "KB"];
const dir8 = (h) => Math.round(h / 45) % 8;
const norm = (a) => ((a % 360) + 360) % 360;
const diff = (a, b) => { let d = norm(a - b); if (d > 180) d -= 360; return d; };

const st = document.createElement("style");
st.textContent =
  ".pu-wrap{display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:6px}" +
  ".pu-deg{font-size:46px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}.pu-deg small{font-size:22px;color:var(--lamp,#f0c24b);margin-left:8px}" +
  ".pu-name{font-size:17px;color:var(--mute,#8da0b6);margin-top:-6px}" +
  ".pu-box{position:relative;width:min(78vw,320px);aspect-ratio:1}" +
  ".pu-dial{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,rgba(127,150,180,.10) 0 58%,rgba(127,150,180,.18) 58% 100%);border:2px solid rgba(127,150,180,.35);box-shadow:inset 0 0 30px rgba(0,0,0,.25),0 14px 34px rgba(0,0,0,.35);will-change:transform}" +
  ".pu-r{position:absolute;inset:0;pointer-events:none}" +
  ".pu-r i{position:absolute;left:50%;top:2px;width:2px;height:10px;margin-left:-1px;background:currentColor;opacity:.45}.pu-r i.big{height:16px;width:3px;margin-left:-1.5px;opacity:.8}" +
  ".pu-r b{position:absolute;left:50%;top:11%;width:40px;height:30px;margin-left:-20px;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800}" +
  ".pu-r b.s{font-size:15px;opacity:.75;top:12%}.pu-r b.n{color:#ff5a5f;font-size:28px}" +
  ".pu-r u{position:absolute;left:50%;top:-6px;width:0;height:0;margin-left:-11px;border:11px solid transparent;border-top:18px solid #7c93ff;border-bottom:0}" +
  ".pu-needle{position:absolute;left:50%;top:-14px;width:0;height:0;margin-left:-13px;border:13px solid transparent;border-top:0;border-bottom:22px solid var(--lamp,#f0c24b);filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}" +
  ".pu-mid{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--lamp,#f0c24b)}" +
  ".pu-info{min-height:22px;font-size:15px;font-weight:700;text-align:center}" +
  ".pu-btns{display:flex;gap:8px;width:100%}.pu-btns button{flex:1}";
document.head.appendChild(st);

let pg = null;
function openPusula() {
  const U = window.NA_UI;
  if (!U || pg) return;
  const { E, BS, toast } = U;
  let heading = null, shown = null, raf = 0, gotAbs = false, last = 0, mark = null;
  try { const m = localStorage.getItem(MK); if (m != null && m !== "") mark = +m; } catch (e) {}

  const stop = () => {
    removeEventListener("deviceorientationabsolute", onAbs, true);
    removeEventListener("deviceorientation", onRel, true);
    cancelAnimationFrame(raf); clearTimeout(chk);
  };
  pg = U.page("🧭 Pusula", () => { stop(); pg = null; });
  const w = E("div"); w.className = "pu-wrap"; pg.body.appendChild(w);
  const deg = E("div"); deg.className = "pu-deg"; deg.textContent = "--°";
  const name = E("div"); name.className = "pu-name"; name.textContent = "Sensör bekleniyor…";
  w.appendChild(deg); w.appendChild(name);

  const box = E("div"); box.className = "pu-box";
  const dial = E("div"); dial.className = "pu-dial";
  // Kadranın her parçası, merkezde dönen tam boy bir katmanın tepesinde durur
  const ring = (a) => { const r = E("div"); r.className = "pu-r"; r.style.transform = "rotate(" + a + "deg)"; dial.appendChild(r); return r; };
  for (let a = 0; a < 360; a += 15) { const t = E("i"); if (a % 45 === 0) t.className = "big"; ring(a).appendChild(t); }
  // Yön harfleri: K, KD, D, GD, G, GB, B, KB
  SHORT.forEach((s, k) => { const b = E("b", "", s); b.className = !k ? "n" : k % 2 ? "s" : ""; ring(k * 45).appendChild(b); });
  // İşaretlenen yön (mavi üçgen)
  const mk = ring(0); mk.appendChild(E("u"));
  box.appendChild(dial);
  const nd = E("div"); nd.className = "pu-needle"; box.appendChild(nd);
  const md = E("div"); md.className = "pu-mid"; box.appendChild(md);
  w.appendChild(box);

  const info = E("div"); info.className = "pu-info"; w.appendChild(info);
  const btns = E("div"); btns.className = "pu-btns";
  const mb = E("button", BS, "📌 Bu yönü işaretle"); mb.type = "button";
  const cb = E("button", BS, "✕ İşareti kaldır"); cb.type = "button";
  btns.appendChild(mb); btns.appendChild(cb); w.appendChild(btns);
  const tip = E("p", "margin:4px 0 0"); tip.className = "na-mute";
  tip.textContent = "Telefonu yere paralel, düz tut. Yön kayıyorsa telefonu havada birkaç kez 8 çizer gibi çevir (kalibrasyon). Demir kapı, araç ve elektrik panosu yanında sapabilir.";
  w.appendChild(tip);

  const drawMark = () => {
    mk.style.display = mark == null ? "none" : "";
    if (mark != null) mk.style.transform = "rotate(" + mark + "deg)";
    cb.style.display = mark == null ? "none" : "";
    mb.textContent = mark == null ? "📌 Bu yönü işaretle" : "📌 Yeni yönü işaretle";
  };
  drawMark();
  mb.onclick = () => {
    if (heading == null) { toast("Önce pusula çalışmaya başlasın."); return; }
    mark = Math.round(heading);
    try { localStorage.setItem(MK, String(mark)); } catch (e) {}
    drawMark(); toast("📌 " + mark + "° " + NAMES[dir8(mark)] + " işaretlendi");
    try { navigator.vibrate && navigator.vibrate(40); } catch (e) {}
  };
  cb.onclick = () => { mark = null; try { localStorage.removeItem(MK); } catch (e) {} drawMark(); info.textContent = ""; };

  // Ekran yan çevrilmişse düzelt
  const scr = () => { try { return (screen.orientation && screen.orientation.angle) || window.orientation || 0; } catch (e) { return 0; } };
  const take = (h) => { heading = norm(h + scr()); last = Date.now(); if (!raf) raf = requestAnimationFrame(frame); };
  // Android: gerçek kuzeye göre (absolute)
  function onAbs(e) { if (e.alpha == null) return; gotAbs = true; take(360 - e.alpha); }
  // iPhone: webkitCompassHeading; Android'de absolute yoksa yedek
  function onRel(e) {
    if (typeof e.webkitCompassHeading === "number") { take(e.webkitCompassHeading); return; }
    if (!gotAbs && e.absolute && e.alpha != null) take(360 - e.alpha);
  }
  let buzzed = false;
  function frame() {
    raf = 0;
    if (heading == null) return;
    // Yumuşak dönüş (titremesin)
    shown = shown == null ? heading : norm(shown + diff(heading, shown) * 0.18);
    dial.style.transform = "rotate(" + -shown + "deg)";
    const h = Math.round(shown) % 360, d = dir8(h);
    deg.textContent = h + "°"; const sm = E("small", "", SHORT[d]); deg.appendChild(sm);
    name.textContent = NAMES[d];
    if (mark != null) {
      const x = Math.round(diff(mark, shown));
      const ok = Math.abs(x) <= 5;
      info.textContent = ok ? "✅ İşaretli yöndesin" : "📌 İşarete " + Math.abs(x) + "° " + (x > 0 ? "sağa dön ↻" : "sola dön ↺");
      info.style.color = ok ? "#3ecf8e" : "";
      if (ok && !buzzed) { buzzed = true; try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} }
      if (!ok && Math.abs(x) > 15) buzzed = false;
    }
    if (Math.abs(diff(heading, shown)) > 0.3) raf = requestAnimationFrame(frame);
  }

  let chk = 0;
  const start = () => {
    addEventListener("deviceorientationabsolute", onAbs, true);
    addEventListener("deviceorientation", onRel, true);
    // 3,5 saniyede yön bilgisi gelmezse söyle
    chk = setTimeout(() => {
      if (last) return;
      name.textContent = "Bu telefonda pusula sensörü bulunamadı";
      info.textContent = "Telefonunda yön (manyetik) sensörü yok ya da tarayıcı izin vermiyor.";
    }, 3500);
  };
  // iPhone izin ister (dokunuşla)
  const D = window.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === "function") {
    name.textContent = "Pusula için izin gerekli";
    const pb = E("button", BS + ";width:100%", "🧭 Pusulayı başlat"); pb.type = "button"; pb.className = "na-pri";
    pb.onclick = () => {
      D.requestPermission().then((r) => {
        if (r === "granted") { pb.remove(); name.textContent = "Sensör bekleniyor…"; start(); }
        else toast("İzin verilmedi. Telefonun ayarlarından hareket ve yön sensörü iznini aç.");
      }).catch(() => toast("İzin alınamadı."));
    };
    w.insertBefore(pb, info);
  } else start();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "pusula", o: 4.5, ic: "🧭", n: "Pusula", d: "Kuzeyi ve baktığın yönü gösterir", open: openPusula,
  status: () => { try { const m = localStorage.getItem(MK); return m != null && m !== "" ? "📌 " + m + "° işaretli" : ""; } catch (e) { return ""; } } });
