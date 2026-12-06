// 🔑 Anahtar ve zimmet takibi: anahtar, telsiz, kart, el feneri… şu an kimde, ne zamandan beri?
// Veren / alan / saat kaydedilir. İstenirse süre verilir; süre geçince uyarı çıkar (uygulama açıkken).
// Geri gelince "✅ Geri alındı" denir. Dışarıdakiler devir teslim metnine kendiliğinden eklenir.
// Her şey yalnızca bu telefonda saklanır (na_anahtar_v1).
const K = "na_anahtar_v1";
const ld = () => { try { const v = JSON.parse(localStorage.getItem(K)); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } };
const sv = (v) => { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} };
const p2 = (n) => String(n).padStart(2, "0");
const hm = (t) => { const d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()); };
const dm = (t) => { const d = new Date(t); return p2(d.getDate()) + "." + p2(d.getMonth() + 1); };
const ago = (t) => { const m = Math.max(0, Math.floor((Date.now() - t) / 60000)); return m < 60 ? m + " dk" : Math.floor(m / 60) + " sa " + (m % 60) + " dk"; };
const DEF = ["🔑 Ana kapı anahtarı", "🔑 Teknik oda anahtarı", "🔑 Çatı anahtarı", "📻 Telsiz 1", "📻 Telsiz 2", "💳 Giriş kartı", "🔦 El feneri"];
const DURS = [0, 15, 30, 60, 120];

function data() {
  const d = ld();
  if (!Array.isArray(d.items)) d.items = DEF.slice();
  if (!Array.isArray(d.out)) d.out = [];   // {id, it, to, at, due, note}
  if (!Array.isArray(d.hist)) d.hist = []; // {it, to, at, back}
  return d;
}
const late = (o) => o.due && Date.now() > o.due;

const st = document.createElement("style");
st.textContent =
  ".ak-out{display:flex;align-items:center;gap:10px;padding:12px;border-radius:14px;background:rgba(240,194,75,.1);border:1px solid rgba(240,194,75,.4);margin-bottom:8px}" +
  ".ak-out.late{background:rgba(229,57,53,.14);border-color:rgba(229,57,53,.7)}" +
  ".ak-out div{flex:1;min-width:0}.ak-out b{display:block;font-size:15.5px}.ak-out span{display:block;font-size:13px;color:var(--mute,#8da0b6);margin-top:2px}" +
  ".ak-out.late span{color:#ff8a80;font-weight:700}" +
  ".ak-out button{flex:none;border:0;border-radius:12px;padding:10px 12px;font-weight:800;font-size:14px;background:#2ea05a;color:#fff}" +
  ".ak-items{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}" +
  ".ak-it{border:1px solid var(--line,#333);border-radius:14px;padding:12px 10px;background:transparent;color:inherit;font:inherit;font-size:14.5px;text-align:left;min-height:52px}" +
  ".ak-it.out{opacity:.45}.ak-it small{display:block;font-size:12px;color:var(--mute,#8da0b6);margin-top:3px}" +
  ".ak-hist{font-size:13.5px;line-height:1.45;padding:7px 0;border-bottom:1px solid rgba(127,150,180,.15)}" +
  ".ak-zero{padding:14px;border-radius:14px;background:rgba(46,160,90,.12);font-weight:700;text-align:center;margin-bottom:8px}";
document.head.appendChild(st);

