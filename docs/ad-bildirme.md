# Sıralamadaki adı bildirme ve gizleme (Görev 81)

**Durum (v0.99.178):** `?bildir=1` arkasında, herkese kapalı. Sunucu kodu hazır, dağıtılmadı; göç 009 bekliyor. İkisi yapılmadan `?bildir=1` yayındaki oyunda da bir şey göstermez: satırın özeti (`kim`) gelmez, satır dokunulmaz.

## Oyuncu ne görür

- **Sıralama** (haftalık ve günlük, kürsü ve liste): başka gerçek oyuncunun satırına dokununca pencere: "Adı bildir", "Bu oyuncuyu gizle", Vazgeç. Listede satırın sağında üç küçük nokta. Kendi satırında ve yapay satırda açılmaz.
- **Gizleme** yalnız o telefonda: satırda "Gizlenen oyuncu" yazar; dokununca "Adı göster". Liste cihazda durur (`localStorage` → `hoook.gizli`, en yeni 200); oyun kaydına, yedek koduna ve hesaba girmez.
- **Bildirme:** hesabı olmayan misafire o anda anonim hesap açılır. Yanıt tek bildirimdir ("Bildirdin. Teşekkürler, bakacağız.").
- Ad yazılan iki yerde tek cümlelik kural.
- **Bu dilimde yok:** koşu sonu tablosu, arkadaş odası, canlı maç.

## Sunucu (`sunucu/src/bildir.js`)

| Uç | Ne yapar |
|---|---|
| `GET /tablo?…&kim=1` | Satıra 16 harflik tek yönlü özet ekler. `kim=1` yoksa yanıt eskisiyle birebir aynı |
| `POST /ad/bildir { tahta, kim }` | 200 · 400 değer ya da kendi adı · 401 belge · 404 satır yok · 429 sınır · 503 göç yok |

- **Kötüye kullanım:** kendiliğinden gizleme yok; kalabalık birleşse de temiz ad gizlenmez. Aynı kişi aynı oyuncuyu bir kez sayar; kişi başına 24 saatte 10 bildirim, 10 dakikada 15 deneme; hedef başına en çok 50 satır. Bir kişi çok sayıda anonim hesap açarsa sayı yine şişebilir: sayıya değil ada bakılır.
- **Ad** istemciden alınmaz, sunucu kendi sıralamasından okur (ilk 200 satır).
- **Süre:** bildirimler 60 gün. Gizleme kaydı, oyuncu sıralamada oldukça durur. Hesap silme iki tabloyu da temizler; misafir hesaba bağlanınca gizleme taşınır.

## Açma sırası

1. `sunucu/` klasöründe göç:
   `npx wrangler@4 d1 execute hoook-skor --remote --file=goc/009-ad-bildirim.sql`
2. Worker dağıtımı.
3. `privacy.html`: aşağıdaki cümle.
4. `js/bildir.js` → `ACIK` herkese açılır.

## Stüdyo bakışı (elle)

Hepsi `npx wrangler@4 d1 execute hoook-skor --remote --command "…"` ile:

- Bildirilenler: `SELECT hedef, ad, COUNT(*) AS kac, MAX(zaman) AS son FROM ad_bildirim WHERE hedef NOT IN (SELECT uid FROM ad_gizli) GROUP BY hedef, ad ORDER BY kac DESC LIMIT 50`
- Gizle: `INSERT OR IGNORE INTO ad_gizli (uid, zaman) VALUES ('<hedef>', unixepoch() * 1000)` · ad sıralamada herkese "Tırmanıcı" olur
- Geri aç: `DELETE FROM ad_gizli WHERE uid = '<hedef>'`

Yeni bildirimde kimse uyarılmaz: birinin düzenli bakması gerekir. Gizleme oda ve canlı maçta geçerli değil.

## Gizlilik metni önerisi (herkese açarken, §3'e)

- **TR:** Sıralamadaki bir adı bildirirsen iki tarafın rastgele hesap kimliği, bildirilen ad ve tarih en çok 60 gün saklanır. Uygunsuz bulduğumuz adı sıralamada gizleriz. Senin gizlediğin oyuncuların listesi yalnız cihazında durur.
- **EN:** If you report a name on the leaderboard, both players' random account IDs, the reported name and the date are kept for up to 60 days. We hide names we find inappropriate on the leaderboard. The list of players you hide stays only on your device.

Test: `node tools/bildir-test.js`.
