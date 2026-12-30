// Görev 102 (D): ölçüm raporunun tek dosyalık sayfası. Dış kaynak, betik ve kimlik yok; telefon genişliğinde okunur.
// Çağıran: tools/olcum-rapor.js --sayfa [dosya.html]. Hesaplar burada, sorgular orada (deneme: tools/olcum-sayfa-test.js).
'use strict';
const ekGun = (g, n) => new Date(Date.parse(g) + n * 864e5).toISOString().slice(0, 10);
const say = (S, tur, bolum) => S.filter(r => r.tur === tur && (bolum == null || r.bolum === bolum)).reduce((t, r) => t + r.n, 0);

// Bölüm bölüm: o gün son Hikâye bölümü burası olanlar (gir − çık) ve 1 / 7 gün içinde dönmeyenler. Yalnız süresi dolmuş günler sayılır:
// ertesi gün için dünden, 7 gün için bir hafta öncesinden eski günler. huni: [{ gun, tur, bolum, n }], bugun ve ilk: 2027-01-04
function huniHesap(huni, bugun, ilk) {
  const net = {}, don = {}, B = {};
  huni.forEach(r => {
    const m = /^s_d([1-7])$/.exec(r.tur);
    if (r.tur === 's_gir' || r.tur === 's_cik') { const a = r.gun + '|' + r.bolum; net[a] = (net[a] || 0) + (r.tur === 's_gir' ? r.n : -r.n); }
    else if (m) { const a = ekGun(r.gun, -m[1]) + '|' + r.bolum; (don[a] = don[a] || [0, 0, 0, 0, 0, 0, 0, 0])[+m[1]] += r.n; }
  });
  Object.keys(net).forEach(a => {
    const [g, b] = a.split('|'), n = Math.max(0, net[a]); if (!n || g < ilk) return;
    const d = don[a] || [], x = B[b] || (B[b] = { bolum: +b, kalan1: 0, gitti1: 0, kalan7: 0, gitti7: 0 });
    if (ekGun(g, 1) < bugun) { x.kalan1 += n; x.gitti1 += Math.max(0, n - (d[1] || 0)); }
    if (ekGun(g, 7) < bugun) { x.kalan7 += n; x.gitti7 += Math.max(0, n - d.reduce((t, v) => t + v, 0)); }
  });
  return Object.values(B).filter(x => x.kalan1).sort((a, b) => a.bolum - b.bolum);
}
// Etkin oyuncuların k gün sonra da oynayanı; o günü henüz bitmemiş günler sayılmaz
function donus(oyuncu, k, bugun) {
  const G = {}; oyuncu.forEach(r => { (G[r.gun] = G[r.gun] || new Set()).add(r.uid); });
  let n = 0, t = 0; Object.keys(G).forEach(g => { const h = ekGun(g, k); if (h >= bugun) return; t += G[g].size; if (G[h]) G[g].forEach(u => { if (G[h].has(u)) n++; }); });
  return { n, t };
}
function bolumler(S) {
  const B = {};
  S.forEach(r => { const m = /^b_(gecis|olum|terk)$/.exec(r.tur); if (!m) return; const b = B[r.bolum] || (B[r.bolum] = { bolum: r.bolum, gecis: 0, olum: 0, terk: 0, sure: 0 }); b[m[1]] += r.n; if (m[1] === 'gecis') b.sure += r.s; });
  return Object.values(B).sort((a, b) => a.bolum - b.bolum);
}

