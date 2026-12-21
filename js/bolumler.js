/* Kuyu — Hikâye bölümlerinin tarifleri (24 uzun, öğretici bölüm; plan: docs/hikaye-bolumleri-plan.md).
   Her bölüm bölmelerden oluşur; bölmeler arasında fener (kontrol noktası) durur. Üretici: gen.js → createBolum(no).

   Bölüm:  { no, ad, bolge (0 Taş, 1 Maden, 2 Kristal, 3 Kule), akis (Akış madalyası hedefi), ipucu, su (yükselme hızı, 0 = yok), bolmeler: [...] }
   Bölme:  {
     tur:     'ogret' | 'uygula' | 'sina' | 'ustalik'
     n:       ana yoldaki düğüm sayısı (fener hariç)
     dy:      [en az, en çok] düğümler arası yükseklik (birim; 20 birim = 1 m)
     duzen:   'zikzak' (halkalar sırayla iki yana) | yok (serbest)
     panel:   ahşap panel olasılığı (0–1)
     ff:      ateşböceği halkası sayısı (ana yolun alternatifi)
     hiz:     hız halkası sayısı
     yay, sarkac, kapi: yay halkası, sarkaç halka ve rüzgâr şeridi sayısı (v0.60)
     kutu:    true ise ilk bölmenin başında kutu-düğme-kapak bulmacası
     gecit, dal, zincir: geçit çifti, fırlatma yolu ve parlak ateşböceği zinciri sayısı (v0.61)
     guc:     yolda bulunan güçlendirmeler, ör. ['kalkan'] (v0.61)
     kor:     kor halka sayısı (v0.69): tutununca 1,5 sn sonra söner ve bırakır
     cark:    döner çark sayısı (v0.70): ana yoldaki halka üç halkalı dönen çarka döner
     akinti:  akıntı sütunu sayısı (v0.71): akış sürerken içinden geçen yukarı süzülür
     yazilar: duvar ipuçları (bekçinin tebeşiri): [düğüm sırası | 'fener' | 'kova', metin]
   }
   Bölümde ayrıca: su (yükselme hızı, birim/sn), suFener (su kaç fener yanınca başlar; yoksa ilk tutunuşta), not (bekçinin notu, 1–12),
   takip (izleyen su: tutunulan en yüksek yerin bu kadar m altında; yanlış taraf ipi bırakır).
   Aşama 1 (v0.59): bölüm 1–3. Aşama 2 (v0.60): bölüm 4–12. Aşama 3 (v0.61): bölüm 13–24 (Kristal Mağara ve Eski Kule). Deneme olarak oynanır; eski bölümler değişmez. */
