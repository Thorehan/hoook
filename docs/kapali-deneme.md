# Kapalı deneme · Törehan için kısa kılavuz (v0.99.86, Fable Görev 24)

## Bağlantı

https://thorehan.github.io/hoook/?deneme=d1

- Etiket (`d1`) ilk açılışta cihaza kaydedilir ve kalıcıdır: oyuncu sonra adresi etiketsiz açsa da, ana ekrana kurulu uygulamadan açsa da aynı grupta sayılır.
- Yeni bir grup için etiketi değiştir: `?deneme=d2`, `?deneme=okul` … (yalnız harf ve rakam, en çok 8). Bir cihaz ilk etiketinde kalır.
- `test`, `yerel`, `local`, `dev`, `ornek` ile başlayan etiketler ve `yuzen`, `tasiyici`, `sarnic` (geliştirici deneme bağlantıları) gruba sayılmaz.

## Denemecilere söylenecek iki cümle

> Hoook'u telefonunda bu bağlantıdan açıp birkaç gün, canın istediği kadar oyna; ana ekrana eklersen daha rahat olur. Oyun yalnız toplam oynanış sayılarını (kaç kişi hangi bölümü geçti gibi) adsız toplar; seninle ilgili hiçbir bilgi alınmaz, istersen Ayarlar → "Anonim istatistik"ten kapatabilirsin.

## Ne kadar sürer

**7 gün** (Fable kararı, etiket `d1`). 2. gün dönüşü ve 3. oturum sorusu ancak birkaç gün sonra anlam kazanır. 5–8 kişilik bir grupta sayılar küçük kalır; oranlar yön gösterir, kesin sonuç değildir.

## Nişan çizgisi (v0.99.91)

Kapalı deneme grubu nişan çizgisi açık oynar: v0.99.91'den beri çizgi herkese ve her modda varsayılan açık (Görev 28, `docs/nisan-cizgisi.md`). Artık deneme değil; `d_*`, `ns_*`, `nk_*` ve olağan ölçüm olayları (`b_*`, `b_ilk`, `sk_gecti`, Kapışma `ks_`/`kr_`) çizgili koşularda normal sayılır. Ayarlar'dan kapatan denekler de sayılır (hangisinin açık olduğu kaydedilmez). v0.99.91 yayına çıkmadan önce gelen d1 verisi çizgisizdir (v0.99.90 ve öncesi); rapor iki dönemi ayırmaz, karşılaştırma gerekirse yayın günü not edilir.

## Rapor nasıl alınır

Cloudflare girişi gerekir (bir kez, `sunucu/` klasöründe `npx wrangler@4 login`). Sonra proje klasöründe:

```
node tools/olcum-rapor.js --grup d1
```

Rapor yalnız okur (SELECT). Fable'a "d1 raporunu çıkar" demen de yeter. Oturum ve dönüş raporda yalnız toplu görünür (v0.99.87, Fable kararı): toplam oturum, kişi başına ortalama, toplam dönüş ve "2. gün dönen var / yok"; gün gün ya da oturum oturum dağılım gösterilmez. Sunucu tarafı 13/12'de dağıtıldı (Worker + `olay_grup` tablosu); dağıtılmamış olsaydı grup verisi toplanmazdı, etiketsiz ölçüm iki durumda da eskisi gibi çalışır.

## Ölçülenler (yalnız grup toplamı; kişi, cihaz ya da kimlik başına kayıt yok)

Etiketli cihazın bütün ölçüm olayları (mevcut `b_*`, `sk_*`, `og_*`, Kapışma … dahil) genel sayaçlar yerine grup tablosuna gider. Ek olarak:

