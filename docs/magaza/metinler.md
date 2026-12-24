# Mağaza metinleri, yaş anketi ve hedef kitle

> 24/12/2026, oyun v0.99.169. Kutulardaki metin olduğu gibi yapıştırılır. Sınırları sayan: `node tools/magaza-metin-say.js`.
> Kaynaklar (24/12/2026): [Play ad ve açıklama](https://support.google.com/googleplay/android-developer/answer/9859152) · [Play sürüm notu](https://support.google.com/googleplay/android-developer/answer/9859348) · [Play metin kuralları](https://support.google.com/googleplay/android-developer/answer/9898842) · [App Store uygulama bilgisi](https://developer.apple.com/help/app-store-connect/reference/app-information/) · [App Store sürüm bilgisi](https://developer.apple.com/help/app-store-connect/reference/platform-version-information/)
> Apple anahtar sözcükleri **100 bayt** sayar: Türkçe harfler iki bayt tutar.

## 1 · Ad ve kısa metinler

Ad iki mağazada da **Hoook!**. Play adda *yinelenen* özel karakteri yasaklıyor; tek ünlemi yasaklayan bir satır bulunmadı. Reddedilirse yedek ad: Hoook.
<!-- alan: ad-en -->
```text
Hoook!
```

**App Store alt başlığı** (onaylandı, 24/12/2026)

<!-- alan: altbaslik-en -->
```text
Swing to the Light
```
<!-- alan: altbaslik-tr -->
```text
Işığa Savrul
```

**Play kısa açıklaması** (onaylandı, 24/12/2026)

<!-- alan: kisa-en -->
```text
Hook, swing and flow up a dark well. Lead Ember back to the light!
```
<!-- alan: kisa-tr -->
```text
Kancanı at, savrul, akışı yakala: Çıra'yı karanlık kuyudan ışığa taşı!
```

**App Store tanıtım metni** (incelemesiz değiştirilebilir)

<!-- alan: tanitim-en -->
```text
A new well every day, a new season every month. Hook, swing and carry Ember back to the light, one thumb at a time.
```
<!-- alan: tanitim-tr -->
```text
Her gün yeni bir kuyu, her ay yeni bir sezon. Kancanı at, savrul ve Çıra'yı tek başparmakla ışığa taşı.
```

**App Store anahtar sözcükleri**

<!-- alan: anahtar-en -->
```text
swing,hook,rope,climb,arcade,one thumb,casual,versus,duel,flow,firefly,grapple,well,physics
```
<!-- alan: anahtar-tr -->
```text
kanca,ip,halka,sallanma,kuyu,beceri,refleks,tek el,macera,kapışma,ateşböceği,fener
```

## 2 · Uzun açıklama

İki mağazada aynı metin. Yıldızlar Play'de kalın yazıya dönmez; yapıştırırken `**` silinir, başlıklar kendi satırında kalır.

<!-- alan: uzun-en -->
```text
Ember, a tiny spark, has fallen from the old lighthouse into a dark well. Hook, swing and fly your way back up to the light!

**One-thumb climbing**
Tap the left side to hook left, the right side to hook right. Hold to reel in, let go to swing. Simple to learn, deep to master.

**Find your flow**
Let go just before the rope reaches the ring and grab the next one mid-air. Chain your swings, release at the PERFECT moment and catch fire. The longer your flow, the higher you fly.

**166 levels**
Climb through the Stone Well, the old Mine, the Crystal Cave and the Old Tower, then take the second journey where the water follows you from the start. Every level teaches or tests one thing: speed rings, springs, pendulums, gates, cinder rings, spinning wheels, updrafts and more.

**Duel other climbers**
Three quick modes in Versus: Race to the top, 30 Seconds for the highest score, or Outrun the Water. Casual looks for a real opponent online, and a bot steps in if nobody is around. A friend room lets you invite a friend with a 4-letter code or a link. In Ranked you take on bot rivals and climb the tiers.

**Ride the pulley**
Grab the pulley ring and ride its rail up fast. Let go on the gold part and you launch. It shows up in the Story and in every mode.

**Monthly season pass**
Every month brings a new season: earn pass points in every mode, most from missions, and unlock 30 steps of free rewards. The optional paid season pass adds a second reward track and unlimited tries in the Daily and Weekly Wells. It is a monthly subscription that renews until you cancel.

**Collect and earn stars**
Gather fireflies, finish without missing a shot, reach the flow target. Hunt the rare queen fireflies and find the keeper's notes hidden along the way.

**Daily and Weekly Wells**
A new well every day with its own rule, and a weekly well with leagues. Same well for everyone: climb the leaderboard.

**Make Ember yours**
Unlock characters, hats, scarves, ropes, trails and flames. Looks only: no pay-to-win, power-ups are found along the way. Want an extra try or a bigger reward? Watch a short video, only if you choose to.

Play in short bursts or long runs, even offline. No timers rushing you through the story; the only danger is the water below.
```

<!-- alan: uzun-tr -->
```text
Küçük bir kıvılcım olan Çıra, eski fener kulesinden karanlık bir kuyuya düştü. Kancanı at, savrul ve uçarak ışığa geri dön!

**Tek başparmakla tırmanış**
Ekranın soluna dokun, sola kanca at; sağına dokun, sağa. Basılı tut, ipe sarıl; bırak, savrul. Öğrenmesi kolay, ustalaşması derin.

**Akışı yakala**
İp halkaya varmadan bırak, havadayken sıradakine tutun. Savrulmalarını zincirle, TAM anında bırak ve alevlen. Akış uzadıkça daha yükseğe uçarsın.

**166 bölüm**
Taş Kuyu, eski Maden, Kristal Mağara ve Eski Kule'den geç; sonra suyun baştan peşine düştüğü ikinci yolculuğa çık. Her bölüm bir şey öğretir ya da sınar: hız halkaları, yaylar, sarkaçlar, geçitler, kor halkalar, döner çarklar, akıntılar ve daha fazlası.

**Başka tırmanıcılarla kapış**
Kapışma'da üç hızlı mod var: Yarış'ta tepeye ilk sen var, 30 Saniye'de en yüksek puanı topla ya da Sudan Kaç. Sıradan maç çevrim içi gerçek bir rakip arar, kimse yoksa bot girer. Arkadaş odasında 4 harfli kodla ya da bağlantıyla arkadaşını çağır. Ranked'te bot rakipleri geç, kademe atla.

**Makaraya bin**
Makara halkasına tutun, rayında hızla yukarı çık. Altın parçada bırak, fırla. Hikâye'de ve bütün modlarda karşına çıkar.

**Aylık sezon şeridi**
Her ay yeni bir sezon: her moddan, en çok görevlerden pass puanı topla, 30 basamaklık ücretsiz ödülleri aç. İsteğe bağlı ücretli pass ikinci bir ödül şeridi ve Günlük ile Haftalık Kuyu'da sınırsız deneme ekler. Aylık aboneliktir, iptal edene kadar yenilenir.

**Topla, yıldız kazan**
Ateşböceklerini topla, boşa atış yapmadan bitir, akış hedefine ulaş. Nadir kraliçe ateşböceklerinin ve yol boyunca saklı bekçi notlarının peşine düş.

**Günlük ve Haftalık Kuyu**
Her gün kendi kuralıyla yeni bir kuyu, her hafta liglerle yeni bir kuyu. Herkes aynı kuyuda: sıralamada yüksel.

**Çıra'yı kendine göre giydir**
Karakterler, şapkalar, atkılar, ipler, uçuş izleri ve alevler aç. Yalnız görünüş: parayla güç yok, güçlendirmeler yolda bulunur. Ek deneme ya da daha büyük ödül mü istiyorsun? Kısa bir video izle, yalnız sen seçersen.

Kısa ya da uzun, internetsiz bile oyna. Hikâyede seni acele ettiren sayaç yok; tek tehlike aşağıdaki su.
```

**Koddan doğrulanan iddialar:** 166 bölüm; Sıradan'da gerçek rakip, yoksa bot (`js/canli.js`); **Ranked bugün bota karşı** (eski metin gerçek oyuncu sanılacak biçimdeydi, düzeltildi); 4 harfli oda kodu; 30 basamaklı aylık sezon; güçlendirme satılmaz. **Pass cümleleri pass kolunun son kararına göre yeniden denetlenir** (abonelik mi, neler veriyor); ürün hazır değilse bu iki cümle mağazaya girmez. "İnternetsiz oyna" Hikâye için doğru, sıralama ve canlı maç internet ister.

## 3 · Yenilikler (ilk sürüm)

<!-- alan: yenilik-en -->
```text
The first release of Hoook!

- 166 levels up a dark well
- Daily and Weekly Wells
- Versus: race a real opponent or a bot, or invite a friend
- A new season every month

Tell us what you think!
```
<!-- alan: yenilik-tr -->
```text
Hoook!'un ilk sürümü!

- Karanlık kuyuda 166 bölüm
- Günlük ve Haftalık Kuyu
- Kapışma: gerçek rakibe ya da bota karşı, istersen arkadaşınla
- Her ay yeni sezon

Ne düşündüğünü bize yaz!
```

## 4 · Kategori ve bağlantılar

| Alan | Değer |
|---|---|
| Play kategorisi | Oyun → Arcade |
| App Store kategorisi | Games → Arcade, ikincil Casual |
| Gizlilik politikası | `https://thorehan.github.io/hoook/privacy.html` |
| Web sitesi, App Store pazarlama adresi | `https://thorehan.github.io/hoook/` (AdMob `app-ads.txt` için bu alanlar şart, [reklam.md](reklam.md) §6) |
| Destek adresi (App Store) | Gerçek iletişim bilgisi gösteren bir sayfa olmalı; `privacy.html` §11 adresi yazıyor. Ayrı bir destek sayfası daha iyi olur |
| Geliştirici adı | Funday Morning Games (kişisel Apple hesabında satıcı adı kişinin adıdır, [hesaplar.md](hesaplar.md)) |

## 5 · Yaş anketleri

**⚑ Play'in soruları herkese açık değil.** Aşağıdakiler konu başlığına göre hazır yanıttır; ekrandaki soruyla karşılaştırılır. Yanlış yanıt uygulamanın kaldırılmasına yol açabilir ([Play](https://support.google.com/googleplay/android-developer/answer/9898843)).

| Konu | Yanıt |
|---|---|
| Şiddet, kan, korku | Yok. Karakter suya düşünce söner |
| Cinsellik, küfür, uyuşturucu, alkol | Yok |
| Gerçek parayla kumar | Yok |
| Kumar benzetimi | **Dikkat, aşağıya bak** |
| Uygulama içi satın alma | **Evet**: aylık pass aboneliği |
| Parayla rastgele eşya | **Hayır.** Ücretli şeritteki kutu sabit ödüle çevriliyor (karar, 24/12/2026). Form girilmeden önce `js/pass.js` → `UCRETLI`'de kutu kalmadığına bakılır |
| Parasız rastgele ödül (Market kutusu; günlük giriş ve ücretsiz şeritteki kutular) | **Var, para karşılığı değil.** Market kutusu 3 isteğe bağlı videoyla açılır, günde 2; olasılıklar üstünde yazar. Yalnız soru rastgele ödülü genel soruyorsa "evet, parasız" denir; "satın alınan" diye soruyorsa Hayır |
| Kullanıcılar etkileşiyor mu | Evet: takma ad sıralamada ve maçta görünür; sohbet yok |
| Konum paylaşımı | Kullanıcılar arasında yok |
| Reklam | Evet, yalnız oyuncu isterse |
| Günlük görev, giriş takvimi, seri | Evet |

**Ranked'e altınla giriş: KARAR BEKLİYOR (Törehan, Mustafa ile konuşacak).** Bugün oyuncu maça 10 altınla girer, kazanan potu alır; modu dönen bir çark seçer. Altın paraya çevrilmez. Yeni olan şu: ücretli şerit 200 altın veriyor, yani **altın dolaylı olarak satılmış olur.**

| | Altınlı giriş kalırsa | Altınlı giriş kalkarsa |
|---|---|---|
| "Gerçek parayla kumar" | Hayır: ödülün gerçek değeri yok | Hayır |
| "Kumar benzetimi" | **Tartışmalı.** Apple'ın tanımı "gerçek para olmadan bahis" diyor; beceri maçı olduğu inceleme notunda anlatılır | Hayır |
| App Store derecesi | Bizdeki 13+ (sık yarışma) değişmez, kumar benzetimi "seyrek" sayılırsa. "Sık" sayılırsa **18+**. Avustralya'da seyrek bile **R 18+** | 13+ |
| Play | Google, parayla alınan oyun içi eşyayla **gerçek değeri olan** ödül için bahsi yasaklıyor; bizde böyle ödül yok ([kaynak](https://support.google.com/googleplay/android-developer/answer/9877032)). Anket sorusu yine çıkabilir ⚑ | Soru kapanır |
| Ücretli şerit | Önerim altını şeritten çıkarmak; yoksa "parayla giriş" yorumu güçlenir | Altın şeritte kalabilir |
| Yazı dili | "Giriş ücreti", "pot" yerine ödül dili | Gerekmez |

**Mağaza açısından önerim:** kalkması. Kalacaksa ücretli şerit altın vermesin ve çark maçın başında yalnız mod seçici olarak görünsün.

**PEGI'nin Haziran 2026 kuralları** ([kaynak](https://pegi.info/news/pegi-expands-age-rating-criteria-interactive-risk-categories), 24/12/2026):

| Kural | Bizde | Beklenen |
|---|---|---|
| Günlük görev, giriş serisi: 7 | Var | **PEGI 7** |
| Dönmeyince ödül ya da içerik kaybı: 12 | Günlük Kuyu serisi iki gün kaçırılınca sıfırlanır; giriş takvimi ve sezon ödülleri kaybolmaz | 7 ya da 12 ⚑ |
| Süreli ya da sayılı satış teklifi: 12 | Ayla sınırlı ücretli şerit bu tanıma girebilir ⚑ | **PEGI 12** |
| Parayla rastgele eşya: 16 | Yok. Videoyla açılan kutu için PEGI'nin açık bir sözü bulunmadı | uygulanmaz ⚑ |

Eski "PEGI 3" beklentisi geçersiz: satın alma olduğu için **PEGI 12 beklenir.** 13+ hedefle uyumludur. Bu kuralların Play anketine geçip geçmediği doğrulanamadı.

**App Store** ([yaş değerleri](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/), 24/12/2026): reklam ve kullanıcı içeriği 4+; "loot box" satın alınan rastgele eşya (9+, Avustralya'da 16+), bizde yok: Market kutusu satın alınmaz; **sık yarışma 13+** ve tanım sıralama için yarışmayı kapsıyor. Günlük ve Haftalık sıralama nedeniyle "frequent" seçilmesi doğru olur: sonuç **13+**. Uygulama içi satın alma tek başına dereceyi yükseltmiyor; sayfada ayrıca görünür.

## 6 · Hedef kitle (Play)

- **Seçilecek gruplar: 13–15, 16–17, 18+.** 12 ve altı seçilmez, böylece [Aileler politikası](https://support.google.com/googleplay/android-developer/answer/9893335) uygulanmaz. Google, 13–17 yaşın bazı ülkelerde çocuk sayılabileceğini not ediyor.
- **Asıl risk çizgi film görünüşü.** Play, sayfası çocuklara çekici görünen uygulamayı 13+ seçilse de geri çevirebiliyor ([kaynak](https://support.google.com/googleplay/android-developer/answer/9867159)). Önlem: metinde "çocuk", "aile", "her yaşa" yok; ekran görüntülerinde yarış, akış ve sıralama önde, kostüm sonlarda.
- **Yaş yasaları:** Google yaş sinyali arayüzünü zorunlu tutmuyor, yasal sorumluluğu geliştiriciye bırakıyor ([kaynak](https://support.google.com/googleplay/android-developer/answer/16569691)). Teksas yürürlükte; Kaliforniya ve Brezilya için Google Ocak 2027 diyor ([tablo](https://developer.android.com/distribute/age-appropriate-experiences/regional-protections)). **Karar (24/12/2026):** çıkış Türkiye ve birkaç ülkeyle; ABD ve Brezilya bu şartlara bakıldıktan sonra. Aday liste [ana-kol-istekleri.md](ana-kol-istekleri.md) §9.
