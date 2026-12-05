// 🛡️ Veri koruması (3. sürüm): vardiya takvimi ve nöbet araçlarındaki kayıtlar iki yere yedeklenir:
//   1) telefonun ayrı deposuna (IndexedDB),
//   2) hesabına bağlı buluta (Firebase, yalnızca sen okuyabilirsin).
// Uygulama açılırken bir kayıt boşsa önce telefondaki, o da yoksa buluttaki yedekten kendiliğinden geri yüklenir.
// Telefon temizleme uygulaması verileri silse, uygulamayı silip yeniden kursan ya da başka telefondan girsen bile geri gelir.
// Yedeklenenler: vardiya takvimi ve arkadaşları, telsiz notları, nöbet defteri (fotoğraflar hariç), görev listesi,
// devir teslim, tutanaklar, belgeler, hızlı yanıtlar, görev kodun, Müzik'teki kayıtlı YouTube kanalların (⭐ Kanallarım). (Giriş-çıkış kaydı başkalarının bilgisi olduğu için yalnızca telefonda yedeklenir.)
// Vardiyayı bilerek silersen (Ayarlar → "Tüm vardiya verilerini sil") yedeği de silinir. Bir aracın kayıtlarını
// uygulama açıkken silersen o aracın yedeği de güncellenir.
import { getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const MAIN = "na_vardiya_v1";
// Buluta gidenler, önem sırasıyla (yer yetmezse sondakiler bırakılır)
const CLOUD = [MAIN, "na_defter_v1", "na_gorev_v1", "na_devir_v1", "na_tutanak_v1", "na_tutanak_ben", "na_belge_v1", "na_plan_benim",
  "na_vardiya_ad", "na_vardiya_tel", "na_vardiya_odalar", "na_vardiya_maas", "na_telsiz_v1", "na_hizli_v1", "na_medya_kanal"];
const KEYS = CLOUD.concat(["na_vardiya_grup_v1", "na_ziyaret_v1"]); // büyük grup listesi ve ziyaretçi kaydı (başkalarının bilgileri) yalnızca telefonda yedeklenir
const DBN = "na_koru", ST = "k", FLAG = "na_koru_geri", MAXC = 480000;

function db() {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open(DBN, 1);
      r.onupgradeneeded = () => { r.result.createObjectStore(ST); };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
}
function tx(mode, fn) {
  return db().then((d) => new Promise((res, rej) => {
    const t = d.transaction(ST, mode), s = t.objectStore(ST), out = fn(s);
    t.oncomplete = () => { d.close(); res(out && out.result); };
    t.onerror = () => { d.close(); rej(t.error); };
  }));
}
const idbAll = () => db().then((d) => new Promise((res) => {
  const o = {}, t = d.transaction(ST, "readonly"), c = t.objectStore(ST).openCursor();
  c.onsuccess = () => { const x = c.result; if (x) { o[x.key] = x.value; x.continue(); } };
  t.oncomplete = () => { d.close(); res(o); };
  t.onerror = () => { d.close(); res(o); };
}));
const idbPut = (k, v) => tx("readwrite", (s) => s.put(v, k));
const idbDel = (k) => tx("readwrite", (s) => s.delete(k));
const lget = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

// Kayıt "dolu" mu? (vardiyada en az bir gün ya da bir arkadaş; diğerlerinde boş liste değil)
function full(k, v) {
  if (!v) return false;
  if (k !== MAIN) return v.length > 2;
  try { const x = JSON.parse(v); return !!x && ((x.days && Object.keys(x.days).length > 0) || (Array.isArray(x.fr) && x.fr.length > 0)); } catch (e) { return false; }
}

function toast(m) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = m; t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 4500);
}

// Firebase kullanıcısını bekle (en fazla 15 sn)
function whenUser() {
  return new Promise((res) => {
    let done = false;
    const fin = (u) => { if (!done) { done = true; res(u || null); } };
    setTimeout(() => fin(null), 15000);
    const go = () => {
      if (!getApps().length) { if (!done) setTimeout(go, 300); return; }
      try { const off = onAuthStateChanged(getAuth(), (u) => { if (u) { fin(u); try { off(); } catch (e) {} } }); } catch (e) { fin(null); }
    };
    go();
  });
}

// Bilerek silme: "Tüm vardiya verilerini sil" ikinci dokunuşu
let wipeAt = 0;
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("button") : null;
  if (b && /Emin misin\? Tekrar dokun/.test(b.textContent || "")) wipeAt = Date.now();
}, true);

