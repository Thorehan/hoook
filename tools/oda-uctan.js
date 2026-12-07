/* Hoook · arkadaş odası uçtan uca ölçüm (Görev 5a). Gerçek zamanlı: iki istemci (js/oda.js bağlantı kodu + kapisma.js ağ
   modu + botlar) yerel oda sunucusuna (tools/sahte-sunucu.js: gerçek Worker ve oda nesnesi kodu) bağlanır ve maç oynar.
   Ağ koşulları ayrı sunucularda: gecikme (tek yön), titreme, konum paketi kaybı.
   Kabul: kazanan ve neden, aynı botların ağsız maçıyla (Mac.kostur) AYNI olmalı (karar sim zamanına göre, ağdan bağımsız).
   Ölçülen: kendi maçın bitince kararın gelme süresi, rakibin çizim gecikmesi, maç başına sunucuya gelen ileti (istek birimi),
   depo yazımı. Kopma: maçta bir taraf bağlantıyı keser → ~5 sn sonra öbürü kazanır; bekleme odasında 30 sn içinde dönen
   aynı koltuğa oturur.
   Kullanım: node tools/oda-uctan.js [hizli]   (hizli: yalnız gecikmesiz koşul ve kopma; ~1 dk)
   Canlı kip (v0.99.56): node tools/oda-uctan.js canli → GERÇEK Worker'a (js/online.js AYAR.url) anonim Firebase hesabıyla bağlanır;
   30 Saniye: iki istemci protokol 2 → puan, biri 1 → hız; v0.99.58: iki istemci 3 → puan + makaralı parkur, 3/2 → makarasız; her odada bir rövanş (kural korunuyor mu). Gerçek sunucuda 6 oda açar. */
'use strict';
const S = require('./sahte-sunucu.js');
const K = require('../js/kapisma.js');
const AG = require('../js/kapisma-ag.js');
const HIZLI = process.argv.includes('hizli');
// v0.99.55: istemcinin gönderdiği protokol (oda.js AG.ISTEMCI_P). Varsayılan güncel protokol (puan kuralı yolu); ODA_P=1 eski istemci
AG.ISTEMCI_P = +process.env.ODA_P || AG.PROTOKOL;

// js/oda.js'i Node'da yükle (tarayıcı ortamının kullandığı kısmı)
function odaIstemci(port, onl) {
  const ONL = onl || { ayar: () => ({ url: 'http://127.0.0.1:' + port }), acik: () => true,
    oturum: () => fetch('http://127.0.0.1:' + port + '/v1/accounts:signUp', { method: 'POST' }).then(r => r.json()).then(y => ({ belge: y.idToken })) };
  const eski = global.window; global.window = { KuyuOnline: ONL, KuyuKapismaAg: AG };
  delete require.cache[require.resolve('../js/oda.js')]; require('../js/oda.js');
  const O = global.window.KuyuOda; global.window = eski; return O;
}
const bekle = ms => new Promise(r => setTimeout(r, ms));

