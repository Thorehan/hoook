-- Göç 002 (v0.99.113, Fable Görev 41): tırmanma yarışı Ranked denemesi (docs/yaris.md → Ranked). Eski veriye dokunmaz, yalnız yeni tablo ekler.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/002-tirman-rank.sql   (sunucu/ klasöründe; ÖNCE bu, sonra Worker dağıtımı)
-- Geri alma (önce Worker eski sürüme döndürülür): DROP TABLE IF EXISTS tirman_rank;
CREATE TABLE IF NOT EXISTS tirman_rank (
  uid        TEXT    NOT NULL,             -- Firebase kimliği (hiçbir yanıtta dönmez)
  sezon      TEXT    NOT NULL,             -- takvim ayı, Türkiye saati: 2026-12
  puan       INTEGER NOT NULL DEFAULT 0,   -- görünen rank puanı (js/rank.js)
  guc        REAL    NOT NULL DEFAULT 1000, -- gizli güç (Elo; js/rank.js)
  mac        INTEGER NOT NULL DEFAULT 0,
  galibiyet  INTEGER NOT NULL DEFAULT 0,
  yenilgi    INTEGER NOT NULL DEFAULT 0,
  berabere   INTEGER NOT NULL DEFAULT 0,
  en_iyi     INTEGER NOT NULL DEFAULT 0,   -- sezonda ulaşılan en yüksek kademe (0–6)
  supheli    INTEGER NOT NULL DEFAULT 0,   -- puan yazılmayan şüpheli maç sayısı
  son_mac    TEXT,                         -- son yazılan maç (aynı maç iki kez yazılmasın)
  guncel     INTEGER NOT NULL DEFAULT 0,   -- ms
  PRIMARY KEY (uid, sezon)
);
