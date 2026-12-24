# Sıralamadaki adı bildirme ve gizleme (Görev 81)

**Durum (v0.99.181):** herkese açık (Törehan'ın kararı, 24/12/2026); `?bildir=0` kapatır. Göç 009 uygulandı. Tahtaya özel özet, v0.99.181'in Worker'ı dağıtılınca geçerli olur.

**Sürüm farkı:** satırın özetini de bildirimi de aynı Worker denetler, istemci özeti yalnız geri yollar; bu yüzden yeni istemci eski Worker'la, eski istemci yeni Worker'la çalışır. Dağıtım anında Sıralama'sı açık olan oyuncu eski özeti yollar, 404 alır ve "Şu an bildirilemedi" görür; Sıralama yenilenince düzelir.

## Oyuncu ne görür

- **Sıralama** (haftalık ve günlük, kürsü ve liste): başka gerçek oyuncunun satırına dokununca pencere: "Adı bildir", "Bu oyuncuyu gizle", Vazgeç. Listede satırın sağında üç küçük nokta. Kendi satırında ve yapay satırda açılmaz.
- **Gizleme** yalnız o telefonda: satırda "Gizlenen oyuncu" yazar; dokununca "Adı göster". Liste cihazda durur (`localStorage` → `hoook.gizli`, en yeni 200: özet ve ad); oyun kaydına, yedek koduna ve hesaba girmez. Sonraki tabloda aynı ad yine gizlenir; oyuncu adını değiştirirse o tabloda gizli kalır, sonrakinde görünür. Sıra ve puan görünür kalır, sıralama kaymaz.
- **Bildirme:** hesabı olmayan misafire o anda anonim hesap açılır. Yanıt tek bildirimdir ("Bildirdin. Teşekkürler, bakacağız.").
- Ad yazılan iki yerde tek cümlelik kural.
- **Bu dilimde yok:** koşu sonu tablosu, arkadaş odası, canlı maç.

## Sunucu (`sunucu/src/bildir.js`)

| Uç | Ne yapar |
|---|---|
| `GET /tablo?…&kim=1` | Satıra 16 harflik tek yönlü özet ekler: SHA-256(tahta + kimlik). Tahtaya göre tuzlu olduğu için aynı oyuncu her günde ve haftada başka özet alır, özetle izlenemez. `kim=1` yoksa yanıt eskisiyle birebir aynı |
| `POST /ad/bildir { tahta, kim }` | 200 · 400 değer ya da kendi adı · 401 belge · 404 satır yok · 429 sınır · 503 göç yok |

- **Kötüye kullanım:** kendiliğinden gizleme yok; kalabalık birleşse de temiz ad gizlenmez. Aynı kişi aynı oyuncuyu bir kez sayar; kişi başına 24 saatte 10 bildirim, 10 dakikada 15 deneme; hedef başına en çok 50 satır. Bir kişi çok sayıda anonim hesap açarsa sayı yine şişebilir: sayıya değil ada bakılır.
- **Ad** istemciden alınmaz, sunucu kendi sıralamasından okur (ilk 200 satır).
- **Süre:** bildirimler 60 gün. Gizleme kaydı, oyuncu sıralamada oldukça durur. Hesap silme iki tabloyu da temizler; misafir hesaba bağlanınca gizleme taşınır.

## Stüdyo bakışı (elle)

Hepsi `npx wrangler@4 d1 execute hoook-skor --remote --command "…"` ile:

- Bildirilenler: `SELECT hedef, ad, COUNT(*) AS kac, MAX(zaman) AS son FROM ad_bildirim WHERE hedef NOT IN (SELECT uid FROM ad_gizli) GROUP BY hedef, ad ORDER BY kac DESC LIMIT 50`
- Gizle: `INSERT OR IGNORE INTO ad_gizli (uid, zaman) VALUES ('<hedef>', unixepoch() * 1000)` · ad sıralamada herkese "Tırmanıcı" olur
- Geri aç: `DELETE FROM ad_gizli WHERE uid = '<hedef>'`

Yeni bildirimde kimse uyarılmaz: birinin düzenli bakması gerekir. Gizleme oda ve canlı maçta geçerli değil.

## Gizlilik metni

`privacy.html` §3, "Ad bildirme ve gizleme" (TR ve EN, v0.99.181).

Test: `node tools/bildir-test.js`.
