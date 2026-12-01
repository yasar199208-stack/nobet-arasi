// 💾 Yedekle / geri yükle (🧰 Nöbet araçları içinde): bu telefondaki tüm uygulama verilerini (vardiya takvimi, nöbet defteri ve
// fotoğrafları, belgeler, devir listesi, ayarlar…) tek bir dosyaya kaydeder. Dosyayı Google Drive'a ya da WhatsApp'ta kendine atıp saklarsın;
// yeni telefonda bu dosyayı seçince her şey geri gelir. Sohbet mesajları zaten sunucuda olduğu için yedeğe girmez.
const LK = "na_yedek_son";
const SKIP = /^(firebase|na_push_id$|na_hava_cache$|na_davet_by$|na_sessiz_auto$|na_yedek_son$)/;
const p2 = (n) => String(n).padStart(2, "0");
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };

/* ---- Fotoğraf deposu (defter.js ile aynı veritabanı) ---- */
function fdb() {
  return new Promise((res, rej) => {
    try { const r = indexedDB.open("na_foto", 1); r.onupgradeneeded = () => { r.result.createObjectStore("p"); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
  });
}
async function allPhotos() {
  const out = {};
  try {
    const d = await fdb();
    await new Promise((res) => {
      const st = d.transaction("p").objectStore("p"), q = st.openCursor();
      q.onsuccess = () => { const c = q.result; if (!c) { res(); return; } out[c.key] = c.value; c.continue(); };
      q.onerror = () => res();
    });
  } catch (e) {}
  return out;
}
async function putPhotos(map) {
  const d = await fdb();
  await new Promise((res, rej) => { const t = d.transaction("p", "readwrite"), s = t.objectStore("p"); Object.keys(map).forEach((k) => s.put(map[k], k)); t.oncomplete = res; t.onerror = () => rej(t.error); });
}
const toData = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
async function fromData(u) { const r = await fetch(u); return r.blob(); }

function summary(ls, nPhotos) {
  const g = (k, d) => { try { return JSON.parse(ls[k]); } catch (e) { return d; } };
  const v = g("na_vardiya_v1", {}) || {}, df = g("na_defter_v1", []) || [], bl = g("na_belge_v1", []) || [];
  return [
    ["🗓️", "Vardiya günü", Object.keys(v.days || {}).length],
    ["👥", "Vardiya arkadaşı", (v.fr || []).length],
    ["📝", "Defter notu", Array.isArray(df) ? df.length : 0],
    ["📷", "Fotoğraf", nPhotos],
    ["📇", "Belge", Array.isArray(bl) ? bl.length : 0],
    ["⚙️", "Ayar / kayıt", Object.keys(ls).length]
  ];
}
function currentLS() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && !SKIP.test(k)) o[k] = localStorage.getItem(k); } return o; }

async function makeBackup() {
  const ls = currentLS(), ph = await allPhotos(), photos = {};
  for (const k of Object.keys(ph)) { try { photos[k] = await toData(ph[k]); } catch (e) {} }
  const now = new Date();
  return { name: "nobet-arasi-yedek-" + now.getFullYear() + "-" + p2(now.getMonth() + 1) + "-" + p2(now.getDate()) + ".json", data: { app: "nobet-arasi", v: 1, at: now.toISOString(), ls: ls, photos: photos } };
}

