// 😴 Nöbet sonrası uyku planı (🧰 Nöbet araçları içinde): sıradaki vardiyana göre ne zaman uyuyup kalkacağını ve son kahve saatini önerir.
// Vardiya takviminden okur; takvim boşsa vardiya saatini elle seçebilirsin. Genel öneriler içindir, tıbbi tavsiye değildir.
const p2 = (n) => String(n).padStart(2, "0");
const hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes());
const DL = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const H = 3600000;
const okT = (t) => /^\d\d:\d\d$/.test(t || "");

// Önümüzdeki 3 gün içindeki saatli vardiyalar
function shifts() {
  const D = ld("na_vardiya_v1", {}) || {};
  const T = {}; (D.types || []).forEach((t) => { T[t.id] = t; });
  const now = new Date(), out = [];
  for (let i = -1; i < 4; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const k = d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
    const e = (D.days || {})[k], t = e && T[e.t];
    if (!t || t.off || !okT(t.s) || !okT(t.e)) continue;
    const s = new Date(d); s.setHours(+t.s.slice(0, 2), +t.s.slice(3), 0, 0);
    const en = new Date(d); en.setHours(+t.e.slice(0, 2), +t.e.slice(3), 0, 0);
    if (en <= s) en.setDate(en.getDate() + 1);
    out.push({ s: s, e: en, n: (t.ic ? t.ic + " " : "") + (t.n || "Vardiya"), ts: t.s, te: t.e });
  }
  return out;
}
const isNightStart = (d) => d.getHours() >= 18 || d.getHours() < 4;
const when = (d) => { const t = new Date(); t.setHours(0, 0, 0, 0); const x = new Date(d); x.setHours(0, 0, 0, 0); const k = Math.round((x - t) / 86400000); return (k === 0 ? "bugün" : k === 1 ? "yarın" : k === -1 ? "dün" : DL[d.getDay()]) + " " + hm(d); };

// Plan: adımlar [zaman, ikon, başlık, açıklama]
function plan(sh, next) {
  const P = [], now = Date.now();
  const night = isNightStart(sh.s), len = (sh.e - sh.s) / H;
  if (sh.s > now) {
    if (night) {
      P.push([new Date(sh.s - 5 * H), "😴", "Öğleden sonra şekerleme (~1,5 saat)", "Gece nöbetinden önce 90 dakikalık bir uyku nöbet boyunca dinç kalmana yardım eder."]);
      P.push([new Date(sh.s - 3.5 * H), "⏰", "Kalk, hafif bir şeyler ye", "Nöbete 2–3 saat kala kalkmak, uyku sersemliğinin geçmesine zaman tanır."]);
    } else {
      const wake = new Date(sh.s - 1.5 * H), bed = new Date(wake - 7.5 * H);
      if (bed > now) P.push([new Date(bed - 6 * H), "☕", "Son kahve / çay", "Kafeinin etkisi saatlerce sürer; yatmadan yaklaşık 6 saat önce kes."]);
      if (bed > now) P.push([bed, "🛏️", "Yat", "7–8 saat uyku için. Yatmadan önce ekran ışığını azalt."]);
      P.push([wake, "⏰", "Kalk", "Nöbete 1,5 saat kala kalkmak hazırlık ve yol için zaman bırakır."]);
    }
  }
  P.push([sh.s, "🛡️", "Nöbet başlıyor (" + sh.ts + "–" + sh.te + ")", night ? "Nöbetin ilk yarısında kahve/çay olur; sabaha karşı kafeini bırak ki eve dönünce uyuyabilesin." : len >= 12 ? "Uzun nöbet: su içmeyi ve kısa yürüyüş molalarını unutma." : "Kolay gelsin."]);
  if (night) P.push([new Date(sh.e - 5 * H), "☕", "Son kahve / çay", "Nöbet bitimine ~5 saat kala kafeini kes; yoksa eve dönünce uykun bölünür."]);
  P.push([sh.e, "🏁", "Nöbet bitti", night ? "Eve dönerken güneş gözlüğü tak; sabah ışığı vücudunu \"uyanık\" moda geçirir." : "Akşam hafif ye, ekran ışığını azalt."]);
  if (night) {
    const bed = new Date(sh.e.getTime() + 1 * H);
    P.push([bed, "🛏️", "Hemen yat (karanlık, sessiz oda)", "Perdeleri kapat, telefonu sessize al (🌙 Sessiz saatler işine yarar). Hedef 7–8 saat; olmazsa 4–5 saat + öğleden sonra kısa uyku."]);
    const wake = new Date(bed.getTime() + 7 * H);
    const nn = next && next.s > sh.e ? next : null;
    if (nn && isNightStart(nn.s) && nn.s - sh.e < 20 * H) P.push([wake, "⏰", "Kalk", "Arka arkaya gece nöbeti var: uyku düzenini gece nöbetine göre koru, akşam erken saatlerde yatma."]);
    else P.push([wake, "⏰", "Kalk, gün ışığına çık", "Akşam normal saatte yatabilmek için uzun uyuma; gün ışığı vücut saatini düzeltir."]);
  }
  return P.sort((a, b) => a[0] - b[0]);
}

