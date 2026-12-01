// 🧾 Aylık nöbet raporu (🧰 Nöbet araçları içinde): seçilen ayın vardiya özeti, tur sayısı ve nöbet defteri notları.
// WhatsApp'tan gönderilir ya da PDF olarak kaydedilir (telefonun yazdır ekranından "PDF olarak kaydet"). Veriler bu telefondan okunur.
const MON = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const p2 = (n) => String(n).padStart(2, "0");
const hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes());
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const mins = (t) => +String(t).slice(0, 2) * 60 + +String(t).slice(3, 5);
const okT = (t) => /^\d\d:\d\d$/.test(t || "");
const dur = (t) => (!t || t.off || !okT(t.s) || !okT(t.e) ? 0 : ((((mins(t.e) - mins(t.s)) % 1440) + 1440) % 1440 || 1440) / 60);
const isNight = (t) => !t.off && okT(t.s) && (mins(t.s) >= 1200 || mins(t.s) < 300) && dur(t) < 24;
const r1 = (x) => Math.round(x * 10) / 10;

function collect(y, m) {
  const D = ld("na_vardiya_v1", {}) || {};
  const T = {}; (D.types || []).forEach((t) => { T[t.id] = t; });
  const pre = y + "-" + p2(m + 1) + "-";
  const nd = new Date(y, m + 1, 0).getDate();
  let work = 0, hours = 0, nights = 0, off = 0, izin = 0, rapor = 0;
  const per = {}, days = [];
  for (let d = 1; d <= nd; d++) {
    const e = (D.days || {})[pre + p2(d)];
    if (!e) continue;
    let t = T[e.t];
    if (!t && String(e.t).slice(0, 2) === "c:") t = { id: e.t, n: String(e.t).slice(2), ic: "📍" };
    if (!t) continue;
    const k = (t.ic ? t.ic + " " : "") + (t.n || t.id);
    per[k] = (per[k] || 0) + 1;
    if (t.off) { off++; if (t.id === "izin") izin++; if (t.id === "rapor") rapor++; }
    else { work++; hours += dur(t); if (isNight(t)) nights++; }
    days.push([d, t]);
  }
  const from = new Date(y, m, 1).getTime(), to = new Date(y, m + 1, 1).getTime();
  const notes = (ld("na_defter_v1", []) || []).filter((n) => n && n.at >= from && n.at < to).sort((a, b) => a.at - b.at);
  const tours = notes.filter((n) => /^✅ Tur tamam/.test(n.t)).length;
  const other = notes.filter((n) => !/^✅ Tur tamam/.test(n.t));
  return { work: work, hours: r1(hours), nights: nights, off: off, izin: izin, rapor: rapor, per: per, days: days, tours: tours, notes: other, target: D.target || 0 };
}

function asText(y, m, R, withNotes) {
  const who = window.NA_UI.nick();
  const L = ["🧾 Aylık nöbet raporu – " + MON[m] + " " + y + (who ? "\n👤 " + who : ""), ""];
  L.push("🗓️ Nöbet: " + R.work + " gün · " + R.hours + " saat");
  if (R.nights) L.push("🌙 Gece nöbeti: " + R.nights);
  if (R.off) L.push("🏖️ Boş/izin günü: " + R.off);
  if (R.target) L.push("🎯 Hedef " + R.target + " saat · " + (R.hours >= R.target ? "hedef tamam (+" + r1(R.hours - R.target) + ")" : r1(R.target - R.hours) + " saat eksik"));
  if (R.tours) L.push("✅ Kayıtlı devriye turu: " + R.tours);
  L.push("📝 Defter notu: " + R.notes.length);
  const ks = Object.keys(R.per);
  if (ks.length) { L.push("", "Vardiya dağılımı:"); ks.sort((a, b) => R.per[b] - R.per[a]).forEach((k) => L.push("• " + k + ": " + R.per[k])); }
  if (withNotes && R.notes.length) {
    L.push("", "📒 Defter notları:");
    R.notes.slice(0, 80).forEach((n) => { const d = new Date(n.at); L.push(d.getDate() + " " + DS[d.getDay()] + " " + hm(d) + "  " + n.t); });
    if (R.notes.length > 80) L.push("… (+" + (R.notes.length - 80) + " not daha)");
  }
  return L.join("\n");
}