let pg = null;
function openAk() {
  const U = window.NA_UI;
  if (!U || pg) return;
  pg = U.page("🔑 Anahtar ve zimmet", () => { pg = null; });
  draw();
}
function draw() {
  if (!pg) return;
  const U = window.NA_UI, { E, BS, toast } = U, b = pg.body, d = data();
  b.textContent = "";
  b.appendChild(E("div", "font-weight:700;margin:0 0 8px", "📤 Şu an dışarıda (" + d.out.length + ")"));
  if (!d.out.length) b.appendChild(E("div", "", "✅ Her şey yerinde")).className = "ak-zero";
  d.out.slice().sort((x, y) => (late(y) - late(x)) || x.at - y.at).forEach((o) => {
    const r = E("div"); r.className = "ak-out" + (late(o) ? " late" : "");
    const tx = E("div");
    tx.appendChild(E("b", "", o.it));
    tx.appendChild(E("span", "", "👤 " + o.to + " · " + hm(o.at) + "'den beri (" + ago(o.at) + ")" + (o.due ? (late(o) ? " · ⏰ " + ago(o.due) + " gecikti" : " · " + hm(o.due) + "'e kadar") : "") + (o.note ? " · " + o.note : "")));
    r.appendChild(tx);
    const bk = E("button", "", "✅ Geri alındı"); bk.type = "button";
    bk.onclick = () => {
      const D = data(); const i = D.out.findIndex((x) => x.id === o.id); if (i < 0) return;
      const x = D.out.splice(i, 1)[0];
      D.hist.unshift({ it: x.it, to: x.to, at: x.at, back: Date.now() }); D.hist = D.hist.slice(0, 60);
      sv(D); toast("✅ " + x.it + " geri alındı."); draw();
      try { window.NA_DEFTER_ADD && window.NA_DEFTER_ADD("↩️ " + x.it + " geri alındı (" + x.to + ", " + ago(x.at) + " dışarıdaydı)"); } catch (e) {}
    };
    r.appendChild(bk);
    b.appendChild(r);
  });
  b.appendChild(E("div", "font-weight:700;margin:16px 0 8px", "📥 Teslim et (birine ver)"));
  const g = E("div"); g.className = "ak-items"; b.appendChild(g);
  d.items.forEach((it) => {
    const o = d.out.find((x) => x.it === it);
    const x = E("button"); x.type = "button"; x.className = "ak-it" + (o ? " out" : "");
    x.appendChild(document.createTextNode(it));
    if (o) x.appendChild(E("small", "", "👤 " + o.to + "'da"));
    x.onclick = () => { if (o) { toast(it + " zaten " + o.to + "'da."); return; } give(it); };
    g.appendChild(x);
  });
  const row = E("div", "display:flex;gap:8px;margin-top:8px");
  const add = E("button", BS + ";flex:1", "➕ Yeni eşya"); add.type = "button";
  add.onclick = () => {
    const n = prompt("Eşyanın adı (ör. 🔑 Depo anahtarı, 📻 Telsiz 3)", "");
    if (!n || !n.trim()) return;
    const D = data(); const t = n.trim().slice(0, 40);
    if (D.items.indexOf(t) >= 0) { toast("Bu eşya zaten var."); return; }
    D.items.push(t); sv(D); draw();
  };
  const del = E("button", BS + ";flex:1", "🗑️ Eşya sil"); del.type = "button";
  del.onclick = () => {
    const D = data();
    const n = prompt("Silinecek eşyanın numarasını yaz:\n" + D.items.map((x, i) => (i + 1) + ") " + x).join("\n"), "");
    const i = parseInt(n, 10) - 1; if (isNaN(i) || !D.items[i]) return;
    if (D.out.some((x) => x.it === D.items[i])) { toast("Önce geri al, sonra sil."); return; }
    D.items.splice(i, 1); sv(D); draw();
  };
  row.appendChild(add); row.appendChild(del); b.appendChild(row);
  const sh = E("button", BS + ";width:100%;margin-top:8px", "📤 Dışarıdakileri paylaş"); sh.type = "button";
  sh.onclick = () => { const t = text(); if (!t) { toast("Dışarıda eşya yok."); return; } U.wa(t); };
  b.appendChild(sh);
  if (d.hist.length) {
    b.appendChild(E("div", "font-weight:700;margin:18px 0 6px", "🗂️ Son teslimler"));
    d.hist.slice(0, 15).forEach((h) => b.appendChild(E("div", "", h.it + " · " + h.to + " · " + dm(h.at) + " " + hm(h.at) + " → " + hm(h.back))).className = "ak-hist");
  }
  const tip = E("p", "margin-top:12px"); tip.className = "na-mute";
  tip.textContent = "Süre verdiğin eşya geri gelmezse uygulama açıkken uyarır. Dışarıda kalanlar 🤝 Devir teslim metnine kendiliğinden eklenir. Kayıtlar yalnızca bu telefonda saklanır.";
  b.appendChild(tip);
}
function give(it) {
  const U = window.NA_UI, { E, BS, IS, toast } = U;
  const P = U.page("📥 " + it);
  const b = P.body;
  b.appendChild(E("div", "font-size:14px;font-weight:700;margin:0 0 6px", "👤 Kime veriliyor? *"));
  const to = E("input", IS); to.placeholder = "ör. Ahmet (temizlik), Asansör firması"; to.maxLength = 40; b.appendChild(to);
  const recent = Array.from(new Set(data().hist.map((h) => h.to))).slice(0, 6);
  if (recent.length) {
    const ch = E("div", "margin-top:8px"); ch.className = "na-chips";
    recent.forEach((r) => { const c = E("button", "", r); c.type = "button"; c.className = "na-chip"; c.onclick = () => { to.value = r; }; ch.appendChild(c); });
    b.appendChild(ch);
  }
  b.appendChild(E("div", "font-size:14px;font-weight:700;margin:14px 0 6px", "⏰ Ne zaman geri gelmeli?"));
  let dur = 0;
  const dc = E("div"); dc.className = "na-chips"; b.appendChild(dc);
  const drawD = () => {
    dc.textContent = "";
    DURS.forEach((m) => { const c = E("button", "", m ? (m < 60 ? m + " dk" : m / 60 + " saat") : "Süre yok"); c.type = "button"; c.className = "na-chip"; if (dur === m) { c.style.borderColor = "var(--lamp,#f0c24b)"; c.style.fontWeight = "800"; } c.onclick = () => { dur = m; drawD(); }; dc.appendChild(c); });
  };
  drawD();
  b.appendChild(E("div", "font-size:14px;font-weight:700;margin:14px 0 6px", "📝 Not (isteğe bağlı)"));
  const nt = E("input", IS); nt.placeholder = "ör. Çatıya bakım için"; nt.maxLength = 60; b.appendChild(nt);
  const ok = E("button", BS + ";width:100%;margin-top:16px;padding:14px!important;font-weight:900!important", "✅ Teslim et"); ok.type = "button"; ok.className = "na-pri";
  ok.onclick = () => {
    const w = to.value.trim(); if (!w) { toast("Kime verdiğini yaz."); to.focus(); return; }
    const D = data(); if (D.out.some((x) => x.it === it)) { P.close(false); return; }
    const at = Date.now();
    D.out.push({ id: at.toString(36), it, to: w.slice(0, 40), at, due: dur ? at + dur * 60000 : 0, note: nt.value.trim().slice(0, 60) });
    sv(D);
    try { window.NA_DEFTER_ADD && window.NA_DEFTER_ADD("📥 " + it + " → " + w + (dur ? " (" + (dur < 60 ? dur + " dk" : dur / 60 + " saat") + " içinde dönecek)" : "") + (nt.value.trim() ? " · " + nt.value.trim() : "")); } catch (e) {}
    P.close(false); toast("📥 " + it + " → " + w); setTimeout(draw, 300);
  };
  b.appendChild(ok);
  setTimeout(() => { try { to.focus(); } catch (e) {} }, 300);
}
function text() {
  const d = data(); if (!d.out.length) return "";
  return "🔑 Dışarıdaki anahtar / zimmetler:\n" + d.out.map((o) => "• " + o.it + " → " + o.to + " (" + dm(o.at) + " " + hm(o.at) + "'den beri" + (late(o) ? ", ⏰ gecikmede" : "") + ")").join("\n");
}

// Süresi geçen için uyarı (her eşya için bir kez)
const warned = {};
setInterval(() => {
  const d = data();
  d.out.filter(late).forEach((o) => {
    if (warned[o.id]) return; warned[o.id] = 1;
    try { window.NA_UI && window.NA_UI.toast("⏰ " + o.it + " hâlâ " + o.to + "'da (" + ago(o.due) + " gecikti)"); } catch (e) {}
    try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
    try { if (document.hidden && "Notification" in window && Notification.permission === "granted") new Notification("🔑 Zimmet gecikti", { body: o.it + " hâlâ " + o.to + "'da", tag: "ak-" + o.id }); } catch (e) {}
  });
  if (pg) draw();
}, 60000);

window.NA_DEVIR_EXTRA = window.NA_DEVIR_EXTRA || [];
window.NA_DEVIR_EXTRA.push(text);
window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "anahtar", o: 2.2, ic: "🔑", n: "Anahtar ve zimmet", d: "Kimde ne var, geri geldi mi", open: openAk,
  status: () => { const d = data(); if (!d.out.length) return ""; const l = d.out.filter(late).length; return (l ? "⏰ " + l + " gecikmede · " : "📤 ") + d.out.length + " dışarıda"; } });
