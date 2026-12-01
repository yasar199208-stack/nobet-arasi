// Vardiya 15: 🔀 Ekip takvimi. Senin ve tüm vardiya arkadaşlarının vardiyaları aynı takvimde, gün gün yan yana.
// 🟢 hepiniz boş · 🔵 hepiniz aynı vardiyada · 🟠 hepiniz çalışıyor (farklı vardiya).
// Veriler yalnızca bu telefondaki vardiya takviminden okunur, hiçbir yere gönderilmez, hiçbir şey değiştirilmez.
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const BS = "border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:10px 14px;font-size:15px;cursor:pointer";
const MON = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const DL = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const PAL = ["#f0c24b", "#7c93ff", "#ff8a5b", "#4cc9a4", "#e06fa8", "#5ec8f2", "#b48cff", "#9ccc65"];
const SEL_KEY = "na_ekip_secim";
const p2 = (n) => String(n).padStart(2, "0");
const ymd = (y, m, d) => y + "-" + p2(m + 1) + "-" + p2(d);

const st = document.createElement("style");
st.textContent =
  ".ek-ov{position:fixed;inset:0;z-index:99999;background:var(--bg,#0f1320);color:var(--text,#eee);display:flex;flex-direction:column;font-family:inherit}" +
  ".ek-top{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#333)}" +
  ".ek-top b{font-size:18px}" +
  ".ek-body{flex:1;overflow:auto;padding:12px 14px 24px}" +
  ".ek-nav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}" +
  ".ek-nav b{font-size:18px}" +
  ".ek-nav button{width:44px;height:40px;padding:0!important;font-size:20px!important}" +
  ".ek-chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px}" +
  ".ek-chip{flex:none;border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:999px;padding:7px 13px;font-size:14px;cursor:pointer;opacity:.5}" +
  ".ek-chip.on{opacity:1;border-color:var(--lamp,#f0c24b);background:rgba(240,194,75,.12);font-weight:700}" +
  ".ek-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 12px}" +
  ".ek-sum div{border:1px solid var(--line,#333);border-radius:12px;padding:8px 6px;text-align:center;font-size:12px;line-height:1.3}" +
  ".ek-sum b{display:block;font-size:20px}" +
  ".ek-wrap{overflow-x:auto;border:1px solid var(--line,#333);border-radius:14px}" +
  ".ek-tbl{border-collapse:separate;border-spacing:0;width:100%;font-size:13px}" +
  ".ek-tbl th,.ek-tbl td{padding:6px 5px;text-align:center;border-bottom:1px solid var(--line,#333);white-space:nowrap}" +
  ".ek-tbl th{position:sticky;top:0;background:var(--panel,#18273b);font-size:12px;z-index:2;max-width:86px;overflow:hidden;text-overflow:ellipsis}" +
  ".ek-tbl td.d,.ek-tbl th.d{position:sticky;left:0;background:var(--panel,#18273b);z-index:1;text-align:left;font-weight:700;min-width:58px}" +
  ".ek-tbl th.d{z-index:3}" +
  ".ek-tbl tr{cursor:pointer}" +
  ".ek-tbl tr.we td.d{color:#ff9b93}" +
  ".ek-tbl tr.today td.d{box-shadow:inset 3px 0 0 var(--lamp,#f0c24b)}" +
  ".ek-tbl tr.free td{background:rgba(76,201,164,.13)}" +
  ".ek-tbl tr.same td{background:rgba(124,147,255,.14)}" +
  ".ek-tbl tr.all td{background:rgba(255,138,91,.12)}" +
  ".ek-tbl tr.free td.d,.ek-tbl tr.same td.d,.ek-tbl tr.all td.d{background:var(--panel,#18273b)}" +
  ".ek-c{display:inline-block;min-width:54px;padding:3px 6px;border-radius:8px;font-size:12px;line-height:1.2}" +
  ".ek-e{opacity:.35}" +
  ".ek-mk{font-size:12px;margin-left:2px}" +
  ".ek-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--mute,#8da0b6);margin:10px 2px 0}" +
  ".ek-h{font-weight:700;font-size:16px;margin:18px 0 8px}" +
  ".ek-li{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid var(--line,#333);border-radius:12px;padding:10px 12px;margin-bottom:8px}" +
  ".ek-li button{padding:8px 12px!important;font-size:14px!important;flex:none}" +
  ".ek-empty{color:var(--mute,#8da0b6);font-size:14px;line-height:1.55;padding:12px 2px}" +
  ".ek-sb{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}" +
  ".ek-sh{width:100%;max-width:560px;max-height:85%;overflow:auto;background:var(--panel,#18273b);border-top:3px solid var(--lamp,#f0c24b);border-radius:20px 20px 0 0;padding:16px}" +
  ".ek-sh h3{margin:0 0 12px;font-size:18px}" +
  ".ek-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line,#333);font-size:15px}" +
  ".ek-sh .ek-wa{width:100%;margin-top:14px;background:#25d366;color:#05300f;border:0;font-weight:700}" +
  ".vd-act button[data-ek]{background:rgba(240,194,75,.12)!important;border-color:var(--lamp,#f0c24b)!important}";
