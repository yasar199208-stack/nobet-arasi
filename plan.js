// 🚇 BursaRay çalışma planı: istasyon görev kodları, çalışma ve mola saatleri (aranabilir).
// 🔒 Plan uygulama dosyasında DEĞİL, Firebase'de durur: yalnızca 🏛️ Belediye Güvenlik üyeleri ve yönetici okuyabilir.
// Yönetici her ay yeni PDF'i seçip "☁️ Yayınla" ile bütün belediye üyelerine gönderir.
// Vardiya ekranında "📻 Telsiz kodları" düğmesinin altına "🚇 Çalışma planı" düğmesi ekler.
// Kendi istasyonunun kodları vardiya türü olarak takvime eklenebilir; ana ekranda bugünkü görev ve mola saati görünür.
// Yönetici yeni plan yayınlayınca belediye üyelerine uygulama içinde "yeni plan" bildirimi çıkar.
import { getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const CK = "na_plan_liste", MK = "na_plan_benim", SEEN = "na_plan_gordum", CHK = "na_plan_kontrol", VK = "na_vardiya_v1";
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const BS = "border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:10px 14px;font-size:15px;cursor:pointer;font-family:inherit";
const IS = "box-sizing:border-box;padding:12px;font-size:16px;border-radius:12px;border:1px solid var(--line,#333);background:transparent;color:inherit;font-family:inherit";
const fo = (s) => String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

// PDF satırlarından planı çıkarır. Satır: "KES 4B 15:00 23:00 8:00 19:00 19:30 [açıklama]"
// İstasyon adı (ve sıra no + istasyon kodu) aynı satırın başında ya da ayrı satırlarda olabilir.
const DUTY = /([A-ZÇĞİÖŞÜ]{3})\s+(\d{1,2}[A-D]|[A-D]\d)\s+(\d{1,2}:\d\d)\s+(\d{1,2}:\d\d)\s+(\d{1,2}:\d\d)\s+(\d{1,2}:\d\d)\s+(\d{1,2}:\d\d)\s*(.*)$/;
const SKIP = /SIRA|GÖREV|BAŞLAMA|BİTİŞ|SAATLERİ|AÇIKLAMA|KODU|ÇALIŞMA PLANI|^BURSARAY$|NOT:|Hazırlama|pik saatler|\(sabah|değiştiricisiz|Sayfa \d/;
export function parsePlan(lines) {
  let gec = "", pend = [];
  const map = {}, order = [];
  const grp = (p) => { if (!map[p]) { map[p] = { s: "", k: "", n: [], p: p, r: [] }; order.push(p); } return map[p]; };
  const frag = (t) => {
    t = t.trim(); if (!t) return;
    const m = t.match(/^(\d{1,2})(?:\s+(\d{2}))?(?:\s+(.*))?$/);
    if (m) pend.push({ s: m[1], k: m[2] || "", n: m[3] || "" }); else pend.push({ n: t });
  };
  lines.forEach((raw) => {
    const l = String(raw || "").replace(/\s+/g, " ").trim(); if (!l) return;
    const g = l.match(/Geçerlilik\s+(\d\d\.\d\d\.\d{4})/); if (g) { gec = g[1]; return; }
    const d = l.match(DUTY);
    if (d) {
      const before = l.slice(0, d.index); if (before.trim()) frag(before);
      const G = grp(d[1]);
      pend.forEach((f) => { if (f.s && !G.s) G.s = f.s; if (f.k && !G.k) G.k = f.k; if (f.n) G.n.push(f.n); });
      pend = [];
      G.r.push([d[1] + " " + d[2], d[3], d[4], d[6], d[7], d[8].trim()]);
      return;
    }
    if (SKIP.test(l)) return;
    frag(l);
  });
  // Sonda kalan ad parçası (ör. "41 TREN İÇİ DEVRİYE" ayrı satırdaysa) son gruba
  if (pend.length && order.length) { const G = map[order[order.length - 1]]; pend.forEach((f) => { if (f.s && !G.s) G.s = f.s; if (f.n) G.n.push(f.n); }); }
  const st = order.map((p) => { const G = map[p]; return [G.s, G.k, G.n.join(" ").replace(/\s+-\s*$/, "").replace(/\s+/g, " ").trim() || p, G.r]; });
  return { gec: gec, st: st };
}

let P = null, admin = false, seeded = false;
const stamp = (d) => { try { return String(d.at && d.at.toMillis ? d.at.toMillis() : (JSON.parse(d.g || "{}").gec || "")); } catch (e) { return ""; } };
const title = (s) => String(s || "").toLocaleLowerCase("tr").replace(/(^|[\s-])(\S)/g, (m, a, b) => a + b.toLocaleUpperCase("tr"));
async function loadPlan() {
  if (!getApps().length) return { st: "err" };
  const db = getFirestore(), u = getAuth().currentUser;
  if (!u) return { st: "locked" };
  try { const a = await getDoc(doc(db, "config", "admin")); admin = a.exists() && a.data().uid === u.uid; } catch (e) { admin = false; }
  try {
    const s = await getDoc(doc(db, "muniData", "plan"));
    if (s.exists()) {
      const x = JSON.parse(s.data().g || "null");
      if (x && Array.isArray(x.st)) { P = x; seeded = false; try { localStorage.setItem(CK, s.data().g); localStorage.setItem(SEEN, stamp(s.data())); } catch (e) {} hideNote(); return { st: "ok" }; }
    }
    if (admin) {
      P = { gec: "", st: [] }; seeded = true; return { st: "ok" };
    }
    return { st: "empty" };
  } catch (e) {
    if (e && e.code === "permission-denied") { try { localStorage.removeItem(CK); } catch (x) {} return { st: "locked" }; }
    try { const x = JSON.parse(localStorage.getItem(CK) || "null"); if (x && Array.isArray(x.st)) { P = x; return { st: "ok", off: true }; } } catch (x) {}
    return { st: "err" };
  }
}

// Vardiya harfi: 1A sabah, 2B akşam, 5C gece, 3D ara; tren devriyesi A1/B1/D1
const kind = (code) => { const c = code.split(" ")[1] || ""; const L = /[A-D]$/.test(c) ? c.slice(-1) : c[0]; return L; };
const KIND = { A: ["☀️", "Sabah"], B: ["🌇", "Akşam"], C: ["🌙", "Gece"], D: ["🔁", "Ara"] };

function open() {
  const ov = E("div", "position:fixed;inset:0;z-index:99999;background:var(--bg,#0f1320);color:var(--text,#eee);overflow:auto;padding:14px;font-family:inherit");
  const top = E("div", "display:flex;align-items:center;gap:10px"); const bk = E("button", BS, "← Geri"); bk.type = "button";
  top.appendChild(bk); top.appendChild(E("b", "font-size:17px", "🚇 Çalışma planı")); ov.appendChild(top);
  document.body.appendChild(ov);
  const close = () => { try { ov.remove(); } catch (e) {} window.removeEventListener("popstate", close); };
  bk.onclick = () => { close(); try { if (history.state && history.state.pl) history.back(); } catch (e) {} };
  try { history.pushState({ pl: 1, vdb: 1 }, ""); window.addEventListener("popstate", close); } catch (e) {}
  const body = E("div"); ov.appendChild(body);
  body.appendChild(E("div", "margin-top:24px;opacity:.8", "Yükleniyor…"));
  loadPlan().then((r) => {
    if (!ov.isConnected) return;
    body.innerHTML = "";
    if (r.st === "locked") {
      const b = E("div", "margin-top:24px;padding:16px;border:1px solid var(--lamp,#f0c24b);border-radius:14px;text-align:center");
      b.appendChild(E("div", "font-size:40px", "🔒"));
      b.appendChild(E("div", "font-weight:700;font-size:17px;margin-top:6px", "Çalışma planı sadece belediye çalışanlarına açık"));
      b.appendChild(E("div", "margin-top:8px;opacity:.85;font-size:14.5px;line-height:1.5", "Görmek için 🏛️ Belediye Güvenlik bölümüne kurumunun verdiği kodla katıl."));
      const j = E("button", BS + ";width:100%;margin-top:14px;font-weight:700", "🏛️ Belediye Güvenlik'e katıl"); j.type = "button";
      j.onclick = () => { bk.onclick(); setTimeout(() => { const m = document.querySelector("#rooms .room.muni"); if (m) m.click(); }, 250); };
      b.appendChild(j); body.appendChild(b); return;
    }
    if (r.st !== "ok") {
      body.appendChild(E("div", "margin-top:24px;padding:14px;border:1px solid var(--line,#333);border-radius:14px", r.st === "empty" ? "Çalışma planı henüz yüklenmedi. Yönetici yayınlayınca burada görünecek." : "Plan alınamadı. İnternet bağlantını kontrol edip tekrar aç."));
      return;
    }
    main(body, r);
  });
}

function main(body, r) {
  let q = "", kf = "", msg = "", draft = null;
  const myGet = () => { try { return localStorage.getItem(MK) || ""; } catch (e) { return ""; } };
  const find = (code) => { for (const s of P.st) for (const x of s[3]) if (x[0] === code) return [s, x]; return null; };
  const row = (s, x, big) => {
    const k = KIND[kind(x[0])] || ["•", ""];
    const l = E("div", big ? "margin-top:6px" : "display:flex;align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid var(--line,#2a3045);cursor:pointer");
    if (big) {
      l.appendChild(E("div", "font-size:28px;font-weight:800;letter-spacing:1px", x[0]));
      l.appendChild(E("div", "font-size:14px;opacity:.85;margin-top:2px", s[2] + (s[1] ? " · istasyon " + s[1] : "")));
      l.appendChild(E("div", "font-size:20px;font-weight:700;margin-top:8px", k[0] + " " + x[1] + " – " + x[2]));
      l.appendChild(E("div", "font-size:16px;margin-top:4px", "☕ Mola " + x[3] + " – " + x[4]));
      if (x[5]) l.appendChild(E("div", "font-size:14px;margin-top:6px;color:var(--lamp,#f0c24b)", "ℹ️ " + x[5]));
      return l;
    }
    l.appendChild(E("b", "font-size:16px;min-width:74px;letter-spacing:.5px", x[0]));
    const t = E("div", "flex:1;min-width:0");
    t.appendChild(E("div", "font-size:15.5px", k[0] + " " + x[1] + " – " + x[2]));
    t.appendChild(E("div", "font-size:13px;opacity:.8;margin-top:2px", "☕ Mola " + x[3] + " – " + x[4]));
    if (x[5]) t.appendChild(E("div", "font-size:12.5px;margin-top:3px;color:var(--lamp,#f0c24b)", x[5]));
    l.appendChild(t);
    l.onclick = () => { try { localStorage.setItem(MK, x[0]); } catch (e) {} msg = "⭐ " + x[0] + " görev kodun olarak kaydedildi."; draw(); try { body.parentNode.scrollTop = 0; } catch (e) {} };
    return l;
  };
  const publish = async (data, btn) => {
    const js = JSON.stringify(data);
    btn.disabled = true; btn.textContent = "Yayınlanıyor…";
    try {
      await setDoc(doc(getFirestore(), "muniData", "plan"), { g: js, by: getAuth().currentUser.uid, at: serverTimestamp() });
      P = data; seeded = false; draft = null;
      try { localStorage.setItem(CK, js); } catch (e) {}
      msg = "✅ Yayınlandı. Belediye üyeleri artık bu planı görüyor.";
    } catch (e) { msg = e && e.code === "permission-denied" ? "Yayınlanamadı: Firestore kurallarını güncelledin mi?" : "Yayınlanamadı. İnternetini kontrol et."; }
    draw();
  };
  const draw = () => {
    body.innerHTML = "";
    if (r.off) body.appendChild(E("div", "margin-top:12px;font-size:13px;opacity:.8", "📴 İnternet yok: telefondaki son kopya gösteriliyor."));
    if (msg) { body.appendChild(E("div", "margin-top:12px;padding:10px;border-radius:12px;background:rgba(240,194,75,.15)", msg)); msg = ""; }
    // Yönetici: ilk yayın ve her ay yeni PDF
    if (admin) {
      const pub = E("div", "margin-top:12px;padding:12px;border:1px solid " + (seeded || draft ? "#ff8a5b" : "var(--line,#333)") + ";border-radius:14px");
      pub.appendChild(E("div", "font-weight:700", "☁️ Yönetici: belediye üyeleri için yayınla"));
      if (draft) {
        const n = draft.st.reduce((a, s) => a + s[3].length, 0);
        pub.appendChild(E("div", "font-size:13.5px;margin-top:6px;line-height:1.45", "Yeni PDF okundu: " + draft.st.length + " istasyon, " + n + " görev kodu" + (draft.gec ? " · geçerlilik " + draft.gec : "") + ". Aşağıda kontrol et, doğruysa yayınla."));
        const pb = E("button", BS + ";width:100%;margin-top:8px;font-weight:700;background:var(--lamp,#f0c24b);color:#111;border-color:var(--lamp,#f0c24b)", "☁️ Yeni planı yayınla"); pb.type = "button";
        pb.onclick = () => publish(draft, pb); pub.appendChild(pb);
        const cx = E("button", BS + ";width:100%;margin-top:8px", "Vazgeç"); cx.type = "button"; cx.onclick = () => { draft = null; draw(); }; pub.appendChild(cx);
      } else {
        pub.appendChild(E("div", "font-size:13px;opacity:.85;margin-top:6px;line-height:1.45", seeded ? "Plan henüz yüklenmedi. Çalışma planı PDF'ini seç ve oku; kontrol edip yayınla." : "Yeni ayın planı gelince PDF'ini seç ve oku; kontrol edip yayınla. PDF telefonunda okunur, dosyanın kendisi hiçbir yere gönderilmez."));
        const fi = E("input", "margin-top:8px;max-width:100%"); fi.type = "file"; fi.accept = ".pdf,application/pdf"; pub.appendChild(fi);
        const rb = E("button", BS + ";width:100%;margin-top:8px", "📄 PDF'i oku"); rb.type = "button";
        rb.onclick = async () => {
          const f = fi.files && fi.files[0]; if (!f) { msg = "Önce PDF dosyasını seç."; draw(); return; }
          rb.disabled = true; rb.textContent = "Okunuyor…";
          try {
            const V = await import("./vardiya3.js?v=4"), L = await V.getLib(), pdf = await L.getDocument({ data: await f.arrayBuffer() }).promise, lines = [];
            for (let p = 1; p <= Math.min(pdf.numPages, 30); p++) {
              V.rowsOf((await (await pdf.getPage(p)).getTextContent()).items).forEach((rw) => lines.push(rw.t.map((t) => t.s).join(" ")));
            }
            const d = parsePlan(lines);
            if (!d.st.length) msg = "Bu PDF'te görev kodu bulunamadı. Çalışma planı PDF'i olduğundan emin ol.";
            else draft = d;
          } catch (e) { msg = "PDF okunamadı. İnternet bağlantını kontrol edip tekrar dene."; }
          draw();
        };
        pub.appendChild(rb);
      }
      body.appendChild(pub);
    }
    const V = draft || P;
    // Benim görev kodum
    const my = myGet(), mf = my && !draft ? find(my) : null;
    const mc = E("div", "margin-top:12px;padding:12px;border:1px solid var(--lamp,#f0c24b);border-radius:14px");
    mc.appendChild(E("div", "font-size:13px;opacity:.8", "⭐ Benim görev kodum (sadece bu telefonda kalır)"));
    if (mf) {
      mc.appendChild(row(mf[0], mf[1], true));
      const ad = E("button", BS + ";width:100%;margin-top:12px;font-weight:700", "🗓️ " + title(mf[0][2]) + " kodlarını vardiyama ekle"); ad.type = "button";
      ad.onclick = () => {
        const n = addTypes(mf[0]);
        if (n < 0) { msg = "Eklenemedi, telefonda yer kalmamış olabilir."; draw(); return; }
        msg = "✅ " + title(mf[0][2]) + " istasyonunun " + mf[0][3].length + " kodu vardiya türü olarak eklendi. Takvimde bir güne dokunup kodunu seç; saat ve mola kendiliğinden gelir. Uygulama yenileniyor…";
        draw(); setTimeout(() => location.reload(), 2500);
      };
      mc.appendChild(ad);
      mc.appendChild(E("div", "font-size:12.5px;opacity:.75;margin-top:6px;line-height:1.4", "Yeni ayın planı gelince saatler değiştiyse bu düğmeye bir kere daha bas, takvimdeki kodlar güncellenir."));
      const x = E("button", BS + ";margin-top:10px;padding:6px 12px;font-size:13.5px", "Kodumu değiştir"); x.type = "button";
      x.onclick = () => { try { localStorage.removeItem(MK); } catch (e) {} draw(); }; mc.appendChild(x);
    } else mc.appendChild(E("div", "font-size:14px;margin-top:6px;line-height:1.45", my && !draft ? my + " bu planda yok. Aşağıdan kendi görev koduna dokun." : "Aşağıdaki listeden kendi görev koduna dokun; saatlerin ve molan burada hep görünsün."));
    body.appendChild(mc);
    if (V.gec) body.appendChild(E("div", "margin-top:12px;font-size:13px;opacity:.8", "BursaRay istasyon güvenlik çalışma planı · geçerlilik " + V.gec));
    const qi = E("input", IS + ";width:100%;margin-top:10px"); qi.placeholder = "İstasyon veya görev kodu ara (örn. Kestel, KES 4B)"; qi.value = q; body.appendChild(qi);
    const ch = E("div", "display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"); body.appendChild(ch);
    [["", "Hepsi"], ["A", "☀️ Sabah"], ["B", "🌇 Akşam"], ["C", "🌙 Gece"], ["D", "🔁 Ara"]].forEach((c) => {
      const b = E("button", "border:1px solid " + (kf === c[0] ? "var(--lamp,#f0c24b)" : "var(--line,#333)") + ";background:" + (kf === c[0] ? "rgba(240,194,75,.18)" : "transparent") + ";color:inherit;border-radius:999px;padding:6px 12px;font-size:14px;cursor:pointer;font-family:inherit", c[1]); b.type = "button";
      b.onclick = () => { kf = c[0]; draw(); }; ch.appendChild(b);
    });
    const lw = E("div"); body.appendChild(lw);
    const list = () => {
      lw.innerHTML = ""; const w = fo(q).split(" ").filter(Boolean); let n = 0;
      V.st.forEach((s) => {
        const sn = fo(s[2] + " " + s[1]);
        const rows = s[3].filter((x) => (!kf || kind(x[0]) === kf) && (!w.length || w.every((t) => sn.indexOf(t) >= 0 || fo(x[0]).replace(/ /g, "").indexOf(t) >= 0 || fo(x[0]).indexOf(t) >= 0)));
        if (!rows.length) return;
        lw.appendChild(E("div", "margin-top:16px;font-weight:700;color:var(--lamp,#f0c24b);font-size:14.5px", (s[0] ? s[0] + ". " : "") + s[2] + (s[1] ? " · " + s[1] : "") + " (" + rows.length + ")"));
        rows.forEach((x) => { n++; lw.appendChild(row(s, x, false)); });
      });
      if (!n) lw.appendChild(E("div", "margin-top:16px;opacity:.7", V.st.length ? "Bulunamadı. Adı kısaltıp dene." : "Plan boş. Yönetici PDF seçip yayınlamalı."));
    };
    qi.oninput = () => { q = qi.value; list(); }; list();
    body.appendChild(E("div", "height:24px"));
  };
  draw();
}

// İstasyonun bütün görev kodlarını vardiya türü olarak ekler (varsa saatlerini günceller)
function addTypes(st) {
  let D = null; try { D = JSON.parse(localStorage.getItem(VK)); } catch (e) {}
  if (!D || typeof D !== "object") D = {};
  D.types = Array.isArray(D.types) ? D.types : []; D.days = D.days || {}; D.fr = Array.isArray(D.fr) ? D.fr : []; D.target = D.target || 195;
  const COL = { A: "#f0c24b", B: "#e06fa8", C: "#7c93ff", D: "#4cc9a4" };
  st[3].forEach((x) => {
    const id = "p:" + x[0], L = kind(x[0]), k = KIND[L] || ["🚇", ""];
    const t = { id: id, n: x[0] + " · " + title(st[2]), ic: k[0], c: COL[L] || "#f0c24b", s: x[1], e: x[2], m: x[3] + "-" + x[4], k: x[0].replace(/\s/g, "") };
    const i = D.types.findIndex((y) => y.id === id);
    if (i >= 0) D.types[i] = Object.assign(D.types[i], t); else D.types.push(t);
  });
  try { localStorage.setItem(VK, JSON.stringify(D)); return st[3].length; } catch (e) { return -1; }
}

// 🏠 Ana ekranda bugünkü görev: "🚇 Bugün KES 4B · 15:00–23:00 · ☕ 19:00–19:30"
const pst = document.createElement("style");
pst.textContent =
  ".pl-strip{display:flex;align-items:center;gap:8px;margin:6px 10px 2px;padding:8px 12px;border-radius:14px;border:1px solid var(--line,#333);background:rgba(127,150,180,.10);color:inherit;font:inherit;font-size:14.5px;cursor:pointer;width:calc(100% - 20px);box-sizing:border-box;text-align:left}" +
  ".pl-strip b{font-weight:800;letter-spacing:.3px}.pl-strip span{opacity:.85}" +
  ".pl-strip.mola{border-color:#3ecf8e;background:rgba(62,207,142,.14)}.pl-strip.yakin{border-color:var(--lamp,#f0c24b);background:rgba(240,194,75,.14)}" +
  ".pl-note{position:fixed;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9990;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:var(--panel,#17233a);color:var(--text,#eee);border:1px solid var(--lamp,#f0c24b);box-shadow:0 10px 30px rgba(0,0,0,.45);font-size:14.5px}" +
  ".pl-note button{border:0;border-radius:10px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer}";
document.head.appendChild(pst);
const p2 = (n) => String(n).padStart(2, "0");
const ymd = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const at = (d, hm) => { const x = new Date(d); x.setHours(+hm.slice(0, 2), +hm.slice(3, 5), 0, 0); return x; };
function today() {
  let D = null; try { D = JSON.parse(localStorage.getItem(VK)); } catch (e) {}
  if (!D || !D.days || !Array.isArray(D.types)) return null;
  const now = new Date(), out = [];
  [-1, 0].forEach((o) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + o), e = D.days[ymd(d)];
    const t = e && D.types.find((y) => y.id === e.t);
    if (!t || !t.m || !t.s || !t.e) return;
    const s = at(d, t.s); let f = at(d, t.e); if (f <= s) f = new Date(f.getTime() + 864e5);
    let ms = at(d, t.m.slice(0, 5)); if (ms < s) ms = new Date(ms.getTime() + 864e5);
    let me = at(d, t.m.slice(6, 11)); if (me < ms) me = new Date(me.getTime() + 864e5);
    out.push({ o: o, t: t, s: s, f: f, ms: ms, me: me });
  });
  const run = out.find((x) => now >= x.s && now < x.f);
  if (run) return run;
  return out.find((x) => x.o === 0 && now < x.f) || null;
}
let strip = null;
function paintStrip() {
  const x = today();
  if (!x) { if (strip) strip.remove(); return; }
  if (!strip) { strip = document.createElement("button"); strip.type = "button"; strip.className = "pl-strip"; strip.onclick = () => open(); }
  const now = new Date(), hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes()), code = x.t.n.split(" · ")[0];
  const left = Math.round((x.ms - now) / 60000);
  strip.className = "pl-strip";
  strip.textContent = "";
  const b = document.createElement("b"), sp = document.createElement("span");
  if (now >= x.ms && now < x.me) { strip.classList.add("mola"); b.textContent = "☕ Moladasın"; sp.textContent = hm(x.me) + "'e kadar · " + code; }
  else if (left > 0 && left <= 30 && now >= x.s) { strip.classList.add("yakin"); b.textContent = "☕ Molana " + left + " dk"; sp.textContent = hm(x.ms) + " – " + hm(x.me) + " · " + code; }
  else { b.textContent = "🚇 " + (now >= x.s ? "Görevde " : x.o === 0 ? "Bugün " : "") + code; sp.textContent = hm(x.s) + "–" + hm(x.f) + " · ☕ " + hm(x.ms) + "–" + hm(x.me); }
  strip.appendChild(b); strip.appendChild(sp);
  const ref = document.querySelector("aside .hb-strip") || document.querySelector("aside .brand");
  if (ref && ref.nextSibling !== strip) ref.parentNode.insertBefore(strip, ref.nextSibling);
}
setInterval(paintStrip, 30000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") paintStrip(); });
setTimeout(paintStrip, 1500);

// 🔔 "Yeni çalışma planı yayınlandı" bildirimi (uygulama içi, 3 saatte bir kontrol)
let note = null;
function hideNote() { if (note) { note.remove(); note = null; } }
function showNote(gec) {
  hideNote();
  note = document.createElement("div"); note.className = "pl-note";
  const t = document.createElement("div"); t.style.cssText = "flex:1;line-height:1.4";
  t.textContent = "🚇 Yeni çalışma planı yayınlandı" + (gec ? " (geçerlilik " + gec + ")" : "") + ". Kendi saatini ve molanı kontrol et.";
  const g = document.createElement("button"); g.textContent = "Gör"; g.style.cssText = "background:var(--lamp,#f0c24b);color:#111";
  g.onclick = () => { hideNote(); open(); };
  const x = document.createElement("button"); x.textContent = "✕"; x.style.cssText = "background:transparent;color:inherit;border:1px solid var(--line,#333)";
  x.onclick = () => { hideNote(); };
  note.appendChild(t); note.appendChild(g); note.appendChild(x); document.body.appendChild(note);
}
async function checkNew(u) {
  try { const l = +(localStorage.getItem(CHK) || 0); if (Date.now() - l < 3 * 3600000) return; localStorage.setItem(CHK, String(Date.now())); } catch (e) {}
  try {
    const s = await getDoc(doc(getFirestore(), "muniData", "plan"));
    if (!s.exists()) return;
    const d = s.data(), k = stamp(d), old = localStorage.getItem(SEEN) || "";
    try { localStorage.setItem(CK, d.g); } catch (e) {}
    if (k && k !== old) {
      if (d.by === u.uid) { localStorage.setItem(SEEN, k); return; }
      let gec = ""; try { gec = JSON.parse(d.g).gec || ""; } catch (e) {}
      showNote(gec);
      localStorage.setItem(SEEN, k);
    }
  } catch (e) { /* belediye üyesi değil: sessizce geç */ }
}
(function boot() {
  if (!getApps().length) { setTimeout(boot, 400); return; }
  try { onAuthStateChanged(getAuth(), (u) => { if (u) setTimeout(() => checkNew(u), 6000); }); } catch (e) {}
})();

// "📻 Telsiz kodları" düğmesinin hemen altına "🚇 Çalışma planı" düğmesi
const mkBtn = (ref) => { const b = document.createElement("button"); b.type = "button"; b.className = ref.className || "vd-btn"; b.dataset.pl = "1"; b.textContent = "🚇 Çalışma planı"; b.style.cssText = ref.style.cssText || ""; b.onclick = (e) => { e.stopPropagation(); open(); }; return b; };
let pend = false;
const scan = () => {
  pend = false;
  document.querySelectorAll("button[data-tz]").forEach((t) => { if (!(t.nextElementSibling && t.nextElementSibling.dataset && t.nextElementSibling.dataset.pl)) t.insertAdjacentElement("afterend", mkBtn(t)); });
};
try { new MutationObserver(() => { if (!pend) { pend = true; setTimeout(scan, 150); } }).observe(document.body, { childList: true, subtree: true }); scan(); } catch (e) {}
