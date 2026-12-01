// 📄 Tutanak şablonları (🧰 Nöbet araçları içinde): olay, buluntu eşya, hasar/arıza, teslim tesellüm.
// Boşlukları doldurursun; imza alanlı, düzgün bir sayfa olarak PDF'e kaydedilir / yazdırılır ya da WhatsApp'tan gider.
// Şablonlar örnektir; kurumunun kendi formu varsa onu kullan. Her şey yalnızca bu telefonda saklanır (na_tutanak_v1, na_tutanak_ben).
const TK = "na_tutanak_v1", BK = "na_tutanak_ben";
const p2 = (n) => String(n).padStart(2, "0");
const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const svk = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const today = () => { const d = new Date(); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); };
const now = () => { const d = new Date(); return p2(d.getHours()) + ":" + p2(d.getMinutes()); };
const trDate = (s) => (/^\d{4}-\d\d-\d\d$/.test(s || "") ? s.slice(8) + "." + s.slice(5, 7) + "." + s.slice(0, 4) : s || "");

// [alan adı, etiket, tür (i: tek satır, t: çok satır), ipucu]
const TPL = {
  olay: { ic: "🚨", n: "Olay tutanağı", d: "Kavga, hırsızlık, şüpheli durum, alarm",
    f: [["yer", "Olay yeri", "i", "ör. A Blok giriş kapısı"], ["ozet", "Olayın oluş şekli", "t", "Ne oldu? Sırasıyla, saatleriyle yaz."], ["kisi", "Olaya karışan / gören kişiler", "t", "Ad soyad, varsa telefon veya plaka"], ["islem", "Yapılan işlem", "t", "ör. Amire haber verildi, 155 arandı, kamera kaydı saklandı"], ["bild", "Bilgi verilen kişi / birim", "i", "ör. Vardiya amiri Ahmet Bey, 21:40"]],
    sig: ["Düzenleyen", "Tanık", "Tanık"] },
  esya: { ic: "🎒", n: "Buluntu eşya tutanağı", d: "Bulunan / kayıp eşyanın teslimi",
    f: [["yer", "Bulunduğu yer", "i", "ör. Otopark B2, 14 numaralı yer"], ["tarif", "Eşyanın tarifi", "t", "Cinsi, rengi, markası, içindekiler (para varsa miktarı)"], ["bulan", "Bulan kişi", "i", "Ad soyad, telefon"], ["teslim", "Teslim edildiği kişi / yer", "i", "ör. Sahibi Ayşe K. (kimliği görüldü) / Kayıp eşya dolabı"], ["not", "Açıklama", "t", ""]],
    sig: ["Düzenleyen", "Teslim eden", "Teslim alan"] },
  hasar: { ic: "🔧", n: "Hasar / arıza tutanağı", d: "Kırık, arıza, su baskını, kaza",
    f: [["yer", "Yer", "i", "ör. 3. kat koridor"], ["hasar", "Hasar / arızanın durumu", "t", "Ne zarar gördü, nasıl fark edildi?"], ["sebep", "Bilinen sebep", "i", "ör. Araç bariyere çarptı / bilinmiyor"], ["islem", "Yapılan işlem ve bildirim", "t", "ör. Alan şeritle kapatıldı, teknik servise haber verildi"], ["foto", "Fotoğraf / kamera kaydı", "i", "ör. 3 fotoğraf çekildi, kamera 4 kaydı"]],
    sig: ["Düzenleyen", "Tanık"] },
  teslim: { ic: "🔑", n: "Teslim tesellüm tutanağı", d: "Anahtar, zimmet, eşya teslimi",
    f: [["eden", "Teslim eden", "i", "Ad soyad, görevi"], ["alan", "Teslim alan", "i", "Ad soyad, görevi"], ["liste", "Teslim edilenler", "t", "Her satıra bir tane: ör. 12 adet anahtar (deste 1), 2 telsiz, 1 el feneri"], ["durum", "Durumu", "i", "ör. Hepsi sağlam ve çalışır durumda"], ["not", "Açıklama", "t", ""]],
    sig: ["Teslim eden", "Teslim alan"] }
};
const SON = "İşbu tutanak olay yerinde ve birlikte düzenlenerek aşağıda imzası bulunanlarca imza altına alınmıştır.";

