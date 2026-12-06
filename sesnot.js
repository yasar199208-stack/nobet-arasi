// 🎙️ Sesli not: konuşursun, yazıya çevrilir, nöbet defterine kaydedilir.
// Ayrıca araç sayfalarındaki her yazı kutusunun (defter, tutanak, devir notu…) altına küçük bir 🎙️ Konuşarak yaz düğmesi ekler.
// Telefonun kendi ses tanıma özelliğini kullanır (Chrome); internet gerekir. Ses kaydı saklanmaz, yalnızca yazı kalır.
// Yazı kaybolmasın diye: durdurduktan sonra gelen geç sonuçlar ve boş sonuçlar yazıyı silemez; yazılan taslak telefonda
// saklanır (sayfa kapanıp açılsa da geri gelir). Kaydedince deftere gerçekten yazıldığı kontrol edilir ve
// "Son kaydedilenler" listesinde görünür.
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const TAGS = ["🚗 Araç", "🚶 Kişi", "🔧 Arıza", "🚨 Alarm", "📦 Teslimat", "🔑 Anahtar", "✅ Tur tamam", "📞 Arama"];

const st = document.createElement("style");
st.textContent =
  ".sn-mic{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:6px;border:1px dashed var(--line,#333);background:transparent;color:inherit;border-radius:12px;padding:9px;font-size:14.5px;cursor:pointer;font-family:inherit}" +
  ".sn-mic.on{border-style:solid;border-color:#ff5d5d;color:#ff8a8a;animation:snp 1.2s infinite}" +
  "@keyframes snp{50%{background:rgba(255,93,93,.12)}}" +
  ".sn-big{width:150px;height:150px;border-radius:50%;border:0;font-size:58px;cursor:pointer;display:block;margin:10px auto 6px;background:var(--lamp,#f0c24b);color:#111;box-shadow:0 8px 28px rgba(240,194,75,.28)}" +
  ".sn-big.on{background:#ff5d5d;box-shadow:0 0 0 0 rgba(255,93,93,.6);animation:snr 1.3s infinite}" +
  "@keyframes snr{70%{box-shadow:0 0 0 22px rgba(255,93,93,0)}100%{box-shadow:0 0 0 0 rgba(255,93,93,0)}}";
document.head.appendChild(st);

// Defterdeki kayıtlar (en yeni önce)
function recent() { try { const a = JSON.parse(localStorage.getItem("na_defter_v1") || "[]"); return Array.isArray(a) ? a.filter((n) => n && n.t && n.at).sort((x, y) => y.at - x.at) : []; } catch (e) { return []; } }
// Tek bir dinleyici: aynı anda bir yazı kutusu dinlenir
let cur = null;
function stop() { if (cur) { const c = cur; cur = null; c.want = false; try { c.r.stop(); } catch (e) {} c.ui(false); } }
function listen(ta, ui) {
  const U = window.NA_UI;
  if (!SR) { U.toast("Bu telefonda ses tanıma yok. Klavyedeki 🎤 düğmesiyle konuşarak yazabilirsin."); return; }
  if (cur && cur.ta === ta) { stop(); return; }
  stop();
  const r = new SR();
  r.lang = "tr-TR"; r.continuous = false; r.interimResults = true; r.maxAlternatives = 1;
  const c = { r: r, ta: ta, ui: ui, want: true, base: ta.value, ns: 0 };
  const join = (a, b) => (a && b && !/\s$/.test(a) ? a + " " : a) + b;
  // Her seferde tüm sonuçlardan yeniden kur (Android'de tekrar eden sonuç hatasına karşı)
  r.onresult = (e) => {
    // Durdurulduktan (ya da kaydedildikten) sonra gelen geç sonuç yazıyı değiştirmesin
    if (cur !== c) return;
    c.ns = 0;
    let fin = "", interim = "";
    for (let i = 0; i < e.results.length; i++) {
      const t = ((e.results[i][0] || {}).transcript || "").trim();
      if (e.results[i].isFinal) fin = join(fin, t); else interim = join(interim, t);
    }
    // Boş sonuç gelirse (bazı Android telefonlarda olur) ekrandaki yazıyı silme
    if (!fin && !interim) return;
    let v = join(c.base, join(fin, interim));
    if (ta.maxLength > 0) v = v.slice(0, ta.maxLength);
    // Son cümle, önceki ara sonuçtan kısa gelirse ara sonucu koru (yazı birden kısalmasın)
    if (!fin && ta.value.length > v.length && ta.value.indexOf(c.base) === 0) return;
    ta.value = v;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  };
  r.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") { U.toast("Mikrofon izni verilmedi. Telefon ayarlarından izin ver."); c.want = false; }
    else if (e.error === "network") { U.toast("Ses tanıma için internet gerekiyor."); c.want = false; }
    else if (e.error === "no-speech") { if (++c.ns >= 2) { c.want = false; U.toast("Ses duyulmadı, dinleme durdu."); } }
    else if (e.error === "audio-capture") { U.toast("Mikrofon kullanılamıyor (başka uygulama kullanıyor olabilir)."); c.want = false; }
  };
  // Her cümleden sonra dinleme biter; kullanıcı durdurana kadar yeniden başlat
  r.onend = () => {
    if (c.want && cur === c && ta.isConnected) { c.base = ta.value; try { r.start(); return; } catch (e) {} }
    if (cur === c) cur = null;
    ui(false);
  };
  cur = c;
  try { r.start(); ui(true); } catch (e) { cur = null; U.toast("Ses tanıma başlatılamadı."); }
}

