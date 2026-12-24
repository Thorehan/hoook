# Kalıcı giriş · inceleme ve plan (Fable Görev 62, Basamak 1, 23/12/2026)

**Durum:** Basamak 2 onaylı (23/12/2026). 2a v0.99.138'de yayında. 2b (sunucu) v0.99.140'ta yazıldı; göç 006 ve dağıtım 23/12'de yapıldı (§11). 2c (oyun) v0.99.141'de `?giris=1` arkasında yayında (§12). Konsol adımları (§7, 1–9) 23/12'de yapıldı, istemci kimliği v0.99.144'te girildi; sırada madde 10, gerçek deneme. 2d (gizlilik metni, mağaza formu, web'den silme sayfası) v0.99.142'de yayında (§13).

**Amaç:** oyunu silen ya da telefon değiştiren oyuncu ilerlemesini, rank'ini ve ödüllerini geri alabilsin.

**Kısa sonuç**
- Google'a bağlamak tek başına yalnız **rank'i ve yarış ödüllerini** kurtarır. Bölüm, yıldız, altın, eşya ve pass sunucuda hiç durmuyor; bunlar için kaydın da sunucuya yazılması gerekir.
- Bağlayınca oyuncu kimliği (uid) aynı kalır. Sunucudaki tabloların hiçbiri değişmez, yalnız bir tablo eklenir.
- Ücretsiz planlar yetiyor. Ücretli tek kalem Apple hesabı; o da yalnız iOS'ta gerekiyor.
- Bugünkü kodda, giriş gelmeden düzelmesi gereken bir hata var: **§1.4**.

## 1 · Bugünkü durum

### 1.1 Giriş ekranı
- "Misafir olarak oyna" yalnız cihazdaki profili yazar, sunucuya gitmez (`js/screens.js` → `girisForm`).
- "Google ile devam et" ve "Apple ile devam et" düğmeleri var ama yalnız "yakında" bildirimi gösterir.
- Ayarlar → Hesap satırı düz yazıdır: "Misafir · ilerleme bu cihazda".

### 1.2 Firebase
- Kodda yalnız **anonim** giriş var. SDK yok, iki REST çağrısı var: `accounts:signUp` ve `token` (`js/online.js`).
- Hesap ilk çevrimiçi işte arka planda açılır (istatistik, skor, oda kurma, tırmanma Ranked'i).
- Oturum `kuyu.oturum` anahtarında durur. Kayda ve yedek koduna girmez; yedek koduyla taşınan oyuncu yeni cihazda **başka bir hesap** olur.
- Worker belgeyi Google'ın açık anahtarıyla denetler ve yalnız uid'yi okur (`sunucu/src/kimlik.js`). Google ile bağlanan hesabın belgesi de aynı denetimden geçer; bu dosya değişmez.

### 1.3 uid nerede anahtar

| Tablo | Ne tutar | Saklama | Bağlayınca |
|---|---|---|---|
| `skorlar` | Günlük ve Haftalık puan, takma ad | 60 gün | aynı uid, sürer |
| `tirman_rank` | sezon rank'i, gizli güç | 60 gün hareketsizse silinir | sürer |
| `tirman_sayac`, `tirman_odul` | yarış başarımları, ödüller | 24 ay hareketsizse silinir | sürer |
| `olay_oyuncu` | günlük etkin oyuncu | 60 gün | sürer |
| `gonderim` | hız sınırı (`uid`, `olay:uid`) | 60 gün | sürer |
| `oda_sinir` | oda kurma sınırı (`kur:uid`) | dakikalar | sürer |
| `tirman_cift` | iki kimliğin tek yönlü özeti | en çok 2 gün | uid yazılmaz |
| oda ve kuyruk nesneleri | maç sürerken bellekte ya da odada | oda kapanınca | uid rakibe gitmez |

Pass'in sunucuda tablosu **yok**; cihazdaki kayıttadır. `golge_sayac`, `olay_sayac` ve `olay_grup` kimlik tutmaz.

### 1.4 Hata: geçici ret oyuncuyu yeni hesaba atıyordu (v0.99.138'de düzeldi)
`js/online.js` → `yenile`, oturum yenilenirken gelen **her 4xx** yanıtta oturumu siler ve yeni anonim hesap açar. Buna 429 (çok istek) ve anahtar ayarından gelen 403 de girer. Oyuncu haber almadan rank'ini ve ödüllerini kaybeder. Bağlı hesapta sonuç daha kötü olur: oyuncu Google'a bağlı sanırken anonim hesapta oynar.

**Düzeltme:** yalnız Firebase'in kesin "bu oturum bitti" yanıtlarında (`TOKEN_EXPIRED`, `USER_NOT_FOUND`, `USER_DISABLED`, `INVALID_REFRESH_TOKEN`) oturum biter; öbürlerinde eski oturum saklanır ve sonra yeniden denenir. Bağlı hesapta oturum biterse yeni hesap açılmaz, "yeniden giriş yap" gösterilir.

### 1.5 Yerel kayıt ile sunucu
- `kuyu.v2` bütün ilerlemeyi tutar: bölümler, yıldızlar, ateşböceği, altın, eşyalar, pass, görevler, seri, bot dönemi rank'i, ayarlar, takma ad. **Sunucuya gitmez.**
- Yarış ödülleri tersine sunucudadır; kayıtta yalnız kopyası durur ve kopyanın hangi hesaba ait olduğu özetle işaretlidir (`hesapOzet`). Hesap değişince bu işaret zaten çalışır.
- Tek taşıma yolu elle yedek kodudur (`KUYU1.`).

## 2 · Önerilen akış

### 2.1 Bağlama
1. Yer: Ayarlar → Hesap ve Profil. Bir kez, sakin bir hatırlatma: oyuncu 20. bölümü geçince ya da tırmanma Ranked'ine ilk girişte. Açılışta zorunlu giriş yok.
2. "Google ile bağla" → Google'ın kendi sayfası → oyuna dönüş → `accounts:signInWithIdp` çağrısı, o anki anonim belgeyle. uid aynı kalır.
3. Hesap satırı "Google'a bağlı · son yedek: bugün 14.20" olur. E-posta gösterilmez, çünkü istenmez (§6).

### 2.2 Yeni cihaz
1. İlk açılışta "Misafir olarak oyna"nın altında "Google ile devam et".
2. Hesapta kayıt varsa ve cihazda ilerleme yoksa kayıt **sorusuz** gelir. "Yok" sayılan durum: en çok 3 bölüm geçilmiş, hiçbir şey satın alınmamış.
3. Hesapta kayıt yoksa oyuncu yeni başlar ve hesabı bağlanmış olur.

### 2.3 Çakışma: bu Google hesabında zaten kayıt var
Firebase bağlama çağrısını `FEDERATED_USER_ID_ALREADY_LINKED` ile reddeder. Oyuncuya iki kart gösterilir:

> **Bu Google hesabında kayıtlı bir oyun var**
> Hesaptaki: 84. bölüm · 201 yıldız · son oyun 12 Aralık
> Bu telefondaki: 31. bölüm · 70 yıldız · bugün
> [Hesaptakiyle devam et] [Bu telefondakiyle devam et] [Vazgeç]

- Daha ileride olan kart üstte ve birincil düğmededir.
- Seçilmeyen kayıt silinmez, sunucuda **30 gün yedek** durur ve Ayarlar'dan geri alınabilir. Yedek tek yuvalıdır: yalnız sonuncusu durur, yeni yedek ya da geri alma öncekinin yerine geçer.
- İki kayıt birleştirilmez: harcanmış ateşböceği ve altın iki kez sayılır, alınmış pass ödülü yeniden alınır.
- **Rank birleşmez**, Google hesabındaki geçerlidir. Yoksa zayıf bir yan hesapla rank taşınabilir.
- **Yarış ödülleri birleşir** (yalnız görünüştür, kazanılmıştır), sayaçlarda büyük olan kalır. Bunun için sunucu iki belgeyi birden ister; oyuncu başkasının ödülünü alamaz.
- "Vazgeç" hiçbir şeyi değiştirmez, oyuncu misafir kalır.

### 2.4 İki cihazda aynı hesap
Her kaydın bir sürüm numarası olur. Cihaz kaydı "ben 41'in üstüne yazıyorum" diye gönderir; sunucuda 42 varsa yazılmaz ve yeni kayıt cihaza iner. Cihazda da gönderilmemiş ilerleme varsa §2.3'teki iki kart çıkar.

### 2.5 Çıkış
- Çıkmadan önce son kayıt gönderilir. Gönderilemiyorsa (internet yok) çıkış yapılmaz ve nedeni yazılır.
- Çıkınca cihaz temiz misafir kaydına döner; ilerleme hesapta durur. Böylece ortak kullanılan telefonda ilerleme başkasına kalmaz.

### 2.6 Hesabı silme (iki mağazada da zorunlu)
- Oyun içinde: Ayarlar → Hesap → "Hesabı sil" → ne silineceği → onay. Misafirde "Çevrimiçi verilerimi sil" Ayarlar'ın sonunda, bağlama penceresinden ayrı durur (v0.99.145); anonim oyuncunun da sunucuda verisi var.
- Sıra: önce sunucudaki satırlar (§1.3 tabloları ve kayıt), sonra Firebase hesabı (`accounts:delete`), en son cihaz. Yarıda kalırsa yeniden denenir. Firebase eski oturumda silmeyi reddedebilir; o zaman bir kez Google ile yeniden giriş istenir.
- Cihazdaki oyun kalır mı diye ayrıca sorulur: "Bu telefondaki ilerlemeyi de sil".
- [Google Play](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) ayrıca uygulama dışından açılan bir **web bağlantısı** ister. Web sürümü aynı hesaba girebildiği için `hesap-sil.html` hem anlatır hem oyunun silme ekranına götürür.
- [Apple](https://developer.apple.com/app-store/review/guidelines/) (5.1.1(v)) silmenin uygulama içinden başlatılmasını ister.

## 3 · Kaydın sunucuya yazılması

- **Ne yazılır:** `kuyu.v2`'nin kendisi. Ayrı ayrı alan seçmek yeni bir özellik eklendiğinde unutulma riski taşır. Deneme kayıtları (`kuyu.kanca2`, `kuyu.pilot`) ve hayaletler (`kuyu.hayalet`) ayrı anahtarlarda durur, gitmez. Ses, titreşim ve büyük yazı ayarları gönderilmeden çıkarılır; bunlar cihazın tercihi.
- **Kim:** yalnız Google'a (ileride Apple'a) bağlı oyuncu. Misafirin kaydı cihazda kalır; geri alamayacağı bir kaydı saklamanın yararı yok.
- **Ne zaman:** bölüm bitince ya da satın almada, en sık 5 dakikada bir; oyun arka plana geçince bekleyen kayıt gider.
- **Boyut (tahmin):** gerçek oyuncu kaydı elimizde yok; oyunun kendi kayıt alanlarıyla uydurma kayıtlar üretip ölçtüm.

  | Oyuncu | Kayıt | Sıkıştırılmış |
  |---|---|---|
  | 40 bölüm, 12 eşya | 16 KB | 4 KB |
  | 166 bölüm, 70 eşya | 55 KB | 11 KB |
  | 206 bölüm, bütün eşyalar | 67 KB | 13 KB |

  Sıkıştırma tarayıcının kendi özelliğiyle (`CompressionStream`) yapılır; olmayan eski telefonda kayıt düz gider.
- **Yeni tablo (göç 006, henüz yazılmadı):** `kayit (uid, surum, veri, ozet, guncel, yedek, yedek_zaman)`. Bir güncelleme 1 satır yazma sayılır.

**Ücretsiz plan** ([D1 sınırları](https://developers.cloudflare.com/d1/platform/limits/), [Workers ve D1 günlük sınırları](https://developers.cloudflare.com/workers/platform/pricing/)): günde 100 bin satır yazma, 5 milyon satır okuma, veritabanı başına 500 MB, satır en çok 2 MB, günde 100 bin Worker isteği.

**Hesap (varsayım: bağlı oyuncu günde 8 kez yazar, kayıt 11 KB, başka kullanım yok sayılır):**

| Sınır | Kaç oyuncuya yeter |
|---|---|
| Günde 100 bin Worker isteği ya da satır yazma | günde ~12.500 etkin bağlı oyuncu |
| 500 MB veritabanı | ~45.000 kayıt (sıkıştırılmamış ~9.000) |

İstek ve yazma sınırını skor, yarış ve ölçüm de kullanıyor, bu yüzden gerçek sayı daha düşüktür. Bugünkü ölçekte ücretsiz plan yeter. Yaklaşılırsa ilk adım yazma aralığını 5 dakikadan 15'e çıkarmaktır; ücretli plan Törehan'ın onayı olmadan açılmaz.

**Güven:** kayıt istemcinin beyanıdır, sunucu içindeki altını denetlemez. Bugün de böyle (yedek kodu elle değiştirilebilir). Rank ve yarış ödülleri ayrı tablolarda, yalnız sunucu yazar; kayıttan oraya bilgi geçmez. Ranked girişi altınla olursa altının sunucuya geçmesi ayrı iştir (İstişare 11 §9).

## 4 · Web ve mağaza paketi

Google, uygulama içindeki WebView'de girişi [yasaklıyor](https://developers.google.com/identity/protocols/oauth2/policies). Paketlenmiş uygulamada giriş telefonun kendi hesap seçicisiyle yapılır. Yeniden yazılacak kısmı küçültmek için tek ayrım noktası konur:

| Parça (`js/hesap.js`) | Web | Paket | Faz C'de |
|---|---|---|---|
| `kimlikAl()` → Google kimlik belgesi | Google sayfasına gidiş dönüş | native eklenti | **yalnız bu yazılır** |
| Firebase'e bağlama, giriş, silme (REST) | ortak | ortak | aynı |
| Çakışma, eşitleme, ekranlar | ortak | ortak | aynı |
| Worker uçları ve tablo | ortak | ortak | aynı (köken eklenir) |

- **Web'de açılır pencere değil, sayfa yönlendirmesi.** Açılır pencere iPhone'da ve ana ekrana eklenmiş oyunda güvenilir değil. Yönlendirme Google'ın standart adresiyle yapılır; oyuna dış betik girmez, "SDK yok" kuralı sürer. Dönüşte belge adres çubuğundan hemen silinir; `state` ve `nonce` denetlenir.
- **Paket eklentisi:** iki aday var, ikisi de Capacitor 9 ile uyumlu: `@capgo/capacitor-social-login` 9.0.3 (Google ve Apple; Firebase SDK istemez) ve `@capacitor-firebase/authentication` 9.0.0 (Firebase JS SDK 13'ü de ister). Önerim ilki, çünkü bizim REST yolumuza yalnız belge gerekiyor. İkisi de denenmedi.
- Paketin kökenleri (`https://hoook.localhost`, `capacitor://hoook.localhost`) Worker'ın izin listesine eklendi, dağıtım bekliyor (`docs/magaza/paket.md`).

## 5 · Apple

- [App Store kuralı 4.8](https://developer.apple.com/app-store/review/guidelines/): Google ile giriş sunan uygulama, veriyi ad ve e-postayla sınırlayan ve e-postayı gizleyebilen eşdeğer bir seçenek de sunmalı. Pratikte bu "Sign in with Apple".
- Gereken: Apple Developer Program üyeliği, yılda 99 $ (~5.100 TL; 21/12/2026 [kuru ~51,45](https://doviz.day/doviz/usd-try), ödeme günü değişir). `docs/magaza/hesaplar.md`'ye göre **hesap yok**; açılması ortakların kararı. Web'deki Apple girişi de aynı üyeliği ister.
- Hesap silinince Apple belgesinin de [iptal edilmesi](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple) gerekir. Bu, Worker'da gizli anahtarla imza ister; Google'da böyle bir iş yok.
- **Şimdi yapılabilecek:** `kimlikAl('apple')` yeri ve sağlayıcı adını parametre alan kod. Düğme Apple hesabı açılana kadar **gizlenir** (bugün "yakında" diyor).
- Android ve web çıkışını Apple bekletmez.

## 6 · Gizlilik ve mağaza formları

**Google'dan ne istenir:** yalnız `openid`. Google'ın belgelerine göre e-posta ve profil ancak ayrıca istenirse gelir; böylece web'de e-posta ve ad bize **hiç ulaşmaz**. Google bağlantı kimliğini (sayı) Firebase saklar. ⚑ Firebase'in e-postasız belgeyi kabul ettiği Basamak 2'de gerçek girişle doğrulanmalı. Kabul etmezse e-posta Firebase'de durur, bizim sunucumuza yine yazılmaz; metin buna göre değişir. ⚑ Paketteki native giriş belgeye e-postayı kendisi koyabilir; Faz C'de bakılır.

| | Saklanır mı | Nerede |
|---|---|---|
| Firebase uid | evet | D1 |
| Oyun kaydı (takma ad içinde) | evet, yalnız bağlı oyuncuda | D1 |
| Google bağlantı kimliği | evet | yalnız Firebase |
| E-posta, gerçek ad, fotoğraf | hayır | istenmez |

- **`privacy.html`:** §4'e bağlı hesap ve oyun kaydı, §8'e "Google'dan e-posta istemiyoruz", §10'a uygulama içi silme ve saklama süresi. "Adın ya da e-postanla bağlantılı değildir" cümlesi bağlı hesap için artık tam doğru değil, yeniden yazılır.
- **Play veri güvenliği:** "Hesap oluşturma" yanıtı "Yok"tan **"Var (Google ile)"**e döner; hesap silme web bağlantısı zorunlu olur. "Kullanıcı kimlikleri" satırına bağlı hesap eklenir. Silme sorusunun yanıtı "uygulama içinden" olur.
- **App Store:** User ID ve oyun kaydı "kullanıcıya bağlı: Evet".
- **Saklama önerisi:** bağlı oyuncunun kaydı 24 ay hareketsizse silinir (yarış ödülleriyle aynı süre).

## 7 · Törehan'ın yapacağı adımlar (sırayla)

Hiçbiri ücretli değil. Hepsi stüdyonun Google hesabıyla. **1–9 yapıldı** (23/12, Törehan); kimlik v0.99.144'te girildi. **Şimdi gerekli: madde 10.**

1. Firebase konsolu → `hoook-6fed5` → Authentication → Sign-in method → **Add new provider → Google → Enable**.
2. Aynı pencerede herkese görünen ad: **Hoook!** Destek e-postası: stüdyonun adresi (oyuncu Google sayfasında görebilir).
3. Kaydet. Pencerede "Web SDK configuration" altındaki **Web client ID**'yi Fable'a ver. Bu herkese açık bir değer. Yanındaki **client secret'ı kimseye verme**, gerekmiyor.
4. Authentication → Settings → Authorized domains: `thorehan.github.io` listede mi bak, yoksa ekle.
5. Google Cloud konsolu → aynı proje → Google Auth Platform → **Clients** → "Web client (auto created by Google Service)":
   - Authorized JavaScript origins: `https://thorehan.github.io`
   - Authorized redirect URIs, iki adres, harfi harfine: `https://thorehan.github.io/hoook/` (sondaki eğik çizgiyle) ve `https://thorehan.github.io/hoook/hesap-sil.html` (web'den silme sayfası)
6. Google Auth Platform → **Branding:** uygulama adı Hoook!, ana sayfa `https://thorehan.github.io/hoook/`, gizlilik `https://thorehan.github.io/hoook/privacy.html`. Logo şimdilik boş kalsın (logo, Google'ın marka incelemesini başlatabilir).
7. Google Auth Platform → **Audience:** External ve **In production**. "Testing"de kalırsa yalnız listeye eklenen kişiler girebilir.
8. Google Auth Platform → **Data access:** yeni izin ekleme.
9. Google Cloud → APIs & Services → Credentials → tarayıcı anahtarı: HTTP yönlendiren kısıtı varsa bize yaz (pakette girişi engeller); değiştirme.
10. Kod yayınlanınca (gizli, `?giris=1`) kendi telefonunda bir kez gerçek hesapla dene. Bu deneme gerçek bir hesap açar; o yüzden senin elinden geçer.

Faz C'de ayrıca Android istemci kimliği (imza parmak iziyle), iOS'ta iOS istemci kimliği ve Apple üyeliği gerekir.

## 8 · Riskler

| Risk | Önlem |
|---|---|
| Çakışmada yanlış kayıt seçilir | iki kartta bölüm, yıldız, tarih; 30 gün yedek |
| Bozuk ya da boş kayıt iyisinin üstüne yazılır | sunucu boş kaydı ve belirgin gerilemeyi (daha az bölüm) onaysız yazmaz; son kayıt yedekte |
| Eski sürümlü cihaz yeni kaydı açar | kayıtta biçim sürümü; cihaz eskiyse "sayfayı yenile" |
| Ana ekrana eklenmiş oyunda (iPhone) Google'dan dönüş başka pencereye düşer | belirsiz, telefonda denenmeli; olmazsa oyuncuya "Safari'de bağla" yolu |
| Adres değişir (kendi alan adı) | yeni adres Google ve Firebase listelerine eklenir, uid'ler aynı kalır |
| `thorehan.github.io` altındaki öbür sayfalar aynı depoya erişir | bugün de böyle; oraya başkasının kodu konmamalı, kalıcı çözüm oyuna ayrı alan adı |
| Ücretsiz yazma sınırı dolar | gönderim seyrekleşir, kayıt cihazda bekler; oyun durmaz |

## 9 · Basamak 2 önerisi

1. **2a · Oturum hatası (§1.4):** küçük, bağımsız ve herkes için. Girişten önce yayınlanabilir.
2. **2b · Sunucu:** göç 006, `/hesap/kayit` (oku, yaz), `/hesap/tasi`, `/hesap/sil`, temizlik kuralı, uydurma kimliklerle test. Dağıtımı Fable yapar.
3. **2c · Oyun:** `js/hesap.js` ve ekranlar, `?giris=1` arkasında; sahte Google ve Firebase ile test, TR ve EN, dört ekran boyu.
4. **2d · Metinler:** gizlilik, veri güvenliği, `hesap-sil.html`.
5. Törehan'ın adımları ve telefon denemesi, sonra herkese açılış.

## 10 · Kararlar (Törehan ve Fable, 23/12/2026)

1. İlerleme bağlı hesapta sunucuya yazılır: **evet**.
2. Çakışmada oyuncu iki karttan seçer (bölüm, yıldız, son oynama), öbürü 30 gün yedekte, kayıtlar birleşmez: **evet**.
3. Rank'te Google hesabındaki kalır, yarış ödülleri birleşir: **evet**.
4. Çıkışta cihaz temiz misafire döner; çıkış düğmesi bunu basmadan önce açıkça söyler: **evet**.
5. Takma ad kayıtla birlikte sunucuda: **evet**.
6. Saklama **öneriden farklı:** bağlı kayıt hareketsizlikten silinmez, oyuncu hesabını silene kadar durur. Yarış ödüllerindeki 24 ay kuralı yalnız anonim hesaplarda kalır. Yalnız çakışma yedeği 30 günde silinir.
7. "Yakında" diyen Google ve Apple düğmeleri gizlenir (Görev 63).
8. 2a hemen: **yayında (v0.99.138)**.
9. Gerçek hesapla denemeyi yalnız Törehan yapar.

**Şartlar:** hepsi `?giris=1` arkasında; rank, yarış ödülü ve pass'in sunucuda hesaplanan kısmı kayıttan asla okunmaz; uid başına yazma hızı ve kayıt boyutu sınırlı; iki cihazda sessiz ezme yok (§2.4); yazma anlamlı değişiklikte ve seyrek; hesap silme oyundan ve web'den, tablo tablo test edilir; her dilim ayrı sürüm.

### Sorular (cevaplandı)

1. Kayıt da sunucuya yazılsın mı (§3)? Önerim: evet. Yazılmazsa telefon değiştiren oyuncu bölümlerini yine kaybeder.
2. Çakışmada soru, 30 gün yedek ve birleştirmeme uygun mu (§2.3)? Önerim: evet.
3. Rank'te Google hesabındaki kalsın, yarış ödülleri birleşsin mi? Önerim: evet.
4. Çıkışta cihaz temiz misafire dönsün mü (§2.5)? Önerim: evet.
5. Takma ad kayıtla birlikte sunucuda dursun mu? Önerim: evet; sıralamada zaten duruyor, oyuncunun kendi yazdığı ad.
6. Bağlı kaydın saklama süresi 24 ay olsun mu? Önerim: evet.
7. Çalışmayan "Google ile" ve "Apple ile" düğmeleri şimdiden gizlensin mi? Önerim: Google özellik açılana, Apple iOS'a kadar gizli.
8. 2a (oturum hatası) hemen ayrı sürüm olarak çıksın mı? Önerim: evet.
9. Gerçek hesapla tek deneme gerekiyor (§7 madde 10); bunu yalnız Törehan yapsın. Uygun mu?

## 11 · Sunucu (2b, v0.99.140)

Kod `sunucu/src/hesap.js`, göç `sunucu/goc/006-kayit.sql` (tablolar `kayit`, `kayit_yedek`), test `tools/hesap-test.js`.

| Uç | İş |
|---|---|
| `GET /hesap/saglik` | göç yapılmış mı: `{ ok, kayit }` |
| `GET /hesap/kayit` (`?ozet=1`) | hesaptaki kayıt ya da yalnız kart bilgisi |
| `POST /hesap/kayit` `{ taban, veri, ozet, sec }` | yazar; `taban` hesaptaki sürüm değilse 409, hiçbir şey yazılmaz |
| `POST /hesap/yedek` | hesaptaki seçildi: telefondaki kayıt yedeğe |
| `POST /hesap/geri` | yedek ile kayıt yer değiştirir (plandaki "bir kez"in yerine: ikisi de durur, 30 gün içinde yine dönülebilir; araya yeni bir çakışma girerse eski yedek gider) |
| `POST /hesap/tasi` `{ eski }` | misafirin yarış ödülleri ve açık tahtadaki puanı bağlı hesaba; rank taşınmaz; misafirin satırları silinir |
| `POST /hesap/sil` `{ onay: true }` | bu kimliğin bütün satırları (bağlı ve misafir); bağlı hesapta son 10 dakikada giriş şart (§14) |

- **Kim:** kayıt uçları yalnız bağlı hesaba açık. "Bağlı" bilgisi Firebase'in imzaladığı belgeden okunur, istemcinin sözünden değil.
- **Ezme yok:** sürüm tutmazsa, bölüm sayısı geri gidiyorsa ya da eski sürümlü sayfa yeni biçimli kaydı yazıyorsa 409. Oyuncu kartta seçtiyse (`sec`) eski kayıt aynı işlemde yedeğe geçer.
- **Hile yüzeyi:** kayıt istemcinin beyanıdır; altın ve eşya şişirilebilir. Rank, yarış ödülü, sayaç ve puan kayıttan okunmaz (test bütün sunucu dosyalarını tarar).
- **Sınırlar:** kayıt en çok 160 bin harf (bugünkü en büyüğü düz 67 bin), iki yazma arası en az 20 sn, günde en çok 80 yazma. İstemci (2c) bundan seyrek yazar: bölüm bitince ya da satın almada, en sık 5 dakikada bir, bir de oyun arka plana geçince. Günde 8 yazma varsayımıyla ücretsiz sınır ~12.500 etkin bağlı oyuncuya yeter.
- **Saklama:** kayıt ve bağlı hesabın yarış ödülleri hareketsizlikten silinmez. Misafirin ödüllerinde 24 ay sürer. Yedek 30 günde silinir. Geçmiş sezonun rank satırı (60 gün) ve eski sıralama tahtaları (60 gün) bağlı hesapta da silinir; rank satırı silinmeden önce kazandırdığı ödüller kalıcı tabloya geçer.
- **Bilinen sınır:** hesap silindikten sonra başka bir açık cihazın belgesi en çok 1 saat daha geçerlidir; o sürede çevrimiçi koşu bitirirse yeni satır yazılabilir. Süren maçın sonucu da silmeden sonra yazılabilir. İstemci maç sırasında silmeye izin vermeyecek (2c).

## 12 · Oyun (2c, v0.99.141)

Kod `js/hesap.js` (kurallar, ekransız) ve `js/hesap-ekran.js` (pencereler), test `tools/hesap-istemci-test.js`. Adresin sonuna `?giris=1` açar (cihazda kalır), `?giris=0` kapatır. Kapalıyken ekrana hiçbir şey eklenmez, sunucuya istek gitmez.

| Durum | Ne olur |
|---|---|
| Misafir bağlar, hesap yeni | Aynı kimlik kalır; kayıt hesaba yazılır |
| Yeni telefon, boş oyun | Hesaptaki kayıt gelir, soru çıkmaz |
| Telefonda da hesapta da ilerleme var | İki kart (bölüm, yıldız, son oyun); ileride olan üstte ve seçili. Seçilmeyen 30 gün yedekte (yalnız sonuncusu), Ayarlar → Hesap → "Önceki kayda dön" |
| "Şimdi değil" | Oyun telefondaki kayıtla sürer, hesaba yazılmaz; Ayarlar'da seçim bekler |
| Çıkış | Önce son ilerleme hesaba yazılır; yazılamazsa çıkılmaz. Telefon sıfırdan başlayan misafir olur (bunu düğmenin üstündeki yazı söyler). `?kanca` gibi deneme modlarının kayıtları da silinir |
| Hesabı sil | Google ile yeniden doğrulama ister, dönünce son onayı sorar; başka hesap seçilirse hiçbir şey silinmez. Telefondaki ilerleme yalnız anahtar açılırsa silinir |
| Oturum bitti / hesap başka yerden silindi | Yeni hesap açılmaz, ilerleme telefonda durur, yeniden giriş istenir |

- **Ne zaman yazılır:** sonuç kartında ve menüde en sık 5 dakikada bir, arka plana geçince en sık 1 dakikada bir, yalnız anlamlı değişiklikte (bölüm, yıldız, altın, eşya, pass, rank). Günde 40 yazmadan sonra 15 dakikada bir.
- **Koşu bölünmez:** başka telefondan yeni kayıt geldiyse yalnız menüde alınır; sorular yalnız ana ekranda çıkar.
- **Cihazda kalan:** ses, titreşim, müzik, yazı boyu, dil ve öbür tercihler hesaba gitmez.
- **Google'dan istenen:** yalnız `openid`; e-posta, ad ve fotoğraf istenmez. Google'ın betiği yüklenmez, sayfa yönlendirmesi kullanılır.
- **Kapalı olduğu yerler:** deneme modları (`?kanca`, `?hiz`, `?yaris`, `?pilot`) ve mağaza paketi (orada giriş eklentiyle, Faz C).
- **Gerçek Google ile denenmedi:** e-postasız belgenin Firebase'de kabulü, iPhone'da ana ekrana eklenmiş oyunda dönüş, bağlı oturumun yenilenmesi. Bunlar Törehan'ın §7 madde 10 denemesinde görülecek.

## 13 · Web'den silme, gizlilik, form (2d, v0.99.142)

- **Sayfa** `hesap-sil.html` + `js/hesap-sil.js`; giriş ve silme `js/hesap.js` → `silWebBak`, `silWebOnay`. Oyunu açmaz, oyunun `?giris=1` anahtarına dokunmaz. Adımlar: uyarı → Google ile doğrulama → bulunan hesabın özeti ve son onay. Son düğmeye kadar hiçbir şey silinmez. Oyuna bağlı olmayan bir Google hesabı seçilirse girişin açtığı boş hesap hemen kaldırılır.
- `AYAR.google` boşken sayfa bağlamanın henüz açık olmadığını söylerdi; v0.99.144'ten beri dolu, sayfa "Hesabımı sil" düğmesini gösterir ve bağlamanın yavaş yavaş açıldığını yazar. Oyundaki Hesap düğmesi de anahtar arkasında olduğu için oyuncuyu olmayan bir düğmeye göndermez; misafir verisi sayfadan silinir.
- **Misafir verisi** yalnız oynanan tarayıcıdan silinebilir. Eski anonim oturum bitmişse "silindi" denmez.
- **Gizlilik metni** §1, §2, §4, §8, §10. **Play yanıtları** `docs/magaza/veri-guvenligi.md` §0.
- **Dürüstlük notu:** D1'in otomatik geri yükleme geçmişi ücretsiz planda 7, ücretli planda 30 gün (Cloudflare "Time Travel"); metin "en çok 30 gün" der. Firebase silinen hesabı yedeklerinden 180 gün içinde kaldırır.
- **Yeniden bakılacak:** çıkış, deneme modlarının kayıtlarını da siler (`kuyu.kanca2`, `kuyu.kanca2.hayalet`; `js/hesap.js` → `temizle`). Bugün modlar herkese kapalı olduğu için çıkış uyarısında yazmaz. Kanca 2, hız ya da yarış kaydı herkese açılmadan önce ya hesaba taşınmalı ya da uyarıya eklenmeli.
- **Mağaza paketi:** yüklü uygulamadaki misafir verisine bu sayfadan ulaşılamaz. **Faz C maddesi (karar 23/12, Fable):** pakette Ayarlar'ın sonundaki "Çevrimiçi verilerimi sil" `?giris=1` olmadan herkese açılır.

## 14 · Güvenlik incelemesi düzeltmeleri

Göç `sunucu/goc/007-hesap-sinir.sql` (tablolar `hesap_bagli`, `hesap_sinir`). Göç yokken Worker önceki gibi çalışır. Göç ve Worker 24/12/2026'da dağıtıldı (Fable, sürüm d8b39712).

**Sunucu**
- **Sayaç silmeyle sıfırlanmaz.** Yazma, yedekleme, geri alma, taşıma ve silme aynı günlük sayaçta (`hesap_sinir`): kendiliğinden yazma 80'e, oyuncunun başlattığı yazma (çakışma seçimi, çıkıştan önceki son kayıt, geri alma) ve yedekleme 90'a, taşıma 100'e, silme 120'ye kadar. Üstteki paylar, sınırı dolan oyuncu yine çıkabilsin ve hesabını silebilsin diye.
- **Karar, silinince sayaç ne olur:** satır durur ama kimliği içermez; anahtar `kimlik + gün`ün tek yönlü özetidir, ertesi gün başka anahtar oluşur. Satır günlük temizlikte, en çok 2 gün sonra silinir. Gizlilik metninde ve silme sayfasında yazar.
- **Okuma** (`GET /hesap/kayit`): 10 dakikada en çok 60. Bellekte, Worker örneği başına sayılır (her okuma için veritabanına yazmak ücretsiz yazma sınırını yerdi); bu yüzden kesin değil, kaba bir sınırdır.
- **Yazma maliyeti:** her kayıt artık 2 satır yazar (kayıt ve sayaç). §3'teki günde ~12.500 etkin bağlı oyuncu tahmini satır yazmada ~6.250'ye iner.
- **Bağlı işareti** (`hesap_bagli`): bağlı hesabın ilk `/hesap/` isteğinde yazılır. Kaydı hiç yazılmamış bağlı hesabın ödülleri de hareketsizlikten silinmez. Hesapla birlikte silinir; silinen hesabın öbür cihazdaki eski oturumu işareti geri yazamaz.
- **Silme için yeni giriş:** bağlı hesapta belgenin `auth_time` değeri en çok 10 dakika önce olmalı, yoksa 403 `yeniden-giris`. Belge yenilenince `auth_time` değişmez, bu yüzden oyuncu yeniden Google'a gider. Misafirde şart yok.
- **Geri alma** tek işlemdir: yedek okunduktan sonra değiştiyse takas olmaz (409 `yedek`).
- **Google anahtarları:** listede olmayan `kid` gelirse anahtarlar bir kez yeniden çekilir, Worker örneği başına en sık 5 dakikada bir.
- **Köken:** üretimde yalnız `https://thorehan.github.io`. Yerel çalıştırma `docs/online-kurulum.md` → Yerelde Worker.

**Oyun**
- Hesaptan kayıt inince sayfa her yolda yenilenir: arka plandaysa öne dönünce, hesap penceresi açıksa kapanınca, koşu sürüyorsa bitince. Yenileme beklerken koşuya başlanabilen bir ara kalmadı.
- Hesaptaki kayıt telefondakinin yerine geçmeden önce yedeğin yazıldığı (200) kesinleşir; yazılamazsa telefondaki kayıt durur. Soru çıkmayan yolda da, telefonda gönderilmemiş bir şey (alınan ödül, altın, ad) varsa önce yedeğe yazılır. Bu otomatik yedek de aynı tek yuvaya gider, önceki yedeğin yerine geçer.
- Google'dan silmek için dönünce son onay penceresi çıkar. Onay 10 dakikayı geçerse yeniden Google. İstek `max_age=0` taşır; Google'ın OpenID belgesindeki parametre listesinde bu yok (23/12/2026), yok sayılabilir. Asıl denetim Firebase'in `auth_time` değeridir; Google parola sormadan hesap seçtirirse yine yeni giriş sayılır.
- Taşımayı sunucu reddederse (400) misafir hesabı silinmez, not durur; en sık saatte bir, en çok 5 kez denenir. Ret çıkışı engellemez.
- Silme yarım kalırsa "silindi" denmez; "telefondakini de sil" seçimi saklanır.
- Geri almadan önce yedeğin bu cihazda açılabildiği denenir (`GET /hesap/kayit?ozet=1&yedek=1`).