function all() { const a = ld(TK, []); return Array.isArray(a) ? a.filter((x) => x && TPL[x.k]) : []; }
function saveOne(t) { const a = all().filter((x) => x.id !== t.id); a.unshift(t); svk(TK, a.slice(0, 40)); }

function textOf(t) {
  const T = TPL[t.k], f = t.f || {}, me = ld(BK, {});
  const L = ["📄 " + T.n.toUpperCase(), (me.kurum ? me.kurum + " · " : "") + trDate(f.tarih) + " " + (f.saat || ""), ""];
  T.f.forEach((x) => { const v = (f[x[0]] || "").trim(); if (v) L.push("▪️ " + x[1] + ":\n" + v, ""); });
  const s = T.sig.map((r, i) => r + ": " + ((t.s || [])[i] || "…")).join("\n");
  L.push(s);
  return L.join("\n");
}

const st = document.createElement("style");
st.textContent =
  "#rp-print{display:none}" +
  "@media print{body>*:not(#rp-print){display:none!important}#rp-print{display:block!important;color:#000;background:#fff;font:11.5pt/1.5 Arial,sans-serif}" +
  "#rp-print .tt-h{text-align:center;margin:0 0 2pt;font-size:17pt;letter-spacing:1pt}#rp-print .tt-k{text-align:center;margin-bottom:12pt;font-size:11pt}" +
  "#rp-print .tt-t{border-collapse:collapse;width:100%;margin-bottom:10pt}#rp-print .tt-t td{border:1px solid #999;padding:5pt 7pt;vertical-align:top}" +
  "#rp-print .tt-t td:first-child{width:30%;font-weight:bold;background:#f2f2f2}#rp-print .tt-t td:last-child{white-space:pre-wrap}" +
  "#rp-print .tt-s{display:flex;gap:10pt;margin-top:22pt}#rp-print .tt-s div{flex:1;border-top:0;text-align:center;font-size:10.5pt}" +
  "#rp-print .tt-s b{display:block;margin-bottom:4pt}#rp-print .tt-s i{display:block;font-style:normal;height:46pt;border-bottom:1px solid #000;margin:4pt 6pt}" +
  "#rp-print .tt-f{margin-top:20pt;font-size:8.5pt;color:#555;text-align:center}@page{margin:15mm}}";
document.head.appendChild(st);

function printOne(t) {
  const E = window.NA_UI.E, T = TPL[t.k], f = t.f || {}, me = ld(BK, {});
  let box = document.getElementById("rp-print");
  if (!box) { box = document.createElement("div"); box.id = "rp-print"; document.body.appendChild(box); }
  box.textContent = "";
  box.appendChild(E("h1", "", T.n.toUpperCase())).className = "tt-h";
  box.appendChild(E("div", "", me.kurum || "")).className = "tt-k";
  const tb = E("table"); tb.className = "tt-t";
  const row = (a, b) => { const tr = E("tr"); tr.appendChild(E("td", "", a)); tr.appendChild(E("td", "", b)); tb.appendChild(tr); };
  row("Tarih / Saat", trDate(f.tarih) + "  " + (f.saat || ""));
  T.f.forEach((x) => row(x[1], (f[x[0]] || "").trim() || "—"));
  box.appendChild(tb);
  box.appendChild(E("p", "", SON));
  const sg = E("div"); sg.className = "tt-s";
  T.sig.forEach((r, i) => {
    const d = E("div"); d.appendChild(E("b", "", r));
    d.appendChild(E("span", "", (t.s || [])[i] || "Adı Soyadı: ……………"));
    if (i === 0 && me.unvan && (t.s || [])[0] === me.ad) d.appendChild(E("div", "font-size:9.5pt", me.unvan));
    d.appendChild(E("i", "")); d.appendChild(E("span", "", "İmza"));
    sg.appendChild(d);
  });
  box.appendChild(sg);
  box.appendChild(E("div", "", "Nöbet Arası ile hazırlanmıştır")).className = "tt-f";
  setTimeout(() => { try { window.print(); } catch (e) { window.NA_UI.toast("Bu telefonda yazdırma/PDF açılamadı."); } }, 150);
}