// Bir oyuncu: bağlantı + (maç sırasında) gerçek zamanlı sim; game.js kapAgGonder ile aynı gönderim
function Oyuncu(O, ad, guc) {
  this.O = O; this.ad = ad; this.guc = guc; this.gelen = []; this.mac = null; this.sonuc = null; this.gecikmeler = [];
}
Oyuncu.prototype.dinle = function (m) {
  this.gelen.push(m);
  if (m.t === 'basla' && !m.geri) this.basla(m);
  else if (m.t === 'k' && this.mac) this.mac.rakip.ekle(m.o, m.d);
  else if (m.t === 'sonuc' && this.mac) { this.sonuc = m; this.sonucAn = Date.now(); clearInterval(this.iv); }
};
Oyuncu.prototype.baglan = function (kod, token) { this.b = new this.O.Baglanti(kod, token, { ad: this.ad, gor: {}, enY: 999 }, m => this.dinle(m)); };
Oyuncu.prototype.basla = function (m) {
  const tohum = K.havuzTohum(m.mod, K.rng(m.tohum));
  this.tohum = tohum; this.mod = m.mod; this.tur = m.tur; this.kural = m.kural || 'hiz'; this.sonuc = null; this.sonAn = null;
  const rakip = new K.AgKaynagi('o');
  this.makara = m.makara === true; // v0.99.57: sunucu iki taraf protokol 3 ise makaralı parkur der (oyunda game.js acikT.makara)
  this.mac = new K.Mac({ mod: m.mod, tohum, rakip, acik: Object.assign(K.acikTurler(999), { makara: this.makara }), ag: true, oyuncuBot: new K.Bot(this.guc, tohum ^ (this.guc + 1) * 7919) });
  const M = this.mac, b = this.b, bas = b.yerelAn(m.baslaAn);
  let buf = [], ornekT = 0, paketT = -1, sonGitti = false, acc = 0, onceki = null;
  clearInterval(this.iv);
  this.iv = setInterval(() => {
    const simdi = Date.now(); if (simdi < bas) return;
    if (onceki == null) onceki = bas;
    acc += (simdi - onceki) / 1000; onceki = simdi;
    let n = 0; while (acc >= 1 / 120 && n < 40 && !M.bitti) { M.adim(); acc -= 1 / 120; n++; }
    if (M.bitti || sonGitti) return;
    const T = M.oy.s.t;
    if (T + 1e-9 >= ornekT) { buf.push(AG.ornek(M.oy.durum())); ornekT = Math.floor(T * 10 + 1e-6) / 10 + 0.1; if (buf.length > 20) buf.shift(); }
    // rakibin çizim gecikmesi (uyarlanan) ve donuk kaldığı pay
    if (M.t > 3 && !M.oySon && Math.random() < 0.05) { const R = M.rakip, du = R.durum(); this.gecikmeler.push(R.gec); this.donuk = (this.donuk || 0) + (du.donuk ? 1 : 0); this.olc = (this.olc || 0) + 1; }
    if (M.t - paketT >= AG.PAKET_MS / 1000 || M.oySon) {
      if (b.gonder({ t: 'k', tur: this.tur, o: buf, d: M.ozet() })) { buf = []; paketT = M.t; if (M.oySon) { sonGitti = true; this.sonAn = Date.now(); } }
    }
  }, 4);
};

// Aynı maçın ağsız sonucu (iki bot, aynı tohum, aynı bot tohumları)
function agsiz(mod, tohum, gA, gB, kural, makara) {
  const ac = Object.assign(K.acikTurler(999), { makara: !!makara });
  const a = new K.Taraf(mod, K.parkur(mod, tohum, ac, K.suTakvim(null)), K.suTakvim(null));
  const b = new K.Taraf(mod, K.parkur(mod, tohum, ac, K.suTakvim(null)), K.suTakvim(null));
  const ba = new K.Bot(gA, tohum ^ (gA + 1) * 7919), bb = new K.Bot(gB, tohum ^ (gB + 1) * 7919);
  for (let i = 0; i < 120 * 400; i++) {
    if (!a.bitti && a.s.status === 'play' && !AG.sonMu(mod, AG.ozet(a.durum()))) ba.adim(a.s);
    if (!b.bitti && b.s.status === 'play' && !AG.sonMu(mod, AG.ozet(b.durum()))) bb.adim(b.s);
    if (!AG.sonMu(mod, AG.ozet(a.durum()))) a.adim();
    if (!AG.sonMu(mod, AG.ozet(b.durum()))) b.adim();
    const k = AG.agKarar(mod, AG.ozet(a.durum()), AG.ozet(b.durum()), kural);
    if (k) return k;
  }
  return null;
}

