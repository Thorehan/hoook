-- Göç 006 (v0.99.140, Görev 62 · 2b): Google'a bağlı oyuncunun oyun kaydı ve çakışma yedeği (docs/kalici-giris.md). Yalnız iki yeni tablo ekler, eski veriye dokunmaz.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/006-kayit.sql   (sunucu/ klasöründe; önce bu, sonra Worker dağıtımı)
-- Tablolar yokken Worker bugünkü gibi çalışır (/hesap/saglik → kayit: false; kayıt uçları 503 döner).
-- Geri alma (önce Worker eski sürüme döndürülür; oyuncuların sunucudaki kayıtları da silinir): DROP TABLE IF EXISTS kayit_yedek; DROP TABLE IF EXISTS kayit;
CREATE TABLE IF NOT EXISTS kayit (
  uid    TEXT    PRIMARY KEY,           -- Firebase kimliği (hiçbir yanıtta dönmez)
  surum  INTEGER NOT NULL,              -- her yazmada bir artar; cihaz bildiği sürümü söyler, tutmazsa yazılmaz
  veri   TEXT    NOT NULL,              -- oyun kaydı (istemcinin beyanı; rank, ödül ve puan buradan okunmaz)
  bolum  INTEGER NOT NULL,              -- çakışma kartı için özet: geçilen bölüm
  yildiz INTEGER NOT NULL,
  oyun   INTEGER NOT NULL,              -- son oynama, ms
  bicim  INTEGER NOT NULL,              -- kayıt biçimi; eski sayfa yeni kaydı ezmesin
  guncel INTEGER NOT NULL,              -- son yazma, ms
  gun    INTEGER NOT NULL,              -- günlük yazma sınırı: gün no ve o günkü yazma
  gun_n  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS kayit_yedek (
  uid    TEXT    PRIMARY KEY,           -- çakışmada seçilmeyen kayıt; 30 gün sonra silinir
  veri   TEXT    NOT NULL,
  bolum  INTEGER NOT NULL,
  yildiz INTEGER NOT NULL,
  oyun   INTEGER NOT NULL,
  bicim  INTEGER NOT NULL,
  zaman  INTEGER NOT NULL
);
