-- Kuyu · skor tablosu (Cloudflare D1 / SQLite). Kurulum: docs/online-kurulum.md
--   npx wrangler@4 d1 execute hoook-skor --remote --file=schema.sql
-- Oyuncu başına tahtada tek satır; uid Firebase kimliğidir (listede dönmez).
CREATE TABLE IF NOT EXISTS skorlar (
  tahta TEXT    NOT NULL,                -- h-2026-11-23 haftalık (pazartesi), g-2026-11-23 günlük
  uid   TEXT    NOT NULL,
  ad    TEXT    NOT NULL,
  puan  INTEGER NOT NULL,
  metre INTEGER NOT NULL DEFAULT 0,
  zaman INTEGER NOT NULL,                -- ms, en iyi puanın yazıldığı an (eşitlikte önce gelen üstte)
  PRIMARY KEY (tahta, uid)
);
CREATE INDEX IF NOT EXISTS skorlar_sira ON skorlar (tahta, puan DESC, zaman ASC);
-- Oyuncu başına son gönderim (hız sınırı)
CREATE TABLE IF NOT EXISTS gonderim (
  uid   TEXT    PRIMARY KEY,
  zaman INTEGER NOT NULL
);

-- Ölçüm (İstişare 7/8, Törehan 30/11): gün × olay × bölüm sayaçları. Kişisel veri yok, yalnız toplamlar.
--   tur: acilis · b_gecis / b_olum / b_terk (Hikâye bölümü, bolum = bölüm no) · g_… / h_… (Günlük / Haftalık, bolum = 0)
--   sure: toplam saniye · ilerleme: ölüm ve terkte bölümün yüzde kaçına gelindi (toplam)
CREATE TABLE IF NOT EXISTS olay_sayac (
  gun      TEXT    NOT NULL,
  tur      TEXT    NOT NULL,
  bolum    INTEGER NOT NULL,
  sayi     INTEGER NOT NULL,
  sure     INTEGER NOT NULL DEFAULT 0,
  ilerleme INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (gun, tur, bolum)
);
-- Günlük etkin oyuncu (anonim Firebase kimliği; ertesi gün dönüş oranı için). 60 günden eski satırlar silinebilir.
CREATE TABLE IF NOT EXISTS olay_oyuncu (
  gun TEXT NOT NULL,
  uid TEXT NOT NULL,
  PRIMARY KEY (gun, uid)
);

-- Kapalı deneme grubu (v0.99.86, Görev 24; göç sunucu/goc/001-olay-grup.sql): grup × olay × bölüm toplamları, gün sütunu yok.
-- Yalnız ?deneme=<etiket> bağlantısıyla gelen cihazların sayaçları; kimlik, cihaz ya da kişi bazında satır yok.
-- Worker tabloyu ilk grup satırında kendisi de kurar (CREATE IF NOT EXISTS).
CREATE TABLE IF NOT EXISTS olay_grup (
  grup     TEXT    NOT NULL,              -- [a-z0-9]{1,8}, ör. d1
  tur      TEXT    NOT NULL,
  bolum    INTEGER NOT NULL,
  sayi     INTEGER NOT NULL,
  sure     INTEGER NOT NULL DEFAULT 0,
  ilerleme INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (grup, tur, bolum)
);

-- Arkadaş odası (Görev 5a). Worker bu tabloları ilk istekte kendisi de kurar (CREATE IF NOT EXISTS).
-- Etkin oda kodları (çakışma ve "var mı" denetimi; oda 2 saat sonra biter, satır sonra silinir)
CREATE TABLE IF NOT EXISTS oda (
  kod   TEXT    PRIMARY KEY,
  bitis INTEGER NOT NULL
);
-- Hız sınırı: yanlış kod (IP'nin 10 dk'lık pencereye bağlı özeti) ve oda kurma (oyuncu); geçmiş pencereler silinir
CREATE TABLE IF NOT EXISTS oda_sinir (
  anahtar TEXT    PRIMARY KEY,
  pencere INTEGER NOT NULL,
  n       INTEGER NOT NULL
);