function openYedek() {
  const U = window.NA_UI;
  const w = document.getElementById("yd-warn"); if (w) w.remove();
  const P = U.page("💾 Yedekle / geri yükle");
  const b = P.body;

  async function draw() {
    b.textContent = "";
    const last = +localStorage.getItem(LK) || 0;
    const info = E("div"); info.className = "na-card"; info.style.borderColor = last ? "var(--line,#333)" : "#ff8a3d";
    info.appendChild(E("b", "display:block;font-size:15px", last ? "✅ Son yedek: " + new Date(last).toLocaleDateString("tr-TR") + " (" + Math.floor((Date.now() - last) / 86400000) + " gün önce)" : "⚠️ Henüz hiç yedek almadın"));
    info.appendChild(E("div", "font-size:13.5px;color:var(--mute,#8da0b6);margin-top:4px;line-height:1.45", "Vardiya takvimin, defter notların ve fotoğrafların, belgelerin ve ayarların yalnızca bu telefonda duruyor. Telefon değişirse ya da uygulama silinirse kaybolur. Ayda bir yedek almanı öneririm."));
    b.appendChild(info);
    const cnt = summary(currentLS(), Object.keys(await allPhotos()).length);
    const g = E("div", "display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0");
    cnt.forEach((q) => { const c = E("div", "border:1px solid var(--line,#333);border-radius:12px;padding:8px 4px;text-align:center"); c.appendChild(E("b", "display:block;font-size:18px", q[0] + " " + q[2])); c.appendChild(E("span", "font-size:12px;color:var(--mute,#8da0b6)", q[1])); g.appendChild(c); });
    b.appendChild(g);

    const sh = E("button", U.BS + ";width:100%;padding:14px;font-size:16px", "📤 Yedek al ve paylaş (Drive, WhatsApp…)"); sh.type = "button"; sh.className = "na-pri";
    const dl = E("button", U.BS + ";width:100%;margin-top:8px;padding:13px", "⬇️ Yedeği telefona indir"); dl.type = "button";
    const msg = E("p", "margin-top:8px"); msg.className = "na-mute";
    async function go(share) {
      sh.disabled = dl.disabled = true; msg.textContent = "Yedek hazırlanıyor…";
      try {
        const r = await makeBackup();
        const text = JSON.stringify(r.data);
        const file = new File([text], r.name, { type: "application/json" });
        let done = false;
        if (share && navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: "Nöbet Arası yedeği" }); done = true; } catch (e) { if (e && e.name === "AbortError") { msg.textContent = "Paylaşım iptal edildi."; sh.disabled = dl.disabled = false; return; } }
        }
        if (!done) {
          const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = r.name; document.body.appendChild(a); a.click();
          setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
          if (share) U.toast("Paylaşım bu telefonda açılamadı; dosya indirildi.");
        }
        localStorage.setItem(LK, String(Date.now()));
        msg.textContent = "✅ Yedek hazır: " + r.name + " (" + Math.max(1, Math.round(text.length / 1024)) + " KB). Dosyayı güvenli bir yerde sakla (Google Drive, kendine WhatsApp mesajı, e-posta).";
        setTimeout(draw, 2500);
      } catch (e) { msg.textContent = "Yedek alınamadı. Tekrar dene."; }
      sh.disabled = dl.disabled = false;
    }
    sh.onclick = () => go(true); dl.onclick = () => go(false);
    b.appendChild(sh); b.appendChild(dl); b.appendChild(msg);

    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:20px 0 8px", "Geri yükle"));
    b.appendChild(E("p", "margin:0 0 8px", "Yeni telefonda uygulamaya giriş yap, sonra daha önce aldığın yedek dosyasını (nobet-arasi-yedek-….json) seç.")).className = "na-mute";
    const fi = E("input"); fi.type = "file"; fi.accept = ".json,application/json"; fi.style.display = "none"; b.appendChild(fi);
    const rs = E("button", U.BS + ";width:100%;padding:13px", "📥 Yedek dosyası seç ve geri yükle"); rs.type = "button"; rs.onclick = () => fi.click();
    b.appendChild(rs);
    const rmsg = E("p", "margin-top:8px"); rmsg.className = "na-mute"; b.appendChild(rmsg);
    fi.onchange = async () => {
      const f = fi.files && fi.files[0]; fi.value = "";
      if (!f) return;
      let d;
      try { d = JSON.parse(await f.text()); } catch (e) { rmsg.textContent = "Bu dosya okunamadı. Nöbet Arası yedek dosyasını seçtiğinden emin ol."; return; }
      if (!d || d.app !== "nobet-arasi" || !d.ls || typeof d.ls !== "object") { rmsg.textContent = "Bu bir Nöbet Arası yedek dosyası değil."; return; }
      const s = summary(d.ls, Object.keys(d.photos || {}).length);
      const when = d.at ? new Date(d.at).toLocaleString("tr-TR") : "?";
      if (!confirm("Yedek tarihi: " + when + "\n\n" + s.map((q) => q[0] + " " + q[1] + ": " + q[2]).join("\n") + "\n\nBu telefondaki uygulama verilerinin ÜZERİNE yazılacak. Devam edilsin mi?")) return;
      rmsg.textContent = "Geri yükleniyor…";
      try {
        Object.keys(d.ls).forEach((k) => { if (typeof d.ls[k] === "string" && !SKIP.test(k)) localStorage.setItem(k, d.ls[k]); });
        const ph = {};
        for (const k of Object.keys(d.photos || {})) { try { ph[k] = await fromData(d.photos[k]); } catch (e) {} }
        if (Object.keys(ph).length) await putPhotos(ph);
        rmsg.textContent = "✅ Geri yüklendi. Uygulama yeniden açılıyor…";
        setTimeout(() => location.reload(), 1500);
      } catch (e) { rmsg.textContent = "Geri yükleme sırasında hata oldu (telefon hafızası dolu olabilir). Tekrar dene."; }
    };
    b.appendChild(E("p", "margin-top:16px", "Not: Yedek dosyasında defter notların ve fotoğrafların da var; kimseyle paylaşma, sadece kendine sakla. Sohbet mesajları sunucuda durduğu için yedeğe girmez; hesabınla girince zaten görünür.")).className = "na-mute";
  }
  draw();
}

