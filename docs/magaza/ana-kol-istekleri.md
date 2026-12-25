# Ana kola istekler · uygulamaya hazır görev metni

> 24/12/2026, satırlar v0.99.169'a göre. Dal `magaza-hazirlik`; hiçbiri uygulanmadı, cihazda denenmedi. Her parça ayrı alınabilir. §5'teki metinleri Törehan onaylar.
> **Çerçeve (Törehan, 24/12/2026): Android ve iOS birlikte çıkar.** §1–9 iki platform için de geçerlidir; yalnız iOS'a özgü olanlar §10'da.
> Yeni Türkçe metinler `js/dil/en.js`'e de yazılır; karşılıkları aşağıda. Paket ayrımı her yerde aynı: `var PAKET = !!(window.KuyuPaket && window.KuyuPaket.yerel);` (web'de hep `false`).

## 1 · Reklam yükleniyor durumu (`js/screens.js`)

> **Yapıldı: v0.99.177 (Görev 80).** Aşağıdakine ek: ikinci dokunuş `video()` başında elenir; yoksa ikinci istek "yüklenemedi" dönüp bekleme penceresini "Şu an reklam yok"a çevirirdi.

**Neden:** pakette reklam hazır değilse dokunuştan sonra 8 saniyeye kadar ekranda hiçbir şey olmuyor.
**Hazır olan (bu dalda, `js/reklam.js`):** `KuyuReklam.dinle` artık `'bekle'` haberini de verir (dokunuldu, reklam henüz yok). `KuyuReklam.vazgec()` beklemeyi bırakır: sonuç `'vazgecti'` olur, geç gelen reklam kendiliğinden açılmaz. Web'deki taklit video bu haberi hiç vermez, web davranışı değişmez.

1. `:1833` satırına ekle: `, videoBekle = false`.
2. `:1855` (`if (REKLAM) REKLAM.kaydet(taklitVideo);`) altına:

```js
// pakette reklam henüz yüklenmediyse aynı pencere bekleme durumunu gösterir; reklam açılınca kapanır
if (REKLAM) REKLAM.dinle(function (t) {
  if (t === 'bekle') {
    videoHazirla(); $('videoSayac').hidden = true; $('videoBilgi').textContent = tx('Reklam yükleniyor…');
    videoBekle = true; videoAcik = { iptal: function () { REKLAM.vazgec(); } }; pencereAc('videoKatman'); $('videoVazgec').focus({ preventScroll: true });
  } else if (t === 'basla' && videoBekle) { videoBekle = false; videoAcik = null; pencereKapat('videoKatman'); }
});
```

3. `video()` içinde (`:1857`) geri çağrının ilk satırı: `var bekledi = videoBekle; if (bekledi) { videoBekle = false; videoAcik = null; }`.
4. `:1865`: `if (sonuc === 'vazgecti' && !bekledi) toast(…)`. Beklerken vazgeçen oyuncu video izlemedi; "Video yarıda kaldı" yanlış olur.

"Reklam gelmedi" yolu (`videoYok`, `:1872`) açık pencereyi olduğu gibi kullanır, ek iş yok. Vazgeç ve Android geri tuşu (`:3879`) `videoAcik.iptal` üzerinden çalışır. İkinci dokunuş iki yerde kapalı: pencere düğmeyi örter, `KuyuReklam` ikinci isteği `'yuklenemedi'` ile geri çevirir.

| Türkçe | İngilizce |
|---|---|
| `Reklam yükleniyor…` | `Loading ad…` |

**Bitti sayılır:** konsolda `KuyuReklam.dinle` geri çağrısına `'bekle'` verilince pencere sayaçsız açılır; Vazgeç ve geri kapatır, bildirim ve ödül yok; hak harcanmaz. 360×640 ve 375×667'de bakılır.

## 2 · Ayar satırları (pakette)

> **Yapıldı: v0.99.177 (Görev 80).** "Gizlilik seçenekleri" düğmesi `index.html`'de değil, yalnız pakette kodla eklenir: web'de sayfa birebir aynı kalır.

**a) Tam ekran gizlenir.** `js/screens.js:3813`, `if (!canFull) {` bloğundan sonra:

```js
if (window.KuyuPaket && window.KuyuPaket.yerel) $('tamEkranSatir').hidden = true; // uygulama zaten tam ekran
```

Yeni görünüş (`?takim=1`) kendiliğinden uyar: `js/takim.js:232` satırı `tamEkranSatir`'a bakar. Bu, §3'teki "Bu tarayıcıda…" yazısını da kaldırır.

**b) Gizlilik seçenekleri.** Google, rıza formu gereken bölgelerde kararı değiştirme yolu ister.
- `index.html:450` altına: `<button type="button" class="ay-git" id="reklamGizlilikBtn" hidden>Gizlilik seçenekleri</button>`
- `js/screens.js`, Ayarlar her açılışında (`openSettings`):

```js
if (PAKET && REKLAM) REKLAM.gizlilikSecenekleriGerekli().then(function (g) { $('reklamGizlilikBtn').hidden = !g; }, function () {});
```

- Bir kez bağlanır: `$('reklamGizlilikBtn').addEventListener('click', function () { REKLAM.gizlilikSecenekleri().catch(function () { toast('Şu an açılamadı. Biraz sonra yine dene.'); }); });`
- `js/takim.js:216`: düğme `gizlilikBtn` gibi son öbeğe taşınır, sınıfı `tk-satir` olur; taşınmazsa eski listede gizli kalır.

| Türkçe | İngilizce |
|---|---|
| `Gizlilik seçenekleri` | `Privacy options` |
| `Şu an açılamadı. Biraz sonra yine dene.` | `Couldn't open right now. Try again in a bit.` |

> **24/12/2026 kararı:** giriş ilk sürümde açık. Yerel giriş ([giris-paket.md](giris-paket.md)) yazılınca aşağıdaki geçici `VERI` yoluna gerek kalmaz: `ACIK` pakette de açılır, misafirin silme düğmesi kendiliğinden görünür. Bu parça yalnız giriş bitmeden çıkacak **deneme paketi** için geçerlidir.

