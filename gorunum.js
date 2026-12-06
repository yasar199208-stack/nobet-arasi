// 🎨 Nöbet araçları ve Medya paneli için modern görünüm (ana ekran ve menüyle aynı tarz).
// Araçlar: her kartın kendine özgü renkte parlayan simge kutusu ve hafif renkli zemini olur; bölüm başlıkları sadeleşir.
// Medya: sekmeler kayan bir anahtar gibi, TV kanalları ve kayıtlı kanallar renkli çip, radyolar simgeli satır olur.
// Düğmelerin yeri, yazısı ve çalışması değişmez; yalnızca görünüşleri değişir. Renkler temadan gelir, açık temalarda da okunur.
// Araçlardaki ana düğmelerin (➕ Deftere yaz, ▶ Başlat…) yazı rengi temaya uyar: koyu lambalı açık temalarda beyaz yazı.
const st = document.createElement("style");
st.textContent =
  // ---- Ana düğmeler: lamba renginin üstündeki yazı temaya göre açık ya da koyu olur (Beyaz gibi temalarda siyah üstüne siyah olmasın) ----
  "html body .na-pri,html body [style*='background: var(--lamp'][style*='color: rgb(17, 17, 17)']{color:var(--lamp-ink,#111)!important}" +
  // ---- 🧰 Nöbet araçları ----
  "html body .na-ov .gr-sec{font-size:12px!important;font-weight:800!important;letter-spacing:.6px;text-transform:uppercase;color:var(--mute,#8da0b6)!important;margin:16px 4px 8px!important;opacity:.9}" +
  "html body .na-ov .na-grid{gap:10px!important}" +
  "html body .na-ov .na-tile{position:relative;overflow:hidden;border-radius:20px!important;border:1px solid hsla(var(--gr-h,210),70%,60%,.22)!important;" +
  "background:linear-gradient(150deg,hsla(var(--gr-h,210),75%,58%,.17),hsla(var(--gr-h,210),75%,58%,.04) 70%)!important;box-shadow:0 6px 16px -10px hsla(var(--gr-h,210),80%,50%,.6)!important;transition:transform .12s}" +
  "html body .na-ov .na-tile:active{transform:scale(.97)}" +
  "html body .na-ov .na-tile>i{position:relative;display:flex!important;align-items:center;justify-content:center;width:48px;height:48px;border-radius:15px;font-style:normal;font-size:25px!important;line-height:1;margin-bottom:8px;overflow:hidden;" +
  "background:linear-gradient(145deg,hsl(var(--gr-h,210),80%,60%),hsl(calc(var(--gr-h,210) + 28),76%,42%));box-shadow:0 6px 14px -4px hsla(var(--gr-h,210),85%,55%,.65),inset 0 1px 0 rgba(255,255,255,.45)}" +
  "html body .na-ov .na-tile>i::before{content:'';position:absolute;left:0;right:0;top:0;height:50%;background:linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,0));pointer-events:none}" +
  // ---- 📻 Medya paneli ----
  "html body .panel.gr-md:not(.md-mini) .sheet{background:linear-gradient(165deg,rgba(255,255,255,.07),rgba(255,255,255,0) 45%),var(--panel,#16202c)!important;border-radius:24px 24px 0 0!important;box-shadow:0 -14px 40px rgba(0,0,0,.45)!important}" +
  // Sekmeler: tek parça anahtar
  "html body .gr-tabs{padding:4px!important;gap:4px!important;border-radius:16px;background:rgba(127,150,180,.13);margin-bottom:12px!important}" +
  "html body .gr-tabs>button{border:0!important;border-radius:12px!important;background:none!important;color:var(--text,#e8eef5)!important;font-weight:700!important;opacity:.75;transition:background .2s,opacity .2s}" +
  "html body .gr-tabs>button[style*='--lamp']{opacity:1;background:linear-gradient(145deg,#ffe08a,#f0b429)!important;color:#1a1300!important;box-shadow:0 6px 14px -6px rgba(240,180,41,.8)}" +
  // Çipler (TV kanalları, kayıtlı kanallar)
  "html body .gr-md button.gr-chip{border-radius:22px!important;border:1px solid transparent!important;background:rgba(127,150,180,.13)!important;color:var(--text,#e8eef5)!important;font-weight:600!important;padding:9px 14px!important;transition:transform .12s,background .15s}" +
  "html body .gr-md button.gr-chip:active{transform:scale(.95)}" +
  "html body .gr-md button.gr-chip[style*='--lamp']{background:linear-gradient(145deg,#ffe08a,#f0b429)!important;color:#1a1300!important;box-shadow:0 6px 14px -6px rgba(240,180,41,.8)}" +
  "html body .gr-md button.gr-chip[style*='#e5484d']{background:rgba(229,72,77,.14)!important;color:#ff8a80!important;border-color:rgba(229,72,77,.4)!important}" +
  // Radyo satırları
  "html body .gr-md button.gr-row{display:flex!important;align-items:center;gap:12px;padding:7px 12px 7px 8px!important;border:0!important;border-radius:15px!important;background:rgba(127,150,180,.1)!important;color:var(--text,#e8eef5)!important;font-weight:600!important}" +
  "html body .gr-md button.gr-row[style*='--lamp']{background:hsla(var(--gr-h,30),80%,55%,.2)!important;box-shadow:inset 0 0 0 1.5px var(--lamp,#f0c24b)}" +
  "html body .gr-md .gr-ic{position:relative;flex:0 0 36px;width:36px;height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:19px;overflow:hidden;" +
  "background:linear-gradient(145deg,hsl(var(--gr-h,30),80%,60%),hsl(calc(var(--gr-h,30) + 28),76%,42%));box-shadow:0 4px 10px -3px hsla(var(--gr-h,30),85%,55%,.6),inset 0 1px 0 rgba(255,255,255,.4)}" +
  "html body .gr-md .gr-tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left}";
