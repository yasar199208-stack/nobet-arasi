// 📋 Nöbet görev listesi (🧰 Nöbet araçları içinde).
// Her nöbette yapılacak kontroller tek tek işaretlenir; saati olan görev geçince "gecikti" olur.
// Hepsi bitince deftere "kontroller tamam" yazılır, istersen WhatsApp'tan amire gider.
// Her şey yalnızca bu telefonda saklanır (na_gorev_v1).
const GK = "na_gorev_v1";
const DEF = [
  ["🚪 Kapılar ve bariyerler kilitli", ""], ["📹 Kameralar kayıt alıyor", ""], ["🔥 Yangın paneli normal", ""],
  ["💡 Çevre aydınlatması açık", ""], ["🔑 Anahtar sayımı yapıldı", ""], ["📻 Telsiz / telefon şarjlı", ""],
  ["🚶 Gece turu", "02:00"], ["🚨 Alarm kuruldu", ""]
];
const p2 = (n) => String(n).padStart(2, "0");
const hm = (d) => p2(d.getHours()) + ":" + p2(d.getMinutes());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function ld() {
  let s = null; try { s = JSON.parse(localStorage.getItem(GK)); } catch (e) {}
  if (!s || !Array.isArray(s.items)) s = { items: DEF.map((d) => ({ id: uid() + d[0].length, t: d[0], h: d[1] })), start: Date.now(), done: {} };
  if (!s.done || typeof s.done !== "object") s.done = {};
  if (!s.start) s.start = Date.now();
  return s;
}
function sv(s) { try { localStorage.setItem(GK, JSON.stringify(s)); } catch (e) {} }

// Saatli görevin bu nöbetteki zamanı (nöbet başladıktan sonraki ilk o saat)
function dueAt(s, h) {
  if (!/^\d\d:\d\d$/.test(h || "")) return 0;
  const d = new Date(s.start); d.setHours(+h.slice(0, 2), +h.slice(3), 0, 0);
  if (d.getTime() < s.start) d.setDate(d.getDate() + 1);
  return d.getTime();
}
function count(s) { const ok = s.items.filter((i) => s.done[i.id]).length; return [ok, s.items.length]; }
function late(s) { const n = Date.now(); return s.items.filter((i) => !s.done[i.id] && dueAt(s, i.h) && dueAt(s, i.h) < n); }
function summary(s) {
  const who = window.NA_UI.nick(), d = new Date(s.start), c = count(s);
  const L = ["📋 Nöbet kontrolleri" + (who ? " – " + who : ""), d.toLocaleDateString("tr-TR") + " " + hm(d) + " nöbeti", ""];
  s.items.forEach((i) => { const t = s.done[i.id]; L.push((t ? "✅ " + hm(new Date(t)) : "⬜ --:--") + "  " + i.t); });
  L.push("", c[0] + "/" + c[1] + " tamam");
  return L.join("\n");
}

