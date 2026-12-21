/* Hoook · yarışla kazanılan ödüller (Görev 45, v0.99.118; docs/yaris.md → "Yarışla kazanılan ödüller"). Tarayıcıda window.KuyuOdul, Node'da module.exports.
   Yalnız ?yaris=2 (Node'da YARIS=2) açıkken: ekonomi.js bu dosyanın eşyalarını kataloğa ekler. Kapalıyken eşya yok, hiçbir şey değişmez.
   Saf kurallar: rank çerçevesi ve rozeti, sezon kostümü, dört başarım, kombo izleri. Çizimler js/odul-ciz.js.
   Sahiplik, kuşanma ve ilerleme yalnız deneme kaydında (save.yaris.kazan); gerçek koleksiyona (save.dolap) ve cüzdana yazılmaz.
     kazan: { mac, galip, enSeri, temiz, hizli, sahip: [kimlik], kusan: { tür: kimlik ya da aile }, gordu: [kimlik], rank: { sezon, puan, mac, enIyi } | null, sezon: { 'YYYY-MM': basamak } }
   v0.99.128 (Görev 51, docs/yaris.md → "Sunucuda saklanan ödüller"): hesabı olan oyuncuda sayaçları ve ödülleri sunucu tutar (sunucu/src/tirman-odul.js, bu dosyanın
   artis ve hak kurallarıyla); burada yalnız son bilinen kopya durur. kazan.hesap: kopyanın hangi hesaba ait olduğu (kısa özet; yoksa misafir), kazan.misafir:
   hesap açılmadan önce ya da eski hesapla bu cihazda kazanılanlar { sahip, sezon } (yalnız bu cihazda görünür, sunucuya ve rakibe gitmez).
   Rank ve sezon bilgisi yalnız sunucunun yanıtından girer (rankYaz): GET /tirman/rank ya da maç sonundaki "rank" iletisi. */