// Araç sayfalarındaki yazı kutularına 🎙️ düğmesi
function addMics() {
  document.querySelectorAll(".na-ov textarea:not([data-sn])").forEach((ta) => {
    ta.dataset.sn = "1";
    if (ta.closest("[data-sn-no]")) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "sn-mic"; b.textContent = "🎙️ Konuşarak yaz";
    b.onclick = () => listen(ta, (on) => { b.classList.toggle("on", on); b.textContent = on ? "⏹️ Dinliyorum… bitirmek için dokun" : "🎙️ Konuşarak yaz"; });
    ta.insertAdjacentElement("afterend", b);
  });
  if (cur && !cur.ta.isConnected) stop();
}
setInterval(addMics, 800);

// 🎙️ Sesli not sayfası
function openSes() {
  const U = window.NA_UI, E = U.E;
  const P = U.page("🎙️ Sesli not", stop);
  P.body.dataset.snNo = "1";
  const b = P.body;
  b.appendChild(E("p", "text-align:center;margin:4px 0 0", SR ? "Düğmeye bas ve olayı anlat. Bitince tekrar bas." : "Bu telefonda ses tanıma bulunamadı. Aşağıdaki kutuya dokunup klavyedeki 🎤 düğmesiyle konuşabilirsin.")).className = "na-mute";
  const big = E("button", "", "🎙️"); big.type = "button"; big.className = "sn-big"; big.setAttribute("aria-label", "Konuşmaya başla");
  b.appendChild(big);
  const stt = E("div", "text-align:center;font-weight:700;min-height:22px;margin-bottom:10px", ""); b.appendChild(stt);
  const card = E("div"); card.className = "na-card"; b.appendChild(card);
  const ta = E("textarea", U.IS + ";min-height:130px;resize:vertical"); ta.maxLength = 500; ta.placeholder = "Konuştukların burada yazıya dönüşür. Düzeltebilirsin.";
  card.appendChild(ta);
  const ch = E("div"); ch.className = "na-chips"; ch.style.marginTop = "8px"; card.appendChild(ch);
  TAGS.forEach((t) => {
    const c = E("button", "", t); c.type = "button"; c.className = "na-chip";
    c.onclick = () => { let v = ta.value.trimStart(); TAGS.forEach((x) => { if (v.indexOf(x) === 0) v = v.slice(x.length).trimStart(); }); ta.value = t + " " + v; keep(); };
    ch.appendChild(c);
  });
  // Taslak: yazılanlar telefonda saklanır, sayfa kapanıp açılsa da kaybolmaz
  const DR = "na_sesnot_taslak";
  try { ta.value = localStorage.getItem(DR) || ""; } catch (e) {}
  const keep = () => { try { if (ta.value.trim()) localStorage.setItem(DR, ta.value); else localStorage.removeItem(DR); } catch (e) {} };
  ta.addEventListener("input", keep);
  const ui = (on) => { big.classList.toggle("on", on); big.textContent = on ? "⏹️" : "🎙️"; stt.textContent = on ? "🔴 Dinliyorum…" : ta.value ? "Kaydetmeden önce yazıyı kontrol et." : ""; keep(); };
  big.onclick = () => listen(ta, ui);
  const sv = E("button", U.BS + ";width:100%;margin-top:10px", "📝 Deftere kaydet"); sv.type = "button"; sv.className = "na-pri";
  sv.onclick = () => {
    stop();
    const v = ta.value.trim();
    if (!v) { U.toast("Önce bir şey söyle ya da yaz."); return; }
    if (!window.NA_DEFTER_ADD) { U.toast("Nöbet defteri yüklenemedi. Yazın silinmedi, biraz sonra tekrar dene."); return; }
    const txt = "🎙️ " + v;
    try { window.NA_DEFTER_ADD(txt); } catch (e) {}
    // Gerçekten yazıldı mı? (telefonda yer kalmadıysa yazılamaz)
    if (!recent().some((n) => n.t === txt.slice(0, 500) && Date.now() - n.at < 60000)) { U.toast("⚠️ Deftere yazılamadı (telefonda yer kalmamış olabilir). Yazın silinmedi."); return; }
    ta.value = ""; keep(); stt.textContent = "✅ Kaydedildi. Aşağıda ve Nöbet defterinde görünür.";
    U.toast("📝 Deftere kaydedildi (" + new Date().toTimeString().slice(0, 5) + ").");
    drawRecent();
  };
  b.appendChild(sv);
  const cl = E("button", U.BS + ";width:100%;margin-top:8px", "🧹 Temizle"); cl.type = "button";
  cl.onclick = () => { stop(); ta.value = ""; keep(); stt.textContent = ""; };
  b.appendChild(cl);
  // Son kaydedilen sesli notlar (defterden)
  const rh = E("div", "", "🎙️ Son kaydedilen sesli notlar"); rh.className = "na-h"; b.appendChild(rh);
  const rl = E("div"); b.appendChild(rl);
  const drawRecent = () => {
    rl.textContent = "";
    const a = recent().filter((n) => n.t.indexOf("🎙️") === 0).slice(0, 5);
    if (!a.length) { rl.appendChild(E("p", "margin:0", "Henüz sesli not kaydedilmedi.")).className = "na-mute"; return; }
    a.forEach((n) => {
      const d = new Date(n.at), r = E("div"); r.className = "na-card"; r.style.marginBottom = "6px";
      r.appendChild(E("div", "font-size:12.5px;color:var(--mute,#8da0b6);margin-bottom:3px", d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + " · " + d.toTimeString().slice(0, 5)));
      r.appendChild(E("div", "font-size:15px;line-height:1.4;white-space:pre-wrap", n.t.replace(/^🎙️ /, "")));
      rl.appendChild(r);
    });
    const od = (window.NA_TOOLS || []).find((t) => t.id === "defter");
    if (od) { const ob = E("button", U.BS + ";width:100%", "📖 Nöbet defterini aç"); ob.type = "button"; ob.onclick = () => od.open(); rl.appendChild(ob); }
  };
  drawRecent();
  b.appendChild(E("p", "margin-top:12px", "Ses kaydı saklanmaz; yalnızca yazıya dönen metin deftere kaydedilir. Ses tanıma için internet gerekir. Defter, tutanak ve devir notu kutularının altında da 🎙️ Konuşarak yaz düğmesi var.")).className = "na-mute";
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "sesnot", o: 1.2, ic: "🎙️", n: "Sesli not", d: "Konuş, yazıya dönsün, deftere kaydet", open: openSes });
