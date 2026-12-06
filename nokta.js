// 📌 Nokta notları: sahadaki riskli / dikkat edilecek yerler ("Arka kapı kilidi bozuk", "3 nolu kamera çalışmıyor").
// Düzelene kadar listede durur; açık notlar 🤝 Devir teslim metnine kendiliğinden eklenir, böylece devralan bilir.
// "✅ Düzeldi" deyince geçmişe geçer. Her şey yalnızca bu telefonda saklanır (na_nokta_v1).
const K = "na_nokta_v1";
const CATS = [["kapi", "🔒", "Kapı / kilit"], ["kamera", "📹", "Kamera / alarm"], ["isik", "💡", "Aydınlatma"], ["hayvan", "🐕", "Hayvan"], ["yapi", "🧱", "Yapı / çit"], ["kisi", "👀", "Dikkat edilecek durum"], ["diger", "⚠️", "Diğer"]];
const CI = {}; CATS.forEach((c) => { CI[c[0]] = c; });
const ld = () => { try { const v = JSON.parse(localStorage.getItem(K)); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } };
const sv = (v) => { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} };
const p2 = (n) => String(n).padStart(2, "0");
const dm = (t) => { const d = new Date(t); return p2(d.getDate()) + "." + p2(d.getMonth() + 1); };
function data() { const d = ld(); if (!Array.isArray(d.open)) d.open = []; if (!Array.isArray(d.done)) d.done = []; return d; }
const days = (t) => Math.floor((Date.now() - t) / 86400000);

const st = document.createElement("style");
st.textContent =
  ".nk-it{display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:14px;background:rgba(127,150,180,.1);border-left:4px solid #ffa726;margin-bottom:8px}" +
  ".nk-it.hi{border-left-color:#e53935;background:rgba(229,57,53,.1)}" +
  ".nk-it i{font-style:normal;font-size:24px;line-height:1.2}.nk-it div{flex:1;min-width:0}" +
  ".nk-it b{display:block;font-size:15.5px;line-height:1.35;overflow-wrap:anywhere}.nk-it span{display:block;font-size:12.5px;color:var(--mute,#8da0b6);margin-top:3px}" +
  ".nk-it button{flex:none;border:0;border-radius:11px;padding:9px 10px;font-weight:800;font-size:13.5px;background:#2ea05a;color:#fff}" +
  ".nk-zero{padding:14px;border-radius:14px;background:rgba(46,160,90,.12);font-weight:700;text-align:center;margin-bottom:8px}";
document.head.appendChild(st);

