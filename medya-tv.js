// Canlı TV (resmi YouTube canlı yayınları) ve müzik linki çalar
const CH = [
  { n: "TRT Haber", id: "UCBgTP2LOFVPmq15W-RH-WXA" },
  { n: "Habertürk TV", id: "UCn6dNfiRE_Xunu7iMyvD7AA" },
  { n: "CNN TÜRK", id: "UCV6zcRug6Hqp1UX_FdyUeBg" },
  { n: "A Haber", id: "UCKQhfw-lzz0uKnE1fY1PsAA" },
  { n: "Halk TV", id: "UCf_ResXZzE-o18zACUEmyvQ" },
  { n: "Sözcü TV", id: "UCOulx_rep5O4i9y6AyDqVvw" },
  { n: "TV100", id: "UCndsdUW_oPLqpQJY9J8oIRg" },
  { n: "Tele1", id: "UCoHnRpOS5rL62jTmSDO5Npw" },
  { n: "Ulusal Kanal", id: "UC6T0L26KS1NHMPbTwI1L4Eg" },
  { n: "TRT World", id: "UC7fWeaHhqgM4Ry-RMpM2YYw" },
  { n: "TGRT Haber", id: "UCzgrZ-CndOoylh2_e72nSBQ" },
  { n: "Flash TV", id: "UCLVRGERuHdmUe10mvGvQuMw" },
  { n: "Ülke TV", id: "UCi65FGbYYj-OzJm2luB_fNQ" }
];
// Videonun üstündeki ❮ ❯ okları: TV'de kanal, müzik listesinde şarkı değiştirir (tam ekranda da görünür)
const vst = document.createElement("style");
vst.textContent =
  ".md-vid{position:relative}.md-ar{position:absolute;top:50%;transform:translateY(-50%);z-index:2;width:40px;height:56px;border:0!important;border-radius:10px;background:rgba(0,0,0,.45)!important;color:#fff!important;font-size:26px;font-weight:800;line-height:1;padding:0!important;opacity:.85}.md-ar.l{left:6px}.md-ar.r{right:6px}" +
  ".md-pl:not(.md-tv):not(.md-pls) .md-ar{display:none}" +
  ".md-pl:fullscreen .md-vid,.md-full .md-vid{width:100%;height:100%;display:flex;align-items:center;justify-content:center}.md-pl:fullscreen .md-ar,.md-full .md-ar{width:56px;height:80px;font-size:34px}" +
  ".md-bar{flex-wrap:wrap}.md-rel{background:linear-gradient(135deg,rgba(255,122,162,.22),rgba(124,147,255,.22))!important}" +
  ".md-mini .md-ar{width:24px;height:36px;font-size:16px;border-radius:6px}.md-mini .md-ar.l{left:2px}.md-mini .md-ar.r{right:2px}.md-mini.md-xxs .md-ar{width:20px;height:30px;font-size:14px;border-radius:5px}";
