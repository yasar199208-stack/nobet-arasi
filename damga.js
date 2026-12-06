// 📸 Damgalı fotoğraf (🧰 Nöbet araçları içinde): çekilen fotoğrafın altına tarih, saat, konum, kullanıcı adı ve not yazılır.
// Arıza, hasar ya da olay tespitinde kanıt fotoğrafı için. Fotoğraf paylaşılabilir, telefona kaydedilebilir ya da
// nöbet defterine (fotoğrafıyla birlikte) eklenebilir. Fotoğraf internete yüklenmez; konum yalnızca istenirse eklenir.
const OPT = "na_damga_v1";
const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const p2 = (n) => String(n).padStart(2, "0");
const ld = () => { try { return Object.assign({ loc: true, nick: true }, JSON.parse(localStorage.getItem(OPT) || "{}")); } catch (e) { return { loc: true, nick: true }; } };
const sv = (o) => { try { localStorage.setItem(OPT, JSON.stringify(o)); } catch (e) {} };

const st = document.createElement("style");
st.textContent =
  ".dm-pick{display:flex;gap:8px}.dm-pick button{flex:1;padding:16px 8px!important;font-size:16px!important;font-weight:800!important}" +
  ".dm-opt{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}" +
  ".dm-prev{display:block;width:100%;border-radius:14px;margin-top:12px;border:1px solid rgba(127,150,180,.3)}" +
  ".dm-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.dm-act button{flex:1;min-width:30%}" +
  ".dm-loc{font-size:13px;color:var(--mute,#8da0b6);margin-top:6px;min-height:18px}";
document.head.appendChild(st);

