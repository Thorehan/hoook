/* Hoook · aylık pass (İstişare 12, Görev 4; v0.99.60). Saf hesap: kayıt nesnesi (save) üzerinde çalışır; DOM ve saat bilmez
   (ay ve gün anahtarı dışarıdan verilir, rank.js gibi). Tarayıcıda window.KuyuPass; Node'da require (tools/pass-test.js).
   Onaylı (Törehan 07/12, docs/istisare-12-pass.md):
   - Sezon takvim ayı (rank sezonuyla aynı gün döner). 30 basamak, her basamak 150 PP (eşit; ilk basamaklar ucuz değil).
     Sezon kendi bedelini yazabilir (SEZONLAR → bedel): Şubat 2027 140 PP, çünkü 28 gün; Nisan 145 PP, çünkü 30 gün.
   - Pass puanı (PP) her moddan; en büyük pay görevde. Günlük tavan yok; her kaynakta puan azalır (PP tablosu).
   - İki şerit: ücretsiz (açık) ve ücretli (görünür, kilitli: "Mağaza sürümünde"; fiyat yok). Ücretli şeritte ayda 6 görünüm
     (1, 6, 12, 18, 24, 30); ücretsiz şeridin 30. basamağında ayın rozetinin sade hâli (ücretli şeritteki süslü hâli).
   - Aralık 2026 ön sezon: 15 basamak, yalnız ücretsiz şerit (ilk 15 basamak; rozet yok); ilk gerçek sezon Ocak 2027.
   - Pass kutusu video istemez ve kutunun günde 2 sınırına sayılmaz; pass altını günlük altın tavanına sayılmaz.
   - Sezon bitince alınmamış ödüller kaybolmaz: sezon sonu kartında verilir (bekleyen).
   - Abonelik hakkı sunucudan gelir, kayıtta ve yedek kodunda durmaz (İstişare 13; aşağıda "abonelik hakkı"). ?abone=1 yoksa ücretli şerit kilitli.
   - Saat: cihaz saati geri alınırsa sezon geri gitmez (kayıttaki ay en büyük ay); ileri alınırsa sezon geçer. Kayıt gerçek aydan
     2 ay ya da daha ileride kalmışsa (saat ileri alınıp düzeltilmiş) kayıt bugünkü aya döner, PP silinmez. */
