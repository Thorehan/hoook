# Pakette kalıcı giriş (Google, Apple)

> 24/12/2026. Yalnız plan; paket kurulmadı, denenmedi. Web tarafı hazır ve `?giris=1` arkasında ([kalici-giris.md](../kalici-giris.md)).
> Kaynaklar (24/12/2026): [Google OAuth kuralları](https://developers.google.com/identity/protocols/oauth2/policies) · [Firebase ile Android'de Google girişi](https://firebase.google.com/docs/auth/android/google-signin) · [Eski girişin kaldırılması](https://developer.android.com/identity/sign-in/legacy-gsi-migration) · [Firebase REST](https://firebase.google.com/docs/reference/rest/auth) · [App Store 4.8 ve 5.1.1](https://developer.apple.com/app-store/review/guidelines/)

## Neden web yolu pakette çalışmaz

Web'de oyun Google'ın sayfasına **gidip döner** (açılır pencere değildir). Google bu isteğin uygulama içi WebView'den gelmesini yasaklıyor. Dönüş adresi de paketin içini gösteremez.

## Seçenekler

| | A · Hazır giriş eklentisi | B · Kendi Credential Manager eklentimiz | C · Sistem tarayıcısı (özel sekme) |
|---|---|---|---|
| Oyuncunun gördüğü | Telefonun hesap penceresi, tek dokunuş | Aynı | Tarayıcı açılır, sonra oyuna döner |
| Kod | Eklenti belgeyi verir, gerisi bugünkü `js/hesap.js` | Kotlin + iOS için Swift yazılır | Bugünkü web girişi + dönüş bağlantısı |
| Bağımlılık | Üçüncü taraf bakımı | Yok | Yok |
| Gereken | İmza parmak izi, Google'da Android istemcisi | Aynı | Çalışan uygulama bağlantısı ([baglantilar.md](baglantilar.md)) |
| Zayıf yanı | Eklenti bakımsız kalırsa değiştirilir | En çok iş, iki platformda bakım | En kırılgan akış; belge dış adresten uygulamaya taşınır |
| İş (Claude) | En az | En çok | Orta |

**Eklentiler:**

| Eklenti | Son sürüm | Durum |
|---|---|---|
| `@capgo/capacitor-social-login` | 9.0.3 (13/12/2026) | Capacitor 9, Credential Manager, iOS'ta Apple girişi. MPL-2.0 |
| `@capacitor-firebase/authentication` | 9.0.0 (14/12/2026) | Çalışır ama Firebase SDK'sını da ister; biz REST kullanıyoruz |
| `@codetrix-studio/capacitor-google-auth` | 3.4.0-rc.4 (2024) | Eski; dayandığı Google girişi kaldırıldı. Kullanılmaz |

## Öneri: A, `@capgo/capacitor-social-login`

Bize yalnız Google kimlik belgesi gerekiyor; Firebase'e bağlama, çakışma ve silme kodu aynen kalır.

1. Google Cloud'da **Android istemcisi**: paket adı + SHA-1. Üç imza ayrı eklenir: hata ayıklama, yükleme, **Play App Signing**. Sonuncusu unutulursa giriş yalnız mağazadan inen sürümde bozulur.
2. Eklentiye bugünkü **web** istemci kimliği verilir; belge ona yazılır, sunucu tarafı değişmez.
3. `js/hesap.js` → `kimlikAl()` içinde paket ayrımı. `nonce` eklentiden geçirilip denetlenir ⚑ eklentide denenmeli.
4. ✅ `js/online.js` paketi tanıyor (`hoook.localhost`); `js/hesap.js` pakette girişi bilerek kapalı tutuyor, yerel giriş yazılınca açılır.
5. Tarayıcı API anahtarında HTTP yönlendiren kısıtı varsa paketten gelen istek reddedilebilir; paket için kısıtı uygun ikinci anahtar.
6. Denenecekler: misafiri bağlama, dolu hesaba giriş (`FEDERATED_USER_ID_ALREADY_LINKED`), vazgeçme, hesapsız telefon, silme.

## Apple ne zaman şart olur

- iOS sürümünde **Google ile giriş varsa** hemen. Kural 4.8, adı ve e-postayı gizleyebilen eşdeğer bir seçenek istiyor; girişin isteğe bağlı olması istisnalar arasında yok. Pratik karşılığı Sign in with Apple.
- iOS'ta giriş hiç yoksa şart doğmaz. Android'i ve web'i ilgilendirmez.
- Gerekenler: Apple Developer üyeliği (yılda 99 $, ~5.100 TL), Firebase'de Apple sağlayıcısı ve hesap silinince [Apple belgesinin iptali](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple) (Worker'da yeni iş).
- Giriş açılan her platformda uygulama içi hesap silme şart; ekranı hazır.

## İlk sürümde olsun mu (⚑ Törehan)

**Öneri: Android'in ilk sürümünde giriş kapalı, ilk güncellemede açık.** Yeni pakette en çok kırılacak yer burası ve imza parmak izi ancak Play hesabı açılınca belli oluyor. Bedeli: telefon değiştiren oyuncu ilk haftalarda ilerlemesini yalnız yedek koduyla taşır. Kapalı deneme uzarsa giriş deneme sırasında açılıp ilk sürüme yetiştirilebilir.
