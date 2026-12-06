// 🧭 Olay anı rehberi (🧰 Nöbet araçları içinde): olay türünü seç, ne yapacağın adım adım çıksın.
// Her adımı işaretledikçe saati kaydedilir; 📞 düğmeleri doğrudan arar. Olay bitince saatli bir özet çıkar:
// tek dokunuşla Olay tutanağına aktarılır, deftere yazılır ya da paylaşılır. Açık olay, uygulama kapanıp açılsa da kaybolmaz.
// Bilgiler genel rehberdir; kurumunun talimatları ve 112'nin söyledikleri önceliklidir. Her şey yalnızca bu telefonda saklanır.
const AK = "na_olay_aktif", GK = "na_olay_gecmis";
const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const sv = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const p2 = (n) => String(n).padStart(2, "0");
const hm = (t) => { const d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()); };
const hms = (t) => { const d = new Date(t); return hm(t) + ":" + p2(d.getSeconds()); };
const dur = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)), m = Math.floor(s / 60); return m >= 60 ? Math.floor(m / 60) + " sa " + (m % 60) + " dk" : m + " dk " + p2(s % 60) + " sn"; };

// Olay türleri: adımlar [yazı, aranacak numara (varsa)]
const T = {
  paket: { ic: "📦", n: "Şüpheli paket", warn: "📵 Paketin yakınında telefon ve telsiz kullanma. Önce uzaklaş.", s: [
    ["Pakete dokunma, açma, yerini değiştirme"],
    ["Çevredeki insanları sakince uzaklaştır (en az 100 metre)"],
    ["Alanı kordona al, girişleri kapat"],
    ["Paketten uzakta 112'yi ara", "112"],
    ["Amirine / yönetime haber ver"],
    ["Paketin yerini, görünüşünü ve bırakanı gördüysen eşkâlini not al"],
    ["Kamera kayıtlarını sakla"],
    ["Ekipler gelince bilgi ver, talimatlarına uy"]] },
  bomba: { ic: "☎️", n: "Bomba ihbarı (telefonla)", warn: "Arayanı kapatma; sakin kal ve olabildiğince çok bilgi al.", s: [
    ["Arayanı sakin dinle, sözünü kesme, telefonu kapatma"],
    ["Sor: Bomba nerede? Ne zaman patlayacak? Neye benziyor? Neden?"],
    ["Arayanın sesini, aksanını, arka plan seslerini ve arama saatini not al"],
    ["Görüşme bitince 112'yi ara", "112"],
    ["Amirine haber ver; tahliye kararını yetkililerle birlikte verin"],
    ["Şüpheli bir şey görürsen dokunma, alanı boşalt"]] },
  yangin: { ic: "🔥", n: "Yangın", s: [
    ["Yangın alarmını çalıştır"],
    ["112'yi ara", "112"],
    ["Küçükse ve güvenliyse doğru tüple söndürmeyi dene (elektrikte su kullanma)"],
    ["Asansörü kullandırma, merdivenden tahliye et"],
    ["Çıkarken kapıları kapat (kilitleme)"],
    ["Dumanda eğilerek ilerlet, ağızlarını ıslak bezle kapattır"],
    ["Toplanma alanında sayım yap, eksikleri itfaiyeye bildir"],
    ["Amirine / yönetime haber ver"]] },
  kavga: { ic: "🥊", n: "Kavga / saldırı", warn: "Kendini ve başkalarını gereksiz tehlikeye atma. Silah varsa yaklaşma.", s: [
    ["112'yi ara, yeri net söyle", "112"],
    ["Tarafları ayırırken orantılı ve kademeli davran"],
    ["Yaralı varsa ilk yardım uygula, 112'ye bildir"],
    ["Eşkâl not al: boy, kıyafet, saç, kaçtığı yön, araç plakası"],
    ["Tanıkların adını ve telefonunu al"],
    ["Olay yerini koru, kamera kayıtlarını sakla"],
    ["Amirine haber ver"]] },
  hirsiz: { ic: "🦹", n: "Hırsızlık", warn: "Şüpheli hâlâ oradaysa kendini tehlikeye atma.", s: [
    ["112'yi ara", "112"],
    ["Eşkâl, kaçış yönü ve varsa plaka not al"],
    ["Olay yerine dokunma, kimseyi sokma (izler kaybolmasın)"],
    ["Kamera kayıtlarını sakla"],
    ["Mağdurun ve tanıkların bilgilerini al"],
    ["Amirine / yönetime haber ver"]] },
  saglik: { ic: "🚑", n: "Sağlık sorunu / bayılma", s: [
    ["Çevre güvenli mi bak, sonra yaklaş"],
    ["Bilincini kontrol et: seslen, omzuna hafifçe dokun"],
    ["112'yi ara, hoparlöre al, talimatlara uy", "112"],
    ["Nefes almıyorsa kalp masajına başla (göğsün ortasına 30 bası, dakikada 100–120)"],
    ["Yakında otomatik şok cihazı (OED) varsa getirt"],
    ["Kanama varsa temiz bezle üstüne sıkıca bastır"],
    ["Ambulansı karşılaması için birini girişe gönder"],
    ["Amirine haber ver"]] },
  gaz: { ic: "💨", n: "Gaz kaçağı", warn: "Işık düğmesine, prize dokunma; çakmak yakma. Telefonla dışarıda konuş.", s: [
    ["Elektrik düğmelerine ve prizlere dokunma, ateş yakma"],
    ["Pencere ve kapıları aç, gaz vanasını kapat"],
    ["Alanı boşalt"],
    ["Dışarı çıkınca 187'yi (Doğalgaz Acil) ara", "187"],
    ["Yaralı ya da baygın varsa 112'yi ara", "112"],
    ["Amirine / yönetime haber ver"]] },
  deprem: { ic: "🌍", n: "Deprem", s: [
    ["Sarsıntıda: çök, kapan, tutun"],
    ["Sarsıntı bitince merdivenden tahliye et, asansör kullandırma"],
    ["Toplanma alanına yönlendir, sayım yap"],
    ["Gazı ve elektriği kontrol et, gerekirse kapat"],
    ["Yaralı ya da mahsur kalan varsa 112'yi ara", "112"],
    ["Amirine haber ver"]] },
  hasar: { ic: "🔧", n: "Hasar / su baskını", s: [
    ["Tehlike var mı bak (elektrik, su, yapı hasarı)"],
    ["Gerekirse elektriği ya da suyu ana vanadan kes"],
    ["Alanı kapat, kimse yaklaşmasın"],
    ["Fotoğrafla belgele (📸 Damgalı fotoğraf)"],
    ["Elektrik arızasında 186'yı ara", "186"],
    ["Su arızasında 185'i ara", "185"],
    ["Yönetime / teknik birime haber ver"]] }
};