document.head.appendChild(st);

function load() { try { return JSON.parse(localStorage.getItem("na_vardiya_v1")) || {}; } catch (e) { return {}; } }

function mkTdef(D) {
  const T = {};
  (D.types || []).forEach((t) => { T[t.id] = t; });
  return (id) => {
    if (!id) return null;
    if (T[id]) return T[id];
    if (String(id).slice(0, 2) === "c:") {
      const c = String(id).slice(2); let h = 0;
      for (let i = 0; i < c.length; i++) h = (h * 31 + c.charCodeAt(i)) >>> 0;
      return { id: id, n: c, ic: "📍", c: PAL[h % 8] };
    }
    return null;
  };
}

function hexA(c, a) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(c || ""));
  if (!m) return "rgba(127,150,180," + a + ")";
  const n = parseInt(m[1], 16);
  return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
}

function waNum(p) {
  let n = String(p || "").replace(/\D/g, "");
  if (n.length === 11 && n[0] === "0") n = "9" + n; else if (n.length === 10 && n[0] === "5") n = "90" + n;
  return n.length >= 10 ? n : "";
}
function openWa(num, msg) {
  const u = num ? "https://wa.me/" + num + "?text=" + encodeURIComponent(msg) : "https://wa.me/?text=" + encodeURIComponent(msg);
  window.open(u, "_blank", "noopener");
}

