// 🎓 Sınav hazırlık testi (🧰 Nöbet araçları içinde): özel güvenlik temel konularında çoktan seçmeli sorular.
// Her test 10 rastgele soru; yanlışlar kaydedilir ve "Yanlışlarımı tekrar et" ile yeniden sorulur. Sorular genel bilgi içindir,
// resmî sınav sorusu değildir; güncel mevzuat için eğitim kurumuna ve resmî kaynaklara bak. Sonuçlar bu telefonda saklanır.
const QK = "na_sinav_v1";
const ld = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const E = (t, s, x) => { const e = document.createElement(t); if (s) e.style.cssText = s; if (x != null) e.textContent = x; return e; };

// [id, konu, soru, [şıklar], doğru şık sırası, açıklama]
const Q = [
  ["m1", "Mevzuat", "Türkiye'de özel güvenlik hizmetlerini düzenleyen temel kanun hangisidir?", ["5188 sayılı Kanun", "2559 sayılı Kanun", "5271 sayılı Kanun", "3713 sayılı Kanun"], 0, "Özel güvenlik hizmetleri 5188 sayılı Özel Güvenlik Hizmetlerine Dair Kanun ile düzenlenir."],
  ["m2", "Mevzuat", "Özel güvenlik görevlisi yetkilerini nerede kullanabilir?", ["Yalnızca görev alanında", "Türkiye'nin her yerinde", "Sadece mesai dışında", "Polisle birlikte her yerde"], 0, "Özel güvenlik görevlisinin yetkileri kural olarak görev alanıyla sınırlıdır."],
  ["m3", "Mevzuat", "Özel güvenlik görevlisinin yakaladığı kişiyle ilgili yapması gereken nedir?", ["Derhal genel kolluğa teslim etmek", "Mesai bitimine kadar tutmak", "Uyarıp serbest bırakmak zorunda", "Kendi ifadesini alıp dosyalamak"], 0, "Yakalanan kişi bekletilmeden genel kolluğa (polis/jandarma) teslim edilir."],
  ["m4", "Mevzuat", "Özel güvenlik kimlik kartı görev sırasında nasıl taşınmalıdır?", ["Görünür şekilde", "Cüzdanda saklı", "Araçta bırakılarak", "Taşınması gerekmez"], 0, "Kimlik kartı görev süresince görülebilecek şekilde taşınır."],
  ["m5", "Mevzuat", "Özel güvenlik kimlik kartının geçerlilik süresi genel olarak kaç yıldır?", ["5 yıl", "1 yıl", "10 yıl", "Süresiz"], 0, "Kimlik kartı 5 yıl geçerlidir; süre bitmeden yenileme eğitimi ve gerekli işlemler yapılmalıdır."],
  ["m6", "Mevzuat", "Aşağıdakilerden hangisi özel güvenlik görevlisinin yetkilerinden biri DEĞİLDİR?", ["Gözaltına alıp sorgulamak", "Kimlik sormak", "Görev alanına girenleri dedektörle aramak", "Suçüstü hâlinde yakalamak"], 0, "Gözaltı ve sorgu genel kolluğun ve adli makamların yetkisidir; özel güvenliğin böyle bir yetkisi yoktur."],
  ["m7", "Mevzuat", "Özel güvenlik görevlisi olabilmek için en az kaç yaşını doldurmak gerekir?", ["18", "16", "21", "25"], 0, "Görevli olabilmek için 18 yaşını doldurmuş olmak gerekir (diğer şartlarla birlikte)."],
  ["m8", "Mevzuat", "Suçüstü hâlinde bir kişiyi yakalama hakkı kimlere tanınmıştır?", ["Herkese", "Yalnızca polise", "Yalnızca savcıya", "Yalnızca jandarmaya"], 0, "Ceza Muhakemesi Kanunu'na göre suçüstü hâlinde herkes kişiyi geçici olarak yakalayabilir; sonra kolluğa haber verilir."],
  ["z1", "Zor kullanma", "Zor kullanma yetkisi kullanılırken uyulması gereken temel ilke hangisidir?", ["Orantılılık ve kademelilik", "Önce silah kullanma", "Uyarı yapmadan müdahale", "En sert yöntemle başlama"], 0, "Zor, direnci kıracak ölçüde, kademeli ve orantılı kullanılır."],
  ["z2", "Zor kullanma", "Meşru müdafaa hangi kanunda düzenlenmiştir?", ["Türk Ceza Kanunu", "Medeni Kanun", "Borçlar Kanunu", "İş Kanunu"], 0, "Meşru savunma Türk Ceza Kanunu'nda (TCK m.25) düzenlenmiştir."],
  ["z3", "Zor kullanma", "Direnç ortadan kalktıktan sonra zor kullanmaya devam etmek için ne söylenebilir?", ["Hukuka aykırıdır", "Serbesttir", "Amir izin verirse zorunludur", "Sadece gece serbesttir"], 0, "Direnç sona erince zor kullanma da sona ermelidir; devam etmek hukuka aykırıdır."],
  ["o1", "Olay yeri", "Bir suç olay yerine ilk ulaşan güvenlik görevlisinin öncelikli görevi nedir?", ["Yaralılara yardım edip olay yerini korumak", "Delilleri toplayıp kendisi incelemek", "Olay yerini temizlemek", "Herkesi içeri almak"], 0, "Önce can güvenliği sağlanır, sonra olay yeri kolluk gelene kadar korunur; delillere dokunulmaz."],
  ["o2", "Olay yeri", "Olay yerindeki delillerle ilgili doğru davranış hangisidir?", ["Dokunmamak, yerini değiştirmemek", "Toplayıp bir torbaya koymak", "Fotoğrafını çekip atmak", "Silip temizlemek"], 0, "Deliller kolluk ve uzmanlar gelene kadar olduğu gibi korunur."],
  ["o3", "Olay yeri", "Olay yerine kimlerin girmesine izin verilmelidir?", ["Yalnızca yetkili kolluk ve sağlık ekipleri", "Meraklı herkese", "Basın mensuplarına öncelikle", "İşyeri çalışanlarının hepsine"], 0, "Olay yeri meraklılardan ve yetkisiz kişilerden korunur; giriş yetkililerle sınırlanır."],
  ["y1", "Yangın", "Yangın üçgenini oluşturan üç unsur hangisidir?", ["Isı, yakıt (yanıcı madde), oksijen", "Su, toprak, hava", "Duman, alev, kül", "Isı, su, karbondioksit"], 0, "Yanma için ısı, yanıcı madde ve oksijen birlikte gerekir; biri ortadan kalkınca yangın söner."],
  ["y2", "Yangın", "Elektrik kaynaklı bir yangında ilk yapılması gereken nedir?", ["Elektriği kesmek", "Hemen su sıkmak", "Pencereleri açıp beklemek", "Kabloları elle çekmek"], 0, "Önce elektrik kesilir; enerjili ekipmana su sıkılmaz (çarpılma tehlikesi)."],
  ["y3", "Yangın", "A sınıfı yangın hangi maddelerin yanmasıdır?", ["Odun, kâğıt, kumaş gibi katılar", "Benzin gibi sıvılar", "Doğal gaz gibi gazlar", "Metaller"], 0, "A sınıfı: katı yanıcılar. B: sıvılar, C: gazlar, D: metaller, F: mutfak yağları."],
  ["y4", "Yangın", "Yangın söndürme cihazı kullanılırken nereye doğru sıkılır?", ["Alevin dibine (yanan maddeye)", "Alevin en üstüne", "Dumana doğru", "Tavana"], 0, "Söndürücü, rüzgârı arkaya alarak alevin dibine, yanan maddeye doğru sıkılır."],
  ["y5", "Yangın", "Dumanlı bir ortamdan çıkarken nasıl hareket edilmelidir?", ["Eğilerek, yere yakın", "Dik durarak koşarak", "Asansörü kullanarak", "Gözler kapalı geri geri"], 0, "Duman yükselir; yere yakın hava daha temizdir. Yangında asansör kullanılmaz."],
  ["i1", "İlk yardım", "Türkiye'de acil yardım için aranacak tek numara hangisidir?", ["112", "155", "110", "156"], 0, "112 Acil Çağrı Merkezi; ambulans, polis, jandarma ve itfaiye çağrılarını tek numarada toplar."],
  ["i2", "İlk yardım", "Yetişkinde temel yaşam desteğinde göğüs basısı ve suni solunum oranı nedir?", ["30 bası : 2 solunum", "15 : 1", "5 : 5", "50 : 2"], 0, "Yetişkinde 30 göğüs basısına 2 solunum uygulanır."],
  ["i3", "İlk yardım", "Göğüs basısı dakikada yaklaşık kaç kez yapılmalıdır?", ["100–120", "40–60", "150–180", "20–30"], 0, "Etkili göğüs basısı dakikada 100–120 hızında yapılır."],
  ["i4", "İlk yardım", "Olay yerinde ilk yardıma başlamadan önce yapılacak ilk iş nedir?", ["Kendi ve çevrenin güvenliğini sağlamak", "Yaralıyı hemen taşımak", "Yaralıya su içirmek", "Kalabalığı toplamak"], 0, "Önce olay yerinin güvenliği sağlanır; ilk yardımcı kendini tehlikeye atmaz."],
  ["i5", "İlk yardım", "Dış kanamada ilk uygulanacak yöntem hangisidir?", ["Yara üzerine doğrudan baskı", "Yarayı açık bırakmak", "Üzerine toz dökmek", "Yaralıyı yürütmek"], 0, "Temiz bir bezle yaranın üzerine doğrudan baskı uygulanır."],
  ["i6", "İlk yardım", "Bilinci kapalı ama solunumu olan yaralı nasıl pozisyonlanır?", ["Koma (yan yatış) pozisyonu", "Oturtulur", "Ayağa kaldırılır", "Yüzüstü, başı aşağıda"], 0, "Soluk yolunu açık tutmak için yan yatış (koma) pozisyonu verilir."],
  ["g1", "Görev", "Görev yerini habersiz terk etmek için ne söylenebilir?", ["Yapılmamalıdır, devir teslim yapılmalıdır", "Kısa süreliyse sorun olmaz", "Gece serbesttir", "Kamera varsa serbesttir"], 0, "Görev yeri devir teslim yapılmadan ve amire bilgi verilmeden terk edilmez."],
  ["g2", "Görev", "Nöbet devir tesliminde aşağıdakilerden hangisi yapılmalıdır?", ["Olaylar, anahtarlar ve ekipman durumu aktarılmalı", "Hiçbir şey söylenmeden çıkılmalı", "Sadece saat yazılmalı", "Devralan gelmeden gidilmeli"], 0, "Devirde olaylar, açık işler, anahtar ve ekipmanlar eksiksiz aktarılır; olay defteri okunur."],
  ["g3", "Görev", "Şüpheli sahipsiz bir paket görüldüğünde doğru davranış hangisidir?", ["Dokunmadan alanı boşaltıp yetkililere bildirmek", "Açıp içine bakmak", "Çöpe atmak", "Başka yere taşımak"], 0, "Şüpheli pakete dokunulmaz, çevre güvenli mesafede boşaltılır ve kolluğa (112) bildirilir."],
  ["g4", "Görev", "Telsiz konuşmalarında hangisine dikkat edilmelidir?", ["Kısa, açık ve gerektiği kadar konuşmak", "Uzun ve ayrıntılı sohbet", "Kişisel konular konuşmak", "Herkesin aynı anda konuşması"], 0, "Telsiz kısa, net ve sadece görevle ilgili kullanılır; kanal meşgul edilmez."],
  ["g5", "Görev", "Kimlik sorulan kişi kimlik göstermezse özel güvenlik görevlisinin yapabileceği nedir?", ["Görev alanına girişine izin vermemek", "Zorla cüzdanını almak", "Gözaltına almak", "Para cezası kesmek"], 0, "Kimliğini göstermeyen kişinin görev alanına girişi engellenebilir; zorla eşya alınamaz, gözaltı yetkisi yoktur."]
];

