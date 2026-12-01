// ⚡ Hızlı yanıtlar: sık yazdığın cümleleri tek dokunuşla gönder. Listeyi kendin düzenleyebilirsin (bu telefonda saklanır).
// Gönderim normal mesaj gibi olur: küfür filtresi ve yanıtlama (↩️) aynen çalışır.
const KEY = "na_hizli_v1";
const DEF = [
  "Nöbetteyim, sonra yazarım 👮",
  "Teslim ettim ✅",
  "Devraldım, kolay gelsin 💪",
  "Her şey yolunda, sakin ✅",
  "Geliyorum, 5 dakika 🚶",
  "Tamam 👍",
  "Teşekkürler 🙏",
  "İyi nöbetler 🌙"
];
const MAXN = 20, MAXL = 120;
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };
const $ = (i) => document.getElementById(i);

const st = document.createElement("style");
st.textContent =
  "#sf .hz-b{flex:none}" +
  ".hz-sb{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}" +
  ".hz-sh{width:100%;max-width:560px;max-height:85%;overflow:auto;box-sizing:border-box;background:var(--panel,#18273b);color:var(--text,#eee);border-top:3px solid var(--lamp,#f0c24b);border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px))}" +
  ".hz-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}" +
  ".hz-hd h3{margin:0;font-size:19px}" +
  ".hz-hd button,.hz-cl{border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:8px 12px;font-size:14px;cursor:pointer}" +
  ".hz-n{margin:0 0 10px;color:var(--mute,#8da0b6);font-size:13px}" +
  ".hz-r{display:flex;gap:8px;margin-top:8px}" +
  ".hz-t{flex:1;min-width:0;text-align:left;border:1px solid var(--line,#333);background:rgba(127,150,180,.08);color:inherit;border-radius:12px;padding:12px 14px;font-size:16px;cursor:pointer;overflow-wrap:anywhere}" +
  ".hz-t:active{background:rgba(240,194,75,.18)}" +
  ".hz-s{flex:none;width:46px;border:1px solid var(--line,#333);background:transparent;color:inherit;border-radius:12px;font-size:17px;cursor:pointer}" +
  ".hz-add{display:flex;gap:8px;margin-top:12px}" +
  ".hz-add input{flex:1;min-width:0;box-sizing:border-box;padding:12px;font-size:16px;border-radius:12px;border:1px solid var(--line,#333);background:transparent;color:inherit}" +
  ".hz-add button{flex:none;border:0;background:var(--lamp,#f0c24b);color:#111;font-weight:700;border-radius:12px;padding:0 16px;font-size:15px;cursor:pointer}" +
  ".hz-cl{display:block;width:100%;margin-top:14px;padding:12px;font-size:16px}";
document.head.appendChild(st);

function list() {
  try { const a = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(a)) return a.filter((s) => typeof s === "string" && s.trim()).slice(0, MAXN); } catch (e) {}
  return DEF.slice();
}
function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, MAXN))); } catch (e) {} }

function toast(m) {
  const t = $("toast");
  if (!t) return;
  t.textContent = m; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2500);
}

function put(text, send) {
  const inp = $("in"), sf = $("sf");
  if (!inp || !sf) return;
  inp.value = text;
  try { inp.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
  if (send) {
    try { if (sf.requestSubmit) sf.requestSubmit(); else sf.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true })); } catch (e) {}
  } else {
    try { inp.focus(); inp.setSelectionRange(text.length, text.length); } catch (e) {}
  }
}