const st = document.createElement("style");
st.textContent =
  ".ol-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}" +
  ".ol-t{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-height:96px;border-radius:18px;border:1px solid rgba(229,57,53,.3);background:linear-gradient(150deg,rgba(229,57,53,.16),rgba(229,57,53,.04));color:inherit;padding:14px;text-align:left;font:inherit;cursor:pointer}" +
  ".ol-t i{font-style:normal;font-size:32px;line-height:1}.ol-t b{font-size:15.5px}" +
  ".ol-head{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:linear-gradient(135deg,#b71c1c,#e53935);color:#fff;margin-bottom:10px}" +
  ".ol-head i{font-style:normal;font-size:34px}.ol-head div{flex:1;min-width:0}.ol-head b{display:block;font-size:18px}.ol-head span{display:block;font-size:13.5px;opacity:.92;font-variant-numeric:tabular-nums}" +
  ".ol-warn{padding:11px 13px;border-radius:14px;background:rgba(255,193,7,.16);border:1px solid rgba(255,193,7,.55);font-weight:800;font-size:14.5px;margin-bottom:10px}" +
  ".ol-step{display:flex;align-items:center;gap:11px;padding:12px;border-radius:14px;background:rgba(127,150,180,.1);margin-bottom:7px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
  ".ol-step .cb{flex:0 0 28px;height:28px;border-radius:9px;border:2px solid rgba(127,150,180,.6);display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:900}" +
  ".ol-step.ok{background:rgba(46,160,90,.14)}.ol-step.ok .cb{background:#2ea05a;border-color:#2ea05a;color:#fff}.ol-step.ok .tx{opacity:.75}" +
  ".ol-step .tx{flex:1;font-size:15px;line-height:1.35}.ol-step small{display:block;font-size:12px;color:#3ecf8e;font-weight:800;margin-top:2px}" +
  ".ol-step .ol-call{flex:none;border:0;border-radius:12px;padding:10px 12px;font-weight:900;font-size:14.5px;background:#e53935;color:#fff}" +
  ".ol-acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}.ol-acts button{padding:12px 8px!important;font-weight:700!important}" +
  ".ol-tl{border-left:3px solid rgba(229,57,53,.6);margin:6px 0 0 6px;padding-left:12px}.ol-tl div{font-size:14px;line-height:1.4;margin:0 0 7px}.ol-tl b{font-variant-numeric:tabular-nums;margin-right:6px}" +
  ".ol-end{width:100%;border:0!important;border-radius:14px!important;padding:14px!important;font-size:16.5px!important;font-weight:900!important;background:linear-gradient(135deg,#2ea05a,#1f7a44)!important;color:#fff!important;margin-top:10px}" +
  ".ol-pill{position:fixed;left:10px;bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:2147480300;border:0;border-radius:999px;padding:9px 14px;font-weight:900;font-size:13.5px;color:#fff;background:#c62828;box-shadow:0 8px 20px rgba(0,0,0,.4);animation:olP 1.4s infinite}" +
  "@keyframes olP{50%{box-shadow:0 0 0 8px rgba(229,57,53,0),0 8px 20px rgba(0,0,0,.4)}}";
