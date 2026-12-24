# Askıda takımını herkese açma (Görev 66, Dilim 1–9 kapanışı)

Takım bugün yalnız `?takim=1` ile açılıyor. Açma kararı Törehan'ın. Bu sayfa neyin değişeceğini ve telefonda neye bakılacağını toplar.

## Herkese açılırsa ne değişir

1. **Anahtar:** `js/gorunum.js` → `takim` öntanımlı açık olur, `cila` gibi. Bugün `?takim=0` kaydı yalnız siler; açılınca `'0'` yazmalı, yoksa geri dönüş ilk yenilemede kaybolur.
2. **Geri dönüş:** `?takim=0` o cihazda Fener'e döner. Herkes için geri dönüş: öntanımlı değeri kapatan tek satırlık yayın.
3. **Her oyuncunun indirdiği ek dosya:** `css/takim.css` (215 KB, sıkıştırılmış 34 KB). `js/takim.js` ve `js/takim-his.js` zaten herkese iniyor, kapalıyken çalışmıyor.
4. **Servis çalışanı:** `css/takim.css` zaten listede; önbellek adı değişmez. İnternetsiz açılış takımla açılır. Dosya inemezse o açılışta Fener görünür.
5. **Testler:** `tools/takim-test.js` sorgusuz açılışın kapalı olduğunu denetliyor; o maddeler tersine döner. Duman denemesi `?takim=0` ile de koşar.
6. **Menü sesleri** de değişir: C takımı (Görev 69). Koşu içi sesler aynı.
7. **Kayıt, ödül, fiyat, sıra ve kurallar değişmez.**
8. **Mağaza sayfaları** (`privacy.html`, `hesap-sil.html`) anahtarsızdır; yeni görünüşleri v0.99.165'te yayında.

**Hazır:** 1. ve 5. madde yerel `takim-ac` dalında (tek commit, `js/gorunum.js` ve testler). "Aç" denince o commit alınır, sürüm artırılır, tam takım koşar, yayınlanır.

## Anahtarsız hâlde bugün ne farklı (v0.99.147'ye karşı)

Aynı saat ve aynı kayıtla 14 ekran karşılaştırıldı (ana ekran, Market, Koleksiyon, Yarışma, Profil, harita, bölüm listesi, Ayarlar, günlük giriş, duraklatma, Hikâye ve Günlük sonuç kartı). `css/` altındaki herkese açık dosyalar v0.99.147'den beri hiç değişmedi.

- Bölüm listesinin altındaki yazı (v0.99.164'te bilerek düzeltildi) ve sürüm yazısı.
- Birkaç yüz piksellik fark yalnız hareketli parçacıklarda (Koleksiyon, Market, Profil, harita).

Karşılaştırma v0.99.147 iledir: v0.99.148 takımın ilk sürümüdür.

## Telefonda bakılacaklar (tek sayfa, 25 dk)

Adres `https://thorehan.github.io/hoook/?takim=1`. Ayrıntı `docs/telefon-testi.md` §137–151.

**İlk bakış**
- [ ] Oyunu kapatıp aç: açılıştaki halkalar, tanıtım ve ana ekran aynı oyunun parçası gibi mi?
- [ ] Ana ekranda ilk göze çarpan OYNA mı? Yan halkalar ve alttaki beş simge anlaşılıyor mu?
- [ ] Alttaki Oyna ana ekranda altın halka, öteki sayfalarda dolu turuncu: böyle mi kalsın?

**Koşu**
- [ ] Duraklat, "Devam et", hemen dokun: ilk dokunuş işliyor mu? Kısa ipler göz yoruyor mu?
- [ ] Bölüm bitir: yıldız ve ödül ilk bakışta görünüyor mu? Dolu kartta aşağıda devamı olduğu anlaşılıyor mu?
- [ ] Günlük'te suya yakalan: kül renkli kart anlaşılıyor mu?

**Sayfalar**
- [ ] Haritayı ve Market'i hızlı kaydır: takılma var mı?
- [ ] Bugün'den ödül al, Market'ten bir şey al: sayaç doğru mu, uçuş akıcı mı?
- [ ] Koleksiyon ve Profil: kuşanılı, kilitli ve geçilmiş olan ayrılıyor mu?
- [ ] Yarışma'yı uçak modunda aç, sonra bağlan: liste kendiliğinden geliyor mu?
- [ ] Kapışma: mod seç, oyna, sonuç kartına bak. İki telefonla arkadaş odası kur.

**Ayarlar ve pencereler**
- [ ] Ses, müzik ve titreşimin açık olup olmadığı bir bakışta belli mi?
- [ ] Bir pencereyi köşe halkası, dışarı dokunma ve geri tuşuyla kapat.
- [ ] Büyük yazıyı aç, aynı ekranlara bir daha bak: kesilen yazı var mı?
- [ ] Menü sesleri oyuna uyuyor mu, hızlı basınca yoruyor mu?
- [ ] iPhone: halkalar alttaki çizginin üstünde kalıyor mu? Uygulamadan çıkıp dönünce tek ses mi geliyor?

**Karar:** herkese açılsın mı? Evet / Şunlar düzelince: … / Hayır