// PDF: yalnızca rapor sayfası yazdırılır
const st = document.createElement("style");
st.textContent =
  "#rp-print{display:none}" +
  "@media print{body>*:not(#rp-print){display:none!important}#rp-print{display:block!important;color:#000;background:#fff;font:12pt/1.45 Arial,sans-serif;padding:0}" +
  "#rp-print h1{font-size:18pt;margin:0 0 4pt}#rp-print h2{font-size:13pt;margin:14pt 0 6pt;border-bottom:1px solid #999;padding-bottom:2pt}" +
  "#rp-print table{border-collapse:collapse;width:100%;font-size:10.5pt}#rp-print td,#rp-print th{border:1px solid #bbb;padding:3pt 6pt;text-align:left;vertical-align:top}" +
  "#rp-print .g{display:grid;grid-template-columns:repeat(4,1fr);gap:6pt}#rp-print .g div{border:1px solid #bbb;border-radius:6pt;padding:6pt;text-align:center}#rp-print .g b{display:block;font-size:16pt}" +
  "@page{margin:14mm}}";
document.head.appendChild(st);

function printPdf(y, m, R) {
  let box = document.getElementById("rp-print");
  if (!box) { box = document.createElement("div"); box.id = "rp-print"; document.body.appendChild(box); }
  box.textContent = "";
  const E = window.NA_UI.E, who = window.NA_UI.nick();
  box.appendChild(E("h1", "", "Aylık nöbet raporu – " + MON[m] + " " + y));
  box.appendChild(E("div", "", (who ? who + " · " : "") + "Hazırlanma: " + new Date().toLocaleDateString("tr-TR") + " · Nöbet Arası"));
  const g = E("div"); g.className = "g";
  [[R.work, "Nöbet günü"], [R.hours, "Toplam saat"], [R.nights, "Gece nöbeti"], [R.off, "Boş/izin"]].forEach((q) => { const c = E("div"); c.appendChild(E("b", "", String(q[0]))); c.appendChild(document.createTextNode(q[1])); g.appendChild(c); });
  box.appendChild(E("h2", "", "Özet")); box.appendChild(g);
  if (R.target) box.appendChild(E("p", "", "Hedef " + R.target + " saat: " + (R.hours >= R.target ? "tamamlandı (+" + r1(R.hours - R.target) + " saat)" : r1(R.target - R.hours) + " saat eksik")));
  if (R.tours) box.appendChild(E("p", "", "Kayıtlı devriye turu: " + R.tours));
  if (R.days.length) {
    box.appendChild(E("h2", "", "Vardiyalar"));
    const tb = E("table"); const hr = E("tr"); ["Gün", "Vardiya", "Saat"].forEach((h) => hr.appendChild(E("th", "", h))); tb.appendChild(hr);
    R.days.forEach((q) => { const d = new Date(y, m, q[0]), t = q[1], tr = E("tr"); tr.appendChild(E("td", "", q[0] + " " + DS[d.getDay()])); tr.appendChild(E("td", "", t.n || t.id)); tr.appendChild(E("td", "", !t.off && okT(t.s) && okT(t.e) ? t.s + "–" + t.e : "")); tb.appendChild(tr); });
    box.appendChild(tb);
  }
  if (R.notes.length) {
    box.appendChild(E("h2", "", "Nöbet defteri"));
    const tb = E("table"); const hr = E("tr"); ["Tarih", "Saat", "Not"].forEach((h) => hr.appendChild(E("th", "", h))); tb.appendChild(hr);
    R.notes.forEach((n) => { const d = new Date(n.at), tr = E("tr"); tr.appendChild(E("td", "white-space:nowrap", d.getDate() + " " + DS[d.getDay()])); tr.appendChild(E("td", "", hm(d))); tr.appendChild(E("td", "", n.t)); tb.appendChild(tr); });
    box.appendChild(tb);
  }
  setTimeout(() => { try { window.print(); } catch (e) { window.NA_UI.toast("Bu telefonda yazdırma/PDF açılamadı."); } }, 150);
}

