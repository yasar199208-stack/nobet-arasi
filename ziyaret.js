// 🚗 Giriş-çıkış kaydı (🧰 Nöbet araçları içinde): araç plakası, ziyaretçi, kargo ve servis girişlerini saatiyle kaydet,
// çıkışta tek dokunuşla çıkış saatini ekle. "İçeride olanlar" her an görünür. Günün listesi WhatsApp'tan ya da PDF olarak gönderilir.
// Kayıtlar yalnızca bu telefonda saklanır (en fazla 90 gün). Kişisel bilgi içerdiği için çalıştığın kurumun kurallarına uy.
const ZK = "na_ziyaret_v1";
const MON = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DL = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const KINDS = [["arac", "🚗", "Araç"], ["kisi", "🚶", "Ziyaretçi"], ["kargo", "📦", "Kargo"], ["servis", "🚚", "Servis / taşeron"]];
const p2 = (n) => String(n).padStart(2, "0");
const hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes());
const dayKey = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const dayName = (d) => d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear() + " " + DL[d.getDay()];
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const kind = (k) => KINDS.find((x) => x[0] === k) || KINDS[1];
const plate = (s) => String(s || "").toLocaleUpperCase("tr").replace(/[^0-9A-ZÇĞİÖŞÜ]+/g, " ").trim().replace(/^(\d{2}) ?([A-ZÇĞİÖŞÜ]{1,3}) ?(\d{2,5})$/, "$1 $2 $3");
const dur = (a, b) => { const m = Math.max(0, Math.round((b - a) / 60000)); return m < 60 ? m + " dk" : Math.floor(m / 60) + " sa " + (m % 60 ? (m % 60) + " dk" : ""); };

function all() { const a = ld(ZK, []); return Array.isArray(a) ? a.filter((x) => x && x.id && x.in) : []; }
function save(a) { const lim = Date.now() - 90 * 86400000; sv(ZK, a.filter((x) => x.in >= lim || !x.out).sort((p, q) => q.in - p.in).slice(0, 2000)); }
function line(x) { const k = kind(x.k); return k[1] + " " + [x.pl, x.n].filter(Boolean).join(" · ") + (x.to ? " → " + x.to : ""); }

// PDF: rapor.js ile aynı yazdırma alanı (#rp-print)
const st = document.createElement("style");
st.textContent =
  "#rp-print{display:none}" +
  "@media print{body>*:not(#rp-print){display:none!important}#rp-print{display:block!important;color:#000;background:#fff;font:11pt/1.4 Arial,sans-serif}" +
  "#rp-print h1{font-size:16pt;margin:0 0 4pt}#rp-print table{border-collapse:collapse;width:100%;font-size:10pt;margin-top:8pt}" +
  "#rp-print td,#rp-print th{border:1px solid #bbb;padding:3pt 5pt;text-align:left;vertical-align:top}@page{margin:12mm}}";
document.head.appendChild(st);

function dayText(d, list) {
  const who = window.NA_UI.nick();
  const L = ["🚗 Giriş-çıkış kaydı" + (who ? " – " + who : ""), dayName(d), ""];
  list.slice().sort((a, b) => a.in - b.in).forEach((x) => L.push(hm(new Date(x.in)) + (x.out ? "–" + hm(new Date(x.out)) : "–içeride") + "  " + line(x) + (x.note ? " (" + x.note + ")" : "")));
  const inside = list.filter((x) => !x.out).length;
  L.push("", "Toplam " + list.length + " giriş" + (inside ? " · " + inside + " kişi/araç hâlâ içeride" : ""));
  return L.join("\n");
}
function printDay(d, list) {
  let box = document.getElementById("rp-print");
  if (!box) { box = document.createElement("div"); box.id = "rp-print"; document.body.appendChild(box); }
  box.textContent = "";
  const who = window.NA_UI.nick();
  box.appendChild(E("h1", "", "Giriş-çıkış kaydı – " + dayName(d)));
  box.appendChild(E("div", "", (who ? who + " · " : "") + "Toplam " + list.length + " giriş · Nöbet Arası"));
  const tb = E("table"), hr = E("tr");
  ["Giriş", "Çıkış", "Tür", "Plaka", "Ad soyad", "Kime / nereye", "Not"].forEach((h) => hr.appendChild(E("th", "", h)));
  tb.appendChild(hr);
  list.slice().sort((a, b) => a.in - b.in).forEach((x) => {
    const tr = E("tr");
    [hm(new Date(x.in)), x.out ? hm(new Date(x.out)) : "içeride", kind(x.k)[2], x.pl || "", x.n || "", x.to || "", x.note || ""].forEach((v) => tr.appendChild(E("td", "", v)));
    tb.appendChild(tr);
  });
  box.appendChild(tb);
  setTimeout(() => { try { window.print(); } catch (e) { window.NA_UI.toast("Bu telefonda yazdırma/PDF açılamadı."); } }, 150);
}

