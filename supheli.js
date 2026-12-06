// ⚠️ Şüpheli kişi / araç uyarısı: açık olan sohbete (oda ya da özel sohbet) uyarı gönderir; bölgedeki görevliler haberdar olur.
// Uyarı normal bir mesaj olarak gider (küfür filtresi, hız sınırı ve oda bildirimi aynen çalışır); sohbette turuncu kart olur.
// Kartta "👀 Burada da gördüm" (yer bildir) ve "✅ Sorun yok, kapat" düğmeleri var. Kapanınca kart griye döner, şerit kalkar.
// Aktif (kapanmamış, 24 saatten yeni) uyarılar sohbetin üstünde turuncu şeritte durur.
// Tarif görünüş ve davranışa dayanır: isim, etnik köken, din vb. yazılmaz; uyarı suçlama değil, dikkat çağrısıdır.
const MARK = "⚠️ ŞÜPHELİ", SEEN = "👀 ŞÜPHELİ GÖRÜLDÜ", CLOSE = "✅ ŞÜPHELİ KAPANDI";
const KINDS = [["v", "🚗 Araç"], ["p", "🚶 Kişi"], ["g", "👥 Grup"]];
const KN = { v: "ARAÇ", p: "KİŞİ", g: "GRUP" };
const ACTS = ["Etrafı uzun süre gözlüyor", "Kapıları / kilitleri deniyor", "Araçların içine bakıyor", "Fotoğraf / video çekiyor", "Uzun süre park hâlinde bekliyor", "Defalarca geçip gidiyor", "Soru sorup bilgi topluyor"];
const MAXAGE = 24 * 60; // dakika
const $ = (i) => document.getElementById(i);
const nowMin = () => Math.floor(Date.now() / 60000);
const newId = () => nowMin().toString(36).toUpperCase();
const ageMin = (id) => { const n = parseInt(String(id).toLowerCase(), 36); return isNaN(n) ? 1e9 : nowMin() - n; };
const hm = (d) => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
const RX = /#S-([0-9A-Z]{4,8})/;

const st = document.createElement("style");
st.textContent =
  "html body #log .msg.sp-card{background:linear-gradient(150deg,rgba(255,152,0,.24),rgba(255,152,0,.08))!important;border:1.5px solid rgba(255,167,38,.8)!important;box-shadow:0 8px 22px -10px rgba(255,152,0,.7)!important}" +
  "html body #log .msg.sp-card.sp-off{background:rgba(127,150,180,.1)!important;border-color:rgba(127,150,180,.4)!important;box-shadow:none!important}" +
  "html body #log .msg.sp-card>p{display:none!important}" +
  ".sp-h{display:flex;align-items:center;gap:8px;margin:4px 0 6px;font-weight:900;font-size:16px;letter-spacing:.3px;color:#ffb74d}.sp-off .sp-h{color:var(--mute,#8da0b6)}" +
  ".sp-h i{font-style:normal;font-size:20px}" +
  ".sp-l{font-size:15px;line-height:1.45;margin:2px 0;overflow-wrap:anywhere}" +
  ".sp-st{font-size:13px;font-weight:700;margin-top:6px}" +
  ".sp-b{display:flex;gap:6px;margin-top:9px}.sp-b button{flex:1;border:0;border-radius:11px;padding:9px 6px;font-weight:800;font-size:14px;cursor:pointer;font-family:inherit}" +
  ".sp-b .sp-see{background:#ef6c00;color:#fff}.sp-b .sp-cl{background:rgba(255,255,255,.14);color:inherit;border:1px solid rgba(255,255,255,.25)}" +
  "html body #log .msg.sp-mini{border-left:4px solid #ffa726!important}html body #log .msg.sp-mini.sp-g{border-left-color:#8da0b6!important}" +
  ".sp-bar{position:sticky;top:0;z-index:5;margin:0 0 8px;padding:10px 12px;border-radius:14px;display:flex;align-items:center;gap:10px;cursor:pointer;background:linear-gradient(135deg,#e65100,#fb8c00);color:#fff;box-shadow:0 8px 20px -8px rgba(255,152,0,.9)}" +
  ".sp-bar i{font-style:normal;font-size:22px}.sp-bar div{flex:1;min-width:0}.sp-bar b{display:block;font-size:14.5px}.sp-bar span{display:block;font-size:12.5px;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".sp-bar em{font-style:normal;font-size:12.5px;font-weight:800;background:rgba(255,255,255,.2);border-radius:8px;padding:4px 8px}" +
  ".kp-bar+.sp-bar,.sp-bar+.kp-bar{top:62px}" +
  ".sp-room{padding:10px 12px;border-radius:12px;background:rgba(255,152,0,.12);border:1px solid rgba(255,152,0,.4);font-size:14px;margin-bottom:12px}" +
  ".sp-lab{font-size:14px;font-weight:700;margin:12px 0 6px}" +
  ".sp-pre{white-space:pre-wrap;font-size:14px;line-height:1.45;padding:10px 12px;border-radius:12px;border:1px dashed rgba(255,152,0,.7);background:rgba(255,152,0,.07)}" +
  ".sp-go{width:100%;margin-top:14px;border:0!important;border-radius:14px!important;padding:14px!important;font-size:16.5px!important;font-weight:900!important;background:linear-gradient(135deg,#e65100,#fb8c00)!important;color:#fff!important}" +
  ".sp-rule{padding:10px 12px;border-radius:12px;background:rgba(127,150,180,.1);font-size:13px;line-height:1.45;margin-top:12px}";
