// 🚨 Kayıp çocuk / kişi anonsu: açık olan sohbete (oda ya da özel sohbet) acil anons gönderir.
// Anons normal bir mesaj olarak gider (küfür filtresi, hız sınırı ve oda bildirimi aynen çalışır); sohbette kırmızı kart olarak görünür.
// Kartta "👀 Gördüm" (yer bildir) ve "✅ Bulundu" düğmeleri var. Bulundu denince kart yeşile döner, üstteki uyarı şeridi kalkar.
// Aktif (bulunmamış, 12 saatten yeni) anonslar sohbetin üstünde kırmızı şeritte durur.
// 📷 Fotoğraf eklenebilir: anonstan hemen sonra uygulamanın kendi fotoğraf gönderme yoluyla gider
// (küçültme ve uygunsuz içerik denetimi, sohbetteki her fotoğraf gibi aynen uygulanır).
// Hiçbir şey ayrıca saklanmaz; anons sohbetteki mesajın kendisidir. Gönderilen anons nöbet defterine de not düşülür.
const MARK = "🚨 KAYIP", FOUND = "✅ BULUNDU", SEEN = "👀 GÖRÜLDÜ";
const KINDS = [["c", "👦 Çocuk"], ["a", "👤 Yetişkin"], ["o", "👴 Yaşlı"], ["e", "♿ Engelli / hasta"]];
const KN = { c: "ÇOCUK", a: "KİŞİ", o: "YAŞLI", e: "KİŞİ (engelli/hasta)" };
const MAXAGE = 12 * 60; // dakika
const $ = (i) => document.getElementById(i);
const nowMin = () => Math.floor(Date.now() / 60000);
const newId = () => nowMin().toString(36).toUpperCase();
const ageMin = (id) => { const n = parseInt(String(id).toLowerCase(), 36); return isNaN(n) ? 1e9 : nowMin() - n; };
const hm = (d) => String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");

const st = document.createElement("style");
st.textContent =
  // Sohbetteki kartlar
  "html body #log .msg.kp-card{background:linear-gradient(150deg,rgba(229,57,53,.26),rgba(229,57,53,.10))!important;border:1.5px solid rgba(255,90,90,.75)!important;box-shadow:0 8px 22px -10px rgba(229,57,53,.8)!important}" +
  "html body #log .msg.kp-card.kp-ok{background:linear-gradient(150deg,rgba(46,160,90,.22),rgba(46,160,90,.07))!important;border-color:rgba(70,200,120,.65)!important;box-shadow:none!important}" +
  "html body #log .msg.kp-card>p{display:none!important}" +
  ".kp-h{display:flex;align-items:center;gap:8px;margin:4px 0 6px;font-weight:900;font-size:16px;letter-spacing:.3px;color:#ff6b6b}.kp-ok .kp-h{color:#3ecf8e}" +
  ".kp-h i{font-style:normal;font-size:20px;animation:kpB 1s infinite}.kp-ok .kp-h i{animation:none}" +
  ".kp-l{font-size:15px;line-height:1.45;margin:2px 0;overflow-wrap:anywhere}" +
  ".kp-st{font-size:13px;font-weight:700;margin-top:6px;color:#3ecf8e}" +
  ".kp-b{display:flex;gap:6px;margin-top:9px}.kp-b button{flex:1;border:0;border-radius:11px;padding:9px 6px;font-weight:800;font-size:14px;cursor:pointer;font-family:inherit}" +
  ".kp-b .kp-see{background:rgba(255,255,255,.14);color:inherit;border:1px solid rgba(255,255,255,.25)}.kp-b .kp-fnd{background:#2ea05a;color:#fff}" +
  "html body #log .msg.kp-mini{border-left:4px solid #ff6b6b!important}html body #log .msg.kp-mini.kp-g{border-left-color:#3ecf8e!important}" +
  "@keyframes kpB{50%{opacity:.35}}" +
  // Sohbetin üstündeki şerit
  ".kp-bar{position:sticky;top:0;z-index:5;margin:0 0 8px;padding:10px 12px;border-radius:14px;display:flex;align-items:center;gap:10px;cursor:pointer;" +
  "background:linear-gradient(135deg,#c62828,#e53935);color:#fff;box-shadow:0 8px 20px -8px rgba(229,57,53,.9)}" +
  ".kp-bar i{font-style:normal;font-size:22px;animation:kpB 1s infinite}.kp-bar div{flex:1;min-width:0}.kp-bar b{display:block;font-size:14.5px}.kp-bar span{display:block;font-size:12.5px;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".kp-bar em{font-style:normal;font-size:12.5px;font-weight:800;background:rgba(255,255,255,.2);border-radius:8px;padding:4px 8px}" +
  // Form
  ".kp-room{padding:10px 12px;border-radius:12px;background:rgba(229,57,53,.12);border:1px solid rgba(229,57,53,.35);font-size:14px;margin-bottom:12px}" +
  ".kp-lab{font-size:14px;font-weight:700;margin:12px 0 6px}" +
  ".kp-pre{white-space:pre-wrap;font-size:14px;line-height:1.45;padding:10px 12px;border-radius:12px;border:1px dashed rgba(255,90,90,.6);background:rgba(229,57,53,.07)}" +
  ".kp-ph{display:flex;align-items:center;gap:10px;margin-top:4px}.kp-ph img{width:84px;height:84px;object-fit:cover;border-radius:12px;border:2px solid rgba(255,90,90,.6)}" +
  ".kp-go{width:100%;margin-top:14px;border:0!important;border-radius:14px!important;padding:14px!important;font-size:16.5px!important;font-weight:900!important;background:linear-gradient(135deg,#c62828,#e53935)!important;color:#fff!important}";
