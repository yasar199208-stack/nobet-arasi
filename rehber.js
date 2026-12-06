// 📇 Acil rehber: sahaya özel numaralar tek yerde (amir, yönetim, asansör / jeneratör firması, karakol…).
// Tek dokunuşla arar. ⭐ olanlar en üstte durur. Liste WhatsApp ile devralana gönderilebilir.
// Genel acil numaralar hazır gelir. Her şey yalnızca bu telefonda saklanır (na_rehber_v1).
const K = "na_rehber_v1";
const GEN = [["112", "Acil çağrı (ambulans, polis, itfaiye, jandarma)"], ["187", "Doğalgaz acil"], ["186", "Elektrik arıza"], ["185", "Su arıza"], ["114", "Zehir danışma"], ["122", "AFAD"], ["177", "Orman yangını"]];
const ROLES = ["👮 Amir", "🏢 Yönetim", "🛗 Asansör firması", "⚡ Jeneratör / elektrikçi", "🔧 Teknik servis", "🚓 Karakol", "🏥 Yakın hastane", "👥 Ekip arkadaşı", "📞 Diğer"];
const ld = () => { try { const v = JSON.parse(localStorage.getItem(K)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const sv = (v) => { try { localStorage.setItem(K, JSON.stringify(v.slice(0, 80))); } catch (e) {} };
const clean = (n) => String(n || "").replace(/[^\d+]/g, "");
const pretty = (n) => { const c = clean(n); const m = /^(?:\+?90|0)?(5\d{2}|[2-4]\d{2}|8\d{2})(\d{3})(\d{2})(\d{2})$/.exec(c); return m ? "0" + m[1] + " " + m[2] + " " + m[3] + " " + m[4] : c; };

const st = document.createElement("style");
st.textContent =
  ".rh-it{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:14px;background:rgba(127,150,180,.1);margin-bottom:7px}" +
  ".rh-it.fav{background:rgba(240,194,75,.12);border:1px solid rgba(240,194,75,.35)}" +
  ".rh-it div{flex:1;min-width:0}.rh-it b{display:block;font-size:15.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
  ".rh-it span{display:block;font-size:13px;color:var(--mute,#8da0b6);margin-top:2px;font-variant-numeric:tabular-nums}" +
  ".rh-call{flex:none;border:0;border-radius:12px;padding:11px 14px;font-weight:900;font-size:15px;background:#2ea05a;color:#fff;text-decoration:none}" +
  ".rh-ed{flex:none;border:0;background:none;color:inherit;font-size:19px;padding:6px;opacity:.7}" +
  ".rh-gen{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}" +
  ".rh-g{display:flex;align-items:center;gap:8px;padding:10px;border-radius:13px;background:rgba(229,57,53,.1);border:1px solid rgba(229,57,53,.3);color:inherit;text-decoration:none}" +
  ".rh-g b{font-size:19px;font-weight:900;color:#ff6b6b}.rh-g span{font-size:12.5px;line-height:1.3}";
document.head.appendChild(st);

let pg = null;
function openRh() {
  const U = window.NA_UI;
  if (!U || pg) return;
  pg = U.page("📇 Acil rehber", () => { pg = null; });
  draw();
}
function draw() {
  if (!pg) return;
  const U = window.NA_UI, { E, BS, toast } = U, b = pg.body, L = ld();
  b.textContent = "";
  b.appendChild(E("div", "font-weight:700;margin:0 0 8px", "📍 Sahaya özel numaralar"));
  if (!L.length) b.appendChild(E("p", "margin:0 0 8px", "Henüz numara yok. Amirini, bina yönetimini, asansör ve jeneratör firmasını, yakındaki karakolu ekle; olay anında arayıp durma.")).className = "na-mute";
  L.slice().sort((x, y) => (y.f ? 1 : 0) - (x.f ? 1 : 0) || String(x.n).localeCompare(String(y.n), "tr")).forEach((c) => {
    const r = E("div"); r.className = "rh-it" + (c.f ? " fav" : "");
    const tx = E("div"); tx.appendChild(E("b", "", (c.f ? "⭐ " : "") + c.n)); tx.appendChild(E("span", "", (c.r ? c.r + " · " : "") + pretty(c.p) + (c.no ? " · " + c.no : ""))); r.appendChild(tx);
    const ed = E("button", "", "✏️"); ed.type = "button"; ed.className = "rh-ed"; ed.setAttribute("aria-label", "Düzenle"); ed.onclick = () => form(c); r.appendChild(ed);
    const a = E("a", "", "📞 Ara"); a.className = "rh-call"; a.href = "tel:" + clean(c.p); r.appendChild(a);
    b.appendChild(r);
  });
  const add = E("button", BS + ";width:100%;margin-top:4px;padding:13px!important;font-weight:800!important", "➕ Numara ekle"); add.type = "button"; add.className = "na-pri";
  add.onclick = () => form(null); b.appendChild(add);
  if (L.length) {
    const sh = E("button", BS + ";width:100%;margin-top:8px", "📤 Rehberi devralana gönder"); sh.type = "button";
    sh.onclick = () => U.wa("📇 Saha acil rehberi\n" + L.map((c) => "• " + c.n + (c.r ? " (" + c.r.replace(/^\S+\s/, "") + ")" : "") + ": " + pretty(c.p) + (c.no ? " · " + c.no : "")).join("\n"));
    b.appendChild(sh);
    const im = E("button", BS + ";width:100%;margin-top:8px", "📥 Gelen rehberi içe aktar"); im.type = "button";
    im.onclick = importList; b.appendChild(im);
  } else {
    const im = E("button", BS + ";width:100%;margin-top:8px", "📥 Arkadaşından gelen rehberi yapıştır"); im.type = "button";
    im.onclick = importList; b.appendChild(im);
  }
  b.appendChild(E("div", "font-weight:700;margin:18px 0 8px", "🚨 Genel acil numaralar"));
  const g = E("div"); g.className = "rh-gen"; b.appendChild(g);
  GEN.forEach((x) => { const a = E("a"); a.className = "rh-g"; a.href = "tel:" + x[0]; a.appendChild(E("b", "", x[0])); a.appendChild(E("span", "", x[1])); g.appendChild(a); });
  const tip = E("p", "margin-top:12px"); tip.className = "na-mute"; tip.textContent = "Numaralar yalnızca bu telefonda saklanır. Polis, jandarma, itfaiye ve ambulans için 112 yeterlidir.";
  b.appendChild(tip);
}
function importList() {
  const U = window.NA_UI;
  const t = prompt("WhatsApp'tan gelen rehber mesajını buraya yapıştır:", "");
  if (!t) return;
  const L = ld(); let n = 0;
  t.split(/\n|•/).forEach((line) => { // prompt satır sonlarını silebilir; • işaretinden de böl
    const m = /^\s*[•\-*]?\s*(.+?)(?:\s*\(([^)]*)\))?\s*:\s*([+\d][\d\s()-]{2,})/.exec(line);
    if (!m) return;
    const p = clean(m[3]); if (p.length < 3 || L.some((c) => clean(c.p) === p)) return;
    const role = m[2] ? (ROLES.find((r) => r.indexOf(m[2]) >= 0) || "📞 " + m[2]) : "";
    L.push({ id: Date.now().toString(36) + n, n: m[1].trim().slice(0, 40), r: role, p, no: "", f: false }); n++;
  });
  sv(L); U.toast(n ? "📥 " + n + " numara eklendi" : "Eklenecek yeni numara bulunamadı."); draw();
}
function form(c) {
  const U = window.NA_UI, { E, BS, IS, toast } = U;
  const P = U.page(c ? "✏️ Numarayı düzenle" : "➕ Numara ekle");
  const b = P.body, v = c ? Object.assign({}, c) : { n: "", r: "", p: "", no: "", f: false };
  const lab = (t) => b.appendChild(E("div", "font-size:14px;font-weight:700;margin:12px 0 6px", t));
  lab("Kim? *"); const n = E("input", IS); n.placeholder = "ör. Murat Bey, ABC Asansör"; n.maxLength = 40; n.value = v.n; b.appendChild(n);
  lab("Görevi");
  const rc = E("div"); rc.className = "na-chips"; b.appendChild(rc);
  const drawR = () => { rc.textContent = ""; ROLES.forEach((r) => { const x = E("button", "", r); x.type = "button"; x.className = "na-chip"; if (v.r === r) { x.style.borderColor = "var(--lamp,#f0c24b)"; x.style.fontWeight = "800"; } x.onclick = () => { v.r = v.r === r ? "" : r; drawR(); }; rc.appendChild(x); }); };
  drawR();
  lab("Telefon *"); const p = E("input", IS); p.type = "tel"; p.inputMode = "tel"; p.placeholder = "ör. 0532 123 45 67"; p.maxLength = 20; p.value = v.p; b.appendChild(p);
  lab("Not"); const no = E("input", IS); no.placeholder = "ör. 7/24 açık, mesaiden sonra"; no.maxLength = 50; no.value = v.no; b.appendChild(no);
  const fr = E("div", "display:flex;align-items:center;gap:10px;margin-top:12px"); fr.appendChild(E("span", "flex:1;font-size:14.5px", "⭐ En üstte göster")); fr.appendChild(U.sw(!!v.f, (on) => { v.f = on; })); b.appendChild(fr);
  const ok = E("button", BS + ";width:100%;margin-top:16px;padding:14px!important;font-weight:900!important", "💾 Kaydet"); ok.type = "button"; ok.className = "na-pri";
  ok.onclick = () => {
    if (!n.value.trim()) { toast("Kim olduğunu yaz."); n.focus(); return; }
    if (clean(p.value).length < 3) { toast("Telefon numarasını yaz."); p.focus(); return; }
    const L = ld(), rec = { id: c ? c.id : Date.now().toString(36), n: n.value.trim().slice(0, 40), r: v.r, p: clean(p.value), no: no.value.trim().slice(0, 50), f: !!v.f };
    const i = L.findIndex((x) => x.id === rec.id); if (i >= 0) L[i] = rec; else L.push(rec);
    sv(L); P.close(false); toast("💾 Kaydedildi"); setTimeout(draw, 300);
  };
  b.appendChild(ok);
  if (c) {
    const del = E("button", BS + ";width:100%;margin-top:8px", "🗑️ Sil"); del.type = "button";
    del.onclick = () => { if (!confirm(c.n + " silinsin mi?")) return; sv(ld().filter((x) => x.id !== c.id)); P.close(false); setTimeout(draw, 300); };
    b.appendChild(del);
  }
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "rehber", o: 0.68, ic: "📇", n: "Acil rehber", d: "Amir, yönetim, firmalar: tek dokunuşla ara", open: openRh,
  status: () => { const n = ld().length; return n ? n + " numara" : ""; } });
