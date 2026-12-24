# Ana kola istekler · uygulamaya hazır görev metni

> 24/12/2026, satırlar v0.99.169'a göre. Dal `magaza-hazirlik`; hiçbiri uygulanmadı, cihazda denenmedi. Her parça ayrı alınabilir. §5'teki metinleri Törehan onaylar.
> Yeni Türkçe metinler `js/dil/en.js`'e de yazılır; karşılıkları aşağıda. Paket ayrımı her yerde aynı: `var PAKET = !!(window.KuyuPaket && window.KuyuPaket.yerel);` (web'de hep `false`).

## 1 · Reklam yükleniyor durumu (`js/screens.js`)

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

| Yer | Bugün | Yapılacak |
|---|---|---|
| `index.html:630` `#passKilitAl` | "Mağaza sürümünde" (kapalı düğme) | Pakette satın alma düğmesi olur (pass kolu yazar). Satın alma hazır olmadan çıkan deneme paketinde gizlenir |
| `js/screens.js:939` | "Sezon kartı (ücretli şerit) mağaza sürümünde gelecek." | Pakette satın alma ekranı açılır. Yalnız deneme paketinde: "Sezon kartı henüz satışta değil." |
| `js/screens.js:936` ücretli şerit | Kilitli ödüller görünür | **Karar (24/12/2026):** şerit ilk sürümde açık ve satılıyor. Satın alma yetişmezse şerit gizlenir; satılmayan ürünü göstermek incelemede "tamamlanmamış özellik" sayılabilir |
| `js/pass.js` `UCRETLI`, 10. basamak | Rastgele kutu | **Karar:** sabit ödül olsun mu? Önerim evet ([satin-alma.md](satin-alma.md)); yoksa "parayla rastgele eşya" sayılabilir |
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
- İsteğe bağlı: `js/game.js:4763`'teki "Devam?" video teklifi kullanılmıyor (devam hakkı v0.64'te kalktı), silinebilir.

## 5 · `privacy.html` önerileri (Törehan onaylar)

İlk beşi bugünkü web oyunu için de geçerli, mağazayı beklemez. Yayınlandığı gün `:43`'teki iki yürürlük tarihi de değişir.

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

Reklam metni (§7–8) ayrı: [gizlilik-reklamli-taslak.md](gizlilik-reklamli-taslak.md).
