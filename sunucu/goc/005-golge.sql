-- Göç 005 (v0.99.134, Görev 53): gölge kipi sayacı (docs/yaris.md → Sunucuda oynatma). Yalnız bir yeni tablo ekler, eski veriye dokunmaz.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/005-golge.sql   (sunucu/ klasöründe; önce bu, sonra Worker dağıtımı)
-- Tablo yokken Worker bugünkü gibi çalışır: oynatma hiç açılmaz. Okuma: GET /golge/saglik
-- Geri alma: DROP TABLE IF EXISTS golge_sayac;
CREATE TABLE IF NOT EXISTS golge_sayac (
  gun    TEXT    NOT NULL,             -- Türkiye günü: 2026-12-22
  sonuc  TEXT    NOT NULL,             -- tuttu | tutmadi | kayit-yok | motor-farkli | oynatilamadi
  neden  TEXT    NOT NULL DEFAULT '',  -- kaba neden: bitis, yukseklik, dusus, uctam · eski, eksik, bozuk · hata, yeniden, gec
  aile   TEXT    NOT NULL,             -- safari | chrome | obur
  n      INTEGER NOT NULL DEFAULT 0,   -- taraf sayısı (bir maç en çok 2)
  gec    INTEGER NOT NULL DEFAULT 0,   -- karar anında oynatması bitmemiş taraf sayısı
  PRIMARY KEY (gun, sonuc, neden, aile)
);
