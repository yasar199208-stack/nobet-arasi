// 📝 Nöbet defteri ve 🤝 Devir teslim (🧰 Nöbet araçları içinde).
// Defter: nöbetteki olayları saatiyle not al, günü WhatsApp'tan gönder. Devir teslim: kontrol listesini doldur, devralana gönder.
// Her şey yalnızca bu telefonda saklanır (na_defter_v1, na_devir_v1).
const DK = "na_defter_v1", VK = "na_devir_v1";
const MON = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DL = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const TAGS = ["🚗 Araç", "🚶 Kişi", "🔧 Arıza", "🚨 Alarm", "📦 Teslimat", "🔑 Anahtar", "✅ Tur tamam", "📞 Arama"];
const p2 = (n) => String(n).padStart(2, "0");
const hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes());
const dayKey = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const dayName = (d) => d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear() + " " + DL[d.getDay()];
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

/* ---------- 📝 Nöbet defteri ---------- */
function notes() { const a = ld(DK, []); return Array.isArray(a) ? a.filter((n) => n && n.t && n.at) : []; }
function saveNotes(a) { a.sort((x, y) => y.at - x.at); return sv(DK, a.slice(0, 800)); }
// Başka araçlar (Devriye) deftere yazabilsin
window.NA_DEFTER_ADD = (text, at) => { const a = notes(); a.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: at || Date.now(), t: String(text).slice(0, 500) }); saveNotes(a); };

function dayText(k, list) {
  const d = new Date(list[0].at);
  const rows = list.slice().sort((a, b) => a.at - b.at).map((n) => hm(new Date(n.at)) + "  " + n.t);
  const who = window.NA_UI.nick();
  return "📝 Nöbet defteri" + (who ? " – " + who : "") + "\n" + dayName(d) + "\n\n" + rows.join("\n");
}

function openDefter() {
  const U = window.NA_UI, E = U.E;
  const P = U.page("📝 Nöbet defteri");
  const b = P.body;

  const card = E("div"); card.className = "na-card"; b.appendChild(card);
  const tr = E("div"); tr.className = "na-row"; tr.style.marginBottom = "8px";
  tr.appendChild(E("span", "font-size:14px;color:var(--mute,#8da0b6)", "Saat"));
  const ti = E("input", U.IS + ";width:auto;flex:none;padding:8px 10px"); ti.type = "time"; ti.value = hm(new Date());
  tr.appendChild(ti);
  const nowB = E("button", U.BS + ";padding:8px 12px;font-size:14px", "Şimdi"); nowB.type = "button"; nowB.onclick = () => { ti.value = hm(new Date()); };
  tr.appendChild(nowB);
  card.appendChild(tr);
  const ta = E("textarea", U.IS + ";min-height:84px;resize:vertical"); ta.maxLength = 500;
  ta.placeholder = "Ne oldu? (ör. B kapısında 34 ABC 123 plakalı araç bekledi, sürücü uyarıldı)";
  card.appendChild(ta);
  const ch = E("div"); ch.className = "na-chips"; ch.style.margin = "8px 0";
  TAGS.forEach((t) => {
    const c = E("button", "", t); c.type = "button"; c.className = "na-chip";
    c.onclick = () => {
      let v = ta.value.trimStart();
      TAGS.forEach((x) => { if (v.indexOf(x) === 0) v = v.slice(x.length).trimStart(); });
      ta.value = t + " " + v; ta.focus();
    };
    ch.appendChild(c);
  });
  card.appendChild(ch);
  const add = E("button", U.BS + ";width:100%;font-size:16px;padding:12px", "➕ Deftere yaz"); add.type = "button"; add.className = "na-pri";
  card.appendChild(add);

  const listBox = E("div"); b.appendChild(listBox);

  add.onclick = () => {
    const t = ta.value.replace(/\s+$/g, "").trim();
    if (!t) { ta.focus(); return; }
    const now = new Date(), m = /^(\d{1,2}):(\d{2})$/.exec(ti.value || "");
    let d = new Date(now);
    if (m) { d.setHours(+m[1], +m[2], 0, 0); if (d - now > 3600000) d = new Date(d.getTime() - 86400000); }
    window.NA_DEFTER_ADD(t, d.getTime());
    ta.value = ""; ti.value = hm(new Date());
    U.toast("Deftere yazıldı.");
    draw();
  };

  function draw() {
    listBox.textContent = "";
    const a = notes();
    if (!a.length) { const e = E("p", "", "Defterin boş. Nöbette olan biteni saatiyle buraya yaz; nöbet sonunda günü tek dokunuşla WhatsApp'tan gönderirsin."); e.className = "na-mute"; listBox.appendChild(e); return; }
    const groups = {};
    a.forEach((n) => { const k = dayKey(new Date(n.at)); (groups[k] = groups[k] || []).push(n); });
    Object.keys(groups).sort().reverse().slice(0, 60).forEach((k) => {
      const g = groups[k];
      const hd = E("div"); hd.className = "na-row"; hd.style.cssText = "margin:18px 0 8px;justify-content:space-between";
      hd.appendChild(E("b", "font-size:15px", dayName(new Date(g[0].at))));
      const sb = E("button", U.BS + ";padding:7px 12px;font-size:14px", "💬 Gönder"); sb.type = "button"; sb.className = "na-wa";
      sb.onclick = () => U.wa(dayText(k, g));
      hd.appendChild(sb);
      listBox.appendChild(hd);
      g.slice().sort((x, y) => y.at - x.at).forEach((n) => {
        const r = E("div"); r.className = "na-card"; r.style.cssText = "display:flex;gap:10px;align-items:flex-start;margin-bottom:8px;padding:10px 12px";
        r.appendChild(E("b", "flex:none;font-size:14px;color:var(--lamp,#f0c24b);padding-top:1px", hm(new Date(n.at))));
        r.appendChild(E("div", "flex:1;min-width:0;font-size:15px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere", n.t));
        const del = E("button", "flex:none;border:0;background:transparent;color:inherit;font-size:16px;cursor:pointer;padding:2px 4px", "🗑️"); del.type = "button"; del.title = "Sil";
        del.onclick = () => { if (!confirm("Bu not silinsin mi?")) return; saveNotes(notes().filter((x) => x.id !== n.id)); draw(); };
        r.appendChild(del);
        listBox.appendChild(r);
      });
    });
    const clr = E("button", "display:block;margin:18px auto 0;border:0;background:transparent;color:var(--mute,#8da0b6);text-decoration:underline;font-size:13px;cursor:pointer", "30 günden eski notları sil"); clr.type = "button";
    clr.onclick = () => { const lim = Date.now() - 30 * 86400000; const a2 = notes(); const k2 = a2.filter((n) => n.at >= lim); if (k2.length === a2.length) { U.toast("30 günden eski not yok."); return; } if (confirm((a2.length - k2.length) + " eski not silinsin mi?")) { saveNotes(k2); draw(); } };
    listBox.appendChild(clr);
  }
  draw();
}