// Hiç yedek yoksa ya da son yedek 30 günden eskiyse ayda bir küçük hatırlatma
setTimeout(() => {
  try {
    const last = +localStorage.getItem(LK) || 0, asked = +localStorage.getItem("na_yedek_sor") || 0;
    const hasData = !!(localStorage.getItem("na_vardiya_v1") || localStorage.getItem("na_defter_v1") || localStorage.getItem("na_belge_v1"));
    if (document.querySelector(".na-ov") || !hasData || Date.now() - last < 30 * 86400000 || Date.now() - asked < 30 * 86400000) return;
    localStorage.setItem("na_yedek_sor", String(Date.now()));
    const box = E("div", "position:fixed;left:12px;right:12px;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:100002;max-width:520px;margin:0 auto;background:var(--panel,#18273b);color:var(--text,#eee);border:1px solid var(--lamp,#f0c24b);border-radius:16px;padding:14px 44px 14px 14px;box-shadow:0 10px 30px rgba(0,0,0,.45);font-size:14.5px;line-height:1.5");
    box.id = "yd-warn";
    box.appendChild(E("b", "display:block;font-size:16px;margin-bottom:2px", "💾 Yedek alma zamanı"));
    box.appendChild(document.createTextNode(last ? "Son yedeğin üzerinden 30 günden fazla geçti." : "Vardiya, defter ve belgelerinin henüz yedeği yok."));
    const go = E("button", "display:block;margin-top:10px;border:0;background:var(--lamp,#f0c24b);color:#111;font-weight:700;border-radius:10px;padding:9px 14px;font-size:14px;cursor:pointer", "Şimdi yedek al"); go.type = "button";
    go.onclick = () => { box.remove(); if (window.NA_UI) openYedek(); };
    const x = E("button", "position:absolute;right:8px;top:8px;width:30px;height:30px;border-radius:50%;border:1px solid var(--line,#333);background:transparent;color:inherit;cursor:pointer", "✕"); x.type = "button"; x.onclick = () => box.remove();
    box.appendChild(go); box.appendChild(x);
    document.body.appendChild(box);
    setTimeout(() => { try { box.remove(); } catch (e) {} }, 20000);
  } catch (e) {}
}, 9000);

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "yedek", o: 0, ic: "💾", n: "Yedekle / geri yükle", d: "Tüm verilerini tek dosyada sakla", open: openYedek,
  status: () => { const l = +localStorage.getItem(LK) || 0; return l ? "Son yedek " + Math.floor((Date.now() - l) / 86400000) + " gün önce" : "⚠️ Yedek yok"; } });
