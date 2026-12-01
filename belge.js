// 📇 Belge takibi (🧰 Nöbet araçları içinde): kimlik kartı, silah ruhsatı, sağlık raporu, sertifika gibi belgelerin bitiş tarihleri.
// 90, 30, 7 gün kala ve süresi dolunca uygulama açılırken uyarır. İstenirse telefonun Takvim'ine alarmlı olarak eklenir.
// Her şey yalnızca bu telefonda saklanır (na_belge_v1).
const BK = "na_belge_v1", SK = "na_belge_uyari";
const MON = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const TYPES = [
  ["kimlik", "🪪", "Özel güvenlik kimlik kartı"],
  ["silah", "🔫", "Silah ruhsatı / taşıma izni"],
  ["saglik", "🏥", "Sağlık raporu"],
  ["egitim", "🎓", "Eğitim / yenileme sertifikası"],
  ["ehliyet", "🚗", "Sürücü belgesi"],
  ["is", "📄", "İş sözleşmesi"],
  ["diger", "📌", "Diğer"]
];
const p2 = (n) => String(n).padStart(2, "0");
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const okD = (s) => /^\d{4}-\d\d-\d\d$/.test(s || "");

function list() { const a = ld(BK, []); return Array.isArray(a) ? a.filter((x) => x && x.id && okD(x.end)) : []; }
function save(a) { sv(BK, a.slice(0, 40)); }
const tinfo = (k) => TYPES.find((t) => t[0] === k) || TYPES[TYPES.length - 1];
function left(end) { const t = new Date(); t.setHours(0, 0, 0, 0); const e = new Date(end + "T00:00:00"); return Math.round((e - t) / 86400000); }
function nice(end) { const d = new Date(end + "T00:00:00"); return d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); }
function label(x) { const t = tinfo(x.k); return t[1] + " " + (x.n || t[2]); }
function color(d) { return d < 0 ? "#e74c3c" : d <= 30 ? "#ff8a3d" : d <= 90 ? "#f0c24b" : "#27ae60"; }
function leftText(d) { return d < 0 ? "Süresi " + -d + " gün önce doldu" : d === 0 ? "Süresi bugün doluyor" : d + " gün kaldı"; }

// Uygulama açılınca: eşiği yeni geçen belgeler için bir kez uyarı kartı
function checkWarn() {
  const seen = ld(SK, {}) || {}, out = [];
  list().forEach((x) => {
    const d = left(x.end);
    const lvl = d < 0 ? -1 : d <= 7 ? 7 : d <= 30 ? 30 : d <= 90 ? 90 : null;   // eşikler: 90, 30, 7 gün ve süresi dolunca
    if (lvl == null) return;
    const key = x.id + ":" + x.end;
    if (seen[key] != null && seen[key] <= lvl) return;
    seen[key] = lvl; out.push([x, d]);
  });
  sv(SK, seen);
  if (!out.length) return;
  const box = E("div", "position:fixed;left:12px;right:12px;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:100003;max-width:520px;margin:0 auto;background:var(--panel,#18273b);color:var(--text,#eee);border:1px solid #ff8a3d;border-radius:16px;padding:14px 44px 14px 14px;box-shadow:0 10px 30px rgba(0,0,0,.45);font-size:14.5px;line-height:1.5");
  box.id = "bl-warn";
  box.appendChild(E("b", "display:block;font-size:16px;margin-bottom:4px", "📇 Belge hatırlatması"));
  out.slice(0, 4).forEach((q) => box.appendChild(E("div", "", label(q[0]) + ": " + leftText(q[1]) + " (" + nice(q[0].end) + ")")));
  const x = E("button", "position:absolute;right:8px;top:8px;width:30px;height:30px;border-radius:50%;border:1px solid var(--line,#333);background:transparent;color:inherit;cursor:pointer", "✕"); x.type = "button"; x.onclick = () => box.remove();
  box.appendChild(x);
  const go = E("button", "margin-top:10px;border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:10px;padding:8px 12px;font-size:14px;cursor:pointer", "Belgelerime bak"); go.type = "button";
  go.onclick = () => { box.remove(); if (window.NA_UI) openBelge(); };
  box.appendChild(go);
  document.body.appendChild(box);
  setTimeout(() => { try { box.remove(); } catch (e) {} }, 15000);
}
setTimeout(checkWarn, 4000);