document.head.appendChild(st);

const fold = (s) => String(s).toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; };
// Araç kartlarının renkleri (başlığa göre)
const TOOL = { gorev: 205, devriye: 30, nobet: 45, sesli: 280, giris: 0, devir: 150, fener: 50, gece: 355, tutanak: 220, aylik: 170, belge: 260, yedekle: 195, uyku: 245, su: 190, sinav: 25, sessiz: 230, uygulama: 300, telsiz: 120, bursaray: 10, plan: 10, vardiya: 155, ziyaret: 330 };
function toolHue(t) { const k = fold(t), w = k.split(" ")[0] || ""; if (k.indexOf("nobet havasi") === 0) return 200; return TOOL[w] != null ? TOOL[w] : hash(k); }
const EMO = /^\s*((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u20E3|\p{Emoji_Modifier}|\u200D(?:\p{Extended_Pictographic}))*\uFE0F?)/u;

function tools() {
  document.querySelectorAll(".na-ov").forEach((ov) => {
    ov.querySelectorAll(".na-tile").forEach((t) => {
      const b = t.querySelector(":scope > b");
      const h = String(toolHue(b ? b.textContent : t.textContent));
      if (t.style.getPropertyValue("--gr-h") !== h) t.style.setProperty("--gr-h", h);
    });
    // Bölüm başlıkları: ızgaranın hemen önündeki yazı
    ov.querySelectorAll(".na-grid").forEach((g) => { const p = g.previousElementSibling; if (p && !p.classList.contains("gr-sec") && !p.querySelector("button")) p.classList.add("gr-sec"); });
  });
}

// Radyo satırı: baştaki emojiyi renkli kutuya al (yazı aynı kalır)
function rowWrap(b) {
  if (b.querySelector(":scope > .gr-ic") && !Array.from(b.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())) return;
  const text = b.textContent, m = EMO.exec(text);
  b.textContent = "";
  const i = document.createElement("span"); i.className = "gr-ic"; i.textContent = m ? m[0] : "📻";
  const s = document.createElement("span"); s.className = "gr-tx"; s.textContent = m ? text.slice(m[0].length) : text;
  b.appendChild(i); b.appendChild(s);
}
function media() {
  const p = Array.from(document.querySelectorAll(".panel")).find((x) => { const h = x.querySelector(".sh h2"); return h && /Medya/.test(h.textContent); });
  if (!p) return;
  if (!p.classList.contains("gr-md")) p.classList.add("gr-md");
  if (p.hidden || p.classList.contains("md-mini")) return;
  const sheet = p.querySelector(".sheet");
  const tabs = sheet && sheet.children[1];
  if (tabs && tabs.querySelectorAll(":scope > button").length === 3 && !tabs.classList.contains("gr-tabs")) tabs.classList.add("gr-tabs");
  p.querySelectorAll("button").forEach((b) => {
    if (b.closest(".gr-tabs, .md-pl, .tg-card, .md-mc") || b.classList.contains("md-ar")) return;
    const t = b.textContent.trim();
    if (/^(📺|🎵|✕) /.test(t)) { if (!b.classList.contains("gr-chip")) b.classList.add("gr-chip"); return; }
    if (/^(📻|🔊)/.test(t) && b.style.display === "block") {
      if (!b.classList.contains("gr-row")) b.classList.add("gr-row");
      const h = String(hash(fold(t)));
      if (b.style.getPropertyValue("--gr-h") !== h) b.style.setProperty("--gr-h", h);
      rowWrap(b);
    }
  });
}

function tidy() { try { tools(); } catch (e) {} try { media(); } catch (e) {} }
setInterval(tidy, 500);
document.addEventListener("click", () => setTimeout(tidy, 30), true);
tidy();