document.head.appendChild(st);

function sendText(text) {
  const f = $("sf"), inp = $("in");
  if (!f || !inp || f.offsetParent === null) return false;
  const prev = inp.value;
  inp.value = text.slice(0, 400);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  try { if (f.requestSubmit) f.requestSubmit(); else { const b = f.querySelector("button:not([type=button])"); if (b) b.click(); } } catch (e) { return false; }
  setTimeout(() => { if (prev && !inp.value) { inp.value = prev; inp.dispatchEvent(new Event("input", { bubbles: true })); } }, 500);
  return true;
}
const roomName = () => (($("rt") || {}).textContent || "").trim();
const chatOpen = () => { const f = $("sf"); return !!(f && f.offsetParent !== null && roomName()); };
function toast(m) { const t = $("toast"); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200); }

function parse(t) {
  const m = /#S-([0-9A-Z]{4,8})\s*$/.exec(t);
  if (!m) return null;
  const parts = t.slice(0, m.index).trim().split(" · ").map((x) => x.trim()).filter(Boolean);
  return { id: m[1], head: parts.shift() || MARK, lines: parts };
}
function txtOf(msg) { const p = msg.querySelector(":scope > p"); return p ? p.textContent : ""; }

// ---- Sohbette kartlar ve şerit ----
let busy = false, bar = null;
function scan() {
  const log = $("log"); if (!log || busy) return;
  busy = true;
  try {
    const msgs = Array.from(log.querySelectorAll(".msg"));
    const closed = {}, seen = {};
    msgs.forEach((m) => {
      const t = txtOf(m); let x;
      if (t.indexOf(CLOSE) === 0 && (x = RX.exec(t))) { const w = m.querySelector(".who"); closed[x[1]] = (w && w.textContent) || "Biri"; }
      if (t.indexOf(SEEN) === 0 && (x = RX.exec(t))) seen[x[1]] = (seen[x[1]] || 0) + 1;
    });
    const active = [];
    msgs.forEach((m) => {
      const t = txtOf(m);
      if (t.indexOf(CLOSE) === 0 || t.indexOf(SEEN) === 0) {
        if (!m.classList.contains("sp-mini")) m.classList.add("sp-mini");
        m.classList.toggle("sp-g", t.indexOf(CLOSE) === 0);
        return;
      }
      if (t.indexOf(MARK) !== 0) return;
      const a = parse(t); if (!a) return;
      const off = !!closed[a.id], old = ageMin(a.id) > MAXAGE;
      const sig = a.id + "|" + off + "|" + old + "|" + (seen[a.id] || 0);
      if (m.dataset.sp !== sig) {
        m.dataset.sp = sig;
        m.classList.add("sp-card"); m.classList.toggle("sp-off", off || old);
        m.querySelectorAll(":scope > .sp-x").forEach((e) => e.remove());
        const box = document.createElement("div"); box.className = "sp-x";
        const h = document.createElement("div"); h.className = "sp-h";
        const ic = document.createElement("i"); ic.textContent = off ? "✅" : "⚠️"; h.appendChild(ic);
        h.appendChild(document.createTextNode(a.head.replace("⚠️ ", "") + (off ? " · KAPANDI" : "")));
        box.appendChild(h);
        a.lines.filter((l) => l.indexOf("Görürseniz") !== 0).forEach((l) => { const d = document.createElement("div"); d.className = "sp-l"; d.textContent = l; box.appendChild(d); });
        if (seen[a.id]) { const s = document.createElement("div"); s.className = "sp-st"; s.style.color = "#ffd166"; s.textContent = "👀 " + seen[a.id] + " yerde daha görüldü (aşağıda)"; box.appendChild(s); }
        if (off) { const s = document.createElement("div"); s.className = "sp-st"; s.style.color = "#3ecf8e"; s.textContent = "✅ " + closed[a.id] + " kapattı."; box.appendChild(s); }
        else if (old) { const s = document.createElement("div"); s.className = "sp-st"; s.style.color = "var(--mute,#8da0b6)"; s.textContent = "Bu uyarı 24 saatten eski."; box.appendChild(s); }
        else {
          const bb = document.createElement("div"); bb.className = "sp-b";
          const see = document.createElement("button"); see.type = "button"; see.className = "sp-see"; see.textContent = "👀 Burada da gördüm";
          see.onclick = (e) => { e.stopPropagation(); seenAsk(a); };
          const cl = document.createElement("button"); cl.type = "button"; cl.className = "sp-cl"; cl.textContent = "✅ Sorun yok, kapat";
          cl.onclick = (e) => { e.stopPropagation(); closeAsk(a); };
          bb.appendChild(see); bb.appendChild(cl); box.appendChild(bb);
        }
        const p = m.querySelector(":scope > p");
        if (p) p.insertAdjacentElement("afterend", box); else m.appendChild(box);
      }
      if (!off && !old) active.push({ a, m });
    });
    drawBar(log, active);
  } finally { busy = false; }
}
function drawBar(log, active) {
  if (!active.length) { if (bar) { bar.remove(); bar = null; } return; }
  const x = active[active.length - 1], key = x.a.id + "|" + active.length;
  if (!bar) { bar = document.createElement("div"); bar.className = "sp-bar"; bar.setAttribute("role", "status"); }
  if (bar.dataset.k !== key) {
    bar.dataset.k = key; bar.textContent = "";
    const i = document.createElement("i"); i.textContent = "⚠️"; bar.appendChild(i);
    const d = document.createElement("div");
    const b = document.createElement("b"); b.textContent = x.a.head.replace("⚠️ ", "") + " UYARISI"; d.appendChild(b);
    const s = document.createElement("span"); s.textContent = x.a.lines.slice(0, 2).join(" · "); d.appendChild(s);
    bar.appendChild(d);
    const e = document.createElement("em"); e.textContent = active.length > 1 ? active.length + " uyarı" : "Göster"; bar.appendChild(e);
  }
  bar.onclick = () => { const m = active[active.length - 1].m; try { m.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { m.scrollIntoView(); } };
  // Kayıp anonsu şeridi varsa onun altında dursun
  const kp = log.querySelector(":scope > .kp-bar");
  const ref = kp ? kp.nextSibling : log.firstChild;
  if (bar.parentNode !== log || (kp ? bar.previousSibling !== kp : log.firstChild !== bar)) log.insertBefore(bar, ref);
}
function seenAsk(a) {
  const w = prompt("Nerede ve ne zaman gördün? Ne yapıyordu? (ör. C girişi, 5 dk önce, otoparka girdi)", "");
  if (w == null) return;
  const t = w.trim(); if (!t) { toast("Yer yazmadın."); return; }
  if (!sendText(SEEN + " #S-" + a.id + " · " + t.slice(0, 200) + " · saat " + hm(new Date()))) toast("Önce sohbeti aç.");
}
function closeAsk(a) {
  const w = prompt("Neden kapatıyorsun? (ör. Site sakini çıktı / Polis ilgilendi / Bölgeden ayrıldı)", "");
  if (w == null) return;
  if (!sendText(CLOSE + " #S-" + a.id + " · " + (w.trim() || "Sorun yok").slice(0, 150))) toast("Önce sohbeti aç.");
}

let mo = null;
function watch() {
  const log = $("log"); if (!log) return;
  if (mo && mo.target === log) return;
  if (mo) mo.o.disconnect();
  const o = new MutationObserver(() => { if (!busy) { clearTimeout(watch.t); watch.t = setTimeout(scan, 80); } });
  o.observe(log, { childList: true, subtree: true, characterData: true });
  mo = { o, target: log };
  scan();
}
setInterval(() => { watch(); scan(); }, 30000);
setInterval(watch, 1500);

// ---- Form ----
let pg = null;
function openForm() {
  const U = window.NA_UI;
  if (!U || pg) return;
  if (!chatOpen()) { U.toast("Önce uyarının gideceği odayı ya da sohbeti aç, sonra tekrar dene."); return; }
  const { E, BS, IS } = U;
  const room = roomName();
  pg = U.page("⚠️ Şüpheli uyarısı", () => { pg = null; });
  const b = pg.body;
  b.appendChild(E("div", "", "📣 Uyarı şu sohbete gidecek: " + room + ". Sohbetteki herkes turuncu kart olarak görür.")).className = "sp-room";
  const v = { k: "v", plaka: "", arac: "", gor: "", act: [], ne: "", yer: "", saat: hm(new Date()), yon: "" };
  const lab = (t) => { const d = E("div", "", t); d.className = "sp-lab"; b.appendChild(d); return d; };
  const field = (key, ph, max, type, wrap) => {
    const i = E("input", IS); i.placeholder = ph; i.maxLength = max; if (type) i.type = type;
    i.value = v[key]; i.oninput = () => { v[key] = i.value; prev(); };
    (wrap || b).appendChild(i); return i;
  };
  lab("Ne şüpheli?");
  const kc = E("div"); kc.className = "na-chips"; b.appendChild(kc);
  const vb = E("div"), pb = E("div");
  const drawK = () => {
    kc.textContent = "";
    KINDS.forEach((o) => { const c = E("button", "", o[1]); c.type = "button"; c.className = "na-chip"; if (v.k === o[0]) { c.style.borderColor = "#fb8c00"; c.style.fontWeight = "800"; c.style.background = "rgba(255,152,0,.15)"; } c.onclick = () => { v.k = o[0]; drawK(); prev(); }; kc.appendChild(c); });
    vb.style.display = v.k === "v" ? "" : "none";
  };
  b.appendChild(vb);
  const l1 = E("div", "", "🚗 Plaka"); l1.className = "sp-lab"; vb.appendChild(l1);
  field("plaka", "ör. 16 ABC 123 (emin değilsen bildiğin kadarını)", 15, null, vb);
  const l2 = E("div", "", "Renk / marka / model"); l2.className = "sp-lab"; vb.appendChild(l2);
  field("arac", "ör. Beyaz Fiat Doblo, arka camı karartılmış", 60, null, vb);
  b.appendChild(pb);
  const l3 = E("div", "", "👤 Görünüş (kişi varsa)"); l3.className = "sp-lab"; pb.appendChild(l3);
  field("gor", "ör. 2 kişi, siyah montlu, şapkalı, sırt çantalı", 90, null, pb);
  lab("👁️ Ne yaptı? * (birini seç ya da yaz)");
  const ac = E("div"); ac.className = "na-chips"; b.appendChild(ac);
  const drawA = () => {
    ac.textContent = "";
    ACTS.forEach((x) => { const on = v.act.indexOf(x) >= 0; const c = E("button", "", (on ? "✓ " : "") + x); c.type = "button"; c.className = "na-chip"; if (on) { c.style.borderColor = "#fb8c00"; c.style.fontWeight = "800"; } c.onclick = () => { const i = v.act.indexOf(x); if (i >= 0) v.act.splice(i, 1); else if (v.act.length < 3) v.act.push(x); drawA(); prev(); }; ac.appendChild(c); });
  };
  drawA();
  const ne = field("ne", "Başka bir şey yaptıysa kısaca yaz", 90);
  ne.style.marginTop = "8px";
  lab("📍 Nerede görüldü? *"); const yer = field("yer", "ör. Arka otopark, B blok yanı", 70);
  lab("🕐 Saat"); field("saat", "ör. 02:14", 10, "time");
  lab("➡️ Gittiği yön (isteğe bağlı)"); field("yon", "ör. Ana caddeye doğru, Bursa yönüne", 60);
  const rule = E("div", "", "⚖️ Görünüşü ve davranışı tarif et; isim, etnik köken, din ya da benzeri bir ayrım yazma. Kesin olmayan bilgiyi suçlama gibi yazma. Uyarı bir dikkat çağrısıdır; tehlike varsa önce 112'yi ara."); rule.className = "sp-rule";
  b.appendChild(rule);
  lab("Önizleme");
  const pv = E("div"); pv.className = "sp-pre"; b.appendChild(pv);
  let id = newId();
  const build = () => {
    const parts = [MARK + " " + KN[v.k]];
    if (v.k === "v" && (v.plaka.trim() || v.arac.trim())) parts.push("🚗 " + [v.plaka.trim().toUpperCase(), v.arac.trim()].filter(Boolean).join(", "));
    if (v.gor.trim()) parts.push("👤 " + v.gor.trim());
    const acts = v.act.concat(v.ne.trim() ? [v.ne.trim()] : []);
    parts.push("👁️ " + (acts.join(", ") || "…"));
    parts.push("📍 " + (v.yer.trim() || "…") + (v.saat ? ", " + v.saat : ""));
    if (v.yon.trim()) parts.push("➡️ " + v.yon.trim());
    let t = parts.join(" · ") + " #S-" + id;
    while (t.length > 400 && parts.length > 3) { parts.splice(parts.length - 1, 1); t = parts.join(" · ") + " #S-" + id; }
    return t.slice(0, 400);
  };
  const prev = () => { pv.textContent = build().split(" · ").join("\n"); };
  drawK(); prev();
  const go = E("button", BS, "📣 Uyarıyı gönder"); go.type = "button"; go.className = "sp-go";
  go.onclick = () => {
    if (!v.act.length && !v.ne.trim()) { U.toast("Ne yaptığını seç ya da yaz."); return; }
    if (!v.yer.trim()) { U.toast("Nerede görüldüğünü yaz."); yer.focus(); return; }
    if (v.k === "v" && !v.plaka.trim() && !v.arac.trim()) { U.toast("Plakayı ya da aracın rengini / markasını yaz."); return; }
    if (!confirm(room + " sohbetine şüpheli uyarısı gönderilsin mi?")) return;
    const t = build();
    pg.close(false);
    setTimeout(() => {
      if (!sendText(t)) { U.toast("Uyarı gönderilemedi. Sohbeti açıp tekrar dene."); return; }
      U.toast("⚠️ Uyarı gönderildi. Sorun kalmayınca kartta ✅ Kapat'a bas.");
      try { if (window.NA_DEFTER_ADD) window.NA_DEFTER_ADD("⚠️ Şüpheli uyarısı verildi (" + room + "): " + t.replace(/ #S-.*$/, "").replace(MARK + " ", "")); } catch (e) {}
      id = newId();
    }, 350);
  };
  b.appendChild(go);
  const tip = E("p", "margin-top:12px"); tip.className = "na-mute";
  tip.textContent = "Aynı aracı ya da kişiyi başka bir yerde gören, kartta 👀 Burada da gördüm'e basar; böylece hareketi izlenir. Uyarılar 24 saat sonra şeritten kalkar.";
  b.appendChild(tip);
}

// ➕ menüsüne "Şüpheli uyarısı"
function addBtn() {
  const f = $("sf"); if (!f || f.querySelector(".sp-btn")) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "sp-btn"; b.textContent = "⚠️"; b.title = "Şüpheli bildir";
  b.setAttribute("aria-label", "Şüpheli uyarısı");
  b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openForm(); };
  const send = f.querySelector("button:not([type=button])");
  if (send) f.insertBefore(b, send); else f.appendChild(b);
}
setInterval(addBtn, 1200);
addBtn();

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "supheli", o: 0.92, ic: "⚠️", n: "Şüpheli uyarısı", d: "Şüpheli kişi / araç için bölgeye uyarı", open: openForm });
