-- Göç 007 (Görev 62, güvenlik incelemesi): bağlı hesap işareti ve silmeyle sıfırlanmayan günlük sınır (docs/kalici-giris.md §14). Yalnız iki yeni tablo ekler, eski veriye dokunmaz.
--   npx wrangler@4 d1 execute hoook-skor --remote --file=goc/007-hesap-sinir.sql   (sunucu/ klasöründe; önce bu, sonra Worker dağıtımı)
-- Tablolar yokken Worker önceki gibi çalışır (sınırlar yalnız kayit satırından okunur, bağlı hesap yalnız kayit satırından tanınır).
-- Geri alma (önce Worker eski sürüme döndürülür): DROP TABLE IF EXISTS hesap_sinir; DROP TABLE IF EXISTS hesap_bagli;
CREATE TABLE IF NOT EXISTS hesap_bagli (
  uid   TEXT    PRIMARY KEY,            -- Google'a bağlı hesabın Firebase kimliği; hesap silinince silinir
  zaman INTEGER NOT NULL                -- ilk görüldüğü an, ms
);
CREATE TABLE IF NOT EXISTS hesap_sinir (
  anahtar TEXT    PRIMARY KEY,          -- kimliğin ve günün tek yönlü özeti (kimlik yazılmaz); hesap silinince de kalır, en çok 2 gün sonra silinir
  gun     INTEGER NOT NULL,             -- gün no
  n       INTEGER NOT NULL,             -- o günkü yazma, yedekleme, taşıma ve silme sayısı
  zaman   INTEGER NOT NULL DEFAULT 0,   -- son kayıt yazma, ms (silinip yeniden yazılan hesapta en az ara)
  silindi INTEGER NOT NULL DEFAULT 0    -- hesap silme anı, ms (öbür cihazdaki eski oturum hesap_bagli satırını geri yazmasın)
);