-- Tırmanma yarışı Ranked denemesi (v0.99.113, Görev 41; göç sunucu/goc/002-tirman-rank.sql). Yalnız sunucu yazar. Worker bu tabloyu
-- kendisi KURMAZ: tablo yokken Ranked kapalı görünür (/oda/saglik → tirmanRanked false).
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

-- Ranked: aynı iki oyuncunun günlük maç sayısı (v0.99.116, göç goc/003-tirman-cift.sql); gün bitince silinir
CREATE TABLE IF NOT EXISTS tirman_cift (
  cift TEXT NOT NULL,   -- iki kimliğin ve günün tek yönlü özeti (kimlik yazılmaz)
  mac  TEXT NOT NULL,   -- maçın rastgele kodu
  gun  TEXT NOT NULL,   -- Türkiye günü: 2026-12-21
  PRIMARY KEY (cift, mac)
);

-- Yarış başarımları ve kazanılan ödüller (v0.99.128, göç goc/004-tirman-odul.sql). Yalnız sunucu yazar; Worker bu tabloları kendisi KURMAZ.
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

-- Gölge kipi sayacı (v0.99.134, göç goc/005-golge.sql): kimlik yok, yalnız gün × sonuç × kaba neden × tarayıcı ailesi
CREATE TABLE IF NOT EXISTS golge_sayac (
  gun    TEXT    NOT NULL,             -- Türkiye günü: 2026-12-22
  sonuc  TEXT    NOT NULL,             -- tuttu | tutmadi | kayit-yok | motor-farkli | oynatilamadi
  neden  TEXT    NOT NULL DEFAULT '',  -- kaba neden: bitis, yukseklik, dusus, uctam · eski, eksik, bozuk · hata, yeniden, gec
  aile   TEXT    NOT NULL,             -- safari | chrome | obur
  n      INTEGER NOT NULL DEFAULT 0,   -- taraf sayısı (bir maç en çok 2)
  gec    INTEGER NOT NULL DEFAULT 0,   -- karar anında oynatması bitmemiş taraf sayısı
  PRIMARY KEY (gun, sonuc, neden, aile)
);

-- Bağlı oyuncunun kaydı ve çakışma yedeği (v0.99.140, göç goc/006-kayit.sql). Kayıt hareketsizlikten silinmez, oyuncu hesabını silene kadar durur.
CREATE TABLE IF NOT EXISTS kayit (
  uid    TEXT    PRIMARY KEY,           -- Firebase kimliği (hiçbir yanıtta dönmez)
  surum  INTEGER NOT NULL,              -- her yazmada bir artar; cihaz bildiği sürümü söyler, tutmazsa yazılmaz
  veri   TEXT    NOT NULL,              -- oyun kaydı (istemcinin beyanı; rank, ödül ve puan buradan okunmaz)
  bolum  INTEGER NOT NULL,              -- çakışma kartı için özet: geçilen bölüm
  yildiz INTEGER NOT NULL,
  oyun   INTEGER NOT NULL,              -- son oynama, ms
  bicim  INTEGER NOT NULL,              -- kayıt biçimi; eski sayfa yeni kaydı ezmesin
  guncel INTEGER NOT NULL,              -- son yazma, ms
  gun    INTEGER NOT NULL,              -- günlük yazma sınırı: gün no ve o günkü yazma
  gun_n  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS kayit_yedek (
  uid    TEXT    PRIMARY KEY,           -- çakışmada seçilmeyen kayıt; 30 gün sonra silinir
  veri   TEXT    NOT NULL,
  bolum  INTEGER NOT NULL,
  yildiz INTEGER NOT NULL,
  oyun   INTEGER NOT NULL,
  bicim  INTEGER NOT NULL,
  zaman  INTEGER NOT NULL
);

-- Göç 007 (goc/007-hesap-sinir.sql): bağlı hesap işareti (yarış ödülleri hareketsizlikten silinmesin) ve silmeyle sıfırlanmayan günlük sınır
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

-- Göç 008 (goc/008-abonelik.sql): sezon kartı aboneliği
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

-- Göç 009 (Görev 81): adı bildirme ve yönetici gizlemesi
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
