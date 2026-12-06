// 🎯 Gece tatbikatı: kısa olay senaryoları. "Otoparkta yangın alarmı çaldı, ilk ne yaparsın?"
// Seçeneklerden birini seçersin, doğrusu açıklamasıyla gelir; puanın birikir.
// "Nöbette ara ara sor" açıksa uygulama açıkken seçtiğin aralıkla ekranın altında soru belirir (uyanık tutar).
// Cevaplar genel güvenlik bilgisidir; kurumunun talimatları önceliklidir. Puan yalnızca bu telefonda saklanır.
const K = "na_tatbikat_v1";
const ld = () => { try { const v = JSON.parse(localStorage.getItem(K)); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } };
const sv = (v) => { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} };
// [id, senaryo, [seçenekler], doğru indeks, açıklama]
const Q = [
  ["y1", "🔥 Otoparkta yangın alarmı çaldı. İlk ne yaparsın?", ["Alarmı susturup bakmaya gidersin", "Yerini öğrenip kontrol eder, yangın varsa 112'yi arar ve tahliyeyi başlatırsın", "Yönetimi arayıp ne yapacağını sorarsın"], 1, "Alarm susturulmaz, önce gerçek mi bakılır. Yangın varsa hemen 112, sonra tahliye. Yönetime haber vermek önemli ama 112'den sonra gelir."],
  ["y2", "🔥 Elektrik panosundan duman çıkıyor. Elinde su dolu kova var. Ne yaparsın?", ["Suyu panoya dökersin", "Güvenliyse ana şalteri kapatır, CO₂ ya da kuru kimyevi tozlu tüple müdahale eder, 112'yi ararsın", "Kapıyı kapatıp beklersin"], 1, "Elektrik yangınına su dökülmez, çarpılma tehlikesi vardır. Önce akım kesilir, uygun tüp kullanılır."],
  ["y3", "🔥 Bina tahliye ediliyor. Bir sakin asansöre binmek istiyor. Ne dersin?", ["Hızlı olsun, binebilirsin", "Asansörü kullandırmaz, merdivene yönlendirirsin", "Önce sen binip denersin"], 1, "Yangında asansör durabilir, kuyuya duman dolabilir. Tahliye merdivenden yapılır."],
  ["y4", "🔥 Koridor dumanla doldu, çıkmanız gerekiyor. Nasıl ilerlersin?", ["Dik ve koşarak", "Eğilerek, ağzını ıslak bezle kapatıp duvarı takip ederek", "Nefesini tutup en hızlı yoldan"], 1, "Duman ve sıcak hava yukarıda toplanır. Eğilerek, ağız ve burnu kapatarak ilerlenir."],
  ["p1", "📦 Lobide sahipsiz, kablosu görünen bir çanta buldun. İlk ne yaparsın?", ["Açıp içine bakarsın", "Dışarı taşırsın", "Dokunmaz, çevreyi uzaklaştırır, paketten uzakta 112'yi ararsın"], 2, "Şüpheli pakete dokunulmaz, yeri değiştirilmez. Alan boşaltılır, telefon ve telsiz paketten uzakta kullanılır."],
  ["p2", "☎️ Telefonda biri 'binaya bomba koydum' diyor. Ne yaparsın?", ["Hemen kapatıp 112'yi ararsın", "Kapatmadan dinler, nerede, ne zaman gibi sorular sorar, sesini ve arka plan seslerini not alırsın", "Şaka diye güler geçersin"], 1, "Arayan ne kadar konuşursa o kadar bilgi edinilir. Görüşme bitince hemen 112 ve amir aranır."],
  ["k1", "🥊 Girişte iki kişi kavga ediyor, birinde bıçak görüyorsun. Ne yaparsın?", ["Hemen araya girip bıçağı alırsın", "Güvenli mesafede kalır, 112'yi arar, çevredekileri uzaklaştırır, eşkâl not alırsın", "Görmezden gelirsin"], 1, "Silah varsa yaklaşılmaz; kendini ve başkalarını gereksiz tehlikeye atmamak önceliktir. Kolluk çağrılır, olay izlenip not alınır."],
  ["k2", "🦹 Hırsızlık olmuş, şüpheli kaçtı. Olay yerine ne yaparsın?", ["Dağınıklığı toplarsın", "Kimseyi sokmaz, hiçbir şeye dokunmaz, kameraları saklar, kolluğu beklersin", "Mağdurun kendi eşyasını almasına izin verirsin"], 1, "Olay yeri korunur; parmak izi ve diğer izler kaybolmasın. Kamera kayıtları silinmeden saklanır."],
  ["k3", "🚗 Gece 03:00'te aynı araç siteyi üçüncü kez dolaşıyor. Ne yaparsın?", ["Aracın önüne atlayıp durdurursun", "Plakayı, rengi, saati ve yönü not alır, ekibe şüpheli uyarısı verirsin", "Bir şey yapmazsın"], 1, "Plaka, eşkâl, saat, yön yazılır; arkadaşlar uyarılır. Tehlike varsa 112 aranır. Görevli kendini tehlikeye atmaz."],
  ["k4", "🪪 Kendini 'elektrik idaresinden' diye tanıtan biri teknik odaya girmek istiyor, kimlik göstermiyor. Ne yaparsın?", ["Alelacele içeri alırsın", "Kimlik ve iş emrini ister, yönetimi arayıp teyit eder, teyitsiz içeri almazsın", "Kapıyı açık bırakıp yanından ayrılırsın"], 1, "Sahte görevli dolandırıcılığı yaygın. Kimlik ve iş emri istenir, yönetim ya da kurumla teyit edilir, giriş kaydı yazılır."],
  ["k5", "🚪 Bir sakin 'arkadaşım hemen gelecek, kapıyı açık bırak' diyor. Ne yaparsın?", ["Kapıyı açık bırakırsın", "Kapıyı kapalı tutar, misafir gelince kaydını alıp içeri alırsın", "Kapıdaki kilidi sökersin"], 1, "Giriş kontrolü güvenliğin temelidir. Açık bırakılan kapıdan herkes girebilir."],
  ["s1", "🚑 Biri yere yığıldı, seslenince cevap vermiyor, nefes almıyor. Ne yaparsın?", ["Su serpip uyandırmaya çalışırsın", "112'yi arayıp hoparlöre alır, hemen kalp masajına başlarsın", "Oturtmaya çalışırsın"], 1, "Bilinci kapalı ve nefes almıyorsa her saniye önemli: 112 aranır, göğsün ortasına dakikada 100-120 hızla bası yapılır. Varsa OED getirilir."],
  ["s2", "🩸 Birinin kolundan çok kan geliyor. İlk ne yaparsın?", ["Yarayı suyla yıkarsın", "Temiz bezle yaranın üstüne sıkıca bastırır, 112'yi ararsın", "Kolunu aşağı sarkıtırsın"], 1, "Ciddi kanamada ilk iş doğrudan baskıdır. Bez kanla dolarsa kaldırılmaz, üstüne yenisi konur."],
  ["s3", "⚡ Biri kablodan çarpıldı, hâlâ kabloya temas ediyor. Ne yaparsın?", ["Hemen koluna tutup çekersin", "Önce akımı keser ya da kuru tahta gibi yalıtkan bir şeyle uzaklaştırır, sonra 112'yi ararsın", "Su döküp soğutursun"], 1, "Akım kesilmeden dokunan kişi de çarpılır. Önce kendi güvenliğin."],
  ["s4", "🫨 Biri sara nöbeti geçiriyor, yerde kasılıyor. Ne yaparsın?", ["Ağzına bir şey sokarsın", "Çevresindeki sert eşyaları uzaklaştırır, başını korur, zorla tutmaz, süreyi tutarsın", "Kasılmayı durdurmak için sıkıca tutarsın"], 1, "Ağza bir şey sokulmaz, zorla tutulmaz. Nöbet 5 dakikadan uzun sürerse ya da yaralanma varsa 112 aranır."],
  ["s5", "🍬 Yemek yerken biri boğazını tutuyor, konuşamıyor, öksüremiyor. Ne yaparsın?", ["Su içirirsin", "Öne eğip kürek kemiklerinin arasına 5 kez vurur, olmazsa karın bastırma (Heimlich) yaparsın", "Sırtüstü yatırırsın"], 1, "Tam tıkanmada su verilmez. Sırta vurma ve karın bastırma sırayla uygulanır; bilinci kaybolursa 112 ve kalp masajı."],
  ["g1", "💨 Kazan dairesine girince yoğun gaz kokusu aldın. Ne yaparsın?", ["Işığı yakıp kaçağı ararsın", "Elektriğe dokunmadan pencereleri açar, vanayı kapatır, alanı boşaltır, dışarıda 187'yi ararsın", "Kokuyu çakmakla test edersin"], 1, "Bir kıvılcım bile patlamaya yol açabilir. Işık düğmesi, priz, telefon gaz olan yerde kullanılmaz."],
  ["d1", "🌍 Nöbetteyken deprem başladı. O an ne yaparsın?", ["Hemen dışarı koşarsın", "Çök, kapan, tutun; sarsıntı bitince güvenli şekilde tahliye edersin", "Asansörle aşağı inersin"], 1, "Sarsıntı sırasında koşmak yaralanmaya yol açar. Sarsıntı bitince merdivenden tahliye edilir, gaz ve elektrik kontrol edilir."],
  ["d2", "🛗 Elektrik kesildi, asansörde mahsur kalan var. Ne yaparsın?", ["Kapıyı levyeyle zorla açarsın", "İçerdekiyle konuşup sakinleştirir, asansör firmasını arar, sağlık sorunu varsa 112'ye bildirirsin", "Çıkıp gidersin"], 1, "Asansör kapısını eğitimsiz zorlamak çok tehlikelidir. Firma ya da itfaiye kurtarır; bu sırada içerdekiyle iletişim sürer."],
  ["u1", "👶 Alışveriş merkezinde bir anne 'çocuğum kayboldu' diyor. Ne yaparsın?", ["Anneye anons yapmasını söylersin", "Çocuğun eşkâlini alır, hemen çıkışları kapattırır, ekibe kayıp anonsu verirsin", "Yarım saat bekleyip bakarsın"], 1, "İlk dakikalar çok önemli. Eşkâl alınır, çıkışlar kontrol altına alınır, tüm ekibe duyurulur."],
  ["u2", "📵 Gece yalnızken biri seni tehdit ediyor, telefonla aramak durumu kızıştırabilir. Ne yaparsın?", ["Bağırarak tartışırsın", "Sakin kalıp mesafeni korur, fark ettirmeden sessiz alarm gönderirsin", "Silahını gösterip korkutursun"], 1, "Gerginliği düşürmek ve yardımı sessizce çağırmak çoğu zaman en güvenli yoldur. Fırsat bulunca 112."],
  ["h1", "⚖️ Bir kişi seni itip bina girişine zorla girmeye çalışıyor. Kuvvet kullanırken neye dikkat edersin?", ["İstediğin kadar sert davranabilirsin", "Kuvveti kademeli ve orantılı kullanır, durum bitince bırakır, kolluğa haber verirsin", "Hiçbir şey yapamazsın"], 1, "5188 sayılı kanuna göre özel güvenlik görevlisi zor kullanırken orantılı ve kademeli davranmak zorundadır; olay tutanakla belgelenir."],
  ["h2", "⚖️ Suçüstü yakaladığın hırsızı ne yaparsın?", ["Kulübede saatlerce tutarsın", "Kaçmasını önler, hemen kolluğu çağırıp teslim eder, tutanak tutarsın", "Kimliğini alıp bırakırsın"], 1, "Özel güvenlik görevlisi yakaladığı kişiyi gecikmeden kolluğa teslim eder. Uzun süre alıkoymak suç olabilir."],
  ["h3", "📝 Nöbette bir olay oldu, her şey bitti. En son ne yaparsın?", ["Unutmadan hemen olay tutanağı ve deftere kayıt", "Sabah anlatırsın", "Hiçbir şey, bitti"], 0, "Saatleriyle tutanak ve defter kaydı, hem sonraki işlemler hem de senin korunman için şarttır."]
];

