// Servis çalışanı: Hoook'u (eski adı Kuyu) telefona kurulabilir ve internetsiz açılabilir yapar (Pofi'deki yapının sade hâli).
// Kod (html, js, css, manifest) her zaman önce ağdan, tarayıcı önbelleğini atlayarak alınır; böylece güncellemeden
// sonra eski ve yeni dosyalar karışmaz. Ağ yoksa son kaydedilen sürüm açılır.
// Görseller önbellekten gelir (değişmezler; değişirse adları değişir).
// Liste elle tutulur; tools/kontrol.js index.html'in yüklediği her dosyanın burada ve diskte olduğunu denetler.
// Her kod dosyası önbellekte TEK kayıt tutar (?v= etiketi atılır, hep en son alınan sürüm). Sayfa açılışları
// index.html kaydına yazılır. Böylece internetsiz açılış en son sürümü açar ve önbellek her sürümde şişmez.
// v1'de her ?v= ayrı kaydediliyordu ve internetsizken en ESKİ kayıt açılıyordu; v2 eskisini silerek başlar.
// v0.73: ad Hoook oldu, adres /hoook/. Önbellek adları değişti; eski kuyu-* önbellekleri silinir.
// Aynı sitedeki (thorehan.github.io) başka oyunların önbelleklerine dokunulmaz (önceden hepsi siliniyordu).
const CODE = 'hoook-code-v2'; // v0.99.26: gizlilik sayfası ve sayfa anahtarı düzeltmesi
const MEDIA = 'hoook-media-v1';

const CORE = [
  './', 'index.html', 'privacy.html', 'terms.html', 'manifest.webmanifest',
  'css/kuyu.css', 'css/ekranlar.css', 'css/arayuz.css', 'css/cila.css', 'css/takim.css',
  'js/gorunum.js', 'js/dil/en.js', 'js/dil.js', 'js/engine.js', 'js/levels.js', 'js/bolumler.js', 'js/pilot.js', 'js/pilot2.js', 'js/uyarlama.js', 'js/gen.js', 'js/sarnic.js', 'js/kapisma-ag.js', 'js/yaris-parca.js', 'js/yaris.js', 'js/ogretim.js', 'js/kayit.js', 'js/kapisma.js', 'js/rank.js', 'js/odul.js', 'js/gorevler.js', 'js/ekonomi.js', 'js/pass.js', 'js/istatistik.js', 'js/muzik.js', 'js/notlar.js', 'js/hayalet.js', 'js/online.js', 'js/oda.js', 'js/karakter.js', 'js/odul-ciz.js', 'js/gecis.js', 'js/ikon.js', 'js/sonuc.js', 'js/reklam.js', 'js/paket.js', 'js/tanitim.js', 'js/sira.js', 'js/giris-kopru.js', 'js/hesap.js', 'js/game.js', 'js/screens.js', 'js/hesap-ekran.js', 'js/bildir.js', 'js/magaza.js', 'js/magaza-kopru.js', 'js/magaza-ekran.js', 'js/takim.js', 'js/takim-his.js', 'js/arkadas.js', 'js/canli.js', 'js/olcum.js',
];
const CORE_MEDIA = [
  'assets/funday-morning-logo.webp',
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-180.png',
  // v0.99.73: yazı tipleri pakette (Google Fonts yerine); değişmezler, değişirse adları değişir
  'fonts/baloo2-latin.woff2', 'fonts/baloo2-latin-ext.woff2', 'fonts/figtree-latin.woff2', 'fonts/figtree-latin-ext.woff2',
];

// Bir dosya alınamazsa kurulum durmaz (o dosya ilk kullanıldığında yine önbelleğe girer).
async function precache() {
  const base = new URL('./', location.href);
  const code = await caches.open(CODE), media = await caches.open(MEDIA);
  await Promise.all([
    ...CORE.map(async p => {
      const url = new URL(p, base).href;
      try { const r = await fetch(url, { cache: 'no-cache' }); if (r.ok && r.status === 200) await code.put(url, r); } catch (e) { /* ağ yok */ }
    }),
    ...CORE_MEDIA.map(async p => {
      const url = new URL(p, base).href;
      try { if (await media.match(url)) return; const r = await fetch(url); if (r.ok && r.status === 200) await media.put(url, r); } catch (e) { /* ağ yok */ }
    }),
  ]);
}

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(precache()); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (/^(kuyu|hoook)-/.test(k) && ![CODE, MEDIA].includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

const isMedia = url => /\/assets\/.*\.(webp|png|jpg|svg|mp3|ogg|m4a)$/.test(url.pathname) || /\/fonts\/.*\.woff2$/.test(url.pathname); // müzik dosyaları da (v0.32), yazı tipleri (v0.99.73)

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // başka sitelerin istekleri tarayıcıya kalsın
  if (isMedia(url)) {
    e.respondWith((async () => {
      const cache = await caches.open(MEDIA);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.status === 200) cache.put(req, res.clone()).catch(() => {});
      return res;
    })());
    return;
  }
  // Önbellek anahtarı: sorgu (?v=, ?bolum=, ?mod=) atılmış adres; sayfa açılışları index.html.
  // v0.99.26: yalnız oyunun kendi sayfası (/hoook/ ya da index.html) index.html sayılır; privacy.html gibi sayfalar kendi adıyla
  const oyunSayfasi = req.mode === 'navigate' && (/\/$/.test(url.pathname) || /\/index\.html$/.test(url.pathname));
  const key = oyunSayfasi ? new URL('index.html', location.href).href : url.origin + url.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(CODE);
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok && res.status === 200) cache.put(key, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      // ağ yok: son kaydedilen (en yeni) dosya açılır
      const hit = await cache.match(key);
      if (hit) return hit;
      throw err;
    }
  })());
});