document.head.appendChild(st);

// Sohbete mesaj gönder (uygulamanın kendi gönderme yolu: filtre, hız sınırı ve bildirim çalışır)
function sendText(text) {
  const f = $("sf"), inp = $("in");
  if (!f || !inp || f.offsetParent === null) return false;
  const prev = inp.value;
  inp.value = text.slice(0, 400);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  try { if (f.requestSubmit) f.requestSubmit(); else { const b = f.querySelector("button[type=submit],button:not([type=button])"); if (b) b.click(); } } catch (e) { return false; }
  setTimeout(() => { if (prev && !inp.value) { inp.value = prev; inp.dispatchEvent(new Event("input", { bubbles: true })); } }, 500);
  return true;
}
const roomName = () => (($("rt") || {}).textContent || "").trim();
const chatOpen = () => { const f = $("sf"); return !!(f && f.offsetParent !== null && roomName()); };

// 📷 Fotoğrafı uygulamanın kendi fotoğraf yolundan gönder (media.js: küçültme + denetim + gönderme)
function sendPhoto(file) {
  const pb = document.querySelector("#sf button.phb");
  if (!pb) return false;
  let cap = null;
  const orig = HTMLInputElement.prototype.click;
  // Fotoğraf düğmesinin açtığı dosya kutusunu yakala (seçim penceresi açılmadan)
  HTMLInputElement.prototype.click = function () { if (this.type === "file" && !cap) { cap = this; return; } return orig.call(this); };
  try { pb.click(); } catch (e) {} finally { HTMLInputElement.prototype.click = orig; }
  if (!cap) return false;
  try {
    const dt = new DataTransfer(); dt.items.add(file);
    cap.files = dt.files;
    cap.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  } catch (e) { return false; }
}

// ---- Anons metni: "🚨 KAYIP ÇOCUK · … · … #K-ID" ----
function parse(t) {
  const m = /#K-([0-9A-Z]{4,8})\s*$/.exec(t);
  if (!m) return null;
  const body = t.slice(0, m.index).trim();
  const parts = body.split(" · ").map((x) => x.trim()).filter(Boolean);
  return { id: m[1], head: parts.shift() || MARK, lines: parts };
}
function txtOf(msg) { const p = msg.querySelector(":scope > p"); return p ? p.textContent : ""; }