document.head.appendChild(vst);
function say(m) { const t = document.getElementById("toast"); if (!t || !m) return; t.textContent = m; t.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { t.hidden = true; }, 2500); }
// Müzik listesinde şarkı geç
function song(d) {
  const m = document.querySelector(".md-pl.md-mus.md-pls iframe");
  if (!m) return "";
  try { m.contentWindow.postMessage(JSON.stringify({ event: "command", func: d > 0 ? "nextVideo" : "previousVideo", args: [] }), "*"); } catch (e) {}
  return d > 0 ? "⏭ Sonraki şarkı" : "⏮ Önceki şarkı";
}
// Oynatıcı: iframe + altında düğmeler. Panel kapanınca küçük pencerede çalmaya devam eder (medya.js).
// TV'de ⏮ / ⏭ ile önceki / sonraki kanala geçilir; oynatıcı aynı kalır, sadece yayın değişir.
// Müzikte YouTube kanalları / listeleri kaydedilir; ⏮ / ⏭ kayıtlı kanallar arasında, videonun üstündeki ❮ ❯ şarkılar arasında geçer.
// 🔀 Benzerleri: çalan şarkıdan YouTube'un "Mix" listesini başlatır; benzer şarkılar sırayla çalar, liste bitmez.
// 🎧 Birlikte dinle: Müzik'in en üstünde; çalan şarkı arkadaşlarla aynı anda dinlenir (birlikte.js).
// Kayıtlı kanal yoksa (ya da tek kanal varsa) liste çalarken ⏮ / ⏭ önceki / sonraki şarkıya geçer.
let curCh = -1, chBtns = [], chLabel = null;
// Müzik: kayıtlı kanallar
const MK = "na_medya_kanal";
let musCur = -1, musRefresh = null;
// 🎧 Birlikte dinle (birlikte.js): yüklenemezse müzik yine çalışır
let tgHook = null;
const userPlay = () => { if (tgHook) try { tgHook.userPlay(); } catch (e) {} };
// Müzik oynatıcısında şu an çalan video (YouTube'un gönderdiği bilgiden; yoksa linkten)
let nowVid = { id: "", src: "" };
window.addEventListener("message", (e) => {
  const f = document.querySelector(".md-pl.md-mus iframe");
  if (!f || e.source !== f.contentWindow) return;
  let d = e.data;
  try { if (typeof d === "string") d = JSON.parse(d); } catch (x) { return; }
  const v = d && d.info && d.info.videoData && d.info.videoData.video_id;
  if (v) nowVid = { id: v, src: f.src };
});
function curVid(f) {
  if (nowVid.id && nowVid.src === f.src) return nowVid.id;
  const m = /\/embed\/([A-Za-z0-9_-]{11})/.exec(f.src || "");
  return m && m[1] !== "videoseries" ? m[1] : "";
}
// 🔀 Çalan şarkıya benzeyenleri çal (YouTube Mix: list=RD + video)
export function similar() {
  const w = document.querySelector(".md-pl.md-mus"), f = w && w.querySelector("iframe");
  if (!f) return "";
  const v = curVid(f);
  if (!v) return "Önce şarkı çalmaya başlasın, sonra tekrar dene.";
  musCur = -1;
  userPlay();
  mplay(w, { v, l: "RD" + v });
  mmark();
  return "🔀 Benzer şarkılar çalıyor · ❮ ❯ ile geç";
}
function mlist() { try { const a = JSON.parse(localStorage.getItem(MK) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function msave(a) { try { localStorage.setItem(MK, JSON.stringify(a)); } catch (e) {} }
function frame(src, kind) {
  const tv = kind === "tv";
  const w = document.createElement("div"); w.className = "md-pl";
  if (tv) w.classList.add("md-tv"); else w.classList.add("md-mus");
  const f = document.createElement("iframe");
  f.src = src;
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.allowFullscreen = true;
  f.setAttribute("allowfullscreen", "");
  f.referrerPolicy = "strict-origin-when-cross-origin";
  f.style.cssText = "width:100%;aspect-ratio:16/9;border:0;border-radius:10px;background:#000;display:block";
  // YouTube oynatıcısına "dinliyorum" de: ileri/geri komutları kabul edilsin
  if (!tv) f.addEventListener("load", () => { try { f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*"); } catch (e) {} });
  const vid = document.createElement("div"); vid.className = "md-vid";
  vid.appendChild(f);
  // Ekranın içinde ❮ ❯ : TV'de kanal, müzikte şarkı
  [["❮", -1, "l"], ["❯", 1, "r"]].forEach((q) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "md-ar " + q[2]; b.textContent = q[0];
    b.title = tv ? (q[1] > 0 ? "Sonraki kanal" : "Önceki kanal") : (q[1] > 0 ? "Sonraki şarkı" : "Önceki şarkı");
    b.onclick = (e) => { e.stopPropagation(); say(tv ? skip(q[1]) : song(q[1])); };
    vid.appendChild(b);
  });
  w.appendChild(vid);
  const bar = document.createElement("div"); bar.className = "md-bar";
  const btn = (t, fn, c) => { const b = document.createElement("button"); b.type = "button"; b.className = c || "md-fs"; b.textContent = t; b.onclick = fn; bar.appendChild(b); return b; };
  if (tv) {
    btn("⏮", () => skip(-1)).title = "Önceki kanal";
    btn("⏭", () => skip(1)).title = "Sonraki kanal";
  } else {
    btn("⏮", () => skip(-1), "md-fs md-msk").title = "Önceki";
    btn("⏭", () => skip(1), "md-fs md-msk").title = "Sonraki";
  }
  if (!tv) btn("🔀 Benzerleri", () => say(similar()), "md-fs md-rel").title = "Bu şarkıya benzeyenleri sırayla çal";
  btn("⛶ Tam ekran", () => full(w));
  const tip = document.createElement("span"); tip.className = "md-tip";
  if (tv) chLabel = tip;
  bar.appendChild(tip); w.appendChild(bar);
  return w;
}
function liveSrc(id) { return "https://www.youtube.com/embed/live_stream?channel=" + id + "&autoplay=1&playsinline=1"; }
function liveLink(id) { return "https://www.youtube.com/channel/" + id + "/live"; }
function mark() {
  chBtns.forEach((b, k) => { b.style.borderColor = k === curCh ? "var(--lamp)" : ""; b.style.fontWeight = k === curCh ? "800" : ""; });
  if (chLabel && curCh >= 0) chLabel.textContent = "📺 " + CH[curCh].n + "  (" + (curCh + 1) + "/" + CH.length + ")";
}
// TV açıksa kanalı, müzikte kayıtlı kanalı (ya da listedeki şarkıyı) değiştirir; ekranda gösterilecek yazıyı döndürür (yoksa boş)
export function skip(d) {
  const mw = document.querySelector(".md-pl.md-mus");
  if (mw) {
    const a = mlist();
    // Kayıtlı kanallardan biri çalıyorsa ve en az 2 kanal varsa: kanal değiştir
    if (musCur >= 0 && a.length >= 2) {
      musCur = (Math.min(musCur, a.length - 1) + d + a.length) % a.length;
      const r = ytId(a[musCur].u);
      if (r.v || r.l) { mplay(mw, r); mmark(); userPlay(); return "🎵 " + a[musCur].n; }
      return "";
    }
    // Değilse liste çalıyorsa şarkı değiştir
    return song(d);
  }
  const w = document.querySelector(".md-pl.md-tv");
  if (!w || curCh < 0) return "";
  curCh = (curCh + d + CH.length) % CH.length;
  const c = CH[curCh], f = w.querySelector("iframe");
  if (f) f.src = liveSrc(c.id);
  const a = w.parentNode && w.parentNode.querySelector(".md-yt");
  if (a) a.href = liveLink(c.id);
  mark();
  return "📺 " + c.n;
}
// Tam ekran: telefon destekliyorsa gerçek tam ekran + yatay; desteklemiyorsa ekranı kaplayan görünüm
export function full(w) {
  const done = () => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {}); } catch (e) {} };
  const fake = () => {
    w.classList.add("md-full");
    let x = w.querySelector(".md-x");
    if (!x) { x = document.createElement("button"); x.type = "button"; x.className = "md-x"; x.textContent = "✕ Küçült"; x.onclick = () => { w.classList.remove("md-full"); x.remove(); }; w.appendChild(x); }
  };
  try {
    const rq = w.requestFullscreen || w.webkitRequestFullscreen;
    if (rq) { const p = rq.call(w); if (p && p.then) p.then(done).catch(fake); else done(); return; }
  } catch (e) {}
  fake();
}
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) { try { screen.orientation.unlock(); } catch (e) {} } });
function link(href, txt, el) {
  const a = el("a", "", txt);
  a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer";
  a.style.cssText = "display:inline-block;margin:8px 0 0;font-size:14px";
  return a;
}
export function tvView(box, el) {
  box.textContent = "";
  const row = el("div", ""), pl = el("div", "");
  row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px";
  chBtns = []; curCh = -1; chLabel = null;
  CH.forEach((c, k) => {
    const b = el("button", "", "📺 " + c.n);
    b.type = "button"; b.style.cssText = "padding:10px 12px;font-size:15px";
    b.onclick = () => {
      // Oynatıcı zaten açıksa sadece kanalı değiştir (küçük pencere / tam ekran bozulmasın)
      if (pl.querySelector(".md-pl.md-tv")) { skip(k - curCh); return; }
      curCh = k;
      pl.textContent = "";
      pl.appendChild(frame(liveSrc(c.id), "tv"));
      const a = link(liveLink(c.id), "Açılmazsa YouTube'da aç", el); a.classList.add("md-yt");
      pl.appendChild(a);
      mark();
    };
    chBtns.push(b); row.appendChild(b);
  });
  const note = el("p", "", "Resmi YouTube canlı yayınları. ⏮ ⏭ ile kanallar arasında geçebilirsin. Bir kanal gömülü açılmazsa alttaki bağlantıyla YouTube'da açabilirsin.");
  note.style.cssText = "color:var(--mute);font-size:13px;margin:0 0 10px";
  box.appendChild(row); box.appendChild(note); box.appendChild(pl);
}
function ytId(t) {
  const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/)|music\.youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/.exec(t);
  const l = /[?&]list=([A-Za-z0-9_-]{10,})/.exec(t);
  // Kanal linki (youtube.com/channel/UC…): kanalın yüklediği videolar sırayla çalar
  const c = /youtube\.com\/channel\/(UC[A-Za-z0-9_-]{22})/.exec(t);
  return { v: m && m[1], l: (l && l[1]) || (c && "UU" + c[1].slice(2)), h: /youtube\.com\/@/.test(t) };
}
function musSrc(r) {
  const js = "&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
  return r.v ? "https://www.youtube-nocookie.com/embed/" + r.v + "?autoplay=1&playsinline=1" + (r.l ? "&list=" + r.l : "") + js : "https://www.youtube-nocookie.com/embed/videoseries?list=" + r.l + "&autoplay=1&playsinline=1" + js;
}
// Oynatıcı açıksa aynı oynatıcıda değiştir (küçük pencere / yeri bozulmasın)
function mplay(w, r) {
  const f = w.querySelector("iframe");
  if (f) f.src = musSrc(r);
  w.classList.toggle("md-list", !!r.l);
  w.classList.toggle("md-pls", !!r.l);
}
// Düğmeleri ve yazıyı güncelle: kayıtlı kanal çalıyorsa ⏮ ⏭ kanal değiştirir, liste çalıyorsa şarkı
function mmark() {
  const w = document.querySelector(".md-pl.md-mus");
  if (musRefresh) musRefresh();
  if (!w) return;
  const a = mlist(), ch = musCur >= 0 && a.length >= 2, can = ch || w.classList.contains("md-pls");
  // Küçük penceredeki ⏮ ⏭ "md-list" sınıfına bakar (medya.js)
  w.classList.toggle("md-list", can);
  w.querySelectorAll(".md-msk").forEach((b, k) => { b.style.display = can ? "" : "none"; b.title = (ch ? (k ? "Sonraki kanal" : "Önceki kanal") : (k ? "Sonraki şarkı" : "Önceki şarkı")); });
  const tip = w.querySelector(".md-tip");
  if (tip) tip.textContent = musCur >= 0 && a[musCur] ? "🎵 " + a[musCur].n + (a.length > 1 ? "  (" + (musCur + 1) + "/" + a.length + ")" : "") : can ? "⏮ ⏭ ile şarkı geç" : "Kapatsan da küçük pencerede çalmaya devam eder";
}
export function musicView(box, el, toast) {
  box.textContent = "";
  musCur = -1;
  const p = el("p", "", "YouTube ya da YouTube Music video, oynatma listesi ya da kanal (youtube.com/channel/…) linki yapıştır. ⭐ Kaydet ile kanallarına ekle. ⏮ ⏭ kanal değiştirir, videonun üstündeki ❮ ❯ şarkı değiştirir. 🔀 Benzerleri çalan şarkıya benzeyenleri sırayla çalar. Paneli kapatınca küçük pencerede çalmaya devam eder.");
  p.style.cssText = "color:var(--mute);font-size:14px;margin:0 0 10px";
  // Kanallarım
  const head = el("div", ""); head.style.cssText = "display:flex;align-items:center;justify-content:space-between;margin:0 0 6px";
  const h = el("b", "", "⭐ Kanallarım"); h.style.fontSize = "15px";
  const ed = el("button", "", "✏️ Düzenle"); ed.type = "button"; ed.style.cssText = "padding:6px 10px;font-size:13px";
  head.appendChild(h); head.appendChild(ed);
  const row = el("div", ""); row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px";
  let editing = false;
  const pl = el("div", "");
  const playIdx = (k) => {
    const a = mlist(), it = a[k]; if (!it) return;
    const r = ytId(it.u);
    if (!r.v && !r.l) { toast("Bu link çalınamıyor."); return; }
    musCur = k;
    userPlay();
    const w = pl.querySelector(".md-pl.md-mus");
    if (w) mplay(w, r); else { pl.textContent = ""; pl.appendChild(frame(musSrc(r), "mus")); const nw = pl.querySelector(".md-pl"); nw.classList.toggle("md-list", !!r.l); nw.classList.toggle("md-pls", !!r.l); }
    mmark();
  };
  const draw = () => {
    row.textContent = "";
    const a = mlist();
    ed.hidden = !a.length;
    if (!a.length) { const e = el("span", "", "Henüz kayıtlı kanal yok. Bir link yapıştırıp ⭐ Kaydet'e bas."); e.style.cssText = "color:var(--mute);font-size:13px"; row.appendChild(e); editing = false; }
    ed.textContent = editing ? "✓ Bitti" : "✏️ Düzenle";
    a.forEach((it, k) => {
      const b = el("button", "", (editing ? "✕ " : "🎵 ") + it.n);
      b.type = "button"; b.style.cssText = "padding:10px 12px;font-size:15px" + (k === musCur ? ";border-color:var(--lamp);font-weight:800" : "") + (editing ? ";border-color:#e5484d" : "");
      b.onclick = () => {
        if (editing) {
          const x = mlist(); x.splice(k, 1); msave(x);
          if (musCur === k) musCur = -1; else if (musCur > k) musCur--;
          toast("🗑 " + it.n + " silindi"); draw(); mmark(); return;
        }
        playIdx(k);
      };
      row.appendChild(b);
    });
  };
  musRefresh = draw;
  ed.onclick = () => { editing = !editing; draw(); };
  // Link + ad
  const i = el("input", "");
  i.placeholder = "https://youtube.com/…";
  i.style.cssText = "width:100%;box-sizing:border-box;padding:10px;margin-bottom:8px;font-size:16px";
  const nm = el("input", "");
  nm.placeholder = "Kanal adı (kaydederken, isteğe bağlı)"; nm.maxLength = 30;
  nm.style.cssText = "width:100%;box-sizing:border-box;padding:10px;margin-bottom:8px;font-size:16px";
  const bt = el("div", ""); bt.style.cssText = "display:flex;gap:6px;margin-bottom:10px";
  const go = el("button", "", "▶ Çal");
  go.type = "button"; go.style.cssText = "flex:1;padding:11px;font-weight:800";
  const sv = el("button", "", "⭐ Kaydet");
  sv.type = "button"; sv.style.cssText = "flex:1;padding:11px;font-weight:800";
  bt.appendChild(go); bt.appendChild(sv);
  const check = () => {
    const r = ytId(i.value.trim());
    if (!r.v && !r.l) { toast(r.h ? "Kanal adresi (@…) burada çalınamıyor. Kanaldan bir video ya da oynatma listesi linki paylaş." : "Geçerli bir YouTube linki yapıştır."); return null; }
    return r;
  };
  go.onclick = () => {
    const r = check(); if (!r) return;
    musCur = -1;
    userPlay();
    const w = pl.querySelector(".md-pl.md-mus");
    if (w) mplay(w, r); else { pl.textContent = ""; pl.appendChild(frame(musSrc(r), "mus")); const nw = pl.querySelector(".md-pl"); nw.classList.toggle("md-list", !!r.l); nw.classList.toggle("md-pls", !!r.l); }
    mmark();
  };
  sv.onclick = () => {
    const u = i.value.trim(), r = check(); if (!r) return;
    const a = mlist();
    const old = a.findIndex((x) => x.u === u);
    if (old >= 0) { toast("Bu kanal zaten kayıtlı: " + a[old].n); playIdx(old); return; }
    if (a.length >= 30) { toast("En fazla 30 kanal kaydedebilirsin."); return; }
    const n = (nm.value.trim() || "Kanal " + (a.length + 1)).slice(0, 30);
    a.push({ n, u }); msave(a);
    i.value = ""; nm.value = "";
    toast("⭐ " + n + " kaydedildi");
    playIdx(a.length - 1);
  };
  // 🎧 Birlikte dinle kartı: dinleyen olunca DJ'in şarkısı bu oynatıcıda çalar
  const tg = el("div", "");
  const playSrc = (src) => {
    musCur = -1;
    const w = pl.querySelector(".md-pl.md-mus");
    if (w) { const f = w.querySelector("iframe"); if (f) f.src = src; w.classList.remove("md-list", "md-pls"); }
    else { pl.textContent = ""; pl.appendChild(frame(src, "mus")); }
    mmark();
  };
  tgHook = null;
  import("./birlikte.js?v=1").then((m) => { tgHook = m.mount(tg, { play: playSrc, frame: () => pl.querySelector(".md-pl.md-mus iframe"), toast }); }).catch(() => { tg.remove(); });
  box.appendChild(tg);
  box.appendChild(head); box.appendChild(row); box.appendChild(p); box.appendChild(i); box.appendChild(nm); box.appendChild(bt); box.appendChild(pl);
  draw();
}