let sheet = null, edit = false;
function closeSheet() { if (sheet) { try { sheet.remove(); } catch (e) {} sheet = null; } }
function openSheet() {
  closeSheet();
  const sb = E("div"); sb.className = "hz-sb";
  const sh = E("div"); sh.className = "hz-sh";
  sb.appendChild(sh);
  sb.onclick = (e) => { if (e.target === sb) closeSheet(); };
  document.body.appendChild(sb);
  sheet = sb;

  const draw = () => {
    sh.textContent = "";
    const hd = E("div"); hd.className = "hz-hd";
    hd.appendChild(E("h3", "", "⚡ Hızlı yanıtlar"));
    const eb = E("button", "", edit ? "✅ Bitti" : "✏️ Düzenle"); eb.type = "button";
    eb.onclick = () => { edit = !edit; draw(); };
    hd.appendChild(eb);
    sh.appendChild(hd);
    const n = E("p", "", edit ? "Silmek için 🗑️, sırayı değiştirmek için ⬆️. Alttan yeni cümle ekle." : "Dokun, hemen gönderilsin. Değiştirip göndermek için ✎ ile yazı kutusuna al.");
    n.className = "hz-n"; sh.appendChild(n);

    const a = list();
    if (!a.length) sh.appendChild(E("p", "color:var(--mute,#8da0b6);font-size:14px", "Listen boş. “✏️ Düzenle” ile cümle ekle."));
    a.forEach((s, i) => {
      const r = E("div"); r.className = "hz-r";
      const t = E("button", "", s); t.type = "button"; t.className = "hz-t";
      if (!edit) t.onclick = () => { closeSheet(); put(s, true); };
      else t.style.cursor = "default";
      r.appendChild(t);
      if (edit) {
        if (i > 0) {
          const up = E("button", "", "⬆️"); up.type = "button"; up.className = "hz-s"; up.title = "Yukarı al";
          up.onclick = () => { const b = list(); const x = b.splice(i, 1)[0]; b.splice(i - 1, 0, x); save(b); draw(); };
          r.appendChild(up);
        }
        const del = E("button", "", "🗑️"); del.type = "button"; del.className = "hz-s"; del.title = "Sil";
        del.onclick = () => { const b = list(); b.splice(i, 1); save(b); draw(); };
        r.appendChild(del);
      } else {
        const ed = E("button", "", "✎"); ed.type = "button"; ed.className = "hz-s"; ed.title = "Yazı kutusuna al";
        ed.onclick = () => { closeSheet(); put(s, false); };
        r.appendChild(ed);
      }
      sh.appendChild(r);
    });

    if (edit) {
      const f = E("form"); f.className = "hz-add";
      const inp = E("input"); inp.maxLength = MAXL; inp.placeholder = "Yeni cümle (ör. Kapıdayım)"; inp.autocomplete = "off";
      const ab = E("button", "", "Ekle");
      f.appendChild(inp); f.appendChild(ab);
      f.onsubmit = (e) => {
        e.preventDefault();
        const v = inp.value.replace(/\s+/g, " ").trim().slice(0, MAXL);
        if (!v) return;
        const b = list();
        if (b.length >= MAXN) { toast("En fazla " + MAXN + " cümle ekleyebilirsin."); return; }
        if (b.indexOf(v) >= 0) { toast("Bu cümle zaten listede."); return; }
        b.push(v); save(b); draw();
        const ni = sh.querySelector(".hz-add input"); if (ni) ni.focus();
      };
      sh.appendChild(f);
      const rs = E("button", "margin-top:10px;width:100%;border:0;background:transparent;color:var(--mute,#8da0b6);font-size:13px;text-decoration:underline;cursor:pointer;padding:8px", "Varsayılan listeye dön"); rs.type = "button";
      rs.onclick = () => { if (confirm("Liste varsayılan cümlelere dönsün mü?")) { save(DEF.slice()); draw(); } };
      sh.appendChild(rs);
    }
    const c = E("button", "", "Kapat"); c.type = "button"; c.className = "hz-cl"; c.onclick = closeSheet; sh.appendChild(c);
  };
  edit = false;
  draw();
}

// Yazı kutusunun yanındaki düğme satırına ⚡ ekle ("Gönder"in hemen soluna)
let pend = false;
function place() {
  pend = false;
  const sf = $("sf");
  if (!sf || sf.querySelector(".hz-b")) return;
  const bs = sf.querySelectorAll("button");
  let send = null;
  for (let i = bs.length - 1; i >= 0; i--) if (bs[i].type === "submit") { send = bs[i]; break; }
  const b = E("button", "", "⚡"); b.type = "button"; b.className = "hz-b"; b.title = "Hızlı yanıtlar"; b.setAttribute("aria-label", "Hızlı yanıtlar");
  b.onclick = (e) => { e.preventDefault(); openSheet(); };
  if (send && send.parentNode) send.parentNode.insertBefore(b, send); else sf.appendChild(b);
}
try { new MutationObserver(() => { if (!pend) { pend = true; setTimeout(place, 300); } }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
setTimeout(place, 1500);