document.head.appendChild(st);

// ---- Olay kaydı: { id, k, at, yer, done: {adım: ms}, log: [[ms, yazı]], end } ----
function active() { return ld(AK, null); }
function setActive(o) { sv(AK, o); pill(); }
function logAdd(o, x) { o.log.push([Date.now(), x]); }
function summary(o) {
  const t = T[o.k], d = new Date(o.at);
  const L = ["🧭 OLAY KAYDI: " + t.n.toLocaleUpperCase("tr"), p2(d.getDate()) + "." + p2(d.getMonth() + 1) + "." + d.getFullYear() + (o.yer ? " · 📍 " + o.yer : ""), ""];
  o.log.slice().sort((a, b) => a[0] - b[0]).forEach((e) => L.push(hm(e[0]) + "  " + e[1]));
  if (o.end) L.push("", "Süre: " + dur(o.end - o.at));
  return L.join("\n");
}
function toTutanak(o) {
  const t = T[o.k], d = new Date(o.at), me = ld("na_tutanak_ben", {});
  const lines = o.log.slice().sort((a, b) => a[0] - b[0]).map((e) => hm(e[0]) + " " + e[1]);
  const done = t.s.filter((s) => o.done[s[0]]).map((s) => "• " + s[0] + " (" + hm(o.done[s[0]]) + ")");
  const rec = { id: Date.now().toString(36), k: "olay", at: Date.now(),
    f: { tarih: d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()), saat: hm(o.at), yer: o.yer || "",
      ozet: (t.n + " olayı.\n" + lines.join("\n")).slice(0, 1500), kisi: "", islem: done.join("\n").slice(0, 1500), bild: "" },
    s: [me.ad || ""] };
  const a = ld("na_tutanak_v1", []); a.unshift(rec); sv("na_tutanak_v1", Array.isArray(a) ? a.slice(0, 40) : [rec]);
}
function finish(o) {
  o.end = Date.now(); logAdd(o, "✅ Olay kapatıldı");
  const g = ld(GK, []); g.unshift(o); sv(GK, g.slice(0, 15));
  setActive(null);
  return o;
}

