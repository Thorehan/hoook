-- Göç 004 (v0.99.128, Görev 51): yarış başarımlarının sayaçları ve kazanılan ödüller sunucuda (docs/yaris.md → Sunucuda saklanan ödüller).
-- Yalnız iki yeni tablo ekler, eski veriye dokunmaz.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/004-tirman-odul.sql   (sunucu/ klasöründe; önce bu, sonra Worker dağıtımı)
-- Tablolar yokken Worker bugünkü gibi çalışır (/oda/saglik → odul: false; sayaç ve ödül istemcinin deneme kaydında kalır).
-- Geri alma (önce Worker eski sürüme döndürülür): DROP TABLE IF EXISTS tirman_odul; DROP TABLE IF EXISTS tirman_sayac;
CREATE TABLE IF NOT EXISTS tirman_sayac (
  uid      TEXT    PRIMARY KEY,           -- Firebase kimliği (hiçbir yanıtta dönmez)
  mac      INTEGER NOT NULL DEFAULT 0,    -- sayılan canlı maç
  galip    INTEGER NOT NULL DEFAULT 0,    -- canlı galibiyet
  en_seri  INTEGER NOT NULL DEFAULT 0,    -- bir maçta en çok üç TAM fırlatması
  temiz    INTEGER NOT NULL DEFAULT 0,    -- hiç düşmeden bitirilen maç
  hizli    REAL,                          -- en kısa bitiş (sn)
  son_mac  TEXT,                          -- son yazılan maçın rastgele kodu (aynı maç iki kez sayılmasın)
  guncel   INTEGER NOT NULL DEFAULT 0     -- ms; 24 ay kıpırdamazsa bu satır ve ödülleri silinir
);
CREATE TABLE IF NOT EXISTS tirman_odul (
  uid    TEXT    NOT NULL,
  odul   TEXT    NOT NULL,                -- eşya kimliği (js/odul.js) ya da 'sezon-2026-12'
  deger  INTEGER NOT NULL DEFAULT 0,      -- sezonda: ulaşılan en yüksek kademe (0–6); öbürlerinde 0
  zaman  INTEGER NOT NULL DEFAULT 0,      -- kazanıldığı an, ms
  PRIMARY KEY (uid, odul)
);
