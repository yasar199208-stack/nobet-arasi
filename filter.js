// Ek modüller: biri yüklenemezse (dosya yoksa) filtre yine de çalışır.
import("./legal.js?v=1").catch(() => {});
import("./hesap.js?v=4").catch(() => {});
import("./yazi.js?v=1").catch(() => {});
import("./video.js?v=1").catch(() => {});
import("./otoban.js?v=2").catch(() => {});
import("./belediye.js?v=2").catch(() => {});
import("./callguard.js?v=1").catch(() => {});
import("./renk.js?v=1").catch(() => {});
import("./medya.js?v=2").catch(() => {});
import("./ilan.js?v=3").catch(() => {});
import("./kurum.js?v=4").catch(() => {});
import("./vcall.js?v=8").catch(() => {});
import("./vcmask.js?v=4").catch(() => {});
import("./vardiya.js?v=2").catch(() => {});
import("./theme.js?v=2").catch(() => {});
import("./durum.js?v=2").catch(() => {});
import("./kidem.js?v=1").catch(() => {});
import("./bilgi.js?v=1").catch(() => {});
import("./sesoda.js?v=4").catch(() => {});
import("./duzen.js?v=6").catch(() => {});
import("./vardiya15.js?v=1").catch(() => {});
import("./davet.js?v=1").catch(() => {});
import("./kaydir.js?v=1").catch(() => {});
import("./boyut.js?v=1").catch(() => {});
import("./hizli.js?v=1").catch(() => {});
import("./baglanti.js?v=1").catch(() => {});
import("./araclar.js?v=5").catch(() => {});
import("./defter.js?v=3").catch(() => {});
import("./devriye.js?v=1").catch(() => {});
import("./hava.js?v=1").catch(() => {});
import("./gece.js?v=1").catch(() => {});
import("./rapor.js?v=1").catch(() => {});
import("./kilit.js?v=1").catch(() => {});
import("./belge.js?v=1").catch(() => {});
import("./sinav.js?v=1").catch(() => {});
import("./uyku.js?v=1").catch(() => {});
import("./su.js?v=1").catch(() => {});
import("./yedek.js?v=1").catch(() => {});
import("./ziyaret.js?v=1").catch(() => {});
import("./havabar.js?v=3").catch(() => {});
import("./menuduzen.js?v=1").catch(() => {});
import("./anaekran.js?v=1").catch(() => {});
import("./gorev.js?v=1").catch(() => {});
import("./sesnot.js?v=2").catch(() => {});
import("./tutanak.js?v=1").catch(() => {});
import("./vardiyakoru.js?v=1").catch(() => {});
import("./plan.js?v=1").catch(() => {});
import("./liste.js?v=1").catch(() => {});
import("./mesajmenu.js?v=1").catch(() => {});
import("./altbar.js?v=1").catch(() => {});
import("./menustil.js?v=1").catch(() => {});
import("./gorunum.js?v=2").catch(() => {});
import("./pusula.js?v=2").catch(() => {});
import("./ezan.js?v=4").catch(() => {});
import("./kayip.js?v=2").catch(() => {});
import("./iyiyim.js?v=1").catch(() => {});
import("./damga.js?v=1").catch(() => {});
import("./siren.js?v=1").catch(() => {});
import("./olay.js?v=1").catch(() => {});
import("./supheli.js?v=1").catch(() => {});
import("./sessizalarm.js?v=1").catch(() => {});
import("./anahtar.js?v=1").catch(() => {});
import("./nokta.js?v=1").catch(() => {});
import("./rehber.js?v=1").catch(() => {});
import("./tatbikat.js?v=1").catch(() => {});
import("./uyanik.js?v=1").catch(() => {});
import("./deprem.js?v=1").catch(() => {});
import("./ulasim.js?v=1").catch(() => {});

// Küfür filtresi: uygunsuz ifade içeren mesaj gönderilmeden önce engellenir.
const $ = (i) => document.getElementById(i);

// Tam eşleşen kelimeler (kısa köklerin yanlış alarm vermemesi için)
const EXACT = ["am", "amk", "aq", "amq", "sik", "sikim", "siktir", "got", "gotun", "gotu", "pic", "picler", "oc", "ibne", "ibneler",
  "gt", "gtu", "gtun", "gtn", "mk", "mq", "sg", "sktr", "skm", "skim", "skik", "sikm", "yrk", "yrrk", "orspu", "oruspu"];
// Kelimenin başı eşleşenler
const PREFIX = ["orospu", "yarrak", "yarak", "pezevenk", "siktir", "sikeyim", "sikerim", "sikik", "amcik", "amina", "aminako", "gotveren", "ibne", "anani", "kahpe", "pust", "gavat", "surtuk", "orspu", "oruspu", "gtveren", "sktir", "skerim", "skeyim"];

function norm(s) {
  let t = s.normalize("NFKC").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("tr");
  const map = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u", "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s" };
  t = t.replace(/[çğıöşüâîû013457@$]/g, (c) => map[c] || c);
  t = t.replace(/[^a-z]+/g, " ");
  t = t.replace(/([a-z])\1+/g, "$1");
  return t.trim();
}

export function isBad(text) {
  const words = norm(text).split(" ").filter(Boolean);
  // "a m k" gibi harf harf yazılanları da yakala
  const singles = words.filter((w) => w.length === 1);
  const glued = singles.length >= 3 ? singles.join("") : "";
  const all = glued ? words.concat([glued]) : words;
  return all.some((w) => EXACT.indexOf(w) >= 0 || PREFIX.some((p) => w.indexOf(p) === 0));
}

function toast(m) {
  const t = $("toast");
  if (!t) return;
  t.textContent = m; t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { t.hidden = true; }, 3200);
}

// Gönderim olayını sayfa kodundan önce yakala
document.addEventListener("submit", (e) => {
  if (!e.target || e.target.id !== "sf") return;
  const inp = $("in");
  if (inp && isBad(inp.value)) {
    e.preventDefault();
    e.stopImmediatePropagation();
    toast("Mesajında uygunsuz ifade var, gönderilmedi.");
  }
}, true);