const yz = (n, t) => t ? '%' + Math.round(100 * n / t) : '–', sayi = n => Number(n || 0).toLocaleString('tr-TR');
const cubuk = (n, en) => `<span class="iz"><i style="width:${en ? Math.max(n ? 1.5 : 0, 100 * n / en).toFixed(1) : 0}%"></i></span>`;
function sayfa({ gunSayi, bugun, sayac, oyuncu, huni }) {
  const ilk = ekGun(bugun, -gunSayi), yeni = say(sayac, 'yeni'), d1 = donus(oyuncu, 1, bugun), d7 = donus(oyuncu, 7, bugun);
  const kutu = (ad, deger, alt) => `<div class="kutu"><span>${ad}</span><b>${deger}</b><small>${alt}</small></div>`;
  const gunler = []; for (let g = ilk; g <= bugun; g = ekGun(g, 1)) gunler.push([g, new Set(oyuncu.filter(r => r.gun === g).map(r => r.uid)).size]);
  const enG = Math.max(1, ...gunler.map(g => g[1]));
  const adim = [['İlk açılış', yeni], ['İlk koşusu bitti', say(sayac, 'i_kosu')], ['Öğretim bitti', say(sayac, 'og_bitti')], ['1. bölümü geçti', say(sayac, 'b_ilk', 1)], ['İlk Günlük', say(sayac, 'i_gunluk')], ['İlk Kapışma', say(sayac, 'i_kapisma')], ['Başka bir gün döndü', say(sayac, 'i_don')]];
  const enA = Math.max(1, ...adim.map(a => a[1])), H = huniHesap(huni, bugun, ekGun(ilk, -7)), enH = Math.max(1, ...H.map(h => h.gitti1)), B = bolumler(sayac);
  const satirA = adim.map(a => `<tr><th>${a[0]}</th><td class="c">${cubuk(a[1], enA)}</td><td>${sayi(a[1])}</td><td>${yz(a[1], yeni)}</td></tr>`).join('');
  const satirH = H.map(h => `<tr><th>${h.bolum}</th><td class="c">${cubuk(h.gitti1, enH)}</td><td>${sayi(h.gitti1)} / ${sayi(h.kalan1)}</td><td>${h.kalan7 ? sayi(h.gitti7) + ' / ' + sayi(h.kalan7) : '–'}</td></tr>`).join('');
  const satirB = B.map(b => { const d = b.gecis + b.olum + b.terk; return `<tr><th>${b.bolum}</th><td class="c">${cubuk(b.gecis, d)}</td><td>${yz(b.gecis, d)}</td><td>${sayi(d)}</td><td>${sayi(b.olum)}</td><td>${sayi(b.terk)}</td><td>${b.gecis ? Math.round(b.sure / b.gecis) + ' sn' : '–'}</td></tr>`; }).join('');
  const bos = m => `<p class="not">${m}</p>`;
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Hoook ölçüm</title>
<style>
:root{color-scheme:light;--zemin:#f5f5f3;--yuz:#fff;--yazi:#191919;--soluk:#666;--cizgi:#e4e4e0;--iz:#ededea;--seri:#257de0}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--zemin:#111;--yuz:#191919;--yazi:#efefef;--soluk:#9c9c9c;--cizgi:#2d2d2d;--iz:#262626;--seri:#338ced}}
*{box-sizing:border-box}body{margin:0;background:var(--zemin);color:var(--yazi);font:15px/1.45 system-ui,sans-serif}
main{max-width:720px;margin:0 auto;padding:20px 14px 40px}h1{font-size:24px;line-height:1.2;margin:0}h2{font-size:17px;margin:0 0 4px}p{margin:0}.not{color:var(--soluk);font-size:13px}
section{background:var(--yuz);border-radius:12px;padding:14px;margin-top:14px}section .not{margin-bottom:10px}
.kutular{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:14px}@media (min-width:600px){.kutular{grid-template-columns:repeat(4,1fr)}}
.kutu{background:var(--yuz);border-radius:12px;padding:12px}.kutu span,.kutu small{display:block;color:var(--soluk);font-size:13px}.kutu b{display:block;font-size:28px;line-height:1.2}
table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}th,td{padding:7px 0 7px 8px;text-align:right;border-top:1px solid var(--cizgi);white-space:nowrap}
th:first-child{text-align:left;padding-left:0;font-weight:500;white-space:normal}thead th{color:var(--soluk);font-weight:400;border-top:0;white-space:normal;vertical-align:bottom}td.c{width:34%}
.iz{display:block;height:10px;background:var(--iz);border-radius:0 4px 4px 0}.iz i{display:block;height:10px;background:var(--seri);border-radius:0 4px 4px 0}
.dar td.c{width:20%}.dar th,.dar td{padding-left:6px}
</style></head><body><main>
<h1>Hoook ölçüm</h1><p class="not">Son ${gunSayi} gün · ${bugun} · yalnız toplam sayılar</p>
<div class="kutular">${kutu('Yeni oyuncu', sayi(yeni), 'ilk kez açan cihaz')}${kutu('Açılış', sayi(say(sayac, 'acilis')), 'bütün oyuncular')}${kutu('Ertesi gün dönen', yz(d1.n, d1.t), `${sayi(d1.n)} / ${sayi(d1.t)}`)}${kutu('7. gün dönen', yz(d7.n, d7.t), `${sayi(d7.n)} / ${sayi(d7.t)}`)}</div>
<section><h2>Günlük etkin oyuncu</h2><p class="not">Bugün henüz bitmedi.</p><table><tbody>${gunler.map(g => `<tr><th>${g[0].slice(8)}.${g[0].slice(5, 7)}</th><td class="c" style="width:70%">${cubuk(g[1], enG)}</td><td>${sayi(g[1])}</td></tr>`).join('')}</tbody></table></section>
<section><h2>İlk oturum</h2><p class="not">Yüzde, ilk açılışa göredir. Adımların sırası oyuncuya göre değişebilir.</p><table><thead><tr><th>Adım</th><th></th><th>Oyuncu</th><th>Oran</th></tr></thead><tbody>${satirA}</tbody></table></section>
<section><h2>Nerede bırakıyorlar</h2><p class="not">O gün son olarak bu bölümü oynayıp dönmeyenler / o gün burada kalanlar. Çubuk ertesi gün dönmeyenleri gösterir.</p>${H.length ? `<table><thead><tr><th>Bölüm</th><th></th><th>Ertesi gün dönmeyen</th><th>7 gün dönmeyen</th></tr></thead><tbody>${satirH}</tbody></table>` : bos('Henüz süresi dolmuş gün yok.')}
<p class="not" style="margin:10px 0 0">Sapma: son gönderimden sonraki 20 saniye içinde çıkıp hiç dönmeyen ya da çevrimdışı kalan oyuncunun son bölümü eksik sayılır. Aynı kişi farklı günlerde yeniden sayılır.</p></section>
<section><h2>Bölümler</h2><p class="not">Çubuk ve yüzde: geçilen deneme oranı.</p>${B.length ? `<table class="dar"><thead><tr><th>Bölüm</th><th></th><th>Geçme</th><th>Deneme</th><th>Yanma</th><th>Çıkma</th><th>Ort. süre</th></tr></thead><tbody>${satirB}</tbody></table>` : bos('Kayıt yok.')}</section>
</main></body></html>
`;
}
module.exports = { sayfa, huniHesap, donus, bolumler, ekGun };