async function odaKur(port, mod) {
  const O = odaIstemci(port);
  const A = new Oyuncu(O, 'Kuran', 3), B = new Oyuncu(O, 'Misafir', 1);
  const o = await O.kur(mod);
  A.baglan(o.kod, o.token); await bekle(700);
  B.baglan(o.kod, null); await bekle(900);
  return { O, A, B, kod: o.kod };
}
async function macOyna(sunucu, ad, mod, sonra) {
  const { A, B } = await odaKur(sunucu.port, mod);
  const once = A.b.olcum.giden + B.b.olcum.giden;
  A.b.gonder({ t: 'basla' });
  if (sonra) await sonra(A, B);
  for (let i = 0; i < 260 && !(A.sonuc && B.sonuc); i++) await bekle(1000);
  await bekle(300);
  const s = A.sonuc;
  if (!s) console.log('  [başlamadı] ' + ad + ' ' + mod + ' kuran: ' + A.gelen.map(m => m.t + (m.kod ? ':' + m.kod : '')).join(',') + ' · misafir: ' + B.gelen.map(m => m.t + (m.kod ? ':' + m.kod : '')).join(','));
  const ref = s && agsiz(A.mod, A.tohum, 3, 1, A.kural, A.makara);
  const refKaz = ref && (ref.kazanan === 'a' ? 'kuran' : ref.kazanan === 'b' ? 'misafir' : 'berabere');
  const gelen = A.b.olcum.giden + B.b.olcum.giden - once;
  const r = { ad, mod, kazanan: s && s.kazanan, neden: s && s.neden, beklenen: refKaz + '/' + (ref && ref.neden), ayni: !!s && s.kazanan === refKaz && s.neden === ref.neden,
    ikiTarafAyni: !!(A.sonuc && B.sonuc && A.sonuc.kazanan === B.sonuc.kazanan), makara: (A.makara ? 'var' : 'yok') + '/' + (B.makara ? 'var' : 'yok'),
    kararSn: [A, B].filter(x => x.sonAn).map(x => ((x.sonucAn - x.sonAn) / 1000).toFixed(2)),
    rakipGeri: ort(A.gecikmeler.concat(B.gecikmeler)).toFixed(2), donuk: Math.round(100 * ((A.donuk || 0) + (B.donuk || 0)) / Math.max(1, (A.olc || 0) + (B.olc || 0))), gelenIleti: gelen, macSn: s && s.d && Math.max(s.d.kuran ? s.d.kuran.T : 0, s.d.misafir ? s.d.misafir.T : 0).toFixed(1) };
  A.b.kapat(); B.b.kapat();
  return r;
}
const ort = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

async function sunucuAc(ag) {
  const k = S.kur({ ag });
  await new Promise(r => k.sunucu.listen(0, '127.0.0.1', r)); // boş bir port
  return { port: k.sunucu.address().port, k, kapat: () => k.sunucu.close() };
}