const seen = {}, last = {};
let cloud = null;          // buluttaki son yedek (açılışta okunur); okunmadan buluta yazılmaz
let cloudDirty = false, cloudTimer = 0, uid = "";
function cloudSave() {
  if (!uid || !cloud || !getApps().length) return;
  const o = {};
  CLOUD.forEach((k) => { if (cloud[k]) o[k] = cloud[k]; });
  // Yer yetmezse en az önemli olanları bırak (vardiya hep kalır)
  let js = JSON.stringify(o);
  for (let i = CLOUD.length - 1; js.length > MAXC && i > 0; i--) { delete o[CLOUD[i]]; js = JSON.stringify(o); }
  if (js.length > MAXC) return;
  setDoc(doc(getFirestore(), "vbackup", uid), { d: js, at: serverTimestamp() }).then(() => { cloudDirty = false; }).catch(() => {});
}
function later() { cloudDirty = true; clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudSave, 8000); }
function sync() {
  KEYS.forEach((k) => {
    const v = lget(k), inCloud = CLOUD.indexOf(k) >= 0;
    if (full(k, v)) {
      seen[k] = true;
      if (last[k] !== v) { last[k] = v; idbPut(k, v).catch(() => {}); }
      if (inCloud && cloud && cloud[k] !== v) { cloud[k] = v; later(); }
    } else if (seen[k]) {
      seen[k] = false;
      if (k !== MAIN) {
        // Uygulama açıkken sen sildin: yedekleri de sil, geri gelmesin
        last[k] = null; idbDel(k).catch(() => {});
        if (inCloud && cloud && cloud[k]) { delete cloud[k]; later(); }
      } else if (Date.now() - wipeAt < 15000) {
        // Bilerek "Tüm vardiya verilerini sil" dendi
        last[k] = null; idbDel(k).catch(() => {});
        if (cloud) { delete cloud[k]; later(); }
      }
      // Vardiya bilerek silinmediyse yedeklere dokunma: bir dahaki açılışta geri gelir
    }
  });
}

function reloadOnce(msgKey) {
  let once = false; try { once = sessionStorage.getItem(FLAG) === "1"; } catch (e) {}
  if (once) return false;
  try { sessionStorage.setItem(FLAG, "1"); sessionStorage.setItem(FLAG + "_m", msgKey); } catch (e) {}
  location.reload();
  return true;
}

async function start() {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
  try { const m = sessionStorage.getItem(FLAG + "_m"); if (m) { sessionStorage.removeItem(FLAG + "_m"); setTimeout(() => toast(m === "c" ? "☁️ Kayıtların buluttaki yedekten geri yüklendi." : "🛡️ Kayıtların yedekten geri yüklendi."), 2500); } } catch (e) {}
  let copy = {};
  try { copy = await idbAll(); } catch (e) { copy = {}; }
  // 1) Telefondaki yedekten geri koy
  let back = 0;
  KEYS.forEach((k) => {
    const v = lget(k), c = copy[k];
    if (!full(k, v) && full(k, c)) { try { localStorage.setItem(k, c); back++; } catch (e) {} }
  });
  if (back && reloadOnce("i")) return;
  KEYS.forEach((k) => { last[k] = copy[k] || null; });
  sync();
  setInterval(sync, 3000);
  addEventListener("pagehide", () => { sync(); if (cloudDirty) cloudSave(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { sync(); if (cloudDirty) cloudSave(); } });
  // 2) Buluttaki yedek: oku, eksikleri geri koy, sonra güncel hâlini yaz
  const u = await whenUser();
  if (!u) return;
  uid = u.uid;
  let o = {};
  try {
    const s = await getDoc(doc(getFirestore(), "vbackup", uid));
    o = s.exists() ? JSON.parse(s.data().d || "{}") || {} : {};
  } catch (e) { return; } // okunamadıysa (internet yok) buluta hiç yazma
  let got = 0;
  CLOUD.forEach((k) => { if (!full(k, lget(k)) && full(k, o[k])) { try { localStorage.setItem(k, o[k]); got++; } catch (e) {} } });
  if (got && reloadOnce("c")) return;
  cloud = {};
  CLOUD.forEach((k) => { if (full(k, o[k])) cloud[k] = o[k]; });
  sync();
  // Telefonda dolu olup bulutta olmayan/farklı olan varsa ilk yedeği al
  if (CLOUD.some((k) => full(k, lget(k)) && cloud[k] !== lget(k))) { CLOUD.forEach((k) => { const v = lget(k); if (full(k, v)) cloud[k] = v; }); cloudSave(); }
}
start();
