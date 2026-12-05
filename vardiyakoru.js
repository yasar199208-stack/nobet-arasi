// 🛡️ Vardiya koruması: kayıtlı vardiyalar, arkadaşlar, grup listesi ve rehber eşleşmeleri ikinci bir yere
// (telefonun IndexedDB deposuna) kopyalanır. Uygulama açılırken bunlar kaybolmuşsa kopyadan kendiliğinden geri yüklenir.
// Kullanıcı bir şeyi kendisi silerse (uygulama açıkken) kopyası da silinir; yani silinen şey geri gelmez.
// Ayrıca tarayıcıdan "verileri kalıcı sakla" izni istenir; telefonda yer azalınca veriler silinmesin.
const KEYS = ["na_vardiya_v1", "na_vardiya_grup_v1", "na_vardiya_tel", "na_vardiya_odalar", "na_vardiya_ad", "na_vardiya_maas", "na_telsiz_v1"];
const DBN = "na_koru", ST = "k", FLAG = "na_koru_geri";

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

// Vardiya kaydı "dolu" mu? (en az bir gün ya da bir arkadaş)
function full(k, v) {
  if (!v) return false;
  if (k !== "na_vardiya_v1") return v.length > 2;
  try { const x = JSON.parse(v); return !!x && ((x.days && Object.keys(x.days).length > 0) || (Array.isArray(x.fr) && x.fr.length > 0)); } catch (e) { return false; }
}

const seen = {};   // bu oturumda dolu gördüklerimiz
const last = {};   // kopyaya en son yazılan
function sync() {
  KEYS.forEach((k) => {
    const v = lget(k);
    if (full(k, v)) {
      seen[k] = true;
      if (last[k] !== v) { last[k] = v; idbPut(k, v).catch(() => {}); }
    } else if (seen[k]) {
      // Uygulama açıkken sen sildin: kopyayı da sil, geri gelmesin
      seen[k] = false; last[k] = null; idbDel(k).catch(() => {});
    }
  });
}

function toast(m) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = m; t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 4000);
}

async function start() {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
  let copy = {};
  try { copy = await idbAll(); } catch (e) { copy = {}; }
  // Açılışta kaybolmuş olanları kopyadan geri koy
  const back = [];
  KEYS.forEach((k) => {
    const v = lget(k), c = copy[k];
    if (!full(k, v) && full(k, c)) {
      try { localStorage.setItem(k, c); back.push(k); } catch (e) {}
    }
  });
  let once = false; try { once = sessionStorage.getItem(FLAG) === "1"; } catch (e) {}
  if (back.length && !once) {
    try { sessionStorage.setItem(FLAG, "1"); } catch (e) {}
    // Vardiya ekranı eski (boş) haliyle yüklendi; geri gelen verilerle yeniden aç
    location.reload();
    return;
  }
  try { if (once && sessionStorage.getItem(FLAG + "_m") !== "1") { sessionStorage.setItem(FLAG + "_m", "1"); setTimeout(() => toast("🛡️ Kayıtlı vardiyaların geri yüklendi."), 2500); } } catch (e) {}
  KEYS.forEach((k) => { last[k] = copy[k] || null; });
  sync();
  setInterval(sync, 3000);
  addEventListener("pagehide", sync);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") sync(); });
}
start();
