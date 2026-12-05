// 🛡️ Vardiya koruması (2. sürüm): kayıtlı vardiyalar, arkadaşlar, grup listesi ve rehber eşleşmeleri iki yere yedeklenir:
//   1) telefonun ayrı deposuna (IndexedDB),
//   2) hesabına bağlı buluta (Firebase, yalnızca sen okuyabilirsin).
// Uygulama açılırken vardiyan boşsa önce telefondaki, o da yoksa buluttaki yedekten kendiliğinden geri yüklenir.
// Telefon temizleme uygulaması verileri silse, uygulamayı silip yeniden kursan ya da başka telefondan girsen bile vardiya geri gelir.
// Vardiyayı sen bilerek silersen (Ayarlar → "Tüm vardiya verilerini sil") yedekler de silinir, geri gelmez.
import { getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const KEYS = ["na_vardiya_v1", "na_vardiya_grup_v1", "na_vardiya_tel", "na_vardiya_odalar", "na_vardiya_ad", "na_vardiya_maas", "na_telsiz_v1"];
const CLOUD = ["na_vardiya_v1", "na_vardiya_tel", "na_vardiya_odalar", "na_vardiya_ad", "na_vardiya_maas", "na_telsiz_v1"]; // büyük grup listesi buluta gitmez
const MAIN = "na_vardiya_v1", DBN = "na_koru", ST = "k", FLAG = "na_koru_geri";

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

// Kayıt "dolu" mu? (vardiyada en az bir gün ya da bir arkadaş)
function full(k, v) {
  if (!v) return false;
  if (k !== MAIN) return v.length > 2;
  try { const x = JSON.parse(v); return !!x && ((x.days && Object.keys(x.days).length > 0) || (Array.isArray(x.fr) && x.fr.length > 0)); } catch (e) { return false; }
}

function toast(m) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = m; t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 4000);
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
let cloudDirty = false, cloudTimer = 0, uid = "";
function cloudSave() {
  if (!uid || !getApps().length) return;
  const o = {};
  CLOUD.forEach((k) => { const v = lget(k); if (full(k, v)) o[k] = v; });
  if (!full(MAIN, o[MAIN])) return; // boş vardiya buluta yazılmaz (eski yedeği ezmesin)
  const js = JSON.stringify(o);
  if (js.length > 480000) return;
  setDoc(doc(getFirestore(), "vbackup", uid), { d: js, at: serverTimestamp() }).then(() => { cloudDirty = false; }).catch(() => {});
}
function cloudWipe() {
  if (!uid || !getApps().length) return;
  setDoc(doc(getFirestore(), "vbackup", uid), { d: "{}", at: serverTimestamp() }).catch(() => {});
}
function sync() {
  let changed = false;
  KEYS.forEach((k) => {
    const v = lget(k);
    if (full(k, v)) {
      seen[k] = true;
      if (last[k] !== v) { last[k] = v; idbPut(k, v).catch(() => {}); if (CLOUD.indexOf(k) >= 0) changed = true; }
    } else if (seen[k]) {
      seen[k] = false;
      if (k !== MAIN) { last[k] = null; idbDel(k).catch(() => {}); changed = true; }
      else if (Date.now() - wipeAt < 15000) {
        // Bilerek "Tüm vardiya verilerini sil" dendi: bütün yedekleri sil
        last[k] = null; idbDel(k).catch(() => {}); cloudWipe();
      }
      // Bilerek silme değilse yedeklere dokunma: bir dahaki açılışta geri gelir
    }
  });
  if (changed) { cloudDirty = true; clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudSave, 8000); }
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
  // Yeniden yüklemeden sonra mesaj
  try { const m = sessionStorage.getItem(FLAG + "_m"); if (m) { sessionStorage.removeItem(FLAG + "_m"); setTimeout(() => toast(m === "c" ? "☁️ Vardiyaların buluttaki yedekten geri yüklendi." : "🛡️ Kayıtlı vardiyaların geri yüklendi."), 2500); } } catch (e) {}
  let copy = {};
  try { copy = await idbAll(); } catch (e) { copy = {}; }
  // 1) Telefondaki yedekten geri koy
  const back = [];
  KEYS.forEach((k) => {
    const v = lget(k), c = copy[k];
    if (!full(k, v) && full(k, c)) { try { localStorage.setItem(k, c); back.push(k); } catch (e) {} }
  });
  if (back.indexOf(MAIN) >= 0 && reloadOnce("i")) return;
  KEYS.forEach((k) => { last[k] = copy[k] || null; });
  sync();
  setInterval(sync, 3000);
  addEventListener("pagehide", () => { sync(); if (cloudDirty) cloudSave(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { sync(); if (cloudDirty) cloudSave(); } });
  // 2) Buluttaki yedek
  const u = await whenUser();
  if (!u) return;
  uid = u.uid;
  if (!full(MAIN, lget(MAIN))) {
    try {
      const s = await getDoc(doc(getFirestore(), "vbackup", uid));
      const o = s.exists() ? JSON.parse(s.data().d || "{}") : {};
      if (full(MAIN, o[MAIN])) {
        CLOUD.forEach((k) => { if (!full(k, lget(k)) && full(k, o[k])) { try { localStorage.setItem(k, o[k]); } catch (e) {} } });
        if (reloadOnce("c")) return;
      }
    } catch (e) {}
  } else if (cloudDirty || !last.__c) {
    // İlk açılışta buluta bir kere yedekle
    last.__c = 1; cloudSave();
  }
}
start();