let pg = null;
function openNk() {
  const U = window.NA_UI;
  if (!U || pg) return;
  pg = U.page("📌 Nokta notları", () => { pg = null; });
  draw();
}
function draw() {
  if (!pg) return;
  const U = window.NA_UI, { E, BS, IS, toast } = U, b = pg.body, d = data();
  b.textContent = "";
  b.appendChild(E("p", "margin:0 0 12px", "Sahadaki bozuk, riskli ya da dikkat edilecek yerleri yaz. Düzelene kadar burada durur ve devir teslimde yeni gelene gider.")).className = "na-mute";
  // Ekleme
  const v = { c: "kapi", hi: false };
  const cc = E("div"); cc.className = "na-chips"; b.appendChild(cc);
  const drawC = () => {
    cc.textContent = "";
    CATS.forEach((c) => { const x = E("button", "", c[1] + " " + c[2]); x.type = "button"; x.className = "na-chip"; if (v.c === c[0]) { x.style.borderColor = "var(--lamp,#f0c24b)"; x.style.fontWeight = "800"; } x.onclick = () => { v.c = c[0]; drawC(); }; cc.appendChild(x); });
  };
  drawC();
  const t = E("input", IS + ";margin-top:8px"); t.placeholder = "Ne var? (ör. Arka kapı kilidi bozuk, itince açılıyor)"; t.maxLength = 120; b.appendChild(t);
  const y = E("input", IS + ";margin-top:8px"); y.placeholder = "📍 Nerede? (ör. B blok arka çıkış)"; y.maxLength = 60; b.appendChild(y);
  const hr = E("div", "display:flex;align-items:center;gap:10px;margin-top:10px");
  hr.appendChild(E("span", "flex:1;font-size:14.5px", "🔴 Tehlikeli / acil"));
  hr.appendChild(U.sw(false, (on) => { v.hi = on; }));
  b.appendChild(hr);
  const add = E("button", BS + ";width:100%;margin-top:10px;padding:13px!important;font-weight:800!important", "➕ Ekle"); add.type = "button"; add.className = "na-pri";
  add.onclick = () => {
    const tx = t.value.trim(); if (!tx) { toast("Ne olduğunu yaz."); t.focus(); return; }
    const D = data();
    D.open.unshift({ id: Date.now().toString(36), c: v.c, t: tx.slice(0, 120), y: y.value.trim().slice(0, 60), hi: v.hi, at: Date.now() });
    sv(D); toast("📌 Eklendi"); draw();
    try { window.NA_DEFTER_ADD && window.NA_DEFTER_ADD("📌 " + CI[v.c][1] + " " + tx + (y.value.trim() ? " (" + y.value.trim() + ")" : "")); } catch (e) {}
  };
  b.appendChild(add);
  // Açık notlar
  b.appendChild(E("div", "font-weight:700;margin:18px 0 8px", "📋 Açık notlar (" + d.open.length + ")"));
  if (!d.open.length) b.appendChild(E("div", "", "✅ Bildirilmiş sorun yok")).className = "nk-zero";
  d.open.slice().sort((a, c) => (c.hi - a.hi) || c.at - a.at).forEach((n) => {
    const r = E("div"); r.className = "nk-it" + (n.hi ? " hi" : "");
    r.appendChild(E("i", "", CI[n.c] ? CI[n.c][1] : "⚠️"));
    const tx = E("div");
    tx.appendChild(E("b", "", (n.hi ? "🔴 " : "") + n.t));
    const dd = days(n.at);
    tx.appendChild(E("span", "", (n.y ? "📍 " + n.y + " · " : "") + dm(n.at) + (dd ? " · " + dd + " gündür" : " · bugün")));
    r.appendChild(tx);
    const ok = E("button", "", "✅ Düzeldi"); ok.type = "button";
    ok.onclick = () => {
      const D = data(); const i = D.open.findIndex((x) => x.id === n.id); if (i < 0) return;
      const x = D.open.splice(i, 1)[0]; x.fix = Date.now(); D.done.unshift(x); D.done = D.done.slice(0, 40);
      sv(D); toast("✅ Düzeldi olarak işaretlendi"); draw();
      try { window.NA_DEFTER_ADD && window.NA_DEFTER_ADD("✅ Düzeldi: " + x.t + (x.y ? " (" + x.y + ")" : "")); } catch (e) {}
    };
    r.appendChild(ok);
    b.appendChild(r);
  });
  if (d.open.length) {
    const sh = E("button", BS + ";width:100%;margin-top:4px", "📤 Listeyi paylaş"); sh.type = "button";
    sh.onclick = () => U.wa(text());
    b.appendChild(sh);
  }
  if (d.done.length) {
    b.appendChild(E("div", "font-weight:700;margin:18px 0 6px", "🗂️ Düzelenler"));
    d.done.slice(0, 10).forEach((n) => b.appendChild(E("div", "font-size:13.5px;padding:6px 0;border-bottom:1px solid rgba(127,150,180,.15);color:var(--mute,#8da0b6)", "✅ " + n.t + (n.y ? " · " + n.y : "") + " · " + dm(n.at) + " → " + dm(n.fix))));
  }
}
function text() {
  const d = data(); if (!d.open.length) return "";
  return "📌 Dikkat edilecek noktalar:\n" + d.open.slice().sort((a, c) => (c.hi - a.hi) || c.at - a.at).map((n) => "• " + (n.hi ? "🔴 " : "") + (CI[n.c] ? CI[n.c][1] + " " : "") + n.t + (n.y ? " (" + n.y + ")" : "") + " · " + dm(n.at) + "'den beri").join("\n");
}

window.NA_DEVIR_EXTRA = window.NA_DEVIR_EXTRA || [];
window.NA_DEVIR_EXTRA.push(text);
window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "nokta", o: 2.3, ic: "📌", n: "Nokta notları", d: "Bozuk, riskli yerler; devralan bilsin", open: openNk,
  status: () => { const d = data(); if (!d.open.length) return ""; const h = d.open.filter((n) => n.hi).length; return (h ? "🔴 " + h + " acil · " : "") + d.open.length + " açık not"; } });
