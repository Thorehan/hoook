# Kuyu · Online kurulum (skor tablosu)

Durum (23/11/2026): arka uç **Firebase (kimlik) + Cloudflare Worker ve D1 (sunucu, veritabanı)**. Supabase'in yerine geçti (Törehan, 23/11). Kod hazır ve yerelde uçtan uca denendi; hesaplar açılana kadar **kapalı**. `js/online.js` → `AYAR` boşken hiçbir istek atılmaz, arayüzde skor tablosu görünmez. Meydan okuma bağlantısı arka uç istemez, şimdiden çalışır.

## Parçalar

| Parça | Ne yapar | Dosya |
|---|---|---|
| Firebase Authentication | Oyuncu ilk gönderimde arka planda **anonim** hesap alır (ekranda bir şey çıkmaz). SDK yok: iki REST çağrısı (hesap aç, belge yenile). | `js/online.js` |
| Cloudflare Worker | `POST /skor` (Firebase kimlik belgesi ister), `GET /tablo`. Belgeyi Google'ın açık anahtarlarıyla (RS256) denetler. | `sunucu/src/index.js` |
| Cloudflare D1 | SQLite veritabanı: `skorlar` (tahta başına oyuncu başına tek satır), `gonderim` (hız sınırı). | `sunucu/schema.sql` |

Sunucu kuralları: yalnız daha iyi puan yazılır (ad her gönderimde güncellenir) · yalnız şu anki gün ve hafta tahtasına yazılır (gün/hafta bittikten sonra 30 dk pay) · oyuncu başına 5 sn'de bir gönderim · puan 0–5.000.000, metre 0–200.000 · kaba ad "Tırmanıcı" olur · listede oyuncu kimliği dönmez (kendi sıran gönderim yanıtından gelir) · istekler yalnız `thorehan.github.io` ve `localhost:8766`'dan kabul edilir.

## Hesap açmadan deneme (yerelde)
İki terminal (proje klasöründe):
```bash
python -m http.server 8766
```
```bash
node tools/sahte-sunucu.js 8767 --dolu
```
Sahte sunucu **gerçek Worker kodunu** Node'da bellekteki SQLite ile çalıştırır ve Firebase'in iki giriş çağrısını taklit eder. Tarayıcıda `http://localhost:8766/?online=yerel` aç, Haftalık ya da Günlük Kuyu'yu oyna; sonuç kartında "Skor tablosu · N. sıradasın" çıkar (`--dolu` adında "örnek" yazan oyuncular ekler). Kapatmak için `?online=kapat`. Otomatik test: `node tools/online-test.js` (istemci, sunucu kuralları, Firebase belge doğrulaması).

## Gerçek kurulum (ücretsiz katmanlar)
Hesaplar stüdyonun Google hesabıyla açılır (hesap sahibi açar; e-posta ve parola dosyalara yazılmaz).

**Firebase** (console.firebase.google.com)
1. Yeni proje (`kuyu`), Google Analytics gerekmez. Spark (ücretsiz) planı yeter.
2. Build → Authentication → Get started → Sign-in method: **Anonymous** aç (Google'ı da açabilirsin; Aşama 3'te bağlama için).
3. Authentication → Settings → Authorized domains: `thorehan.github.io` ekle.
4. Project settings → Your apps → Web uygulaması ekle. `apiKey` ve `projectId` değerlerini al. İkisi de herkese açık olacak şekilde tasarlanmıştır (gizli anahtar değildir); yine de Google Cloud konsolunda apiKey'i "Identity Toolkit API" ve `thorehan.github.io` ile sınırlamak iyi olur.

**Cloudflare** (dash.cloudflare.com)
1. Hesap aç. Terminalde: `npx wrangler@4 login`
2. `sunucu/` klasöründe:
   ```bash
   npx wrangler@4 d1 create hoook-skor
   ```
   Çıkan `database_id`'yi `sunucu/wrangler.toml`'a yaz; `FIREBASE_PROJE`'ye Firebase `projectId`'yi yaz.