const st = document.createElement("style");
st.textContent =
  ".tb-sc{display:flex;gap:10px;margin-bottom:12px}.tb-sc div{flex:1;padding:12px;border-radius:14px;background:rgba(127,150,180,.1);text-align:center}.tb-sc b{display:block;font-size:24px}.tb-sc span{font-size:12.5px;color:var(--mute,#8da0b6)}" +
  ".tb-q{padding:16px;border-radius:18px;background:linear-gradient(150deg,rgba(66,133,244,.18),rgba(66,133,244,.05));border:1px solid rgba(66,133,244,.35);font-size:17px;font-weight:800;line-height:1.4;margin-bottom:12px}" +
  ".tb-o{display:block;width:100%;text-align:left;border:1px solid var(--line,#333);background:transparent;color:inherit;font:inherit;font-size:15.5px;line-height:1.4;border-radius:14px;padding:13px 14px;margin-bottom:8px}" +
  ".tb-o.ok{background:rgba(46,160,90,.2);border-color:#2ea05a;font-weight:700}.tb-o.no{background:rgba(229,57,53,.16);border-color:#e53935}" +
  ".tb-ex{padding:12px 14px;border-radius:14px;background:rgba(127,150,180,.1);font-size:14.5px;line-height:1.5;margin:4px 0 10px}.tb-ex b{display:block;margin-bottom:4px}" +
  ".tb-pop{position:fixed;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:2147480200;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,#1565c0,#1e88e5);color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.45);font-weight:800;font-size:14.5px;cursor:pointer}" +
  ".tb-pop span{flex:1}.tb-pop button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:10px;padding:6px 10px;font-weight:800}";