function openRapor() {
  const U = window.NA_UI, E = U.E;
  const P = U.page("🧾 Aylık nöbet raporu");
  const b = P.body;
  const now = new Date();
  let y = now.getFullYear(), m = now.getMonth(), withNotes = true;
  function draw() {
    b.textContent = "";
    const nav = E("div"); nav.className = "na-row"; nav.style.cssText = "justify-content:space-between;margin-bottom:12px";
    const pv = E("button", U.BS + ";width:44px;padding:8px 0;font-size:20px", "‹"), nx = E("button", U.BS + ";width:44px;padding:8px 0;font-size:20px", "›");
    pv.type = nx.type = "button";
    pv.onclick = () => { m--; if (m < 0) { m = 11; y--; } draw(); };
    nx.onclick = () => { m++; if (m > 11) { m = 0; y++; } draw(); };
    nav.appendChild(pv); nav.appendChild(E("b", "font-size:18px", MON[m] + " " + y)); nav.appendChild(nx);
    b.appendChild(nav);
    const R = collect(y, m);
    const g = E("div", "display:grid;grid-template-columns:repeat(2,1fr);gap:8px");
    [[R.work, "🗓️ Nöbet günü"], [R.hours, "⏱️ Toplam saat"], [R.nights, "🌙 Gece nöbeti"], [R.off, "🏖️ Boş/izin"], [R.tours, "✅ Devriye turu"], [R.notes.length, "📝 Defter notu"]].forEach((q) => {
      const c = E("div", "border:1px solid var(--line,#333);border-radius:14px;padding:10px;text-align:center");
      c.appendChild(E("b", "display:block;font-size:24px", String(q[0]))); c.appendChild(E("span", "font-size:13px;color:var(--mute,#8da0b6)", q[1]));
      g.appendChild(c);
    });
    b.appendChild(g);
    if (R.target) {
      const pct = Math.min(100, Math.round((R.hours / R.target) * 100));
      const t = E("div", "margin-top:12px"); t.className = "na-card";
      t.appendChild(E("div", "font-size:14px;margin-bottom:6px", "🎯 Hedef " + R.target + " saat · " + (R.hours >= R.target ? "tamam (+" + r1(R.hours - R.target) + ")" : r1(R.target - R.hours) + " saat eksik")));
      const bar = E("div", "height:8px;border-radius:99px;background:rgba(127,150,180,.2);overflow:hidden"); bar.appendChild(E("div", "height:100%;width:" + pct + "%;background:var(--lamp,#f0c24b)")); t.appendChild(bar);
      b.appendChild(t);
    }
    const ks = Object.keys(R.per);
    if (ks.length) {
      b.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", "Vardiya dağılımı"));
      const ch = E("div"); ch.className = "na-chips";
      ks.sort((a, c) => R.per[c] - R.per[a]).forEach((k) => ch.appendChild(E("span", "border:1px solid var(--line,#333);border-radius:999px;padding:6px 12px;font-size:14px", k + ": " + R.per[k])));
      b.appendChild(ch);
    }
    if (!R.days.length && !R.notes.length && !R.tours) b.appendChild(E("p", "margin-top:14px", "Bu ay için vardiya ya da defter kaydı yok. Vardiya takvimine nöbetlerini, Nöbet defterine notlarını ekledikçe rapor dolar.")).className = "na-mute";
    const lr = E("div"); lr.className = "na-row"; lr.style.cssText = "justify-content:space-between;margin-top:16px";
    lr.appendChild(E("span", "font-size:14px", "📒 Defter notlarını da ekle"));
    lr.appendChild(U.sw(withNotes, (v) => { withNotes = v; }));
    b.appendChild(lr);
    const wa = E("button", U.BS + ";width:100%;margin-top:14px;padding:13px;font-size:16px", "💬 WhatsApp'tan gönder"); wa.type = "button"; wa.className = "na-wa";
    wa.onclick = () => U.wa(asText(y, m, collect(y, m), withNotes));
    b.appendChild(wa);
    const pdf = E("button", U.BS + ";width:100%;margin-top:8px;padding:13px;font-size:16px", "🖨️ PDF olarak kaydet"); pdf.type = "button";
    pdf.onclick = () => { const R2 = collect(y, m); if (!withNotes) R2.notes = []; printPdf(y, m, R2); };
    b.appendChild(pdf);
    b.appendChild(E("p", "margin-top:10px", "PDF: açılan yazdırma ekranında yazıcı olarak “PDF olarak kaydet”i seç, sonra indir simgesine dokun.")).className = "na-mute";
  }
  draw();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "rapor", o: 9, ic: "🧾", n: "Aylık rapor", d: "Ayın nöbet özeti, WhatsApp / PDF", open: openRapor,
  status: () => { const n = new Date(), R = collect(n.getFullYear(), n.getMonth()); return R.work ? MON[n.getMonth()] + ": " + R.work + " nöbet" : ""; } });