**c) "Çevrimiçi verilerimi sil" giriş kapalıyken de görünür.** Bugün `js/hesap.js:332` pakette `ACIK`'i kapatıyor, `js/hesap-ekran.js:7` de o yüzden hiç başlamıyor. Google ile bağlama kapalı kalmalı, yalnız misafirin silme düğmesi açılmalı.
- `js/hesap.js:332–333`:

```js
var G = root.KuyuGorunum || {}, PAKET = !!(root.KuyuPaket && root.KuyuPaket.yerel),
  TEMEL = !!(!G.kanca && !(root.KuyuPilot && root.KuyuPilot.ACIK) && root.KuyuOnline && root.KuyuOnline.ic),
  ACIK = TEMEL && !!G.giris && !PAKET, VERI = TEMEL && PAKET; // VERI: yalnız misafirin çevrimiçi verisini silme
root.KuyuHesap = { ACIK: ACIK, VERI: VERI }; if (!ACIK && !VERI) return;
```

- `js/hesap-ekran.js:7`: `!H.ACIK` yerine `!(H.ACIK || H.VERI)`.
- `:126` (Ayarlar'daki Bağla/Yönet düğmesi) ve `:128` (giriş ekranındaki Google) yalnız `H.ACIK` iken çalışır.
- `satir()` (`:129`) başına: `if (!H.ACIK) { var v = H.hal(); $('hesapVeriBtn').textContent = tx('Çevrimiçi verilerimi sil'); $('hesapVeriBtn').hidden = !v.oturum; return; }`
- `:135`ten (`// eşitleme anları`) önce, `H.ACIK` değilse yalnız geri tuşu ve silme sonrası bildirim kurulur:

```js
if (!H.ACIK) {
  window.KuyuHesapEkran = { geri: function () { if (!hal || !P.acik('hesapKatman')) return false; if (geriF) geriF(); return true; }, google: function () { return false; }, satir: satir, ac: function () {}, ekran: function (id) { if (id === 'ekAna') mesajBak(); }, an: satir };
  satir(); return;
}
```

- Hesap penceresinin biçimi `css/arayuz.css`'te, hep yüklü; CSS işi yok.
- Metinler ve sunucu ucu (`POST /hesap/sil`) hazır, yeni çeviri yok. Test: `node tools/hesap-istemci-test.js`; pakette giriş kapalıyken `KuyuHesap.ACIK` false kaldığı denetlenir.
- İlk silmeden sonra ilerleme telefonda kalır; paketteki kayıt kopyası da silinmez (çevrimiçi veri değil).

## 3 · Pakette görünmemesi gereken yazılar

> **Yapıldı: v0.99.177 (Görev 80).** Yalnız pakette: yedek ve titreşim metinleri web'de eskisi gibi. Ek olarak sürüm satırındaki "prototip" pakette yazmaz. Kalanlar: satın alma düğmesi ve şerit (pass kolu), yerel girişin metinleri, "sayfayı yenile" diyen sürüm uyarıları (`js/dil/en.js`'te "sayfayı yenilesin", "Sayfayı yenileyince açılır"), ayarlardaki "Kişisel veri, reklam takibi yok" cümlesi (AdMob'lu sürümden önce yeniden bakılır).

| Yer | Bugün | Yapılacak |
|---|---|---|
| `index.html:630` `#passKilitAl` | "Mağaza sürümünde" (kapalı düğme) | Pakette satın alma düğmesi olur (pass kolu yazar). Satın alma hazır olmadan çıkan deneme paketinde gizlenir |
| `js/screens.js:939` | "Sezon kartı (ücretli şerit) mağaza sürümünde gelecek." | Pakette satın alma ekranı açılır. Yalnız deneme paketinde: "Sezon kartı henüz satışta değil." |
| `js/screens.js:936` ücretli şerit | Kilitli ödüller görünür | **Karar (24/12/2026):** şerit ilk sürümde açık ve satılıyor. Satın alma yetişmezse şerit gizlenir; satılmayan ürünü göstermek incelemede "tamamlanmamış özellik" sayılabilir |
| `js/pass.js` `UCRETLI`, 10. basamak | Rastgele kutu | **Karar (Törehan, 24/12/2026):** sabit ödül olur; pass kolu uyguluyor |
| `index.html:516`, `js/screens.js:1834` | "Deneme sürümünde reklam yok; …" | Pakette görünmemeli. `VIDEO_BILGI = PAKET ? '' : '…'` ve açılışta `if (PAKET) $('videoBilgi').textContent = '';` |
| `index.html:431`, `js/takim.js:177`, `js/dil/en.js:145` | "… ya da tarayıcı verisi silinince geri yükle." | Web'de de doğru tek metin: "İlerleme bu cihazda durur. Kodu sakla; telefon değiştirince ya da oyun silinince geri yükle." Üç yer birlikte değişir |
| `index.html:422`, `js/screens.js:3816` | "Tarayıcı çubukları…", "Bu tarayıcıda tam ekran yok…" | §2a satırı gizleyince görünmez |
| `js/hesap-ekran.js:49` | "Bu tarayıcı hesaptaki kaydı açamıyor…" | Pakette giriş kapalıyken çıkmaz; yerel giriş yazılırken değişir |
| `js/screens.js:414` | "{s} ile giriş yakında…" | Düğmeler v0.99.139'dan beri gizli; paket ekranında bakılır |
| `js/screens.js:758`, `:1057` | "Canlı: yakında", "Ranked: yakında" | Yalnız sunucu özelliği tanımıyorsa çıkar. Pakette yazı yerine öğe gizlensin: `yrb.hidden = yrb.hidden \|\| (PAKET && d === 'yok')`; `:1057`'de `if (PAKET && !var_ && !(k > 0)) { r.hidden = true; return; }` |
| `index.html:415` | "… kısa titreşim (Android)" | iOS'ta da titreşim var: "(Android)" silinir; `js/dil/en.js:124` ile birlikte |

| Türkçe | İngilizce |
|---|---|
| `Sezon kartı henüz satışta değil.` | `The season card isn't on sale yet.` |
| `İlerleme bu cihazda durur. Kodu sakla; telefon değiştirince ya da oyun silinince geri yükle.` | `Progress stays on this device. Keep the code; restore it if you change phones or the game is deleted.` |
| `Tutunurken ve ateşböceği alınca kısa titreşim` | `Short buzz when you grab and collect fireflies` |

## 4 · Oyun dosyasında gerekmeyenler

- **Kayıt kopyası** bütünüyle `js/paket.js`'te. `KuyuGame.kayitKilit` zaten var; yeni kanca istenmiyor. Tek koşul: `kuyu.v2` anahtarı ya da `kayitKilit` adı değişirse `tools/paket-denetle.js` hata verir, iki yer birlikte değişmeli.
- İsteğe bağlı: `js/game.js:4763`'teki "Devam?" video teklifi normal oyunda kullanılmıyor (devam hakkı v0.64'te kalktı). Silinmedi (Görev 79): `?kural=sarkit` deneme modunda hâlâ çıkabiliyor; o mod kalkınca birlikte silinir.

