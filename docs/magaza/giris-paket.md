# Pakette kalıcı giriş (Google, Apple) · karar ve hazırlık

> **Karar (Törehan, 24/12/2026): Google ve Apple ile giriş ilk sürümde var.** Bu belge uygulama görevinin hazırlığıdır; kod yazılmadı, eklenti kurulmadı, hiçbiri denenmedi. Satırlar v0.99.169'a göre.
> Web tarafı hazır ve `?giris=1` arkasında ([kalici-giris.md](../kalici-giris.md)). **⚠** cihazda ya da konsolda doğrulanacak.
> Kaynaklar (24/12/2026): [eklenti](https://github.com/Cap-go/capacitor-social-login) · [Firebase REST](https://firebase.google.com/docs/reference/rest/auth) · [Firebase'de Apple, iOS](https://firebase.google.com/docs/auth/ios/apple) · [Android](https://firebase.google.com/docs/auth/android/apple) · [Apple belge iptali, TN3194](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple) · [App Store 4.8, 5.1.1(v)](https://developer.apple.com/app-store/review/guidelines/)

## Kısaca

| Platform | Google | Apple |
|---|---|---|
| Android | **Var.** Telefonun hesap penceresi, eklentiyle | **İlk sürümde önerilmiyor** (aşağıda) |
| iPhone | **Var.** Aynı eklentiyle | **Var, zorunlu.** Google girişi olan uygulama eşdeğer bir gizli seçenek sunmalı (kural 4.8) |
| Web | Hazır | Yok. iPhone'da Apple ile bağlanan oyuncu web'den giremez |

**Seçilen yol:** `@capgo/capacitor-social-login` 9.0.3 (Capacitor 9, MPL-2.0). Android'de Google'ın güncel giriş kütüphanesini (Credential Manager), iOS'ta Apple'ın kendi girişini kullanıyor. Eklenti yalnız kimlik belgesini verir; bağlama, çakışma ve silme `js/hesap.js`'te kalır.
Elenenler: kendi eklentimiz (iki platformda bakım), tarayıcıyla giriş (en kırılgan akış), `@capacitor-firebase/authentication` (Firebase SDK'sını da ister), `@codetrix-studio/capacitor-google-auth` (dayandığı giriş kaldırıldı).

## ⚠ Gizlilik sözümüz pakette değişiyor

Web'de Google'dan yalnız `openid` istiyoruz; oyunda "E-postanı ve adını istemeyiz", `privacy.html` §2'de "almayız" yazıyor. **Android'de bu cümleler doğru olmaz:** Google'ın yerel girişinden dönen belgenin içinde e-posta var ([kaynak](https://developers.google.com/identity/android-credential-manager/android/reference/com/google/android/libraries/identity/googleid/GoogleIdTokenCredential)), ad ve fotoğraf adresi de olabilir. Eklenti bu kapsamların baştan dahil olduğunu ve çıkarılamadığını yazıyor. Belge Firebase'e gidince Firebase bunları hesaba yazar.

Yapılacaklar:
1. Bağladıktan hemen sonra ad ve fotoğraf Firebase'den silinir (`accounts:update`, `deleteAttribute`). E-posta için böyle bir seçenek belgede yok ⚠.
2. Oyundaki cümle pakette değişir: "Adını ve e-postanı oyunda göstermeyiz, reklam için kullanmayız."
3. `privacy.html` ve mağaza formları güncellenir ([veri-guvenligi.md](veri-guvenligi.md), [ana-kol-istekleri.md](ana-kol-istekleri.md) §5).
4. Sunucumuz (Worker) e-postayı saklamaz. Firebase'in kendi belgesinde e-posta alanı bulunabilir; `kimlik.js` onu okumuyor, böyle kalır.

## Android'de Apple girişi

**Öneri: ilk sürümde yok.** Eklenti Android'de Apple için tarayıcı akışı kullanıyor ve dönüşü karşılayacak bir sunucu sayfası istiyor. Bu, yeni bir uç, ayrı bir Apple kimliği (Services ID) ve en kırılgan dönüş yolu demek. Play bunu istemiyor.

**Bedeli:** iPhone'da yalnız Apple ile bağlanan oyuncu Android'e geçerse ilerlemesine giremez. Azaltmak için:
- iPhone'da bağlı oyuncuya "Google'ı da ekle" düğmesi. Firebase aynı hesaba ikinci girişi destekliyor; Apple ek onay istenmesini şart koşuyor ([kaynak](https://firebase.google.com/docs/auth/ios/apple)).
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
9. Google Cloud → yeni **iOS** istemcisi (Bundle ID).
10. Worker'a dört gizli değer: Apple ekip numarası, anahtar numarası, uygulama kimliği, anahtar. Törehan terminalde `wrangler secret put` ile kendisi yazar.

## Kod hazırlığı, satır satır

**`js/hesap.js`**

| Yer | Bugün | Değişiklik |
|---|---|---|
| `:99` `googleVar` | Yalnız Google | Yanına `appleVar`: iOS paketi ve eklenti varsa |
| `:100` `googleGit(amac, ek)` | Sayfayı Google'a götürür | Pakette yeni `yerelGit(saglayici, amac, ek)`: nonce üretir, eklentiyi çağırır, sonucu `gelen`'e yazar. Sayfa değişmediği için `BEKLE` ve `state` gerekmez |
| `:107–117` `donusOku` | nonce ve alıcı denetimi adres çubuğundan | Aynı denetim ortak işleve çıkar. Google: `nonce` eşit, `aud` web istemcisi. Apple: belgede nonce'un SHA-256 özeti, `aud` uygulama kimliği |
| `:118` `idp(g, eski)` | `providerId=google.com` sabit | `g.saglayici`'dan. Apple'da `postBody`'ye ham `nonce` eklenir |
| `idp` başarı dönüşü | Oturumu verir | Pakette ardından ad ve fotoğraf silme isteği; başarısızlığı girişi bozmaz |
| `:208–209` | `gelen`'i işler | Değişmez; yerel giriş de buraya düşer |
| `:283` `silGoogle` | Google ile yeniden doğrular | Sağlayıcıdan bağımsız ad; oyuncunun **bağlı olduğu** sağlayıcıyla doğrular. Apple'da yetki kodu da sunucuya gider |
| `:320` `hal()` | `google` | `apple` ve `saglayici` ('google', 'apple') eklenir |
| `:332` `ACIK` | Pakette kapalı | Pakette eklenti varsa açık. [ana-kol-istekleri.md](ana-kol-istekleri.md) §2c'deki geçici `VERI` yoluna gerek kalmaz |

Oturuma `saglayici` alanı eklenir; eski oturumlarda yoksa `google` sayılır.

**`js/hesap-ekran.js`** · `:75` `googleAc` pakette söz (promise) döndürür: beklerken düğme kapalı, iptalde sessiz dönüş. `:92`, `:95`, `:111` iOS'ta iki düğme gösterir. `:97`, `:130`, `:133` "Google'a bağlı" yerine sağlayıcıya göre yazar. `:128` Apple düğmesini iOS paketinde açar. `:49` ve `:54` hata metinleri "Google" yerine sağlayıcı adını alır.

**`index.html:157`** Apple düğmesi var ama gizli. Apple'ın düğme kurallarına uygun biçim gerekir.

**`js/online.js:17`** iOS istemci kimliği `AYAR`'a eklenir (herkese açık kimlik, sır değil).

**Yeni metinler** (Türkçe / İngilizce): `Apple ile bağla` / `Link with Apple`; `Apple'a bağlı` / `Linked with Apple`; `Apple'a bağlı · son kayıt {t}` / `Linked with Apple · last saved {t}`; `Google'ı da ekle` / `Add Google too`; `Adını ve e-postanı oyunda göstermeyiz, reklam için kullanmayız.` / `We don't show your name or email in the game or use them for ads.`

**`sunucu/src/kimlik.js`: değişiklik gerekmiyor.** `belgeOku` `apple.com`'u zaten bağlı sayıyor (`:39`). Yalnız `tools/hesap-test.js`'e Apple örneği eklenir; bugün yalnız Google sınanıyor.

**`sunucu/src/hesap.js`: Apple belgesinin iptali (yeni iş).** Apple hesap silinince belgenin de iptalini bekliyor. Saklama gerektirmeyen yol:
1. Oyuncu silmek için Apple ile yeniden doğrular (bugünkü 10 dakika kuralı zaten bunu istiyor).
2. Eklentinin verdiği tek kullanımlık yetki kodu yeni `POST /hesap/apple` ucuna gider. Kod kısa ömürlü olduğu için son onay beklenmeden değiştirilir.
3. Worker, gizli anahtarla imza üretip Apple'dan yenileme belgesini alır ve oyuncu onaylayana dek en çok 10 dakika tutar.
4. `/hesap/sil` onayında önce Apple'da iptal, sonra satırlar silinir. İptal olmazsa silme durmaz; oyuncuya iPhone ayarlarından kaldırma yolu gösterilir. Apple belgesiz kalınan durumda bu yolu kabul ediyor.

**`hesap-sil.html`** yalnız Google ile çalışıyor. Apple ile bağlanan oyuncu uygulamadan siler; sayfaya bunu söyleyen tek cümle eklenir.

## Denenecekler

- Eklenti Android'de nonce'u belgeye aynen koyuyor mu ⚠; iOS'ta Google belgesinin alıcısı web istemcisi mi ⚠; Apple'a özet mi ham değer mi veriliyor ⚠; Apple kapsamsız istenince e-posta geliyor mu ⚠; yetki kodu hangi ayarda dönüyor ⚠ (`useProperTokenExchange`).
- Misafiri bağlama, dolu hesaba giriş (`FEDERATED_USER_ID_ALREADY_LINKED`), vazgeçme, hesapsız telefon, çevrimdışı, silme, silmeden sonra yeniden bağlama.
- Android ile iPhone arasında Google ile aynı kayda ulaşma.
- Mağaza incelemesi: oyun girişsiz oynandığı için deneme hesabı gerekmez; inceleme notuna yazılır.

## İş yükü ve sıra

| # | İş | Kim | Ön koşul | Süre (tahmin) |
|---|---|---|---|---|
| 1 | Ortak denetim işlevi, sağlayıcı alanı, metinler, sahte eklentiyle test | Claude | — | 1 oturum |
| 2 | Android'de Google, hata ayıklama imzasıyla | Claude + Törehan | Android Studio, konsol 1–5 | 1–2 gün |
| 3 | Mağaza imzasıyla yeniden deneme | Törehan | Play hesabı, iç deneme | yarım gün |
| 4 | Apple iptal ucu ve testleri | Claude | — (gerçek deneme 6–10'dan sonra) | 1 oturum |
| 5 | iPhone'da Apple ve Google | Mustafa + Claude | Mac, Apple üyeliği | 2–4 gün |

1 ve 4 bugün başlayabilir. İki platform birlikte çıkacağı için (karar, 24/12/2026) yayın 5'i de bekler. 5'in Google yarısı üyeliksiz denenir; Apple yarısı ücretli üyelik ister.