function openGorev() {
  const U = window.NA_UI, E = U.E;
  const P = U.page("📋 Görev listesi");
  let edit = false;
  const draw = () => {
    const s = ld(), b = P.body; b.textContent = "";
    const c = count(s), lt = late(s);
    // Üst kart: ilerleme
    const top = E("div"); top.className = "na-card"; b.appendChild(top);
    const r = E("div"); r.className = "na-row"; top.appendChild(r);
    r.appendChild(E("b", "font-size:22px;flex:1", c[0] + " / " + c[1]));
    r.appendChild(E("span", "font-size:13px;color:var(--mute,#8da0b6)", "Nöbet başı " + hm(new Date(s.start))));
    const bar = E("div", "height:10px;border-radius:99px;background:rgba(127,150,180,.18);margin-top:10px;overflow:hidden");
    bar.appendChild(E("div", "height:100%;width:" + (c[1] ? Math.round(c[0] * 100 / c[1]) : 0) + "%;background:" + (c[0] === c[1] && c[1] ? "#3ecf8e" : "var(--lamp,#f0c24b)") + ";transition:width .2s"));
    top.appendChild(bar);
    if (lt.length) top.appendChild(E("div", "margin-top:10px;color:#ff7a6b;font-weight:700;font-size:14px", "⏰ " + lt.length + " görevin saati geçti"));
    if (Date.now() - s.start > 14 * 3600000 && !edit) {
      const nb = E("div", "margin-top:10px;font-size:14px;color:var(--lamp,#f0c24b)", "Bu liste " + Math.round((Date.now() - s.start) / 3600000) + " saat önce başladı. Yeni nöbet mi? Aşağıdan sıfırla.");
      top.appendChild(nb);
    }

    // Görevler
    s.items.forEach((it, ix) => {
      const row = E("div"); row.className = "na-card na-row"; row.style.cssText = "padding:10px 12px;margin-bottom:8px;cursor:pointer";
      const t = s.done[it.id], due = dueAt(s, it.h), isLate = !t && due && due < Date.now();
      if (t) row.style.borderColor = "#3ecf8e"; else if (isLate) row.style.borderColor = "#ff7a6b";
      if (!edit) row.appendChild(E("span", "font-size:24px;flex:none", t ? "✅" : "⬜"));
      const tx = E("div", "flex:1;min-width:0");
      tx.appendChild(E("div", "font-size:15.5px;line-height:1.3" + (t ? ";opacity:.7" : ""), it.t));
      const sub = t ? "Yapıldı " + hm(new Date(t)) : it.h ? (isLate ? "⏰ Gecikti · " : "🕑 ") + it.h : "";
      if (sub) tx.appendChild(E("div", "font-size:12.5px;margin-top:2px;color:" + (isLate ? "#ff7a6b" : "var(--mute,#8da0b6)"), sub));
      row.appendChild(tx);
      if (edit) {
        const mk = (l, f) => { const x = E("button", U.BS + ";padding:6px 10px;font-size:14px;flex:none", l); x.type = "button"; x.onclick = (e) => { e.stopPropagation(); f(); }; row.appendChild(x); };
        if (ix > 0) mk("⬆️", () => { const a = s.items; a.splice(ix - 1, 0, a.splice(ix, 1)[0]); sv(s); draw(); });
        mk("🗑️", () => { s.items.splice(ix, 1); delete s.done[it.id]; sv(s); draw(); });
      } else {
        row.onclick = () => {
          if (s.done[it.id]) delete s.done[it.id]; else s.done[it.id] = Date.now();
          sv(s); draw();
          const k = count(s);
          if (k[0] === k[1] && k[1] && s.done[it.id]) U.toast("👏 Bütün kontroller tamam!");
        };
      }
      b.appendChild(row);
    });

    if (edit) {
      // Yeni görev ekle
      const add = E("div"); add.className = "na-card"; b.appendChild(add);
      const ti = E("input", U.IS); ti.placeholder = "Yeni görev (ör. Otopark turu)"; ti.maxLength = 80; add.appendChild(ti);
      const hr = E("div"); hr.className = "na-row"; hr.style.marginTop = "8px"; add.appendChild(hr);
      hr.appendChild(E("span", "font-size:14px;color:var(--mute,#8da0b6)", "Saat (isteğe bağlı)"));
      const hi = E("input", U.IS + ";width:auto;flex:none;padding:8px 10px"); hi.type = "time"; hr.appendChild(hi);
      const ab = E("button", U.BS + ";width:100%;margin-top:8px", "➕ Ekle"); ab.type = "button"; ab.className = "na-pri";
      ab.onclick = () => { const v = ti.value.trim(); if (!v) { ti.focus(); return; } s.items.push({ id: uid(), t: v, h: hi.value || "" }); sv(s); draw(); };
      add.appendChild(ab);
      const rs = E("button", U.BS + ";width:100%", "↩️ Örnek listeye dön"); rs.type = "button";
      rs.onclick = () => { if (!confirm("Liste örnek görevlere dönsün mü? Senin eklediklerin silinir.")) return; localStorage.removeItem(GK); draw(); };
      b.appendChild(rs);
    } else {
      const btns = E("div", "display:grid;gap:8px;margin-top:6px"); b.appendChild(btns);
      const mk = (l, cls, f) => { const x = E("button", U.BS + ";width:100%", l); x.type = "button"; if (cls) x.className = cls; x.onclick = f; btns.appendChild(x); };
      if (c[0] === c[1] && c[1]) mk("📝 Deftere yaz: kontroller tamam", "na-pri", () => {
        if (!window.NA_DEFTER_ADD) { U.toast("Nöbet defteri yüklenemedi."); return; }
        window.NA_DEFTER_ADD("✅ Nöbet kontrolleri tamam (" + c[0] + "/" + c[1] + ")"); U.toast("📝 Deftere yazıldı.");
      });
      mk("📲 WhatsApp ile gönder", "na-wa", () => U.wa(summary(s)));
      mk("🔄 Yeni nöbet başlat (işaretleri sıfırla)", "", () => {
        if (c[0] && !confirm("İşaretler sıfırlansın mı? Görevler kalır.")) return;
        s.done = {}; s.start = Date.now(); sv(s); draw(); U.toast("🔄 Yeni nöbet başladı.");
      });
      mk("✏️ Görevleri düzenle", "", () => { edit = true; draw(); });
      b.appendChild(E("p", "margin-top:10px", "İşaretlemek için göreve dokun, geri almak için tekrar dokun. Saat yazdığın görev (ör. 02:00 turu) o saat geçince kırmızı olur.")).className = "na-mute";
    }
    if (edit) {
      const done = E("button", U.BS + ";width:100%;margin-top:8px", "✅ Bitti"); done.type = "button"; done.className = "na-pri";
      done.onclick = () => { edit = false; draw(); }; b.appendChild(done);
    }
  };
  draw();
  const iv = setInterval(() => { if (!P.ov.isConnected) { clearInterval(iv); return; } if (!edit && !P.ov.querySelector("input:focus")) draw(); }, 60000);
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "gorev", o: 0.5, ic: "📋", n: "Görev listesi", d: "Nöbetteki kontrolleri tek tek işaretle", open: openGorev,
  status: () => { const s = ld(), c = count(s), l = late(s).length; return l ? "⏰ " + l + " gecikti" : c[0] ? c[0] + "/" + c[1] + " tamam" : ""; } });