function openForm(k, old, redraw) {
  const U = window.NA_UI, E = U.E, T = TPL[k], me = ld(BK, {});
  const t = old ? JSON.parse(JSON.stringify(old)) : { id: Date.now().toString(36), k: k, at: Date.now(), f: { tarih: today(), saat: now() }, s: [] };
  if (!old) t.s[T.sig.indexOf("Düzenleyen") >= 0 ? T.sig.indexOf("Düzenleyen") : 0] = me.ad || "";
  const P = U.page(T.ic + " " + T.n, redraw);
  const b = P.body;
  const card = E("div"); card.className = "na-card"; b.appendChild(card);
  const dr = E("div"); dr.className = "na-row"; card.appendChild(dr);
  const di = E("input", U.IS + ";flex:1.4"); di.type = "date"; di.value = t.f.tarih || ""; dr.appendChild(di);
  const si = E("input", U.IS + ";flex:1"); si.type = "time"; si.value = t.f.saat || ""; dr.appendChild(si);
  const ins = {};
  T.f.forEach((x) => {
    card.appendChild(E("div", "font-weight:700;font-size:14px;margin:12px 0 5px", x[1]));
    const el = x[2] === "t" ? E("textarea", U.IS + ";min-height:" + (x[0] === "ozet" || x[0] === "liste" ? 110 : 72) + "px;resize:vertical") : E("input", U.IS);
    el.maxLength = x[2] === "t" ? 1500 : 150; el.placeholder = x[3]; el.value = t.f[x[0]] || "";
    card.appendChild(el); ins[x[0]] = el;
  });
  const sc = E("div"); sc.className = "na-card"; b.appendChild(sc);
  sc.appendChild(E("div", "font-weight:700;margin-bottom:4px", "✍️ İmza atacaklar"));
  sc.appendChild(E("div", "margin-bottom:6px", "Ad soyadlarını yaz; imzalar kâğıt çıktısında atılır.")).className = "na-mute";
  const sis = T.sig.map((r, i) => {
    const el = E("input", U.IS + ";margin-top:6px"); el.placeholder = r + " (ad soyad)"; el.maxLength = 60; el.value = (t.s || [])[i] || "";
    sc.appendChild(el); return el;
  });
  const collect = () => {
    t.f.tarih = di.value; t.f.saat = si.value;
    T.f.forEach((x) => { t.f[x[0]] = ins[x[0]].value; });
    t.s = sis.map((el) => el.value.trim()); t.at = Date.now();
    const any = T.f.some((x) => (t.f[x[0]] || "").trim());
    if (!any) { U.toast("Önce tutanağın içini doldur."); return false; }
    saveOne(t); return true;
  };
  const btns = E("div", "display:grid;gap:8px;margin-top:4px"); b.appendChild(btns);
  const mk = (l, cls, f) => { const x = E("button", U.BS + ";width:100%", l); x.type = "button"; if (cls) x.className = cls; x.onclick = f; btns.appendChild(x); };
  mk("🖨️ PDF olarak kaydet / yazdır", "na-pri", () => { if (collect()) printOne(t); });
  mk("📲 WhatsApp ile gönder", "na-wa", () => { if (collect()) U.wa(textOf(t)); });
  mk("💾 Kaydet", "", () => { if (collect()) U.toast("💾 Kaydedildi."); });
  mk("📝 Deftere not düş", "", () => {
    if (!collect()) return;
    if (!window.NA_DEFTER_ADD) { U.toast("Nöbet defteri yüklenemedi."); return; }
    const first = (t.f.ozet || t.f.hasar || t.f.tarif || t.f.liste || "").trim().split("\n")[0].slice(0, 120);
    window.NA_DEFTER_ADD("📄 " + T.n + " düzenlendi" + (t.f.yer ? " (" + t.f.yer.trim() + ")" : "") + (first ? ": " + first : ""));
    U.toast("📝 Deftere yazıldı.");
  });
  b.appendChild(E("p", "margin-top:10px", "PDF için yazdırma ekranında yazıcı olarak “PDF olarak kaydet”i seç. Bu şablon örnektir; kurumunun kendi tutanak formu varsa onu kullan.")).className = "na-mute";
}

