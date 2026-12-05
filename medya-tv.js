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
// Oynatıcı: iframe + altında düğmeler. Panel kapanınca küçük pencerede çalmaya devam eder (medya.js).
// TV'de ⏮ / ⏭ ile önceki / sonraki kanala geçilir; oynatıcı aynı kalır, sadece yayın değişir.
// Müzikte oynatma listesi ya da kanal linki çalıyorsa ⏮ / ⏭ önceki / sonraki şarkıya geçer.
let curCh = -1, chBtns = [], chLabel = null;
function frame(src, kind) {
  const tv = kind === "tv", list = kind === "list";
  const w = document.createElement("div"); w.className = "md-pl";
  if (tv) w.classList.add("md-tv");
  if (list) w.classList.add("md-list");
  const f = document.createElement("iframe");
  f.src = src;
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.allowFullscreen = true;
  f.setAttribute("allowfullscreen", "");
  f.referrerPolicy = "strict-origin-when-cross-origin";
  f.style.cssText = "width:100%;aspect-ratio:16/9;border:0;border-radius:10px;background:#000;display:block";
  // YouTube oynatıcısına "dinliyorum" de: ileri/geri komutları kabul edilsin
  if (list) f.addEventListener("load", () => { try { f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1 }), "*"); } catch (e) {} });
  w.appendChild(f);
  const bar = document.createElement("div"); bar.className = "md-bar";
  const btn = (t, fn, c) => { const b = document.createElement("button"); b.type = "button"; b.className = c || "md-fs"; b.textContent = t; b.onclick = fn; bar.appendChild(b); return b; };
  if (tv || list) {
    btn("⏮", () => skip(-1)).title = tv ? "Önceki kanal" : "Önceki şarkı";
    btn("⏭", () => skip(1)).title = tv ? "Sonraki kanal" : "Sonraki şarkı";
  }
  btn("⛶ Tam ekran", () => full(w));
  const tip = document.createElement("span"); tip.className = "md-tip";
  tip.textContent = tv ? "" : list ? "Listede ⏮ ⏭ ile şarkı geç" : "Kapatsan da küçük pencerede çalmaya devam eder";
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
// TV açıksa kanalı, müzik listesi açıksa şarkıyı değiştirir; ekranda gösterilecek yazıyı döndürür (yoksa boş)
export function skip(d) {
  const m = document.querySelector(".md-pl.md-list iframe");
  if (m) {
    try { m.contentWindow.postMessage(JSON.stringify({ event: "command", func: d > 0 ? "nextVideo" : "previousVideo", args: [] }), "*"); } catch (e) {}
    return d > 0 ? "⏭ Sonraki şarkı" : "⏮ Önceki şarkı";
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
export function musicView(box, el, toast) {
  box.textContent = "";
  const p = el("p", "", "Bir YouTube ya da YouTube Music video, oynatma listesi ya da kanal (youtube.com/channel/…) linki yapıştır. Liste ya da kanal linkinde ⏮ ⏭ ile şarkı geçebilirsin. Paneli kapatınca küçük pencerede çalmaya devam eder, uygulamada gezebilirsin. Uygulamadan çıkınca ya da ekran kapanınca durur.");
  p.style.cssText = "color:var(--mute);font-size:14px;margin:0 0 10px";
  const i = el("input", "");
  i.placeholder = "https://youtube.com/…";
  i.style.cssText = "width:100%;box-sizing:border-box;padding:10px;margin-bottom:8px;font-size:16px";
  const go = el("button", "", "▶ Çal");
  go.type = "button"; go.style.cssText = "width:100%;padding:11px;font-weight:800;margin-bottom:10px";
  const pl = el("div", "");
  go.onclick = () => {
    const r = ytId(i.value);
    if (!r.v && !r.l) { toast(r.h ? "Kanal adresi (@…) burada çalınamıyor. Kanaldan bir video ya da oynatma listesi linki paylaş." : "Geçerli bir YouTube linki yapıştır."); return; }
    pl.textContent = "";
    const js = "&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
    const src = r.v ? "https://www.youtube-nocookie.com/embed/" + r.v + "?autoplay=1&playsinline=1" + (r.l ? "&list=" + r.l + js : "") : "https://www.youtube-nocookie.com/embed/videoseries?list=" + r.l + "&autoplay=1&playsinline=1" + js;
    // Liste ya da kanal linkinde ⏮ ⏭ çıkar; tek videoda çıkmaz
    pl.appendChild(frame(src, r.l ? "list" : false));
  };
  box.appendChild(p); box.appendChild(i); box.appendChild(go); box.appendChild(pl);
}