(function (root) {
  'use strict';
  var BOLUMLER = [
    {
      no: 1, ad: 'İlk Halka', bolge: 0, akis: 8, su: 0,
      ipucu: 'Halka hangi yandaysa ekranın o yanına bas. Basılı tut: ipe sarıl. Bırak: savrul. Fenere tutun; düşersen oradan dönersin.',
      bolmeler: [
        { tur: 'ogret', n: 10, dy: [150, 170], duzen: 'zikzak', ff: 0, yazilar: [
          [0, 'Halka hangi yandaysa ekranın o yanına bas.'],
          [2, 'Basılı tut: ipe sarılırsın.'],
          [5, 'Bırak: savrulursun. Sonra sıradakine bas.'],
          [8, 'Hep asılı kalma: bırak, savrul, tutun.'],
          ['fener', 'Fenere tutun. Düşersen buradan dönersin.']
        ] },
        { tur: 'uygula', n: 12, dy: [160, 195], ff: 2, yazilar: [
          [1, 'Parlayan halkada ateşböceği var. İçinden geç ya da tutun.']
        ] },
        { tur: 'sina', n: 14, dy: [170, 210], ff: 2, yazilar: [
          ['kova', 'En üstteki kovaya tutun: gün ışığı!']
        ] }
      ]
    },
    {
      no: 2, ad: 'Savrul', bolge: 0, akis: 10, su: 0, not: 1,
      ipucu: 'İpi halkaya varmadan bırak: fırlarsın. Havadayken sıradakine bas: akış başlar.',
      bolmeler: [
        { tur: 'ogret', n: 11, dy: [190, 222], duzen: 'zikzak', ff: 1, yazilar: [
          [0, 'İpi halkaya varmadan bırak: yukarı fırlarsın.'],
          [2, 'Havadayken sıradakine bas: akış!'],
          [5, 'Asılı kalmadan zincirle: x2, x3…'],
          [8, 'Akış koparsa dert değil: tutun, yeniden başla.'],
          ['fener', 'Fener yandı. Buradan devam edersin.']
        ] },
        { tur: 'uygula', n: 13, dy: [180, 225], ff: 2, yazilar: [
          [2, 'Ateşböceği uzaksa fırla, havadan tutun.']
        ] },
        { tur: 'sina', n: 15, dy: [185, 232], ff: 3, yazilar: [] }
      ]
    },
    {
      no: 3, ad: 'Ahşap ve Taş', bolge: 0, akis: 10, su: 0,
      ipucu: 'Kanca ahşaba saplanır, taştan seker. Kahverengi panelin olduğu yana bas.',
      bolmeler: [
        { tur: 'ogret', n: 11, dy: [165, 195], panel: 0.75, ff: 0, yazilar: [
          [0, 'Kanca ahşaba saplanır, taştan seker.'],
          [4, 'Panel hangi yandaysa o yana bas.'],
          [8, 'Panelden de fırlayabilirsin: erken bırak.'],
          ['fener', 'Fenerler yolu tutar. Düşersen buradan.']
        ] },
        { tur: 'uygula', n: 14, dy: [170, 210], panel: 0.35, ff: 2, yazilar: [
          [4, 'Ateşböceği halkaları bazen panelin karşısında.']
        ] },
        { tur: 'sina', n: 16, dy: [180, 230], panel: 0.3, ff: 3, yazilar: [] }
      ]
    },
    {
      no: 4, ad: 'Hız Halkası', bolge: 0, akis: 10, su: 0, not: 2,
      ipucu: 'Mavi oklu halkaya tutun ve bırak: yukarı fırlarsın. Çekilirken bırakırsan daha da hızlanırsın.',
      bolmeler: [
        { tur: 'ogret', n: 11, dy: [170, 205], hiz: 3, ff: 0, yazilar: [
          [0, 'Mavi oklu halka: tutun, bırak, yukarı fırla.'],
          [4, 'Çekilirken bırakırsan daha da hızlanırsın.'],
          [8, 'Hız halkası yolun yanında: istersen al.'],
          ['fener', 'Hız da fener de senin. Düşersen buradan.']
        ] },
        { tur: 'uygula', n: 13, dy: [175, 215], hiz: 2, ff: 2, yazilar: [] },
        { tur: 'sina', n: 15, dy: [180, 230], hiz: 2, ff: 2, yazilar: [] }
      ]
    },
    {
      no: 5, ad: 'Akış', bolge: 0, akis: 14, su: 0,
      ipucu: 'İp halkaya varmadan hemen önce bırak: TAM! Asılı kalmadan zincirle, akış uzadıkça puan artar.',
      bolmeler: [
        { tur: 'ogret', n: 11, dy: [185, 220], duzen: 'zikzak', ff: 1, yazilar: [
          [0, 'İp halkaya varmadan hemen önce bırak: TAM!'],
          [3, 'TAM bırakış seni biraz daha yükseğe iter.'],
          [6, 'Asılı kalmadan zincirle: akış uzadıkça puan artar.'],
          [9, 'Zincir koparsa dert değil, yeniden başla.']
        ] },
        { tur: 'uygula', n: 13, dy: [180, 225], ff: 2, hiz: 1, yazilar: [] },
        { tur: 'sina', n: 15, dy: [185, 232], ff: 3, hiz: 1, panel: 0.2, yazilar: [] }
      ]
    },
    {
      no: 6, ad: 'Kutu ve Kapak', bolge: 0, akis: 10, su: 0, not: 3,
      ipucu: 'Kanca hafif şeyleri sana çeker. Halkaya çık, sonra sağa bas: kanca raftaki kutuyu çeker, kutu düğmeye düşer, kapak açılır.',
      bolmeler: [
        { tur: 'ogret', n: 10, dy: [170, 205], kutu: true, ff: 0, yazilar: [
          [0, 'Önce halkaya çık.'],
          [1, 'Kapak kapalı. Kutu sağda: sağa bas, kanca onu sana çeker. Düğmeye düşünce kapak açılır.'],
          ['fener', 'Taş Kuyu bitmek üzere. Bir fener daha.']
        ] },
        { tur: 'uygula', n: 13, dy: [175, 215], panel: 0.3, hiz: 1, ff: 2, yazilar: [] },
        { tur: 'sina', n: 15, dy: [180, 230], panel: 0.3, hiz: 1, ff: 2, yazilar: [
          ['kova', 'Gün ışığı yukarıda.']
        ] }
      ]
    },
    {
      no: 7, ad: 'Yükselen Su', bolge: 1, akis: 10, su: 45,
      ipucu: 'Madende su yükselir. Asılı bekleme, sıradakine atıl. Kızıl kor halka 1,5 sn sonra söner ve seni bırakır. Su yakalarsa son yanan fenerden dönersin.',
      bolmeler: [
        { tur: 'ogret', n: 12, dy: [170, 205], ff: 1, hiz: 1, yazilar: [
          [0, 'Su yükseliyor. Asılı bekleme, sıradakine atıl.'],
          [5, 'Acele et ama korkma: su yavaş.'],
          [9, 'Madende yanlış tarafa basarsan ip bırakılır. Önce işarete bak.'],
          ['fener', 'Su yakalarsa buradan dönersin.']
        ] },
        { tur: 'uygula', n: 14, dy: [175, 215], ff: 2, hiz: 1, kor: 4, yazilar: [
          [0, 'Kızıl halka kordur: 1,5 sn sonra söner, seni bırakır.'],
          [6, 'Kor halkada bekleme: tutun, hemen sıradakine atıl.'],
          ['fener', 'Sönen kor bir an sonra yeniden kızarır.']
        ] },
        { tur: 'sina', n: 16, dy: [180, 230], ff: 2, hiz: 2, kor: 3, yazilar: [] }
      ]
    },
    {
      no: 8, ad: 'Yay', bolge: 1, akis: 10, su: 50, suFener: 1, not: 4,
      ipucu: 'Yeşil oklu halka yaydır: tutunduğun an seni okun yönüne fırlatır. Tepede süzülürken sıradakine bas.',
      bolmeler: [
        { tur: 'ogret', n: 12, dy: [175, 210], yay: 3, ff: 0, yazilar: [
          [0, 'Yeşil oklu halka yaydır: tutunduğun an fırlatır.'],
          [5, 'Fırlayınca tepede süzülürsün: sıradakine bas.'],
          ['fener', 'Fener yandı. Su artık buradan sonra yükselir.']
        ] },
        { tur: 'uygula', n: 14, dy: [175, 215], yay: 2, ff: 2, yazilar: [] },
        { tur: 'sina', n: 16, dy: [180, 230], yay: 2, ff: 2, hiz: 1, kor: 1, yazilar: [] }
      ]
    },
    {
      no: 9, ad: 'Rüzgâr', bolge: 1, akis: 12, su: 54, suFener: 1,
      ipucu: 'Rüzgâr şeridini akış sürerken aşağıdan yukarı geç: akış +1. Akış yokken şerit sönüktür, geçmek bir şey vermez.',
      bolmeler: [
        { tur: 'ogret', n: 12, dy: [180, 215], duzen: 'zikzak', kapi: 4, ff: 0, yazilar: [
          [0, 'Rüzgâr şeridi: akış sürerken içinden geç, akış +1.'],
          [6, 'Akış yokken şerit sönük; geçmek bir şey vermez.'],
          ['fener', 'Şeritler akışı uzatır. Su buradan sonra yükselir.']
        ] },
        { tur: 'uygula', n: 14, dy: [180, 220], kapi: 3, ff: 2, yazilar: [] },
        { tur: 'sina', n: 16, dy: [185, 230], kapi: 3, yay: 1, ff: 2, kor: 1, yazilar: [] }
      ]
    },
    {
      no: 10, ad: 'Sarkaç', bolge: 1, akis: 10, su: 58, suFener: 1, not: 5,
      ipucu: 'Sarkaç halka zincirde sallanır. Hangi taraftaysa o yana bas; yakına gelince tutun.',
      bolmeler: [
        { tur: 'ogret', n: 12, dy: [175, 210], sarkac: 3, ff: 0, yazilar: [
          [0, 'Sarkaç halka sallanır: hangi taraftaysa o yana bas.'],
          [5, 'Yakına gelince tutun; ip sarkaçla birlikte gider.'],
          ['fener', 'Acele etme, sarkacı bekle. Su buradan sonra yükselir.']
        ] },
        { tur: 'uygula', n: 14, dy: [175, 215], sarkac: 2, ff: 2, yazilar: [] },
        { tur: 'sina', n: 16, dy: [180, 230], sarkac: 2, yay: 1, ff: 2, kor: 1, yazilar: [] }
      ]
    },
    {
      no: 11, ad: 'Alev', bolge: 1, akis: 16, su: 62, suFener: 1,
      ipucu: "Akış sürerken TAM bırakışlar Çıra'yı alevlendirir (2, 4 ve 7 TAM). Alevliyken her bırakış seni daha yükseğe fırlatır.",
      bolmeler: [
        { tur: 'ogret', n: 12, dy: [185, 220], duzen: 'zikzak', ff: 1, yazilar: [
          [0, "Akışta TAM bırakışlar Çıra'yı alevlendirir."],
          [4, 'Alevliyken her bırakış seni daha yükseğe fırlatır.'],
          [8, 'Akış biterse alev de söner.'],
          ['fener', 'Alevi koru: asılı kalma. Su buradan sonra yükselir.']
        ] },
        { tur: 'uygula', n: 14, dy: [185, 225], kapi: 2, ff: 2, yazilar: [] },
        { tur: 'sina', n: 16, dy: [185, 232], kapi: 2, hiz: 1, ff: 2, kor: 1, yazilar: [] }
      ]
    },
    {
      no: 12, ad: 'Maden Ağzı', bolge: 1, akis: 12, su: 66, suFener: 1, not: 6,
      ipucu: 'Madenin son kuyusu: yay, sarkaç, rüzgâr, hız ve kor. Öğrendiklerinin hepsi burada.',
      bolmeler: [
        { tur: 'uygula', n: 12, dy: [175, 215], yay: 1, sarkac: 1, ff: 2, yazilar: [
          [0, 'Madenin son kuyusu: öğrendiklerinin hepsi burada.'],
          ['fener', 'Bekçinin fenerleri seni bekliyor.']
        ] },
        { tur: 'sina', n: 14, dy: [180, 225], kapi: 2, hiz: 1, sarkac: 1, ff: 2, kor: 1, yazilar: [] },
        { tur: 'sina', n: 16, dy: [180, 232], yay: 2, kapi: 2, panel: 0.2, ff: 2, kor: 2, yazilar: [
          ['kova', 'Madenin ağzı yukarıda.']
        ] }
      ]
    },
    {
      no: 13, ad: 'Geçit', bolge: 2, akis: 12, su: 60, suFener: 1,
      ipucu: 'Mor girdaplı halka geçittir: tutun, yukarıdaki mor çıkış halkasından çıkarsın. Kestirmedir; ana yol da hep açık.',
      bolmeler: [
        { tur: 'ogret', n: 13, dy: [175, 210], gecit: 2, ff: 0, yazilar: [
          [0, 'Mor girdaplı halka geçittir: tutun, yukarıdaki çıkıştan çıkarsın.'],
          [7, 'Geçit kestirmedir. İstersen ana yoldan da gidebilirsin.'],
          ['fener', 'Kristal Mağara: su buradan sonra yükselir.']
        ] },
        { tur: 'uygula', n: 14, dy: [175, 215], gecit: 1, yay: 1, ff: 2, yazilar: [] },
        { tur: 'sina', n: 15, dy: [180, 225], gecit: 1, sarkac: 1, ff: 2, yazilar: [] },
        { tur: 'ustalik', n: 16, dy: [180, 230], gecit: 1, kapi: 2, ff: 2, yazilar: [] }
      ]
    },
    {
      no: 14, ad: 'Fırlatma Yolu', bolge: 2, akis: 14, su: 62, suFener: 1, not: 7,
      ipucu: 'Turuncu oklu halka fırlatma yoludur: akış sürerken tutun, ip halkaya varmadan bırak, yukarıdaki ateşböceğine uç. Asılıyken oraya ulaşılmaz.',
      bolmeler: [
        { tur: 'ogret', n: 13, dy: [180, 215], dal: 1, ff: 0, yazilar: [
          [0, 'Turuncu oklu halka fırlatma yoludur.'],
          [3, 'Akış sürerken tutun ve erken bırak: yukarıdaki ateşböceğine uçarsın.'],
          [8, 'Asılıyken oraya ulaşılmaz; ana yol her zaman açık.'],
          ['fener', 'Fırlatma yolları cesur olanın. Su buradan sonra yükselir.']
        ] },
        { tur: 'uygula', n: 14, dy: [180, 220], dal: 1, ff: 1, yazilar: [] },
        { tur: 'sina', n: 15, dy: [180, 225], dal: 1, hiz: 1, ff: 1, yazilar: [] },
        { tur: 'ustalik', n: 16, dy: [185, 230], dal: 1, kapi: 2, ff: 1, yazilar: [] }
      ]
    },
    {
      no: 15, ad: 'Su Seni İzliyor', bolge: 2, akis: 12, takip: 22,
      ipucu: 'Su artık seni izliyor: tutunduğun en yüksek yerin 22 m altında bekler, yalnız düşersen yakalar. Yanlış tarafa basarsan ip bırakılır; önce işarete bak.',
      bolmeler: [
        { tur: 'ogret', n: 13, dy: [175, 210], ff: 1, yazilar: [
          [0, 'Su artık seni izliyor: en yüksek tutunduğun yerin altında.'],
          [4, 'Yanlış tarafa basarsan ip bırakılır. Önce işarete bak.'],
          [8, 'Asılı beklemek serbest; su yalnız düşersen yakalar.'],
          ['fener', 'Su yakalarsa buradan dönersin.']
        ] },
        { tur: 'uygula', n: 14, dy: [175, 215], yay: 1, ff: 2, yazilar: [] },
        { tur: 'sina', n: 15, dy: [180, 225], sarkac: 1, kapi: 1, ff: 2, yazilar: [] },
        { tur: 'ustalik', n: 16, dy: [180, 230], gecit: 1, hiz: 1, ff: 2, yazilar: [] }
      ]
    },
    {
      no: 16, ad: 'Zincir', bolge: 2, akis: 16, takip: 22, not: 8,
      ipucu: 'Parlak ateşböcekleri sıralıdır: 1, 2, 3. Hepsini akış kopmadan topla. Döner çark: halka yükselirken tutun, yükselirken bırak; çark seni fırlatır.',
      bolmeler: [
        { tur: 'ogret', n: 13, dy: [180, 215], duzen: 'zikzak', zincir: 2, ff: 0, yazilar: [
          [0, 'Parlak ateşböcekleri sıralı: 1, 2, 3.'],
          [4, 'Hepsini akış kopmadan topla; zincir tamamlanınca sayılır.'],
          ['fener', 'Zincir koptuysa bir sonrakini dene.']
        ] },
        { tur: 'uygula', n: 14, dy: [175, 205], cark: 3, ff: 1, yazilar: [
          [0, 'Döner çark: üç halkası döner. Yükselen halkaya tutun.'],
          [5, 'Halka yükselirken bırak: çark seni fırlatır.'],
          ['fener', 'Çark acele etmez; doğru anı bekle.']
        ] },
        { tur: 'sina', n: 15, dy: [180, 225], zincir: 1, kapi: 1, ff: 2, cark: 1, yazilar: [] },
        { tur: 'ustalik', n: 16, dy: [185, 230], zincir: 1, dal: 1, ff: 1, yazilar: [] }
      ]
    },
    {
      no: 17, ad: 'Güçlendirmeler', bolge: 2, akis: 12, takip: 22,
      ipucu: 'Yolda küreler var. Mavi kalkan bir düşüşünü affeder, sarı fener yakındaki ateşböceklerini çeker, beyaz kanat seni 3 sn yukarı taşır.',
      bolmeler: [
        { tur: 'ogret', n: 13, dy: [175, 210], guc: ['kalkan'], ff: 1, yazilar: [
          [0, 'Mavi küre kalkandır: bir düşüşünü affeder.'],
          [6, 'Kalkan varken suya düşersen son güvenli halkaya sıçrarsın.'],
          ['fener', 'Küreler satılmaz; yolda bulunur.']
        ] },
        { tur: 'uygula', n: 14, dy: [175, 215], guc: ['fener'], ff: 4, yazilar: [
          [0, 'Sarı küre fenerdir: yakındaki ateşböceklerini sana çeker.']
        ] },
        { tur: 'sina', n: 15, dy: [180, 225], guc: ['kanat'], ff: 0, yazilar: [
          [0, 'Beyaz küre kanattır: 3 sn seni yukarı taşır.']
        ] },
        { tur: 'ustalik', n: 16, dy: [180, 230], guc: ['kalkan'], gecit: 1, ff: 2, yazilar: [] }
      ]
    },
    {
      no: 18, ad: 'Kristal Kalbi', bolge: 2, akis: 16, takip: 22, not: 9,
      ipucu: 'Mağaranın kalbi: geçitler, fırlatma yolları, zincirler ve izleyen su. Öğrendiklerinin hepsi burada.',
      bolmeler: [
        { tur: 'uygula', n: 13, dy: [180, 215], gecit: 1, sarkac: 1, ff: 2, yazilar: [
          [0, 'Kristaller ışığını hatırlıyor. Yol yukarıda.'],
          ['fener', 'Mağaranın kalbine yaklaştın.']
        ] },
        { tur: 'sina', n: 14, dy: [180, 220], dal: 1, yay: 1, kapi: 1, ff: 1, cark: 1, yazilar: [] },
        { tur: 'sina', n: 15, dy: [180, 225], zincir: 1, sarkac: 1, ff: 2, kor: 1, yazilar: [] },
        { tur: 'ustalik', n: 16, dy: [185, 232], gecit: 1, dal: 1, kapi: 2, ff: 1, yazilar: [
          ['kova', 'Mağaranın ağzı yukarıda.']
        ] }
      ]
    },
    {
      no: 19, ad: 'Dar Merdiven', bolge: 3, akis: 14, takip: 18,
      ipucu: 'Kulede su daha yakın: 18 m. Ahşap, sarkaç ve rüzgâr dar merdivende.',
      bolmeler: [
        { tur: 'uygula', n: 14, dy: [175, 215], panel: 0.4, sarkac: 2, kapi: 1, ff: 2, yazilar: [
          [0, 'Eski Kule: su burada daha yakın.'],
          ['fener', 'Kulenin fenerleri hâlâ yanıyor.']
        ] },
        { tur: 'sina', n: 15, dy: [180, 220], panel: 0.35, sarkac: 1, kapi: 2, ff: 2, yazilar: [] },
        { tur: 'sina', n: 16, dy: [180, 225], panel: 0.3, sarkac: 2, ff: 2, yazilar: [] },
        { tur: 'ustalik', n: 17, dy: [185, 230], panel: 0.3, kapi: 2, sarkac: 1, ff: 2, kor: 1, yazilar: [] }
      ]
    },
    {
      no: 20, ad: 'Yaylar ve Geçitler', bolge: 3, akis: 14, takip: 18, not: 10,
      ipucu: 'Yaylar seni fırlatır, geçitler taşır. Art arda yönlendirme: her fırlayışta sıradakine hazır ol.',
      bolmeler: [
        { tur: 'uygula', n: 14, dy: [180, 215], yay: 3, gecit: 1, ff: 1, yazilar: [
          [0, 'Yaylar ve geçitler: her fırlayışta sıradakine hazır ol.']
        ] },
        { tur: 'sina', n: 15, dy: [180, 220], yay: 2, gecit: 1, ff: 2, yazilar: [] },
        { tur: 'sina', n: 16, dy: [180, 225], yay: 2, gecit: 1, ff: 2, cark: 1, yazilar: [] },
        { tur: 'ustalik', n: 17, dy: [185, 230], yay: 2, gecit: 1, dal: 1, ff: 1, yazilar: [] }
      ]
    },
    {
      no: 21, ad: 'Uzun Akış', bolge: 3, akis: 20, takip: 18,
      ipucu: 'Rüzgâr şeritleri ve zincirler akışı uzatır. Mavi akıntı sütunu akış sürerken seni yukarı taşır. Asılı kalmadan, TAM bırakarak tırman; alevi koru.',
      bolmeler: [
        { tur: 'uygula', n: 14, dy: [185, 220], duzen: 'zikzak', kapi: 2, ff: 1, akinti: 3, yazilar: [
          [0, 'Bu kuyu akış için: asılı kalma, alevi koru.'],
          [3, 'Mavi akıntı: akış sürerken içinden geç, süzülürsün.'],
          [8, 'Akış yokken akıntı söner.'],
          ['fener', 'Akıntı yolu kestirir: sıradakini atlayabilirsin.']
        ] },
        { tur: 'sina', n: 15, dy: [185, 225], kapi: 2, zincir: 1, ff: 2, kor: 2, yazilar: [] },
        { tur: 'sina', n: 16, dy: [185, 228], kapi: 3, zincir: 1, ff: 1, akinti: 1, yazilar: [] },
        { tur: 'ustalik', n: 17, dy: [185, 232], kapi: 3, dal: 1, zincir: 1, ff: 1, akinti: 1, yazilar: [] }
      ]
    },
    {
      no: 22, ad: 'İki Yol', bolge: 3, akis: 16, takip: 18, not: 11,
      ipucu: 'Her bölmede iki yol: fırlatma yolu ve geçit kısa ama zor, ana yol uzun ama güvenli. Seçim senin.',
      bolmeler: [
        { tur: 'uygula', n: 14, dy: [180, 218], dal: 1, gecit: 1, ff: 1, yazilar: [
          [0, 'İki yol var: kısa ama zor, uzun ama güvenli.']
        ] },
        { tur: 'sina', n: 15, dy: [180, 222], dal: 1, gecit: 1, ff: 1, yazilar: [] },
        { tur: 'sina', n: 16, dy: [180, 226], dal: 1, gecit: 1, ff: 1, cark: 1, yazilar: [] },
        { tur: 'ustalik', n: 17, dy: [185, 230], dal: 1, gecit: 1, ff: 1, akinti: 1, yazilar: [] }
      ]
    },
    {
      no: 23, ad: 'Fırtına', bolge: 3, akis: 16, takip: 15,
      ipucu: 'Fırtına: su 15 m altında izliyor ve fener az. Sakin kal, işarete bak, sonra dokun.',
      bolmeler: [
        { tur: 'sina', n: 19, dy: [180, 222], yay: 1, sarkac: 1, kapi: 2, ff: 2, kor: 2, yazilar: [
          [0, 'Fırtına: su çok yakın, fener az. Sakin kal.']
        ] },
        { tur: 'sina', n: 20, dy: [180, 226], kapi: 2, hiz: 1, gecit: 1, sarkac: 1, ff: 2, yazilar: [] },
        { tur: 'ustalik', n: 21, dy: [185, 230], dal: 1, yay: 1, zincir: 1, ff: 2, akinti: 1, yazilar: [] }
      ]
    },
    {
      no: 24, ad: 'Fener', bolge: 3, akis: 18, takip: 18, not: 12,
      ipucu: 'Son kuyu. Fener yukarıda, bekçi pencerede bekliyor.',
      bolmeler: [
        { tur: 'uygula', n: 14, dy: [180, 218], yay: 1, sarkac: 1, kapi: 1, ff: 2, yazilar: [
          [0, 'Son kuyu. Fener yukarıda.'],
          ['fener', 'Bekçi pencerede bekliyor.']
        ] },
        { tur: 'sina', n: 15, dy: [180, 222], gecit: 1, dal: 1, ff: 1, cark: 1, yazilar: [] },
        { tur: 'sina', n: 16, dy: [180, 226], zincir: 1, kapi: 2, guc: ['kalkan'], ff: 2, kor: 1, yazilar: [] },
        { tur: 'ustalik', n: 17, dy: [185, 232], yay: 1, sarkac: 1, gecit: 1, dal: 1, ff: 1, akinti: 1, yazilar: [
          ['kova', 'Çıra, fenere hoş geldin.']
        ] }
      ]
    }
  ];
  // Kısa bölümler (v0.85, deneme; İstişare 6, docs/kisa-bolumler-plan.md): her biri bugünkü bir bölmeden doğan tek bölmeli bölüm.
  // Fener yok (bölüm kısa: düşen baştan başlar). Taş Kuyu: 6 uzun bölüm → 18 kısa (v0.85); Maden, Kristal, Kule: 18 → 65 (v0.88).
  // Oyunda 100 + no numarasıyla (101–183), ayrı kayıtta (save.kisaBest).
  // kaynak: [uzun bölüm, bölme sırası]. Notlar ve final eski uzun bölümün son kısa bölümünde.
  var KISA = [
    { no: 1, ad: 'İlk Halka', kaynak: [1, 0], bolge: 0, akis: 6, su: 0,
      ipucu: 'Halka hangi yandaysa ekranın o yanına bas. Basılı tut: ipe sarıl. Bırak: savrul.',
      bolmeler: [{ tur: 'ogret', n: 15, dy: [150, 170], duzen: 'zikzak', ff: 1, yazilar: [
        [0, 'Halka hangi yandaysa ekranın o yanına bas.'],
        [2, 'Basılı tut: ipe sarılırsın.'],
        [5, 'Bırak: savrulursun. Sonra sıradakine bas.']
      ] }] },
    { no: 2, ad: 'Bırak ve Savrul', kaynak: [1, 1], bolge: 0, akis: 7, su: 0,
      ipucu: 'Parlayan halkada ateşböceği var: içinden geç ya da tutun.',
      bolmeler: [{ tur: 'uygula', n: 18, dy: [160, 195], ff: 2, yazilar: [
        [1, 'Bırakınca hemen sıradakinin yanına bas.'], // v0.99.66 (Görev 8): sönme kartı öncesi
        [6, 'Parlayan halkada ateşböceği var. İçinden geç ya da tutun.'] // v0.99.70: ilk ateşböceği 6. düğümde (FF_YER); iki yazı yer değiştirdi, aralık aynı
      ] }] },
    { no: 3, ad: 'Kova', kaynak: [1, 2], bolge: 0, akis: 8, su: 0,
      ipucu: 'En üstteki kovaya tutun: gün ışığı!',
      bolmeler: [{ tur: 'sina', n: 20, dy: [170, 210], ff: 2, yazilar: [
        [1, 'Çok düşersen su yetişir.'], // v0.99.66 (Görev 8): düşüş sınırı ilk tutunmadan sonra görünür
        ['kova', 'En üstteki kovaya tutun: gün ışığı!']
      ] }] },
    { no: 4, ad: 'Savrul', kaynak: [2, 0], bolge: 0, akis: 7, su: 0,
      ipucu: 'İpi halkaya varmadan bırak: fırlarsın. Havadayken sıradakine bas: akış başlar.',
      bolmeler: [{ tur: 'ogret', n: 15, dy: [190, 222], duzen: 'zikzak', ff: 1, yazilar: [
        [0, 'İpi halkaya varmadan bırak: yukarı fırlarsın.'],
        [2, 'Havadayken sıradakine bas: akış!'],
        [6, 'Asılı kalmadan zincirle: x2, x3…']
      ] }] },
    { no: 5, ad: 'Havadan Tutun', kaynak: [2, 1], bolge: 0, akis: 8, su: 0,
      ipucu: 'Havadayken ateşböceği hangi yandaysa o yana bas.', // v0.99.70: ateşböceği akış yolunda (önce: "uzaksa fırla, havadan tutun")
      bolmeler: [{ tur: 'uygula', n: 18, dy: [180, 225], ff: 2, yazilar: [
        [2, 'Havadayken ateşböceği hangi yandaysa o yana bas.']
      ] }] },
    { no: 6, ad: 'Akış Zinciri', kaynak: [2, 2], bolge: 0, akis: 9, su: 0, not: 1,
      ipucu: 'Asılı kalmadan zincirle. Zincir koparsa dert değil, yeniden başla.',
      bolmeler: [{ tur: 'sina', n: 20, dy: [185, 232], ff: 3, yazilar: [] }] },
    { no: 7, ad: 'Ahşap ve Taş', kaynak: [3, 0], bolge: 0, akis: 7, su: 0,
      ipucu: 'Kanca ahşaba saplanır, taştan seker. Kahverengi panelin olduğu yana bas.',
      bolmeler: [{ tur: 'ogret', n: 15, dy: [165, 195], panel: 0.75, ff: 1, yazilar: [
        [0, 'Kanca ahşaba saplanır, taştan seker.'],
        [4, 'Panel hangi yandaysa o yana bas.'],
        [8, 'Panelden de fırlayabilirsin: erken bırak.']
      ] }] },
    { no: 8, ad: 'Panelin Karşısı', kaynak: [3, 1], bolge: 0, akis: 8, su: 0,
      ipucu: 'Ateşböceği halkaları bazen panelin yanında.', // v0.99.70: ateşböceği panelin yanındaki yol halkasında (önce: karşısında)
      bolmeler: [{ tur: 'uygula', n: 18, dy: [170, 210], panel: 0.35, ff: 2, yazilar: [
        [4, 'Ateşböceği halkaları bazen panelin yanında.']
      ] }] },
    { no: 9, ad: 'Taş Duvar', kaynak: [3, 2], bolge: 0, akis: 9, su: 0,
      ipucu: 'Ahşap da halka da senin. Taşa atarsan kanca seker.',
      bolmeler: [{ tur: 'sina', n: 20, dy: [180, 230], panel: 0.3, ff: 2, yazilar: [] }] },
    { no: 10, ad: 'Hız Halkası', kaynak: [4, 0], bolge: 0, akis: 7, su: 0,
      ipucu: 'Mavi oklu halkaya tutun ve bırak: yukarı fırlarsın. Çekilirken bırakırsan daha da hızlanırsın.',
      bolmeler: [{ tur: 'ogret', n: 15, dy: [170, 205], hiz: 3, ff: 1, yazilar: [
        [0, 'Mavi oklu halka: tutun, bırak, yukarı fırla.'],
        [4, 'Çekilirken bırakırsan daha da hızlanırsın.'],
        [8, 'Hız halkası yolun yanında: istersen al.']
      ] }] },
    { no: 11, ad: 'Çekilirken Bırak', kaynak: [4, 1], bolge: 0, akis: 8, su: 0,
      ipucu: 'İp seni çekerken bırak: hız halkasından daha da hızlı fırlarsın.',
      bolmeler: [{ tur: 'uygula', n: 18, dy: [175, 215], hiz: 2, ff: 2, yazilar: [] }] },
    { no: 12, ad: 'Mavi Yol', kaynak: [4, 2], bolge: 0, akis: 9, su: 0, not: 2,
      ipucu: 'Hız halkası ve ahşap bir arada. Panelin yanına bas.',
      bolmeler: [{ tur: 'sina', n: 20, dy: [180, 230], hiz: 2, panel: 0.2, ff: 2, yazilar: [] }] },
    { no: 13, ad: 'TAM', kaynak: [5, 0], bolge: 0, akis: 8, su: 0,
      ipucu: 'İp halkaya varmadan hemen önce bırak: TAM! Seni biraz daha yükseğe iter.',
      bolmeler: [{ tur: 'ogret', n: 15, dy: [185, 220], duzen: 'zikzak', ff: 1, yazilar: [
        [0, 'İp halkaya varmadan hemen önce bırak: TAM!'],
        [3, 'TAM bırakış seni biraz daha yükseğe iter.'],
        [7, 'Asılı kalmadan zincirle: akış uzadıkça puan artar.']
      ] }] },
    { no: 14, ad: 'Uzun Akış', kaynak: [5, 1], bolge: 0, akis: 10, su: 0,
      ipucu: 'Asılı kalmadan zincirle: akış uzadıkça puan artar.',
      bolmeler: [{ tur: 'uygula', n: 18, dy: [180, 225], ff: 2, hiz: 1, yazilar: [] }] },
    { no: 15, ad: 'Hepsi Bir Arada', kaynak: [5, 2], bolge: 0, akis: 11, su: 0,
      ipucu: 'Halka, ahşap, hız halkası: hepsi bir arada. TAM bırak, akışı koru.',
      bolmeler: [{ tur: 'sina', n: 20, dy: [185, 232], ff: 2, hiz: 1, panel: 0.2, yazilar: [] }] },
    { no: 16, ad: 'Kutu ve Kapak', kaynak: [6, 0], bolge: 0, akis: 7, su: 0,
      ipucu: 'Kanca hafif şeyleri sana çeker. Halkaya çık, sonra sağa bas: kanca raftaki kutuyu çeker, kutu düğmeye düşer, kapak açılır.',
      bolmeler: [{ tur: 'ogret', n: 15, dy: [170, 205], kutu: true, ff: 1, yazilar: [
        [0, 'Önce halkaya çık.'],
        [1, 'Kapak kapalı. Kutu sağda: sağa bas, kanca onu sana çeker. Düğmeye düşünce kapak açılır.']
      ] }] },
    { no: 17, ad: 'Panel ve Hız', kaynak: [6, 1], bolge: 0, akis: 8, su: 0,
      ipucu: 'Ahşap ve hız halkası: panelin yanına bas, mavi halkadan fırla.',
      bolmeler: [{ tur: 'uygula', n: 18, dy: [175, 215], panel: 0.3, hiz: 1, ff: 2, yazilar: [] }] },
    { no: 18, ad: 'Gün Işığı', kaynak: [6, 2], bolge: 0, akis: 9, su: 0, not: 3,
      ipucu: 'Taş Kuyu\'nun sonu. Gün ışığı yukarıda.',
      bolmeler: [{ tur: 'sina', n: 20, dy: [180, 230], panel: 0.3, hiz: 1, ff: 2, yazilar: [
        ['kova', 'Gün ışığı yukarıda.']
      ] }] },
    // v0.88 (A5.1, deneme): Maden, Kristal Mağara ve Eski Kule → 19–83 (oyunda 119–183). Tablo: docs/kisa-bolumler-plan.md §9.
    // Su: yeni şey öğreten bölüm susuz (bugün su ilk fenerden sonra başlıyordu), diğerleri ilk tutunuşta yükselen suyla;
    // Kristal 15–18 ve Kule izleyen su. Ateşböceği: 0 olana 1 eklenir. Çark (51, 56) ve akıntı (71) dört adım için birer artar.
    // — Maden (7–12)
    { no: 19, ad: 'Yükselen Su', kaynak: [7, 0], bolge: 1, akis: 6, su: 45,
      ipucu: 'Madende su yükselir. Asılı bekleme, sıradakine atıl. Su yakalarsa bölümün başından dönersin.',
      bolmeler: [{ tur: 'ogret', n: 13, dy: [170, 205], ff: 1, hiz: 1, yazilar: [
        [0, 'Su yükseliyor. Asılı bekleme, sıradakine atıl.'],
        [5, 'Acele et ama korkma: su yavaş.'],
        [9, 'Madende yanlış tarafa basarsan ip bırakılır. Önce işarete bak.']
      ] }] },
    { no: 20, ad: 'Kor Halka', kaynak: [7, 1], bolge: 1, akis: 7, su: 45,
      ipucu: 'Kızıl kor halka 1,5 sn sonra söner ve seni bırakır. Tutun, hemen sıradakine atıl.',
      bolmeler: [{ tur: 'ogret', n: 15, dy: [175, 215], ff: 1, hiz: 1, kor: 4, yazilar: [
        [0, 'Kızıl halka kordur: 1,5 sn sonra söner, seni bırakır.'],
        [6, 'Kor halkada bekleme: tutun, hemen sıradakine atıl.'],
        [11, 'Sönen kor bir an sonra yeniden kızarır.']
      ] }] },
    { no: 21, ad: 'Sönen Korlar', kaynak: [7, 2], bolge: 1, akis: 10, su: 45,
      ipucu: 'Kor halkalar sık: tutun, hemen atıl. Hız halkası yolu kısaltır.',
      bolmeler: [{ tur: 'sina', n: 22, dy: [180, 230], ff: 2, hiz: 2, kor: 3, yazilar: [] }] },
    { no: 22, ad: 'Yay', kaynak: [8, 0], bolge: 1, akis: 6, su: 0,
      ipucu: 'Yeşil oklu halka yaydır: tutunduğun an seni okun yönüne fırlatır. Tepede süzülürken sıradakine bas.',
      bolmeler: [{ tur: 'ogret', n: 13, dy: [175, 210], duzen: 'zikzak', yay: 3, ff: 1, yazilar: [
        [0, 'Yeşil oklu halka yaydır: tutunduğun an fırlatır.'],
        [5, 'Fırlayınca tepede süzülürsün: sıradakine bas.']
      ] }] },
    { no: 23, ad: 'Tepede Süzül', kaynak: [8, 1], bolge: 1, akis: 9, su: 50,
      ipucu: 'Yaydan fırlayınca tepede süzül, sıradakine bas.',
      bolmeler: [{ tur: 'uygula', n: 20, dy: [175, 215], yay: 2, ff: 2, yazilar: [] }] },
    { no: 24, ad: 'Yay ve Kor', kaynak: [8, 2], bolge: 1, akis: 10, su: 50, not: 4,
      ipucu: 'Yay fırlatır, kor bırakır. İkisinde de bekleme.',
      bolmeler: [{ tur: 'sina', n: 22, dy: [180, 230], yay: 2, ff: 2, hiz: 1, kor: 1, yazilar: [] }] },
    { no: 25, ad: 'Rüzgâr Şeridi', kaynak: [9, 0], bolge: 1, akis: 7, su: 0,
      ipucu: 'Rüzgâr şeridini akış sürerken aşağıdan yukarı geç: akış +1. Akış yokken şerit sönüktür, geçmek bir şey vermez.',
      bolmeler: [{ tur: 'ogret', n: 13, dy: [180, 215], duzen: 'zikzak', kapi: 4, ff: 1, yazilar: [
        [0, 'Rüzgâr şeridi: akış sürerken içinden geç, akış +1.'],
        [6, 'Akış yokken şerit sönük; geçmek bir şey vermez.']
      ] }] },
    { no: 26, ad: 'Rüzgârlı Yol', kaynak: [9, 1], bolge: 1, akis: 10, su: 54,
      ipucu: 'Şeritlerden akışla geç: akış uzar.',
      bolmeler: [{ tur: 'uygula', n: 20, dy: [180, 220], kapi: 3, ff: 2, yazilar: [] }] },
    { no: 27, ad: 'Rüzgâr ve Yay', kaynak: [9, 2], bolge: 1, akis: 11, su: 54,
      ipucu: 'Rüzgâr, yay ve kor bir arada. Akışı koru.',
      bolmeler: [{ tur: 'sina', n: 22, dy: [185, 230], kapi: 3, yay: 1, ff: 2, kor: 1, yazilar: [] }] },
    { no: 28, ad: 'Sarkaç', kaynak: [10, 0], bolge: 1, akis: 6, su: 0,
      ipucu: 'Sarkaç halka zincirde sallanır. Hangi taraftaysa o yana bas; yakına gelince tutun.',
      bolmeler: [{ tur: 'ogret', n: 13, dy: [175, 210], sarkac: 3, ff: 1, yazilar: [
        [0, 'Sarkaç halka sallanır: hangi taraftaysa o yana bas.'],
        [5, 'Yakına gelince tutun; ip sarkaçla birlikte gider.']
      ] }] },
    { no: 29, ad: 'Sarkacı Bekle', kaynak: [10, 1], bolge: 1, akis: 9, su: 58,
      ipucu: 'Acele etme: sarkaç yakına gelince tutun.',
      bolmeler: [{ tur: 'uygula', n: 20, dy: [175, 215], sarkac: 2, ff: 2, yazilar: [] }] },
    { no: 30, ad: 'Sarkaç ve Kor', kaynak: [10, 2], bolge: 1, akis: 10, su: 58, not: 5,
      ipucu: 'Sarkacı bekle, korda bekleme.',
      bolmeler: [{ tur: 'sina', n: 22, dy: [180, 230], sarkac: 2, yay: 1, ff: 2, kor: 1, yazilar: [] }] },
    { no: 31, ad: 'Alev', kaynak: [11, 0], bolge: 1, akis: 7, su: 0,
      ipucu: "Akış sürerken TAM bırakışlar Çıra'yı alevlendirir (2, 4 ve 7 TAM). Alevliyken her bırakış seni daha yükseğe fırlatır.",
      bolmeler: [{ tur: 'ogret', n: 13, dy: [185, 220], duzen: 'zikzak', ff: 1, yazilar: [
        [0, "Akışta TAM bırakışlar Çıra'yı alevlendirir."],
        [4, 'Alevliyken her bırakış seni daha yükseğe fırlatır.'],
        [8, 'Akış biterse alev de söner.']
      ] }] },
    { no: 32, ad: 'Alevli Rüzgâr', kaynak: [11, 1], bolge: 1, akis: 10, su: 62,
      ipucu: 'Alevi rüzgâr şeritleriyle uzat: asılı kalma.',
      bolmeler: [{ tur: 'uygula', n: 20, dy: [185, 225], kapi: 2, ff: 2, yazilar: [] }] },
    { no: 33, ad: 'Alevi Koru', kaynak: [11, 2], bolge: 1, akis: 11, su: 62,
      ipucu: 'Akış sürerken TAM bırak, alevi koru. Korda bekleme.',
      bolmeler: [{ tur: 'sina', n: 22, dy: [185, 232], kapi: 2, hiz: 1, ff: 2, kor: 1, yazilar: [] }] },
    { no: 34, ad: 'Maden Yolu', kaynak: [12, 0], bolge: 1, akis: 9, su: 66,
      ipucu: 'Madenin son kuyuları: yay ve sarkaç bir arada.',
      bolmeler: [{ tur: 'uygula', n: 19, dy: [175, 215], yay: 1, sarkac: 1, ff: 2, yazilar: [
        [0, 'Madenin son kuyuları: öğrendiklerinin hepsi burada.']
      ] }] },
    { no: 35, ad: 'Derin Maden', kaynak: [12, 1], bolge: 1, akis: 10, su: 66,
      ipucu: 'Rüzgâr, hız, sarkaç ve kor. Önce işarete bak.',
      bolmeler: [{ tur: 'sina', n: 21, dy: [180, 225], kapi: 2, hiz: 1, sarkac: 1, ff: 2, kor: 1, yazilar: [] }] },
    { no: 36, ad: 'Maden Ağzı', kaynak: [12, 2], bolge: 1, akis: 11, su: 66, not: 6,
      ipucu: 'Madenin son kuyusu: yay, sarkaç, rüzgâr, hız ve kor. Öğrendiklerinin hepsi burada.',
      bolmeler: [{ tur: 'sina', n: 22, dy: [180, 232], yay: 2, kapi: 2, panel: 0.2, ff: 2, kor: 2, yazilar: [
        ['kova', 'Madenin ağzı yukarıda.']
      ] }] },
    // — Kristal Mağara (13–18)
    { no: 37, ad: 'Geçit', kaynak: [13, 0], bolge: 2, akis: 6, su: 0,
      ipucu: 'Mor girdaplı halka geçittir: tutun, yukarıdaki mor çıkış halkasından çıkarsın. Kestirmedir; ana yol da hep açık.',
      bolmeler: [{ tur: 'ogret', n: 14, dy: [175, 210], gecit: 2, ff: 1, yazilar: [
        [0, 'Mor girdaplı halka geçittir: tutun, yukarıdaki çıkıştan çıkarsın.'],
        [8, 'Geçit kestirmedir. İstersen ana yoldan da gidebilirsin.']
      ] }] },
    { no: 38, ad: 'Geçit ve Yay', kaynak: [13, 1], bolge: 2, akis: 10, su: 60,
      ipucu: 'Geçit taşır, yay fırlatır. Her çıkışta sıradakine hazır ol.',
      bolmeler: [{ tur: 'uygula', n: 22, dy: [175, 215], gecit: 1, yay: 1, ff: 2, yazilar: [] }] },
    { no: 39, ad: 'Geçit ve Sarkaç', kaynak: [13, 2], bolge: 2, akis: 11, su: 60,
      ipucu: 'Geçit ve sarkaç: sarkacı bekle, geçitten kestir.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 225], gecit: 1, sarkac: 1, ff: 2, yazilar: [] }] },
    { no: 40, ad: 'Mor Kestirme', kaynak: [13, 3], bolge: 2, akis: 12, su: 60,
      ipucu: 'Geçit ve rüzgâr şeritleri: kestir, akışı koru.',
      bolmeler: [{ tur: 'ustalik', n: 25, dy: [180, 230], gecit: 1, kapi: 2, ff: 2, yazilar: [] }] },
    { no: 41, ad: 'Fırlatma Yolu', kaynak: [14, 0], bolge: 2, akis: 6, su: 0,
      ipucu: 'Turuncu oklu halka fırlatma yoludur: akış sürerken tutun, ip halkaya varmadan bırak, yukarıdaki ateşböceğine uç. Asılıyken oraya ulaşılmaz.',
      bolmeler: [{ tur: 'ogret', n: 14, dy: [180, 215], dal: 1, ff: 0, yazilar: [
        [0, 'Turuncu oklu halka fırlatma yoludur.'],
        [3, 'Akış sürerken tutun ve erken bırak: yukarıdaki ateşböceğine uçarsın.'],
        [9, 'Asılıyken oraya ulaşılmaz; ana yol her zaman açık.']
      ] }] },
    { no: 42, ad: 'Erken Bırak', kaynak: [14, 1], bolge: 2, akis: 10, su: 62,
      ipucu: 'Fırlatma yolunda ip halkaya varmadan bırak.',
      bolmeler: [{ tur: 'uygula', n: 22, dy: [180, 220], dal: 1, ff: 1, yazilar: [] }] },
    { no: 43, ad: 'Hızlı Yol', kaynak: [14, 2], bolge: 2, akis: 11, su: 62,
      ipucu: 'Fırlatma yolu ve hız halkası: ikisi de cesur olanın.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 225], dal: 1, hiz: 1, ff: 1, yazilar: [] }] },
    { no: 44, ad: 'Cesur Yol', kaynak: [14, 3], bolge: 2, akis: 12, su: 62, not: 7,
      ipucu: 'Fırlatma yolu ve rüzgâr şeritleri. Fırlatma yolları cesur olanın.',
      bolmeler: [{ tur: 'ustalik', n: 25, dy: [185, 230], dal: 1, kapi: 2, ff: 1, yazilar: [] }] },
    { no: 45, ad: 'Su Seni İzliyor', kaynak: [15, 0], bolge: 2, akis: 6, takip: 22,
      ipucu: 'Su artık seni izliyor: tutunduğun en yüksek yerin 22 m altında bekler, yalnız düşersen yakalar. Yanlış tarafa basarsan ip bırakılır; önce işarete bak.',
      bolmeler: [{ tur: 'ogret', n: 14, dy: [175, 210], ff: 1, yazilar: [
        [0, 'Su artık seni izliyor: en yüksek tutunduğun yerin altında.'],
        [4, 'Yanlış tarafa basarsan ip bırakılır. Önce işarete bak.'],
        [8, 'Asılı beklemek serbest; su yalnız düşersen yakalar.']
      ] }] },
    { no: 46, ad: 'İzleyen Su', kaynak: [15, 1], bolge: 2, akis: 10, takip: 22,
      ipucu: 'Su altında bekliyor. Yaydan fırla, sıradakini kaçırma.',
      bolmeler: [{ tur: 'uygula', n: 22, dy: [175, 215], yay: 1, ff: 2, yazilar: [] }] },
    { no: 47, ad: 'İşarete Bak', kaynak: [15, 2], bolge: 2, akis: 11, takip: 22,
      ipucu: 'Sarkaç ve rüzgâr şeridi: önce işarete bak, sonra dokun.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 225], sarkac: 1, kapi: 1, ff: 2, yazilar: [] }] },
    { no: 48, ad: 'Geçit ve Hız', kaynak: [15, 3], bolge: 2, akis: 11, takip: 22,
      ipucu: 'Geçit ve hız halkası: kestirmeler yukarı taşır, su geride kalır.',
      bolmeler: [{ tur: 'ustalik', n: 25, dy: [180, 230], gecit: 1, hiz: 1, ff: 2, yazilar: [] }] },
    { no: 49, ad: 'Parlak Zincir', kaynak: [16, 0], bolge: 2, akis: 6, takip: 22,
      ipucu: 'Parlak ateşböcekleri sıralıdır: 1, 2, 3. Hepsini akış kopmadan topla.',
      bolmeler: [{ tur: 'ogret', n: 14, dy: [180, 215], duzen: 'zikzak', zincir: 2, ff: 1, yazilar: [
        [0, 'Parlak ateşböcekleri sıralı: 1, 2, 3.'],
        [4, 'Hepsini akış kopmadan topla; zincir tamamlanınca sayılır.']
      ] }] },
    { no: 50, ad: 'Döner Çark', kaynak: [16, 1], bolge: 2, akis: 7, takip: 22,
      ipucu: 'Döner çark: halka yükselirken tutun, yükselirken bırak; çark seni fırlatır.',
      bolmeler: [{ tur: 'ogret', n: 15, dy: [175, 205], cark: 3, ff: 1, yazilar: [
        [0, 'Döner çark: üç halkası döner. Yükselen halkaya tutun.'],
        [5, 'Halka yükselirken bırak: çark seni fırlatır.'],
        [10, 'Çark acele etmez; doğru anı bekle.']
      ] }] },
    { no: 51, ad: 'Çark ve Zincir', kaynak: [16, 2], bolge: 2, akis: 11, takip: 22,
      ipucu: 'İki çark ve bir parlak zincir. Çarkta doğru anı bekle, zinciri akışla topla.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 225], zincir: 1, kapi: 1, ff: 2, cark: 2, yazilar: [] }] },
    { no: 52, ad: 'Zincir Yolu', kaynak: [16, 3], bolge: 2, akis: 11, takip: 22, not: 8,
      ipucu: 'Parlak zincir ve fırlatma yolu: ikisi de akış ister.',
      bolmeler: [{ tur: 'ustalik', n: 25, dy: [185, 230], zincir: 1, dal: 1, ff: 1, yazilar: [] }] },
    { no: 53, ad: 'Kalkan', kaynak: [17, 0], bolge: 2, akis: 6, takip: 22,
      ipucu: 'Mavi küre kalkandır: bir düşüşünü affeder. Küreler satılmaz, yolda bulunur.',
      bolmeler: [{ tur: 'ogret', n: 14, dy: [175, 210], guc: ['kalkan'], ff: 1, yazilar: [
        [0, 'Mavi küre kalkandır: bir düşüşünü affeder.'],
        [7, 'Kalkan varken suya düşersen son güvenli halkaya sıçrarsın.']
      ] }] },
    { no: 54, ad: 'Fener Küresi', kaynak: [17, 1], bolge: 2, akis: 7, takip: 22,
      ipucu: 'Sarı küre fenerdir: yakındaki ateşböceklerini sana çeker.',
      bolmeler: [{ tur: 'ogret', n: 16, dy: [175, 215], guc: ['fener'], ff: 3, yazilar: [
        [0, 'Sarı küre fenerdir: yakındaki ateşböceklerini sana çeker.']
      ] }] },
    { no: 55, ad: 'Kanat', kaynak: [17, 2], bolge: 2, akis: 9, takip: 22,
      ipucu: 'Beyaz küre kanattır: 3 sn seni yukarı taşır.',
      bolmeler: [{ tur: 'ogret', n: 20, dy: [180, 225], guc: ['kanat'], ff: 1, yazilar: [
        [0, 'Beyaz küre kanattır: 3 sn seni yukarı taşır.']
      ] }] },
    { no: 56, ad: 'Küreler', kaynak: [17, 3], bolge: 2, akis: 11, takip: 22,
      ipucu: 'Kalkan, geçit ve bir döner çark. Kalkanı al, sonra cesur ol.',
      bolmeler: [{ tur: 'ustalik', n: 25, dy: [180, 230], guc: ['kalkan'], gecit: 1, ff: 2, cark: 1, yazilar: [] }] },
    { no: 57, ad: 'Kristal Yolu', kaynak: [18, 0], bolge: 2, akis: 10, takip: 22,
      ipucu: 'Mağaranın kalbine yaklaştın: geçit ve sarkaç.',
      bolmeler: [{ tur: 'uygula', n: 22, dy: [180, 215], gecit: 1, sarkac: 1, ff: 2, yazilar: [
        [0, 'Kristaller ışığını hatırlıyor. Yol yukarıda.']
      ] }] },
    { no: 58, ad: 'Kristal Çarkı', kaynak: [18, 1], bolge: 2, akis: 10, takip: 22,
      ipucu: 'Fırlatma yolu, yay, rüzgâr ve döner çark bir arada.',
      bolmeler: [{ tur: 'sina', n: 23, dy: [180, 220], dal: 1, yay: 1, kapi: 1, ff: 1, cark: 1, yazilar: [] }] },
    { no: 59, ad: 'Kor ve Zincir', kaynak: [18, 2], bolge: 2, akis: 11, takip: 22,
      ipucu: 'Parlak zincir ve sarkaç. Madenden bir kor halka da burada.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 225], zincir: 1, sarkac: 1, ff: 2, kor: 1, yazilar: [] }] },
    { no: 60, ad: 'Kristal Kalbi', kaynak: [18, 3], bolge: 2, akis: 12, takip: 22, not: 9,
      ipucu: 'Mağaranın kalbi: geçit, fırlatma yolu, rüzgâr ve izleyen su. Öğrendiklerinin hepsi burada.',
      bolmeler: [{ tur: 'ustalik', n: 25, dy: [185, 232], gecit: 1, dal: 1, kapi: 2, ff: 1, yazilar: [
        ['kova', 'Mağaranın ağzı yukarıda.']
      ] }] },
    // — Eski Kule (19–24)
    { no: 61, ad: 'Eski Kule', kaynak: [19, 0], bolge: 3, akis: 8, takip: 18,
      ipucu: 'Kulede su daha yakın: 22 m. Ahşap ve sarkaç dar merdivende.',
      bolmeler: [{ tur: 'uygula', n: 18, dy: [175, 215], panel: 0.4, sarkac: 2, kapi: 1, ff: 2, yazilar: [
        [0, 'Eski Kule: su burada daha yakın.']
      ] }] },
    { no: 62, ad: 'Dar Merdiven', kaynak: [19, 1], bolge: 3, akis: 12, takip: 18,
      ipucu: 'Ahşap, sarkaç ve rüzgâr dar merdivende.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 220], panel: 0.35, sarkac: 1, kapi: 2, ff: 2, yazilar: [] }] },
    { no: 63, ad: 'Ahşap Sarkaç', kaynak: [19, 2], bolge: 3, akis: 11, takip: 18,
      ipucu: 'Panel hangi yandaysa o yana bas; sarkacı bekle.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 225], panel: 0.3, sarkac: 2, ff: 2, yazilar: [] }] },
    { no: 64, ad: 'Kule Basamakları', kaynak: [19, 3], bolge: 3, akis: 13, takip: 18,
      ipucu: 'Ahşap, rüzgâr, sarkaç ve bir kor halka.',
      bolmeler: [{ tur: 'ustalik', n: 26, dy: [185, 230], panel: 0.3, kapi: 2, sarkac: 1, ff: 2, kor: 1, yazilar: [] }] },
    { no: 65, ad: 'Yaylar', kaynak: [20, 0], bolge: 3, akis: 10, takip: 18,
      ipucu: 'Yaylar seni fırlatır, geçitler taşır. Her fırlayışta sıradakine hazır ol.',
      bolmeler: [{ tur: 'uygula', n: 22, dy: [180, 215], yay: 3, gecit: 1, ff: 1, yazilar: [
        [0, 'Yaylar ve geçitler: her fırlayışta sıradakine hazır ol.']
      ] }] },
    { no: 66, ad: 'Yaylar ve Geçitler', kaynak: [20, 1], bolge: 3, akis: 11, takip: 18,
      ipucu: 'Art arda yönlendirme: yay, geçit, yine yay.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 220], yay: 2, gecit: 1, ff: 2, yazilar: [] }] },
    { no: 67, ad: 'Yay ve Çark', kaynak: [20, 2], bolge: 3, akis: 11, takip: 18,
      ipucu: 'Yaylar, bir geçit ve bir döner çark.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 225], yay: 2, gecit: 1, ff: 2, cark: 1, yazilar: [] }] },
    { no: 68, ad: 'Kule Kestirmesi', kaynak: [20, 3], bolge: 3, akis: 12, takip: 18, not: 10,
      ipucu: 'Yay, geçit ve fırlatma yolu: kestirmeler cesur olanın.',
      bolmeler: [{ tur: 'ustalik', n: 26, dy: [185, 230], yay: 2, gecit: 1, dal: 1, ff: 1, yazilar: [] }] },
    { no: 69, ad: 'Akıntı', kaynak: [21, 0], bolge: 3, akis: 8, takip: 18,
      ipucu: 'Mavi akıntı sütunu akış sürerken seni yukarı taşır. Akış yokken söner.',
      bolmeler: [{ tur: 'ogret', n: 15, dy: [185, 220], duzen: 'zikzak', kapi: 2, ff: 1, akinti: 3, yazilar: [
        [0, 'Bu kuyu akış için: asılı kalma, alevi koru.'],
        [3, 'Mavi akıntı: akış sürerken içinden geç, süzülürsün.'],
        [8, 'Akış yokken akıntı söner.']
      ] }] },
    { no: 70, ad: 'Rüzgâr ve Kor', kaynak: [21, 1], bolge: 3, akis: 12, takip: 18,
      ipucu: 'Rüzgâr şeritleri, parlak zincir ve kor halkalar. Asılı kalma.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [185, 225], kapi: 2, zincir: 1, ff: 2, kor: 2, yazilar: [] }] },
    { no: 71, ad: 'Akıntı Zinciri', kaynak: [21, 2], bolge: 3, akis: 12, takip: 18,
      ipucu: 'İki akıntı, rüzgâr ve parlak zincir: akışı hiç koparma.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [185, 228], kapi: 3, zincir: 1, ff: 1, akinti: 2, yazilar: [] }] },
    { no: 72, ad: 'Uzun Akış', kaynak: [21, 3], bolge: 3, akis: 10, takip: 18, // v0.99.98 (Görev 31b, Fable): 13 → 10, Akış hedefi x16 → x12 (üç madalya aynı koşuda alınabilsin)
      ipucu: 'Rüzgâr, fırlatma yolu, zincir ve akıntı. TAM bırakarak tırman; alevi koru.',
      bolmeler: [{ tur: 'ustalik', n: 26, dy: [185, 232], kapi: 3, dal: 1, zincir: 1, ff: 1, akinti: 1, yazilar: [] }] },
    { no: 73, ad: 'İki Yol', kaynak: [22, 0], bolge: 3, akis: 10, takip: 18,
      ipucu: 'Fırlatma yolu ve geçit kısa ama zor, ana yol uzun ama güvenli. Seçim senin.',
      bolmeler: [{ tur: 'uygula', n: 22, dy: [180, 218], dal: 1, gecit: 1, ff: 1, yazilar: [
        [0, 'İki yol var: kısa ama zor, uzun ama güvenli.']
      ] }] },
    { no: 74, ad: 'Kısa mı, Uzun mu', kaynak: [22, 1], bolge: 3, akis: 11, takip: 18,
      ipucu: 'Kestirme mi, güvenli yol mu? Seçim senin.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 222], dal: 1, gecit: 1, ff: 1, yazilar: [] }] },
    { no: 75, ad: 'İki Yol ve Çark', kaynak: [22, 2], bolge: 3, akis: 11, takip: 18,
      ipucu: 'İki yol ve bir döner çark.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 226], dal: 1, gecit: 1, ff: 1, cark: 1, yazilar: [] }] },
    { no: 76, ad: 'İki Yol ve Akıntı', kaynak: [22, 3], bolge: 3, akis: 13, takip: 18, not: 11,
      ipucu: 'İki yol ve bir akıntı sütunu: akışla en kısa yol.',
      bolmeler: [{ tur: 'ustalik', n: 26, dy: [185, 230], dal: 1, gecit: 1, ff: 1, akinti: 1, yazilar: [] }] },
    { no: 77, ad: 'Fırtına', kaynak: [23, 0], bolge: 3, akis: 13, takip: 15,
      ipucu: 'Fırtına: su 15 m altında izliyor. Sakin kal, işarete bak, sonra dokun.',
      bolmeler: [{ tur: 'sina', n: 26, dy: [180, 222], yay: 1, sarkac: 1, kapi: 2, ff: 2, kor: 2, yazilar: [
        [0, 'Fırtına: su çok yakın. Sakin kal.']
      ] }] },
    { no: 78, ad: 'Fırtınanın Gözü', kaynak: [23, 1], bolge: 3, akis: 13, takip: 15,
      ipucu: 'Rüzgâr, hız, geçit ve sarkaç. Su çok yakın.',
      bolmeler: [{ tur: 'sina', n: 27, dy: [180, 226], kapi: 2, hiz: 1, gecit: 1, sarkac: 1, ff: 2, yazilar: [] }] },
    { no: 79, ad: 'Fırtınanın Sonu', kaynak: [23, 2], bolge: 3, akis: 14, takip: 15,
      ipucu: 'Fırlatma yolu, yay, zincir ve akıntı. Fırtına bitmek üzere.',
      bolmeler: [{ tur: 'ustalik', n: 28, dy: [185, 230], dal: 1, yay: 1, zincir: 1, ff: 2, akinti: 1, yazilar: [] }] },
    { no: 80, ad: 'Son Kuyu', kaynak: [24, 0], bolge: 3, akis: 10, takip: 18,
      ipucu: 'Son kuyular. Fener yukarıda: yay, sarkaç ve rüzgâr.',
      bolmeler: [{ tur: 'uygula', n: 22, dy: [180, 218], yay: 1, sarkac: 1, kapi: 1, ff: 2, yazilar: [
        [0, 'Son kuyular. Fener yukarıda.']
      ] }] },
    { no: 81, ad: 'Pencere', kaynak: [24, 1], bolge: 3, akis: 11, takip: 18,
      ipucu: 'Geçit, fırlatma yolu ve döner çark. Bekçi pencerede bekliyor.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 222], gecit: 1, dal: 1, ff: 1, cark: 1, yazilar: [] }] },
    { no: 82, ad: 'Kalkan ve Kor', kaynak: [24, 2], bolge: 3, akis: 12, takip: 18,
      ipucu: 'Parlak zincir, rüzgâr, kalkan ve kor halka.',
      bolmeler: [{ tur: 'sina', n: 24, dy: [180, 226], zincir: 1, kapi: 2, guc: ['kalkan'], ff: 2, kor: 1, yazilar: [] }] },
    { no: 83, ad: 'Fener', kaynak: [24, 3], bolge: 3, akis: 13, takip: 18, not: 12,
      ipucu: 'Son kuyu. Fener yukarıda, bekçi pencerede bekliyor.',
      bolmeler: [{ tur: 'ustalik', n: 26, dy: [185, 232], yay: 1, sarkac: 1, gecit: 1, dal: 1, ff: 1, akinti: 1, yazilar: [
        ['kova', 'Çıra, fenere hoş geldin.']
      ] }] }
  ];
  // v0.99.57 (Törehan ve Fable 07/12, docs/makara-hikaye.md): makara halkası Kuyu Hikâye'sine girer. 34 öğretir (Maden Yolu → Makara Rayı,
  // susuz), 35, 36 ve 38 ikişer makarayla pekiştirir, sonra 83'e dek her 4–6 bölümde bir bölüme makara. İkinci yolculuk aynı tariften.
  // Bayrak arkasında: MAKARA_YAYIN kapalıyken (varsayılan) bu bölümler bugünkü tarifle kurulur; ?makara=1 (Node MAKARA=1) yeni tarifle.
  // Yalnız listedeki alanlar değişir; bölme alanlarında 'bolme' bölmenin üstüne yazılır. Numaralar ve öbür bölümler aynı.
  var MAKARA_VARSAYILAN = true; // v0.99.59: Törehan "Denedim, aç" (07/12); ?makara=0 (Node MAKARA=0) karşılaştırma için kapatır
  var MAKARA_ARAMA = typeof location !== 'undefined' ? location.search : '', MAKARA_ENV = typeof process !== 'undefined' && process.env ? process.env.MAKARA : null;
  var MAKARA_YAYIN = /[?&]makara=1(&|$)/.test(MAKARA_ARAMA) || MAKARA_ENV === '1' ? true : /[?&]makara=0(&|$)/.test(MAKARA_ARAMA) || MAKARA_ENV === '0' ? false : MAKARA_VARSAYILAN;
  var MAKARA_OGRET = 34;
  var MAKARA_TARIF = {
    34: { ad: 'Makara Rayı', akis: 6, su: 0,
      ipucu: 'Bekçinin makarası: tutun, seni rayında yukarı taşır. Halka altın parçadayken bırak: fırlarsın.',
      bolme: { tur: 'ogret', n: 15, dy: [175, 215], duzen: 'zikzak', yay: 0, sarkac: 0, makara: 3, ff: 1, yazilar: [
        [0, 'Madenin eski makaraları hâlâ dönüyor.'],
        [3, 'Tutun: makara seni rayında taşır.'],
        [6, 'Halka altın parçadayken bırak: fırlarsın.'],
        [11, 'Geç kalırsan tepede asılı kalırsın. Sıradakine atıl.']
      ] } },
    35: { ipucu: 'Rüzgâr, hız, sarkaç, kor ve makara. Önce işarete bak.', bolme: { makara: 1 } },
    36: { ipucu: 'Madenin son kuyusu: yay, sarkaç, rüzgâr, hız, kor ve makara. Öğrendiklerinin hepsi burada.', bolme: { makara: 1 } },
    38: { ipucu: 'Geçit taşır, yay fırlatır, makara çeker. Her çıkışta sıradakine hazır ol.', bolme: { makara: 1 } },
    42: { ipucu: 'Fırlatma yolunda ip halkaya varmadan bırak. Yolda bir makara da var.', bolme: { makara: 1 } },
    47: { ipucu: 'Sarkaç, rüzgâr şeridi ve makara: önce işarete bak, sonra dokun.', bolme: { makara: 1 } },
    52: { ipucu: 'Parlak zincir, fırlatma yolu ve makara: üçü de akış ister.', bolme: { makara: 1 } },
    57: { ipucu: 'Mağaranın kalbine yaklaştın: geçit, sarkaç ve makara.', bolme: { makara: 1 } },
    62: { ipucu: 'Ahşap, sarkaç, rüzgâr ve makara dar merdivende.', bolme: { makara: 1 } },
    66: { ipucu: 'Art arda yönlendirme: yay, geçit, makara, yine yay.', bolme: { makara: 1 } },
    72: { ipucu: 'Rüzgâr, fırlatma yolu, zincir, akıntı ve makara. TAM bırakarak tırman; alevi koru.', bolme: { makara: 1 } },
    76: { ipucu: 'İki yol, bir akıntı sütunu ve makara: akışla en kısa yol.', bolme: { makara: 1 } },
    80: { ipucu: 'Son kuyular. Fener yukarıda: yay, sarkaç, rüzgâr ve makara.', bolme: { makara: 1 } },
    83: { bolme: { makara: 1 } }
  };
  function makaraTarif(t, o) {
    var y = Object.assign({}, t);
    ['ad', 'ipucu', 'akis', 'su'].forEach(function (k) { if (o[k] != null) y[k] = o[k]; });
    y.bolmeler = t.bolmeler.map(function (b, i) { return i === 0 && o.bolme ? Object.assign({}, b, o.bolme) : b; });
    return y;
  }
  if (MAKARA_YAYIN) KISA = KISA.map(function (t) { return MAKARA_TARIF[t.no] ? makaraTarif(t, MAKARA_TARIF[t.no]) : t; });
  function bul(no) { for (var i = 0; i < BOLUMLER.length; i++) if (BOLUMLER[i].no === no) return BOLUMLER[i]; return null; }
  // v0.99.18 (A4): bölüm adı, ipucu ve tebeşir yazıları dile göre (js/dil.js). Yalnız metin değişir: yerleşim,
  // rastgele sayılar ve kayıt aynı. Dil değişince sayfa yeniden yüklenir; Node'da (testler) Türkçe.
  (function () {
    var D = root && root.KuyuDil; if (!D || (D.aktif() === 'tr' && !D.K2_METIN)) return; // v0.99.106: kanca 2'de Türkçe metinler de
    KISA.forEach(function (t) {
      if (t.ad) t.ad = D.T(t.ad);
      if (t.ipucu) t.ipucu = D.T(t.ipucu);
      (t.bolmeler || []).forEach(function (b) { (b.yazilar || []).forEach(function (y) { y[1] = D.T(y[1]); }); });
    });
  })();
  // v0.99.70 (Görev 12 Aşama 2, Törehan ve Fable 08/12, docs/atesbocegi-yerlesim.md): ateşböceği akış yolunda ama seçim ister (S2).
  // Bölüm → [eski x, eski y, yeni x, yeni y]: ateşböceği bir düz halkadan ötekine geçer; halkalar, sayılar ve rastgele sayılar aynı.
  // Yalnız Hikâye 1–166 (84–166 ikinci yolculuk, aynadan sonraki yerler); fırlatma yolu, zincir ve kraliçe yerinde.
  // Üretici bitince uygulanır (gen.js → ffYerUygula); yerler tutmazsa (ör. ?makara=0) o bölüm eski yerleşimle kalır.
  // Tablo: TABLO=1 SEV=S0,S2 FFYER=0 node tools/ff-yol-olcum.js 0 (IKINCI=1 ile 84–166).
  // ?ffyer=0 (Node FFYER=0) karşılaştırma için eski yerleşimi açar.
  // Elle: 43'te ilk ateşböceği yerinde (tablo onu fırlatma halkasından hemen önceki halkaya koyuyordu; usta fırlatma yolunu kaçırıyordu, 8/12 → 2/12).
  var FF_YER = {
    2: [[188, 3229, 304, 3229], [56, 2150, 130, 1840]], 3: [[72, 3809, 233, 3657], [56, 2675, 231, 2352], [56, 1513, 138, 1513]], 4: [[304, 1860, 163, 1860]], 5: [[56, 3809, 304, 2435], [56, 2410, 213, 2251], [98, 1382, 156, 1220]],
    6: [[56, 4670, 297, 1483], [288, 2880, 180, 2715], [91, 1483, 171, 1294]], 7: [[160, 1735, 209, 958]], 8: [[252, 3557, 139, 3741], [76, 2433, 98, 2065], [304, 1394, 190, 1394]], 9: [[304, 1578, 223, 1578]],
    11: [[129, 3580, 304, 1588], [304, 2434, 164, 2434], [304, 1588, 304, 1232]], 12: [[304, 4492, 56, 2809], [119, 3227, 193, 3579]], 13: [[56, 1777, 87, 2303]], 14: [[296, 3739, 290, 1962], [122, 2669, 213, 2849], [74, 1599, 304, 1599]],
    15: [[56, 4245, 274, 4245], [242, 3100, 56, 3100], [56, 1666, 192, 1666]], 16: [[218, 1507, 166, 1817]], 17: [[270, 2365, 210, 3259], [142, 1344, 150, 696]], 18: [[250, 6818, 155, 6988], [148, 5643, 204, 6299], [248, 2639, 149, 3169], [134, 1564, 218, 1386]],
    19: [[101, 1701, 141, 1532]], 20: [[81, 1757, 304, 2075]], 21: [[56, 4522, 125, 4857], [304, 3064, 134, 3064], [99, 1799, 180, 1967]], 22: [[304, 1521, 179, 1521]],
    23: [[297, 1505, 207, 1495]], 24: [[156, 4650, 304, 4650], [58, 3197, 163, 3387]], 25: [[304, 1772, 207, 1970]], 26: [[178, 2880, 196, 3248], [232, 1538, 223, 1382]],
    27: [[146, 4537, 264, 3079], [126, 3079, 195, 3257]], 28: [[56, 1579, 154, 2571]], 29: [[84, 4020, 269, 2764], [97, 2764, 183, 2936], [304, 1578, 208, 1735]], 30: [[260, 4499, 238, 3247], [238, 3247, 173, 3567]],
    32: [[56, 4138, 156, 4138], [121, 1672, 179, 1992]], 33: [[276, 3045, 195, 2879], [56, 1982, 166, 2512]], 34: [[304, 2585, 155, 2433]], 35: [[232, 5526, 88, 5526], [146, 3655, 139, 3484]],
    36: [[242, 8417, 122, 6530], [232, 6505, 116, 3293], [116, 3293, 75, 2953], [56, 1638, 161, 1638]], 37: [[86, 1569, 91, 1403], [304, 685, 215, 710]], 38: [[304, 5454, 143, 5306], [242, 3395, 56, 3395], [245, 1490, 256, 702]], 39: [[94, 3358, 181, 3198], [194, 1813, 56, 1813]],
    40: [[134, 5301, 304, 3475], [144, 3475, 224, 3654], [280, 2114, 245, 1956]], 42: [[304, 4362, 177, 3667], [304, 2815, 259, 2991]], 43: [[106, 2357, 219, 1467]], 44: [[56, 4647, 152, 4647], [304, 2503, 78, 2528]],
    45: [[102, 1525, 278, 1525]], 46: [[236, 4383, 162, 4553], [242, 2855, 152, 2845], [275, 1698, 169, 1545]], 48: [[180, 5159, 304, 3495], [154, 3495, 145, 3338], [141, 1909, 296, 2792]], 49: [[304, 1585, 177, 2455]],
    51: [[80, 3430, 163, 2902], [290, 1993, 56, 1993]], 52: [[242, 5847, 184, 6760], [56, 3240, 112, 4690]], 53: [[304, 1533, 216, 1704]], 54: [[196, 2955, 56, 2955], [56, 2099, 211, 2431], [206, 1086, 211, 920]],
    56: [[272, 5239, 249, 3641], [249, 3641, 155, 3836], [128, 1917, 304, 1590]], 57: [[304, 5624, 185, 5790], [304, 3451, 205, 3842], [304, 1591, 193, 1591]], 58: [[214, 4187, 135, 4379], [236, 2320, 158, 2477]], 59: [[108, 3427, 206, 3598]],
    60: [[95, 8250, 194, 8422], [304, 2821, 189, 2821]], 61: [[147, 3588, 246, 1358], [246, 1358, 290, 1544]], 62: [[146, 5898, 201, 6065], [304, 3806, 195, 3831]], 63: [[62, 3353, 197, 2849], [244, 1961, 222, 2311]],
    64: [[224, 3596, 209, 3423], [304, 2006, 207, 2006]], 65: [[199, 4145, 257, 3792]], 66: [[88, 3717, 136, 4295], [56, 1883, 215, 1372]], 67: [[164, 4763, 265, 4030], [118, 1754, 292, 1754]],
    68: [[202, 2264, 209, 2667]], 70: [[56, 5069, 268, 3623], [268, 3623, 304, 1752], [304, 1752, 187, 1935]], 72: [[272, 6088, 174, 6457], [304, 3424, 56, 3424]], 73: [[304, 4076, 171, 4076], [116, 2184, 103, 1996]],
    74: [[280, 4302, 193, 4492], [277, 2274, 184, 2458]], 75: [[304, 4597, 150, 2383], [56, 2383, 56, 2570]], 76: [[153, 5162, 154, 3177], [248, 3152, 216, 3379]], 77: [[231, 5405, 200, 5970], [62, 3484, 228, 3837], [304, 1927, 187, 2085]],
    78: [[225, 5525, 150, 5687], [276, 3740, 56, 3740], [304, 2160, 163, 2160]], 79: [[244, 5823, 198, 2428], [56, 4172, 233, 4025], [198, 2428, 154, 1480]], 80: [[157, 5442, 247, 5432], [254, 3436, 160, 3279], [304, 1588, 218, 1426]], 81: [[124, 4607, 304, 4607]],
    82: [[264, 4896, 186, 2053], [304, 3516, 202, 3319], [186, 2053, 121, 2240]], 83: [[135, 9178, 271, 9178], [258, 3545, 157, 3712]], 85: [[248, 3477, 263, 1374], [64, 2335, 184, 2493], [83, 1374, 173, 1544]], 86: [[238, 4065, 74, 4065], [218, 2855, 259, 3218], [304, 1822, 246, 2162]],
    88: [[246, 3967, 174, 2699], [174, 2699, 185, 2533], [274, 1450, 108, 1450]], 89: [[304, 4993, 260, 3279], [252, 4240, 151, 2134], [260, 3279, 199, 3463], [56, 2109, 223, 1953], [150, 1372, 182, 1189]], 90: [[70, 1659, 202, 1832]], 91: [[304, 3876, 126, 3734]],
    92: [[56, 4399, 56, 4211], [214, 3063, 187, 3244], [142, 1746, 138, 1543]], 93: [[304, 1728, 304, 881]], 94: [[224, 2593, 233, 3124]], 95: [[244, 4552, 304, 4752], [304, 3041, 206, 3041], [116, 1898, 179, 1361]],
    96: [[64, 1877, 176, 2432]], 97: [[304, 3888, 300, 3543], [56, 2603, 107, 2420]], 98: [[193, 4361, 79, 4961], [148, 3271, 164, 3641], [278, 1676, 120, 1145]], 99: [[304, 1719, 133, 2411]],
    100: [[102, 3981, 195, 3798], [304, 1429, 202, 1429]], 101: [[244, 7113, 256, 6105], [256, 6105, 184, 2606], [184, 2606, 166, 3026], [286, 1710, 196, 1700]], 102: [[276, 557, 251, 380]], 103: [[56, 1805, 96, 1273]],
    104: [[304, 4640, 241, 4985], [196, 2040, 56, 2040]], 105: [[304, 1616, 145, 1616]], 106: [[304, 4158, 208, 4158]], 107: [[222, 4352, 304, 4918], [265, 3070, 180, 3244], [105, 1808, 204, 1998]],
    109: [[56, 4460, 203, 2968], [123, 2943, 262, 1676], [128, 1676, 195, 1863]], 110: [[113, 3414, 182, 3616]], 111: [[56, 1648, 185, 1648]], 112: [[56, 4134, 179, 4843], [190, 1760, 200, 2151]],
    113: [[66, 4641, 181, 3156], [56, 3156, 179, 2809]], 115: [[266, 4372, 128, 4207], [112, 1698, 219, 1509]], 116: [[304, 1901, 199, 1901]], 117: [[275, 2764, 213, 2577]],
    118: [[56, 5496, 133, 6267], [220, 1938, 144, 1359]], 119: [[124, 8751, 208, 1656], [300, 6957, 238, 6224], [208, 1656, 117, 1826]], 121: [[261, 5722, 87, 5722], [56, 3540, 212, 3377], [274, 1870, 152, 1684]], 122: [[130, 3838, 278, 3838], [154, 1891, 244, 1916]],
    123: [[121, 5409, 304, 3762], [304, 3762, 276, 2800]], 125: [[56, 4498, 178, 4102], [304, 3020, 224, 2844]], 126: [[215, 2453, 69, 2453]], 127: [[256, 4887, 160, 5471], [280, 2829, 80, 2829]],
    128: [[304, 1594, 241, 2161]], 129: [[274, 4517, 114, 4517], [299, 3260, 237, 3788], [56, 1843, 139, 1833]], 130: [[260, 6276, 56, 6276]], 131: [[56, 3747, 192, 3376], [91, 2233, 89, 1848]],
    132: [[275, 1660, 171, 2566]], 134: [[170, 4910, 237, 5077], [172, 3458, 304, 4910]], 135: [[56, 6070, 159, 6095], [247, 2280, 238, 2098]], 137: [[293, 2112, 111, 2112], [56, 1555, 202, 2305], [56, 874, 134, 713]],
    139: [[232, 3710, 56, 3710], [166, 2224, 201, 1668]], 140: [[220, 3580, 304, 4115]], 141: [[260, 4632, 237, 4242], [266, 1459, 56, 1458, 'dal']], 142: [[176, 5015, 223, 3524], [133, 3499, 148, 3715]],
    143: [[160, 3042, 304, 3042]], 144: [[199, 2490, 109, 2480], [196, 1422, 304, 895]], 145: [[244, 6201, 56, 1684], [198, 1659, 142, 1886]], 146: [[232, 3499, 147, 2967]],
    147: [[304, 3882, 164, 3293]], 148: [[304, 4138, 191, 4163], [218, 2183, 137, 2367]], 149: [[304, 6060, 185, 6629], [199, 3942, 77, 3942], [300, 2044, 160, 1489]], 150: [[219, 3773, 217, 4306], [160, 2062, 168, 2438]],
    151: [[72, 2582, 95, 2230]], 152: [[304, 1880, 241, 2420]], 153: [[302, 5251, 56, 5251], [304, 3580, 199, 3580], [262, 1902, 70, 1902]], 155: [[112, 6513, 304, 6513]],
    156: [[280, 2464, 304, 3946]], 158: [[93, 4597, 82, 4421], [104, 2377, 110, 2942]], 159: [[223, 5431, 56, 5052]], 160: [[56, 5565, 251, 3864], [251, 3864, 304, 3484], [304, 2019, 208, 2019]],
    162: [[160, 6075, 232, 6271], [304, 4173, 148, 3786], [230, 2246, 192, 2066]], 163: [[56, 5784, 304, 3791], [138, 3791, 217, 3602], [112, 1843, 215, 1661]], 164: [[246, 4745, 238, 2423], [238, 2423, 147, 2598]], 165: [[255, 3570, 125, 4818], [304, 1883, 151, 1519]],
    166: [[148, 9688, 304, 9688], [106, 3465, 236, 3465]]
  };
  // v0.99.119 (Görev 46, Törehan 21/12; docs/uyarlama.md → "3★ alınamayan dört bölüm"): parlak zincirin halkası başka bir düz halkaya geçer
  // (gen.js → zincirTasi; sıra yeniden aşağıdan yukarı). Üç madalya aynı koşuda alınabilsin; halkalar, atış hakkı ve ateşböceği sayısı aynı.
  // 141'de aynı iş FF_YER'de: fırlatma yolunun ucundaki ateşböceği ('dal') ana yola iner. ?ffyer=0 ikisini de kapatır.
  var ZINCIR_YER = { 49: [[271, 1065, 299, 714]], 72: [[56, 4715, 156, 4908], [112, 2020, 304, 2402]], 155: [[304, 4664, 223, 4876], [56, 1910, 153, 2112]] };
  var FF_YER_ACIK = !(/[?&]ffyer=0(&|$)/.test(MAKARA_ARAMA) || (typeof process !== 'undefined' && process.env && process.env.FFYER === '0'));
  function kisaBul(no) { for (var i = 0; i < KISA.length; i++) if (KISA[i].no === no) return KISA[i]; return null; }
  // makaralı bölümler: ilk yolculuk numarası (ikinci yolculukta + 83)
  var MAKARA_BOLUM = Object.keys(MAKARA_TARIF).map(Number);
  var api = { BOLUMLER: BOLUMLER, bul: bul, sayi: BOLUMLER.length, KISA: KISA, kisaBul: kisaBul, kisaSayi: KISA.length,
    MAKARA_YAYIN: MAKARA_YAYIN, MAKARA_DENEME: MAKARA_YAYIN !== MAKARA_VARSAYILAN, MAKARA_OGRET: MAKARA_OGRET, MAKARA_BOLUM: MAKARA_BOLUM, MAKARA_TARIF: MAKARA_TARIF, FF_YER: FF_YER, ZINCIR_YER: ZINCIR_YER, FF_YER_ACIK: FF_YER_ACIK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KuyuBolumler = api;
})(typeof window !== 'undefined' ? window : this);