// Takvim (.ics): bitişten 30 gün ve 7 gün önce alarmlı etkinlik
function ics(items) {
  const st = new Date(), stamp = st.getUTCFullYear() + p2(st.getUTCMonth() + 1) + p2(st.getUTCDate()) + "T" + p2(st.getUTCHours()) + p2(st.getUTCMinutes()) + "00Z";
  const esc = (s) => String(s).replace(/[\\;,]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nobet Arasi//Belge//TR", "CALSCALE:GREGORIAN"];
  items.forEach((x) => {
    const d = x.end.replace(/-/g, ""), nx = new Date(x.end + "T00:00:00"); nx.setDate(nx.getDate() + 1);
    const d2 = nx.getFullYear() + p2(nx.getMonth() + 1) + p2(nx.getDate());
    L.push("BEGIN:VEVENT", "UID:belge-" + x.id + "@nobetarasi", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + d2,
      "SUMMARY:" + esc("⚠️ " + (x.n || tinfo(x.k)[2]) + " süresi doluyor"), "DESCRIPTION:" + esc((x.note ? x.note + "\n" : "") + "Nöbet Arası belge takibi"),
      "BEGIN:VALARM", "TRIGGER:-P30D", "ACTION:DISPLAY", "DESCRIPTION:" + esc((x.n || tinfo(x.k)[2]) + " 30 gün sonra doluyor"), "END:VALARM",
      "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", "DESCRIPTION:" + esc((x.n || tinfo(x.k)[2]) + " 7 gün sonra doluyor"), "END:VALARM",
      "END:VEVENT");
  });
  L.push("END:VCALENDAR");
  return L.join("\r\n");
}
function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

function openBelge() {
  const U = window.NA_UI;
  const w = document.getElementById("bl-warn"); if (w) w.remove();
  const P = U.page("📇 Belge takibi");
  const b = P.body;

  function form(x) {
    b.textContent = "";
    const isNew = !x; x = x ? Object.assign({}, x) : { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), k: "kimlik", n: "", end: "", note: "" };
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:0 0 8px", "Belge türü"));
    const ch = E("div"); ch.className = "na-chips"; b.appendChild(ch);
    const paintCh = () => { ch.textContent = ""; TYPES.forEach((t) => { const c = E("button", "", t[1] + " " + t[2]); c.type = "button"; c.className = "na-chip"; if (x.k === t[0]) { c.style.borderColor = "var(--lamp,#f0c24b)"; c.style.fontWeight = "700"; c.style.background = "rgba(240,194,75,.12)"; } c.onclick = () => { x.k = t[0]; paintCh(); }; ch.appendChild(c); }); };
    paintCh();
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", "Ad (isteğe bağlı)"));
    const nm = E("input", U.IS); nm.maxLength = 50; nm.placeholder = "ör. Kimlik kartım, Tabanca ruhsatı"; nm.value = x.n || ""; b.appendChild(nm);
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", "Geçerlilik bitiş tarihi"));
    const dt = E("input", U.IS); dt.type = "date"; dt.value = x.end || ""; b.appendChild(dt);
    b.appendChild(E("p", "margin-top:6px", "Tarihi belgenin üzerinden bak (“geçerlilik / son geçerlilik tarihi”).")).className = "na-mute";
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", "Not (isteğe bağlı)"));
    const nt = E("textarea", U.IS + ";min-height:64px;resize:vertical"); nt.maxLength = 200; nt.placeholder = "ör. Yenileme eğitimi için kursa 2 ay önceden kaydol"; nt.value = x.note || ""; b.appendChild(nt);
    const sb = E("button", U.BS + ";width:100%;margin-top:16px;padding:13px;font-size:16px", isNew ? "➕ Kaydet" : "💾 Değişiklikleri kaydet"); sb.type = "button"; sb.className = "na-pri";
    sb.onclick = () => {
      if (!okD(dt.value)) { U.toast("Bitiş tarihini seç."); dt.focus(); return; }
      x.n = nm.value.trim(); x.end = dt.value; x.note = nt.value.trim();
      const a = list().filter((y) => y.id !== x.id); a.push(x); save(a);
      U.toast("Kaydedildi: " + label(x) + " · " + leftText(left(x.end)));
      draw();
    };
    b.appendChild(sb);
    if (!isNew) {
      const del = E("button", U.BS + ";width:100%;margin-top:8px;color:#ff8a80", "🗑️ Bu belgeyi sil"); del.type = "button";
      del.onclick = () => { if (!confirm(label(x) + " silinsin mi?")) return; save(list().filter((y) => y.id !== x.id)); draw(); };
      b.appendChild(del);
    }
    const cb = E("button", U.BS + ";width:100%;margin-top:8px", "Vazgeç"); cb.type = "button"; cb.onclick = draw; b.appendChild(cb);
  }

  function draw() {
    b.textContent = "";
    const a = list().sort((p, q) => p.end < q.end ? -1 : 1);
    if (!a.length) {
      b.appendChild(E("p", "", "Kimlik kartı, silah ruhsatı, sağlık raporu, sertifika gibi belgelerinin bitiş tarihlerini ekle. Bitmesine 90, 30 ve 7 gün kala uygulama seni uyarır; yenilemeyi kaçırmazsın.")).className = "na-mute";
    }
    a.forEach((x) => {
      const d = left(x.end), c = color(d);
      const r = E("button", "display:block;width:100%;box-sizing:border-box;text-align:left;border:1px solid var(--line,#333);border-left:5px solid " + c + ";background:rgba(127,150,180,.06);color:inherit;border-radius:14px;padding:12px 14px;margin-bottom:10px;cursor:pointer;font:inherit");
      r.type = "button";
      r.appendChild(E("b", "display:block;font-size:16px", label(x)));
      r.appendChild(E("div", "font-size:14px;margin-top:3px;color:" + c + ";font-weight:700", leftText(d)));
      r.appendChild(E("div", "font-size:13px;color:var(--mute,#8da0b6);margin-top:2px", "Bitiş: " + nice(x.end) + (x.note ? " · " + x.note : "")));
      r.onclick = () => form(x);
      b.appendChild(r);
    });
    const ad = E("button", U.BS + ";width:100%;margin-top:6px;padding:13px;font-size:16px", "➕ Belge ekle"); ad.type = "button"; ad.className = "na-pri";
    ad.onclick = () => form(null);
    b.appendChild(ad);
    if (a.length) {
      const cal = E("button", U.BS + ";width:100%;margin-top:8px;padding:12px", "📅 Telefon takvimine ekle (alarmlı)"); cal.type = "button";
      cal.onclick = () => { try { download("belgelerim.ics", ics(a)); U.toast("İndirildi. Bildirimden ya da İndirilenler'den “belgelerim.ics”e dokun, Takvim'de Ekle de."); } catch (e) { U.toast("Dosya hazırlanamadı."); } };
      b.appendChild(cal);
      b.appendChild(E("p", "margin-top:10px", "Takvime eklersen bitişten 30 ve 7 gün önce, uygulama kapalıyken bile telefonun takvimi seni uyarır. Bir tarihi değiştirirsen dosyayı yeniden indirip ekle.")).className = "na-mute";
    }
  }
  draw();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "belge", o: 10, ic: "📇", n: "Belge takibi", d: "Kimlik, ruhsat, rapor bitiş tarihleri", open: openBelge,
  status: () => { const a = list(); if (!a.length) return ""; const m = Math.min.apply(null, a.map((x) => left(x.end))); return m < 0 ? "⚠️ Süresi dolan var" : m <= 30 ? "⚠️ " + m + " gün kaldı" : a.length + " belge"; } });