// ---------- canlı kip: gerçek Worker ----------
async function canli() {
  const ONLINE = require('../js/online.js'), url = ONLINE.AYAR.url, anahtar = ONLINE.AYAR.firebase;
  const saglik = await fetch(url + '/oda/saglik').then(r => r.json()).catch(e => ({ hata: String(e) }));
  console.log('Canlı Worker: ' + url + ' · /oda/saglik ' + JSON.stringify(saglik));
  let belge = null; // tek anonim hesap (odayı kuran); WebSocket kimlik istemez
  const ONL = { ayar: () => ({ url }), acik: () => true, oturum: async () => {
    if (belge) return { belge };
    const y = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + encodeURIComponent(anahtar), { method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: 'https://thorehan.github.io/' }, body: JSON.stringify({ returnSecureToken: true }) }).then(r => r.json());
    if (!y.idToken) throw new Error('anonim giriş: ' + JSON.stringify(y.error || y).slice(0, 200));
    belge = y.idToken; return { belge };
  } };
  const O = odaIstemci(0, ONL);
  let hata = 0;
  const tek = async (pA, pB) => {
    const A = new Oyuncu(O, 'Kuran', 3), B = new Oyuncu(O, 'Misafir', 1);
    const o = await O.kur('otuz');
    AG.ISTEMCI_P = pA; A.baglan(o.kod, o.token); await bekle(1500);
    AG.ISTEMCI_P = pB; B.baglan(o.kod, null); await bekle(1500);
    const sonuclar = [];
    for (let tur = 1; tur <= 2; tur++) {
      A.sonuc = B.sonuc = null;
      if (tur === 1) A.b.gonder({ t: 'basla' }); else { A.b.gonder({ t: 'rovans' }); B.b.gonder({ t: 'rovans' }); }
      for (let i = 0; i < 90 && !(A.sonuc && B.sonuc); i++) await bekle(1000);
      await bekle(300);
      const s = A.sonuc, ref = s && agsiz(A.mod, A.tohum, 3, 1, A.kural, A.makara);
      const refKaz = ref && (ref.kazanan === 'a' ? 'kuran' : ref.kazanan === 'b' ? 'misafir' : 'berabere');
      const beklenenKural = pA >= 2 && pB >= 2 ? 'puan' : 'hiz';
      const beklenenMakara = pA >= 3 && pB >= 3; // v0.99.58: protokol 3 → makaralı parkur
      const iyi = !!s && A.makara === beklenenMakara && B.makara === beklenenMakara && A.kural === beklenenKural && B.kural === beklenenKural && s.neden === beklenenKural && s.kazanan === refKaz && s.neden === ref.neden && B.sonuc && B.sonuc.kazanan === s.kazanan;
      if (!iyi) hata++;
      sonuclar.push('tur ' + tur + (tur === 2 ? ' (rövanş)' : '') + ': kural ' + A.kural + '/' + B.kural + ' · makara ' + (A.makara ? 'var' : 'yok') + '/' + (B.makara ? 'var' : 'yok') + ' · sonuç ' + (s ? s.kazanan + '/' + s.neden : 'yok') +
        ' · beklenen ' + refKaz + '/' + (ref && ref.neden) + ' ' + (iyi ? '✓' : '✗'));
    }
    console.log('  protokol ' + pA + '/' + pB + ' (kuran/misafir, oda ' + o.kod + '): ' + sonuclar.join(' · '));
    A.b.kapat(); B.b.kapat();
  };
  console.log('30 Saniye odaları (kuran İyi bot, misafir Orta bot; beklenen: aynı botların ağsız maçı, odanın kuralıyla):');
  await tek(3, 3);
  await tek(3, 2);
  await tek(2, 2);
  await tek(1, 2);
  await tek(2, 1);
  await tek(1, 1);
  console.log(hata ? hata + ' HATA' : 'Tamam: hata yok');
  process.exit(hata ? 1 : 0);
}