document.head.appendChild(st);

function pick() {
  const s = ld(), seen = Array.isArray(s.seen) ? s.seen : [];
  let pool = Q.filter((q) => seen.indexOf(q[0]) < 0);
  if (!pool.length) { s.seen = []; sv(s); pool = Q.slice(); }
  return pool[Math.floor(Math.random() * pool.length)];
}

let pg = null;
function openTb(q) {
  const U = window.NA_UI;
  if (!U) return;
  if (pg) { ask(q || pick()); return; }
  pg = U.page("🎯 Gece tatbikatı", () => { pg = null; });
  ask(q || pick());
}
function ask(q) {
  const U = window.NA_UI, { E, BS } = U, b = pg.body, s = ld();
  b.textContent = "";
  const sc = E("div"); sc.className = "tb-sc";
  const box = (v, t) => { const d = E("div"); d.appendChild(E("b", "", v)); d.appendChild(E("span", "", t)); sc.appendChild(d); };
  box(String(s.ok || 0), "doğru"); box(String(s.n || 0), "soru"); box((s.n ? Math.round((s.ok || 0) * 100 / s.n) : 0) + "%", "başarı");
  b.appendChild(sc);
  b.appendChild(E("div", "", q[1])).className = "tb-q";
  let done = false;
  // Seçeneklerin yerini her seferinde karıştır (doğru cevap hep aynı harfte olmasın)
  const ord = q[2].map((_, i) => i).sort(() => Math.random() - 0.5), right = ord.indexOf(q[3]);
  const opts = ord.map((k) => q[2][k]).map((o, i) => {
    const x = E("button", "", String.fromCharCode(65 + i) + ") " + o); x.type = "button"; x.className = "tb-o";
    x.onclick = () => {
      if (done) return; done = true;
      const S = ld(); S.n = (S.n || 0) + 1; if (i === right) S.ok = (S.ok || 0) + 1;
      S.seen = (Array.isArray(S.seen) ? S.seen : []).concat([q[0]]).slice(-Q.length); sv(S);
      sc.children[0].firstChild.textContent = String(S.ok || 0); sc.children[1].firstChild.textContent = String(S.n); sc.children[2].firstChild.textContent = Math.round((S.ok || 0) * 100 / S.n) + "%";
      opts.forEach((y, j) => { if (j === right) y.classList.add("ok"); else if (j === i) y.classList.add("no"); });
      const ex = E("div"); ex.className = "tb-ex"; ex.appendChild(E("b", "", i === right ? "✅ Doğru!" : "❌ Doğrusu: " + String.fromCharCode(65 + right)));
      ex.appendChild(document.createTextNode(q[4])); b.appendChild(ex);
      try { navigator.vibrate && navigator.vibrate(i === right ? 40 : [60, 60, 60]); } catch (e) {}
      const nx = E("button", BS + ";width:100%;padding:13px!important;font-weight:800!important", "➡️ Sonraki soru"); nx.type = "button"; nx.className = "na-pri";
      nx.onclick = () => ask(pick()); b.appendChild(nx);
      settings(b);
    };
    b.appendChild(x); return x;
  });
  settings(b);
}
function settings(b) {
  const U = window.NA_UI, { E } = U, s = ld();
  b.querySelectorAll(".tb-set").forEach((x) => x.remove());
  const w = E("div"); w.className = "tb-set"; w.style.marginTop = "18px";
  const r = E("div", "display:flex;align-items:center;gap:10px");
  r.appendChild(E("span", "flex:1;font-size:15px;font-weight:700", "⏰ Nöbette ara ara sor"));
  r.appendChild(U.sw(!!s.auto, (on) => { const S = ld(); S.auto = on; S.next = on ? Date.now() + (S.iv || 90) * 60000 : 0; sv(S); settings(b); }));
  w.appendChild(r);
  if (s.auto) {
    const ch = E("div", "margin-top:8px"); ch.className = "na-chips";
    [45, 90, 120].forEach((m) => { const c = E("button", "", m < 60 ? m + " dk'da bir" : (m / 60) + " saatte bir"); c.type = "button"; c.className = "na-chip"; if ((s.iv || 90) === m) { c.style.borderColor = "var(--lamp,#f0c24b)"; c.style.fontWeight = "800"; } c.onclick = () => { const S = ld(); S.iv = m; S.next = Date.now() + m * 60000; sv(S); settings(b); }; ch.appendChild(c); });
    w.appendChild(ch);
  }
  const p = E("p", "margin-top:10px"); p.className = "na-mute";
  p.textContent = "Açıkken uygulama açık olduğu sürece seçtiğin aralıkla ekranın altında soru belirir. Cevaplar genel bilgidir; kurumunun talimatları önceliklidir.";
  w.appendChild(p);
  b.appendChild(w);
}