function stats() { const s = ld(QK, null) || {}; s.wrong = Array.isArray(s.wrong) ? s.wrong : []; s.best = s.best || 0; s.runs = s.runs || 0; s.last = s.last || 0; return s; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

function openSinav() {
  const U = window.NA_UI;
  const P = U.page("🎓 Sınav hazırlık");
  const b = P.body;

  function home() {
    b.textContent = "";
    const s = stats();
    const g = E("div", "display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px");
    [[s.runs, "Çözülen test"], [s.best + "/10", "En iyi"], [s.wrong.length, "Tekrar edilecek"]].forEach((q) => { const c = E("div", "border:1px solid var(--line,#333);border-radius:14px;padding:10px 4px;text-align:center"); c.appendChild(E("b", "display:block;font-size:22px", String(q[0]))); c.appendChild(E("span", "font-size:12.5px;color:var(--mute,#8da0b6)", q[1])); g.appendChild(c); });
    b.appendChild(g);
    const st = E("button", U.BS + ";width:100%;padding:14px;font-size:17px", "▶️ Yeni test (10 soru)"); st.type = "button"; st.className = "na-pri";
    st.onclick = () => run(shuffle(Q).slice(0, 10));
    b.appendChild(st);
    if (s.wrong.length) {
      const rw = E("button", U.BS + ";width:100%;margin-top:8px;padding:13px", "🔁 Yanlışlarımı tekrar et (" + s.wrong.length + ")"); rw.type = "button";
      rw.onclick = () => run(shuffle(Q.filter((q) => s.wrong.indexOf(q[0]) >= 0)).slice(0, 10));
      b.appendChild(rw);
    }
    b.appendChild(E("div", "font-weight:700;font-size:15px;margin:18px 0 8px", "Konuya göre çalış"));
    const ch = E("div"); ch.className = "na-chips";
    Array.from(new Set(Q.map((q) => q[1]))).forEach((k) => {
      const c = E("button", "", k + " (" + Q.filter((q) => q[1] === k).length + ")"); c.type = "button"; c.className = "na-chip";
      c.onclick = () => run(shuffle(Q.filter((q) => q[1] === k)));
      ch.appendChild(c);
    });
    b.appendChild(ch);
    b.appendChild(E("p", "margin-top:16px", "Sorular genel bilgi ve tekrar amaçlıdır, resmî sınav sorusu değildir. Mevzuat değişebilir; kesin bilgi için eğitim kurumuna ve resmî kaynaklara bak.")).className = "na-mute";
  }

  function run(list) {
    let i = 0, score = 0;
    const s = stats();
    function show() {
      b.textContent = "";
      if (i >= list.length) return done();
      const q = list[i];
      const top = E("div"); top.className = "na-row"; top.style.cssText = "justify-content:space-between;margin-bottom:6px";
      top.appendChild(E("span", "font-size:13px;color:var(--mute,#8da0b6)", "Soru " + (i + 1) + "/" + list.length + " · " + q[1]));
      top.appendChild(E("span", "font-size:13px;font-weight:700;color:var(--lamp,#f0c24b)", "✅ " + score));
      b.appendChild(top);
      const bar = E("div", "height:6px;border-radius:99px;background:rgba(127,150,180,.2);overflow:hidden;margin-bottom:14px"); bar.appendChild(E("div", "height:100%;width:" + Math.round((i / list.length) * 100) + "%;background:var(--lamp,#f0c24b)")); b.appendChild(bar);
      b.appendChild(E("div", "font-size:18px;font-weight:700;line-height:1.4;margin-bottom:14px", q[2]));
      const order = shuffle(q[3].map((t, k) => [t, k]));
      const btns = [];
      order.forEach((o) => {
        const bt = E("button", U.BS + ";display:block;width:100%;text-align:left;margin-bottom:8px;padding:13px 14px;font-size:15.5px;line-height:1.35", o[0]); bt.type = "button";
        bt.onclick = () => {
          btns.forEach((x) => { x.disabled = true; x.style.cursor = "default"; });
          const ok = o[1] === q[4];
          btns.forEach((x, k) => { if (order[k][1] === q[4]) { x.style.borderColor = "#27ae60"; x.style.background = "rgba(39,174,96,.18)"; } });
          if (!ok) { bt.style.borderColor = "#e74c3c"; bt.style.background = "rgba(231,76,60,.18)"; if (s.wrong.indexOf(q[0]) < 0) s.wrong.push(q[0]); try { navigator.vibrate && navigator.vibrate(80); } catch (e) {} }
          else { score++; s.wrong = s.wrong.filter((w) => w !== q[0]); }
          sv(QK, s);
          const ex = E("div", "margin-top:6px;padding:12px;border-radius:12px;font-size:14.5px;line-height:1.5;background:" + (ok ? "rgba(39,174,96,.12)" : "rgba(231,76,60,.12)"));
          ex.appendChild(E("b", "", ok ? "✅ Doğru! " : "❌ Yanlış. ")); ex.appendChild(document.createTextNode(q[5]));
          b.appendChild(ex);
          const nx = E("button", U.BS + ";width:100%;margin-top:12px;padding:13px;font-size:16px", i + 1 < list.length ? "Sonraki soru →" : "Sonucu gör"); nx.type = "button"; nx.className = "na-pri";
          nx.onclick = () => { i++; show(); };
          b.appendChild(nx);
          try { nx.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {}
        };
        btns.push(bt); b.appendChild(bt);
      });
    }
    function done() {
      s.runs++; s.last = score; if (list.length === 10 && score > s.best) s.best = score; sv(QK, s);
      const pct = Math.round((score / list.length) * 100);
      b.appendChild(E("div", "text-align:center;font-size:56px;margin-top:10px", pct >= 90 ? "🏆" : pct >= 70 ? "👏" : pct >= 50 ? "🙂" : "📚"));
      b.appendChild(E("div", "text-align:center;font-size:26px;font-weight:800", score + " / " + list.length));
      b.appendChild(E("div", "text-align:center;font-size:15px;color:var(--mute,#8da0b6);margin:4px 0 18px", pct >= 90 ? "Harika, konulara hâkimsin!" : pct >= 70 ? "Güzel, biraz daha tekrarla tam olur." : pct >= 50 ? "Fena değil; yanlışlarını tekrar et." : "Yanlışlarını tekrar ederek çalışmaya devam."));
      const again = E("button", U.BS + ";width:100%;padding:13px;font-size:16px", "▶️ Yeni test"); again.type = "button"; again.className = "na-pri"; again.onclick = () => run(shuffle(Q).slice(0, 10));
      b.appendChild(again);
      if (s.wrong.length) { const rw = E("button", U.BS + ";width:100%;margin-top:8px;padding:13px", "🔁 Yanlışlarımı tekrar et (" + s.wrong.length + ")"); rw.type = "button"; rw.onclick = () => run(shuffle(Q.filter((q) => s.wrong.indexOf(q[0]) >= 0)).slice(0, 10)); b.appendChild(rw); }
      const hm = E("button", U.BS + ";width:100%;margin-top:8px", "Ana sayfa"); hm.type = "button"; hm.onclick = home; b.appendChild(hm);
    }
    show();
  }
  home();
}

window.NA_TOOLS = window.NA_TOOLS || [];
window.NA_TOOLS.push({ id: "sinav", o: 11, ic: "🎓", n: "Sınav hazırlık", d: Q.length + " soru: mevzuat, yangın, ilk yardım", open: openSinav,
  status: () => { const s = stats(); return s.runs ? "En iyi " + s.best + "/10" : ""; } });