(async () => {
  if (process.argv.includes('canli')) return canli();
  const kosullar = HIZLI ? [['gecikmesiz', { gecikme: 0, titreme: 0, kayip: 0 }]]
    : [['gecikmesiz', { gecikme: 0, titreme: 0, kayip: 0 }], ['200 ms ±60, %5 kayıp', { gecikme: 200, titreme: 60, kayip: 0.05 }], ['1 sn ±200, %10 kayıp', { gecikme: 1000, titreme: 200, kayip: 0.1 }]];
  const sunucular = {};
  for (const [ad, ag] of kosullar) sunucular[ad] = await sunucuAc(ag);
  let hata = 0;
  // üç mod × her koşul, aynı anda (ayrı odalar)
  const isler = [];
  for (const [ad] of kosullar) for (const mod of AG.MODLAR) isler.push(macOyna(sunucular[ad], ad, mod));
  const sonuc = await Promise.all(isler);
  console.log('Maçlar (kuran İyi bot, misafir Orta bot; beklenen: aynı botların ağsız maçı):');
  for (const r of sonuc) {
    console.log('  ' + r.ad.padEnd(22) + r.mod.padEnd(6) + ' makara ' + r.makara + ' sonuç ' + (r.kazanan + '/' + r.neden).padEnd(18) + ' beklenen ' + r.beklenen.padEnd(18) +
      (r.ayni && r.ikiTarafAyni ? ' ✓' : ' ✗') + ' · maç ' + r.macSn + ' sn · karar ' + r.kararSn.join('/') + ' sn sonra · rakip ' + r.rakipGeri + ' sn geriden çizilir, %' + r.donuk + ' donuk · sunucuya ' + r.gelenIleti + ' ileti (iki oyuncu)');
    if (!r.ayni || !r.ikiTarafAyni) hata++;
  }
  // depo yazımı (bütün odalar)
  for (const [ad] of kosullar) { let y = 0, n = 0; for (const o of sunucular[ad].k.odalar.values()) { y += o.ctx.yazim; n++; } console.log('  depo yazımı (' + ad + '): ' + n + ' oda, ' + y + ' yazım'); }

  // kopma: maç sürerken misafirin soketi kopar ve dönmez → kuran ~5 sn sonra kazanır
  const S0 = sunucular.gecikmesiz;
  const kop = await macOyna(S0, 'gecikmesiz', 'yaris', async (A, B) => {
    await bekle(5000 + 8000);
    B.b.bitti = true; B.koptuAn = Date.now(); clearInterval(B.iv); try { B.b.ws.close(); } catch (e) { /* */ }
    for (let i = 0; i < 20 && !A.sonuc; i++) await bekle(500);
    A.kopmaSn = ((A.sonucAn - B.koptuAn) / 1000).toFixed(1);
    console.log('Kopma: misafir maçın 8. sn\'sinde koptu → kuran ' + A.kopmaSn + ' sn sonra ' + (A.sonuc && A.sonuc.kazanan === 'kuran' && A.sonuc.neden === 'kopma' ? 'kazandı (kopma) ✓' : 'HATA ' + JSON.stringify(A.sonuc)));
    if (!(A.sonuc && A.sonuc.kazanan === 'kuran' && A.sonuc.neden === 'kopma')) hata++;
    B.sonuc = A.sonuc;
  });
  void kop;
  // kısa kopma: maçta 2 sn kopup dönen misafir maçı sürdürür (karar değişmez)
  const kisa = await macOyna(S0, 'gecikmesiz', 'su', async (A, B) => {
    await bekle(5000 + 6000);
    const ws = B.b.ws; try { ws.close(); } catch (e) { /* oda.js yeniden bağlanır */ }
  });
  console.log('Kısa kopma (Sudan Kaç, misafir 6. sn\'de bağlantısını kaybedip yeniden bağlanır): sonuç ' + kisa.kazanan + '/' + kisa.neden + ' beklenen ' + kisa.beklenen + (kisa.ayni ? ' ✓' : ' ✗'));
  if (!kisa.ayni) hata++;
  // bekleme odasında kopup dönme: aynı koltuk
  const { A: A2, B: B2 } = await odaKur(S0.port, 'otuz');
  const tok = B2.b.token; try { B2.b.ws.close(); } catch (e) { /* */ }
  await bekle(2500);
  const oda = A2.gelen.filter(m => m.t === 'oda').pop();
  const ok = B2.b.koltuk === 'misafir' && B2.b.token === tok && oda && oda.misafir && oda.misafir.bagli;
  console.log('Bekleme odasında kopup dönme: ' + (ok ? 'aynı koltuk, bağlı ✓' : 'HATA'));
  if (!ok) hata++;
  A2.b.kapat(); B2.b.kapat();
  for (const k in sunucular) sunucular[k].kapat();
  console.log(hata ? hata + ' HATA' : 'Tamam: hata yok');
  process.exit(hata ? 1 : 0);
})();