(function (root) {
  'use strict';
  var RNK = (root && root.KuyuRank) || (typeof require === 'function' ? require('./rank.js') : null);
  var ACIK = typeof window !== 'undefined' ? !!(root.KuyuGorunum && root.KuyuGorunum.yaris) : typeof process !== 'undefined' && !!process.env && process.env.YARIS === '2';
  // Koşullar (değiştirilebilir)
  var AYAR = {
    galip: 10,          // başarım a: canlı galibiyet
    seri: 3,            // başarım b: bir maçta üç TAM fırlatması
    temiz: 1,           // başarım c: hiç düşmeden bitirilen maç
    hizliSn: 40,        // başarım d: bitişe bu süreden kısa sürede varış (sn)
    izMac: 25,          // üçüncü kombo izi: canlı maç
    izKademe: 1,        // ikinci kombo izi: bu kademe (1 = Silver)
    sezonMac: 1         // sezon kostümü için o sezon en az bu kadar Ranked maçı (hiç oynamayan almaz; rank.js → sezon ödülüyle aynı)
  };
  var BASAMAK = 6;      // sezon kostümü: Bronze ve Silver ortak, Gold ve üstünün her birinin ayrı basamağı var
  function basamak(k) { return Math.max(0, Math.min(BASAMAK - 1, (k | 0) - 1)); }
  function basamakAd(b) { return b <= 0 ? 'Bronze · Silver' : RNK.KADEMELER[b + 1].ad; }

  // ---------- eşyalar ----------
  // aile: aynı görünümün kademeleri (Koleksiyon'da tek kart). yaris: hangi kural açar ('rank' | 'sezon' | 'basarim' | 'iz' | 'bas')
  var KIS_RENK = ['#3c5a8c', '#3f6fb0', '#2f8f96', '#5a5fc8', '#7a4fc0', '#2c2f66']; // pelerin kumaşı; "Atkı rengi" izi de bunu izler
  var BUZ_RENK = ['#7db4d6', '#4f9fe0', '#3fb0bf', '#6b86e2', '#8d78e8', '#2a3a70']; // Ocak 2027: buz camı
  // Sezon kostümleri: ay (Türkiye saati), aile, ad, çizim öneki, basamak renkleri. Yeni sezon bu listeye eklenir (çizimi odul-ciz.js).
  var SEZONLAR = [
    { ay: '2026-12', aile: 'atki-kis', ad: 'Kış Işığı pelerini', sekil: 'kis', renk: KIS_RENK },
    { ay: '2027-01', aile: 'atki-buzcam', ad: 'Buz Camı pelerini', sekil: 'buzcam', renk: BUZ_RENK }]; // pass'in Buz Feneri takımından ayrı parça (o takımda sırt yok)
  var SEZON_KOSTUM = {}; SEZONLAR.forEach(function (z) { SEZON_KOSTUM[z.ay] = z.aile; });
  var ESYA = [];
  RNK.KADEMELER.forEach(function (K, k) {
    ESYA.push({ id: 'cerceve-rank-' + k, tur: 'cerceve', ad: 'Rank çerçevesi', renk: 'rank-' + k, nadir: k >= 5 ? 'efsane' : k >= 3 ? 'destansi' : k >= 1 ? 'nadir' : 'sira', aile: 'cerceve-rank', kademe: k, yaris: 'rank' });
    ESYA.push({ id: 'rozet-rank-' + k, tur: 'rozet', ad: 'Rank rozeti', renk: 'rank-' + k, nadir: k >= 5 ? 'efsane' : k >= 3 ? 'destansi' : k >= 1 ? 'nadir' : 'sira', aile: 'rozet-rank', kademe: k, yaris: 'rank' });
  });
  SEZONLAR.forEach(function (z) { z.renk.forEach(function (r, b) {
    ESYA.push({ id: z.aile + '-' + b, tur: 'atki', ad: z.ad, renk: r, sekil: z.sekil + b, nadir: b >= 3 ? 'efsane' : 'destansi', aile: z.aile, kademe: b, yaris: 'sezon', yarisSezon: z.ay });
  }); });
  ESYA.push(
    { id: 'bas-zafer', tur: 'bas', ad: 'Zafer bandı', renk: 'zafer', nadir: 'nadir', yaris: 'basarim', basarim: 'galip' },
    { id: 'yuz-vizor', tur: 'yuz', ad: 'Üç TAM gözlüğü', renk: 'vizor', nadir: 'destansi', yaris: 'basarim', basarim: 'seri' },
    { id: 'atki-ip', tur: 'atki', ad: 'Tırmanıcı ipi', renk: '#e0b27a', sekil: 'kangal', nadir: 'destansi', yaris: 'basarim', basarim: 'temiz' },
    { id: 'bas-ruzgar', tur: 'bas', ad: 'Rüzgâr miğferi', renk: 'ruzgar', nadir: 'efsane', yaris: 'basarim', basarim: 'hizli' },
    // kombo izleri: üç TAM ve akış fırlatmasında (oyunda en çok 0,4 sn). Varsayılan, hız 2'nin bugünkü ışık çizgileri.
    { id: 'kombo-isik', tur: 'kombo', ad: 'Işık çizgisi', renk: 'isik', fiyat: 0, yaris: 'bas' },
    { id: 'kombo-serit', tur: 'kombo', ad: 'Kuzey şeridi', renk: 'serit', nadir: 'nadir', yaris: 'iz', iz: 'kademe' },
    { id: 'kombo-koz', tur: 'kombo', ad: 'Köz tozu', renk: 'koz', nadir: 'destansi', yaris: 'iz', iz: 'mac' });
  var DIZIN = {}; ESYA.forEach(function (it) { DIZIN[it.id] = it; });
  var KOMBO_BAS = 'kombo-isik';
  var BASARIM = [
    { id: 'galip', esya: 'bas-zafer', metin: '{n} canlı galibiyet', hedef: AYAR.galip },
    { id: 'seri', esya: 'yuz-vizor', metin: 'Bir canlı maçta {n} kez üç TAM fırlat', hedef: AYAR.seri },
    { id: 'temiz', esya: 'atki-ip', metin: 'Bir canlı maçı hiç düşmeden bitir', hedef: AYAR.temiz },
    { id: 'hizli', esya: 'bas-ruzgar', metin: 'Canlı maçta bitişe {n} sn altında var', hedef: AYAR.hizliSn }];

  // ---------- kayıt ----------
  function bos() { return { mac: 0, galip: 0, enSeri: 0, temiz: 0, hizli: null, sahip: [], kusan: {}, gordu: [], rank: null, sezon: {}, hesap: null, misafir: null }; }
  function oku(save) { return (save && save.yaris && save.yaris.kazan) || bos(); } // yalnız okur, kayıt açmaz
  function kayit(save) {
    if (!save.yaris) save.yaris = { en: null, kos: 0 };
    var k = save.yaris.kazan, b = bos(); if (!k || typeof k !== 'object') k = save.yaris.kazan = b;
    for (var a in b) if (k[a] === undefined) k[a] = b[a];
    return k;
  }
  // Sezon kostümünün basamağı: hesaptaki ile bu cihazda misafirken kazanılanın yükseği (yoksa null)
  function sezonB(K, ay) { var a = K.sezon[ay], b = K.misafir && K.misafir.sezon ? K.misafir.sezon[ay] : null; return a == null ? (b == null ? null : b) : b == null ? a : Math.max(a, b); }
  function kademeNo(K) { return K.rank ? RNK.kademe(K.rank.puan) : 0; }
  function rankVar(K) { return !!(K.rank && K.rank.mac > 0); }
  function sahip(save, id) {
    var it = DIZIN[id], K = oku(save); if (!it) return false;
    if (it.yaris === 'bas') return true;
    if (it.yaris === 'rank') return rankVar(K) && it.kademe === kademeNo(K); // hep bugünkü kademenin çerçevesi ve rozeti
    if (it.yaris === 'sezon') return sezonB(K, it.yarisSezon) === it.kademe;
    return K.sahip.indexOf(id) >= 0 || !!(K.misafir && K.misafir.sahip.indexOf(id) >= 0);
  }
  // Kuşanılan ödüller: { tür: kimlik }. Rank çerçevesi ve rozeti aile olarak saklanır, kademe değişince görünüm de değişir.
  function kusanilan(save) {
    var K = oku(save), o = {};
    for (var t in K.kusan) {
      var v = K.kusan[t], id = v === 'cerceve-rank' || v === 'rozet-rank' ? v + '-' + kademeNo(K) : v;
      if (DIZIN[id] && DIZIN[id].tur === t && sahip(save, id)) o[t] = id;
    }
    if (!o.kombo) o.kombo = KOMBO_BAS;
    return o;
  }
  function kusan(save, id) {
    var it = DIZIN[id]; if (!it || !sahip(save, id)) return false;
    var K = kayit(save); if (it.yaris === 'bas') delete K.kusan[it.tur]; else K.kusan[it.tur] = it.yaris === 'rank' ? it.aile : id;
    return true;
  }
  function birak(save, tur) { if (oku(save).kusan[tur]) delete kayit(save).kusan[tur]; } // altındaki gerçek görünüm geri gelir
  // Koleksiyon'da ailenin yalnız bir kartı görünür: sende olan, yoksa şu an kazanılacak basamak
  function gorunur(save, it) {
    if (!it.aile) return true;
    var K = oku(save);
    if (it.yaris === 'rank') return it.kademe === kademeNo(K);
    var v = sezonB(K, it.yarisSezon);
    if (v == null && it.yarisSezon !== simdiSezon(K) && !(rankVar(K) && K.rank.sezon === it.yarisSezon)) return false; // gelecek sezon hiç görünmez; geçen sezon yalnız kazanıldıysa (ya da sonucu beklenirken)
    return it.kademe === (v != null ? v : adayBasamak(K, it.yarisSezon));
  }
  // Şimdiki sezon: takvim ayı (Türkiye saati) ile sunucunun son söylediğinden ileride olanı. Yalnız vitrin içindir, eşya vermez.
  function simdiSezon(K) { var a = api.ay(), s = K.rank && K.rank.sezon; return s && s > a ? s : a; }
  function adayBasamak(K, sezon) { return K.rank && K.rank.sezon === sezon ? basamak(K.rank.enIyi) : 0; }
  function goruldu(save, id) { return !sahip(save, id) || DIZIN[id].yaris === 'bas' || oku(save).gordu.indexOf(DIZIN[id].yaris === 'rank' ? DIZIN[id].aile : id) >= 0; }
  function gor(save, id) { if (goruldu(save, id)) return false; kayit(save).gordu.push(DIZIN[id].yaris === 'rank' ? DIZIN[id].aile : id); return true; }

  // ---------- ilerleme ----------
  function ver(K, id, L) { if (K.sahip.indexOf(id) < 0) { K.sahip.push(id); L.push(id); } }
  // Canlı maç bitti. o: { canli, kazandi, neden: tepe|sure|terk|kopma|gecersiz, bitti (bitişe vardı), sure (sn), donus (düşüş), seri (üç TAM fırlatması) }
  // Galibiyet her canlı galibiyette, diğer üçü yalnız biten maçta (tepe ya da süre) sayılır. Dönüş: yeni açılan kimlikler
  // Hesaplı oyuncuda (kazan.hesap) burada sayılmaz: sunucu sayar, kazanYaz okur.
  function macYaz(save, o) {
    var A = artis(o), K, L = [], h; if (!A || oku(save).hesap) return L;
    K = kayit(save); K.mac++; K.galip += A.galip; K.enSeri = Math.max(K.enSeri, A.enSeri); K.temiz += A.temiz;
    if (A.hizli != null && (K.hizli == null || A.hizli < K.hizli)) K.hizli = A.hizli;
    h = hak(K, [], ''); for (var id in h) ver(K, id, L);
    return L;
  }
  // Bir maçın sayaçlara katkısı ya da null (sayılmaz). İstemci (misafir) ve sunucu (tirman-odul.js) aynı kuralı kullanır.
  function artis(o) {
    if (!o || o.canli !== true) return null;
    var biten = o.neden === 'tepe' || o.neden === 'sure';
    if (!biten && !o.kazandi) return null; // çıkılan, kopan ya da reddedilen maç
    return { galip: o.kazandi ? 1 : 0, enSeri: biten ? Math.max(0, o.seri | 0) : 0, temiz: biten && o.bitti && !(o.donus > 0) ? 1 : 0, hizli: biten && o.bitti && o.sure > 0 ? Math.round(o.sure * 100) / 100 : null };
  }
  // Hak edilen ödüller { kimlik: değer }: S sayaçlar (mac, galip, enSeri, temiz, hizli) ya da null; R rank satırları [{ sezon, mac, enIyi }]; sezon: şimdiki.
  // Biten sezon 'sezon-YYYY-MM' olarak, değeri en yüksek kademe: sunucu kostümleri tanımak zorunda değil, yeni sezon Worker dağıtımı istemez.
  function hak(S, R, sezon) {
    var o = {};
    if (S) { BASARIM.forEach(function (b) { if (tamam(S, b)) o[b.esya] = 0; }); if (S.mac >= AYAR.izMac) o['kombo-koz'] = 0; }
    (R || []).forEach(function (r) {
      if (!(r.mac > 0)) return;
      if (r.enIyi >= AYAR.izKademe) o['kombo-serit'] = 0;
      if (r.sezon < sezon && r.mac >= AYAR.sezonMac) o['sezon-' + r.sezon] = r.enIyi;
    });
    return o;
  }
  // Rakibe gösterilebilir mi (oda sunucusu, eşleşme odası): ödül olmayan eşya hep; ödül yalnız sunucudaki kayıtta varsa. b: { odul: { kimlik: değer }, puan, mac } ya da null (misafir)
  function izinli(b, id) {
    var it = DIZIN[id], o = b && b.odul; if (!it || it.yaris === 'bas') return true; if (!o) return false;
    if (it.yaris === 'rank') return b.mac > 0 && RNK.kademe(b.puan) === it.kademe;
    if (it.yaris === 'sezon') return o['sezon-' + it.yarisSezon] != null && basamak(o['sezon-' + it.yarisSezon]) === it.kademe;
    return o[id] != null;
  }
  // Sunucudaki kayıt (GET /tirman/rank → kazan ya da maç sonundaki "odul" iletisi): { mac, galip, enSeri, temiz, hizli, odul: { kimlik: değer } }. hesap: hesabın kısa özeti.
  // Kopyanın yerine geçer. Hesap ilk kez gelince ya da değişince bu cihazda o ana dek kazanılan ödüller kazan.misafir'e ayrılır (yalnız bu cihazda görünür).
  // Dönüş: yeni açılan kimlikler
  function kazanYaz(save, v, hesap) {
    var L = [], s = function (x) { return typeof x === 'number' && isFinite(x) && x >= 0; };
    if (!v || typeof v !== 'object' || !hesap || !s(v.mac) || !s(v.galip) || !s(v.enSeri) || !s(v.temiz) || !v.odul || typeof v.odul !== 'object') return L;
    var K = kayit(save), once = {}, onceB = {}, id, ay;
    for (ay in SEZON_KOSTUM) onceB[ay] = sezonB(K, ay);
    ESYA.forEach(function (it) { if (it.yaris !== 'rank' && sahip(save, it.id)) once[it.id] = 1; });
    if (K.hesap !== hesap && (K.sahip.length || Object.keys(K.sezon).length)) {
      var M = K.misafir || (K.misafir = { sahip: [], sezon: {} });
      K.sahip.forEach(function (q) { if (M.sahip.indexOf(q) < 0) M.sahip.push(q); });
      for (ay in K.sezon) M.sezon[ay] = Math.max(K.sezon[ay], M.sezon[ay] == null ? 0 : M.sezon[ay]);
    }
    if (K.hesap && K.hesap !== hesap) K.rank = null;
    K.hesap = hesap; K.mac = v.mac; K.galip = v.galip; K.enSeri = v.enSeri; K.temiz = v.temiz; K.hizli = s(v.hizli) ? v.hizli : null; K.sahip = []; K.sezon = {};
    for (id in v.odul) {
      var m = /^sezon-(\d{4}-\d{2})$/.exec(id);
      if (m) { if (SEZON_KOSTUM[m[1]] && s(v.odul[id])) K.sezon[m[1]] = basamak(v.odul[id]); }
      else if (DIZIN[id] && (DIZIN[id].yaris === 'basarim' || DIZIN[id].yaris === 'iz')) K.sahip.push(id);
    }
    for (ay in SEZON_KOSTUM) { var a = SEZON_KOSTUM[ay] + '-'; if (onceB[ay] != null && K.kusan.atki === a + onceB[ay]) K.kusan.atki = a + sezonB(K, ay); } // basamak yükseldiyse kuşanılan da
    ESYA.forEach(function (it) { if (it.yaris !== 'rank' && it.yaris !== 'bas' && !once[it.id] && sahip(save, it.id)) L.push(it.id); });
    return L;
  }
  function tamam(K, b) { return b.id === 'hizli' ? K.hizli != null && K.hizli < AYAR.hizliSn : deger(K, b) >= b.hedef; }
  function deger(K, b) { return b.id === 'galip' ? K.galip : b.id === 'seri' ? K.enSeri : b.id === 'temiz' ? K.temiz : K.hizli; }
  // Bu cihazda artık oturum yok (oturum silindi ya da kayıt yedek koduyla başka cihaza geldi): son bilinen kopya kalır, sayım yeniden misafir gibi cihazda sürer
  function ayril(save) { var K = oku(save); if (!K.hesap) return false; K.hesap = null; return true; }
  // Sunucunun rank yanıtı: { sezon: 'YYYY-MM', puan, mac, enIyi, gecen?: { sezon, mac, enIyi } }. Eksik ya da bozuk yanıt hiçbir şey vermez.
  // Sezon kostümü yalnız sunucu yeni sezona geçtiğini söyleyince verilir: biten sezonun sonucu "gecen" alanından (v0.99.120),
  // o alan yoksa sunucunun o sezon için verdiği son yanıttan. Dönüş: yeni açılan kimlikler
  function gecerli(v) { return !!v && /^\d{4}-\d{2}$/.test(v.sezon) && v.enIyi === Math.floor(v.enIyi) && v.enIyi >= 0 && v.enIyi < RNK.KADEMELER.length && v.mac >= 0; }
  function rankYaz(save, v) {
    var L = [];
    if (!gecerli(v) || !(v.puan >= 0)) return L;
    var e = oku(save).rank; if (e && v.sezon < e.sezon) return L; // geciken eski yanıt
    var K = kayit(save);
    var yerel = !K.hesap && !v.kazan; // hesaplı kayıtta ödülü sunucu verir (kazanYaz); burada yalnız rank yazılır
    if (yerel && gecerli(v.gecen) && v.gecen.sezon < v.sezon) sezonVer(K, v.gecen, L);
    if (yerel && e && e.sezon < v.sezon && !(gecerli(v.gecen) && v.gecen.sezon === e.sezon)) sezonVer(K, e, L); // sunucunun o sezon için verdiği son yanıt
    K.rank = { sezon: v.sezon, puan: Math.floor(v.puan), mac: Math.floor(v.mac), enIyi: v.enIyi };
    if (yerel && v.mac > 0 && Math.max(v.enIyi, kademeNo(K)) >= AYAR.izKademe) ver(K, 'kombo-serit', L);
    return L;
  }
  function sezonVer(K, s, L) {
    var aile = SEZON_KOSTUM[s.sezon], b = basamak(s.enIyi); if (!aile || s.mac < AYAR.sezonMac) return;
    var once = K.sezon[s.sezon]; if (once != null && once >= b) return;
    K.sezon[s.sezon] = b; L.push(aile + '-' + b);
    if (K.kusan.atki === aile + '-' + once) K.kusan.atki = aile + '-' + b;
  }

  // ---------- arayüz listesi ----------
  // [{ id, esya, metin, v (metin değişkenleri), a, b (ilerleme), tamam }]: dört başarım ve iki kombo izi
  function liste(save) {
    var K = oku(save), L = BASARIM.map(function (b) {
      var t = sahip(save, b.esya), d = deger(K, b);
      return { id: b.id, esya: b.esya, metin: b.metin, v: { n: b.hedef }, a: b.id === 'hizli' ? d : Math.min(b.hedef, d), b: b.hedef, tamam: t };
    });
    L.push({ id: 'izKademe', esya: 'kombo-serit', metin: 'Ranked\'de {k} kademesine ulaş', v: { k: RNK.KADEMELER[AYAR.izKademe].ad }, a: sahip(save, 'kombo-serit') ? 1 : 0, b: 1, tamam: sahip(save, 'kombo-serit') });
    L.push({ id: 'izMac', esya: 'kombo-koz', metin: '{n} canlı maç', v: { n: AYAR.izMac }, a: Math.min(AYAR.izMac, K.mac), b: AYAR.izMac, tamam: sahip(save, 'kombo-koz') });
    return L;
  }
  // Sezon kostümü vitrini: { sezon, aile, aday (şimdiki basamak ya da null), sahip (basamak ya da null), mac }
  function vitrin(save, sezon) {
    var K = oku(save), s = sezon || simdiSezon(K); if (!SEZON_KOSTUM[s]) return null;
    return { sezon: s, aile: SEZON_KOSTUM[s], basamak: BASAMAK, sahip: sezonB(K, s), mac: K.rank && K.rank.sezon === s ? K.rank.mac : 0,
      aday: K.rank && K.rank.sezon === s && K.rank.mac >= AYAR.sezonMac ? basamak(K.rank.enIyi) : null };
  }

  var api = { ay: function () { return new Date(Date.now() + 108e5).toISOString().slice(0, 7); }, ACIK: ACIK, AYAR: AYAR, ESYA: ESYA, BASARIM: BASARIM, SEZON_KOSTUM: SEZON_KOSTUM, KOMBO_BAS: KOMBO_BAS, basamak: basamak, basamakAd: basamakAd, benim: function (id) { return !!DIZIN[id]; },
    oku: oku, sahip: sahip, kusanilan: kusanilan, kusan: kusan, birak: birak, gorunur: gorunur, goruldu: goruldu, gor: gor, macYaz: macYaz, artis: artis, hak: hak, izinli: izinli, kazanYaz: kazanYaz, ayril: ayril, rankYaz: rankYaz, liste: liste, vitrin: vitrin,
    rank: function (save) { var K = oku(save); return rankVar(K) ? { kademe: kademeNo(K), puan: K.rank.puan, sezon: K.rank.sezon, enIyi: K.rank.enIyi } : null; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuOdul = api;
})(typeof window !== 'undefined' ? window : this);
