-- Göç 001 (v0.99.86, Fable Görev 24): kapalı deneme grubu sayaçları. Eski veriye dokunmaz, yalnız yeni tablo ekler.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/001-olay-grup.sql   (sunucu/ klasöründe)
-- Geri alma (önce Worker eski sürüme döndürülür): DROP TABLE IF EXISTS olay_grup;
CREATE TABLE IF NOT EXISTS olay_grup (
  grup     TEXT    NOT NULL,
  tur      TEXT    NOT NULL,
  bolum    INTEGER NOT NULL,
  sayi     INTEGER NOT NULL,
  sure     INTEGER NOT NULL DEFAULT 0,
  ilerleme INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (grup, tur, bolum)
);