3. Tabloları kur ve yayınla:
   ```bash
   npx wrangler@4 d1 execute hoook-skor --remote --file=schema.sql
   npx wrangler@4 deploy
   ```
   Çıkan adres `https://hoook-skor.<hesap>.workers.dev` olur.
   **Bugünkü kurulum (v0.99.90, 13/12):** Worker ve D1 stüdyo Cloudflare hesabında; adres `https://hoook-skor.fundaymorninggames.workers.dev`. `sunucu/wrangler.toml` içinde `account_id` (stüdyo hesabı) ve `database_id` sabit; bu bilgisayarda oturum iki hesabı da gördüğü için dağıtım (`npx wrangler@4 deploy`, `d1 execute`) hep bu dosyayla, `sunucu/` klasöründen yapılır. Eski Worker (`hoook-skor.torehan-anbarli.workers.dev`, Törehan'ın kişisel hesabı) geçiş döneminde açık kalır, çünkü önbellekte eski sürüm olan istemciler oraya yazar; geçiş sonunda Törehan'ın onayıyla silinir.
4. `js/online.js` → `AYAR = { url: '<Worker adresi>', firebase: '<apiKey>' }`. Sürümü artır, commit ve push. Canlıda Haftalık Kuyu'yu oyna; sonuç kartında tablo görünmeli.

Ücretsiz sınırlar: Workers günde 100 bin istek, istek başına 10 ms işlemci; D1 günde 5 milyon satır okuma, 100 bin yazma; Firebase anonim giriş ücretsiz. Bir tablo açılışı (100 satır) ~100 satır okuma sayılır.

**Yerelde deneme (v0.99.93):** yerel kökende (localhost, 127.0.0.1, ::1) gerçek sunucu varsayılan kapalı: ölçüm, skor, Firebase girişi, oda ve canlı eşleşme parametresiz açılışta hiç başlamaz (`online.js` → `yerelKilit`); `?olcum_gonder=1` o sekme için açar (sessionStorage `hoook.yerelGercek`), `?olcum_gonder=0` kapatır; yerel sahte sunucu (`?online=yerel`) serbest; yayındaki adreste etkisiz.

## Ne gönderilir
Firebase kimlik belgesi (anonim hesap; e-posta yok), oyuncu adı, puan, metre ve tahta adı (`h-2026-11-23` gibi). Oturum cihazda ayrı anahtarda (`kuyu.oturum`) durur; kayda ve yedek koduna girmez. Mağazaya çıkmadan önce gizlilik metnine bu satır eklenmeli.

## Sıradaki aşamalar
- ✅ **Aşama 1 arayüz (v0.74):** skor tablosu ekranı (ana menü ve sonuç kartından; Günlük ve Haftalık, ilk 50 ve senin yerin). Senin satırın son gönderimindeki ad ve puanla bulunur (`KuyuOnline.tamTablo`). Yerelde ayrı çalışma ağacından denemek için sahte sunucu `--koken http://localhost:<port>` alır.
- **Aşama 2 · puan doğrulama:** istemci tohum + dokunuş günlüğü gönderir, Worker `js/engine.js` ile koşuyu yeniden oynatıp puanı kendi hesaplar. Ölçüm (23/11): motor oyun dakikası başına ~30 ms işlemci harcıyor; 3–6 dk'lık koşu 100–200 ms. Ücretsiz Workers'ta sınır 10 ms, bu yüzden **Workers Paid (ayda 5 $)** gerekir. Risk: motor `sin/cos/tan/atan2/hypot` kullanıyor; iPhone Safari ile Cloudflare'in JS motoru son basamakta farklı sonuç verebilir, koşu kayar. Çözüm: küçük bir payla kabul ya da bu işlevleri motorda kendimiz yazmak.
- **Aşama 3:** Google/Apple ile bağlama (skor cihaz değişince kaybolmaz), ad değiştirme, gizlilik metni.

## Meydan okuma bağlantısı
`?meydan=s-<tohum>-<puan>-<ad>` (Sonsuz kuralları) ya da `h-...` (Haftalık kuralları). Sonuç kartındaki **Meydan oku** düğmesi telefonun paylaşım menüsünü açar (yoksa bağlantıyı panoya kopyalar). Açan aynı kuyuyu oynar, sonuç iki puanı karşılaştırır; **Karşılık ver** kendi puanınla yeni bağlantı üretir. Puan beyana dayanır (arkadaşlar arası).

## Ölçüm (v0.99.10, İstişare 7/8 · P1)

Bölüm bölüm deneme, geçme, sönme ve bırakma sayaçları; günlük etkin oyuncu ve ertesi gün dönüş. Kişisel veri, çerez ve üçüncü taraf yok:
oyun deneme sonuçlarını cihazda toplar, en çok 20 sn'de bir, koşu sürmezken (v0.99.208) tek istekte kendi Worker'ımıza (`POST /olay`) gönderir; sunucu yalnız
gün × olay × bölüm toplamlarını (`olay_sayac`) ve günlük (gün, anonim kimlik) çiftini (`olay_oyuncu`) tutar.

**30/11/2026'da açıldı (v0.99.11):** tablolar kuruldu, Worker yayınlandı (sürüm b1a271cf), `AYAR.olcum` açık, Ayarlar'da "Anonim istatistik" anahtarı (varsayılan açık; kapatınca hiçbir şey gönderilmez, cihazdaki sayaçlar silinir). Yerelde (localhost:8766) denerken olaylar gerçek sunucuya gider: Ayarlar'dan kapat ya da `?olcum_gonder=0`.

İlk kurulum adımları (kayıt için): (Törehan, Cloudflare hesabıyla; Workers Paid gerekmez ama P0·2 ile birlikte alınacak):
1. `sunucu/` klasöründe tabloyu kur (var olanlara dokunmaz): `npx wrangler@4 d1 execute hoook-skor --remote --file=schema.sql`
2. Worker'ı yayınla: `npx wrangler@4 deploy`
3. `js/online.js` → `AYAR` içine `olcum: true` ekle, sürümü artırıp yayınla. (Önce denemek için tek cihazda `?olcum_gonder=1`.)
4. Gizlilik metnine (Ayarlar) bir cümle: "Hangi bölümün zorlandığını görmek için anonim oyun istatistikleri toplanır; kişisel veri yok."

**Rapor sayfası (v0.99.209, Görev 102):** `node tools/olcum-rapor.js 14 --sayfa` → `olcum-rapor.html` (tek dosya, telefon genişliği; depoya girmez, dış kaynak ve kimlik yok).
Bırakma hunisi: `s_gir` (bölüm o gün oynanan son Hikâye bölümü oldu), `s_cik` (artık değil), `s_d1`…`s_d7` (o bölümde kalan oyuncu 1…7 gün sonra döndü). Bir günün
gir − cik toplamı o gün o bölümde kalanlardır; son bölüm ve gün yalnız cihazda durur. İlk oturum: `i_kosu`, `i_gunluk`, `i_kapisma`, `i_don` (yeni oyuncuda birer kez).
Sayaç adları v0.99.209 Worker'ında; istemci bunları sonraki sürümlerden başlayarak gönderir. Sapma: son gönderimden sonraki 20 sn içinde çıkıp dönmeyen oyuncu eksik sayılır.

**Rapor:** `node tools/olcum-rapor.js [gün]` (varsayılan 7 gün; `sunucu/` klasöründe `npx wrangler@4 login` bir kez). Bölüm bölüm geçme oranı,
ortalama süre, ölümde bölümün neresinde kalındığı, bırakma; en çok takılınan bölümler; günlük etkin oyuncu, ertesi gün dönüş; Günlük ve Haftalık koşular.
`olay_oyuncu` 60 günden eski satırlar silinebilir: `DELETE FROM olay_oyuncu WHERE gun < date('now','-60 days')`.

Windows'ta rapor `npx`'i kabuk olmadan çağırır (v0.99.65; eskiden `shell: true` SQL'i bölüyor, `sunucu/` içine `date('now'` adlı boş dosya bırakıyordu). Rapor yalnız `SELECT` çalıştırır.

**Olay türleri** (hepsi toplam sayaç; `bolum` sütunu, `sure` toplam saniye, `ilerleme` 0–1 toplamı; yeni tür eklenince `sunucu/src/index.js` → `OLAY_TUR` ve `tools/olcum-rapor.js` birlikte, sonra Worker dağıtılır; dağıtılmayan türü sunucu sessizce atlar):

| Olay | Ne zaman | `bolum` | `sure` | `ilerleme` |
|---|---|---|---|---|
| `acilis` | oyun açıldı | 0 | | |
| `yeni` (v0.99.65) | bu cihazda ilk açılış (kayıt yok) | 0 | | |
| `b_gecis` · `b_olum` · `b_terk` | Hikâye bölümü geçildi / söndü / bırakıldı | bölüm no | koşu sn | sönmede bölümün neresi (Çıra'nın o anki yeri) |
| `b_ilk` (v0.99.65) | bölüm bu cihazda ilk kez geçildi (huni; eski kayıttan taşınanlar sayılmaz) | bölüm no | koşu sn | |
| `og_basla` · `og_bitti` (v0.99.67) | 1. bölüm rehberi başladı / bitti | 1 | rehber sn (`bitti`) | 1 = hatasız bitti (`bitti`) |
| `og_adim` (v0.99.67) | rehberde doğru tutunma | doğru tutunma no (1–5) | | |
| `og_halka` · `og_yanlis` · `og_kisa` (v0.99.67) | rehberde yanlış dokunuş: halkaya dokundu ama boşa gitti ya da aşağıdakine tutundu / başka bir yere dokunup boşa gitti ya da aşağıdakine tutundu / kısa dokunuş, kanca tutunmadan parmak kalktı (tutunma başına türü en çok 3) | tutunma no (1–10) | | |
| `og_tekrar` (v0.99.67) | 2. ya da 3. bölümde aynı tutunmada 2 hata, Faz 1 desteği | bölüm no | | |
| `g_*` · `h_*` (`kosu`, `olum`, `terk`) | Günlük / Haftalık koşu | 0 | koşu sn | |
| `pass_basamak` · `pass_odul` (v0.99.60) | pass basamağı geçildi / ödül alındı | basamak no | | |
| `k_eslesme` · `k_bot` (v0.99.61) | canlı Sıradan: gerçek rakip / 15 sn'de bota düştü | mod no | bekleme sn | |
| `ks_*` · `kr_*` · `kc_*` · `ko_*` (v0.99.65; `basla`, `bitti`, `terk`) | Kapışma maçı: `ks` Sıradan bot, `kr` Ranked bot, `kc` canlı Sıradan, `ko` arkadaş odası. `basla` maç başladı (geri sayım bitti); `bitti` maç sonuçlandı (rakibin çıkması ya da kopması dahil); `terk` oyuncu maçtan çıktı (Maçtan çık, ya da canlıda 10 sn arka plan) | mod no (0 Yarış, 1 30 Saniye, 2 Sudan Kaç) | maç sn | 1 = oyuncu kazandı (kazanma oranı) |

Rapordaki "kopuk" sütunu başlayan − biten − terk: maç başladı ama hiç sonuçlanmadı (sayfa ya da uygulama kapandı). Deneme maçı (öğretici bot) sayılmaz.

## Göç 002 · tırmanma Ranked (v0.99.113)

`sunucu/` klasöründe, bu sırayla:

1. `npx wrangler@4 d1 execute hoook-skor --remote --file=goc/002-tirman-rank.sql` (yalnız yeni tablo ekler, iki kez koşsa da olur)
2. `npx wrangler@4 deploy`
3. `/oda/saglik` yanıtında `"tirmanRanked":true` olmalı.

Geri dönüş: `npx wrangler@4 rollback`, sonra istenirse `DROP TABLE IF EXISTS tirman_rank;`. Ayrıntı [yaris.md](yaris.md) → Ranked.

## Göç 003 ve günlük temizlik (v0.99.116)

`sunucu/` klasöründe, bu sırayla:

1. `npx wrangler@4 d1 execute hoook-skor --remote --file=goc/003-tirman-cift.sql` (yalnız yeni tablo ekler, iki kez koşsa da olur; v0.99.128 için aynı biçimde `goc/004-tirman-odul.sql`, v0.99.134 için `goc/005-golge.sql`)
2. `npx wrangler@4 deploy` (çıktıda `schedule: 17 1 * * *` satırı görünmeli; tetikleyicinin yayılması 15 dakikayı bulabilir)
3. `/oda/saglik` eskisi gibi `"tirmanRanked":true` olmalı. Temizlik her gün Türkiye saatiyle 04:17'de çalışır; Cloudflare panelinde Worker → Settings → Triggers / Logs.

Ters sırada bozulan yok: tablo yokken Ranked'de günlük 3 maç sınırı uygulanmaz. Ücretsiz katman: hesap başına 5 tetikleyici, çalışma başına 10 ms işlemci (veritabanı beklemesi sayılmaz).

Geri dönüş: `npx wrangler@4 rollback`. Bu, tetikleyiciyi kaldırmaz; eski sürümde her gün zararsız bir hata kaydı düşer. Kaldırmak için `wrangler.toml` içinde `crons = []` yazıp dağıtın. Tablo istenirse: `DROP TABLE IF EXISTS tirman_cift;`.

## Göç 006 · kalıcı hesap (v0.99.140)

`sunucu/` klasöründe, bu sırayla:

1. `npx wrangler@4 d1 execute hoook-skor --remote --file=goc/006-kayit.sql` (yalnız iki yeni tablo ekler, iki kez koşsa da olur)
2. `npx wrangler@4 deploy`
3. `/hesap/saglik` yanıtı `{"ok":true,"kayit":true}` olmalı; `/oda/saglik` eskisi gibi.

Ters sırada bozulan yok: tablo yokken kayıt uçları 503 döner. Geri dönüş: `npx wrangler@4 rollback`. Tabloları silmek oyuncuların sunucudaki kayıtlarını da siler. Ayrıntı [kalici-giris.md](kalici-giris.md) §11.

## Göç 007 · hesap sınırı ve bağlı hesap işareti

`sunucu/` klasöründe, bu sırayla:

1. `npx wrangler@4 d1 execute hoook-skor --remote --file=goc/007-hesap-sinir.sql` (yalnız iki yeni tablo ekler, iki kez koşsa da olur)
2. `npx wrangler@4 deploy`
3. `/hesap/saglik` eskisi gibi `{"ok":true,"kayit":true}` olmalı; sonra oyun yayınlanır.

Ters sırada bozulan yok: tablolar yokken sınırlar ve bağlı hesap eskisi gibi yalnız `kayit` satırından okunur. Ayrıntı [kalici-giris.md](kalici-giris.md) §14.

## Göç 008 · sezon kartı aboneliği

`sunucu/` klasöründe, bu sırayla:

1. `npx wrangler@4 d1 execute hoook-skor --remote --file=goc/008-abonelik.sql` (yalnız üç yeni tablo ekler, iki kez koşsa da olur)
2. `npx wrangler@4 deploy`
3. `/abone/saglik` yanıtında `"tablo":true` ve `"sahte":false` olmalı; `/hesap/saglik` eskisi gibi.

Ters sırada bozulan yok: tablolar yokken `/abone` uçları 503 döner. Ayrıntı [istisare-13-pass-satin-alma.md](istisare-13-pass-satin-alma.md) §15.

## Koşu doğrulama · göç 010 (Görev 106-B)

Günlük ve Haftalık'ta puan oyuncunun cihazında hesaplanır. Sahte puanı ayırmak için koşunun dokunuş kaydı `/skor` ile gelir, sunucu koşuyu aynı motorla yeniden oynatır. **Bugün yalnız sayar:** tabloya, puana ve oyuncuya karışmaz.

- **Aynı hesap:** `js/gen.js` → `TAHTA_GUN.*.trig` gününden (04/01/2027 pazartesi) itibaren Günlük ve Haftalık, tarayıcının sin ve cos'u yerine motorun kendi hesabını kullanır. Kuyuların yerleşimi aynıdır. Kuyu iki tarafta aynı işlevle kurulur (`tahtaKuyu`). Hikâye bugünkü hesapta kalır.
- **Kayıt** (`js/kayit.js` → `KosuYazici`): hangi motor adımında ne yapıldı (sağ, sol, bekleyen atışın kararı, bırakış; farede dokunulan yer). Konum, saat ve kimlik yok. 35 saniyelik koşu yaklaşık 200–300 harf, sınır 12.000. Günlük ve Haftalık'ta "Devam" olmadığı için kayıtta da yok.
- **Oynatma** (`sunucu/src/kosu.js`): yalnız oyuncunun o tahtadaki en iyisini geçen gönderim oynatılır, bu yüzden örnekleme gerekmez. Tek nesne sırayla, alarmla küçük dilimlerde çalışır. Cloudflare belgelerinde ücretsiz planda nesnenin işlemci sınırı açık yazmadığı için dilimin boyunu kendisi bulur: temiz geçen dilimden sonra büyütür, yarıda kesilirse yarıya iner.
- **Sayım:** `GET /skor/saglik` (kimliksiz toplam). `tuttu` · `tutmadi` (bitis, metre, puan) · `kayit-yok` (eski, uzun, bozuk, dolu) · `motor-farkli` · `oynatilamadi`.
- **Motor değişince:** `engine.js`, `gen.js` ya da `kayit.js` kodu değişirse `tools/kontrol.js` durur; `node tools/kontrol.js --motor` özeti yeniler ve Worker da yeniden dağıtılır. Dağıtılana dek yeni sayfanın koşuları `motor-farkli` sayılır.

`sunucu/` klasöründe, bu sırayla:

1. `npx wrangler@4 d1 execute hoook-skor --remote --file=goc/010-kosu.sql` (yalnız bir yeni tablo ekler, iki kez koşsa da olur)
2. `npx wrangler@4 deploy` (yeni nesne sınıfı `Kosu`, geçiş etiketi `v3`)
3. `/skor/saglik` yanıtında `"tablo":true` ve `"nesne":true` olmalı; `/tablo` ve `/oda/saglik` eskisi gibi.
4. Kaydı gönderen istemci bundan **sonra** yayınlanır: eski Worker 2 KB'tan büyük gövdeyi reddeder, skor kaybolur.

Kapatmak: `[vars]` içine `KOSU_SAY = "0"`. Test: `node tools/kosu-test.js`.

## Yerelde Worker

Üretim ayarında (`wrangler.toml` → `KOKENLER`) yalnız yayındaki sayfa izinli. Yerel sayfa (`http://localhost:8766`) gerçek Worker'ın yanıtlarını okuyamaz. `npm run yerel` (`sunucu/`) kökeni komut satırından verir; `tools/sahte-sunucu.js` kendi listesini kullanır.
