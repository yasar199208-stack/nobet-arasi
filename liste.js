// 📋 Şeflik vardiya listesi: kim hangi gün hangi bölgede (ör. 61-80B, T2A, X izin, Yİ yıllık izin).
// 🔒 Liste uygulama dosyasında DEĞİL, Firebase'de durur: yalnızca 🏛️ Belediye Güvenlik üyeleri ve yönetici okuyabilir.
// Yönetici her yeni listeyi (PDF) uygulamada okutup "☁️ Yayınla" der; son 3 liste saklanır. Sicil numaraları alınmaz.
// Herkes kendi adını seçip vardiyasını takvimine, istediği kişiyi de arkadaş olarak ekleyebilir.
// Vardiya ekranında "🚇 Çalışma planı" düğmesinin altına "📋 Vardiya listesi" düğmesi ekler.
import { getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const CK = "na_liste_cache", MK = "na_liste_ben", HK = "na_liste_saat", SEEN = "na_liste_gordum", CHK = "na_liste_kontrol", VK = "na_vardiya_v1";
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const BS = "border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:10px 14px;font-size:15px;cursor:pointer;font-family:inherit";
const IS = "box-sizing:border-box;padding:12px;font-size:16px;border-radius:12px;border:1px solid var(--line,#333);background:transparent;color:inherit;font-family:inherit";
const fo = (s) => String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
const AY = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"];
const AYG = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUN = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const p2 = (n) => String(n).padStart(2, "0");
const ymd = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const dOf = (k) => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
const title = (s) => String(s || "").toLocaleLowerCase("tr").replace(/(^|[\s-])(\S)/g, (m, a, b) => a + b.toLocaleUpperCase("tr"));

// PDF metin parçalarından listeyi çıkarır. Sütun başlıkları "1 Aralık 2026 Salı" gibi tarihlerdir.
// Satırlar soldaki sıra numarasından bulunur; sicil numarası alınmaz.
export function parseListe(items, head) {
  const T = items.filter((i) => String(i.str || "").trim()).map((i) => ({ s: String(i.str).trim(), x: i.transform[4], y: i.transform[5], w: i.width || 0, rot: Math.abs(i.transform[1]) > Math.abs(i.transform[0]) }));
  const cols = [];
  T.forEach((t) => {
    const m = fo(t.s).match(/^(\d{1,2}) ([a-z]+) (\d{4})/);
    if (m && AY.indexOf(m[2]) >= 0) cols.push({ x: t.rot ? t.x - 2 : t.x + t.w / 2, k: m[3] + "-" + p2(AY.indexOf(m[2]) + 1) + "-" + p2(+m[1]) });
  });
  if (cols.length < 2) return null;
  cols.sort((a, b) => a.x - b.x);
  const gap = (cols[cols.length - 1].x - cols[0].x) / (cols.length - 1), x0 = cols[0].x - gap / 2;
  const nums = T.filter((t) => !t.rot && /^\d{1,3}$/.test(t.s) && t.x + t.w < x0 - 10);
  if (!nums.length) return null;
  const minx = Math.min.apply(null, nums.map((t) => t.x));
  const anchors = nums.filter((t) => t.x - minx < 6).sort((a, b) => b.y - a.y);
  const sp = anchors.length > 1 ? (anchors[0].y - anchors[anchors.length - 1].y) / (anchors.length - 1) : 20, lim = Math.max(8, sp * 0.45);
  const rows = anchors.map((a) => ({ a: a, n: [], c: cols.map(() => []) }));
  const lastY = anchors[anchors.length - 1].y;
  const notes = [];
  T.forEach((t) => {
    if (t.rot || anchors.indexOf(t) >= 0) return;
    let best = null, bd = 1e9;
    rows.forEach((r) => { const d = Math.abs(r.a.y - t.y); if (d < bd) { bd = d; best = r; } });
    const cx = t.x + t.w / 2;
    if (best && bd <= lim) {
      if (cx >= x0) {
        let ci = 0, cd = 1e9; cols.forEach((c, i) => { const d = Math.abs(c.x - cx); if (d < cd) { cd = d; ci = i; } });
        if (cd <= gap * 0.6) best.c[ci].push(t);
      } else if (t.x > best.a.x + 8 && !/^\d+$/.test(t.s)) best.n.push(t);
      return;
    }
    if (t.y < lastY - lim && cx < x0 + gap) notes.push(t);
  });
  const out = rows.map((r) => [r.n.sort((a, b) => a.x - b.x).map((t) => t.s).join(" ").replace(/\s+/g, " ").trim(),
    r.c.map((cl) => cl.sort((a, b) => b.y - a.y).map((t) => t.s).join(" / "))]).filter((r) => r[0]);
  // Notlar: satır satır birleştir, "*" ile başlayanlar yeni madde
  const ln = []; notes.sort((a, b) => b.y - a.y || a.x - b.x).forEach((t) => { const L = ln[ln.length - 1]; if (L && Math.abs(L.y - t.y) < 3) L.s += " " + t.s; else ln.push({ y: t.y, s: t.s }); });
  const nt = []; ln.forEach((l) => { const s = l.s.trim(); if (/^\*/.test(s) || !nt.length) nt.push(s.replace(/^\*\s*/, "")); else nt[nt.length - 1] += " " + s; });
  return { t: head || "", d: cols.map((c) => c.k), r: out, n: nt.filter(Boolean).slice(0, 8) };
}

// Kod anlamları
const meaning = (c) => {
  const u = String(c || "").toLocaleUpperCase("tr").trim();
  if (!u) return ["", "—"];
  if (u === "X") return ["🏖️", "İzin"];
  if (u === "Yİ" || u === "YI") return ["🌴", "Yıllık izin"];
  if (u === "R" || u === "RAPOR") return ["🩺", "Rapor"];
  if (u === "YEDEK") return ["🔁", "Yedek"];
  const L = u.slice(-1);
  return [L === "A" ? "☀️" : L === "B" ? "🌇" : L === "C" ? "🌙" : "📍", u.replace(/\s*\/\s*/g, " + ")];
};

let S = null, admin = false;
async function load() {
  if (!getApps().length) return { st: "err" };
  const db = getFirestore(), u = getAuth().currentUser;
  if (!u) return { st: "locked" };
  try { const a = await getDoc(doc(db, "config", "admin")); admin = a.exists() && a.data().uid === u.uid; } catch (e) { admin = false; }
  try {
    const s = await getDoc(doc(db, "muniData", "liste"));
    if (s.exists()) {
      const x = JSON.parse(s.data().g || "null");
      if (x && Array.isArray(x.l)) { S = x; try { localStorage.setItem(CK, s.data().g); localStorage.setItem(SEEN, stamp(s.data())); } catch (e) {} hideNote(); return { st: "ok" }; }
    }
    if (admin) { S = { l: [] }; return { st: "ok" }; }
    return { st: "empty" };
  } catch (e) {
    if (e && e.code === "permission-denied") { try { localStorage.removeItem(CK); } catch (x) {} return { st: "locked" }; }
    try { const x = JSON.parse(localStorage.getItem(CK) || "null"); if (x && Array.isArray(x.l)) { S = x; return { st: "ok", off: true }; } } catch (x) {}
    return { st: "err" };
  }
}
const stamp = (d) => { try { return String(d.at && d.at.toMillis ? d.at.toMillis() : (JSON.parse(d.g || "{}").l || []).map((x) => x.d[0]).join(",")); } catch (e) { return ""; } };

// Bütün listelerden bir kişinin günleri (tarih → kod)
function daysOf(name) {
  const o = {}; if (!S) return o;
  S.l.slice().reverse().forEach((L) => { const r = L.r.find((x) => x[0] === name); if (r) L.d.forEach((k, i) => { if (r[1][i]) o[k] = r[1][i]; }); });
  return o;
}
function allNames() { const s = []; if (S) S.l.forEach((L) => L.r.forEach((r) => { if (s.indexOf(r[0]) < 0) s.push(r[0]); })); return s; }

// Takvime yaz: kendin için (who boş) ya da arkadaş olarak
function toCalendar(name, who) {
  let D = null; try { D = JSON.parse(localStorage.getItem(VK)); } catch (e) {}
  if (!D || typeof D !== "object") D = {};
  D.types = Array.isArray(D.types) ? D.types : []; D.days = D.days || {}; D.fr = Array.isArray(D.fr) ? D.fr : []; D.target = D.target || 195;
  let H = {}; try { H = JSON.parse(localStorage.getItem(HK) || "{}") || {}; } catch (e) {}
  if (!D.types.some((t) => t.id === "izin")) D.types.push({ id: "izin", n: "İzin", ic: "🏖️", c: "#4cc9a4", off: 1 });
  if (!D.types.some((t) => t.id === "yi")) D.types.push({ id: "yi", n: "Yıllık izin", ic: "🌴", c: "#4cc9a4", off: 1 });
  const tid = (c) => {
    const u = String(c).toLocaleUpperCase("tr").replace(/\s*\/\s*/g, " + ").trim();
    if (u === "X") return "izin";
    if (u === "Yİ" || u === "YI") return "yi";
    const L = u.slice(-1), h = H[L];
    if ((L === "A" || L === "B") && h && /^\d\d:\d\d-\d\d:\d\d$/.test(h)) {
      const id = "l:" + u;
      const t = { id: id, n: u, ic: L === "A" ? "☀️" : "🌇", c: L === "A" ? "#f0c24b" : "#e06fa8", s: h.slice(0, 5), e: h.slice(6), k: u.replace(/\s/g, "") };
      const i = D.types.findIndex((y) => y.id === id); if (i >= 0) D.types[i] = Object.assign(D.types[i], t); else D.types.push(t);
      return id;
    }
    return "c:" + u;
  };
  let tgt = D.days;
  if (who) { let f = D.fr.find((x) => fo(x.n) === fo(who)); if (!f) { f = { id: "f" + Date.now().toString(36), n: who, days: {} }; D.fr.push(f); } f.days = f.days || {}; tgt = f.days; }
  const ds = daysOf(name); let n = 0;
  Object.keys(ds).forEach((k) => { tgt[k] = { t: tid(ds[k]), n: (tgt[k] && tgt[k].n) || "" }; n++; });
  try { localStorage.setItem(VK, JSON.stringify(D)); return n; } catch (e) { return -1; }
}

function open() {
  const ov = E("div", "position:fixed;inset:0;z-index:99999;background:var(--bg,#0f1320);color:var(--text,#eee);overflow:auto;padding:14px;font-family:inherit");
  const top = E("div", "display:flex;align-items:center;gap:10px"); const bk = E("button", BS, "← Geri"); bk.type = "button";
  top.appendChild(bk); top.appendChild(E("b", "font-size:17px", "📋 Vardiya listesi")); ov.appendChild(top);
  document.body.appendChild(ov);
  const close = () => { try { ov.remove(); } catch (e) {} window.removeEventListener("popstate", close); };
  bk.onclick = () => { close(); try { if (history.state && history.state.ls) history.back(); } catch (e) {} };
  try { history.pushState({ ls: 1, vdb: 1 }, ""); window.addEventListener("popstate", close); } catch (e) {}
  const body = E("div"); ov.appendChild(body);
  body.appendChild(E("div", "margin-top:24px;opacity:.8", "Yükleniyor…"));
  load().then((r) => {
    if (!ov.isConnected) return;
    body.innerHTML = "";
    if (r.st === "locked") {
      const b = E("div", "margin-top:24px;padding:16px;border:1px solid var(--lamp,#f0c24b);border-radius:14px;text-align:center");
      b.appendChild(E("div", "font-size:40px", "🔒"));
      b.appendChild(E("div", "font-weight:700;font-size:17px;margin-top:6px", "Vardiya listesi sadece belediye çalışanlarına açık"));
      b.appendChild(E("div", "margin-top:8px;opacity:.85;font-size:14.5px;line-height:1.5", "Görmek için 🏛️ Belediye Güvenlik bölümüne kurumunun verdiği kodla katıl."));
      const j = E("button", BS + ";width:100%;margin-top:14px;font-weight:700", "🏛️ Belediye Güvenlik'e katıl"); j.type = "button";
      j.onclick = () => { bk.onclick(); setTimeout(() => { const m = document.querySelector("#rooms .room.muni"); if (m) m.click(); }, 250); };
      b.appendChild(j); body.appendChild(b); return;
    }
    if (r.st !== "ok") {
      body.appendChild(E("div", "margin-top:24px;padding:14px;border:1px solid var(--line,#333);border-radius:14px", r.st === "empty" ? "Vardiya listesi henüz yüklenmedi. Yönetici yayınlayınca burada görünecek." : "Liste alınamadı. İnternet bağlantını kontrol edip tekrar aç."));
      return;
    }
    main(body, r);
  });
}

function main(body, r) {
  let msg = "", draft = null, day = ymd(new Date()), who = "";
  const me = () => { try { return localStorage.getItem(MK) || ""; } catch (e) { return ""; } };
  const publish = async (L, btn) => {
    btn.disabled = true; btn.textContent = "Yayınlanıyor…";
    const lists = (S.l || []).filter((x) => x.d[0] !== L.d[0]); lists.push(L);
    lists.sort((a, b) => (a.d[0] < b.d[0] ? 1 : -1));
    const data = { l: lists.slice(0, 3) }, js = JSON.stringify(data);
    try {
      await setDoc(doc(getFirestore(), "muniData", "liste"), { g: js, by: getAuth().currentUser.uid, at: serverTimestamp() });
      S = data; draft = null; try { localStorage.setItem(CK, js); } catch (e) {}
      msg = "✅ Yayınlandı. Belediye üyeleri artık bu listeyi görüyor.";
    } catch (e) { msg = e && e.code === "permission-denied" ? "Yayınlanamadı: Firestore kurallarını güncelledin mi?" : "Yayınlanamadı. İnternetini kontrol et."; }
    draw();
  };
  const chip = (c, big) => { const m = meaning(c); return E("span", "display:inline-block;padding:" + (big ? "6px 10px" : "3px 8px") + ";border-radius:999px;border:1px solid var(--line,#333);font-size:" + (big ? "15px" : "13px") + ";white-space:nowrap", m[0] + " " + m[1]); };
  const draw = () => {
    body.innerHTML = "";
    if (r.off) body.appendChild(E("div", "margin-top:12px;font-size:13px;opacity:.8", "📴 İnternet yok: telefondaki son kopya gösteriliyor."));
    if (msg) { body.appendChild(E("div", "margin-top:12px;padding:10px;border-radius:12px;background:rgba(240,194,75,.15);line-height:1.45", msg)); msg = ""; }
    // Yönetici: yeni listeyi PDF'ten oku ve yayınla
    if (admin) {
      const pub = E("div", "margin-top:12px;padding:12px;border:1px solid " + (draft || !S.l.length ? "#ff8a5b" : "var(--line,#333)") + ";border-radius:14px");
      pub.appendChild(E("div", "font-weight:700", "☁️ Yönetici: belediye üyeleri için yayınla"));
      if (draft) {
        pub.appendChild(E("div", "font-size:13.5px;margin-top:6px;line-height:1.45", "PDF okundu: " + draft.r.length + " kişi, " + draft.d.length + " gün (" + dOf(draft.d[0]).getDate() + " – " + dOf(draft.d[draft.d.length - 1]).getDate() + " " + AYG[dOf(draft.d[0]).getMonth()] + "). Aşağıda kontrol et, doğruysa yayınla. Sicil numaraları alınmadı."));
        const pb = E("button", BS + ";width:100%;margin-top:8px;font-weight:700;background:var(--lamp,#f0c24b);color:#111;border-color:var(--lamp,#f0c24b)", "☁️ Listeyi yayınla"); pb.type = "button";
        pb.onclick = () => publish(draft, pb); pub.appendChild(pb);
        const cx = E("button", BS + ";width:100%;margin-top:8px", "Vazgeç"); cx.type = "button"; cx.onclick = () => { draft = null; draw(); }; pub.appendChild(cx);
      } else {
        pub.appendChild(E("div", "font-size:13px;opacity:.85;margin-top:6px;line-height:1.45", "Yeni vardiya listesi gelince PDF'ini seç ve oku; kontrol edip yayınla. Son 3 liste saklanır. PDF telefonunda okunur, dosyanın kendisi hiçbir yere gönderilmez."));
        const fi = E("input", "margin-top:8px;max-width:100%"); fi.type = "file"; fi.accept = ".pdf,application/pdf"; pub.appendChild(fi);
        const rb = E("button", BS + ";width:100%;margin-top:8px", "📄 PDF'i oku"); rb.type = "button";
        rb.onclick = async () => {
          const f = fi.files && fi.files[0]; if (!f) { msg = "Önce PDF dosyasını seç."; draw(); return; }
          rb.disabled = true; rb.textContent = "Okunuyor…";
          try {
            const V = await import("./vardiya3.js?v=4"), Lb = await V.getLib(), pdf = await Lb.getDocument({ data: await f.arrayBuffer() }).promise;
            const pg = await pdf.getPage(1), tc = await pg.getTextContent();
            const hd = tc.items.map((i) => i.str).find((s) => /VARDİYA LİSTESİ|VARDIYA LISTESI/i.test(s)) || "";
            const d = parseListe(tc.items, hd.trim());
            if (!d || !d.r.length) msg = "Bu PDF'te vardiya listesi bulunamadı. Sütun başlıkları tarih (ör. 1 Aralık 2026) olan listeyi seç.";
            else draft = d;
          } catch (e) { msg = "PDF okunamadı. İnternet bağlantını kontrol edip tekrar dene."; }
          draw();
        };
        pub.appendChild(rb);
      }
      body.appendChild(pub);
    }
    const lists = draft ? [draft] : S.l;
    if (!lists.length) { body.appendChild(E("div", "margin-top:16px;opacity:.75", "Henüz liste yok.")); return; }
    const all = []; lists.forEach((L) => L.d.forEach((k) => { if (all.indexOf(k) < 0) all.push(k); })); all.sort();
    if (all.indexOf(day) < 0) day = all.find((k) => k >= ymd(new Date())) || all[0];
    // ⭐ Benim adım
    const my = draft ? "" : me(), names = draft ? draft.r.map((x) => x[0]) : allNames();
    const mc = E("div", "margin-top:12px;padding:12px;border:1px solid var(--lamp,#f0c24b);border-radius:14px");
    mc.appendChild(E("div", "font-size:13px;opacity:.8", "⭐ Ben (sadece bu telefonda kalır)"));
    if (my && names.indexOf(my) >= 0) {
      mc.appendChild(E("div", "font-size:20px;font-weight:800;margin-top:4px", title(my)));
      const ds = daysOf(my), ks = Object.keys(ds).sort().filter((k) => k >= ymd(new Date())).slice(0, 7);
      const wr = E("div", "display:flex;flex-direction:column;gap:6px;margin-top:8px");
      ks.forEach((k) => { const d = dOf(k), rw = E("div", "display:flex;align-items:center;gap:10px"); rw.appendChild(E("span", "min-width:78px;font-size:14px;opacity:.85", (k === ymd(new Date()) ? "Bugün" : GUN[d.getDay()] + " " + d.getDate() + " " + AYG[d.getMonth()].slice(0, 3)))); rw.appendChild(chip(ds[k], true)); wr.appendChild(rw); });
      if (!ks.length) wr.appendChild(E("div", "font-size:14px;opacity:.8", "Listede ileriye dönük günün yok."));
      mc.appendChild(wr);
      // A/B saatleri (isteğe bağlı) ve takvime ekle
      let H = {}; try { H = JSON.parse(localStorage.getItem(HK) || "{}") || {}; } catch (e) {}
      const hr = E("div", "display:flex;gap:8px;margin-top:12px");
      const mk = (L, ph) => { const i = E("input", IS + ";flex:1;min-width:0;padding:9px;font-size:14.5px"); i.placeholder = ph; i.value = H[L] ? H[L].replace("-", " – ") : ""; i.onchange = () => { const m = i.value.match(/(\d{1,2})[:.](\d{2})\D+(\d{1,2})[:.](\d{2})/); if (m) H[L] = p2(m[1]) + ":" + m[2] + "-" + p2(m[3]) + ":" + m[4]; else delete H[L]; try { localStorage.setItem(HK, JSON.stringify(H)); } catch (e) {} }; return i; };
      hr.appendChild(mk("A", "A saati (ör. 07:00–15:00)")); hr.appendChild(mk("B", "B saati (ör. 15:00–23:00)"));
      mc.appendChild(E("div", "font-size:12.5px;opacity:.75;margin-top:10px;line-height:1.4", "İstersen A ve B vardiyalarının saatini yaz; takvimde toplam saatin de hesaplanır. Boş bırakırsan sadece kod yazılır."));
      mc.appendChild(hr);
      const ad = E("button", BS + ";width:100%;margin-top:10px;font-weight:700", "🗓️ Vardiyalarımı takvimime ekle"); ad.type = "button";
      ad.onclick = () => { const n = toCalendar(my, ""); msg = n < 0 ? "Eklenemedi, telefonda yer kalmamış olabilir." : "✅ " + n + " gün takvimine eklendi. Uygulama yenileniyor…"; draw(); if (n >= 0) setTimeout(() => location.reload(), 2200); };
      mc.appendChild(ad);
      const ch2 = E("button", BS + ";margin-top:10px;padding:6px 12px;font-size:13.5px", "Ben değilim, değiştir"); ch2.type = "button";
      ch2.onclick = () => { try { localStorage.removeItem(MK); } catch (e) {} draw(); }; mc.appendChild(ch2);
    } else if (!draft) {
      mc.appendChild(E("div", "font-size:14px;margin-top:6px;line-height:1.45", "Adını seç; vardiyaların burada görünsün ve takvimine ekleyebilesin."));
      const sel = E("div", "display:flex;flex-wrap:wrap;gap:6px;margin-top:8px");
      names.forEach((n) => { const b = E("button", BS + ";padding:6px 10px;font-size:14px", title(n)); b.type = "button"; b.onclick = () => { try { localStorage.setItem(MK, n); } catch (e) {} draw(); }; sel.appendChild(b); });
      mc.appendChild(sel);
    }
    if (!draft) body.appendChild(mc);
    // 📅 Gün gün: o gün kim nerede
    body.appendChild(E("div", "margin-top:16px;font-weight:700;font-size:15px", "📅 Gün gün kim nerede"));
    const dr = E("div", "display:flex;gap:6px;overflow-x:auto;padding:8px 0 4px;-webkit-overflow-scrolling:touch");
    all.forEach((k) => {
      const d = dOf(k), on = k === day, b = E("button", "flex:none;min-width:52px;border:1px solid " + (on ? "var(--lamp,#f0c24b)" : "var(--line,#333)") + ";background:" + (on ? "rgba(240,194,75,.18)" : "transparent") + ";color:inherit;border-radius:12px;padding:6px 4px;cursor:pointer;font-family:inherit;text-align:center");
      b.type = "button"; b.appendChild(E("div", "font-size:11.5px;opacity:.8", GUN[d.getDay()])); b.appendChild(E("div", "font-size:17px;font-weight:800", String(d.getDate())));
      b.onclick = () => { day = k; draw(); };
      dr.appendChild(b);
      if (on) setTimeout(() => { try { b.scrollIntoView({ inline: "center", block: "nearest" }); } catch (e) {} }, 30);
    });
    body.appendChild(dr);
    const L = lists.find((x) => x.d.indexOf(day) >= 0), di = L ? L.d.indexOf(day) : -1;
    const box = E("div", "margin-top:6px"); body.appendChild(box);
    if (L) {
      const rows = L.r.map((x) => [x[0], x[1][di] || ""]);
      const work = rows.filter((x) => { const u = x[1].toLocaleUpperCase("tr"); return u && u !== "X" && u !== "Yİ" && u !== "YI"; }), off = rows.filter((x) => work.indexOf(x) < 0);
      const line = (x) => {
        const rw = E("div", "display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line,#2a3045);cursor:pointer");
        rw.appendChild(E("span", "flex:1;font-size:15px" + (x[0] === my ? ";font-weight:800;color:var(--lamp,#f0c24b)" : ""), title(x[0]) + (x[0] === my ? " (sen)" : "")));
        rw.appendChild(chip(x[1]));
        rw.onclick = () => { who = who === x[0] ? "" : x[0]; draw(); };
        box.appendChild(rw);
        if (who === x[0] && !draft) {
          const act = E("div", "padding:8px 0 10px;display:flex;gap:8px;flex-wrap:wrap");
          const ds = daysOf(x[0]), ks = Object.keys(ds).sort().filter((k) => k >= ymd(new Date())).slice(0, 7);
          act.appendChild(E("div", "width:100%;font-size:13px;opacity:.85", ks.map((k) => { const d = dOf(k); return GUN[d.getDay()] + " " + d.getDate() + ": " + meaning(ds[k])[1]; }).join(" · ")));
          if (x[0] !== my) {
            const fb = E("button", BS + ";padding:7px 12px;font-size:14px", "👥 Arkadaş olarak takvime ekle"); fb.type = "button";
            fb.onclick = (e) => { e.stopPropagation(); const n = toCalendar(x[0], title(x[0])); msg = n < 0 ? "Eklenemedi." : "✅ " + title(x[0]) + " arkadaş olarak eklendi (" + n + " gün). Vardiya → Arkadaşlar'dan görürsün. Uygulama yenileniyor…"; draw(); if (n >= 0) setTimeout(() => location.reload(), 2200); };
            act.appendChild(fb);
          }
          box.appendChild(act);
        }
      };
      box.appendChild(E("div", "font-size:13px;opacity:.8;margin-top:6px", "Görevde (" + work.length + ")"));
      work.forEach(line);
      if (off.length) { box.appendChild(E("div", "font-size:13px;opacity:.8;margin-top:12px", "İzinli (" + off.length + ")")); off.forEach(line); }
      if (L.n && L.n.length) {
        const nb = E("div", "margin-top:16px;padding:10px 12px;border-radius:12px;background:rgba(127,150,180,.10);font-size:13px;line-height:1.5");
        L.n.forEach((t) => nb.appendChild(E("div", "margin-bottom:4px", "• " + t)));
        box.appendChild(nb);
      }
    }
    body.appendChild(E("div", "margin:14px 0 24px;font-size:12px;opacity:.7;line-height:1.45", "Kodlar: ☀️ A sabah · 🌇 B akşam · 🏖️ X izin · 🌴 Yİ yıllık izin · 🔁 Yedek. Bir kişiye dokununca haftası ve arkadaş ekleme çıkar."));
  };
  draw();
}

// 🔔 "Yeni vardiya listesi yayınlandı" (uygulama içi, 3 saatte bir kontrol)
const nst = document.createElement("style");
nst.textContent = ".ls-note{position:fixed;left:10px;right:10px;bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:9990;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:var(--panel,#17233a);color:var(--text,#eee);border:1px solid var(--lamp,#f0c24b);box-shadow:0 10px 30px rgba(0,0,0,.45);font-size:14.5px}.ls-note button{border:0;border-radius:10px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer}";
document.head.appendChild(nst);
let note = null;
function hideNote() { if (note) { note.remove(); note = null; } }
function showNote() {
  hideNote();
  note = E("div"); note.className = "ls-note";
  note.appendChild(E("div", "flex:1;line-height:1.4", "📋 Yeni vardiya listesi yayınlandı. Kendi günlerine bak."));
  const g = E("button", "background:var(--lamp,#f0c24b);color:#111", "Gör"); g.onclick = () => { hideNote(); open(); };
  const x = E("button", "background:transparent;color:inherit;border:1px solid var(--line,#333)", "✕"); x.onclick = hideNote;
  note.appendChild(g); note.appendChild(x); document.body.appendChild(note);
}
async function checkNew(u) {
  try { const l = +(localStorage.getItem(CHK) || 0); if (Date.now() - l < 3 * 3600000) return; localStorage.setItem(CHK, String(Date.now())); } catch (e) {}
  try {
    const s = await getDoc(doc(getFirestore(), "muniData", "liste"));
    if (!s.exists()) return;
    const d = s.data(), k = stamp(d), old = localStorage.getItem(SEEN) || "";
    try { localStorage.setItem(CK, d.g); } catch (e) {}
    if (k && k !== old) { localStorage.setItem(SEEN, k); if (d.by !== u.uid) showNote(); }
  } catch (e) { /* belediye üyesi değil: sessizce geç */ }
}
(function boot() {
  if (!getApps().length) { setTimeout(boot, 400); return; }
  try { onAuthStateChanged(getAuth(), (u) => { if (u) setTimeout(() => checkNew(u), 9000); }); } catch (e) {}
})();

// "🚇 Çalışma planı" düğmesinin hemen altına "📋 Vardiya listesi" düğmesi
const mkBtn = (ref) => { const b = document.createElement("button"); b.type = "button"; b.className = ref.className || "vd-btn"; b.dataset.ls = "1"; b.textContent = "📋 Vardiya listesi"; b.style.cssText = ref.style.cssText || ""; b.onclick = (e) => { e.stopPropagation(); open(); }; return b; };
let pend = false;
const scan = () => {
  pend = false;
  document.querySelectorAll("button[data-pl]").forEach((t) => { if (!(t.nextElementSibling && t.nextElementSibling.dataset && t.nextElementSibling.dataset.ls)) t.insertAdjacentElement("afterend", mkBtn(t)); });
};
try { new MutationObserver(() => { if (!pend) { pend = true; setTimeout(scan, 160); } }).observe(document.body, { childList: true, subtree: true }); scan(); } catch (e) {}