// Nöbet defterinin fotoğraf deposu (defter.js ile aynı: IndexedDB "na_foto", depo "p")
function fput(id, blob) {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open("na_foto", 1);
      r.onupgradeneeded = () => { r.result.createObjectStore("p"); };
      r.onerror = () => rej(r.error);
      r.onsuccess = () => { const d = r.result, t = d.transaction("p", "readwrite"); t.objectStore("p").put(blob, id); t.oncomplete = () => { d.close(); res(); }; t.onerror = () => { d.close(); rej(t.error); }; };
    } catch (e) { rej(e); }
  });
}
function getLoc() {
  return new Promise((res) => {
    if (!navigator.geolocation) { res(null); return; }
    navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy || 0) }), () => res(null), { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
  });
}
function loadImg(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(u), 1000); };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error("img")); };
    im.src = u;
  });
}
// Fotoğrafın altına damga şeridi çiz
function stamp(im, info) {
  const MAX = 1600;
  let w = im.naturalWidth, h = im.naturalHeight;
  const k = Math.min(1, MAX / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
  const fs = Math.max(16, Math.round(w / 34)), pad = Math.round(fs * 0.7), lh = Math.round(fs * 1.35);
  const lines = info.lines;
  const band = pad * 2 + lh * lines.length;
  const c = document.createElement("canvas"); c.width = w; c.height = h + band;
  const x = c.getContext("2d");
  x.drawImage(im, 0, 0, w, h);
  x.fillStyle = "#0b1220"; x.fillRect(0, h, w, band);
  x.fillStyle = "#f0c24b"; x.fillRect(0, h, w, Math.max(3, Math.round(fs / 6)));
  x.textBaseline = "top";
  lines.forEach((l, i) => {
    x.font = (i === 0 ? "800 " : "600 ") + fs + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
    x.fillStyle = i === 0 ? "#ffffff" : "#d6e2f0";
    let t = l;
    while (x.measureText(t).width > w - pad * 2 && t.length > 4) t = t.slice(0, -2);
    if (t !== l) t = t.slice(0, -1) + "…";
    x.fillText(t, pad, h + pad + i * lh);
  });
  // Fotoğrafın üstüne de küçük saat damgası (kırpılırsa bile görünsün)
  const s2 = Math.round(fs * 0.85);
  x.font = "800 " + s2 + "px system-ui, sans-serif";
  const tag = info.short, tw = x.measureText(tag).width;
  x.fillStyle = "rgba(0,0,0,.55)"; x.fillRect(w - tw - pad * 2, pad / 2, tw + pad * 1.4, s2 * 1.5);
  x.fillStyle = "#fff"; x.fillText(tag, w - tw - pad * 1.3, pad / 2 + s2 * 0.25);
  return new Promise((res) => c.toBlob((b) => res(b), "image/jpeg", 0.86));
}

let pg = null;
function openDamga() {
  const U = window.NA_UI;
  if (!U || pg) return;
  const { E, BS, IS, toast } = U;
  const o = ld();
  let out = null, outUrl = "", meta = null;
  pg = U.page("📸 Damgalı fotoğraf", () => { if (outUrl) URL.revokeObjectURL(outUrl); pg = null; });
  const b = pg.body;
  b.appendChild(E("p", "margin:0 0 12px", "Fotoğrafın altına tarih, saat, konum ve not yazılır. Arıza, hasar ve olay tespiti için.")).className = "na-mute";
  const note = E("input", IS); note.placeholder = "Not (ör. B kapısı kilidi kırık)"; note.maxLength = 80;
  b.appendChild(note);
  const opt = (label, key) => {
    const r = E("div"); r.className = "dm-opt";
    r.appendChild(E("b", "font-size:15px", label));
    r.appendChild(U.sw(o[key], (on) => { o[key] = on; sv(o); }));
    b.appendChild(r);
  };
  opt("📍 Konumu ekle", "loc");
  opt("👤 Kullanıcı adımı ekle", "nick");
  const pick = E("div"); pick.className = "dm-pick"; pick.style.marginTop = "14px";
  const cam = E("input"); cam.type = "file"; cam.accept = "image/*"; cam.setAttribute("capture", "environment"); cam.style.display = "none";
  const gal = E("input"); gal.type = "file"; gal.accept = "image/*"; gal.style.display = "none";
  const bc = E("button", BS, "📷 Fotoğraf çek"); bc.type = "button"; bc.className = "na-pri"; bc.onclick = () => cam.click();
  const bg = E("button", BS, "🖼️ Galeriden"); bg.type = "button"; bg.onclick = () => gal.click();
  pick.appendChild(bc); pick.appendChild(bg); b.appendChild(pick); b.appendChild(cam); b.appendChild(gal);
  const lc = E("div"); lc.className = "dm-loc"; b.appendChild(lc);
  const view = E("div"); b.appendChild(view);

  const go = async (inp) => {
    const f = inp.files && inp.files[0]; inp.value = "";
    if (!f) return;
    if (!/^image\//.test(f.type)) { toast("Lütfen bir fotoğraf seç."); return; }
    view.textContent = ""; lc.textContent = o.loc ? "📍 Konum alınıyor…" : "";
    const at = new Date();
    let im;
    try { im = await loadImg(f); } catch (e) { toast("Fotoğraf açılamadı."); lc.textContent = ""; return; }
    const loc = o.loc ? await getLoc() : null;
    lc.textContent = o.loc ? (loc ? "📍 Konum eklendi (±" + loc.acc + " m)" : "📍 Konum alınamadı; fotoğraf konumsuz damgalandı.") : "";
    const nick = o.nick && U.nick ? U.nick() : "";
    const d1 = p2(at.getDate()) + " " + AY[at.getMonth()] + " " + at.getFullYear() + " " + GUN[at.getDay()] + "  ·  " + p2(at.getHours()) + ":" + p2(at.getMinutes()) + ":" + p2(at.getSeconds());
    const lines = ["📅 " + d1];
    if (loc) lines.push("📍 " + loc.lat.toFixed(5) + ", " + loc.lon.toFixed(5) + "  (±" + loc.acc + " m)");
    if (note.value.trim()) lines.push("📝 " + note.value.trim());
    lines.push((nick ? "👤 " + nick + "  ·  " : "") + "Nöbet Arası");
    const short = p2(at.getDate()) + "." + p2(at.getMonth() + 1) + "." + at.getFullYear() + " " + p2(at.getHours()) + ":" + p2(at.getMinutes());
    out = await stamp(im, { lines, short });
    if (!out) { toast("Fotoğraf hazırlanamadı."); return; }
    if (outUrl) URL.revokeObjectURL(outUrl);
    outUrl = URL.createObjectURL(out);
    meta = { at, loc, note: note.value.trim(), short };
    const pv = E("img"); pv.className = "dm-prev"; pv.src = outUrl; pv.alt = "Damgalı fotoğraf";
    view.appendChild(pv);
    const act = E("div"); act.className = "dm-act";
    const fname = "nobet-" + at.getFullYear() + p2(at.getMonth() + 1) + p2(at.getDate()) + "-" + p2(at.getHours()) + p2(at.getMinutes()) + p2(at.getSeconds()) + ".jpg";
    const sh = E("button", BS, "📤 Paylaş"); sh.type = "button";
    sh.onclick = async () => {
      const file = new File([out], fname, { type: "image/jpeg" });
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Damgalı fotoğraf", text: "📸 " + short + (meta.note ? " · " + meta.note : "") }); return; }
      } catch (e) { if (e && e.name === "AbortError") return; }
      toast("Bu telefonda doğrudan paylaşılamıyor; önce 💾 Kaydet'e bas.");
    };
    const dl = E("button", BS, "💾 Kaydet"); dl.type = "button";
    dl.onclick = () => { const a = document.createElement("a"); a.href = outUrl; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); toast("💾 Fotoğraf İndirilenler'e kaydedildi."); };
    const df = E("button", BS, "📝 Deftere ekle"); df.type = "button"; df.className = "na-pri";
    df.onclick = async () => {
      if (!window.NA_DEFTER_ADD) { toast("Nöbet defteri yüklenemedi."); return; }
      const id = "dm" + Date.now().toString(36);
      try { await fput(id, out); } catch (e) { toast("Fotoğraf kaydedilemedi (telefon hafızası dolu olabilir)."); return; }
      const t = "📸 " + (meta.note || "Damgalı fotoğraf") + (meta.loc ? " · 📍 https://maps.google.com/?q=" + meta.loc.lat.toFixed(5) + "," + meta.loc.lon.toFixed(5) : "");
      try { window.NA_DEFTER_ADD(t, meta.at.getTime(), [id]); toast("📝 Fotoğrafıyla birlikte deftere eklendi."); df.disabled = true; df.textContent = "✅ Deftere eklendi"; }
      catch (e) { toast("Deftere eklenemedi."); }
    };
    act.appendChild(df); act.appendChild(sh); act.appendChild(dl);
    view.appendChild(act);
    try { pv.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
  };
  cam.onchange = () => go(cam);
  gal.onchange = () => go(gal);
  const tip = E("p", "margin-top:14px"); tip.className = "na-mute";
  tip.textContent = "Saat ve tarih telefonun saatinden alınır. Fotoğraf internete yüklenmez; sen paylaşmadıkça yalnızca bu telefonda kalır.";
  b.appendChild(tip);
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "damga", o: 1.3, ic: "📸", n: "Damgalı fotoğraf", d: "Tarih, saat ve konumlu kanıt fotoğrafı", open: openDamga });
