# Pakette kalıcı giriş (Google, Apple) · karar ve hazırlık

> **Karar (Törehan, 24/12/2026): Google ve Apple ile giriş ilk sürümde var.** Kod v0.99.189'da yazıldı (Görev 90), sahte eklentiyle sınandı. **Paket derlenmedi, cihazda ve gerçek Apple ya da Google ile hiçbiri denenmedi.**
> Giriş anahtarı kapalı: web'de `?giris=1` ister, pakette adres sorgusu olmadığı için hep kapalı ([kalici-giris.md](../kalici-giris.md)). **⚠** cihazda ya da konsolda doğrulanacak.
> Kaynaklar (24/12/2026): [eklenti](https://github.com/Cap-go/capacitor-social-login) · [Firebase REST](https://firebase.google.com/docs/reference/rest/auth) · [Firebase'de Apple, iOS](https://firebase.google.com/docs/auth/ios/apple) · [Android](https://firebase.google.com/docs/auth/android/apple) · [Apple belge iptali, TN3194](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple) · [App Store 4.8, 5.1.1(v)](https://developer.apple.com/app-store/review/guidelines/)

## Kısaca

| Platform | Google | Apple |
|---|---|---|
| Android | **Var.** Telefonun hesap penceresi, eklentiyle | **Yok**, düğme çıkmaz. Karar Törehan'da (aşağıda) |
| iPhone | **Var.** Aynı eklentiyle | **Var, zorunlu.** Google girişi olan uygulama eşdeğer bir gizli seçenek sunmalı (kural 4.8) |
| Web | Hazır | Yok. iPhone'da Apple ile bağlanan oyuncu web'den giremez |

**Seçilen yol:** `@capgo/capacitor-social-login` 9.0.3 (Capacitor 9, MPL-2.0). Android'de Google'ın güncel giriş kütüphanesini (Credential Manager), iOS'ta Apple'ın kendi girişini kullanıyor. Eklenti yalnız kimlik belgesini verir; bağlama, çakışma ve silme `js/hesap.js`'te kalır.
Elenenler: kendi eklentimiz (iki platformda bakım), tarayıcıyla giriş (en kırılgan akış), `@capacitor-firebase/authentication` (Firebase SDK'sını da ister), `@codetrix-studio/capacitor-google-auth` (dayandığı giriş kaldırıldı).

## ⚠ Gizlilik sözümüz pakette değişiyor

Web'de Google'dan yalnız `openid` istiyoruz; oyunda "E-postanı ve adını istemeyiz", `privacy.html` §2'de "almayız" yazıyor. **Pakette bu cümleler doğru olmaz:** Google'ın yerel girişinden dönen belgenin içinde e-posta var ([kaynak](https://developers.google.com/identity/android-credential-manager/android/reference/com/google/android/libraries/identity/googleid/GoogleIdTokenCredential)), ad ve fotoğraf adresi de olabilir. Eklenti bu kapsamların baştan dahil olduğunu ve çıkarılamadığını yazıyor. Belge Firebase'e gidince Firebase bunları hesaba yazar.

Karşılığı:
1. Bağladıktan hemen sonra ad ve fotoğraf Firebase'den silinir (`js/hesap.js` → `adSil`). E-posta için böyle bir seçenek belgede yok. İstek takılırsa giriş bozulmaz, ad kalabilir ⚠.
2. Oyundaki cümle pakette ayrı: "Adını ve e-postanı oyunda göstermeyiz, reklam için kullanmayız."
3. Eklenti belgeyi telefonda sakladığı için giriş biter bitmez çıkış yaptırılır.
4. Apple'dan ad ve e-posta istenmez (`scopes: []`).
5. ✅ `privacy.html`, `hesap-sil.html` ve form yanıtları (v0.99.190) ([veri-guvenligi.md](veri-guvenligi.md), [ana-kol-istekleri.md](ana-kol-istekleri.md) §5).
6. Sunucumuz (Worker) e-postayı saklamaz. Firebase'in kendi belgesinde e-posta alanı bulunabilir; `kimlik.js` onu okumuyor, böyle kalır.

## Android'de Apple girişi

**Bugün yok, karar Törehan'da.** Eklenti Android'de Apple için tarayıcı akışı kullanıyor ve dönüşü karşılayacak bir sunucu sayfası istiyor. Bu, yeni bir uç, ayrı bir Apple kimliği (Services ID) ve en kırılgan dönüş yolu demek. Play bunu istemiyor.

**Bedeli:** iPhone'da yalnız Apple ile bağlanan oyuncu Android'e geçerse ilerlemesine giremez. Azaltmak için:
- iPhone'da bağlı oyuncuya "Google'ı da ekle" düğmesi (yapılmadı). Firebase aynı hesaba ikinci girişi destekliyor; Apple ek onay istenmesini şart koşuyor ([kaynak](https://firebase.google.com/docs/auth/ios/apple)).
- Yedek kodu iki platformda da çalışır.
- Talep gelirse Android'e Apple girişi sonraki güncellemede eklenir.

## Konsol adımları (Törehan yapar)

Anahtar, parola ya da kimlik dosyası depoya konmaz, sohbete yapıştırılmaz.

> Sıra kararı (24/12/2026): 1, 4, 5, 8'in ilk yarısı (Firebase'e iOS uygulaması) ve 9 hesap gerektirmez, bugün yapılabilir. 2–3'ün hata ayıklama imzası Android Studio'yu bekler. Kalanı mağaza hesaplarından sonra.

**Android için** (Play hesabı açılınca biter)
1. Firebase → Kimlik doğrulama → Google sağlayıcısı açık mı bakılır (web için açılmış olmalı).
2. Google Cloud → Kimlik bilgileri → yeni **Android** istemcisi: paket adı `com.fundaymorninggames.hoook` ve SHA-1 parmak izi.
3. Aynı işlem üç imza için yapılır: hata ayıklama (Android Studio kurulunca), yükleme anahtarı, **Play App Signing** (Play Console → App integrity). Üçüncüsü unutulursa giriş yalnız mağazadan inen sürümde bozulur.
4. İzin ekranı "Testing" durumundaysa denemeye katılanların hesapları eklenir ya da yayına alınır.
5. Tarayıcı API anahtarının kısıtına bakılır. Yalnız web adresine izin veriyorsa paket için ayrı anahtar açılır.

**iPhone için** (Apple üyeliği şart)
6. Apple Developer → Identifiers → uygulama kimliği → "Sign in with Apple" açılır.
7. Keys → Sign in with Apple için yeni anahtar. Dosya **bir kez** indirilir, iki yerde saklanır. Anahtar numarası ve ekip numarası not edilir.
8. Firebase'e iOS uygulaması eklenir (Bundle ID) ve Apple sağlayıcısı açılır. Firebase'in iOS sayfası ayrıca Services ID, dönüş adresi, ekip numarası ve anahtar istiyor; yalnız yerel girişte hepsi gerekli mi ⚠ konsolda görülür.
9. Google Cloud → yeni **iOS** istemcisi (Bundle ID). Kimliği herkese açıktır: `js/online.js` → `AYAR.googleIos`. Ters yazılmış hâli iOS projesinin `Info.plist` dosyasına adres şeması olarak girer (eklentinin kurulum sayfası).
10. Worker'a üç gizli değer: `APPLE_GIRIS_ANAHTAR`, `APPLE_GIRIS_ANAHTAR_NO`, `APPLE_EKIP` ([sunucu-anahtarlari.md](sunucu-anahtarlari.md)).
11. Firebase'in Google sağlayıcısında Android ve iOS istemcileri izinli istemciler listesinde mi bakılır ⚠.

## Kod (v0.99.189)

| Dosya | Ne |
|---|---|
| `js/giris-kopru.js` | Eklentiyi çağırır, belgeyi denetler (tek kullanımlık değer, alıcı), eklentinin oturumunu kapatır. Yalnız pakette ve eklenti varken kurulur |
| `js/hesap.js` | `yerelGit(saglayici, amac, ek)`: sonuç web'deki dönüşle aynı yoldan geçer. Oturumda `saglayici: 'apple'` (yoksa Google) |
| `js/hesap-ekran.js` | iPhone'da iki düğme; bağlı hesabın adına göre metinler. Web'de düğmeler ve metinler aynı |
| `js/online.js` | `AYAR.googleIos`: iOS istemci kimliği, bugün boş (boşken iPhone'da yalnız Apple düğmesi çıkar) |
| `sunucu/src/apple-giris.js` | Apple kimlik belgesi doğrulayıcısı ve hesap silinirken Apple'daki bağlantının iptali |
| `capacitor.config.json` | Yalnız Google ve Apple açık; Facebook ve X kitaplıkları pakete girmez |

**Google istemci kimlikleri neden sunucuda değil:** Google'ın belgesini bizim sunucumuz değil Firebase doğrular; Worker yalnız Firebase'in belgesini görür. Android ve iOS kimlikleri bu yüzden Firebase konsolunda ve oyunda durur, ortam değişkeni gerekmez.

**Apple iptali:** oyuncu silmek için Apple ile yeniden doğrular → tek kullanımlık kod son onayla `/hesap/sil`'e gider → önce satırlar silinir → kod Apple'da belgeye çevrilir, belgenin bu oyuncunun olduğu denetlenir, iptal edilir. Kod ve belge saklanmaz. Kod 5 dakika geçerli. İptal olmazsa silme yine tamamdır; oyuncuya iPhone ayarlarından kaldırma yolu gösterilir.

Test: `node tools/giris-kopru-test.js`.

## Apple düğmesi

Pakette iki düğme de beyaz, siyah yazılı ve aynı boyda; iPhone'da Apple üstte. Yazılar Apple'ın kalıplarında: "Apple ile devam et", "Apple ile giriş yap". Logo bugün bizim çizimimiz: incelemeden önce Apple'ın kendi dosyasıyla değiştirilir, Türkçe yazı Apple'ın düğmesinden doğrulanır ⚠ ([kaynak](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)).

## Cihazda denenecekler

**İki telefonda da**
- [ ] Misafiri bağla: ilerleme ve sıralama puanı yerinde, kimlik aynı.
- [ ] Vazgeç: pencere sessizce kapanıyor, hata yazısı yok.
- [ ] Dolu hesaba boş telefondan gir: kayıt iniyor. İki farklı kayıtta seçim penceresi.
- [ ] Uçak modunda bağla: hata yazısı, "Yeniden dene" çalışıyor.
- [ ] Çıkış, yeniden giriş; uygulamayı kaldırıp yeniden kurma.
- [ ] Hesabı sil, sonra aynı hesapla yeniden bağla.
- [ ] Giriş penceresi açıkken ses duruyor, dönünce sürüyor; geri tuşu.
- [ ] Android ile iPhone arasında aynı Google hesabı: aynı kayıt.
- [ ] Firebase konsolunda bağlanan hesabın adı ve fotoğrafı boş.

**Android**
- [ ] Belgedeki tek kullanımlık değer aynen dönüyor ⚠ (dönmezse giriş "tamamlanamadı" der).
- [ ] Hesapsız telefon ve Google Play hizmeti olmayan telefon: anlaşılır hata.
- [ ] Mağazadan inen sürüm (Play imzası): giriş çalışıyor.

**iPhone**
- [ ] Google belgesinin alıcısı web ya da iOS istemcisi ⚠; Firebase kabul ediyor.
- [ ] Apple: "E-postamı gizle" ile ve onsuz; ad ve e-posta sorulmuyor ⚠.
- [ ] Apple hesabını sil: iPhone Ayarları → Apple ile Giriş Yap listesinde Hoook kalmıyor.
- [ ] Son onayda 5 dakikadan uzun bekle: silme tamam, elle kaldırma yolu görünüyor.

Mağaza incelemesi: oyun girişsiz oynandığı için deneme hesabı gerekmez; inceleme notuna yazılır.
