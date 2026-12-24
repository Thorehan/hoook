-- Göç 009 (Görev 81, docs/ad-bildirme.md): sıralamadaki adı bildirme ve yönetici gizlemesi. Yalnız iki yeni tablo ekler, eski veriye dokunmaz.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/009-ad-bildirim.sql   (sunucu/ klasöründe; önce bu, sonra Worker dağıtımı)
-- Tablolar yokken /ad/bildir 503 döner, sıralama aynı çalışır.
-- Geri alma (önce Worker eski sürüme döndürülür): DROP TABLE IF EXISTS ad_bildirim; DROP TABLE IF EXISTS ad_gizli;
CREATE TABLE IF NOT EXISTS ad_bildirim (
  hedef    TEXT    NOT NULL,              -- bildirilen oyuncunun kimliği
  bildiren TEXT    NOT NULL,              -- bildirenin kimliği; aynı kişi aynı oyuncuyu bir kez sayar
  ad       TEXT    NOT NULL,              -- bildirildiği andaki ad (sunucunun kendi sıralamasından)
  zaman    INTEGER NOT NULL,              -- ms; 60 gün sonra silinir
  PRIMARY KEY (hedef, bildiren)
);
CREATE INDEX IF NOT EXISTS ad_bildirim_bildiren ON ad_bildirim (bildiren, zaman);
CREATE TABLE IF NOT EXISTS ad_gizli (
  uid   TEXT    PRIMARY KEY,              -- stüdyonun gizlediği oyuncu: adı sıralamada "Tırmanıcı" görünür
  zaman INTEGER NOT NULL
);