function openZiyaret() {
  const U = window.NA_UI;
  const P = U.page("🚗 Giriş-çıkış kaydı");
  const b = P.body;
  let day = new Date(), q = "";

  function form(x) {
    b.textContent = "";
    const isNew = !x;
    x = x ? Object.assign({}, x) : { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), k: "arac", pl: "", n: "", to: "", note: "", in: Date.now() };
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:0 0 8px", "Tür"));
    const ch = E("div"); ch.className = "na-chips"; b.appendChild(ch);
    const paint = () => { ch.textContent = ""; KINDS.forEach((k) => { const c = E("button", "", k[1] + " " + k[2]); c.type = "button"; c.className = "na-chip"; if (x.k === k[0]) { c.style.borderColor = "var(--lamp,#f0c24b)"; c.style.fontWeight = "700"; c.style.background = "rgba(240,194,75,.12)"; } c.onclick = () => { x.k = k[0]; paint(); }; ch.appendChild(c); }); };
    paint();
    const prev = all();
    const dlP = E("datalist"); dlP.id = "zy-pl"; Array.from(new Set(prev.map((y) => y.pl).filter(Boolean))).slice(0, 60).forEach((v) => { const o = E("option"); o.value = v; dlP.appendChild(o); }); b.appendChild(dlP);
    const dlT = E("datalist"); dlT.id = "zy-to"; Array.from(new Set(prev.map((y) => y.to).filter(Boolean))).slice(0, 40).forEach((v) => { const o = E("option"); o.value = v; dlT.appendChild(o); }); b.appendChild(dlT);
    const fld = (lab, val, ph, list, max) => { b.appendChild(E("div", "font-weight:700;font-size:14.5px;margin:14px 0 6px", lab)); const i = E("input", U.IS); i.value = val || ""; i.placeholder = ph; i.maxLength = max || 60; if (list) i.setAttribute("list", list); b.appendChild(i); return i; };
    const pl = fld("Plaka", x.pl, "ör. 16 ABC 123", "zy-pl", 15); pl.style.textTransform = "uppercase"; pl.autocapitalize = "characters";
    const nm = fld("Ad soyad (isteğe bağlı)", x.n, "ör. Ahmet Yılmaz");
    const to = fld("Kime / nereye", x.to, "ör. Muhasebe, B blok, Daire 12", "zy-to");
    // Önceki kayıttan doldur: plaka yazınca ad ve gideceği yer gelsin
    pl.onchange = () => { const v = plate(pl.value); pl.value = v; const old = prev.find((y) => y.pl === v); if (old) { if (!nm.value) nm.value = old.n || ""; if (!to.value) to.value = old.to || ""; if (isNew) x.k = old.k || x.k; paint(); } };
    const nt = fld("Not (isteğe bağlı)", x.note, "ör. Bagaj kontrol edildi, ziyaretçi kartı 7", null, 120);
    b.appendChild(E("div", "font-weight:700;font-size:14.5px;margin:14px 0 6px", "Giriş saati"));
    const ti = E("input", U.IS + ";width:auto"); ti.type = "time"; ti.value = hm(new Date(x.in)); b.appendChild(ti);
    const sb = E("button", U.BS + ";width:100%;margin-top:16px;padding:13px;font-size:16px", isNew ? "➕ Girişi kaydet" : "💾 Kaydet"); sb.type = "button"; sb.className = "na-pri";
    sb.onclick = () => {
      x.pl = plate(pl.value); x.n = nm.value.trim(); x.to = to.value.trim(); x.note = nt.value.trim();
      if (!x.pl && !x.n) { U.toast("Plaka ya da ad yaz."); pl.focus(); return; }
      const m = /^(\d{1,2}):(\d{2})$/.exec(ti.value || "");
      if (m) { const d = new Date(x.in); d.setHours(+m[1], +m[2], 0, 0); if (isNew && d - Date.now() > 3600000) d.setDate(d.getDate() - 1); x.in = d.getTime(); }
      const a = all().filter((y) => y.id !== x.id); a.push(x); save(a);
      U.toast(isNew ? "Giriş kaydedildi: " + line(x) : "Kaydedildi.");
      day = new Date(x.in); list();
    };
    b.appendChild(sb);
    if (!isNew) {
      const del = E("button", U.BS + ";width:100%;margin-top:8px;color:#ff8a80", "🗑️ Kaydı sil"); del.type = "button";
      del.onclick = () => { if (!confirm("Bu kayıt silinsin mi?")) return; save(all().filter((y) => y.id !== x.id)); list(); };
      b.appendChild(del);
    }
    const cb = E("button", U.BS + ";width:100%;margin-top:8px", "Vazgeç"); cb.type = "button"; cb.onclick = list; b.appendChild(cb);
    if (isNew) setTimeout(() => { try { pl.focus(); } catch (e) {} }, 50);
  }

  function row(x, showOut) {
    const r = E("div"); r.className = "na-card"; r.style.cssText = "display:flex;gap:10px;align-items:center;margin-bottom:8px;padding:10px 12px";
    const t = E("div", "flex:none;text-align:center;min-width:52px");
    t.appendChild(E("b", "display:block;font-size:14px;color:var(--lamp,#f0c24b)", hm(new Date(x.in))));
    t.appendChild(E("span", "font-size:12px;color:var(--mute,#8da0b6)", x.out ? "↪ " + hm(new Date(x.out)) : "içeride"));
    r.appendChild(t);
    const m = E("button", "flex:1;min-width:0;text-align:left;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;padding:0");
    m.type = "button"; m.onclick = () => form(x);
    m.appendChild(E("div", "font-size:15px;font-weight:700;overflow-wrap:anywhere", kind(x.k)[1] + " " + ([x.pl, x.n].filter(Boolean).join(" · ") || "-")));
    const sub = [x.to ? "→ " + x.to : "", x.out ? "⏱ " + dur(x.in, x.out) : "⏱ " + dur(x.in, Date.now()) + " oldu", x.note].filter(Boolean).join(" · ");
    if (sub) m.appendChild(E("div", "font-size:13px;color:var(--mute,#8da0b6);margin-top:2px;overflow-wrap:anywhere", sub));
    r.appendChild(m);
    if (showOut && !x.out) {
      const ob = E("button", U.BS + ";flex:none;padding:8px 10px;font-size:13.5px", "🚪 Çıktı"); ob.type = "button";
      ob.onclick = () => { const a = all(); const y = a.find((z) => z.id === x.id); if (y) { y.out = Date.now(); save(a); U.toast("Çıkış: " + line(y) + " · " + dur(y.in, y.out)); } list(); };
      r.appendChild(ob);
    }
    return r;
  }

  function list() {
    b.textContent = "";
    const a = all();
    const add = E("button", U.BS + ";width:100%;padding:14px;font-size:17px", "➕ Yeni giriş"); add.type = "button"; add.className = "na-pri"; add.onclick = () => form(null);
    b.appendChild(add);
    const inside = a.filter((x) => !x.out).sort((p, r) => r.in - p.in);
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", "🟢 İçeride olanlar (" + inside.length + ")"));
    if (!inside.length) b.appendChild(E("div", "font-size:14px;color:var(--mute,#8da0b6)", "Şu an içeride kayıtlı kimse yok."));
    inside.slice(0, 50).forEach((x) => b.appendChild(row(x, true)));

    const sr = E("input", U.IS + ";margin-top:18px"); sr.type = "search"; sr.placeholder = "🔍 Plaka ya da isim ara (son 90 gün)"; sr.value = q;
    b.appendChild(sr);
    const res = E("div"); b.appendChild(res);
    const nav = E("div"); nav.className = "na-row"; nav.style.cssText = "justify-content:space-between;margin:14px 0 8px";
    const pv = E("button", U.BS + ";width:44px;padding:8px 0;font-size:20px", "‹"), nx = E("button", U.BS + ";width:44px;padding:8px 0;font-size:20px", "›"); pv.type = nx.type = "button";
    pv.onclick = () => { day = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1); list(); };
    nx.onclick = () => { day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1); list(); };
    nav.appendChild(pv); nav.appendChild(E("b", "font-size:15px;text-align:center", dayName(day))); nav.appendChild(nx);
    const dbox = E("div");
    const drawRes = () => {
      res.textContent = "";
      const s = q.trim().toLocaleUpperCase("tr").replace(/\s+/g, "");
      nav.style.display = dbox.style.display = s ? "none" : "";
      if (!s) return;
      const f = a.filter((x) => ((x.pl || "") + (x.n || "") + (x.to || "")).toLocaleUpperCase("tr").replace(/\s+/g, "").indexOf(s) >= 0).slice(0, 40);
      res.appendChild(E("div", "font-size:13px;color:var(--mute,#8da0b6);margin:10px 0 6px", f.length ? f.length + " kayıt bulundu" : "Kayıt bulunamadı"));
      f.forEach((x) => { const r = row(x, true); r.insertBefore(E("div", "flex:none;font-size:12px;color:var(--mute,#8da0b6);width:44px", new Date(x.in).getDate() + " " + MON[new Date(x.in).getMonth()].slice(0, 3)), r.firstChild); res.appendChild(r); });
    };
    sr.oninput = () => { q = sr.value; drawRes(); };
    b.appendChild(nav); b.appendChild(dbox);
    const k = dayKey(day), dl = a.filter((x) => dayKey(new Date(x.in)) === k).sort((p, r) => r.in - p.in);
    if (!dl.length) dbox.appendChild(E("div", "font-size:14px;color:var(--mute,#8da0b6)", "Bu gün için kayıt yok."));
    else {
      const sum = {}; dl.forEach((x) => { sum[x.k] = (sum[x.k] || 0) + 1; });
      dbox.appendChild(E("div", "font-size:13.5px;color:var(--mute,#8da0b6);margin-bottom:8px", "Toplam " + dl.length + " · " + KINDS.filter((kk) => sum[kk[0]]).map((kk) => kk[1] + " " + sum[kk[0]]).join("  ")));
      dl.forEach((x) => dbox.appendChild(row(x, false)));
      const br = E("div", "display:flex;gap:8px;margin-top:8px");
      const wa = E("button", U.BS + ";flex:1;padding:12px", "💬 WhatsApp'tan gönder"); wa.type = "button"; wa.className = "na-wa"; wa.onclick = () => U.wa(dayText(day, dl));
      const pdf = E("button", U.BS + ";flex:1;padding:12px", "🖨️ PDF"); pdf.type = "button"; pdf.onclick = () => printDay(day, dl);
      br.appendChild(wa); br.appendChild(pdf); dbox.appendChild(br);
    }
    drawRes();
    b.appendChild(E("p", "margin-top:16px", "Kayıtlar yalnızca bu telefonda, en fazla 90 gün saklanır (💾 Yedekle ile yedeğe de girer). Plaka ve isim kişisel bilgidir; çalıştığın kurumun kurallarına uygun kullan.")).className = "na-mute";
  }
  list();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "ziyaret", o: 2.5, ic: "🚗", n: "Giriş-çıkış kaydı", d: "Plaka, ziyaretçi, kargo; içeride kim var", open: openZiyaret,
  status: () => { const a = all(), i = a.filter((x) => !x.out).length, t = a.filter((x) => dayKey(new Date(x.in)) === dayKey(new Date())).length; return i ? "🟢 İçeride " + i : t ? "Bugün " + t + " giriş" : ""; } });