function open() {
  const D = load(), tdef = mkTdef(D);
  const people = [{ id: "me", n: "Sen", days: D.days || {} }].concat((D.fr || []).map((f) => ({ id: f.id, n: f.n || "Arkadaş", p: f.p, days: f.days || {} })));
  let on;
  try { on = JSON.parse(localStorage.getItem(SEL_KEY) || "null"); } catch (e) { on = null; }
  if (!Array.isArray(on)) on = people.map((x) => x.id);
  on = on.filter((id) => people.some((x) => x.id === id));
  if (on.indexOf("me") < 0) on.unshift("me");
  if (on.length < 2) on = people.map((x) => x.id);
  const now = new Date();
  let y = now.getFullYear(), m = now.getMonth();
  const todayK = ymd(now.getFullYear(), now.getMonth(), now.getDate());

  const ov = E("div"); ov.className = "ek-ov";
  const top = E("div"); top.className = "ek-top";
  const bk = E("button", BS, "← Geri"); bk.type = "button";
  top.appendChild(bk); top.appendChild(E("b", "", "🔀 Ekip takvimi"));
  ov.appendChild(top);
  const body = E("div"); body.className = "ek-body";
  ov.appendChild(body);
  document.body.appendChild(ov);
  const close = () => { try { ov.remove(); } catch (e) {} closeSheet(); window.removeEventListener("popstate", close); };
  bk.onclick = () => { close(); try { if (history.state && history.state.ek) history.back(); } catch (e) {} };
  try { history.pushState({ ek: 1, vdb: 1 }, ""); window.addEventListener("popstate", close); } catch (e) {}

  if (people.length < 2) {
    const em = E("div", ""); em.className = "ek-empty";
    em.textContent = "Henüz vardiya arkadaşın yok. Vardiya ekranında “👥 Vardiya arkadaşları”na dokunup arkadaş ekle; vardiyasını elle, PDF'ten, fotoğraftan ya da paylaşım linkinden doldur. Sonra burada hepinizin vardiyası yan yana görünür.";
    body.appendChild(em);
    return;
  }

  const sel = () => people.filter((x) => on.indexOf(x.id) >= 0);
  const work = (p, k) => { const e = p.days[k], t = e && tdef(e.t); return t && !t.off ? t : null; };
  const cell = (p, k) => { const e = p.days[k]; return e ? tdef(e.t) : null; };
  function state(k) {
    const s = sel(), ws = s.map((p) => work(p, k));
    if (ws.every((w) => !w)) return "free";
    if (ws.every((w) => w)) return ws.every((w) => w.id === ws[0].id) ? "same" : "all";
    return "";
  }

  function draw() {
    body.textContent = "";
    // Ay seçimi
    const nav = E("div"); nav.className = "ek-nav";
    const pv = E("button", BS, "‹"), nx = E("button", BS, "›"); pv.type = nx.type = "button";
    pv.onclick = () => { m--; if (m < 0) { m = 11; y--; } draw(); };
    nx.onclick = () => { m++; if (m > 11) { m = 0; y++; } draw(); };
    nav.appendChild(pv); nav.appendChild(E("b", "", MON[m] + " " + y)); nav.appendChild(nx);
    body.appendChild(nav);

    // Kişi seçimi
    const chips = E("div"); chips.className = "ek-chips";
    people.forEach((p) => {
      const c = E("button", "", (p.id === "me" ? "🙋 " : "👤 ") + p.n); c.type = "button";
      c.className = "ek-chip" + (on.indexOf(p.id) >= 0 ? " on" : "");
      c.onclick = () => {
        if (p.id === "me") return;
        const i = on.indexOf(p.id);
        if (i >= 0) { if (on.length <= 2) return; on.splice(i, 1); } else on.push(p.id);
        try { localStorage.setItem(SEL_KEY, JSON.stringify(on)); } catch (e) {}
        draw();
      };
      chips.appendChild(c);
    });
    body.appendChild(chips);

    const s = sel(), nd = new Date(y, m + 1, 0).getDate();
    let cf = 0, cs = 0, ca = 0;
    for (let d = 1; d <= nd; d++) { const x = state(ymd(y, m, d)); if (x === "free") cf++; else if (x === "same") cs++; else if (x === "all") ca++; }
    const many = s.length > 2;
    const sum = E("div"); sum.className = "ek-sum";
    [[cf, "🟢 " + (many ? "Hepiniz boş" : "İkiniz de boş")], [cs, "🔵 Aynı vardiya"], [ca, "🟠 Hepiniz çalışıyor"]].forEach((q) => {
      const b = E("div"); b.appendChild(E("b", "", String(q[0]))); b.appendChild(document.createTextNode(q[1] + " (gün)")); sum.appendChild(b);
    });
    body.appendChild(sum);

    // Tablo: satırlar gün, sütunlar kişiler
    const wrap = E("div"); wrap.className = "ek-wrap";
    const tb = E("table"); tb.className = "ek-tbl";
    const hr = E("tr"); const h0 = E("th", "", "Gün"); h0.className = "d"; hr.appendChild(h0);
    s.forEach((p) => hr.appendChild(E("th", "", p.n)));
    const th = E("thead"); th.appendChild(hr); tb.appendChild(th);
    const tbody = E("tbody");
    for (let d = 1; d <= nd; d++) {
      const k = ymd(y, m, d), dt = new Date(y, m, d), wd = dt.getDay(), x = state(k);
      const tr = E("tr"); tr.className = [x, wd === 0 || wd === 6 ? "we" : "", k === todayK ? "today" : ""].join(" ").trim();
      const dc = E("td", "", d + " " + DS[wd]); dc.className = "d";
      if (x === "free") dc.appendChild(E("span", "", " 🟢")); else if (x === "same") dc.appendChild(E("span", "", " 🔵")); else if (x === "all") dc.appendChild(E("span", "", " 🟠"));
      tr.appendChild(dc);
      s.forEach((p) => {
        const t = cell(p, k), td = E("td");
        if (t) { const c = E("span", "background:" + hexA(t.c, t.off ? 0.18 : 0.32), (t.ic ? t.ic + " " : "") + t.n); c.className = "ek-c"; td.appendChild(c); }
        else { const c = E("span", "", "·"); c.className = "ek-e"; td.appendChild(c); }
        tr.appendChild(td);
      });
      tr.onclick = () => dayDetail(k, dt);
      tbody.appendChild(tr);
    }
    tb.appendChild(tbody); wrap.appendChild(tb); body.appendChild(wrap);
    const leg = E("div"); leg.className = "ek-leg";
    ["🟢 hepiniz boş (izin ya da vardiya yok)", "🔵 hepiniz aynı vardiyada", "🟠 hepiniz çalışıyor, vardiyalar farklı", "· = o gün için vardiya girilmemiş"].forEach((t) => leg.appendChild(E("span", "", t)));
    body.appendChild(leg);

    // Yaklaşan boş günler: senin boş olduğun ve en az bir arkadaşının da boş olduğu günler
    const up = [];
    for (let i = 0; i < 60 && up.length < 8; i++) {
      const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), k = ymd(dt.getFullYear(), dt.getMonth(), dt.getDate());
      const me = s[0];
      if (work(me, k)) continue;
      const fr = s.filter((p) => p.id !== "me" && p.days[k] && !work(p, k));
      if (fr.length) up.push([k, dt, fr, fr.length === s.length - 1]);
    }
    const hh = E("div", "", "🗓️ Yaklaşan boş günler (sen + arkadaşların)"); hh.className = "ek-h"; body.appendChild(hh);
    if (!up.length) { const em = E("div", ""); em.className = "ek-empty"; em.textContent = "Önümüzdeki 60 günde seninle aynı gün boş olan bir arkadaşın görünmüyor (ya da arkadaşlarının vardiyası o günler için girilmemiş)."; body.appendChild(em); }
    up.forEach((q) => {
      const li = E("div"); li.className = "ek-li";
      const tx = E("div", "min-width:0");
      tx.appendChild(E("b", "display:block;font-size:15px", (q[3] ? "🟢 " : "🟡 ") + q[1].getDate() + " " + MON[q[1].getMonth()] + " " + DL[q[1].getDay()]));
      tx.appendChild(E("span", "font-size:13px;color:var(--mute,#8da0b6)", q[3] ? (s.length > 2 ? "Hepiniz boşsunuz" : q[2][0].n + " ile ikiniz de boşsunuz") : "Sen + " + q[2].map((p) => p.n).join(", ") + " boş"));
      li.appendChild(tx);
      const b = E("button", BS, "💬 Haber ver"); b.type = "button";
      b.onclick = () => askMeet(q[1], q[2]);
      li.appendChild(b);
      body.appendChild(li);
    });
    if (s.length > 1 && s.every((p) => p.id === "me" || !Object.keys(p.days).length)) {
      const em = E("div", ""); em.className = "ek-empty";
      em.textContent = "Seçtiğin arkadaşların takvimi boş görünüyor. Vardiyalarını “👥 Vardiya arkadaşları” ekranından doldurunca karşılaştırma anlamlı olur.";
      body.appendChild(em);
    }
  }

  function askMeet(dt, who) {
    const s = who || sel().filter((p) => p.id !== "me");
    const msg = dt.getDate() + " " + MON[dt.getMonth()] + " " + DL[dt.getDay()] + " " + (s.length > 1 ? "hepimiz" : "ikimiz de") + " boşuz, buluşalım mı? ☕ (Nöbet Arası ekip takvimi)";
    const nums = s.map((p) => waNum(p.p)).filter(Boolean);
    openWa(s.length === 1 ? nums[0] || "" : "", msg);
  }

  let sheet = null;
  function closeSheet() { if (sheet) { try { sheet.remove(); } catch (e) {} sheet = null; } }
  function dayDetail(k, dt) {
    closeSheet();
    const sb = E("div"); sb.className = "ek-sb";
    const sh = E("div"); sh.className = "ek-sh";
    sh.appendChild(E("h3", "", dt.getDate() + " " + MON[dt.getMonth()] + " " + dt.getFullYear() + " · " + DL[dt.getDay()]));
    sel().forEach((p) => {
      const t = cell(p, k), r = E("div"); r.className = "ek-row";
      r.appendChild(E("b", "", (p.id === "me" ? "🙋 " : "👤 ") + p.n));
      r.appendChild(E("span", "", t ? (t.ic ? t.ic + " " : "") + t.n + (t.s && t.e && !t.off ? " · " + t.s + "–" + t.e : "") : "— girilmemiş"));
      sh.appendChild(r);
    });
    const x = state(k);
    const info = E("div", "margin-top:12px;font-size:14px;color:var(--mute,#8da0b6)");
    info.textContent = x === "free" ? "🟢 Bu gün hepiniz boşsunuz." : x === "same" ? "🔵 Bu gün hepiniz aynı vardiyadasınız." : x === "all" ? "🟠 Bu gün hepiniz çalışıyorsunuz, vardiyalarınız farklı." : "Bu gün bazılarınız çalışıyor, bazılarınız boş.";
    sh.appendChild(info);
    if (x === "free") { const b = E("button", BS, "💬 WhatsApp'tan buluşma teklif et"); b.type = "button"; b.className = "ek-wa"; b.onclick = () => askMeet(dt); sh.appendChild(b); }
    const c = E("button", BS + ";width:100%;margin-top:10px", "Kapat"); c.type = "button"; c.onclick = closeSheet; sh.appendChild(c);
    sb.appendChild(sh);
    sb.onclick = (e) => { if (e.target === sb) closeSheet(); };
    document.body.appendChild(sb);
    sheet = sb;
  }

  draw();
}

// Vardiya ekranındaki düğme satırına "🔀 Ekip takvimi" ekle
let pend = false;
const scan = () => {
  pend = false;
  document.querySelectorAll(".vd-act").forEach((ac) => {
    if (ac.querySelector("[data-ek]")) return;
    const b = E("button", "", "🔀 Ekip takvimi"); b.type = "button"; b.dataset.ek = "1";
    b.onclick = (e) => { e.stopPropagation(); open(); };
    const pdf = ac.firstChild;
    if (pdf && pdf.nextSibling) ac.insertBefore(b, pdf.nextSibling); else ac.appendChild(b);
  });
};
try { new MutationObserver(() => { if (!pend) { pend = true; setTimeout(scan, 200); } }).observe(document.body, { childList: true, subtree: true }); scan(); } catch (e) {}