/* ---------- 🤝 Devir teslim ---------- */
const DEF_ITEMS = ["🔑 Anahtarlar teslim edildi", "📻 Telsiz şarjlı ve çalışıyor", "📹 Kameralar çalışıyor", "🚪 Kapı ve kilitler kontrol edildi", "🔦 El feneri yerinde", "🧯 Yangın tüpleri yerinde", "📋 Olay defteri okundu"];
function dv() {
  const d = ld(VK, null) || {};
  if (!Array.isArray(d.items) || !d.items.length) d.items = DEF_ITEMS.map((t) => ({ t: t, s: 0 }));
  d.to = d.to || ""; d.note = d.note || ""; d.place = d.place || ""; d.withLog = d.withLog !== false;
  return d;
}
const MARK = ["⬜", "✅", "❌"];

function openDevir() {
  const U = window.NA_UI, E = U.E;
  const P = U.page("🤝 Devir teslim");
  const b = P.body;
  let D = dv(), edit = false;
  const save = () => sv(VK, D);

  function text() {
    const now = new Date();
    const lines = ["🤝 Nöbet devir teslim", dayName(now) + " · " + hm(now)];
    if (D.place) lines.push("📍 " + D.place);
    lines.push("Devreden: " + (U.nick() || "-") + (D.to ? " → Devralan: " + D.to : ""), "");
    D.items.forEach((it) => lines.push(MARK[it.s] + " " + it.t.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, "")));
    if (D.note.trim()) lines.push("", "📝 Notlar: " + D.note.trim());
    if (D.withLog) {
      const since = Date.now() - 16 * 3600000;
      const ns = notes().filter((n) => n.at >= since).sort((x, y) => x.at - y.at);
      if (ns.length) { lines.push("", "📒 Nöbet defteri (son 16 saat):"); ns.forEach((n) => lines.push(hm(new Date(n.at)) + "  " + n.t)); }
    }
    return lines.join("\n");
  }

  function draw() {
    b.textContent = "";
    const pl = E("input", U.IS); pl.placeholder = "Görev yeri (ör. Ana giriş, A blok)"; pl.value = D.place; pl.maxLength = 60;
    pl.oninput = () => { D.place = pl.value; save(); };
    b.appendChild(pl);
    const to = E("input", U.IS + ";margin-top:8px"); to.placeholder = "Devralan kişi (ör. Ahmet)"; to.value = D.to; to.maxLength = 40;
    to.oninput = () => { D.to = to.value; save(); };
    b.appendChild(to);

    const hh = E("div"); hh.className = "na-row"; hh.style.cssText = "justify-content:space-between;margin:18px 0 8px";
    hh.appendChild(E("b", "font-size:15px", "Kontrol listesi"));
    const eb = E("button", U.BS + ";padding:7px 12px;font-size:14px", edit ? "✅ Bitti" : "✏️ Düzenle"); eb.type = "button";
    eb.onclick = () => { edit = !edit; draw(); };
    hh.appendChild(eb);
    b.appendChild(hh);
    if (!edit) { const m = E("p", "margin:0 0 8px", "Dokundukça değişir: ⬜ bakılmadı → ✅ tamam → ❌ sorun var"); m.className = "na-mute"; b.appendChild(m); }

    D.items.forEach((it, i) => {
      const r = E("div"); r.className = "na-row"; r.style.marginBottom = "8px";
      const bt = E("button", U.BS + ";flex:1;min-width:0;text-align:left;display:flex;gap:10px;align-items:center;padding:12px;font-size:15px");
      bt.type = "button";
      bt.appendChild(E("span", "flex:none;font-size:20px", MARK[it.s]));
      bt.appendChild(E("span", "flex:1;min-width:0;overflow-wrap:anywhere", it.t));
      if (it.s === 1) bt.style.borderColor = "#27ae60"; else if (it.s === 2) bt.style.borderColor = "#e74c3c";
      if (!edit) bt.onclick = () => { it.s = (it.s + 1) % 3; save(); draw(); };
      r.appendChild(bt);
      if (edit) {
        const del = E("button", U.BS + ";flex:none;padding:10px 12px", "🗑️"); del.type = "button";
        del.onclick = () => { D.items.splice(i, 1); save(); draw(); };
        r.appendChild(del);
      }
      b.appendChild(r);
    });
    if (edit) {
      const f = E("form"); f.className = "na-row";
      const ni = E("input", U.IS); ni.placeholder = "Yeni madde (ör. Bariyer çalışıyor)"; ni.maxLength = 60;
      const ab = E("button", U.BS + ";flex:none", "Ekle"); ab.className = "na-pri";
      f.appendChild(ni); f.appendChild(ab);
      f.onsubmit = (e) => { e.preventDefault(); const v = ni.value.trim(); if (!v || D.items.length >= 25) return; D.items.push({ t: v, s: 0 }); save(); draw(); const x = b.querySelector("form input"); if (x) x.focus(); };
      b.appendChild(f);
      const rs = E("button", "display:block;margin:12px auto 0;border:0;background:transparent;color:var(--mute,#8da0b6);text-decoration:underline;font-size:13px;cursor:pointer", "Varsayılan listeye dön"); rs.type = "button";
      rs.onclick = () => { if (confirm("Liste varsayılana dönsün mü?")) { D.items = DEF_ITEMS.map((t) => ({ t: t, s: 0 })); save(); draw(); } };
      b.appendChild(rs);
    }

    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:18px 0 8px", "Notlar"));
    const nt = E("textarea", U.IS + ";min-height:80px;resize:vertical"); nt.placeholder = "Devralana söylemek istediklerin (ör. 2 numaralı kamera gece kesildi, teknik servise haber verildi)"; nt.maxLength = 800; nt.value = D.note;
    nt.oninput = () => { D.note = nt.value; save(); };
    b.appendChild(nt);
    const lr = E("div"); lr.className = "na-row"; lr.style.cssText = "justify-content:space-between;margin-top:12px";
    lr.appendChild(E("span", "font-size:14px", "📒 Son 16 saatin defter notlarını ekle"));
    lr.appendChild(U.sw(D.withLog, (v) => { D.withLog = v; save(); }));
    b.appendChild(lr);

    const go = E("button", U.BS + ";width:100%;margin-top:16px;padding:13px;font-size:16px", "💬 WhatsApp'tan gönder"); go.type = "button"; go.className = "na-wa";
    go.onclick = () => U.wa(text());
    b.appendChild(go);
    const pv = E("button", U.BS + ";width:100%;margin-top:8px", "👁️ Önizleme"); pv.type = "button";
    pv.onclick = () => { const x = b.querySelector(".dv-prev"); if (x) { x.remove(); return; } const p = E("div", "margin-top:10px;padding:12px;border-radius:12px;background:rgba(127,150,180,.12);white-space:pre-wrap;font-size:14px;line-height:1.5;overflow-wrap:anywhere", text()); p.className = "dv-prev"; b.appendChild(p); };
    b.appendChild(pv);
    const nw = E("button", U.BS + ";width:100%;margin-top:8px", "🧹 Yeni devir için işaretleri sıfırla"); nw.type = "button";
    nw.onclick = () => { if (!confirm("İşaretler ve notlar temizlensin mi? (Liste maddeleri kalır)")) return; D.items.forEach((it) => { it.s = 0; }); D.note = ""; D.to = ""; save(); draw(); };
    b.appendChild(nw);
  }
  draw();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push(
  { id: "defter", o: 1, ic: "📝", n: "Nöbet defteri", d: "Olayları saatiyle not al, günü gönder", open: openDefter,
    status: () => { const k = dayKey(new Date()); const c = notes().filter((n) => dayKey(new Date(n.at)) === k).length; return c ? "Bugün " + c + " not" : ""; } },
  { id: "devir", o: 2, ic: "🤝", n: "Devir teslim", d: "Kontrol listesi, devralana gönder", open: openDevir,
    status: () => { const d = dv(); const ok = d.items.filter((i) => i.s === 1).length, bad = d.items.filter((i) => i.s === 2).length; return ok || bad ? ok + "/" + d.items.length + " tamam" + (bad ? " · " + bad + " sorun" : "") : ""; } }
);