## 5 · `privacy.html` önerileri (Törehan onaylar)

> **7 ve 8 v0.99.190'da yayımlandı (Görev 91),** son hâli `privacy.html`'de: metinler sunucunun gerçek tablolarına göre yeniden yazıldı, aşağıdakilerden farklıdır. 6 ve 9 (paketteki kayıt kopyası, Android yedeği) mağaza sürümüyle, reklam cümleleri gerçek reklamla gelir ([taslak](gizlilik-reklamli-taslak.md)).

**İlk beşi v0.99.176'da yayımlandı (Görev 79).** Metinleri kodla karşılaştırılıp düzeltildi: (1) koda katılmak ve maç aramak hesap açmaz; (2) IP'den birden çok kısa ömürlü özet üretilir; (4) sayaçlar sonraki istekte ya da günlük temizlikte silinir, en geç bir gün kadar. Yayımlanan metin `privacy.html`'dedir. 6–9 yayın öncesi listesinde. Yayınlandığı gün `:43`'teki iki yürürlük tarihi de değişir.

**1. Anonim hesap ne zaman açılıyor (§2).** `:54` ve `:104`'ün ilk cümlesinin yerine:
> EN: The game creates an anonymous account with Google Firebase Authentication the first time it contacts our server. While "Anonymous statistics" is on, this happens the first time you open the game with an internet connection; if you turn it off, it happens only when you use an online feature.

> TR: Oyun, sunucumuza ilk kez bağlandığında Google Firebase Authentication ile anonim bir hesap açar. "Anonim istatistik" açıkken bu, oyunu internet varken ilk açışında olur; kapatırsan yalnız çevrim içi bir özelliği kullandığında olur.

