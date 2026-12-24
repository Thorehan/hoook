-- TASLAK (İstişare 13, docs/istisare-13-pass-satin-alma.md §5). Uygulanmadı; alınırken sunucu/goc/008-abonelik.sql olur (numara o gün boşsa).
-- Yalnız iki yeni tablo ekler, eski veriye dokunmaz. Sıra: önce göç, sonra Worker dağıtımı. Tablolar yokken /abone uçları 503 döner.
-- Geri alma (önce Worker eski sürüme döndürülür): DROP TABLE IF EXISTS abone_uid; DROP TABLE IF EXISTS abone;
CREATE TABLE IF NOT EXISTS abone (
  anahtar  TEXT    PRIMARY KEY,           -- 'g:' + SHA-256(purchaseToken) ya da 'a:' + originalTransactionId
  magaza   TEXT    NOT NULL CHECK (magaza IN ('google', 'apple')),
  belge    TEXT    NOT NULL,              -- mağazaya yeniden sormak için: purchaseToken ya da originalTransactionId (yanıtta dönmez, günlüğe yazılmaz)
  urun     TEXT    NOT NULL,
  durum    TEXT    NOT NULL CHECK (durum IN ('aktif', 'ek', 'iptal', 'askida', 'bitti', 'iade')), -- iptal: yenilenmeyecek ama süresi sürüyor
  bitis    INTEGER NOT NULL,              -- hakkın bittiği an, ms (mağazanın verdiği)
  deneme   INTEGER NOT NULL DEFAULT 0,    -- 1: mağaza deneme alımı (sandbox / license tester)
  onayli   INTEGER NOT NULL DEFAULT 0,    -- Google acknowledge yapıldı
  denetim  INTEGER NOT NULL,              -- mağazaya son sorulan an, ms
  guncel   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS abone_denetim ON abone (durum, bitis);
CREATE TABLE IF NOT EXISTS abone_uid (
  uid      TEXT    NOT NULL,              -- Firebase kimliği (misafir ya da bağlı); hesap silinince silinir
  anahtar  TEXT    NOT NULL,
  zaman    INTEGER NOT NULL,              -- eklendiği an; abonelik başına en yeni 5 kimlik kalır
  PRIMARY KEY (uid, anahtar)
);
CREATE INDEX IF NOT EXISTS abone_uid_anahtar ON abone_uid (anahtar, zaman);