// Ara ara soru (uygulama açıkken)
let pop = null;
setInterval(() => {
  const s = ld();
  if (!s.auto || !s.next || Date.now() < s.next || pop || pg || document.hidden) return;
  if (document.querySelector(".na-ov")) return; // başka bir araç açıkken bölme
  s.next = Date.now() + (s.iv || 90) * 60000; sv(s);
  const q = pick();
  pop = document.createElement("div"); pop.className = "tb-pop";
  const sp = document.createElement("span"); sp.textContent = "🎯 Tatbikat: " + q[1].replace(/^\S+\s/, "").slice(0, 70) + "…"; pop.appendChild(sp);
  const x = document.createElement("button"); x.type = "button"; x.textContent = "Sonra";
  x.onclick = (e) => { e.stopPropagation(); pop.remove(); pop = null; };
  pop.appendChild(x);
  pop.onclick = () => { pop.remove(); pop = null; openTb(q); };
  document.body.appendChild(pop);
  try { navigator.vibrate && navigator.vibrate(120); } catch (e) {}
  setTimeout(() => { if (pop) { pop.remove(); pop = null; } }, 5 * 60000);
}, 30000);

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "tatbikat", o: 3.1, ic: "🎯", n: "Gece tatbikatı", d: "Olay senaryosu: ne yapardın?", open: () => openTb(),
  status: () => { const s = ld(); return s.n ? "✅ " + (s.ok || 0) + "/" + s.n + (s.auto ? " · ⏰ açık" : "") : (s.auto ? "⏰ açık" : ""); } });