(function (root) {
  'use strict';
  var EKO = typeof module !== 'undefined' && module.exports ? require('./ekonomi.js') : root.KuyuEkonomi;

  var BEDEL = 150, ADET = 30;
  // PP tablosu (docs/istisare-12-pass.md (a); tools/pass-olcum.js ile aynı)
  var PP = {
    gorev: [30, 40, 50],            // kolay, orta, zor; her görev günde bir kez (tamamlanınca)
    bolumYeni: 6, madalya: 3,       // Hikâye: yalnız ilk geçiş; madalya ilk kazanılışta
    gunlukKosu: [10, 5, 2],         // Günlük Kuyu: 1., 2., 3. ve sonraki koşular (video denemeleri de)
    gunlukBitis: 12, gunlukYildiz: 4, // 500 m bitişi günde bir kez; yeni yıldız başına (yıldız zaten günde bir kez)
    haftalikKosu: [10, 2], haftalikYildiz: 8, // günün ilk Haftalık koşusu 10, sonrakiler 2; yeni hafta yıldızı başına
    kapisma: { galip: 12, berabere: 8, yenik: 6, terk: 0 },
    kapismaAzal: [[5, 1], [10, 0.5], [Infinity, 0.2]] // günün 1–5. maçı tam, 6–10. yarım, sonrası beşte bir
  };
  // ödül: { t: 'a' ateşböceği | 'al' altın | 'kutu' | 'g' görünüm, n, id }
  function A(n) { return { t: 'a', n: n }; }
  function AL(n) { return { t: 'al', n: n }; }
  function KT() { return { t: 'kutu', n: 1 }; }
  function GR(i) { return { t: 'g', i: i }; } // sezonun görünüm listesindeki sıra
  var UCRETSIZ = [A(15), A(15), A(20), A(20), AL(5), A(20), A(25), A(25), A(25), AL(5), A(30), KT(), A(30), A(30), AL(5),
    A(30), A(35), A(35), A(35), AL(5), A(40), A(40), A(40), KT(), AL(10), A(40), A(45), A(45), A(50), AL(10)];
  // Ücretli şeritte rastgele ödül yok (Törehan 24/12): 10. basamaktaki kutunun yerine sabit ödül. 150: kutunun ölçülen ortalama
  // karşılığı (docs/istisare-13-pass-satin-alma.md §2). Öteki seçenekler: A(90) kutunun ortancası · AL(15) altın
  var KUTU_YERINE = A(150);
  var UCRETLI = [GR(0), AL(15), A(60), AL(15), A(60), GR(1), AL(15), A(60), AL(15), KUTU_YERINE, A(70), GR(2), AL(15), A(70), AL(15),
    A(70), AL(15), GR(3), A(80), AL(25), A(80), AL(15), A(80), GR(4), AL(15), A(90), AL(25), A(90), AL(15), GR(5)];
  // Sezonlar. gorunum: ücretli şeridin 6 görünümü (sıra: ip ya da alev, baş, çerçeve, yüz ya da sırt, rozet, karakter);
  // bedel: basamak başına PP (yazılmazsa 150).
  // sade: ücretsiz şeridin 30. basamağındaki sade rozet. İçeriği henüz yazılmamış ay: görünüm yerleri "yakında" (id yok).
  // simge: sezonun küçük işareti, js/ikon.js'teki çizim adı (v0.99.173); yazılmazsa 'sezon' (fener)
  var ON_SEZON = { ad: 'Kış Işığı', onSezon: true, adet: 15, simge: 'kar' };
  var SEZONLAR = {
    '2027-01': { ad: 'Buz Feneri', gorunum: ['ip-kuzey', 'bas-kulaklik', 'cerceve-buz', 'yuz-kayak', 'rozet-kar', 'kr-buz'], sade: 'rozet-kar-sade', simge: 'kar' },
    '2027-02': { ad: 'Demirhane', gorunum: ['ip-kizgin', 'bas-siper', 'cerceve-demir', 'atki-cekic', 'rozet-ors', 'kr-pota'], sade: 'rozet-ors-sade', simge: 'ors', bedel: 140 },
    '2027-03': { ad: 'Kristal Bahçe', gorunum: ['ip-sarmasik', 'bas-cicektac', 'cerceve-kristaldal', 'yuz-yaprakmonokl', 'rozet-kristalcicek', 'kr-tomurcuk'], sade: 'rozet-kristalcicek-sade', simge: 'cicek' },
    '2027-04': { ad: 'Saat Kulesi', gorunum: ['ip-saatzincir', 'bas-anahtar', 'cerceve-kadran', 'atki-carklar', 'rozet-calarsaat', 'kr-calarsaat'], sade: 'rozet-calarsaat-sade', simge: 'calarsaat', bedel: 145 },
    '2027-05': { ad: 'Bal Kovanı', gorunum: ['ip-bal', 'bas-hasirkovan', 'cerceve-cita', 'yuz-papatya', 'rozet-petek', 'kr-ari'], sade: 'rozet-petek-sade', simge: 'petek' }
  };
  var ILK_SEZON = '2027-01';
  // İçeriği yazılmamış ayın adı ayın kendisi ("Şubat sezonu başladı"); İngilizceleri js/dil/en.js'te var
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function sezon(ay) {
    var s = ay < ILK_SEZON ? ON_SEZON : SEZONLAR[ay] || { ad: AYLAR[+String(ay).slice(5, 7) - 1] || 'Sezon', gorunum: [] };
    return { ay: ay, ad: s.ad, onSezon: !!s.onSezon, adet: s.adet || ADET, bedel: s.bedel || BEDEL, gorunum: s.gorunum || [], sade: s.sade || null, simge: s.simge || 'sezon' };
  }
  // n. basamağın ödülleri (dizi). serit: 'u' ücretsiz | 'p' ücretli
  function odul(S, no, serit) {
    if (no < 1 || no > S.adet) return [];
    if (serit === 'p') {
      if (S.onSezon) return [];
      var o = UCRETLI[no - 1];
      return [o.t === 'g' ? { t: 'g', id: S.gorunum[o.i] || null } : { t: o.t, n: o.n }];
    }
    var u = UCRETSIZ[no - 1], L = [{ t: u.t, n: u.n }];
    if (no === S.adet && S.sade && !S.onSezon) L.unshift({ t: 'g', id: S.sade });
    return L;
  }
  function toplam(S, serit) {
    var t = { a: 0, al: 0, kutu: 0, g: [] };
    for (var no = 1; no <= S.adet; no++) odul(S, no, serit).forEach(function (o) { if (o.t === 'g') { if (o.id) t.g.push(o.id); } else t[o.t] += o.n; });
    return t;
  }
  function basamak(pp, adet, bedel) { return Math.min(adet, Math.floor(Math.max(0, pp) / (bedel || BEDEL))); }

  // ---------- abonelik hakkı (İstişare 13; docs/istisare-13-pass-satin-alma.md §2, §4) ----------
  // Hakkı sunucu bilir (GET /abone/durum, POST /abone/dogrula; sunucu/src/abone.js). Cihazda yalnız son yanıt durur: localStorage 'hoook.hak'.
  // Kayda (kuyu.v2), yedek koduna ve hesap eşitlemesine girmez; eski kayıttaki pass.aktif ve pass.bitis okunmaz, silinir.
  // Çevrimdışı: dönem sonuna kadar açık; yenilenen abonelikte 3 gün daha. Cihaz saati sunucununkiyle düzeltilir; görülen en ileri andan
  // 1 günden çok geri giden saatte hak, sunucu yeniden yanıt verene dek kapalıdır.
  var HAK_YER = 'hoook.hak', HAK_EK = 3 * 864e5, SAAT_PAY = 864e5, HAK_TAZE = 12 * 3600e3, SON_ARA = 10 * 60e3;
  var HAK_DURUM = Object.assign(Object.create(null), { aktif: 1, iptal: 1, ek: 1, askida: 0, bitti: 0, iade: 0, yok: 0 }); // 1: süresi dolmadıysa açık
  var hk = { acik: false, depo: null, saat: function () { return Date.now(); }, r: null };
  function anMi(x) { return typeof x === 'number' && isFinite(x) && x > 0; }
  function hakSakla() { try { if (hk.r) hk.depo.setItem(HAK_YER, JSON.stringify(hk.r)); else hk.depo.removeItem(HAK_YER); } catch (e) { /* depo yok ya da dolu: hak bu oturumda bellekte */ } }
  // o: { acik (anahtar), depo (localStorage gibi), saat () → ms }. Sayfada aşağıda kendisi kurulur; testler kendi deposunu verir.
  function hakKur(o) {
    hk.acik = !!o.acik; hk.depo = o.depo || null; if (o.saat) hk.saat = o.saat; hk.r = null;
    if (!hk.acik) return; // kapalıyken depoya dokunulmaz
    try { var r = JSON.parse(hk.depo.getItem(HAK_YER) || 'null'); if (r && HAK_DURUM[r.durum] != null && anMi(r.bitis) && anMi(r.sunucu) && anMi(r.son) && typeof r.fark === 'number' && isFinite(r.fark)) hk.r = r; } catch (e) { /* bozuk ya da yok */ }
  }
  // Döner: { acik, durum, bitis, magaza, yenilenir, cevrimdisi (dönem doldu, 3 günlük payda), neden (kapalıysa: 'yok' | 'saat' | 'baglan' | 'bitti'), sor (sunucuya sorma vakti) }
  function hakHal() {
    if (!hk.acik) return { acik: false, durum: 'yok', neden: 'yok', sor: false };
    var r = hk.r; if (!r) return { acik: false, durum: 'yok', neden: 'yok', sor: true };
    var t = hk.saat() + r.fark, h = { acik: false, durum: r.durum, bitis: r.bitis, magaza: r.magaza, yenilenir: !!r.yenilenir, cevrimdisi: false, neden: null, sor: false };
    if (t < r.son - SAAT_PAY) { h.neden = 'saat'; h.sor = true; return h; }
    t = Math.max(t, r.son); if (t > r.son + SON_ARA) { r.son = t; hakSakla(); }
    var uzar = r.durum === 'aktif' && h.yenilenir;
    h.acik = !!HAK_DURUM[r.durum] && t < r.bitis + (uzar ? HAK_EK : 0);
    h.cevrimdisi = h.acik && t >= r.bitis;
    if (!h.acik) h.neden = uzar ? 'baglan' : 'bitti';
    h.sor = t - r.sunucu > HAK_TAZE || (!!HAK_DURUM[r.durum] && t >= r.bitis);
    return h;
  }
  // Sunucunun yanıtını yaz. y: { durum, bitis, magaza, yenilenir, simdi }; kim: oyuncunun kimliği. Hata yanıtı (ağ, 503) buraya verilse de son bilinen hak durur: false döner.
  function hakYaz(y, kim) {
    if (!hk.acik || !y || HAK_DURUM[y.durum] == null || !anMi(y.simdi) || (y.durum !== 'yok' && !anMi(y.bitis))) return false;
    if (hk.r && hk.r.kim === (kim || null) && y.simdi < hk.r.sunucu) return false; // geç gelen eski yanıt
    hk.r = y.durum === 'yok' ? null : { durum: y.durum, bitis: y.bitis, magaza: y.magaza || null, yenilenir: !!y.yenilenir, sunucu: y.simdi, son: y.simdi, fark: y.simdi - hk.saat(), kim: kim || null };
    hakSakla(); return true;
  }
  // Açılışta ve hesap değişince: cihazdaki hak başka oyuncununsa silinir
  function hakKim(kim) { if (hk.r && hk.r.kim !== (kim || null)) { hk.r = null; hakSakla(); } }
  // Hak açıkken ulaşılan en yüksek basamak (p.pAcik): süre bitse de oraya kadarki ücretli ödüller oyuncunundur. İadede alınmamışlar düşer.
  function acikIsle(p) {
    var h = hakHal(), S; if (h.durum === 'iade') { delete p.pAcik; return; }
    if (!h.acik || (S = sezon(p.ay)).onSezon) return;
    var b = basamak(p.pp, S.adet, S.bedel); if (b > (p.pAcik || 0)) p.pAcik = b;
  }
  function ucretliMi(p, S, no) { return hk.acik && !S.onSezon && no <= (p.pAcik || 0); }

  // ---------- kayıt ----------
  var sonAy = ILK_SEZON; // son okunan kaydın sezonu (api.BEDEL için)
  function yeniKayit(ay) { return { ay: ay, pp: 0, alinan: { u: [], p: [] }, bugun: null, gorulen: 0, ozet: [], bekleyen: [], toplamPP: 0 }; }
  function kayit(save, ay) {
    var p = save.pass;
    if (!p || typeof p !== 'object' || typeof p.ay !== 'string') p = save.pass = yeniKayit(ay);
    var y = yeniKayit(p.ay);
    for (var k in y) if (p[k] == null || (typeof y[k] === 'object' && y[k] !== null && typeof p[k] !== 'object')) p[k] = y[k];
    delete p.aktif; delete p.bitis; // eski kayıt ve yedek kodu hak taşımaz
    if (hk.acik && hakHal().durum === 'iade') delete p.pAcik;
    if (!Array.isArray(p.alinan.u)) p.alinan.u = []; if (!Array.isArray(p.alinan.p)) p.alinan.p = [];
    if (ay && ay > p.ay) gec(p, ay); // ay < p.ay: saat geri alındı, sezon geri gitmez
    else if (ay && ay >= EN_ERKEN && ayNo(p.ay) - ayNo(ay) >= 2) p.ay = ay; // saat aylarca ileri kaçmış, düzeldi: PP ve alınanlar aynı kalır, sezon o aya dek kilitlenmez
    sonAy = p.ay;
    acikIsle(p);
    return p;
  }
  // Pass'in başladığı ay: bundan eski bir cihaz saati bozuktur (pili bitmiş telefon), ona göre geri gidilmez
  var EN_ERKEN = '2026-12';
  function ayNo(ay) { return +ay.slice(0, 4) * 12 + +ay.slice(5, 7); }
  // Sezon geçişi: alınmamış ücretsiz (ve hak açıkken ulaşılmış ücretli) ödüller bekleyene; şerit sıfırlanır
  function gec(p, ay) {
    var S = sezon(p.ay), b = basamak(p.pp, S.adet, S.bedel), L = [];
    for (var no = 1; no <= b; no++) {
      if (p.alinan.u.indexOf(no) < 0) L = L.concat(odul(S, no, 'u'));
      if (ucretliMi(p, S, no) && p.alinan.p.indexOf(no) < 0) L = L.concat(odul(S, no, 'p'));
    }
    p.ozet.push({ ay: p.ay, basamak: b, adet: S.adet, pp: p.pp });
    if (p.ozet.length > 24) p.ozet.shift();
    if (p.pp > 0) p.bekleyen.push({ ay: p.ay, ad: S.ad, onSezon: S.onSezon, basamak: b, adet: S.adet, odul: L.filter(function (o) { return o.t !== 'g' || o.id; }), durum: 'bekliyor' });
    p.ay = ay; p.pp = 0; p.alinan = { u: [], p: [] }; p.gorulen = 0; delete p.pAcik;
  }
  function gunSayac(p, gun) {
    if (!p.bugun || p.bugun.gun !== gun) p.bugun = { gun: gun, gunluk: 0, gunlukBitis: false, haftalik: 0, kapisma: 0 };
    return p.bugun;
  }
  function kapismaKat(n) { for (var i = 0; i < PP.kapismaAzal.length; i++) if (n <= PP.kapismaAzal[i][0]) return PP.kapismaAzal[i][1]; return 0; }
  // Olay: tur 'gorev' { tier } | 'bolum' { yeni, madalya } | 'gunluk' { bitti, yeniYildiz } | 'haftalik' { yeniYildiz } |
  // 'kapisma' { sonuc: galip|berabere|yenik|terk }. Döner: { pp, once, sonra } (once/sonra: { basamak, pp })
  function olay(save, ay, gun, tur, v) {
    v = v || {};
    var p = kayit(save, ay), S = sezon(p.ay), g = gunSayac(p, gun), pp = 0;
    var once = { basamak: basamak(p.pp, S.adet, S.bedel), pp: p.pp };
    if (tur === 'gorev') pp = PP.gorev[v.tier] || 0;
    else if (tur === 'bolum') pp = (v.yeni ? PP.bolumYeni : 0) + PP.madalya * Math.max(0, v.madalya || 0);
    else if (tur === 'gunluk') {
      g.gunluk++; pp = PP.gunlukKosu[Math.min(g.gunluk, PP.gunlukKosu.length) - 1];
      if (v.bitti && !g.gunlukBitis) { g.gunlukBitis = true; pp += PP.gunlukBitis; }
      pp += PP.gunlukYildiz * Math.max(0, v.yeniYildiz || 0);
    } else if (tur === 'haftalik') {
      g.haftalik++; pp = PP.haftalikKosu[g.haftalik === 1 ? 0 : 1] + PP.haftalikYildiz * Math.max(0, v.yeniYildiz || 0);
    } else if (tur === 'kapisma') {
      var taban = PP.kapisma[v.sonuc] || 0;
      if (taban > 0) { g.kapisma++; pp = Math.round(taban * kapismaKat(g.kapisma)); }
    }
    pp = Math.max(0, Math.floor(pp));
    p.pp += pp; p.toplamPP += pp; acikIsle(p);
    return { pp: pp, once: once, sonra: { basamak: basamak(p.pp, S.adet, S.bedel), pp: p.pp }, adet: S.adet };
  }

  // ---------- durum ve ödül alma ----------
  function alinmis(p, serit, no) { return p.alinan[serit].indexOf(no) >= 0; }
  function durum(save, ay) {
    var p = kayit(save, ay), S = sezon(p.ay), b = basamak(p.pp, S.adet, S.bedel), hazir = 0, adimlar = [], hal = hakHal();
    for (var no = 1; no <= S.adet; no++) {
      var ua = alinmis(p, 'u', no), pa = alinmis(p, 'p', no), ph = no <= b && !pa && ucretliMi(p, S, no);
      if (no <= b && !ua) hazir++;
      if (ph) hazir++;
      adimlar.push({ no: no, gecti: no <= b, u: odul(S, no, 'u'), p: odul(S, no, 'p'), uAlindi: ua, pAlindi: pa, pHazir: ph }); // pHazir: ücretli ödül şimdi alınabilir (süre bitmiş olsa da)
    }
    var tamam = b >= S.adet;
    return { ay: p.ay, ad: S.ad, onSezon: S.onSezon, adet: S.adet, bedel: S.bedel, pp: p.pp, basamak: b, tamam: tamam,
      icinde: tamam ? S.bedel : p.pp - b * S.bedel, oran: tamam ? 1 : (p.pp - b * S.bedel) / S.bedel, hazir: hazir, aktif: hal.acik, hak: hal,
      gorunum: S.gorunum.slice(), sade: S.sade, simge: S.simge, adimlar: adimlar, toplamU: toplam(S, 'u'), toplamP: toplam(S, 'p') };
  }
  // Ödülleri ver (dizi). Döner: verilenler (kutu sonucu ile). Görünüm dolaba eklenir, kuşanmak oyuncunun seçimi.
  function ver(save, L, gun, rnd) {
    EKO.ensure(save);
    return L.map(function (o) {
      if (o.t === 'a') return { t: 'a', n: EKO.kazan(save, o.n) };
      if (o.t === 'al') return { t: 'al', n: EKO.altinVer(save, o.n) }; // tavansız (günlük altın tavanına sayılmaz)
      if (o.t === 'kutu') return { t: 'kutu', kutu: EKO.kutuAc(save, gun, 'pass', rnd) }; // video yok, günlük kutu sınırına sayılmaz
      if (o.t === 'g' && o.id) { var yeni = save.dolap.sahip.indexOf(o.id) < 0; if (yeni) save.dolap.sahip.push(o.id); return { t: 'g', id: o.id, yeni: yeni }; }
      return { t: o.t };
    });
  }
  // Bir basamağın ödülünü al. Döner: { ok, verilen } ya da { ok: false, neden }
  function al(save, ay, gun, no, serit, rnd) {
    serit = serit === 'p' ? 'p' : 'u';
    var p = kayit(save, ay), S = sezon(p.ay), b = basamak(p.pp, S.adet, S.bedel);
    if (no < 1 || no > S.adet) return { ok: false, neden: 'yok' };
    if (no > b) return { ok: false, neden: 'gelecek' };
    if (alinmis(p, serit, no)) return { ok: false, neden: 'alindi' };
    if (serit === 'p' && !ucretliMi(p, S, no)) return { ok: false, neden: 'kilitli' };
    p.alinan[serit].push(no);
    return { ok: true, no: no, serit: serit, verilen: ver(save, odul(S, no, serit), gun, rnd) };
  }
  // Hazır bütün ücretsiz ödüller (ana ekrandaki "Al"; sırayla)
  function hepsiniAl(save, ay, gun, rnd) {
    var d = durum(save, ay), out = [];
    d.adimlar.forEach(function (a) { if (a.gecti && !a.uAlindi) { var r = al(save, ay, gun, a.no, 'u', rnd); if (r.ok) out.push(r); } if (a.pHazir) { var q = al(save, ay, gun, a.no, 'p', rnd); if (q.ok) out.push(q); } });
    return out;
  }
  // ---------- sezon sonu ----------
  function bekleyenSon(save) { var p = save.pass; for (var i = 0; p && p.bekleyen && i < p.bekleyen.length; i++) if (p.bekleyen[i].durum === 'bekliyor') return p.bekleyen[i]; return null; }
  function sonAl(save, gun, rnd) {
    var s = bekleyenSon(save); if (!s) return null;
    s.durum = 'alindi';
    var verilen = ver(save, s.odul, gun, rnd);
    var p = save.pass; while (p.bekleyen.length > 12) p.bekleyen.shift();
    return { sezon: s, verilen: verilen };
  }
  // ---------- basamak anı (ana ekranda asılı etiket) ----------
  // yeni: son gösterilenden sonra geçilen basamak sayısı (0 ise etiket yok)
  function anDurum(save, ay) { var d = durum(save, ay), p = save.pass; return { yeni: Math.max(0, d.basamak - (p.gorulen || 0)), basamak: d.basamak, hazir: d.hazir, d: d }; }
  function anGordu(save, ay) { var p = kayit(save, ay); var S = sezon(p.ay); p.gorulen = basamak(p.pp, S.adet, S.bedel); }
  // Sezon Türkiye saatiyle döner (Günlük Kuyu ve canlı Ranked gibi; 24/12): telefonun saat dilimi ayı ve kalan günü değiştirmez
  var GUN_KAYMA = 3 * 3600e3;
  function ayAnahtar(t) { return new Date(+t + GUN_KAYMA).toISOString().slice(0, 7); }
  function kalanGun(t) { var d = new Date(+t + GUN_KAYMA); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate() - d.getUTCDate() + 1; }

  var api = { ADET: ADET, PP: PP, UCRETSIZ: UCRETSIZ, UCRETLI: UCRETLI, SEZONLAR: SEZONLAR, ON_SEZON: ON_SEZON, ILK_SEZON: ILK_SEZON,
    sezon: sezon, odul: odul, toplam: toplam, basamak: basamak, kayit: kayit, olay: olay, durum: durum, ver: ver, al: al, hepsiniAl: hepsiniAl,
    bekleyenSon: bekleyenSon, sonAl: sonAl, anDurum: anDurum, anGordu: anGordu, hakKur: hakKur, hakHal: hakHal, hakYaz: hakYaz, hakKim: hakKim,
    ayAnahtar: ayAnahtar, kalanGun: kalanGun, kapismaKat: kapismaKat };
  // js/game.js'in sonuç kartı PASS.BEDEL'i okur: son okunan kaydın sezonunun bedeli (sayfada tek kayıt var). Yeni kod durum().bedel kullansın.
  Object.defineProperty(api, 'BEDEL', { enumerable: true, get: function () { return sezon(sonAy).bedel; } });
  if (EKO.hakBagla) EKO.hakBagla(function () { return hakHal().acik; }); // deneme sınırı ve hak videosu (ekonomi.js → passAktif)
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    var yer = null; try { yer = root.localStorage; } catch (e) { /* gizli pencere */ }
    hakKur({ acik: /[?&]abone=1(&|$)/.test((root.location && root.location.search) || ''), depo: yer });
    root.KuyuPass = api;
  }
})(typeof window !== 'undefined' ? window : this);