function openTutanak() {
  const U = window.NA_UI, E = U.E;
  const P = U.page("📄 Tutanak şablonları");
  const draw = () => {
    const b = P.body; b.textContent = "";
    const gr = E("div"); gr.className = "na-grid"; b.appendChild(gr);
    Object.keys(TPL).forEach((k) => {
      const T = TPL[k], x = E("button"); x.type = "button"; x.className = "na-tile";
      x.appendChild(E("i", "", T.ic)); x.appendChild(E("b", "", T.n)); x.appendChild(E("span", "", T.d));
      x.onclick = () => openForm(k, null, draw);
      gr.appendChild(x);
    });
    // Bilgilerim: her tutanakta otomatik dolar
    const me = ld(BK, {});
    b.appendChild(E("div", "", "👤 Bilgilerim")).className = "na-h";
    const mc = E("div"); mc.className = "na-card"; b.appendChild(mc);
    const fld = (key, ph) => { const el = E("input", U.IS + ";margin-bottom:8px"); el.placeholder = ph; el.maxLength = 80; el.value = me[key] || ""; el.onchange = () => { const m = ld(BK, {}); m[key] = el.value.trim(); svk(BK, m); U.toast("💾 Kaydedildi."); }; mc.appendChild(el); };
    fld("kurum", "Kurum / site adı (ör. Yıldız Sitesi Yönetimi)");
    fld("ad", "Adın soyadın (Düzenleyen kısmına yazılır)");
    fld("unvan", "Unvanın (ör. Özel Güvenlik Görevlisi)");
    // Geçmiş
    const list = all();
    b.appendChild(E("div", "", "🗂️ Kayıtlı tutanaklar" + (list.length ? " (" + list.length + ")" : ""))).className = "na-h";
    if (!list.length) b.appendChild(E("p", "", "Henüz tutanak yok. Yukarıdan bir şablon seç.")).className = "na-mute";
    list.forEach((t) => {
      const T = TPL[t.k], c = E("div"); c.className = "na-card na-row"; c.style.padding = "10px 12px";
      const tx = E("div", "flex:1;min-width:0;cursor:pointer");
      tx.appendChild(E("div", "font-weight:700;font-size:15px", T.ic + " " + T.n));
      const sub = trDate(t.f.tarih) + " " + (t.f.saat || "") + (t.f.yer ? " · " + t.f.yer : t.f.alan ? " · " + t.f.alan : "");
      tx.appendChild(E("div", "font-size:12.5px;color:var(--mute,#8da0b6);overflow:hidden;text-overflow:ellipsis;white-space:nowrap", sub));
      tx.onclick = () => openForm(t.k, t, draw);
      c.appendChild(tx);
      const pb = E("button", U.BS + ";padding:6px 10px;font-size:14px;flex:none", "🖨️"); pb.type = "button"; pb.title = "Yazdır / PDF"; pb.onclick = () => printOne(t); c.appendChild(pb);
      const db = E("button", U.BS + ";padding:6px 10px;font-size:14px;flex:none", "🗑️"); db.type = "button"; db.title = "Sil";
      db.onclick = () => { if (!confirm("Bu tutanak silinsin mi?")) return; svk(TK, all().filter((x) => x.id !== t.id)); draw(); };
      c.appendChild(db);
      b.appendChild(c);
    });
    b.appendChild(E("p", "margin-top:10px", "Tutanaklar yalnızca bu telefonda saklanır (en fazla 40). Yedekleme aracı bunları da yedekler.")).className = "na-mute";
  };
  draw();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "tutanak", o: 8.5, ic: "📄", n: "Tutanak şablonları", d: "Olay, buluntu eşya, hasar, teslim", open: openTutanak,
  status: () => { const n = all().length; return n ? n + " kayıtlı" : ""; } });
