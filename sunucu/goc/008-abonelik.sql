-- Göç 008 (İstişare 13, docs/istisare-13-pass-satin-alma.md §5): sezon kartı aboneliği. Yalnız üç yeni tablo ekler, eski veriye dokunmaz.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/008-abonelik.sql   (sunucu/ klasöründe; önce bu, sonra Worker dağıtımı)
-- Tablolar yokken /abone uçları 503 döner, öbür uçlar aynı çalışır.
-- Geri alma (önce Worker eski sürüme döndürülür): DROP TABLE IF EXISTS abone_sinir; DROP TABLE IF EXISTS abone_uid; DROP TABLE IF EXISTS abone;
CREATE TABLE IF NOT EXISTS abone (
  anahtar   TEXT    PRIMARY KEY,          -- 'g:' + purchaseToken'ın SHA-256 özeti ya da 'a:' + originalTransactionId
  magaza    TEXT    NOT NULL CHECK (magaza IN ('google', 'apple')),
  belge     TEXT    NOT NULL,             -- mağazaya yeniden sormak için (yanıtta dönmez, günlüğe yazılmaz)
  urun      TEXT    NOT NULL,
  durum     TEXT    NOT NULL CHECK (durum IN ('aktif', 'iptal', 'ek', 'askida', 'bitti', 'iade')), -- iptal: yenilenmeyecek ama süresi sürüyor
  bitis     INTEGER NOT NULL,             -- hakkın bittiği an, ms (mağazanın verdiği)
  yenilenir INTEGER NOT NULL DEFAULT 0,
  deneme    INTEGER NOT NULL DEFAULT 0,   -- 1: mağaza deneme alımı (sandbox, license tester)
  onayli    INTEGER NOT NULL DEFAULT 0,   -- Google acknowledge yapıldı (Apple'da hep 1)
  yerine    TEXT,                         -- bu aboneliğin yerine geçen yenisinin anahtarı; doluysa belge bir daha hak vermez
  yeni_n    INTEGER NOT NULL DEFAULT 0,   -- 30 günlük pencerede bağlanan yeni kimlik sayısı
  yeni_bas  INTEGER NOT NULL DEFAULT 0,
  denetim   INTEGER NOT NULL,             -- mağazadan son yanıtın sorulduğu an, ms
  sorgu     INTEGER NOT NULL DEFAULT 0,   -- son soru denemesi, ms (yanıtsız olsa da; aynı satır 10 sn'de bir)
  guncel    INTEGER NOT NULL              -- durum ya da bitiş son değiştiğinde, ms
);
CREATE INDEX IF NOT EXISTS abone_denetim ON abone (durum, bitis);
CREATE TABLE IF NOT EXISTS abone_uid (
  uid     TEXT    NOT NULL,               -- Firebase kimliği (misafir ya da bağlı); hesap silinince silinir
  anahtar TEXT    NOT NULL,
  zaman   INTEGER NOT NULL,               -- son doğrulama, ms; abonelik başına en yeni 5 kimlik kalır
  PRIMARY KEY (uid, anahtar)
);
CREATE INDEX IF NOT EXISTS abone_uid_anahtar ON abone_uid (anahtar, zaman);
CREATE TABLE IF NOT EXISTS abone_sinir (
  anahtar TEXT    PRIMARY KEY,            -- kimliğin ve 10 dakikalık pencerenin tek yönlü özeti (kimlik yazılmaz); günlük silinir
  pencere INTEGER NOT NULL,
  n       INTEGER NOT NULL
);
