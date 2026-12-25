/* Kuyu — ekonomi: cüzdan (ateşböceği), günlük giriş takvimi ve dolap (kozmetik mağaza).
   Kayıt nesnesi (save) üzerinde çalışır, DOM bilmez; Node'da da yüklenir (tools/ekonomi-test.js).
   Tarayıcıda window.KuyuEkonomi.

   Karar (2026-11-10): harcamalar kozmetik (v0.49'dan beri ayrıca devam hakkı); güçlendirme satılmaz. Para birimi ateşböceği.
   Kazanç: bölümde İLK KEZ alınan ateşböceği (aynı bölümü tekrar oynayıp kasılmaz), Sonsuz/Günlük koşuda
   toplanan her ateşböceği, görev, başarım kademesi, günlük giriş. Video ile ikiye katlama yalnızca oyuncu seçerse. */
(function (root) {
  'use strict';

  var GIRIS = [5, 5, 10, 10, 15, 15, 50];      // 7 günlük takvim; 7. günden sonra başa döner
  var KRALICE_ATES = 5;                         // v0.99.19 (İstişare 10): kraliçe ateşböceği, bölüm başına bir kez
  var GOREV_ATES = [5, 10, 15];                 // kolay / orta / zor görev
  var BASARIM_ATES = [10, 25, 50];              // bronz / gümüş / altın kademe

  // Dolap. Fiyatlar tools/ekonomi-olcum.js ile ölçülen kazanca göre (README → Ekonomi).
  // v0.99.17: metinler dile göre (js/dil.js); Node'da (testler) Türkçe
  function dilT(t, v) { var D = root && root.KuyuDil; return D ? D.T(t, v) : (v ? t.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : t); }
  var KATALOG = [
    // Karakterler (v0.76, İstişare 4 Aşama 2): renk alanı çizim anahtarıdır (js/karakter.js). Hepsi aynı boyut ve fizik, yalnız görünüş.
    // Nadirlik: Nadir · Destansı · Efsane; etkinlik karakterleri Market'te satılmaz (etkinlik: nereden geldiği).
    { id: 'kr-cira', tur: 'karakter', ad: 'Çıra', renk: 'cira', fiyat: 0, nadir: 'baslangic' },
    { id: 'kr-kibrit', tur: 'karakter', ad: 'Kibrit', renk: 'kibrit', fiyat: 240, nadir: 'nadir' },
    { id: 'kr-mum', tur: 'karakter', ad: 'Mum', renk: 'mum', fiyat: 260, nadir: 'nadir' },
    { id: 'kr-komur', tur: 'karakter', ad: 'Kömür', renk: 'komur', fiyat: 280, nadir: 'nadir' },
    { id: 'kr-bocek', tur: 'karakter', ad: 'Ateş böceği', renk: 'bocek', fiyat: 520, nadir: 'destansi' },
    { id: 'kr-ruh', tur: 'karakter', ad: 'Fener ruhu', renk: 'ruh', fiyat: 560, nadir: 'destansi' },
    { id: 'kr-volkan', tur: 'karakter', ad: 'Volkan taşı', renk: 'volkan', fiyat: 600, nadir: 'destansi' },
    { id: 'kr-yildiz', tur: 'karakter', ad: 'Yıldız kayması', renk: 'yildiz', fiyat: 1200, nadir: 'efsane' },
    { id: 'kr-anka', tur: 'karakter', ad: 'Anka yavrusu', renk: 'anka', nadir: 'efsane', etkinlik: 'Sezon 1 ödülü' },
    // Baş ve Yüz takıları (v0.76); "Yok" bedava varsayılan
    { id: 'bas-yok', tur: 'bas', ad: 'Yok', renk: '', fiyat: 0 },
    { id: 'bas-bere', tur: 'bas', ad: 'Bere', renk: 'bere', fiyat: 70 },
    { id: 'bas-kask', tur: 'bas', ad: 'Madenci kaskı', renk: 'kask', fiyat: 220 },
    { id: 'bas-silindir', tur: 'bas', ad: 'Silindir şapka', renk: 'silindir', fiyat: 300 },
    { id: 'bas-tac', tur: 'bas', ad: 'Taç', renk: 'tac', fiyat: 650 },
    { id: 'yuz-yok', tur: 'yuz', ad: 'Yok', renk: '', fiyat: 0 },
    { id: 'yuz-gozluk', tur: 'yuz', ad: 'Güneş gözlüğü', renk: 'gozluk', fiyat: 90 },
    { id: 'yuz-biyik', tur: 'yuz', ad: 'Bıyık', renk: 'biyik', fiyat: 100 },
    { id: 'yuz-monokl', tur: 'yuz', ad: 'Monokl', renk: 'monokl', fiyat: 200 },
    { id: 'yuz-maske', tur: 'yuz', ad: 'Kahraman maskesi', renk: 'maske', fiyat: 260 },
    // Renk (eski "Kahraman" gövdeleri, v0.76): her karaktere uygulanan boya. Özgün: her karakterin kendi rengi (Çıra'da turuncu).
    { id: 'govde-turuncu', tur: 'govde', ad: 'Özgün', renk: '#f26a3a', renk2: '#b8401b', fiyat: 0 },
    { id: 'govde-deniz', tur: 'govde', ad: 'Deniz', renk: '#3aa0f2', renk2: '#1b5fb8', fiyat: 60 },
    { id: 'govde-cimen', tur: 'govde', ad: 'Çimen', renk: '#5cc45a', renk2: '#2f7d2d', fiyat: 60 },
    { id: 'govde-lavanta', tur: 'govde', ad: 'Lavanta', renk: '#a77cf2', renk2: '#6a45b8', fiyat: 90 },
    { id: 'govde-pembe', tur: 'govde', ad: 'Pembe', renk: '#f27ab0', renk2: '#b8457a', fiyat: 90 },
    { id: 'govde-gece', tur: 'govde', ad: 'Gece', renk: '#4a5680', renk2: '#252b45', fiyat: 120 },
    { id: 'govde-altin', tur: 'govde', ad: 'Altın', renk: '#f2c23a', renk2: '#b88a1b', fiyat: 150 },
    { id: 'govde-nar', tur: 'govde', ad: 'Nar', renk: '#e23b4a', renk2: '#8f1d2a', fiyat: 220 },
    { id: 'govde-buz', tur: 'govde', ad: 'Buz', renk: '#bfeaff', renk2: '#6fb6d8', fiyat: 300 },
    { id: 'govde-golge', tur: 'govde', ad: 'Gölge', renk: '#3a3f52', renk2: '#14161f', fiyat: 450 },
    { id: 'govde-ay', tur: 'govde', ad: 'Ay ışığı', renk: '#f4f1e0', renk2: '#b9b39a', fiyat: 700 },
    { id: 'govde-koz', tur: 'govde', ad: 'Köz', renk: '#ff5a2a', renk2: '#7a1a0a', isik: 14 },
    { id: 'govde-gunes', tur: 'govde', ad: 'Güneş', renk: '#fff0a8', renk2: '#f2b23a', isik: 20 },
    // kanca biçimi (renk alanı biçim adı)
    { id: 'kanca-ok', tur: 'kanca', ad: 'Ok', renk: 'ok', fiyat: 0 },
    { id: 'kanca-capa', tur: 'kanca', ad: 'Çapa', renk: 'capa', fiyat: 50 },
    { id: 'kanca-yildiz', tur: 'kanca', ad: 'Yıldız', renk: 'yildiz', fiyat: 80 },
    { id: 'kanca-kalp', tur: 'kanca', ad: 'Kalp', renk: 'kalp', fiyat: 100 },
    { id: 'kanca-hilal', tur: 'kanca', ad: 'Hilal', renk: 'hilal', fiyat: 160 },
    { id: 'kanca-elmas', tur: 'kanca', ad: 'Elmas', renk: 'elmas', fiyat: 260 },
    { id: 'atki-turkuaz', tur: 'atki', ad: 'Turkuaz', renk: '#2fb3a6', fiyat: 0 },
    { id: 'atki-kiraz', tur: 'atki', ad: 'Kiraz', renk: '#e2445c', fiyat: 40 },
    { id: 'atki-mor', tur: 'atki', ad: 'Mor', renk: '#9b6bff', fiyat: 40 },
    { id: 'atki-altin', tur: 'atki', ad: 'Altın', renk: '#f2c23a', fiyat: 70 },
    { id: 'atki-gece', tur: 'atki', ad: 'Gece', renk: '#3b4fc4', fiyat: 70 },
    { id: 'atki-pembe', tur: 'atki', ad: 'Pembe', renk: '#ff8fc8', fiyat: 100 },
    { id: 'atki-kar', tur: 'atki', ad: 'Kar', renk: '#eef6f4', fiyat: 130 },
    { id: 'atki-zumrut', tur: 'atki', ad: 'Zümrüt', renk: '#35c27a', fiyat: 160 },
    { id: 'atki-gokkusagi', tur: 'atki', ad: 'Gökkuşağı', renk: 'gokkusagi', fiyat: 300 },
    { id: 'atki-fener', tur: 'atki', ad: 'Fener', renk: '#ffb84a', isik: 6 },
    // Sırt (v0.76): atkıların yanında pelerin ve kanat (sekil); renk takının rengi
    { id: 'atki-pelerin', tur: 'atki', ad: 'Mor pelerin', renk: '#9b5cff', sekil: 'pelerin', fiyat: 260 },
    { id: 'atki-pelerin-kor', tur: 'atki', ad: 'Kor pelerin', renk: '#e2392f', sekil: 'pelerin', fiyat: 360 },
    { id: 'atki-kanat', tur: 'atki', ad: 'Melek kanadı', renk: '#e8f6ff', sekil: 'kanat', fiyat: 600 },
    { id: 'ip-keten', tur: 'ip', ad: 'Keten', renk: '#eadfc4', fiyat: 0 },
    { id: 'ip-gok', tur: 'ip', ad: 'Gök', renk: '#8fd6ff', fiyat: 30 },
    { id: 'ip-zumrut', tur: 'ip', ad: 'Zümrüt', renk: '#5fd39a', fiyat: 50 },
    { id: 'ip-altin', tur: 'ip', ad: 'Altın', renk: '#ffd36b', fiyat: 60 },
    { id: 'ip-ates', tur: 'ip', ad: 'Ateş', renk: '#ff7a3a', fiyat: 90 },
    { id: 'ip-gumus', tur: 'ip', ad: 'Gümüş', renk: '#d6dee6', fiyat: 130 },
    { id: 'ip-mor', tur: 'ip', ad: 'Mor', renk: '#b58cff', fiyat: 160 },
    { id: 'ip-gokkusagi', tur: 'ip', ad: 'Gökkuşağı', renk: 'gokkusagi', fiyat: 400 },
    { id: 'ip-fitil', tur: 'ip', ad: 'Fitil', renk: '#ffe2a0', isik: 9 },
    { id: 'iz-atki', tur: 'iz', ad: 'Atkı rengi', renk: 'atki', fiyat: 0 },
    { id: 'iz-kar', tur: 'iz', ad: 'Kar', renk: '#e8f4f2', fiyat: 40 },
    { id: 'iz-mor', tur: 'iz', ad: 'Mor', renk: '#b58cff', fiyat: 60 },
    { id: 'iz-altin', tur: 'iz', ad: 'Altın', renk: '#ffd36b', fiyat: 80 },
    { id: 'iz-ates', tur: 'iz', ad: 'Ateş', renk: '#ff7a3a', fiyat: 120 },
    { id: 'iz-buz', tur: 'iz', ad: 'Buz', renk: '#8fd6ff', fiyat: 150 },
    { id: 'iz-gokkusagi', tur: 'iz', ad: 'Gökkuşağı', renk: 'gokkusagi', fiyat: 250 },
    { id: 'iz-kivilcim', tur: 'iz', ad: 'Kıvılcım', renk: '#ffe9a8', isik: 3 },
    { id: 'iz-samanyolu', tur: 'iz', ad: 'Samanyolu', renk: '#dfe9ff', isik: 17 },
    // alev rengi (v0.53): akışta alevlenince Çıra'nın çevresindeki alev; renk tabanı, renk2 ucu (TAM ALEV)
    { id: 'alev-kor', tur: 'alev', ad: 'Kor', renk: '#ff9a3c', renk2: '#ffe08a', fiyat: 0 },
    { id: 'alev-mavi', tur: 'alev', ad: 'Mavi alev', renk: '#3aa0f2', renk2: '#c8f0ff', fiyat: 200 },
    { id: 'alev-yesil', tur: 'alev', ad: 'Yeşil alev', renk: '#3ecf6a', renk2: '#d9ffb0', fiyat: 280 },
    { id: 'alev-mor', tur: 'alev', ad: 'Mor alev', renk: '#a05cff', renk2: '#f0d0ff', fiyat: 360 },
    { id: 'alev-beyaz', tur: 'alev', ad: 'Ak alev', renk: '#dfe9ff', renk2: '#ffffff', fiyat: 600 },
    { id: 'alev-altin', tur: 'alev', ad: 'Altın alev', renk: '#f2b23a', renk2: '#fff6c8', isik: 11 },
    // Haftalık lig görünümleri (v0.64): satın alınmaz, o lige ulaşınca açılır (lig: LIG sırası)
    { id: 'atki-altin-lig', tur: 'atki', ad: 'Altın lig', renk: '#f2c94c', lig: 2 },
    { id: 'iz-elmas', tur: 'iz', ad: 'Elmas', renk: '#9fe8ff', lig: 3 },
    { id: 'alev-fener-lig', tur: 'alev', ad: 'Fener alevi', renk: '#ffe08a', renk2: '#ffffff', lig: 4 },
    // Bölge sonu ödülleri (v0.99.5, İstişare 8 P1·6, Törehan 29/11): bölgenin son bölümü ilk kez geçilince verilir; satılmaz,
    // kutudan çıkmaz (etkinlik alanı "nereden geldiği"). bolgeOdul: bölge + yolculuk (1 ilk, 2 ikinci).
    { id: 'atki-yosun', tur: 'atki', ad: 'Yosun pelerin', renk: '#5f8a55', sekil: 'pelerin', bolgeOdul: 'tas1', etkinlik: 'Taş Kuyu sonu ödülü' },
    { id: 'iz-gece-tasi', tur: 'iz', ad: 'Gece taşı', renk: '#9fb3d9', bolgeOdul: 'tas2', etkinlik: 'Taş Kuyu · ikinci yolculuk sonu ödülü' },
    { id: 'govde-maden-feneri', tur: 'govde', ad: 'Maden feneri', renk: '#ffcf6a', renk2: '#a0601a', bolgeOdul: 'maden1', etkinlik: 'Maden sonu ödülü' },
    { id: 'ip-komur', tur: 'ip', ad: 'Kömür ip', renk: '#4a4550', bolgeOdul: 'maden2', etkinlik: 'Maden · ikinci yolculuk sonu ödülü' },
    { id: 'atki-kristal-kanat', tur: 'atki', ad: 'Kristal kanat', renk: '#c4b2ff', sekil: 'kanat', bolgeOdul: 'kristal1', etkinlik: 'Kristal Mağara sonu ödülü' },
    { id: 'ip-kristal', tur: 'ip', ad: 'Kristal ip', renk: '#b48cff', bolgeOdul: 'kristal2', etkinlik: 'Kristal Mağara · ikinci yolculuk sonu ödülü' },
    { id: 'atki-kule-bayragi', tur: 'atki', ad: 'Kule bayrağı', renk: '#d94a3a', sekil: 'pelerin', bolgeOdul: 'kule1', etkinlik: 'Eski Kule sonu ödülü' },
    { id: 'alev-yildiz', tur: 'alev', ad: 'Yıldız alevi', renk: '#bfe3ff', renk2: '#ffffff', bolgeOdul: 'kule2', etkinlik: 'Eski Kule · ikinci yolculuk sonu ödülü' },
    // Profil çerçevesi ve rozet (v0.99.60, aylık pass): yalnız arayüzde görünür (ana ekrandaki profil düğmesi, Profil, Kapışma VS kartı);
    // oyunun içinde çizilmez. "Yok" bedava varsayılan.
    { id: 'cerceve-yok', tur: 'cerceve', ad: 'Yok', renk: '', fiyat: 0 },
    { id: 'rozet-yok', tur: 'rozet', ad: 'Yok', renk: '', fiyat: 0 },
    // Aylık pass sezon görünümleri (v0.99.60, İstişare 12, Törehan 07/12): Market'te satılmaz, kutudan çıkmaz (etkinlik),
    // yalnız sezon şeridinden gelir (js/pass.js). pass: 'p' ücretli şerit, 'u' ücretsiz şerit; basamak: şeritteki yeri.
    { id: 'ip-kuzey', tur: 'ip', ad: 'Kuzey ışığı', renk: 'kuzey', nadir: 'destansi', sezon: '2027-01', pass: 'p', basamak: 1, etkinlik: 'Ocak 2027 sezonu' },
    { id: 'bas-kulaklik', tur: 'bas', ad: 'Kulaklık', renk: 'kulaklik', nadir: 'destansi', sezon: '2027-01', pass: 'p', basamak: 6, etkinlik: 'Ocak 2027 sezonu' },
    { id: 'cerceve-buz', tur: 'cerceve', ad: 'Buz çerçeve', renk: 'buz', nadir: 'destansi', sezon: '2027-01', pass: 'p', basamak: 12, etkinlik: 'Ocak 2027 sezonu' },
    { id: 'yuz-kayak', tur: 'yuz', ad: 'Kayak gözlüğü', renk: 'kayak', nadir: 'destansi', sezon: '2027-01', pass: 'p', basamak: 18, etkinlik: 'Ocak 2027 sezonu' },
    { id: 'rozet-kar', tur: 'rozet', ad: 'Kar tanesi', renk: 'kar', nadir: 'efsane', sezon: '2027-01', pass: 'p', basamak: 24, etkinlik: 'Ocak 2027 sezonu' },
    { id: 'kr-buz', tur: 'karakter', ad: 'Buz feneri', renk: 'buz', nadir: 'efsane', sezon: '2027-01', pass: 'p', basamak: 30, etkinlik: 'Ocak 2027 sezonu' },
    { id: 'rozet-kar-sade', tur: 'rozet', ad: 'Kar tanesi (sade)', renk: 'kar-sade', nadir: 'nadir', sezon: '2027-01', pass: 'u', basamak: 30, etkinlik: 'Ocak 2027 sezonu' },
    // Şubat 2027 "Demirhane" (İstişare 13). İpte renk düz karşılığı (menüler), sekil 'kizgin' koşudaki boya ve süs (karakter.js → IP)
    { id: 'ip-kizgin', tur: 'ip', ad: 'Kızgın tel', renk: '#ff9a3c', sekil: 'kizgin', nadir: 'destansi', sezon: '2027-02', pass: 'p', basamak: 1, etkinlik: 'Şubat 2027 sezonu' },
    { id: 'bas-siper', tur: 'bas', ad: 'Kaynak siperi', renk: 'siper', nadir: 'destansi', sezon: '2027-02', pass: 'p', basamak: 6, etkinlik: 'Şubat 2027 sezonu' },
    { id: 'cerceve-demir', tur: 'cerceve', ad: 'Dövme demir', renk: 'demir', nadir: 'destansi', sezon: '2027-02', pass: 'p', basamak: 12, etkinlik: 'Şubat 2027 sezonu' },
    { id: 'atki-cekic', tur: 'atki', ad: 'Çapraz çekiçler', renk: '#a8683a', sekil: 'cekic', nadir: 'destansi', sezon: '2027-02', pass: 'p', basamak: 18, etkinlik: 'Şubat 2027 sezonu' },
    { id: 'rozet-ors', tur: 'rozet', ad: 'Örs', renk: 'ors', nadir: 'efsane', sezon: '2027-02', pass: 'p', basamak: 24, etkinlik: 'Şubat 2027 sezonu' },
    { id: 'kr-pota', tur: 'karakter', ad: 'Pota', renk: 'pota', nadir: 'efsane', sezon: '2027-02', pass: 'p', basamak: 30, etkinlik: 'Şubat 2027 sezonu' },
    { id: 'rozet-ors-sade', tur: 'rozet', ad: 'Örs (sade)', renk: 'ors-sade', nadir: 'nadir', sezon: '2027-02', pass: 'u', basamak: 30, etkinlik: 'Şubat 2027 sezonu' },
    // Mart 2027 "Kristal Bahçe" (İstişare 13)
    { id: 'ip-sarmasik', tur: 'ip', ad: 'Sarmaşık', renk: '#79b04c', sekil: 'sarmasik', nadir: 'destansi', sezon: '2027-03', pass: 'p', basamak: 1, etkinlik: 'Mart 2027 sezonu' },
    { id: 'bas-cicektac', tur: 'bas', ad: 'Çiçek tacı', renk: 'cicektac', nadir: 'destansi', sezon: '2027-03', pass: 'p', basamak: 6, etkinlik: 'Mart 2027 sezonu' },
    { id: 'cerceve-kristaldal', tur: 'cerceve', ad: 'Kristal dal', renk: 'kristaldal', nadir: 'destansi', sezon: '2027-03', pass: 'p', basamak: 12, etkinlik: 'Mart 2027 sezonu' },
    { id: 'yuz-yaprakmonokl', tur: 'yuz', ad: 'Yaprak monokl', renk: 'yaprakmonokl', nadir: 'destansi', sezon: '2027-03', pass: 'p', basamak: 18, etkinlik: 'Mart 2027 sezonu' },
    { id: 'rozet-kristalcicek', tur: 'rozet', ad: 'Kristal çiçek', renk: 'kristalcicek', nadir: 'efsane', sezon: '2027-03', pass: 'p', basamak: 24, etkinlik: 'Mart 2027 sezonu' },
    { id: 'kr-tomurcuk', tur: 'karakter', ad: 'Kristal tomurcuk', renk: 'tomurcuk', nadir: 'efsane', sezon: '2027-03', pass: 'p', basamak: 30, etkinlik: 'Mart 2027 sezonu' },
    { id: 'rozet-kristalcicek-sade', tur: 'rozet', ad: 'Kristal çiçek (sade)', renk: 'kristalcicek-sade', nadir: 'nadir', sezon: '2027-03', pass: 'u', basamak: 30, etkinlik: 'Mart 2027 sezonu' },
    // Nisan 2027 "Saat Kulesi" (İstişare 13)
    { id: 'ip-saatzincir', tur: 'ip', ad: 'Saat zinciri', renk: '#e3b04b', sekil: 'saatzincir', nadir: 'destansi', sezon: '2027-04', pass: 'p', basamak: 1, etkinlik: 'Nisan 2027 sezonu' },
    { id: 'bas-anahtar', tur: 'bas', ad: 'Kurma anahtarı', renk: 'anahtar', nadir: 'destansi', sezon: '2027-04', pass: 'p', basamak: 6, etkinlik: 'Nisan 2027 sezonu' },
    { id: 'cerceve-kadran', tur: 'cerceve', ad: 'Kadran', renk: 'kadran', nadir: 'destansi', sezon: '2027-04', pass: 'p', basamak: 12, etkinlik: 'Nisan 2027 sezonu' },
    { id: 'atki-carklar', tur: 'atki', ad: 'Saat çarkları', renk: '#3fa893', sekil: 'carklar', nadir: 'destansi', sezon: '2027-04', pass: 'p', basamak: 18, etkinlik: 'Nisan 2027 sezonu' },
    { id: 'rozet-calarsaat', tur: 'rozet', ad: 'Masa saati', renk: 'calarsaat', nadir: 'efsane', sezon: '2027-04', pass: 'p', basamak: 24, etkinlik: 'Nisan 2027 sezonu' },
    { id: 'kr-calarsaat', tur: 'karakter', ad: 'Çalar saat', renk: 'calarsaat', nadir: 'efsane', sezon: '2027-04', pass: 'p', basamak: 30, etkinlik: 'Nisan 2027 sezonu' },
    { id: 'rozet-calarsaat-sade', tur: 'rozet', ad: 'Masa saati (sade)', renk: 'calarsaat-sade', nadir: 'nadir', sezon: '2027-04', pass: 'u', basamak: 30, etkinlik: 'Nisan 2027 sezonu' },
    // Mayıs 2027 "Bal Kovanı" (İstişare 13)
    { id: 'ip-bal', tur: 'ip', ad: 'Bal ipi', renk: '#ffc233', sekil: 'bal', nadir: 'destansi', sezon: '2027-05', pass: 'p', basamak: 1, etkinlik: 'Mayıs 2027 sezonu' },
    { id: 'bas-hasirkovan', tur: 'bas', ad: 'Hasır kovan', renk: 'hasirkovan', nadir: 'destansi', sezon: '2027-05', pass: 'p', basamak: 6, etkinlik: 'Mayıs 2027 sezonu' },
    { id: 'cerceve-cita', tur: 'cerceve', ad: 'Kovan çıtası', renk: 'cita', nadir: 'destansi', sezon: '2027-05', pass: 'p', basamak: 12, etkinlik: 'Mayıs 2027 sezonu' },
    { id: 'yuz-papatya', tur: 'yuz', ad: 'Papatya', renk: 'papatya', nadir: 'destansi', sezon: '2027-05', pass: 'p', basamak: 18, etkinlik: 'Mayıs 2027 sezonu' },
    { id: 'rozet-petek', tur: 'rozet', ad: 'Petek', renk: 'petek', nadir: 'efsane', sezon: '2027-05', pass: 'p', basamak: 24, etkinlik: 'Mayıs 2027 sezonu' },
    { id: 'kr-ari', tur: 'karakter', ad: 'Arı', renk: 'ari', nadir: 'efsane', sezon: '2027-05', pass: 'p', basamak: 30, etkinlik: 'Mayıs 2027 sezonu' },
    { id: 'rozet-petek-sade', tur: 'rozet', ad: 'Petek (sade)', renk: 'petek-sade', nadir: 'nadir', sezon: '2027-05', pass: 'u', basamak: 30, etkinlik: 'Mayıs 2027 sezonu' }
  ];
  // v0.99.54 (Sarnıç, Törehan onayı 07/12; docs/sarnic-yayin-taslak.md §2): 4 Market eşyası + bölge sonu ödülü. Sarnıç gizliyken
  // katalogda hiç yok (Market, vitrin, kutu, haftanın ürünü bugünkü gibi); yalnız ?sarnic=1 ile (Node'da SARNIC=1) eklenir.
  // Su damlası sezon şeridine aday (serit); şerit gelene dek Market'te satılır.
  var SARNIC_ESYA = /[?&]sarnic=1(&|$)/.test((root && root.location && root.location.search) || '') ||
    (typeof process !== 'undefined' && process.env && process.env.SARNIC === '1');
  if (SARNIC_ESYA) KATALOG.push(
    { id: 'ip-yosun', tur: 'ip', ad: 'Yosun ip', renk: '#4fae8c', fiyat: 80, sarnic: true },
    { id: 'iz-damla', tur: 'iz', ad: 'Su damlası', renk: '#7fe0d4', fiyat: 180, sarnic: true, serit: true },
    { id: 'govde-sarnic', tur: 'govde', ad: 'Sarnıç', renk: '#2fb3a6', renk2: '#17665f', fiyat: 260, sarnic: true },
    { id: 'alev-turkuaz', tur: 'alev', ad: 'Turkuaz alev', renk: '#2fd3c0', renk2: '#d8fff8', fiyat: 520, sarnic: true },
    { id: 'atki-sarnic', tur: 'atki', ad: 'Sarnıç pelerini', renk: '#2a8f86', sekil: 'pelerin', bolgeOdul: 'sarnic1', etkinlik: 'Sarnıç sonu ödülü', sarnic: true });
  // v0.99.118 (Görev 45, js/odul.js): yarışla kazanılan ödüller; yalnız ?yaris=2 (Node'da YARIS=2) ile katalogda. Sahiplik ve kuşanma deneme kaydında
  // (save.yaris.kazan), save.dolap'a yazılmaz. Satılmaz, kutudan çıkmaz (fiyat yok).
  var OD = (root && root.KuyuOdul) || (typeof require === 'function' ? require('./odul.js') : null);
  if (OD && !OD.ACIK) OD = null;
  if (OD) KATALOG.push.apply(KATALOG, OD.ESYA);
  // Yuvalar (v0.76): sıra Koleksiyon ve Market sekmelerinin sırasıdır. İç adlar (govde, atki) eski kayıtlar için aynı kaldı.
  // v0.99.60: Çerçeve ve Rozet (aylık pass) sonda; Market'te satılık eşyası olmayan tür Market sekmelerinde görünmez (satilikTurler)
  var TURLER = { karakter: 'Karakter', govde: 'Renk', bas: 'Baş', yuz: 'Yüz', atki: 'Sırt', kanca: 'Kanca', ip: 'İp', iz: 'Uçuş izi', alev: 'Alev', cerceve: 'Çerçeve', rozet: 'Rozet' };
  var VARSAYILAN = { karakter: 'kr-cira', govde: 'govde-turuncu', bas: 'bas-yok', yuz: 'yuz-yok', atki: 'atki-turkuaz', ip: 'ip-keten', kanca: 'kanca-ok', iz: 'iz-atki', alev: 'alev-kor', cerceve: 'cerceve-yok', rozet: 'rozet-yok' };
  var VARSAYILAN_SAYI = Object.keys(VARSAYILAN).length; // başarım "Koleksiyoncu" bedava varsayılanları saymaz
  if (OD) { TURLER.kombo = 'Kombo izi'; VARSAYILAN.kombo = OD.KOMBO_BAS; }
  // Nadirlik (v0.76): açıkça verilmediyse fiyattan, ışık seviyesinden ya da ligden çıkar
  var NADIRLIK = { baslangic: 'Başlangıç', sira: 'Sıradan', nadir: 'Nadir', destansi: 'Destansı', efsane: 'Efsane' };
  function nadirlik(it) {
    if (!it) return 'sira';
    if (it.nadir) return it.nadir;
    if (it.lig != null) return it.lig >= 3 ? 'efsane' : 'destansi';
    if (it.isik) return it.isik >= 14 ? 'efsane' : it.isik >= 8 ? 'destansi' : 'nadir';
    var f = it.fiyat || 0;
    return f <= 150 ? 'sira' : f <= 420 ? 'nadir' : f <= 950 ? 'destansi' : 'efsane';
  }
  // Işık yolu (v0.53): ömür boyu kazanılan ateşböceği (harcamak düşürmez) 20 ışık seviyesine bölünür. İlk 10 seviye
  // v0.40'taki "Kuyunun ışığı"; 11–20 uzun vadeli hedef. Bazı seviyeler satın alınamayan bir görünüm açar (isik: N).
  // v0.99.17: eşya adları ve "nereden açılır" yazıları dile göre (js/dil.js; dil değişince sayfa yeniden yüklenir, Node'da Türkçe)
  (function () {
    var D = root && root.KuyuDil; if (!D || D.aktif() === 'tr') return;
    KATALOG.forEach(function (it) { it.ad = D.T(it.ad); if (it.etkinlik) it.etkinlik = D.T(it.etkinlik); });
  })();
  var ISIK = [0, 25, 60, 120, 200, 320, 480, 700, 1000, 1400, 2000, 2700, 3500, 4400, 5400, 6500, 7700, 9000, 10500, 12000, 14000];
  function isikSeviye(save) {
    var n = (save.cuzdan && save.cuzdan.kazanilan) || 0, sv = 0;
    while (sv + 1 < ISIK.length && n >= ISIK[sv + 1]) sv++;
    return sv;
  }
  // Işık seviyesiyle açılan görünümler dolaba eklenir (kuşanmak oyuncunun seçimi). Yeni eklenenleri döner.
  function isikOdul(save) {
    var sv = isikSeviye(save), yeni = [];
    KATALOG.forEach(function (it) { if (it.isik && it.isik <= sv && save.dolap.sahip.indexOf(it.id) < 0) { save.dolap.sahip.push(it.id); yeni.push(it); } });
    return yeni;
  }
  function isikSiradaki(save) {
    var sv = isikSeviye(save), en = null;
    KATALOG.forEach(function (it) { if (it.isik && it.isik > sv && (!en || it.isik < en.isik)) en = it; });
    return en;
  }

  function item(id) { for (var i = 0; i < KATALOG.length; i++) if (KATALOG[i].id === id) return KATALOG[i]; return null; }

  // Eski kayıtlar: başlangıç bakiyesi bölümlerde toplanmış ateşböcekleri (zaten kazanılmıştı).
  function ensure(save) {
    if (!save.cuzdan) {
      var ff = 0, b = save.best || {};
      for (var k in b) ff += b[k].ff || 0;
      save.cuzdan = { ates: ff, kazanilan: ff, harcanan: 0 };
    }
    if (!save.dolap) save.dolap = { sahip: [], kusan: {} };
    // her türün bedava varsayılanı sahip olunur ve kuşanılır (sonradan eklenen türler eski kayıtlara da gelir)
    Object.keys(VARSAYILAN).forEach(function (t) {
      if (OD && OD.benim(VARSAYILAN[t])) return; // gerçek koleksiyona yazılmaz
      if (save.dolap.sahip.indexOf(VARSAYILAN[t]) < 0) save.dolap.sahip.push(VARSAYILAN[t]);
      if (!save.dolap.kusan[t]) save.dolap.kusan[t] = VARSAYILAN[t];
    });
    if (!save.giris) save.giris = { gun: 0, son: null, toplam: 0 };
    isikOdul(save);
    return save;
  }

  function kazan(save, n) {
    ensure(save);
    n = Math.max(0, Math.floor(n || 0));
    save.cuzdan.ates += n; save.cuzdan.kazanilan += n;
    isikOdul(save);
    return n;
  }
  // ---------- Altın (v0.99.33, İstişare 11 Görev 2, Törehan 05/12) ----------
  // İkinci para (İngilizce coin); ateşböceğinden ayrı. Şimdilik yalnız ranked Kapışma girişinde harcanır.
  // Normal oyunda bazı ateşböceklerinin üstünde taşınır (ateşböceği yine sayılır). Hangisinin taşıdığı üreticinin rastgele
  // sayısına dokunmayan ayrı bir özetle belirlenir (kaynak, gün, ateşböceğinin yeri). Altının ana kaynağı Günlük Kuyu
  // (Törehan 05/12: olağan günde tavanın ~6–7'si Günlük'ten, ~3–4'ü Hikâye'den). Hikâye'de olasılık sıradaki (geçilmemiş)
  // bölümde tam; geçilmiş bölümde sıradakine uzaklıkla doğru orantılı azalır, 30 bölüm geride sıfır. Günlük her gün tam.
  // Haftalık ve Kapışma altın vermez; zincir ve kraliçe ateşböceği taşımaz (karışmasın). Normal oyundan günde en çok 10
  // (tavan); aynı gün aynı yerde alınan altın bir daha çıkmaz (alınmayan durur). Ödeme ateşböceği kuralıyla: Hikâye'de
  // bölüm geçilince, Günlük'te koşu bitince.
  // Ranked: giriş 10 (iki oyuncu öder, pot 20), kazanan 17 alır (Törehan 05/12; önce 14), 3 silinir; ranked ilk açılınca
  // bir kez 30 hediye.
  // v0.99.34 (Fable 05/12): Günlük Kuyu'yu bitirene (500 m) günde bir kez +gunlukBitis altın (tavana dahil).
  var ALTIN = { tavan: 10, olasilik: 0.25, gunlukOlasilik: 1, gunlukBitis: 2, uzaklik: 30, giris: 10, kazanc: 17, hediye: 30 };
  function ozet01(str) { var h = 2166136261 >>> 0; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; }
  // Hikâye bölümü n için olasılık (siradaki: oyuncunun henüz geçmediği ilk bölüm)
  function altinOlasilik(siradaki, n) { var d = siradaki - n; return d <= 0 ? ALTIN.olasilik : d >= ALTIN.uzaklik ? 0 : ALTIN.olasilik * (1 - d / ALTIN.uzaklik); }
  function altinKayit(save, gun) {
    if (!save.altin) save.altin = { bakiye: 0, kazanilan: 0, harcanan: 0, gun: null, bugun: 0, alinan: {}, hediye: false, mac: 0 };
    var a = save.altin;
    if (gun && a.gun !== gun) { a.gun = gun; a.bugun = 0; a.alinan = {}; }
    return a;
  }
  // Ateşböceğinin kalıcı kimliği (yeri; sonsuz kuyu eski ateşböceklerini dizi dışına attığı için sıra kullanılmaz)
  function altinId(f) { return Math.round(f.x) + ':' + Math.round(f.y); }
  function altinUygun(f) { return !!f && f.zincir == null && !(f.ring && f.ring.kralice); }
  // Bu ateşböceği bugün altın taşıyor mu (kaynak: 'b12' bölüm, 'g' Günlük; idx: altinId)
  function altinTasir(save, gun, kaynak, idx, P) {
    if (!(P > 0)) return false;
    var a = altinKayit(save, gun), al = a.alinan[kaynak];
    if (al && al.indexOf(idx) >= 0) return false; // bugün alındı: bir daha görünmez
    return ozet01('altin|' + kaynak + '|' + gun + '|' + idx) < P;
  }
  // Toplanan altınları öde (tavana dek). Döner: ödenen sayı
  function altinOde(save, gun, kaynak, idxler) {
    var a = altinKayit(save, gun), n = 0;
    if (!a.alinan[kaynak]) a.alinan[kaynak] = [];
    (idxler || []).forEach(function (i) {
      if (a.alinan[kaynak].indexOf(i) >= 0 || a.bugun >= ALTIN.tavan) return;
      a.alinan[kaynak].push(i); a.bugun++; a.bakiye++; a.kazanilan++; n++;
    });
    return n;
  }
  // Günlük bitiş altınının kimlikleri (altinOde 'g' kaynağıyla; aynı gün bir kez)
  function altinBitisIdler() { var L = []; for (var i = 1; i <= ALTIN.gunlukBitis; i++) L.push('bitis:' + i); return L; }
  function altinTavanda(save, gun) { return altinKayit(save, gun).bugun >= ALTIN.tavan; }
  // Tavansız altın (ileride pass ve video ödülü)
  function altinVer(save, n) { var a = altinKayit(save); n = Math.max(0, Math.floor(n || 0)); a.bakiye += n; a.kazanilan += n; return n; }
  function altinHediye(save) { var a = altinKayit(save); if (a.hediye) return 0; a.hediye = true; return altinVer(save, ALTIN.hediye); }
  // Ranked giriş: maç başlayınca (geri sayım bitince) kesilir. Yetmezse false (eksik: altinEksik)
  function altinEksik(save) { return Math.max(0, ALTIN.giris - altinKayit(save).bakiye); }
  function altinGiris(save) { var a = altinKayit(save); if (a.bakiye < ALTIN.giris) return false; a.bakiye -= ALTIN.giris; a.harcanan += ALTIN.giris; a.mac++; return true; }
  function altinSonuc(save, kazandi) { return kazandi ? altinVer(save, ALTIN.kazanc) : 0; }

  // Bölüm sonu: yalnızca önceki en iyiyi aşan (ilk kez alınan) ateşböcekleri ödenir.
  function bolumOde(save, oncekiEnIyi, simdi) { return kazan(save, Math.max(0, (simdi || 0) - (oncekiEnIyi || 0))); }

  // ---------- günlük giriş ----------
  function girisDurum(save, key) {
    ensure(save);
    var g = save.giris;
    return { gun: g.gun, hazir: g.son !== key, odul: GIRIS[g.gun], takvim: GIRIS.slice(), toplam: g.toplam };
  }
  // kat: 1 ya da 2 (video). Bugün alındıysa 0 döner.
  function girisAl(save, key, kat) {
    var d = girisDurum(save, key);
    if (!d.hazir) return 0;
    var n = kazan(save, d.odul * (kat === 2 ? 2 : 1));
    save.giris.son = key; save.giris.gun = (save.giris.gun + 1) % GIRIS.length; save.giris.toplam++;
    return n;
  }

  // ---------- Haftalık Kuyu ligi (v0.54) ----------
  // Lig, haftanın en iyi puanına göre belirlenir (sahte rakip yok; online skor tablosu gelince aynı puan gönderilir).
  // Eşikler tools/denge.js ölçümünden: %20 hata yapan ~1000, %10 hata ~1600, akışla %10 hata ~11000, akışla %5 ~52000.
  // Ödül hafta bitince, bir sonraki açılışta ödenir (kayıt: save.haftalik = { key, best, meters, tries }).
  var LIG = [
    // v0.64: ödüller büyüdü (Sonsuz kalktı, yarışma Haftalık ve Günlük'te); Altın, Elmas ve Fener birer görünüm de açar
    { ad: 'Bronz', puan: 500, odul: 25 }, { ad: 'Gümüş', puan: 2000, odul: 50 }, { ad: 'Altın', puan: 6000, odul: 80 },
    { ad: 'Elmas', puan: 20000, odul: 120 }, { ad: 'Fener', puan: 50000, odul: 180 }
  ];
  function ligOf(puan) { var k = -1; for (var i = 0; i < LIG.length; i++) if (puan >= LIG[i].puan) k = i; return k; }
  function ligOdul(puan) { var k = ligOf(puan); return k < 0 ? 0 : LIG[k].odul; }
  function haftalikDurum(save, key) {
    var h = save.haftalik && save.haftalik.key === key ? save.haftalik : { key: key, best: 0, meters: 0, tries: 0 };
    var k = ligOf(h.best);
    return { key: key, best: h.best, meters: h.meters, tries: h.tries, lig: k, ligAd: k < 0 ? null : LIG[k].ad,
      sonraki: k + 1 < LIG.length ? LIG[k + 1] : null, odul: k < 0 ? 0 : LIG[k].odul };
  }
  // Koşu bitti: haftanın en iyisini güncelle. Döner: { rekor, lig, ligAtladi }
  function haftalikKaydet(save, key, puan, metre) {
    ensure(save);
    haftalikKapat(save, key); // önceki haftadan kalan varsa önce onu öde
    var h = save.haftalik && save.haftalik.key === key ? save.haftalik : { key: key, best: 0, meters: 0, tries: 0 };
    var once = ligOf(h.best), rekor = puan > h.best;
    h.tries++; h.best = Math.max(h.best, puan); h.meters = Math.max(h.meters, metre || 0);
    save.haftalik = h;
    // lig görünümleri: ulaşılan lige kadar olanlar açılır (bir kez)
    var k = ligOf(h.best), yeni = [];
    KATALOG.forEach(function (it) { if (it.lig != null && it.lig <= k && save.dolap.sahip.indexOf(it.id) < 0) { save.dolap.sahip.push(it.id); yeni.push(it); } });
    gecmisYaz(save, 'haftalik', key, { puan: h.best, lig: k });
    return { rekor: rekor, lig: k, ligAtladi: k > once, yeniGorunum: yeni };
  }
  // Yeni hafta başladıysa geçen haftanın lig ödülünü öde ve kaydı kapat. Ödenecek bir şey yoksa null.
  function haftalikKapat(save, key) {
    ensure(save);
    var h = save.haftalik;
    if (!h || h.key === key) return null;
    var k = ligOf(h.best), sonuc = k < 0 ? null : { lig: k, ligAd: LIG[k].ad, puan: h.best, odul: kazan(save, LIG[k].odul) };
    save.haftalik = null;
    return sonuc;
  }

  // ---------- dolap ----------
  function sahip(save, id) { ensure(save); if (OD && OD.benim(id)) return OD.sahip(save, id); return save.dolap.sahip.indexOf(id) >= 0; }
  // Devam hakkı (Sonsuz): bir koşuda en çok 3; bedel artar. Video yalnız ilk devamda (oyuncu seçerse).
  var DEVAM_BEDEL = [25, 50, 100];
  function devamBedel(n) { return n < DEVAM_BEDEL.length ? DEVAM_BEDEL[n] : null; }
  function devamOde(save, n) {
    ensure(save);
    var b = devamBedel(n);
    if (b == null || save.cuzdan.ates < b) return false;
    save.cuzdan.ates -= b; save.cuzdan.harcanan += b;
    return true;
  }
  // anahtar (v0.77): { gun, hafta } verilirse günün fiyatı (indirim) ve haftanın ürünü kuralı uygulanır
  function satinAl(save, id, anahtar) {
    ensure(save);
    var it = item(id);
    if (!it) return { ok: false, neden: 'yok' };
    if (sahip(save, id)) return { ok: false, neden: 'sahip' };
    if (it.yaris) return { ok: false, neden: 'yaris' }; // satın alınmaz: yarışla kazanılır (v0.99.118)
    if (it.isik) return { ok: false, neden: 'isik', seviye: it.isik }; // satın alınmaz: ışık seviyesiyle açılır
    if (it.lig != null) return { ok: false, neden: 'lig', lig: it.lig }; // satın alınmaz: Haftalık ligle açılır
    if (it.etkinlik) return { ok: false, neden: 'etkinlik', etkinlik: it.etkinlik }; // satın alınmaz: etkinlikten gelir
    if (anahtar && anahtar.hafta && !satista(id, anahtar.hafta)) return { ok: false, neden: 'haftalik' }; // Efsane: haftanın ürünü değil
    var fiyat = anahtar && anahtar.gun ? fiyatBugun(save, id, anahtar.gun) : it.fiyat;
    if (save.cuzdan.ates < fiyat) return { ok: false, neden: 'yetersiz', eksik: fiyat - save.cuzdan.ates };
    save.cuzdan.ates -= fiyat; save.cuzdan.harcanan += fiyat;
    save.dolap.sahip.push(id);
    save.dolap.kusan[it.tur] = id;
    return { ok: true };
  }
  // ---------- Market (v0.77, İstişare 4 Aşama 3) ----------
  // Günlük vitrin: herkes için aynı 4 ürün (tarihten): bir karakter, bir takı (baş/yüz/sırt), iki ürün daha; biri video ile %50.
  // Haftanın ürünü: Destansı ya da Efsane, pazartesi döner. Efsane ürünler yalnız haftanın ürünü oldukları hafta satılır.
  // v0.96: Market'te bir kutu var (aşağıda, Törehan onayı 27/11); kutunun olasılıkları üstünde yazar. Ürünlerin içeriği ve fiyatı görünür.
  // Video yalnız oyuncu seçerse.
  function satilir(it) { return !!(it && it.fiyat > 0 && !it.isik && it.lig == null && !it.etkinlik); }
  function satilikTurler() { return Object.keys(TURLER).filter(function (t) { return KATALOG.some(function (it) { return it.tur === t && satilir(it); }); }); }
  function tohumla(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rasgele(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function sec(r, liste) { return liste.length ? liste[Math.floor(r() * liste.length)] : null; }
  // Haftanın ürünü: Efsane ürünler ve Destansı karakter/takılar sabit karışık bir sırayla döner (her hafta bir sonraki; havuz bitince başa)
  function haftalikUrun(haftaKey) {
    // havuz: Efsane her şey + Destansı karakter ve takılar (renk, ip, iz gibi küçük ürünler vitrinde kalır)
    var havuz = KATALOG.filter(function (it) { var n = nadirlik(it), buyuk = it.tur === 'karakter' || it.tur === 'bas' || it.tur === 'yuz' || (it.tur === 'atki' && it.sekil); return satilir(it) && (n === 'efsane' || (n === 'destansi' && buyuk)); }).map(function (it) { return it.id; }).sort();
    if (!havuz.length) return null;
    var r = rasgele(tohumla('hoook-haftalik-sira'));
    for (var i = havuz.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = havuz[i]; havuz[i] = havuz[j]; havuz[j] = x; }
    var hafta = Math.floor(Date.parse(haftaKey + 'T12:00:00Z') / (7 * 864e5));
    return havuz[((hafta % havuz.length) + havuz.length) % havuz.length];
  }
  function haftaOf(gunKey) { var d = new Date(Date.parse(gunKey + 'T12:00:00Z')); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }
  function oncekiGun(gunKey) { var d = new Date(Date.parse(gunKey + 'T12:00:00Z') - 864e5); return d.toISOString().slice(0, 10); }
  // dün vitrinde olanlar bugün çıkmaz (dünün ham seçimi; zincir kurmaz)
  function vitrin(gunKey, hamMi) {
    var r = rasgele(tohumla('hoook-vitrin-' + gunKey)), secilen = [], dun = hamMi ? [] : vitrin(oncekiGun(gunKey), true).urunler;
    var hu = haftalikUrun(haftaOf(gunKey)); // haftanın ürünü vitrinde ayrıca çıkmaz
    var olur = function (it) { return satilir(it) && nadirlik(it) !== 'efsane' && it.id !== hu && secilen.indexOf(it.id) < 0 && dun.indexOf(it.id) < 0; };
    var kar = sec(r, KATALOG.filter(function (it) { return olur(it) && it.tur === 'karakter'; })); if (kar) secilen.push(kar.id);
    var tak = sec(r, KATALOG.filter(function (it) { return olur(it) && (it.tur === 'bas' || it.tur === 'yuz' || (it.tur === 'atki' && it.sekil)); })); if (tak) secilen.push(tak.id);
    while (secilen.length < 4) { var x = sec(r, KATALOG.filter(function (it) { return olur(it) && it.tur !== 'karakter'; })); if (!x) break; secilen.push(x.id); }
    return { urunler: secilen, indirimli: secilen[Math.floor(r() * secilen.length)] || null };
  }
  // Satışta mı: Efsane yalnız haftanın ürünüyken; diğerleri her zaman (satılırsa)
  function satista(id, haftaKey) { var it = item(id); return satilir(it) && (nadirlik(it) !== 'efsane' || haftalikUrun(haftaKey) === id); }
  function marketDurum(save) { ensure(save); if (!save.market) save.market = { video: {}, gorulen: null }; return save.market; }
  // Bugünkü fiyat: vitrinin indirimli ürünü için video izlendiyse yarısı
  function fiyatBugun(save, id, gunKey) {
    var it = item(id); if (!it || !satilir(it)) return null;
    var m = marketDurum(save);
    return gunKey && m.video[gunKey] === id && vitrin(gunKey).indirimli === id ? Math.ceil(it.fiyat / 2) : it.fiyat;
  }
  function vitrinVideo(save, gunKey) {
    var m = marketDurum(save), v = vitrin(gunKey).indirimli; if (!v) return null;
    var y = {}; y[gunKey] = v; m.video = y; // yalnız bugün geçerli
    return v;
  }
  function vitrinGordu(save, gunKey) { marketDurum(save).gorulen = gunKey; }
  // ---------- Yeni ürün rozeti (v0.97) ----------
  // Yeni: bugünün vitrinine ya da bu haftanın ürününe gelen, sende olmayan ürün. Rozet üç yerde: ürünün üstünde, bölüm başlığında
  // ve kategori sekmesinde. Ürüne dokunmak (ürün sayfası) o ürünün bütün rozetlerini siler; kategori sekmesine dokunmak yalnız o
  // sekmenin rozetini siler. Görülen, ürünün geldiği gün/hafta anahtarıyla saklanır: ürün yeniden gelirse yine yeni olur.
  function yeniUrunler(save, gunKey, haftaKey) {
    var L = vitrin(gunKey).urunler.map(function (id) { return { id: id, key: gunKey, yer: 'vitrin' }; }), hu = haftalikUrun(haftaKey);
    if (hu) L.push({ id: hu, key: haftaKey, yer: 'haftalik' });
    return L.filter(function (y) { return satilir(item(y.id)) && !sahip(save, y.id); });
  }
  function yeniBul(save, id, gunKey, haftaKey) { var L = yeniUrunler(save, gunKey, haftaKey); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function gorulenler(save) { var m = marketDurum(save); if (!m.gorulenUrun) m.gorulenUrun = {}; if (!m.gorulenSekme) m.gorulenSekme = {}; return m; }
  function urunYeniMi(save, id, gunKey, haftaKey) { var y = yeniBul(save, id, gunKey, haftaKey); return !!y && gorulenler(save).gorulenUrun[id] !== y.key; }
  function urunGordu(save, id, gunKey, haftaKey) { var y = yeniBul(save, id, gunKey, haftaKey), m = gorulenler(save); if (y) { m.gorulenUrun[id] = y.key; m.gorulenSekme[id] = y.key; } }
  // kategori sekmesinde rozet: o türden, ne ürünü ne sekmesi görülmüş yeni ürün varsa
  function sekmeYeniMi(save, tur, gunKey, haftaKey) {
    var m = gorulenler(save);
    return yeniUrunler(save, gunKey, haftaKey).some(function (y) { return item(y.id).tur === tur && m.gorulenUrun[y.id] !== y.key && m.gorulenSekme[y.id] !== y.key; });
  }
  function sekmeGordu(save, tur, gunKey, haftaKey) { var m = gorulenler(save); yeniUrunler(save, gunKey, haftaKey).forEach(function (y) { if (item(y.id).tur === tur) m.gorulenSekme[y.id] = y.key; }); }
  // Market'te görülmemiş yeni ürün var mı (yer: 'vitrin' | 'haftalik' | boş = hepsi)
  function yeniVarMi(save, gunKey, haftaKey, yer) { var m = gorulenler(save); return yeniUrunler(save, gunKey, haftaKey).some(function (y) { return (!yer || y.yer === yer) && m.gorulenUrun[y.id] !== y.key; }); }

  function kusan(save, id) {
    var it = item(id);
    if (!it || !sahip(save, id)) return false;
    if (OD && OD.benim(id)) return OD.kusan(save, id);
    save.dolap.kusan[it.tur] = id;
    if (OD) OD.birak(save, it.tur);
    return true;
  }
  // Kuşanılanlar { tür: kimlik }: gerçek koleksiyon, ?yaris=2 açıkken üstüne yarış ödülleri (kopya)
  function kusanilan(save) {
    ensure(save);
    if (!OD) return save.dolap.kusan;
    return Object.assign({}, save.dolap.kusan, OD.kusanilan(save));
  }
  // Çizim için kuşanılan renkler: { atki, ip, iz } ('gokkusagi' canlı renk, iz 'atki' ise atkıyı izler)
  // ek (v0.76): { tur: id } kuşanılanın yerine (önizleme). Karakter, baş ve yüz çizim anahtarı; Sırt'ta sekil (atki/pelerin/kanat);
  // Renk "Özgün" (govde-turuncu) iken ozgun: her karakter kendi rengiyle çizilir.
  function gorunum(save, ek) {
    ensure(save);
    var k = kusanilan(save), out = {};
    Object.keys(VARSAYILAN).forEach(function (t) {
      var id = ek && ek[t] ? ek[t] : k[t], it = item(id) || item(VARSAYILAN[t]);
      out[t] = it.renk; if (it.renk2) out[t + '2'] = it.renk2; if (it.sekil) out[t + 'Sekil'] = it.sekil;
      if (t === 'govde') out.ozgun = it.id === 'govde-turuncu';
    });
    return out;
  }

  // ---------- Günlük ve Haftalık Kuyu: deneme hakları (v0.64; Haftalık v0.99.32) ----------
  // Serbest Sonsuz Kuyu kalktı; yarışma modlarında her koşu bir hak harcar (Yeniden dene ve Baştan başla dahil).
  // Günlük: günde 3 deneme; bitince video ile +1: 1. yenileme 1 video, 2. yenileme 2 video, … 5. yenileme 5 video; sonra
  // o gün başka reklam ve deneme yok, oyuncu Hikâye'ye yönlendirilir.
  // Haftalık (v0.99.32, Törehan 05/12): günde 1 ücretsiz deneme; sonrakiler her biri 1 video, günde en çok 4 (toplam 5).
  // Gün Günlük Kuyu ile aynı anda döner, kullanılmayan hak birikmez; haftalık sıralama ve lig aynen (haftanın en iyisi).
  // Eski kural (haftada 5 deneme, artan video) kalktı; yürüyen haftada eski kuraldan kalan denemeler o hafta sonuna dek
  // ücretsiz deneme olarak durur (devir), kimse hak kaybetmez. Video yalnız oyuncu seçerse oynar.
  var HAK = { gunluk: 3, haftalik: 1 }, YENILEME_EN = 5;
  var YENILEME = { gunluk: { en: 5, artan: true }, haftalik: { en: 4, artan: false } };
  var HAK_ESKI_HAFTALIK = 5; // v0.99.31'e kadar haftada 5 deneme (devir hesabı için)
  var HAFTA_UCRETSIZ = HAK.haftalik * 7; // ölçüm: haftada ücretsiz Haftalık denemesi
  // Aylık pass için tek denetim: abonelik hakkı açıksa deneme sınırı ve hak videosu yok. Hak kayıttan okunmaz; js/pass.js bağlar (İstişare 13), bağlanmadıysa false.
  var hakKaynak = null;
  function hakBagla(f) { hakKaynak = f; }
  function passAktif() { return !!(hakKaynak && hakKaynak()); }
  function hakKayit(save, tur, key, hafta) {
    if (!save.haklar) save.haklar = {};
    var h = save.haklar[tur];
    if (tur === 'haftalik' && h && !h.gun && hafta && h.key === hafta) {
      // eski haftalık kayıt (bu hafta): kalan denemeler hafta sonuna dek devreder
      save.haklar.haftalikDevir = { hafta: hafta, n: Math.max(0, HAK_ESKI_HAFTALIK + (h.ek || 0) - (h.kullanilan || 0)) };
    }
    if (!h || h.key !== key || (tur === 'haftalik' && !h.gun)) h = save.haklar[tur] = { key: key, kullanilan: 0, ek: 0, yenileme: 0, izlenen: 0, gun: tur === 'haftalik' || undefined };
    return h;
  }
  function devir(save, tur, hafta) {
    var d = tur === 'haftalik' && save.haklar && save.haklar.haftalikDevir;
    return d && hafta && d.hafta === hafta ? d : null;
  }
  // tur 'haftalik' için key günün anahtarı, hafta haftanın anahtarı (devir için)
  function hakDurum(save, tur, key, hafta) {
    var h = hakKayit(save, tur, key, hafta), Y = YENILEME[tur], dv = devir(save, tur, hafta), dn = dv ? dv.n : 0;
    if (passAktif(save)) return { kalan: 99, toplam: 99, kullanilan: h.kullanilan, yenileme: h.yenileme, bedel: null, izlenen: 0, son: false, sinirsiz: true };
    var toplam = HAK[tur] + h.ek + dn;
    return { kalan: Math.max(0, HAK[tur] + h.ek - h.kullanilan) + dn, toplam: toplam, kullanilan: h.kullanilan, yenileme: h.yenileme,
      bedel: h.yenileme < Y.en ? (Y.artan ? h.yenileme + 1 : 1) : null, izlenen: h.izlenen, son: h.yenileme >= Y.en, devir: dn, enCok: Y.en };
  }
  function hakKullan(save, tur, key, hafta) {
    var h = hakKayit(save, tur, key, hafta);
    if (passAktif(save)) { if (h.kullanilan < HAK[tur] + h.ek) h.kullanilan++; return true; } // fazlası sayılmaz: hak gün içinde biterse hak videosu yine bir deneme kazandırır
    if (h.kullanilan < HAK[tur] + h.ek) { h.kullanilan++; return true; } // önce günün hakkı
    var dv = devir(save, tur, hafta);
    if (dv && dv.n > 0) { dv.n--; return true; } // sonra eski haftadan devreden
    return false;
  }
  // Bir video izlendi. Döner: { yenilendi, kalanVideo } ya da sınır dolduysa null
  function hakVideo(save, tur, key, hafta) {
    var h = hakKayit(save, tur, key, hafta), Y = YENILEME[tur], bedel = Y.artan ? h.yenileme + 1 : 1;
    if (h.yenileme >= Y.en || passAktif(save)) return null;
    h.izlenen++;
    if (h.izlenen >= bedel) { h.yenileme++; h.izlenen = 0; h.ek++; return { yenilendi: true, kalanVideo: 0 }; }
    return { yenilendi: false, kalanVideo: bedel - h.izlenen };
  }
  // ---------- Günün hedefi (v0.64) ----------
  // Her gün bir hedef metre (600–1000, günün tarihinden); 1 yıldız hedef, 2 yıldız 1,5 kat, 3 yıldız 2 kat.
  // Her yıldız günde bir kez ödül verir.
  var YILDIZ_ODUL = [5, 5, 10]; // v0.64 ölçümü: daha büyükse ortalama gün ~120'den ~165'e çıkıyor
  // v0.96 (İstişare 7, Törehan onayı 27/11): Günlük Kuyu 28/11'den itibaren bitişli: kuyunun 500. metresinde bitiş çizgisi,
  // amaç tepeye en kısa sürede çıkmak. 1 yıldız bitirmek, 2 yıldız 75 sn, 3 yıldız 35 sn (ölçüm: temkinli bot ~46 sn,
  // akışla oynayan ~13 sn; insan ~1,5–2 kat yavaş). Puan süreden: 10000 − süre × 10 (0,1 sn hassas); bitiremeyen metresi kadar.
  // Haftalık Kuyu'nun sonu yok (puan ve lig aynı). Eski günler eski ölçüyle kalır (metre hedefi).
  // Ödül: bitişli koşu ~1 dk sürer (eskisi 3 dk'ya kadar), yolda daha az ateşböceği toplanır; yıldız ödülü bunu karşılar,
  // ortalama gün ~147 kalır (ölçüm node tools/ekonomi-olcum.js; eski günler ESKI_GUN=1).
  var GUN_BITIS = { metre: 500, sure: [75, 35], basla: '2026-11-28', odul: [25, 20, 15] };
  function gunYildizOdul(key) { return gunBitisli(key) ? GUN_BITIS.odul : YILDIZ_ODUL; }
  function gunBitisli(key) { return !!key && key >= GUN_BITIS.basla; }
  function gunBitisPuan(sn) { return Math.max(1000, 10000 - Math.round(sn * 10)); }
  function gunSureYildiz(sn) { return sn == null ? 0 : sn <= GUN_BITIS.sure[1] ? 3 : sn <= GUN_BITIS.sure[0] ? 2 : 1; }
  function gunHedef(key) {
    if (gunBitisli(key)) return { metre: GUN_BITIS.metre, bitis: true, sure: GUN_BITIS.sure.slice(), yazi: dilT('tepe {n} m', { n: GUN_BITIS.metre }) };
    var h = 2166136261 >>> 0;
    for (var i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    var m = 600 + (h % 9) * 50;
    return { metre: m, esik: [m, Math.round(m * 1.5), m * 2], yazi: dilT('hedef {n} m', { n: m }) };
  }
  function yildizSay(key, metre) { var e = gunHedef(key).esik, n = 0; if (!e) return 0; for (var i = 0; i < 3; i++) if (metre >= e[i]) n = i + 1; return n; }
  // Koşu bitti: bugünün yıldızlarını güncelle, yeni yıldızların ödülünü öde. Döner: { yildiz, yeni, odul }
  // Bitişli günde sn: bitiş süresi (bitiremediyse null)
  function gunYildizKaydet(save, key, metre, sn) {
    ensure(save);
    var g = save.gunYildiz && save.gunYildiz.key === key ? save.gunYildiz : { key: key, yildiz: 0 };
    var n = gunBitisli(key) ? gunSureYildiz(sn) : yildizSay(key, metre), odul = 0, yeni = 0, YO = gunYildizOdul(key);
    for (var i = g.yildiz; i < n; i++) { odul += YO[i]; yeni++; }
    g.yildiz = Math.max(g.yildiz, n); save.gunYildiz = g;
    if (odul) kazan(save, odul);
    return { yildiz: g.yildiz, yeni: yeni, odul: odul };
  }
  function gunYildizDurum(save, key) { return save.gunYildiz && save.gunYildiz.key === key ? save.gunYildiz.yildiz : 0; }
  // ---------- Haftanın hedefi (v0.66) ----------
  // Haftalık Kuyu'da her hafta bir hedef PUAN (lig de puanla belirlenir; haftanın tarihinden). 1 yıldız hedef, 2 yıldız 1,5 kat,
  // 3 yıldız 2 kat; her yıldız haftada bir kez ödül verir. Haftanın ilk denemelerinden itibaren bir amaç olsun.
  var HAFTA_YILDIZ_ODUL = [10, 10, 20], HAFTA_HEDEF = [1200, 200]; // taban, adım (5 adım)
  function haftaHedef(key) {
    var h = 2166136261 >>> 0, s = 'hafta-' + key;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    var p = HAFTA_HEDEF[0] + (h % 5) * HAFTA_HEDEF[1];
    return { puan: p, esik: [p, Math.round(p * 1.5), p * 2] };
  }
  function haftaYildizSay(key, puan) { var e = haftaHedef(key).esik, n = 0; for (var i = 0; i < 3; i++) if (puan >= e[i]) n = i + 1; return n; }
  function haftaYildizKaydet(save, key, puan) {
    ensure(save);
    var g = save.haftaYildiz && save.haftaYildiz.key === key ? save.haftaYildiz : { key: key, yildiz: 0 };
    var n = haftaYildizSay(key, puan), odul = 0, yeni = 0;
    for (var i = g.yildiz; i < n; i++) { odul += HAFTA_YILDIZ_ODUL[i]; yeni++; }
    g.yildiz = Math.max(g.yildiz, n); save.haftaYildiz = g;
    if (odul) kazan(save, odul);
    gecmisYaz(save, 'haftalik', key, { yildiz: g.yildiz });
    return { yildiz: g.yildiz, yeni: yeni, odul: odul };
  }
  function haftaYildizDurum(save, key) { return save.haftaYildiz && save.haftaYildiz.key === key ? save.haftaYildiz.yildiz : 0; }
  // ---------- Seri ödülü (v0.64) ----------
  // Art arda günlerde Günlük Kuyu: 3, 7, 14, 30. günde ateşböceği. Bir günlük donma hakkı: bir gün kaçırılınca seri sürer;
  // başlangıçta 1, her 7 günlük eşikte yeniden dolar (en çok 1).
  var SERI_ODUL = { 3: 20, 7: 50, 14: 100, 30: 200 };
  // ---------- Kişisel rekor duvarı (v0.64) ----------
  // Günlük ve Haftalık Kuyu'nun en iyileri; Profil'de takvim. Son 60 gün ve 16 hafta tutulur.
  function gecmisYaz(save, tur, key, deger) {
    if (!save.gecmis) save.gecmis = { gunluk: {}, haftalik: {} };
    var g = save.gecmis[tur] || (save.gecmis[tur] = {}), o = g[key] || {};
    Object.keys(deger).forEach(function (k) { o[k] = typeof deger[k] === 'number' ? Math.max(o[k] || 0, deger[k]) : deger[k]; });
    g[key] = o;
    var keys = Object.keys(g).sort(), sinir = tur === 'gunluk' ? 60 : 16;
    while (keys.length > sinir) delete g[keys.shift()];
  }

  // ---------- Kutu (v0.96, Törehan onayı 27/11; "rastgele kutu yok" kararı bu kurallarla değişti) ----------
  // Market'te art arda 3 video izlenince açılır, günde en çok 2; günlük girişin 7. günü bedava bir kutu (günlük sınıra sayılmaz).
  // İçinden eşya ya da ateşböceği çıkar; olasılıklar kutunun üstünde yazar. Işık, lig, etkinlik ve bedava eşyalar çıkmaz.
  // Efsane düşük olasılıkla çıkabilir. Sahip olunan eşya çıkarsa ateşböceğine döner. Para ile alınmaz, açılmaz.
  var KUTU = { video: 3, gunluk: 2, olasilik: [['sira', 45], ['nadir', 25], ['destansi', 8], ['efsane', 2], ['ates', 20]], ates: [20, 60] };
  var KUTU_DONUSUM = { sira: 15, nadir: 30, destansi: 60, efsane: 120 };
  function kutuHavuz(nad) { return KATALOG.filter(function (it) { return satilir(it) && nadirlik(it) === nad; }); }
  // v0.97: videolar art arda değil, tek tek: her video ayrı izlenir ve sayılır (save.kutu.izlenen, gün içinde saklanır);
  // 3. video bitince kutu açılır. Uygulamadan çıkılsa da izlenenler kaybolmaz.
  function kutuDurum(save, gunKey) {
    var k = save.kutu && save.kutu.gun === gunKey ? save.kutu : null, acilan = k ? k.acilan : 0, izlenen = k ? (k.izlenen || 0) : 0;
    return { video: KUTU.video, gunluk: KUTU.gunluk, acilan: acilan, izlenen: izlenen, kalan: Math.max(0, KUTU.gunluk - acilan), olasilik: KUTU.olasilik.slice(), ates: KUTU.ates.slice() };
  }
  // Bir kutu videosu izlendi. Döner: { izlenen, gerek, hazir } ya da bugünkü kutular bittiyse null
  function kutuVideo(save, gunKey) {
    var d = kutuDurum(save, gunKey); if (!d.kalan) return null;
    var k = save.kutu && save.kutu.gun === gunKey ? save.kutu : (save.kutu = { gun: gunKey, acilan: 0, izlenen: 0 });
    k.izlenen = Math.min(KUTU.video, (k.izlenen || 0) + 1);
    return { izlenen: k.izlenen, gerek: KUTU.video, hazir: k.izlenen >= KUTU.video };
  }
  // kaynak: 'market' (3 video izlendi, günlük sınır sayılır) | 'giris' (7. gün). rnd: [0, 1) üreten fonksiyon (test için)
  function kutuAc(save, gunKey, kaynak, rnd) {
    ensure(save); rnd = rnd || Math.random;
    if (kaynak === 'market') { var d = kutuDurum(save, gunKey); if (!d.kalan || d.izlenen < KUTU.video) return null; save.kutu = { gun: gunKey, acilan: d.acilan + 1, izlenen: 0 }; }
    var top = 0, x, sec = 'ates', i;
    KUTU.olasilik.forEach(function (o) { top += o[1]; });
    x = rnd() * top;
    for (i = 0; i < KUTU.olasilik.length; i++) { x -= KUTU.olasilik[i][1]; if (x < 0) { sec = KUTU.olasilik[i][0]; break; } }
    if (sec !== 'ates') {
      var havuz = kutuHavuz(sec);
      if (havuz.length) {
        var it = havuz[Math.min(havuz.length - 1, Math.floor(rnd() * havuz.length))];
        if (sahip(save, it.id)) return { tur: 'esya', id: it.id, nadir: sec, yinelenen: true, ates: kazan(save, KUTU_DONUSUM[sec]) };
        save.dolap.sahip.push(it.id);
        return { tur: 'esya', id: it.id, nadir: sec, yinelenen: false };
      }
    }
    return { tur: 'ates', ates: kazan(save, KUTU.ates[0] + Math.floor(rnd() * (KUTU.ates[1] - KUTU.ates[0] + 1))) };
  }
  // Günlük girişin 7. günü: ateşböceği yerine kutu (bugün alınmadıysa açılır, takvim ilerler)
  function girisKutuMu(save, key) { var d = girisDurum(save, key); return d.hazir && d.gun === GIRIS.length - 1; }
  function girisKutuAl(save, key, rnd) {
    if (!girisKutuMu(save, key)) return null;
    save.giris.son = key; save.giris.gun = 0; save.giris.toplam++;
    return kutuAc(save, key, 'giris', rnd);
  }

  // ---------- Video ile ateşböceği (v0.96; v0.99.15 Törehan 30/11: "çok az veriyor") ----------
  // Artan merdiven: her video bir öncekinden çok verir (+5, +8, +12, +15, +20 = günde en çok 60). Son basamaktan sonra o gün
  // video açılmaz. Arayüz basamakları, toplananı ve sıradaki ödülü gösterir.
  var VIDEO_ATES = { merdiven: [5, 8, 12, 15, 20] };
  VIDEO_ATES.gunluk = VIDEO_ATES.merdiven.length;
  VIDEO_ATES.toplam = VIDEO_ATES.merdiven.reduce(function (a, b) { return a + b; }, 0);
  function videoAtesDurum(save, gunKey) {
    var M = VIDEO_ATES.merdiven, n = save.videoAtes && save.videoAtes.gun === gunKey ? Math.min(save.videoAtes.n, M.length) : 0;
    var toplanan = 0; for (var i = 0; i < n; i++) toplanan += M[i];
    return { odul: n < M.length ? M[n] : 0, merdiven: M.slice(), gunluk: M.length, izlenen: n, kalan: M.length - n, toplanan: toplanan, toplam: VIDEO_ATES.toplam };
  }
  function videoAtesAl(save, gunKey) { var d = videoAtesDurum(save, gunKey); if (!d.kalan) return 0; save.videoAtes = { gun: gunKey, n: d.izlenen + 1 }; return kazan(save, d.odul); }

  // ---------- Ad değiştirme (v0.96): ilki bedava; sonrakiler art arda 2 video ya da 250 ateşböceği (video öne çıksın diye pahalı) ----------
  var ISIM = { bedava: 1, video: 2, ates: 250 };
  function isimDurum(save) { ensure(save); var n = save.isimDegisim || 0; return { degisim: n, bedava: n < ISIM.bedava, video: ISIM.video, izlenen: save.isimVideo || 0, ates: ISIM.ates, yeter: save.cuzdan.ates >= ISIM.ates }; }
  // v0.97: ad videoları da tek tek; izlenen sayı saklanır (save.isimVideo), 2. videodan sonra ad değişir
  function isimVideo(save) { var n = Math.min(ISIM.video, (save.isimVideo || 0) + 1); save.isimVideo = n; return { izlenen: n, gerek: ISIM.video, hazir: n >= ISIM.video }; }
  // yol: 'bedava' | 'video' (2 video izlendi) | 'ates'. Başarılıysa true
  function isimHakki(save, yol) {
    var d = isimDurum(save);
    if (yol === 'bedava' && !d.bedava) return false;
    if (yol === 'video') { if (d.izlenen < ISIM.video) return false; save.isimVideo = 0; }
    if (yol === 'ates') { if (!d.yeter) return false; save.cuzdan.ates -= ISIM.ates; save.cuzdan.harcanan += ISIM.ates; }
    save.isimDegisim = d.degisim + 1;
    return true;
  }

  // Bölge sonu ödülü (v0.99.5): anahtar 'tas1' … 'kule2'. Yoksa sahip olunanlara ekler ve eşyayı döndürür; zaten varsa null.
  var BOLGE_ANAHTAR = ['tas', 'maden', 'kristal', 'kule', 'sarnic']; // v0.99.54: Sarnıç 'sarnic1' (206)
  function bolgeOdulAnahtar(bi, ikinci) { return (BOLGE_ANAHTAR[bi] || 'tas') + (ikinci ? 2 : 1); }
  function bolgeOdul(save, anahtar) {
    ensure(save);
    for (var i = 0; i < KATALOG.length; i++) {
      var it = KATALOG[i];
      if (it.bolgeOdul !== anahtar) continue;
      if (save.dolap.sahip.indexOf(it.id) >= 0) return null;
      save.dolap.sahip.push(it.id);
      return it;
    }
    return null;
  }

  var api = { SARNIC_ESYA: SARNIC_ESYA, bolgeOdul: bolgeOdul, bolgeOdulAnahtar: bolgeOdulAnahtar, ALTIN: ALTIN, altinId: altinId, altinUygun: altinUygun, altinBitisIdler: altinBitisIdler, altinOlasilik: altinOlasilik, altinKayit: altinKayit, altinTasir: altinTasir, altinOde: altinOde, altinTavanda: altinTavanda, altinVer: altinVer, altinHediye: altinHediye, altinEksik: altinEksik, altinGiris: altinGiris, altinSonuc: altinSonuc,
    HAK: HAK, YENILEME_EN: YENILEME_EN, YENILEME: YENILEME, HAFTA_UCRETSIZ: HAFTA_UCRETSIZ, passAktif: passAktif, hakBagla: hakBagla, hakDurum: hakDurum, hakKullan: hakKullan, hakVideo: hakVideo,
    YILDIZ_ODUL: YILDIZ_ODUL, gunHedef: gunHedef, yildizSay: yildizSay, GUN_BITIS: GUN_BITIS, gunBitisli: gunBitisli, gunBitisPuan: gunBitisPuan, gunSureYildiz: gunSureYildiz, gunYildizOdul: gunYildizOdul, gunYildizKaydet: gunYildizKaydet, gunYildizDurum: gunYildizDurum,
    SERI_ODUL: SERI_ODUL, gecmisYaz: gecmisYaz,
    HAFTA_YILDIZ_ODUL: HAFTA_YILDIZ_ODUL, haftaHedef: haftaHedef, haftaYildizSay: haftaYildizSay, haftaYildizKaydet: haftaYildizKaydet, haftaYildizDurum: haftaYildizDurum,
    GIRIS: GIRIS, GOREV_ATES: GOREV_ATES, BASARIM_ATES: BASARIM_ATES, KATALOG: KATALOG, TURLER: TURLER, VARSAYILAN: VARSAYILAN, VARSAYILAN_SAYI: VARSAYILAN_SAYI, satilikTurler: satilikTurler, NADIRLIK: NADIRLIK, nadirlik: nadirlik,
    satilir: satilir, satista: satista, vitrin: vitrin, haftalikUrun: haftalikUrun, fiyatBugun: fiyatBugun, vitrinVideo: vitrinVideo, vitrinGordu: vitrinGordu, marketDurum: marketDurum,
    yeniUrunler: yeniUrunler, urunYeniMi: urunYeniMi, urunGordu: urunGordu, sekmeYeniMi: sekmeYeniMi, sekmeGordu: sekmeGordu, yeniVarMi: yeniVarMi,
    ensure: ensure, kazan: kazan, bolumOde: bolumOde, KRALICE_ATES: KRALICE_ATES, girisDurum: girisDurum, girisAl: girisAl,
    LIG: LIG, ligOf: ligOf, ligOdul: ligOdul, haftalikDurum: haftalikDurum, haftalikKaydet: haftalikKaydet, haftalikKapat: haftalikKapat,
    ISIK: ISIK, isikSeviye: isikSeviye, isikOdul: isikOdul, isikSiradaki: isikSiradaki,
    item: item, sahip: sahip, satinAl: satinAl, kusan: kusan, kusanilan: kusanilan, gorunum: gorunum, DEVAM_BEDEL: DEVAM_BEDEL, devamBedel: devamBedel, devamOde: devamOde,
    KUTU: KUTU, KUTU_DONUSUM: KUTU_DONUSUM, kutuDurum: kutuDurum, kutuVideo: kutuVideo, kutuAc: kutuAc, girisKutuMu: girisKutuMu, girisKutuAl: girisKutuAl,
    VIDEO_ATES: VIDEO_ATES, videoAtesDurum: videoAtesDurum, videoAtesAl: videoAtesAl, ISIM: ISIM, isimDurum: isimDurum, isimVideo: isimVideo, isimHakki: isimHakki };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KuyuEkonomi = api;
})(this);
