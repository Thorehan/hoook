-- Göç 010 (Görev 106-B): sıralama koşusu doğrulama sayacı (docs/online-kurulum.md → Koşu doğrulama). Yalnız bir yeni tablo ekler, eski veriye dokunmaz.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/010-kosu.sql   (sunucu/ klasöründe; önce bu, sonra Worker dağıtımı)
-- Tablo yokken Worker bugünkü gibi çalışır. Okuma: GET /skor/saglik · Geri alma: DROP TABLE IF EXISTS kosu_sayac;
CREATE TABLE IF NOT EXISTS kosu_sayac (
  gun    TEXT    NOT NULL,             -- Türkiye günü
  tur    TEXT    NOT NULL,             -- g Günlük | h Haftalık
  sonuc  TEXT    NOT NULL,             -- tuttu | tutmadi | kayit-yok | motor-farkli | oynatilamadi
  neden  TEXT    NOT NULL DEFAULT '',  -- kaba neden: bitis, metre, puan · eski, uzun, bozuk, dolu · hata, yeniden
  aile   TEXT    NOT NULL,             -- safari | chrome | obur
  n      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (gun, tur, sonuc, neden, aile)
);