| Olay | Anlamı | bolum | sure | ilerleme |
|---|---|---|---|---|
| `d_oturum` | oyun açıldı (oturum) | kaçıncı oturum (en çok 99; raporda yalnız toplam ve ortalama) | | |
| `d_donus` | ilk açılış gününden sonraki bir yerel günde açıldı (günde bir kez) | ilk günden kaç gün sonra (1 = ertesi gün, en çok 60; raporda yalnız toplam ve 2. gün var/yok) | | |
| `d_basla` | Hikâye bölümüne başlandı (her deneme) | bölüm | | |
| `d_ilk` | bölüme bu cihazda ilk kez başlandı | bölüm | | |
| `d_ilkgec` | bölüm bu cihazda ilk kez geçildi | bölüm | ilk geçişe kadar deneme sayısı | |
| `ds_su`, `ds_bos`, `ds_kor`, `ds_asagi`, `ds_diger` | sönme nedeni: su; boş yana basış (son 1,5 sn); kor halka söndü (son 3 sn); aşağıdakine tutunma (son 3 sn); diğer | bölüm | koşu süresi (sn) | ilerleme % |
| `d_cik` | koşu sırasında duraklat → ana menü | bölüm | koşu süresi (sn) | ilerleme % |
| `d_kisa` | ilk 5 bölümde kısa dokunuş (kanca uçarken bırakma) | bölüm | | |
| `d_tanitim` | tanıtım kartının açılışından "Başla"ya geçen süre | bölüm (Günlük/Haftalık 0) | onda bir saniye (en çok 360 sn) | |
| `dm_ates`, `dm_kusur`, `dm_akis` | yeni madalya (ateşböceği, kusursuz, akış) | bölüm | | |
| `dq_anla_*`, `dq_zor_*`, `dq_devam_*` | üç sorunun yanıtı (`evet/biraz/hayir`, `kolay/tam/zor`, `evet/belki/hayir`, ya da `atla`) | sorulduğu bölüm | | |
| `ns_atis`, `ns_asagi`, `ns_degis` | nişan, Hikâye 1–20: bütün basışlar; atılan hedef Çıra'nın altında (`tools/nisan.js` tanımı); basıştan önceki 200 ms'de o yanın hedefi değişmişti | bölüm | | |
| `nk_atis`, `nk_asagi`, `nk_degis` | aynı üç sayaç, Kapışma (bot, canlı ve oda maçları birlikte) | mod no | | |

Mevcut olaylardan raporda kullanılanlar: `b_gecis`, `b_olum`, `b_terk`, `b_ilk`, `sk_*` (sönme kartı), `og_*` (öğretim adımları ve kısa dokunuş).

**Üç soru** (yalnız deneme oyuncusuna, koşu dışında, Hikâye sonuç kartı kapanırken; her biri bir kez, Atla ile geçilir):
1. 5. bölümden sonra: "Nasıl oynandığı anlaşıldı mı?" Evet / Biraz / Hayır
2. 20. bölümden sonra: "Zorluk nasıl?" Kolay / Tam kararında / Zor
3. 20. bölümden sonra ya da 3. oturumda (hangisi önce): "Oynamaya devam eder misin?" Evet / Belki / Hayır

## Ölçülmeyenler

- Ad, e-posta, oyuncu adı, kimlik, cihaz bilgisi, IP, konum, tarih ya da saat (grup tablosunda gün sütunu bile yok).
- Kimin neyi yaptığı: sayılar yalnız "grup × olay × bölüm" toplamıdır; bir kişinin yolculuğu izlenemez.
- Çerez ve üçüncü taraf yok. Yerelde (localhost) denerken etiketli olaylar gerçek sunucuya gitmez.
- Ayarlar → "Anonim istatistik" kapatılırsa hiçbir şey gönderilmez ve cihazdaki bekleyen sayaçlar silinir.

## Sunucu tarafı (Fable dağıtır)

1. `sunucu/` klasöründe: `npx wrangler@4 d1 execute hoook-skor --remote --file=goc/001-olay-grup.sql`
2. Sonra: `npx wrangler@4 deploy`
3. Geri dönüş: önceki Worker sürümüne dön (`npx wrangler@4 rollback` ya da önceki commit'in `sunucu/` klasöründen yeniden `deploy`), gerekirse ardından `DROP TABLE IF EXISTS olay_grup;`. İstemci iki Worker ile de çalışır; eski Worker'da yalnız grup verisi kaybolur.
