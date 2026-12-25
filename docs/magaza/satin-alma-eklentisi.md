# Satın alma eklentisi ve köprüsü (Görev 89)

> 25/12/2026. Kod yazıldı, **hiçbir şey derlenmedi ve cihazda denenmedi**. Bilgiler eklentinin 9.0.1 sürümünün kaynağından okundu; testte aynı biçimler kullanılıyor (`node tools/magaza-kopru-test.js`). Satış kapalı: sezon kartı anahtarı (`js/magaza.js` → `ACIK`) pakette açılmadan köprü kurulmaz, eklentiye tek çağrı gitmez.

## Seçim: `@capgo/native-purchases` 9.0.1

| Ölçüt | Durum |
|---|---|
| Ücret | Yok (MPL-2.0). Kendi sunucusu ya da izlenen gelirden payı yok |
| Bakım | Son sürüm 11/12/2026; ana sürüm Capacitor'ınkiyle birlikte ilerliyor (9 ↔ 9) |
| Android | Play Billing 9.1.0; en düşük Android 8 (bizimkiyle aynı) |
| iPhone | StoreKit 2; imzalı işlem metnini (`jwsRepresentation`) verir, sunucumuz bunu ister |
| Elle bitirme | Var: önce sunucu doğrular, sonra alım kapanır |
| Zayıf yanı | Küçük topluluk. Yedek: `cordova-plugin-purchase`; değişirse yalnız `js/magaza-kopru.js` yeniden yazılır |

RevenueCat seçilmedi: oyuncu verisi üçüncü tarafa gider, gelir büyüyünce pay ister. Karşılaştırma `docs/istisare-13-pass-satin-alma.md` §6.

## Ne eklendi

| Dosya | Ne |
|---|---|
| `js/magaza-kopru.js` | Köprünün paket tarafı. Web'de, eklenti yokken ve anahtar kapalıyken hiçbir şey yapmaz |
| `package.json`, `package-lock.json` | Eklenti sabit sürümle: iPhone'daki "vazgeçti" ve "bekliyor" ayrımı bu sürümün iletilerine dayanıyor |
| `capacitor.config.json` | `autoFinishTransactions: false`: eklenti alımı kendiliğinden bitirmez |
| `android/` gradle dosyaları | İki satır elle yazıldı (`npx cap sync android` aynısını üretir). `BILLING` izni Google'ın kütüphanesinden derlemede gelir, bizim manifestimize yazılmaz |

**Akış:** pencere → mağaza onayı → belge kuyruğa → sunucu mağazaya sorar → hak açılır → alım mağazada bitirilir. Sunucuya ulaşılamazsa alım bitirilmez; açılışta ve öne dönünce yeniden denenir. Google 3 gün içinde bitirilmeyen alımı iade eder.

**Oyuncu kimliği mağazaya gönderilmez.** Abonelik ile oyuncu yalnız bizim sunucumuzda eşleşir.

## Satış açılırken

1. Mağazalarda ürünler: `season_pass` (plan `monthly`) ve `hoook_season_pass_monthly`.
2. Sunucu anahtarları ([sunucu-anahtarlari.md](sunucu-anahtarlari.md)); `/abone/saglik` ilgili mağaza için `true` olmalı.
3. Koşullar adresi (`js/magaza-ekran.js` → `KOSUL`). Bugün boş: ekran satışı kendisi kapalı tutar.
4. Pakette anahtar: bugün `ACIK` yalnız `?abone=1` ile açılıyor, pakette adres sorgusu olmadığı için hep kapalı.

## Cihazda denenecekler

**İki telefonda da** (Play: lisans deneyicisi; Apple: sandbox hesabı; gerçek para çekilmez)
- [ ] Fiyat telefonun mağaza ülkesine göre geliyor, yazı taşmıyor.
- [ ] Onayla: hak birkaç saniyede açılıyor, uygulama kapanıp açılınca duruyor.
- [ ] Vazgeç: pencere sessizce eski hâline dönüyor, hata yazısı yok.
- [ ] Onaydan hemen sonra uygulamayı öldür: sonraki açılışta hak geliyor.
- [ ] Onaydan hemen sonra uçak modu: "sonra denenecek" yazısı, ağ gelince hak.
- [ ] Uygulamayı kaldır, yeniden kur, "Satın alımı geri yükle".
- [ ] Aynı mağaza hesabıyla ikinci telefon ve ikinci oyuncu.
- [ ] İptal, yenilenme ve süre bitişi (deneme aboneliği hızlı yenilenir): ekrandaki durum yazıları.
- [ ] İade: hak kapanıyor.
- [ ] "Aboneliği yönet" doğru sayfayı açıyor.
- [ ] Satın alma penceresi açıkken ses ve oyun duruyor, dönünce sürüyor.

**Android**
- [ ] Yavaş ödeme kartı: "onay bekleniyor", onay sonradan gelince hak açılıyor.
- [ ] Zaten abone olan hesapla yeniden alma: ikinci ücret yok, abonelik bulunuyor.
- [ ] Banka uygulamasında onaylayıp dönünce satın alma penceresi iptal olmuyor. ⚠ Bizim etkinlik `singleTask` (uygulama bağlantıları için); sorun çıkarsa `singleTop` denenir, bağlantılar yeniden sınanır.
- [ ] Google Play hizmeti olmayan ya da oturumu kapalı telefonda oyun olağan açılıyor.
- [ ] Derlenen pakette izin listesi: `BILLING` geldi, beklenmeyen izin yok.

**iPhone**
- [ ] "Satın almayı onayla" (aile onayı) açık hesapta bekleme yazısı.
- [ ] Vazgeçme iletisi telefonun dili Türkçeyken de tanınıyor (eklenti sabit İngilizce ileti veriyor, kaynakta görüldü).
- [ ] Geri yükleme: telefonda abonelik varken parola sorulmuyor; yokken sorabilir.
- [ ] İncelemede uygulama sandbox'ta denenir: sunucu önce gerçek, sonra sandbox ortamına soruyor.