// ---- Sohbetteki mesajları kart yap; aktif anonsları şeritte göster ----
let busy = false, bar = null;
function scan() {
  const log = $("log"); if (!log || busy) return;
  busy = true;
  try {
    const msgs = Array.from(log.querySelectorAll(".msg"));
    const found = {}, seen = {};
    msgs.forEach((m) => {
      const t = txtOf(m);
      let x;
      if (t.indexOf(FOUND) === 0 && (x = /#K-([0-9A-Z]{4,8})/.exec(t))) { const w = m.querySelector(".who"); found[x[1]] = (w && w.textContent) || "Biri"; }
      if (t.indexOf(SEEN) === 0 && (x = /#K-([0-9A-Z]{4,8})/.exec(t))) seen[x[1]] = (seen[x[1]] || 0) + 1;
    });
    const active = [];
    msgs.forEach((m) => {
      const t = txtOf(m);
      if (t.indexOf(FOUND) === 0 || t.indexOf(SEEN) === 0) {
        if (!m.classList.contains("kp-mini")) m.classList.add("kp-mini");
        m.classList.toggle("kp-g", t.indexOf(FOUND) === 0);
        return;
      }
      if (t.indexOf(MARK) !== 0) return;
      const a = parse(t); if (!a) return;
      const ok = !!found[a.id], old = ageMin(a.id) > MAXAGE;
      const sig = a.id + "|" + ok + "|" + old + "|" + (seen[a.id] || 0);
      if (m.dataset.kp !== sig) {
        m.dataset.kp = sig;
        m.classList.add("kp-card"); m.classList.toggle("kp-ok", ok);
        m.querySelectorAll(":scope > .kp-x").forEach((e) => e.remove());
        const box = document.createElement("div"); box.className = "kp-x";
        const h = document.createElement("div"); h.className = "kp-h";
        const ic = document.createElement("i"); ic.textContent = ok ? "✅" : "🚨"; h.appendChild(ic);
        h.appendChild(document.createTextNode(a.head.replace("🚨 ", "") + (ok ? " BULUNDU" : "")));
        box.appendChild(h);
        a.lines.filter((l) => l.indexOf("Görürseniz") !== 0).forEach((l) => { const d = document.createElement("div"); d.className = "kp-l"; d.textContent = l; box.appendChild(d); });
        if (seen[a.id] && !ok) { const s = document.createElement("div"); s.className = "kp-st"; s.style.color = "#ffd166"; s.textContent = "👀 " + seen[a.id] + " görüldü bildirimi var (aşağıda)"; box.appendChild(s); }
        if (ok) { const s = document.createElement("div"); s.className = "kp-st"; s.textContent = "✅ " + found[a.id] + " bulundu dedi. Arama bitti."; box.appendChild(s); }
        else if (old) { const s = document.createElement("div"); s.className = "kp-st"; s.style.color = "var(--mute,#8da0b6)"; s.textContent = "Bu anons 12 saatten eski."; box.appendChild(s); }
        else {
          const bb = document.createElement("div"); bb.className = "kp-b";
          const see = document.createElement("button"); see.type = "button"; see.className = "kp-see"; see.textContent = "👀 Gördüm";
          see.onclick = (e) => { e.stopPropagation(); seenAsk(a); };
          const fnd = document.createElement("button"); fnd.type = "button"; fnd.className = "kp-fnd"; fnd.textContent = "✅ Bulundu";
          fnd.onclick = (e) => { e.stopPropagation(); foundAsk(a); };
          bb.appendChild(see); bb.appendChild(fnd); box.appendChild(bb);
        }
        const p = m.querySelector(":scope > p");
        if (p) p.insertAdjacentElement("afterend", box); else m.appendChild(box);
      }
      if (!ok && !old) active.push({ a, m });
    });
    drawBar(log, active);
  } finally { busy = false; }
}
function drawBar(log, active) {
  if (!active.length) { if (bar) { bar.remove(); bar = null; } return; }
  const x = active[active.length - 1];
  const key = x.a.id + "|" + active.length;
  if (!bar) { bar = document.createElement("div"); bar.className = "kp-bar"; bar.setAttribute("role", "alert"); }
  if (bar.dataset.k !== key) {
    bar.dataset.k = key; bar.textContent = "";
    const i = document.createElement("i"); i.textContent = "🚨"; bar.appendChild(i);
    const d = document.createElement("div");
    const b = document.createElement("b"); b.textContent = x.a.head.replace("🚨 ", "") + " ARANIYOR"; d.appendChild(b);
    const s = document.createElement("span"); s.textContent = x.a.lines.filter((l) => l.indexOf("Görürseniz") !== 0).slice(0, 2).join(" · "); d.appendChild(s);
    bar.appendChild(d);
    const e = document.createElement("em"); e.textContent = active.length > 1 ? active.length + " anons" : "Göster"; bar.appendChild(e);
  }
  bar.onclick = () => { const m = active[active.length - 1].m; try { m.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { m.scrollIntoView(); } };
  if (bar.parentNode !== log || log.firstChild !== bar) log.insertBefore(bar, log.firstChild);
}
function foundAsk(a) {
  if (!confirm("Kayıp bulundu mu? Herkese \"Bulundu\" bildirilecek ve arama bitecek.")) return;
  const who = a.lines[0] || "";
  if (!sendText(FOUND + " #K-" + a.id + " · " + (who ? who + " " : "") + "bulundu, aramayı bırakabilirsiniz. Teşekkürler 🙏")) toast("Önce sohbeti aç.");
}
function seenAsk(a) {
  const w = prompt("Nerede ve ne zaman gördün? (ör. Otopark B katı, 2 dk önce)", "");
  if (w == null) return;
  const t = w.trim(); if (!t) { toast("Yer yazmadın."); return; }
  if (!sendText(SEEN + " #K-" + a.id + " · " + t.slice(0, 200) + " · saat " + hm(new Date()))) toast("Önce sohbeti aç.");
}
function toast(m) { const t = $("toast"); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200); }

let mo = null;
function watch() {
  const log = $("log"); if (!log) return;
  if (mo && mo.target === log) return;
  if (mo) mo.o.disconnect();
  const o = new MutationObserver(() => { if (!busy) { clearTimeout(watch.t); watch.t = setTimeout(scan, 60); } });
  o.observe(log, { childList: true, subtree: true, characterData: true });
  mo = { o, target: log };
  scan();
}
setInterval(() => { watch(); scan(); }, 30000);
setInterval(watch, 1500);

// ---- Anons formu ----
let pg = null;
function openForm() {
  const U = window.NA_UI;
  if (!U || pg) return;
  if (!chatOpen()) { U.toast("Önce anonsun gideceği odayı ya da sohbeti aç, sonra tekrar dene."); return; }
  const { E, BS, IS } = U;
  const room = roomName();
  pg = U.page("🚨 Kayıp anonsu", () => { pg = null; });
  const b = pg.body;
  const r = E("div"); r.className = "kp-room"; r.textContent = "📣 Anons şu sohbete gidecek: " + room + ". Sohbetteki herkes kırmızı kart olarak görür, bildirimi açık olanlara bildirim gider.";
  b.appendChild(r);
  const v = { k: "c", g: "", age: "", boy: "", kiy: "", yer: "", saat: hm(new Date()), ek: "" };
  const lab = (t) => { const d = E("div", "", t); d.className = "kp-lab"; b.appendChild(d); };
  const chips = (list, key, after) => {
    const w = E("div"); w.className = "na-chips"; b.appendChild(w);
    const draw = () => {
      w.textContent = "";
      list.forEach((o) => {
        const c = E("button", "", o[1]); c.type = "button"; c.className = "na-chip";
        if (v[key] === o[0]) { c.style.borderColor = "#e53935"; c.style.fontWeight = "800"; c.style.background = "rgba(229,57,53,.15)"; }
        c.onclick = () => { v[key] = v[key] === o[0] && key === "g" ? "" : o[0]; draw(); prev(); if (after) after(); };
        w.appendChild(c);
      });
    };
    draw();
  };
  const field = (key, ph, max, type) => {
    const i = E("input", IS); i.placeholder = ph; i.maxLength = max; if (type) i.type = type;
    i.value = v[key]; i.oninput = () => { v[key] = i.value; prev(); };
    b.appendChild(i); return i;
  };
  lab("Kim kayıp?"); chips(KINDS, "k");
  lab("Cinsiyet"); chips([["e", "Erkek"], ["k", "Kız / Kadın"]], "g");
  const row = E("div"); row.className = "na-row"; row.style.marginTop = "12px"; b.appendChild(row);
  const a1 = E("input", IS); a1.placeholder = "Yaşı (ör. 6)"; a1.maxLength = 12; a1.inputMode = "numeric"; a1.oninput = () => { v.age = a1.value; prev(); };
  const a2 = E("input", IS); a2.placeholder = "Boyu (ör. 110 cm)"; a2.maxLength = 15; a2.oninput = () => { v.boy = a2.value; prev(); };
  row.appendChild(a1); row.appendChild(a2);
  lab("👕 Kıyafeti ve görünüşü *"); const kiy = field("kiy", "ör. Kırmızı mont, mavi kot, sarı saçlı, sırt çantalı", 120);
  lab("📍 Son görüldüğü yer *"); const yer = field("yer", "ör. B girişi, oyun alanı yanı", 80);
  lab("🕐 Son görüldüğü saat"); field("saat", "ör. 14:20", 10, "time");
  lab("ℹ️ Ek bilgi (isteğe bağlı)"); field("ek", "ör. Adı Ali, Türkçe bilmiyor, annesi danışmada", 90);
  // 📷 Fotoğraf (isteğe bağlı)
  lab("📷 Fotoğraf (isteğe bağlı)");
  let photo = null, purl = "";
  const fin = E("input"); fin.type = "file"; fin.accept = "image/*"; fin.style.display = "none"; b.appendChild(fin);
  const phw = E("div"); phw.className = "kp-ph"; b.appendChild(phw);
  const drawPh = () => {
    phw.textContent = "";
    if (photo) {
      const im = E("img"); im.src = purl; im.alt = "Seçilen fotoğraf"; phw.appendChild(im);
      const ch = E("button", BS, "🔄 Değiştir"); ch.type = "button"; ch.onclick = () => fin.click(); phw.appendChild(ch);
      const rm = E("button", BS, "✕"); rm.type = "button"; rm.title = "Fotoğrafı kaldır"; rm.onclick = () => { if (purl) URL.revokeObjectURL(purl); photo = null; purl = ""; drawPh(); }; phw.appendChild(rm);
    } else {
      const pk = E("button", BS + ";width:100%", "📷 Fotoğraf seç"); pk.type = "button"; pk.onclick = () => fin.click(); phw.appendChild(pk);
    }
  };
  fin.onchange = () => {
    const f = fin.files && fin.files[0]; fin.value = "";
    if (!f) return;
    if (!/^image\//.test(f.type) || f.type === "image/gif") { U.toast("Lütfen bir fotoğraf seç (GIF olmaz)."); return; }
    if (purl) URL.revokeObjectURL(purl);
    photo = f; purl = URL.createObjectURL(f); drawPh();
  };
  drawPh();
  const note = E("p", "margin:10px 0 0"); note.className = "na-mute";
  note.textContent = "Fotoğraf anonsun hemen altına gider; sohbetteki her fotoğraf gibi küçültülür ve otomatik denetimden geçer. Tam ad-soyad, adres ya da telefon numarası yazma.";
  b.appendChild(note);
  lab("Önizleme");
  const pv = E("div"); pv.className = "kp-pre"; b.appendChild(pv);
  let id = newId();
  const build = () => {
    const who = [v.g === "e" ? "Erkek" : v.g === "k" ? (v.k === "c" ? "Kız" : "Kadın") : "", v.age.trim() ? v.age.trim().replace(/\s*yaş\s*$/i, "") + " yaş" : "", v.boy.trim()].filter(Boolean).join(", ");
    const parts = [MARK + " " + KN[v.k]];
    if (who) parts.push("👤 " + who);
    parts.push("👕 " + (v.kiy.trim() || "…"));
    parts.push("📍 Son görüldü: " + (v.yer.trim() || "…") + (v.saat ? ", " + v.saat : ""));
    if (v.ek.trim()) parts.push("ℹ️ " + v.ek.trim());
    parts.push("Görürseniz kartta 👀 Gördüm'e basın");
    let t = parts.join(" · ") + " #K-" + id;
    if (t.length > 400) { parts.pop(); t = parts.join(" · ") + " #K-" + id; }
    return t.slice(0, 400);
  };
  const prev = () => { pv.textContent = build().split(" · ").join("\n"); };
  prev();
  const go = E("button", BS, "📣 Anonsu gönder"); go.type = "button"; go.className = "kp-go";
  go.onclick = () => {
    if (!v.kiy.trim()) { U.toast("Kıyafetini ya da görünüşünü yaz."); kiy.focus(); return; }
    if (!v.yer.trim()) { U.toast("Son görüldüğü yeri yaz."); yer.focus(); return; }
    if (!confirm(room + " sohbetine kayıp anonsu gönderilsin mi?")) return;
    const t = build(), ph = photo;
    pg.close(false);
    setTimeout(() => {
      if (!sendText(t)) { U.toast("Anons gönderilemedi. Sohbeti açıp tekrar dene."); return; }
      U.toast("🚨 Anons gönderildi. Bulununca kartta ✅ Bulundu'ya bas.");
      // Fotoğraf anonsun hemen arkasından (mesaj hız sınırına takılmasın diye biraz bekleyerek)
      if (ph) setTimeout(() => { if (!sendPhoto(ph)) U.toast("Fotoğraf gönderilemedi. Sohbete 📷 Fotoğraf düğmesiyle ayrıca gönder."); else U.toast("📷 Fotoğraf denetleniyor ve gönderiliyor…"); }, 3500);
      try { if (window.NA_DEFTER_ADD) window.NA_DEFTER_ADD("🚨 Kayıp anonsu verildi (" + room + "): " + t.replace(/ #K-.*$/, "").replace(MARK + " ", "")); } catch (e) {}
      id = newId();
    }, 350);
  };
  b.appendChild(go);
  const tip = E("p", "margin-top:12px"); tip.className = "na-mute";
  tip.textContent = "Anons, sohbetin üstünde kırmızı şerit olarak durur. Kayıp bulununca kim olursa kartta ✅ Bulundu'ya bassın; şerit herkesten kalkar. 12 saatten eski anonslar şeritte gösterilmez.";
  b.appendChild(tip);
}

// ➕ menüsüne "Kayıp anonsu" (altbar.js mesaj kutusundaki düğmeleri ➕ menüsüne taşır)
function addBtn() {
  const f = $("sf"); if (!f || f.querySelector(".kp-btn")) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "kp-btn"; b.textContent = "🚨"; b.title = "Kayıp anonsu";
  b.setAttribute("aria-label", "Kayıp anonsu");
  b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openForm(); };
  const send = f.querySelector("button:not([type=button])");
  if (send) f.insertBefore(b, send); else f.appendChild(b);
}
setInterval(addBtn, 1200);
addBtn();

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "kayip", o: 0.9, ic: "🚨", n: "Kayıp anonsu", d: "Kayıp çocuk / kişi için sohbete acil anons", open: openForm });