**2. IP adresi (§2 sonuna yeni paragraf, `:56` ve `:106`'dan sonra).**
> EN: Like any internet service, Google Firebase and Cloudflare see your IP address when the game connects to them. We do not store your IP address in our own database; the only thing we derive from it is the short-lived one-way hash described in section 4. Google and Cloudflare may keep their own technical logs for a limited time under their own privacy terms.

> TR: Her internet hizmetinde olduğu gibi, oyun bağlandığında Google Firebase ve Cloudflare IP adresini görür. IP adresini kendi veritabanımızda saklamayız; ondan yalnız 4. bölümde anlatılan kısa ömürlü, tek yönlü özeti üretiriz. Google ve Cloudflare kendi teknik kayıtlarını kendi gizlilik koşullarına göre sınırlı bir süre tutabilir.

**3. Son gönderim zamanı (§3 paragrafının sonuna, `:59` ve `:109`).**
> EN: To limit how often data can be sent, the server also stores the time of your last score and your last statistics message with your anonymous user ID; these are deleted after 60 days without a new one.

> TR: Çok sık gönderimi önlemek için sunucu, son puanının ve son istatistik gönderiminin zamanını da anonim kullanıcı kimliğinle saklar; 60 gün boyunca yenisi gelmezse bunlar silinir.

**4. Oda sayacı (§4 ilk paragrafı, "the server counts wrong codes…" cümlesinin yerine, `:62` ve Türkçe karşılığı `:112`).**
> EN: To stop people from guessing room codes, the server counts wrong codes and new rooms in 10-minute windows. New rooms are counted with your anonymous user ID. Wrong codes are counted only with a one-way hash of your IP address mixed with the time window, never the address itself. These counters are deleted automatically, usually within 20 minutes.

> TR: Oda kodlarının tahmin edilmesini önlemek için sunucu yanlış kodları ve yeni odaları 10 dakikalık dilimlerle sayar. Yeni odalar anonim kullanıcı kimliğinle sayılır. Yanlış kodlar yalnız IP adresinin zaman dilimiyle karıştırılmış tek yönlü özetiyle sayılır, adresin kendisi yazılmaz. Bu sayaçlar genellikle 20 dakika içinde kendiliğinden silinir.

**5. Hesap işareti (§2 "Google'a bağlama" paragrafının sonuna, `:56` ve `:106`).**
> EN: The server also stores a mark that your user ID is linked to Google and the time it first saw this, so that your race rewards are not deleted for inactivity. The mark is deleted when you delete your account.

> TR: Sunucu, kullanıcı kimliğinin Google'a bağlı olduğunu ve bunu ilk gördüğü zamanı da saklar; böylece yarış ödüllerin hareketsizlikten silinmez. Hesabını sildiğinde bu işaret de silinir.

**6. Paketteki kayıt kopyası (§1 sonuna, yalnız mağaza sürümüyle; `:51` ve `:101`).**
> EN: In the app version, a second copy of your progress is kept in the app's own storage, so that it is not lost if the phone clears temporary data. Uninstalling the app or clearing its data deletes both copies from the device. On iPhone, this copy may be included in your own device backup.

> TR: Uygulama sürümünde ilerlemenin ikinci bir kopyası uygulamanın kendi deposunda tutulur; telefon geçici verileri silerse ilerlemen kaybolmaz. Uygulamayı kaldırman ya da verilerini silmen iki kopyayı da cihazdan siler. iPhone'da bu kopya kendi cihaz yedeğine girebilir.

**7. Uygulamada Google ve Apple ile giriş (§2 "Google'a bağlama" paragrafından sonra; paketten önce yayımlanır).** Eklenti denenip hangi alanların geldiği görülünce son hâli verilir.
> EN: **In the app version**, you link with your phone's own Google window or, on iPhone, with Sign in with Apple. The sign-in confirmation we receive may contain your email address and, for Google, your name and the address of your profile photo. It is passed to Firebase to recognize you. We ask Firebase to remove your name and photo right after linking; your email address may remain in your Firebase account until you delete it. We do not store any of these on our own server, show them in the game or use them for advertising. With Apple you can choose to hide your email address. When you delete your account, we also ask Apple to end the connection.

> TR: **Uygulama sürümünde** telefonunun kendi Google penceresiyle, iPhone'da ayrıca Apple ile giriş yaparak bağlanırsın. Bize gelen giriş onayında e-posta adresin, Google'da ayrıca adın ve profil fotoğrafının adresi bulunabilir. Bu onay seni tanımak için Firebase'e iletilir. Bağladıktan hemen sonra Firebase'den adını ve fotoğrafını kaldırmasını isteriz; e-posta adresin, hesabını silene kadar Firebase hesabında kalabilir. Bunların hiçbirini kendi sunucumuzda saklamayız, oyunda göstermeyiz, reklam için kullanmayız. Apple'da e-posta adresini gizlemeyi seçebilirsin. Hesabını sildiğinde Apple'dan da bağlantıyı bitirmesini isteriz.

**8. Satın alma (yeni bölüm, yalnız mağaza sürümüyle).** Saklama süresi ve sunucudaki alanlar pass kolunun tasarımına göre doldurulur ⚠.
> EN: **Purchases.** The optional season pass is sold through Google Play or the App Store. They process your payment; we never receive your card or bank details. To give you the pass and keep it active, we receive and store a purchase record: the product, its status and end date, and a purchase identifier, linked to your user ID. We keep it [PERIOD]. Deleting your game account does not cancel a subscription: cancel it in Google Play or in your Apple account settings.

> TR: **Satın almalar.** İsteğe bağlı aylık pass Google Play ya da App Store üzerinden satılır. Ödemeni onlar işler; kart ya da banka bilgin bize hiç gelmez. Pass'i verip açık tutabilmek için bir satın alma kaydı alır ve saklarız: ürün, durumu, bitiş tarihi ve kullanıcı kimliğine bağlı bir satın alma numarası. Bunu [SÜRE] saklarız. Oyun hesabını silmek aboneliği iptal etmez: aboneliği Google Play'den ya da Apple hesabı ayarlarından iptal et.

**9. Android yedeği (§1'e, 6. önerinin son cümlesinin yerine; yedek açılmadan önce yayımlanır).**
> EN: If device backup is turned on, your phone's own backup (Google on Android, Apple on iPhone) may include your progress. That backup belongs to your Google or Apple account; we cannot see it.

> TR: Cihaz yedeklemesi açıksa telefonunun kendi yedeği (Android'de Google, iPhone'da Apple) ilerlemeni içerebilir. Bu yedek senin Google ya da Apple hesabındadır; biz göremeyiz.

Reklam metni (§7–8) ayrı: [gizlilik-reklamli-taslak.md](gizlilik-reklamli-taslak.md).

## 6 · Sıralamadaki adı bildirme ve gizleme

> **v0.99.178 (Görev 81):** en sade hâli; **v0.99.181'de herkese açıldı**, göç 009 uygulandı. Yalnız Sıralama; oda, canlı maç ve süzgecin yeni dilleri yok. Güncel hâl: [ad-bildirme.md](../ad-bildirme.md).

**Karar (Törehan, 24/12/2026):** ilk sürümden önce küçük bir çözüm. **Neden:** oyuncunun yazdığı ad başkalarına görünüyor: sıralamada, koşu sonundaki skor tablosunda, odada ve canlı maçta.

**Mağazalar ne istiyor** (24/12/2026'da okundu)

| | Play ([kullanıcı içeriği](https://support.google.com/googleplay/android-developer/answer/9876937)) | Apple ([1.2](https://developer.apple.com/app-store/review/guidelines/)) |
|---|---|---|
| Kural kabulü | İçerik yazılmadan önce | — |
| Süzme | Sürekli denetim | Süzme yöntemi |
| Uygulama içi bildirme | Var olmalı, gereği yapılmalı | Var olmalı, zamanında yanıt |
| Engelleme | Uygulama içinde | Var olmalı |
| İletişim adresi | — | Yayımlanmış olmalı |

⚑ Yalnız takma adın bu kapsama girip girmediğini iki mağaza da açıkça yazmıyor; kapsamdaymış gibi davranıyoruz.

| Seçenek | Ne yapar | Şartı karşılar mı | Sunucu | İstemci |
|---|---|---|---|---|
| A · Yalnız cihazda gizle | Satıra dokun → "Gizle"; ad bu telefonda "Tırmanıcı" görünür | **Hayır**: bildirme yok | Yok | Küçük |
| B · Yalnız sunucu | Sözcük listesi büyür, stüdyo adı elle gizler | **Hayır**: oyuncu bildiremiyor, engelleyemiyor | Küçük | Yok |
| **C · Bildir + gizle + stüdyo gizlemesi (öneri)** | A ve B birlikte, üstüne "Adı bildir" ve tek cümlelik kural | **Evet**, bizim okumamıza göre ⚑ | Orta: 1 uç, 2 tablo | Orta: 1 pencere, 4 yer |

**C'nin tarifi**

1. **Satır kimliği.** Bugün `tablo()` (`sunucu/src/index.js:58`) yalnız `ad, puan, metre` döndürüyor; hangi satırın bildirildiği bilinemiyor. Her satıra kısa, tek yönlü bir `kim` eklenir: kullanıcı kimliğinin sunucu gizlisiyle özeti. Kimliğin kendisi verilmez. (v0.99.181: özet tahtaya göre değişir, oyuncu izlenemez; gizleme sonraki tabloda adla sürer.) Eski istemci yeni alanı görmezden gelir.
2. **`POST /ad/bildir` `{ tahta, kim }`.** Kimlik belgesi zorunlu, hız sınırı `gonderim` kalıbıyla. Sunucu adı kendi tablosundan okur, istemciden ad almaz.
3. **Göç 008:** `ad_bildirim (hedef, bildiren, ad, zaman)`, `(hedef, bildiren)` tekil; `ad_gizli (uid, zaman)`. Bildirimler günlük temizlikte 60 günde silinir. Hesap silme iki tablodan da siler.
4. **Kendiliğinden gizleme yok.** Eşik konursa birkaç kişi birleşip temiz bir adı gizletebilir. Stüdyo bakar, `ad_gizli`'ye yazar; `skor()`, oda ve canlı maç bu kimliğin adını "Tırmanıcı" yapar. Elle bakma sıklığı: günde bir, `wrangler` sorgusuyla. Yeni bildirimde kimse uyarılmaz ⚑.
5. **İstemci.** Sıralamada (liste ve podyum) başka gerçek oyuncunun satırına dokununca küçük pencere: "Adı bildir", "Bu oyuncuyu gizle". Kendi satırında ve yapay satırda açılmaz. Aynı iki düğme canlı maç ve oda sonuç kartında. Gizlenenler cihazda (`save.gizli`, en çok 200); Ayarlar'da "Gizlenen oyuncuları göster" hepsini geri açar.
6. **Tek cümlelik kural** ad kutusunun altında, `index.html:426` ve ilk ad sorulan yerde.
7. **Süzgeç** (`sunucu/src/ad.js`) seçilen ülkelerin dillerine göre genişler; bugün yalnız Türkçe ve İngilizce.

| Türkçe | İngilizce |
|---|---|
| `Adı bildir` | `Report name` |
| `Bu oyuncuyu gizle` | `Hide this player` |
| `Bildirdin. Teşekkürler, bakacağız.` | `Reported. Thanks, we'll take a look.` |
| `Gizlenen oyuncuları göster` | `Show hidden players` |
| `Adın sıralamada ve maçlarda görünür. Hakaret, nefret ya da başkasının adı olmasın; uygunsuz adları gizleriz.` | `Your name is visible on leaderboards and in matches. No insults, hate or impersonation; we hide names that break this.` |

- **İş yükü (tahmin):** sunucu yarım oturum, istemci yarım oturum, dağıtım ve göç. Geri dönüş: istemci düğmesi kapatılır, yeni tablolar zararsız durur.
- **Gizlilik:** bildirim kaydı yeni veri. `privacy.html` §3'e bir cümle ve formlara bir bakış gerekir; metin tablo kesinleşince yazılır.
- **Test:** kendi adını bildirme reddi, aynı kişinin ikinci bildirimi tek satır, gizli adın dört yerde görünmemesi, hesap silmede temizlik.

## 7 · "Yapay" işaretinin eksikleri

> **v0.99.179 (Görev 82):** tablodaki eksikler kapandı, herkese açık. Ranked düğmesinde ve Yarışma şeridinde "rakip yapay"; senin sıranda "yapaylar dahil"; koşu sonunda Haftalık için sıra yerine en iyi puan (gerçek oyuncu 20'yi geçince sıra geri gelir); İngilizcede tek sözcük "bot"; işaretler en az 12 px. Sıradan aramada değişiklik yok.

**Karar (Törehan, 24/12/2026):** yapay rakipler kalır, işaret görünür olur. Koddan okundu, ekranda denenmedi.

| Yer | Bugün | Durum |
|---|---|---|
| Haftalık sıralama, liste | Adın yanında "yapay" (`js/screens.js:1535`) | ✅ |
| Haftalık sıralama, ilk üç | Puanın altında "yapay" (`:1546`) | ✅ |
| Haftalık sıralama, üst satır | "{n} oyuncu (+{n} yapay)" (`:1628`) | ✅ |
| Kapışma ve Ranked: bulundu, maç kartı, oyun içi, sonuç | "yapay" (`js/game.js:3677`, `:3738`, `:4087`, `:4166`) | ✅ |
| Günlük sıralama | Yapay rakip yok | — |
| **"Senin sıran" satırı** (`:1583` `benCiz`) | Sıra yapaylar dahil sayılıyor, söylenmiyor | ❌ |
| **Koşu sonundaki skor tablosu** (`js/game.js:4927`) | Yalnız gerçek oyuncular; Haftalık'ta aynı koşu burada "2.", Sıralama'da "9." olabilir | ❌ |
| **Ranked girişi** (`js/screens.js:705–713`) | 10 altın isteniyor, "kazanan {k} alır" yazıyor; rakibin yapay olduğu **ödemeden önce** yazmıyor | ❌ en önemlisi |
| **Sıradan arama** | 15 sn'de oyuncu bulunmazsa yapay rakibe düşüyor; işaret "Rakip bulundu"da yalnız 0,7 sn, sonra kartta | ⚠ yeterli olabilir |
| **Eski görünüşte işaret** (`css/arayuz.css:1525–1526`) | 10 px ve satır %72 soluk: okunması zor. Yeni görünüşte 12 px | ⚠ yeni görünüş açılınca çözülür |
| **İngilizce** (`js/dil/en.js:312`, `:1295`) | Listede "simulated", satırda "bot": aynı şeye iki ad | ❌ |

**Yapılacak:**
1. Ranked kartında, altının yanında: "Rakip yapay" / "Bot opponent". Tırmanma Ranked'i gerçek oyuncuyla açılırsa o modda yazmaz. Ranked'e altınla giriş kararı bu satırı etkilemez.
2. `benCiz`: yapay satır varsa sıranın yanında "yapaylar dahil" / "incl. bots"; ekran okuyucu metnine de eklenir.
3. Koşu sonunda Haftalık için sıra yerine yalnız puan ve "Tam tablo ›"; ya da aynı `yapayRakip` listesi kullanılır. Öneri birincisi: daha az iş, çelişki kalmaz.
4. İngilizcede tek sözcük: "bot". `'(+{n} yapay)': '(+{n} bots)'`.

## 8 · Mağaza simgesi, yeni aileden

**Karar (Törehan, 24/12/2026):** simge "C · Kuyudan" ailesine uyar, görsel çekiminden önce biter. Çizimi ana kol yapar, üç taslaktan birini Törehan seçer.

> **v0.99.182 (Görev 83):** üç taslak çizildi, seçim Törehan'da: `vitrin/magaza-simge.html`. A · Asılı Çıra (bugünkünün yenisi), B · Kuyunun ağzı (öneri), C · Kancadaki kor. Fable'ın isteğiyle üçünde de Çıra var; aşağıdaki tarifler ilk hâldir. Çizimler `vitrin/magaza-simge.js`'te zemin ve şekil diye iki katman; mağaza ve Android dosyaları seçimden sonra üretilir.

> **v0.99.185 (Görev 86): bitti.** Törehan B · Kuyunun ağzı'nı seçti (25/12/2026). İki mağaza dosyası, Android'in üç katmanı (zemin, şekil, tek renk), eski Android simgeleri ve web simgeleri `tools/simge.py` ile tek çizimden çıkıyor. Boylar: `vitrin/simge/magaza-b-boylar.png`. Aşağısı ilk hâlin kaydıdır; `tools/magaza-simge.py` kalktı.

**Aile dili:** halka, kanca, ip, düğüm, tahta; koyu kontur; krem, bakır, kor (renkler `js/ikon.js` → `CT`).

| Taslak | Tarif | Artısı | Riski |
|---|---|---|---|
| **1 · Kanca ve halka (öneri)** | Koyu kuyu zemini, ortada kalın bakır halka, halkaya takılı krem kanca, kancanın ucunda kor renkli tek ışık. İp yukarıdan gelir | Oyunun tek hareketini anlatır, 48 px'te okunur, adla uyumlu, tek renge kolay iner | Karakter yok; avcılık uygulaması sanılmasın diye halka büyük tutulur |
| 2 · Asılı Çıra | Halkadan sarkan Çıra, kolu yukarıda, yüzü bize dönük; arkada sıcak ışık | En sıcak ve akılda kalan | Çizgi film yüzü sayfayı çocuklara yönelik gösterebilir ([metinler.md](metinler.md) §6) |
| 3 · Kuyunun ağzı | Aşağıdan yukarı bakış: taş çember, tepede ışık, ışığın önünde kanca silueti | Hikâyeyi anlatır | Küçük boyda çember ile halka karışabilir |

**Kurallar** (24/12/2026)

| | Play | Android başlatıcı | App Store |
|---|---|---|---|
| Boyut | 512×512, 32 bit PNG, sRGB, en çok 1024 KB | İki katman, 108×108 dp | 1024×1024 |
| Şekil | Tam kare; köşeyi ve gölgeyi Play ekler | Maskeyi telefon seçer | Tam kare; köşeyi sistem keser |
| Güvenli alan | Ana öğe ortada, kenara yaslanmaz | Ortadaki 66×66 dp | Ana öğe ortada |
| Saydamlık | Önerilmiyor; zemin dolu | Ön katman saydam, arka katman dolu | Zemin dolu |
| Olmaz | Sıralama, fiyat, program yazısı | — | Yazı, ince çizgi, eklenmiş parıltı ve gölge |
| Ek | — | Tek renk (tema) katmanı | Katmanlı dosya önerilir; koyu ve renkli görünümler |

Kaynak: [Play](https://developer.android.com/distribute/google-play/resources/icon-design-specifications) · [Android](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive) · [Apple](https://developer.apple.com/design/human-interface-guidelines/app-icons).

**Bugünküyle fark:**
- Zemin ve şekil tek resim. Yeni çizimde `tools/simge.py` → `draw` **zemin** ve **şekil** diye ikiye ayrılır; Android ve Apple katmanları buradan çıkar.
- Tek renk Android katmanı yok; şekil katmanından üretilir.
- `tools/magaza-simge.py` `simge.py`'yi metin olarak bölüyor (`\nfor name, size, mask in`); bu satır değişirse betik durur.
- `simge.py` web simgelerini de yeniler (`assets/icons/`), yani yüklü web oyununun simgesi de değişir. İstenmiyorsa ayrı çıktı verilir.

**Bitti sayılır:** üç taslak yan yana 512, 96, 48 ve 24 px'te, daire ve yuvarlak kare maskede, açık ve koyu zeminde gösterilir; seçilen, iki mağaza dosyası ve Android simgeleriyle çıkar.

## 9 · İlk ülkeler: aday liste

**Karar (Törehan, 24/12/2026):** Türkiye ve birkaç ülke; ABD ve Brezilya yaş yasalarından sonra. **Liste seçilmedi, seçim Törehan'ın.** Kod işi yok; seçim Play Console ve App Store Connect'te yapılır. Aşağıdakiler hukuki ya da vergi görüşü değildir.

| Sıra | Ülke | Dil | Yaş kuralı | Satıştaki vergi (Play) | Neden, neye bakılmalı |
|---|---|---|---|---|---|
| 1 | **Türkiye** | Türkçe | 5651 Ek Madde 5, aşağıda | Google gönderiyor; Türkiye'deki geliştiricinin kendi beyanı mali müşavir sorusu ⚑ | Ana pazar |
| 2 | **Yeni Zelanda** | İngilizce | Play tablosunda özel şart yok; ülke kuralı ⚠ | Google gönderiyor | Küçük, İngilizce; oyunu sessizce ölçmek için uygun |
| 3 | **Kanada** | İngilizce, Fransızca | Play tablosunda özel şart yok; ülke kuralı ⚠ | Google gönderiyor | Oyuncu sayısı daha yüksek. Quebec'in Fransızca kuralı oyuna uygulanır mı ⚠ bakılmalı |
| 4 | **İrlanda** | İngilizce | 18+ kısıtı bizi etkilemiyor | Google gönderiyor (AB) | AB'ye ilk adım: rıza formu zorunlu, mağazada satıcının adresi ve telefonu görünür |
| 5 | Almanya | Almanca yok; Türkçe konuşan kitle | Aynı; derece USK | Google gönderiyor (AB) | İrlanda'dan sonra ek iş az |
| 6 | İngiltere | İngilizce | Aynı; çevrim içi güvenlik kuralları ⚠ | Google gönderiyor | Büyük pazar; oyuncu adları nedeniyle §6 bittikten sonra |
| 7 | Azerbaycan | Türkçeye yakın | ⚠ | Play'in vergi sayfasında ayrı bölümü yok ⚠ | Play'de fiyat dolar üzerinden |
| Sonra | ABD, Brezilya, Avustralya, Güney Kore | | ABD: Teksas yürürlükte, Kaliforniya Ocak 2027. Brezilya Ocak 2027. Avustralya ve Kore'nin kendi derece kuralları var | | Karar gereği ya da ek iş yüzünden bekler. Play ABD'yi eyalet eyalet kapatmaya izin vermiyor |

**Öneri:** ilk sürüm **Türkiye + Yeni Zelanda + Kanada**. Üçünde de yeni çeviri gerekmiyor, AB'nin satıcı bilgisi şartı doğmuyor. Rıza formu, kapalı denemede sorun çıkarmazsa ilk güncellemede İrlanda ve Almanya açılır.

**Türkiye'nin yeni kuralı.** 5651 sayılı Kanuna eklenen Ek Madde 5, 1 Mayıs 2026'da yayımlandı, altı ay sonra yürürlüğe girdi ([Kanun](https://www.mevzuat.gov.tr/mevzuatmetin/1.5.5651.pdf), [Resmî Gazete](https://www.resmigazete.gov.tr/eskiler/2026/05/20260501-1.htm)). Yükümlülükler **oyun platformuna** yazılmış: derecesiz oyunu ancak en yüksek yaşla sunabilir, ebeveyn denetimi sağlar.
- Bize düşen pratik iş: mağazanın yaş anketini eksiksiz doldurmak. Derecesiz oyun en yüksek yaşla görünür.
- ⚑ "Oyun platformu" tanımı geniş: oyunun indirilmesi ve oynanması için altyapı sunanı da sayıyor. Kendi web sitemizde oynatmanın kapsama girip girmediği hukukçu sorusu.
- ⚠ Derecelendirmenin ayrıntısı yönetmeliğe bırakılmış; yayımlandığını doğrulayamadık. Çıkıştan önce yeniden bakılır.

Kaynak: [Play yaş tablosu](https://developer.android.com/distribute/age-appropriate-experiences/regional-protections) · [Play vergi](https://support.google.com/googleplay/android-developer/answer/138000).

## 10 · iOS'a özgü işler (iki platform birlikte)

> **v0.99.177 (Görev 80):** a ve c yapıldı (a: 375×667, 402×874, 440×956'da ana ekran ve koşu, boşluklar tarayıcıya verilerek; cihazda bakılmadı). e: §3 ile tamam. b, d, f derleme ve cihaz bekliyor.

Koddan okundu; iPhone'da hiçbiri denenmedi. Platform ayrımı tek yerden: `var IOS = PAKET && window.KuyuPaket.platform === 'ios';`. Web'de hep `false`.

**Hazır olan, iş gerektirmeyen:** iPhone kökeni `capacitor://hoook.localhost` ayarda ve sunucu listesinde ([paket.md](paket.md) §5); servis çalışanı pakette kapalı; titreşim eklentiyle; dış bağlantılar sistem tarayıcısında; geri tuşu iPhone'da yok, her pencerenin görünen bir kapatma yolu olmalı.

| # | Konu | Bugün | Yapılacak | Derleme gerekir mi |
|---|---|---|---|---|
| a | Güvenli alanlar | `viewport-fit=cover` ve 60'tan fazla `env(safe-area-inset-*)` var; en küçük ve çentikli boy cihazda görülmedi | 375×667 (çentiksiz) ve 402×874, 440×956 (üstte ada, altta çizgi) boylarında: puan, duraklatma, alt menü, sonuç düğmeleri. Tarayıcıda `env()` sıfırdır; üst 59, alt 34 px elle verilip bakılır ⚠ | Hayır; son bakış simülatörde |
| b | Alt kenardan kaydırma | Koşuda ekranın tamamı dokunma alanı; en alttaki dokunuş iPhone'un ana ekran hareketine karışabilir | Alt 34 px'te dokunuşun geciktiğine ya da oyundan çıkardığına cihazda bakılır. Karışıyorsa kenar hareketi ikinci kaydırmaya ertelenir (iOS tarafında ayar) ⚠ | Evet |
| c | Ses kesintisi | `js/game.js:231` yalnız `suspended` iken sesi açıyor. iOS'ta arama ya da Siri sonrası durum `interrupted` olabilir | Koşul `audio.state !== 'running' && audio.state !== 'closed'` olur; davranış web'de değişmez | Hayır |
| d | Sessiz anahtarı | Bilinmiyor | Telefon sessizdeyken oyun sesi çıkıyor mu, başka uygulamanın müziğini kesiyor mu cihazda bakılır; istenen: sessizde sus, müziği kesme ⚠ | Evet |
| e | Yazılarda platform adı | "(Android)" titreşim satırında (`index.html:415`), "Ana Ekrana Ekle" (`js/screens.js:3816`) | §3'teki düzeltmeler yeter. App Store sürümünde "Android" ve "Google Play" yazısı görünmemeli (inceleme kuralı 2.3.10 başka platform adını istemiyor); "Google ile bağla" kalır | Hayır |
| f | Klavye | Ad, yedek kodu ve oda kodu kutuları | Klavye açılınca kutu görünür kalıyor mu, sayfa kapanınca yerine dönüyor mu | Evet |

### Apple ile giriş düğmesi

Kurallar ([Apple](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple), [App Store 4.8](https://developer.apple.com/app-store/review/guidelines/), 24/12/2026):

| Kural | Bizde ne demek |
|---|---|
| Öbür giriş düğmelerinden küçük olmaz, görmek için kaydırılmaz | Google ile **aynı boy ve genişlik**; 360×640'ta ikisi de ekranda. Öneri: iPhone'da Apple üstte |
| En az 140×30 pt; çevresinde yüksekliğin 1/10'u boşluk | Bizim 48 px düğme yeter; araya en az 8 px |
| Yalnız siyah, beyaz ya da siyah çerçeveli beyaz | Koyu zeminde **beyaz**. Krem, bakır, sert gölge ve kalın kontur bu düğmede yok |
| Köşe yarıçapı serbest | Öbür düğmelerle aynı |
| Yazı: "Sign in with Apple", "Sign up with Apple" ya da "Continue with Apple" | Girişte "Apple ile devam et" / "Continue with Apple"; iki ekranda aynı kalıp ⚠ Türkçe karşılık Apple'ın kendi düğmesinden doğrulanır |
| Logo Apple'ın dosyasından, değiştirilmeden | Kendi çizimimiz ve simge ailesi kullanılmaz |
| Özel düğmeyi inceleme ayrıca değerlendirir | Standart görünüşe yakın durulur |

Google düğmesi de kendi kurallarında en az öbürleri kadar görünür olmalı ve renkli "G" değişmemeli ([Google](https://developers.google.com/identity/branding-guidelines)). İkisi eşit boyda olunca iki kural birlikte karşılanır.

- **Yerleri:** `index.html:157` (giriş ekranı, bugün gizli) ve `js/hesap-ekran.js` → `yonet()`: "İlerlemeni sakla", "Oturumun kapandı", "Silme yarım kaldı". Bugün hepsinde yalnız Google var.
- **Görünürlük:** Apple düğmesi yalnız `IOS` ve eklenti hazırken. Google düğmesi iki platformda.
- **CSS:** `button.sosyal` üç görünüşte de (`arayuz.css:1207`, `cila.css:1323`, `takim.css`) kendi rengini veriyor; Apple düğmesine bunların ezmediği ayrı bir sınıf (`hs-apple`) gerekir.
- **Metin:** `:91`'deki "E-postanı ve adını istemeyiz" pakette değişir ([giris-paket.md](giris-paket.md)).
- **Hesapsız sınama:** eklenti yerine sahte nesne. Durumlar: başarı, vazgeçme, eklenti yok, belge süresi geçmiş, hesap dolu.

### Satın alma (StoreKit)

Akış ve ekranlar pass kolunun tasarımında (`docs/istisare-13-pass-satin-alma.md`); burada yalnız iPhone'un ana kola etkisi:
- Fiyat ve dönem mağazadan okunur. Tutar satın alma ekranındaki **en belirgin** yazıdır ([Apple](https://developer.apple.com/app-store/subscriptions/)).
- "Satın almayı geri yükle", Kullanım Koşulları ve Gizlilik aynı ekranda; geri yükleme Ayarlar'da da bulunur.
- iPhone'da abonelik yalnız Apple'ın ödeme penceresiyle; ekranda web'den ya da Android'den satın almaya yönlendiren cümle yok. Kart öbür mağazadan açıksa yalnız "Kartın öbür telefonundaki mağazadan açık" yazar.
- Aboneliği yönetme bağlantısı platforma göre değişir; `P.Browser` yerine App Store'un kendi penceresi açılıyor mu cihazda bakılır ⚠.
- Oyuncunun onay beklediği durum (aile onayı) iPhone'da sık görülür: "Ödemen onaylanınca kartın açılacak" ekranı koşuyu kesmez.
- Yerel mağaza dosyası (`.storekit`) Mac'te Xcode içinde açılır, depoya girer; içinde gizli bilgi yoktur. Ürün kimliği `hoook_season_pass_monthly`.

### Bitti sayılır (hesapsız)

1. `KuyuPaket.platform` `'ios'` gösterilen sahte ortamda: Apple düğmesi görünür, Android'e özgü yazı yok, satın alma ekranı sahte fiyatla açılır.
2. Aynı ekranlar `'android'` ve web'de bugünkü gibi; Apple düğmesi yok.
3. a maddesindeki üç boyda, elle verilen boşluklarla hiçbir düğme kesilmiyor, hepsi en az 44 px.
4. Mac'te simülatör: açılış, kayıt, kapatıp açma, canlı maç bağlantısı (köken kabul ediliyor), test reklamı.

## 11 · Yayın öncesi metin notları

Paket mağazaya gitmeden düzeltilir; bugün web'de doğrudur, dokunulmadı.

- [ ] **"Kişisel veri, reklam takibi yok"** (Ayarlar, anonim istatistik satırı): AdMob'lu sürümde yanlış kalır. Yalnız istatistiği anlatmalı ve reklamı gizlilik sayfasına bırakmalı. Metni Törehan onaylar.
- [ ] **"Sayfayı yenile" diyen uyarılar** (`js/arkadas.js` sürüm farkı, `js/hesap-ekran.js` eski sürüm): uygulamada yenilenecek sayfa yok, "Oyunu mağazadan güncelle" demeli.
