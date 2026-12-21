-- Göç 003 (v0.99.116, Görev 43): Ranked'de aynı iki oyuncunun günlük maç sayısı (günde 3 maçtan sonra puan yazılmaz). Yalnız yeni tablo ekler.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/003-tirman-cift.sql   (sunucu/ klasöründe; önce bu, sonra Worker dağıtımı)
-- Tablo yokken Worker sınır uygulamaz, puan bugünkü gibi yazılır (sıra ters olsa da bozulmaz).
-- Geri alma: DROP TABLE IF EXISTS tirman_cift;
CREATE TABLE IF NOT EXISTS tirman_cift (
  cift TEXT NOT NULL,   -- iki kimliğin ve günün tek yönlü özeti (kimlik yazılmaz)
  mac  TEXT NOT NULL,   -- maçın rastgele kodu
  gun  TEXT NOT NULL,   -- Türkiye günü: 2026-12-21
  PRIMARY KEY (cift, mac)
);