// Açık olay varken ekranın sol altında kırmızı hatırlatıcı
let pl = null;
function pill() {
  const o = active();
  if (!o) { if (pl) { pl.remove(); pl = null; } return; }
  if (!pl) { pl = document.createElement("button"); pl.type = "button"; pl.className = "ol-pill"; pl.onclick = () => openOlay(); document.body.appendChild(pl); }
  pl.textContent = T[o.k].ic + " Olay sürüyor · " + dur(Date.now() - o.at).replace(/ \d+ sn$/, "");
  pl.style.display = document.querySelector(".na-ov .ol-head") ? "none" : "";
}
setInterval(pill, 5000);
setTimeout(pill, 2500);

// ---- Sayfalar ----
let pg = null, tk = 0;
function openOlay() {
  const U = window.NA_UI;
  if (!U || pg) return;
  pg = U.page("🧭 Olay anı rehberi", () => { clearInterval(tk); pg = null; pill(); });
  draw();
}
function draw() {
  if (!pg) return;
  clearInterval(tk);
  const o = active();
  if (o) drawActive(o); else drawHome();
  pill();
}
function drawHome() {
  const U = window.NA_UI, { E, BS } = U, b = pg.body;
  b.textContent = "";
  b.appendChild(E("p", "margin:0 0 12px", "Olay türünü seç: ne yapacağın adım adım çıkar, yaptıklarının saati kendiliğinden kaydedilir.")).className = "na-mute";
  const g = E("div"); g.className = "ol-grid"; b.appendChild(g);
  Object.keys(T).forEach((k) => {
    const x = E("button"); x.type = "button"; x.className = "ol-t";
    x.appendChild(E("i", "", T[k].ic)); x.appendChild(E("b", "", T[k].n));
    x.onclick = () => {
      const o = { id: Date.now().toString(36), k, at: Date.now(), yer: "", done: {}, log: [] };
      logAdd(o, T[k].ic + " " + T[k].n + " fark edildi");
      setActive(o); draw();
      try { navigator.vibrate && navigator.vibrate(80); } catch (e) {}
    };
    g.appendChild(x);
  });
  const hist = ld(GK, []);
  if (hist.length) {
    b.appendChild(E("div", "", "🗂️ Son olaylar")).className = "na-h";
    hist.slice(0, 8).forEach((h) => {
      const c = E("div"); c.className = "na-card na-row"; c.style.cssText = "padding:10px 12px;cursor:pointer";
      const tx = E("div", "flex:1;min-width:0");
      tx.appendChild(E("div", "font-weight:700;font-size:15px", T[h.k].ic + " " + T[h.k].n));
      const d = new Date(h.at);
      tx.appendChild(E("div", "font-size:12.5px;color:var(--mute,#8da0b6)", p2(d.getDate()) + "." + p2(d.getMonth() + 1) + " " + hm(h.at) + (h.yer ? " · " + h.yer : "") + (h.end ? " · " + dur(h.end - h.at).replace(/ \d+ sn$/, "") : "")));
      c.appendChild(tx);
      c.onclick = () => drawSummary(h);
      b.appendChild(c);
    });
  }
  b.appendChild(E("p", "margin-top:14px", "Bu rehber genel bilgidir. Kurumunun talimatları ve 112'nin söyledikleri önceliklidir. Kayıtlar yalnızca bu telefonda saklanır.")).className = "na-mute";
}
function drawActive(o) {
  const U = window.NA_UI, { E, BS, IS, toast } = U, b = pg.body, t = T[o.k];
  b.textContent = "";
  const hd = E("div"); hd.className = "ol-head";
  hd.appendChild(E("i", "", t.ic));
  const hx = E("div"); hx.appendChild(E("b", "", t.n));
  const tm = E("span", "", ""); hx.appendChild(tm); hd.appendChild(hx);
  b.appendChild(hd);
  const tick = () => { tm.textContent = "Başlangıç " + hm(o.at) + " · " + dur(Date.now() - o.at); };
  tick(); tk = setInterval(tick, 1000);
  if (t.warn) b.appendChild(E("div", "", t.warn)).className = "ol-warn";
  const yer = E("input", IS + ";margin-bottom:10px"); yer.placeholder = "📍 Olay yeri (ör. B girişi, otopark -2)"; yer.maxLength = 80; yer.value = o.yer || "";
  yer.onchange = () => { const a = active(); if (!a) return; a.yer = yer.value.trim(); setActive(a); };
  b.appendChild(yer);
  // Adımlar
  t.s.forEach((s) => {
    const r = E("div"); r.className = "ol-step" + (o.done[s[0]] ? " ok" : "");
    r.appendChild(E("div", "", o.done[s[0]] ? "✓" : "")).className = "cb";
    const tx = E("div"); tx.className = "tx"; tx.textContent = s[0];
    if (o.done[s[0]]) tx.appendChild(E("small", "", "✓ " + hm(o.done[s[0]])));
    r.appendChild(tx);
    const mark = (on) => {
      const a = active(); if (!a) return;
      if (on && !a.done[s[0]]) { a.done[s[0]] = Date.now(); logAdd(a, s[0]); }
      else if (!on && a.done[s[0]]) { delete a.done[s[0]]; a.log = a.log.filter((e) => e[1] !== s[0]); }
      setActive(a); draw();
    };
    r.onclick = () => mark(!active().done[s[0]]);
    if (s[1]) {
      const c = E("button", "", "📞 " + s[1]); c.type = "button"; c.className = "ol-call";
      c.onclick = (e) => { e.stopPropagation(); mark(true); location.href = "tel:" + s[1]; };
      r.appendChild(c);
    }
    b.appendChild(r);
  });
  // Hızlı işler
  const ac = E("div"); ac.className = "ol-acts"; b.appendChild(ac);
  const btn = (txt, fn) => { const x = E("button", BS, txt); x.type = "button"; x.onclick = fn; ac.appendChild(x); return x; };
  btn("📝 Not ekle", () => {
    const n = prompt("Notun (ör. Şüpheli beyaz araçla kuzeye kaçtı)", "");
    if (n == null || !n.trim()) return;
    const a = active(); if (!a) return; logAdd(a, "📝 " + n.trim().slice(0, 200)); setActive(a); draw();
  });
  btn("👮 Amire haber verdim", () => { const a = active(); if (!a) return; logAdd(a, "👮 Amire / yönetime haber verildi"); setActive(a); draw(); toast("Saatiyle kaydedildi."); });
  btn("📸 Fotoğraf çek", () => { const d = (window.NA_TOOLS || []).find((x) => x.id === "damga"); if (d) { const a = active(); if (a) { logAdd(a, "📸 Fotoğraf çekildi"); setActive(a); } d.open(); } else toast("Damgalı fotoğraf aracı bulunamadı."); });
  btn("📣 Sohbete duyur", () => {
    const f = document.getElementById("sf"), inp = document.getElementById("in");
    if (!f || !inp || f.offsetParent === null) { toast("Önce duyuracağın sohbeti aç."); return; }
    const a = active(); if (!a) return;
    if (!confirm("Açık olan sohbete olay duyurusu gönderilsin mi?")) return;
    inp.value = ("🚨 OLAY: " + t.n + (a.yer ? " · 📍 " + a.yer : "") + " · " + hm(a.at) + " — Bölgedekiler dikkatli olsun, gerekiyorsa destek verin.").slice(0, 400);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    try { f.requestSubmit ? f.requestSubmit() : f.querySelector("button:not([type=button])").click(); } catch (e) {}
    logAdd(a, "📣 Sohbete duyuruldu"); setActive(a); toast("📣 Duyuruldu"); draw();
  });
  // Zaman çizelgesi
  b.appendChild(E("div", "", "🕐 Kayıt")).className = "na-h";
  const tl = E("div"); tl.className = "ol-tl"; b.appendChild(tl);
  o.log.slice().sort((x, y) => x[0] - y[0]).forEach((e) => { const d = E("div"); d.appendChild(E("b", "", hms(e[0]))); d.appendChild(document.createTextNode(e[1])); tl.appendChild(d); });
  const end = E("button", BS, "✅ Olayı bitir"); end.type = "button"; end.className = "ol-end";
  end.onclick = () => { if (!confirm("Olay bitti mi? Kayıt kapatılacak.")) return; const a = active(); if (!a) return; a.yer = yer.value.trim() || a.yer; const h = finish(a); drawSummary(h); };
  b.appendChild(end);
  const cn = E("button", BS + ";width:100%;margin-top:8px", "✕ Yanlışlıkla açtım, sil"); cn.type = "button";
  cn.onclick = () => { if (!confirm("Bu olay kaydı silinsin mi?")) return; setActive(null); draw(); };
  b.appendChild(cn);
}
function drawSummary(h) {
  if (!pg) return;
  clearInterval(tk);
  const U = window.NA_UI, { E, BS, toast } = U, b = pg.body, t = T[h.k];
  b.textContent = "";
  const hd = E("div"); hd.className = "ol-head"; hd.style.background = "linear-gradient(135deg,#1f7a44,#2ea05a)";
  hd.appendChild(E("i", "", t.ic));
  const hx = E("div"); hx.appendChild(E("b", "", t.n + " · kapandı")); hx.appendChild(E("span", "", hm(h.at) + " – " + hm(h.end || h.at) + (h.end ? " · " + dur(h.end - h.at) : "") + (h.yer ? " · " + h.yer : "")));
  hd.appendChild(hx); b.appendChild(hd);
  const tl = E("div"); tl.className = "ol-tl"; b.appendChild(tl);
  h.log.slice().sort((x, y) => x[0] - y[0]).forEach((e) => { const d = E("div"); d.appendChild(E("b", "", hms(e[0]))); d.appendChild(document.createTextNode(e[1])); tl.appendChild(d); });
  const ac = E("div"); ac.className = "ol-acts"; b.appendChild(ac);
  const btn = (txt, fn, pri) => { const x = E("button", BS, txt); x.type = "button"; if (pri) x.className = "na-pri"; x.onclick = fn; ac.appendChild(x); return x; };
  btn("📄 Tutanağa aktar", () => {
    toTutanak(h); toast("📄 Olay tutanağı hazırlandı. Tutanak şablonlarında en üstte.");
    const tt = (window.NA_TOOLS || []).find((x) => x.id === "tutanak"); if (tt) tt.open();
  }, true);
  btn("📝 Deftere yaz", () => {
    if (!window.NA_DEFTER_ADD) { toast("Nöbet defteri yüklenemedi."); return; }
    window.NA_DEFTER_ADD(summary(h).slice(0, 500), h.at); toast("📝 Deftere yazıldı.");
  });
  btn("📤 Paylaş", async () => {
    const txt = summary(h);
    try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    U.wa(txt);
  });
  btn("📋 Kopyala", async () => { try { await navigator.clipboard.writeText(summary(h)); toast("📋 Kopyalandı"); } catch (e) { toast("Kopyalanamadı."); } });
  const bk = E("button", BS + ";width:100%;margin-top:6px", "← Olay türlerine dön"); bk.type = "button"; bk.onclick = () => drawHome();
  b.appendChild(bk);
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "olay", o: 0.7, ic: "🧭", n: "Olay anı rehberi", d: "Adım adım ne yapacağın, saatli kayıt", open: openOlay,
  status: () => { const o = active(); return o ? "🔴 " + T[o.k].n + " sürüyor" : ""; } });
