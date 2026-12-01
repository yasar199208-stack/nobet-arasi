// 🖐️ Kaydırarak yanıtla: sohbette bir mesajı sağa kaydırınca o mesaja alıntılı yanıt başlar (WhatsApp'taki gibi).
// Var olan "↩️ Yanıtla" düğmesini kullanır; mesajlar ve sunucu tarafı değişmez.
const LIMIT = 70, FIRE = 56;

const st = document.createElement("style");
st.textContent =
  "#log{overflow-x:hidden}" +
  "#log .row{touch-action:pan-y}" +
  "#log .row .msg{position:relative}" +
  "#log .row.ky-anim .msg{transition:transform .18s ease}" +
  ".ky-ic{position:absolute;left:-34px;top:50%;width:28px;height:28px;margin-top:-14px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(127,150,180,.25);font-size:15px;opacity:0;pointer-events:none;transition:opacity .1s}" +
  ".ky-ic.go{background:var(--lamp,#f0c24b);color:#111}";
document.head.appendChild(st);

let row = null, msg = null, ic = null, x0 = 0, y0 = 0, dx = 0, mode = 0, buzzed = false;

function replyBtn(m) {
  const bs = m.querySelectorAll(".acts button");
  for (let i = 0; i < bs.length; i++) if (bs[i].textContent.trim().indexOf("↩️") === 0) return bs[i];
  return null;
}

function reset() {
  if (msg) {
    const r = row, m = msg, i = ic;
    r.classList.add("ky-anim");
    m.style.transform = "";
    if (i) i.style.opacity = "0";
    setTimeout(() => { r.classList.remove("ky-anim"); if (i) try { i.remove(); } catch (e) {} }, 200);
  }
  row = msg = ic = null; mode = 0; dx = 0; buzzed = false;
}

document.addEventListener("touchstart", (e) => {
  if (e.touches.length !== 1) return;
  const t = e.target;
  if (!t.closest || !t.closest("#log")) return;
  if (t.closest("button,a,input,textarea,select,audio,video,.poll,[contenteditable]")) return;
  const r = t.closest(".row");
  if (!r) return;
  const m = r.querySelector(".msg");
  if (!m || !replyBtn(m)) return;
  row = r; msg = m; mode = 0; dx = 0; buzzed = false;
  x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
}, { passive: true });

document.addEventListener("touchmove", (e) => {
  if (!row) return;
  const ddx = e.touches[0].clientX - x0, ddy = e.touches[0].clientY - y0;
  if (mode === 0) {
    if (Math.abs(ddx) < 10 && Math.abs(ddy) < 10) return;
    if (ddx > 0 && Math.abs(ddx) > Math.abs(ddy) * 1.4) {
      mode = 1;
      ic = document.createElement("span"); ic.className = "ky-ic"; ic.textContent = "↩️";
      msg.appendChild(ic);
    } else { row = msg = null; mode = 0; return; }
  }
  dx = Math.max(0, Math.min(LIMIT, ddx - 10));
  msg.style.transform = "translateX(" + dx + "px)";
  ic.style.opacity = String(Math.min(1, dx / FIRE));
  const go = dx >= FIRE;
  ic.classList.toggle("go", go);
  if (go && !buzzed) { buzzed = true; try { navigator.vibrate && navigator.vibrate(15); } catch (x) {} }
  if (!go) buzzed = false;
}, { passive: true });

function end() {
  if (!row) return;
  if (mode === 1 && dx >= FIRE) {
    const b = replyBtn(msg);
    if (b) setTimeout(() => b.click(), 0);
  }
  if (mode === 1) reset(); else { row = msg = null; mode = 0; }
}
document.addEventListener("touchend", end, { passive: true });
document.addEventListener("touchcancel", () => { dx = 0; end(); }, { passive: true });