function openUyku() {
  const U = window.NA_UI;
  const P = U.page("😴 Uyku planı");
  const b = P.body;
  let manual = null;

  function draw() {
    b.textContent = "";
    const list = shifts().filter((x) => x.e > new Date());
    const sh = manual || list[0];
    if (!sh) {
      b.appendChild(E("p", "margin:0 0 12px", "Vardiya takviminde önümüzdeki günler için saatli vardiya bulamadım. Vardiya saatini aşağıdan seç:")).className = "na-mute";
    } else {
      const hd = E("div"); hd.className = "na-card"; hd.style.borderColor = "var(--lamp,#f0c24b)";
      hd.appendChild(E("b", "display:block;font-size:16px", (manual ? "Seçtiğin vardiya: " : "Sıradaki vardiyan: ") + sh.n));
      hd.appendChild(E("div", "font-size:14px;color:var(--mute,#8da0b6);margin-top:3px", when(sh.s) + " → " + when(sh.e)));
      b.appendChild(hd);
      const steps = plan(sh, manual ? null : list[1]);
      const now = Date.now();
      const tl = E("div", "position:relative;margin:8px 0 0 8px;padding-left:18px;border-left:2px solid var(--line,#333)");
      steps.forEach((s) => {
        const past = s[0].getTime() < now - 15 * 60000;
        const it = E("div", "position:relative;margin-bottom:14px" + (past ? ";opacity:.45" : ""));
        it.appendChild(E("span", "position:absolute;left:-31px;top:0;width:24px;height:24px;border-radius:50%;background:var(--bg,#0f1320);display:flex;align-items:center;justify-content:center;font-size:15px", s[1]));
        it.appendChild(E("b", "display:block;font-size:15px", when(s[0]) + " · " + s[2]));
        it.appendChild(E("div", "font-size:13.5px;color:var(--mute,#8da0b6);line-height:1.45;margin-top:2px", s[3]));
        tl.appendChild(it);
      });
      b.appendChild(tl);
    }
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:16px 0 8px", manual || !list.length ? "Vardiya seç" : "Başka bir vardiyaya göre bak"));
    const ch = E("div"); ch.className = "na-chips";
    const mk = (lab, s, e, add) => {
      const c = E("button", "", lab); c.type = "button"; c.className = "na-chip";
      c.onclick = () => {
        const t = new Date(); const st = new Date(t.getFullYear(), t.getMonth(), t.getDate() + (add || 0), +s.slice(0, 2), +s.slice(3));
        if (st < t) st.setDate(st.getDate() + 1);
        const en = new Date(st); en.setHours(+e.slice(0, 2), +e.slice(3)); if (en <= st) en.setDate(en.getDate() + 1);
        manual = { s: st, e: en, n: lab, ts: s, te: e }; draw();
      };
      ch.appendChild(c);
    };
    mk("🌙 Gece 20:00–08:00", "20:00", "08:00"); mk("☀️ Gündüz 08:00–20:00", "08:00", "20:00");
    mk("🌅 08:00–16:00", "08:00", "16:00"); mk("🌆 16:00–24:00", "16:00", "00:00"); mk("🌃 00:00–08:00", "00:00", "08:00"); mk("⏱️ 24 saat 08:00–08:00", "08:00", "08:00");
    b.appendChild(ch);
    if (manual && list.length) { const r = E("button", U.BS + ";width:100%;margin-top:10px", "↩️ Takvimdeki vardiyama dön"); r.type = "button"; r.onclick = () => { manual = null; draw(); }; b.appendChild(r); }
    const tips = E("div", "margin-top:18px"); tips.className = "na-card";
    tips.appendChild(E("b", "display:block;margin-bottom:6px", "💡 Vardiyalı çalışanlar için"));
    ["Yatak odasını karanlık, serin ve sessiz tut (göz bandı, kulak tıkacı işe yarar).", "Uyumadan önce ağır yemek ve alkolden kaçın.", "Gece nöbetinde kısa yürüyüşler ve bol su dinç tutar (💧 Su ve mola hatırlatıcı).", "Araba kullanacaksan çok uykusuzken direksiyona geçme; 15–20 dakikalık kısa bir uyku bile fark yaratır."].forEach((t) => tips.appendChild(E("div", "font-size:13.5px;line-height:1.5;margin-top:4px", "• " + t)));
    b.appendChild(tips);
    b.appendChild(E("p", "margin-top:12px", "Bunlar genel önerilerdir, tıbbi tavsiye değildir. Uyku sorunun sürüyorsa bir hekime danış.")).className = "na-mute";
  }
  draw();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "uyku", o: 12, ic: "😴", n: "Uyku planı", d: "Vardiyana göre uyku ve kahve saatleri", open: openUyku,
  status: () => { const s = shifts().filter((x) => x.e > new Date())[0]; return s ? "Sıradaki: " + when(s.s) : ""; } });
