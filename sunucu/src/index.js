// Kuyu · skor sunucusu (Cloudflare Worker + D1). Kurulum: docs/online-kurulum.md
//
// Uçlar:
//   GET  /tablo?tahta=h-2026-11-23&n=100   → { satirlar: [{ ad, puan, metre }], toplam }   (giriş gerekmez; &kim=1: satırın kısa özeti, bildir.js)
//   POST /ad/bildir { tahta, kim }         → { ok }                                     (sıralamadaki adı bildirme; bildir.js, göç 009)
//   POST /skor  { tahta, ad, puan, metre, k? } → { yazildi, sira, toplam, puan }         (Firebase kimlik belgesi gerekir; k: koşu kaydı, kosu.js)
//   GET  /skor/saglik                      → koşu doğrulamanın kimliksiz toplu sayımı (kosu.js, göç 010)
//   POST /olay  { sayaclar: [[tur, bolum, sayi, sure, ilerleme], …] } → { ok }         (ölçüm; kimlik gerekir, 20 sn'de bir)
//
//   /hesap/…                               → bağlı oyuncunun kaydı, hesap silme (hesap.js)
//
// Kimlik: istemci Firebase'de anonim giriş yapar, "Authorization: Bearer <idToken>" gönderir. Belge burada Google'ın
// açık anahtarlarıyla (RS256) denetlenir; oyuncu kimliği belgenin "sub" alanıdır. Listede kimlik dönmez.
// Kurallar: oyuncu başına tahtada tek satır, yalnız daha iyi puan yazılır (ad her gönderimde güncellenir);
// yalnız şu anki gün/hafta tahtasına yazılır (bitişten sonra 30 dk pay); oyuncu başına 5 sn'de bir gönderim.
// Puan: koşu kaydı sunucuda yeniden oynatılır, şimdilik yalnız sayılır (Görev 106-B, kosu.js).

import { temizAd } from './ad.js';
import AG from '../../js/kapisma-ag.js'; // v0.99.56: /oda/saglik protokol listesi
import YARIS from '../../js/yaris.js'; // v0.99.127: /oda/saglik kuyu imzası
import { ODA_AD } from './kuyruk-cekirdek.js';
import { belgeDogrula, belgeOku } from './kimlik.js';
import { hesapYol, hesapTemizle } from './hesap.js';
import { tabloVar, rankOku, gecenOku, sezonAy, gorunum } from './tirman-rank.js';
import { golgeOku, aile } from './golge.js';
import { kosuGonder, kosuOku, kosuTemizle, GOVDE_UST } from './kosu.js'; // göç 010 (Görev 106-B)
import { aboneYol, aboneGunluk } from './abone.js'; // göç 008 (İstişare 13)
import { satirlar, adBildir, bildirTemizle } from './bildir.js'; // göç 009 (Görev 81)
import { odulVar, kazanOku, odulAktar, odulTemizle } from './tirman-odul.js';

const TAHTA = /^[hg]-\d{4}-\d{2}-\d{2}$/;
const GUN_KAYMA = 3 * 3600e3; // oyunla aynı: gün ve hafta Türkiye saatine göre döner (js/game.js GUN_KAYMA)
const PAY = 30 * 60e3;        // gün/hafta bittikten sonra biten koşular için
const ARALIK = 5000;          // aynı oyuncunun iki gönderimi arasında en az
const PUAN_UST = 5000000, METRE_UST = 200000;

// ---------- yardımcılar ----------
function json(veri, kod, ek) {
  return new Response(JSON.stringify(veri), { status: kod || 200, headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, ek || {}) });
}
function cors(istek, env) {
  const koken = istek.headers.get('Origin') || '';
  const izinli = String(env.KOKENLER || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!izinli.includes(koken)) return {};
  return { 'Access-Control-Allow-Origin': koken, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
}
const gunKey = ms => new Date(ms + GUN_KAYMA).toISOString().slice(0, 10);
function haftaKey(ms) { const d = new Date(ms + GUN_KAYMA); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }
// Şu an yazılabilecek tahtalar: bugünkü gün ve hafta, bitişten sonraki PAY içinde bir öncekiler de.
function acikTahtalar(simdi) {
  return new Set(['g-' + gunKey(simdi), 'h-' + haftaKey(simdi), 'g-' + gunKey(simdi - PAY), 'h-' + haftaKey(simdi - PAY)]);
}

// Ad süzgeci ayrı dosyada (oda sunucusu da kullanır)

// Firebase kimlik belgesi (belgeDogrula) ayrı dosyada: kuyruk nesnesi de kullanır (v0.99.113, kimlik.js)

// ---------- uçlar ----------
async function tablo(url, env) {
  const tahta = url.searchParams.get('tahta') || '';
  if (!TAHTA.test(tahta)) return json({ hata: 'tahta' }, 400);
  const n = Math.max(1, Math.min(200, Math.floor(+url.searchParams.get('n') || 100)));
  const L = await satirlar(env, tahta, n, url.searchParams.get('kim') === '1');
  const t = await env.DB.prepare('SELECT COUNT(*) AS n FROM skorlar WHERE tahta = ?').bind(tahta).first();
  return json({ satirlar: L, toplam: t ? t.n : 0 });
}

async function skor(istek, env, dogrula, simdi, ertele) {
  const yetki = istek.headers.get('Authorization') || '';
  const uid = yetki.startsWith('Bearer ') ? await dogrula(yetki.slice(7)) : null;
  if (!uid) return json({ hata: 'kimlik' }, 401);
  let b;
  try { const ham = await istek.text(); if (ham.length > GOVDE_UST) return json({ hata: 'büyük' }, 413); b = JSON.parse(ham); } catch (e) { return json({ hata: 'gövde' }, 400); }
  const tahta = String(b.tahta || ''), puan = Math.floor(+b.puan), metre = Math.floor(+b.metre || 0), ad = temizAd(b.ad);
  if (!TAHTA.test(tahta) || !(puan >= 0 && puan <= PUAN_UST) || !(metre >= 0 && metre <= METRE_UST)) return json({ hata: 'değer' }, 400);
  if (!acikTahtalar(simdi).has(tahta)) return json({ hata: 'tahta kapalı' }, 409);

  const son = await env.DB.prepare('SELECT zaman FROM gonderim WHERE uid = ?').bind(uid).first();
  if (son && simdi - son.zaman < ARALIK) return json({ hata: 'çok sık' }, 429);
  await env.DB.prepare('INSERT INTO gonderim (uid, zaman) VALUES (?, ?) ON CONFLICT(uid) DO UPDATE SET zaman = excluded.zaman').bind(uid, simdi).run();

  const eski = await env.DB.prepare('SELECT puan FROM skorlar WHERE tahta = ? AND uid = ?').bind(tahta, uid).first();
  const yazildi = !eski || puan > eski.puan;
  if (yazildi) await env.DB.prepare('INSERT INTO skorlar (tahta, uid, ad, puan, metre, zaman) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(tahta, uid) DO UPDATE SET ad = excluded.ad, puan = excluded.puan, metre = excluded.metre, zaman = excluded.zaman')
    .bind(tahta, uid, ad, puan, metre, simdi).run();
  else await env.DB.prepare('UPDATE skorlar SET ad = ? WHERE tahta = ? AND uid = ?').bind(ad, tahta, uid).run();
  if (yazildi) { const is = kosuGonder(env, tahta, puan, metre, b.k, aile(istek.headers.get('User-Agent')), gunKey(simdi)); if (ertele) ertele(is); else await is; } // yanıtı bekletmez

  const ben = await env.DB.prepare('SELECT puan, zaman FROM skorlar WHERE tahta = ? AND uid = ?').bind(tahta, uid).first();
  const ust = await env.DB.prepare('SELECT COUNT(*) AS n FROM skorlar WHERE tahta = ? AND (puan > ? OR (puan = ? AND zaman < ?))').bind(tahta, ben.puan, ben.puan, ben.zaman).first();
  const t = await env.DB.prepare('SELECT COUNT(*) AS n FROM skorlar WHERE tahta = ?').bind(tahta).first();
  return json({ yazildi, sira: ust.n + 1, toplam: t.n, puan: ben.puan, ad });
}

// ---------- ölçüm (v0.99.10) ----------
// Oyun deneme sonuçlarını cihazda toplayıp tek istekte gönderir; burada gün × olay × bölüm sayaçlarına eklenir.
// Kişisel veri tutulmaz; olay_oyuncu yalnız (gün, anonim kimlik) çifti: günlük etkin oyuncu ve ertesi gün dönüş için.
const OLAY_TUR = /^(acilis|yeni|[bgh]_(gecis|olum|terk|kosu)|b_ilk|sk_(bos|asagi|genel|hatir|gecti)|pass_(basamak|odul)|k_(eslesme|bot)|k[srco]_(basla|bitti|terk)|og_(basla|adim|halka|yanlis|kisa|bitti|tekrar)|d_(basla|ilk|ilkgec|cik|kisa|tanitim|oturum|donus)|ds_(su|bos|kor|asagi|diger)|dm_(ates|kusur|akis)|dq_(anla|zor|devam)_(evet|biraz|hayir|kolay|tam|zor|belki|atla)|n[sk]_(atis|asagi|degis)|s_(gir|cik|d[1-7])|i_(kosu|gunluk|kapisma|don))$/, // Görev 102: s_* bırakma hunisi, i_* ilk oturum adımları (docs/online-kurulum.md)
  // v0.99.65 (Görev 7): yeni (ilk açılış), b_ilk (bölüm ilk kez geçildi; huni), Kapışma ks/kr/kc/ko_basla|bitti|terk (bolum = mod no, sure = maç sn, ilerleme = kazandı). v0.99.66 (Görev 8): sk_bos|asagi|genel (sönme kartı nedeni), sk_hatir (3. sönme etiketi), sk_gecti (kartı gören bölümü geçti); bolum = Hikâye bölümü. v0.99.67 (Görev 9): og_* 1. bölüm adım adım el (basla, adim = doğru tutunma no, halka|yanlis|kisa = tutunma no, bitti: sure = sn, ilerleme = hatasız; tekrar = 2–3. bölüm desteği).
  // v0.99.60: pass_basamak (basamağa varış), pass_odul (ücretsiz ödül alındı); bolum = basamak no. v0.99.61: k_eslesme / k_bot (canlı eşleşme; bolum = mod no, sure = bekleme sn)
  // v0.99.86 (Görev 24, kapalı deneme; yalnız etiketli istemci gönderir, olay_grup tablosuna): d_* bölüm hunisi, oturum, dönüş, kısa dokunuş,
  // tanıtım süresi; ds_* sönme nedeni; dm_* yeni madalya; dq_* üç soru; ns_*/nk_* nişan sayaçları (Hikâye 1–20 / Kapışma). Anlamları docs/kapali-deneme.md.
  OLAY_ARALIK = 20000, OLAY_EN = 60;
// v0.99.86 (Görev 24) kapalı deneme grubu: gövdede ayrı alan { deneme: { grup, sayaclar } }; satırlar olay_grup'a (grup × olay × bölüm,
// gün yok) yazılır. Grup yalnız [a-z0-9]{1,8}; "test" ile başlayan ve ayrılmış etiketler reddedilir (yerel denemeler gerçek veriye
// karışmasın). Eski istemci bu alanı göndermez: davranışı aynı. Yalnız grup satırı gelen istek günlük etkin oyuncuya (olay_oyuncu) yazılmaz.
const GRUP = /^[a-z0-9]{1,8}$/, GRUP_AYRILMIS = /^(test|yerel|local|dev|ornek|yuzen|tasiyici|sarnic)/;
export function grupGecerli(g) { return typeof g === 'string' && GRUP.test(g) && !GRUP_AYRILMIS.test(g); }
function olaySatir(r) {
  if (!Array.isArray(r)) return null;
  const tur = String(r[0] || ''), bolum = Math.floor(+r[1] || 0), sayi = Math.floor(+r[2] || 0), sure = Math.floor(+r[3] || 0), il = Math.floor(+r[4] || 0);
  if (!OLAY_TUR.test(tur) || !(bolum >= 0 && bolum <= 5000) || !(sayi >= 1 && sayi <= 500) || !(sure >= 0 && sure <= sayi * 3600) || !(il >= 0 && il <= sayi * 100)) return null;
  return [tur, bolum, sayi, sure, il];
}
let grupTablo = false;
async function grupTabloKur(env) {
  if (grupTablo) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS olay_grup (grup TEXT NOT NULL, tur TEXT NOT NULL, bolum INTEGER NOT NULL, sayi INTEGER NOT NULL, sure INTEGER NOT NULL DEFAULT 0, ilerleme INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (grup, tur, bolum))').run();
  grupTablo = true;
}
async function olay(istek, env, dogrula, simdi) {
  const belge = (istek.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const uid = belge ? await dogrula(belge) : null;
  if (!uid) return json({ hata: 'kimlik' }, 401);
  let b; try { b = await istek.json(); } catch (e) { return json({ hata: 'gövde' }, 400); }
  const s = Array.isArray(b && b.sayaclar) ? b.sayaclar.slice(0, OLAY_EN) : [];
  const d = b && b.deneme && typeof b.deneme === 'object' ? b.deneme : null, grup = d ? d.grup : null;
  const ds = d && grupGecerli(grup) && Array.isArray(d.sayaclar) ? d.sayaclar.slice(0, OLAY_EN) : [];
  if (!s.length && !ds.length) return json({ hata: d ? 'grup' : 'değer' }, 400);
  const anahtar = 'olay:' + uid;
  const son = await env.DB.prepare('SELECT zaman FROM gonderim WHERE uid = ?').bind(anahtar).first();
  if (son && simdi - son.zaman < OLAY_ARALIK) return json({ hata: 'çok sık' }, 429);
  await env.DB.prepare('INSERT INTO gonderim (uid, zaman) VALUES (?, ?) ON CONFLICT(uid) DO UPDATE SET zaman = excluded.zaman').bind(anahtar, simdi).run();
  const gun = gunKey(simdi);
  let yazilan = 0, grupYazilan = 0;
  for (const r of s) {
    const x = olaySatir(r); if (!x) continue;
    await env.DB.prepare('INSERT INTO olay_sayac (gun, tur, bolum, sayi, sure, ilerleme) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(gun, tur, bolum) DO UPDATE SET sayi = sayi + excluded.sayi, sure = sure + excluded.sure, ilerleme = ilerleme + excluded.ilerleme')
      .bind(gun, x[0], x[1], x[2], x[3], x[4]).run();
    yazilan++;
  }
  if (ds.length) {
    await grupTabloKur(env);
    for (const r of ds) {
      const x = olaySatir(r); if (!x) continue;
      await env.DB.prepare('INSERT INTO olay_grup (grup, tur, bolum, sayi, sure, ilerleme) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(grup, tur, bolum) DO UPDATE SET sayi = sayi + excluded.sayi, sure = sure + excluded.sure, ilerleme = ilerleme + excluded.ilerleme')
        .bind(grup, x[0], x[1], x[2], x[3], x[4]).run();
      grupYazilan++;
    }
  }
  if (s.length) await env.DB.prepare('INSERT OR IGNORE INTO olay_oyuncu (gun, uid) VALUES (?, ?)').bind(gun, uid).run();
  await temizle(env, simdi);
  return json(d ? { ok: true, yazilan, grup: grupYazilan, grupRed: !ds.length } : { ok: true, yazilan });
}
// Saklama süresi (v0.99.26, gizlilik politikası): 60 günden eski günlük oyuncu kimlikleri, sıralama satırları, hız sınırı kayıtları ve 60 gün
// güncellenmeyen rank kayıtları silinir. v0.99.116 (Görev 43): asıl yol günlük tetikleyici (scheduled, wrangler.toml [triggers]); ölçüm
// gönderimindeki eski yol yedek olarak sürer ve son temizlikten 24 saat geçmediyse çalışmaz ('temizlik' satırı).
// v0.99.135: gölge kipinin kimliksiz günlük toplamları 90 gün.
const SAKLA_GUN = 60, SAKLA_GOLGE_GUN = 90;
async function temizle(env, simdi, zorla) {
  if (!zorla) {
    const son = await env.DB.prepare('SELECT zaman FROM gonderim WHERE uid = ?').bind('temizlik').first();
    if (son && simdi - son.zaman < 864e5) return 0;
  }
  await env.DB.prepare("INSERT INTO gonderim (uid, zaman) VALUES ('temizlik', ?) ON CONFLICT(uid) DO UPDATE SET zaman = excluded.zaman").bind(simdi).run();
  const eski = simdi - SAKLA_GUN * 864e5, sinir = gunKey(eski); let hata = 0;
  let aktarildi = true; // v0.99.128 (Görev 51): silinecek rank satırlarının kazandırdığı ödüller önce kalıcı tabloya geçer; geçmediyse o satırlar silinmez
  try { await odulAktar(env, eski, simdi); } catch (e) { aktarildi = false; hata++; }
  try { await odulTemizle(env, simdi); } catch (e) { hata++; }
  try { await bildirTemizle(env, simdi); } catch (e) { hata++; } // göç 009: 60 günden eski ad bildirimleri
  try { await kosuTemizle(env, gunKey(simdi - SAKLA_GOLGE_GUN * 864e5)); } catch (e) { hata++; } // göç 010
  try { await hesapTemizle(env, simdi); } catch (e) { hata++; } // göç 006: 30 günü dolan çakışma yedekleri
  for (const [sql, v] of [
    ['DELETE FROM olay_oyuncu WHERE gun < ?', sinir],
    ['DELETE FROM skorlar WHERE substr(tahta, 3) < ?', sinir],
    ["DELETE FROM gonderim WHERE uid != 'temizlik' AND zaman < ?", eski],
    ...(aktarildi ? [['DELETE FROM tirman_rank WHERE guncel < ?', eski]] : []), // göç 002
    ['DELETE FROM tirman_cift WHERE gun < ?', gunKey(simdi)],      // göç 003: yalnız bugünün çift sayacı gerekir
    ['DELETE FROM golge_sayac WHERE gun < ?', gunKey(simdi - SAKLA_GOLGE_GUN * 864e5)], // göç 005
    ['DELETE FROM oda WHERE bitis < ?', simdi],
    ['DELETE FROM oda_sinir WHERE pencere < ?', Math.floor(simdi / PENCERE) - 1]
  ]) try { await env.DB.prepare(sql).bind(v).run(); } catch (e) { hata++; } // tablo henüz yoksa (göç yapılmamış) öbürleri yine çalışır
  return hata;
}

// ---------- arkadaş odası (Görev 5a) ----------
//   POST /oda {mod}            → { kod, token }   (kimlik gerekir; oda kuran)
//   GET  /oda/<kod>            → { var: true } ya da 404 { hata: 'yok' } / 429 { hata: 'cok' }   (koda katılmadan önce)
//   GET  /oda/<kod>/ws         → WebSocket (oda nesnesine geçer; protokol sunucu/src/oda-cekirdek.js)
//   GET  /oda/saglik           → { ok, protokol }
// Kodlar D1 "oda" tablosunda (çakışma ve var mı denetimi; nesne uyandırmadan). Yanlış kod hız sınırı: IP başına 10 dk'da 10
// (IP yalnız o 10 dk'lık pencereye bağlı bir özetle tutulur, pencere bitince silinir). Oda kurma: oyuncu başına 10 dk'da 15.
const ODA_KOD = /^[BCDFGHJKLMNPQRSTVWXYZ2-9]{4}$/, ODA_OMUR = 2 * 3600e3, PENCERE = 10 * 60e3, YANLIS_UST = 10, KURMA_UST = 15;
let odaTablo = false;
async function odaTabloKur(env) {
  if (odaTablo) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS oda (kod TEXT PRIMARY KEY, bitis INTEGER NOT NULL)').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS oda_sinir (anahtar TEXT PRIMARY KEY, pencere INTEGER NOT NULL, n INTEGER NOT NULL)').run();
  odaTablo = true;
}
async function sinirBak(env, anahtar, pencere, ust) {
  const r = await env.DB.prepare('SELECT pencere, n FROM oda_sinir WHERE anahtar = ?').bind(anahtar).first();
  return !!(r && r.pencere === pencere && r.n >= ust);
}
async function sinirSay(env, anahtar, pencere) {
  await env.DB.prepare('INSERT INTO oda_sinir (anahtar, pencere, n) VALUES (?, ?, 1) ON CONFLICT(anahtar) DO UPDATE SET n = CASE WHEN pencere = excluded.pencere THEN n + 1 ELSE 1 END, pencere = excluded.pencere')
    .bind(anahtar, pencere).run();
}
async function ipOzet(istek, pencere) {
  const ip = istek.headers.get('CF-Connecting-IP') || 'yerel'; // X-Forwarded-For'a güvenilmez (istemci yazabilir)
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hoook-oda:' + pencere + ':' + ip));
  return 'ip:' + Array.from(new Uint8Array(h).slice(0, 10), b => b.toString(16).padStart(2, '0')).join('');
}
function odaKodUret() {
  const A = 'BCDFGHJKLMNPQRSTVWXYZ23456789', u = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(u, b => A[b % A.length]).join(''); // 256 % 29 küçük sapma: önemsiz
}
async function odaKur(istek, env, dogrula, simdi) {
  if (!env.ODA) return json({ hata: 'kapali' }, 503);
  const belge = (istek.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const uid = belge ? await dogrula(belge) : null;
  if (!uid) return json({ hata: 'kimlik' }, 401);
  let b = {}; try { const ham = await istek.text(); if (ham.length > 512) return json({ hata: 'büyük' }, 413); b = ham ? JSON.parse(ham) : {}; } catch (e) { return json({ hata: 'gövde' }, 400); }
  await odaTabloKur(env);
  const pencere = Math.floor(simdi / PENCERE), anahtar = 'kur:' + uid;
  if (await sinirBak(env, anahtar, pencere, KURMA_UST)) return json({ hata: 'cok' }, 429);
  await sinirSay(env, anahtar, pencere);
  let kod = null;
  for (let i = 0; i < 8 && !kod; i++) {
    const aday = odaKodUret(), r = await env.DB.prepare('SELECT bitis FROM oda WHERE kod = ?').bind(aday).first();
    if (!r || r.bitis < simdi) kod = aday;
  }
  if (!kod) return json({ hata: 'dolu' }, 503);
  await env.DB.prepare('INSERT INTO oda (kod, bitis) VALUES (?, ?) ON CONFLICT(kod) DO UPDATE SET bitis = excluded.bitis').bind(kod, simdi + ODA_OMUR).run();
  const y = await env.ODA.get(env.ODA.idFromName(kod)).fetch('https://oda/kur', { method: 'POST', body: JSON.stringify({ kod, mod: b.mod }) });
  if (!y.ok) return json({ hata: 'sunucu' }, 500);
  const { token } = await y.json();
  // eski kayıtlar: süresi dolmuş kodlar ve geçmiş pencerelerin sınır satırları
  await env.DB.prepare('DELETE FROM oda WHERE bitis < ?').bind(simdi).run();
  await env.DB.prepare('DELETE FROM oda_sinir WHERE pencere < ?').bind(pencere - 1).run();
  return json({ kod, token });
}
// Adı bildirme (bildir.js): oyuncu başına 10 dakikada 15 deneme
async function bildirYol(istek, env, dogrula, simdi) {
  await odaTabloKur(env);
  const pencere = Math.floor(simdi / PENCERE);
  return adBildir(istek, env, dogrula, simdi, { bak: a => sinirBak(env, a, pencere, KURMA_UST), say: a => sinirSay(env, a, pencere) });
}
// Koda katılma kapısı (hem GET /oda/<kod> hem WebSocket): null → geçebilir, değilse hata yanıtı
export async function odaKapi(istek, env, kod, simdi) {
  await odaTabloKur(env);
  const pencere = Math.floor(simdi / PENCERE), ip = await ipOzet(istek, pencere);
  if (await sinirBak(env, ip, pencere, YANLIS_UST)) return json({ hata: 'cok' }, 429);
  const r = ODA_KOD.test(kod) ? await env.DB.prepare('SELECT bitis FROM oda WHERE kod = ?').bind(kod).first() : null;
  if (!r || r.bitis < simdi) {
    await sinirSay(env, ip, pencere);
    await env.DB.prepare('DELETE FROM oda_sinir WHERE pencere < ?').bind(pencere - 1).run(); // gizlilik: eski IP özetleri en çok ~20 dk kalır
    return json({ hata: 'yok' }, 404);
  }
  return null;
}
// ---------- genel eşleşme (Görev 5b, v0.99.61; docs/istisare-11-canli.md) ----------
//   GET /eslesme/ws                → WebSocket, tek kuyruk nesnesine (sunucu/src/kuyruk.js; protokol kuyruk-cekirdek.js)
//   GET /eslesme/oda/<24 hane>/ws  → WebSocket, eşleşme odasına (oda nesnesi 'e:<ad>'; koltuklar jetonlu, D1'e yazılmaz)
// Kimlik istemez (misafir oynar; arkadaş odasına katılma gibi). Sınır: kuyrukta IP başına 4 arama (kuyruk nesnesi bellekte sayar).
function eslesmeYol(istek, env, url) {
  if (url.pathname === '/eslesme/ws') {
    if (!env.KUYRUK || !env.ODA) return json({ hata: 'kapali' }, 503);
    return env.KUYRUK.get(env.KUYRUK.idFromName('genel')).fetch(istek);
  }
  const m = /^\/eslesme\/oda\/([^/]{1,32})\/ws$/.exec(url.pathname);
  if (!m || !ODA_AD.test(m[1])) return json({ hata: 'yok' }, 404);
  if (!env.ODA) return json({ hata: 'kapali' }, 503);
  return env.ODA.get(env.ODA.idFromName('e:' + m[1])).fetch(istek);
}
// ---------- tırmanma yarışı Ranked denemesi (v0.99.113, Görev 41) ----------
//   GET /tirman/rank → { sezon, puan, mac, galibiyet, yenilgi, berabere, enIyi, gecen } (kendi rankın; kimlik gerekir). gecen: oynadığın en son eski sezon { sezon, mac, enIyi } ya da null (v0.99.120). Puanı yalnız oda nesnesi yazar.
async function tirmanRank(istek, env, dogrula, simdi) {
  const belge = (istek.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''), uid = belge ? await dogrula(belge) : null;
  if (!uid) return json({ hata: 'kimlik' }, 401);
  if (!await tabloVar(env)) return json({ hata: 'yakinda' }, 503);
  const sezon = sezonAy(simdi), y = Object.assign(gorunum(await rankOku(env, uid, sezon)), { gecen: await gecenOku(env, uid, sezon) });
  if (await odulVar(env)) y.kazan = await kazanOku(env, uid, simdi); // v0.99.128: başarım sayaçları ve kazanılan ödüller { mac, galip, enSeri, temiz, hizli, odul }
  return json(y);
}
function kokenIzinli(istek, env) {
  const koken = istek.headers.get('Origin');
  return !koken || String(env.KOKENLER || '').split(',').map(s => s.trim()).includes(koken);
}

// ek: testler için { dogrula(belge) → uid|null, simdi: ms }
export async function isle(istek, env, ek) {
  ek = ek || {};
  const c = cors(istek, env);
  if (istek.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
  const url = new URL(istek.url);
  const dogrula = ek.dogrula || (belge => belgeDogrula(belge, env.FIREBASE_PROJE));
  const simdi = ek.simdi || Date.now();
  let yanit;
  const odaYol = /^\/oda\/([^/]{1,8})(\/ws)?$/.exec(url.pathname);
  try {
    if (url.pathname.startsWith('/eslesme/')) { // v0.99.61: genel eşleşme (yalnız WebSocket)
      if (!kokenIzinli(istek, env)) return json({ hata: 'koken' }, 403);
      if ((istek.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return json({ hata: 'websocket' }, 426);
      return eslesmeYol(istek, env, url);
    }
    if (odaYol && odaYol[2] && odaYol[1] !== 'saglik') { // WebSocket: başarılı yanıt (101) oda nesnesinden olduğu gibi döner
      if (!env.ODA) return json({ hata: 'kapali' }, 503);
      if (!kokenIzinli(istek, env)) return json({ hata: 'koken' }, 403);
      if ((istek.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return json({ hata: 'websocket' }, 426);
      const engel = await odaKapi(istek, env, odaYol[1], simdi);
      if (engel) return engel;
      return env.ODA.get(env.ODA.idFromName(odaYol[1])).fetch(istek);
    }
    if (istek.method === 'GET' && url.pathname === '/oda/saglik') yanit = json({ ok: true, protokol: Math.max(...AG.PROTOKOL_DESTEK), destek: AG.PROTOKOL_DESTEK, oda: !!env.ODA, eslesme: !!env.KUYRUK, eslesmeModlar: AG.ESLESME_MODLAR, tirmanRanked: !!env.KUYRUK && await tabloVar(env), odul: await odulVar(env), kuyu: YARIS.imza() }); // v0.99.127: kuyu, tırmanma kuyularının imzası (istemcininki farklıysa canlı tırmanma kapalı görünür) // v0.99.113: tirmanRanked, D1 göçü 002 yapılmışsa true // v0.99.111: tirman varsa istemci canlı tırmanmayı açar // v0.99.56: dağıtılan sürüm görünsün
    else if (url.pathname.startsWith('/hesap/')) yanit = await hesapYol(istek, env, url, ek.belgeOku || (b => belgeOku(b, env.FIREBASE_PROJE)), simdi); // v0.99.140 (Görev 62 · 2b)
    else if (url.pathname.startsWith('/abone/')) yanit = await aboneYol(istek, env, url, ek.belgeOku || (b => belgeOku(b, env.FIREBASE_PROJE)), simdi); // göç 008 (İstişare 13): sezon kartı aboneliği
    else if (istek.method === 'GET' && url.pathname === '/golge/saglik') yanit = json(await golgeOku(env, simdi)); // v0.99.134 (Görev 53): gölge kipinin kimliksiz toplu sayımı
    else if (istek.method === 'GET' && url.pathname === '/tirman/rank') yanit = await tirmanRank(istek, env, dogrula, simdi);
    else if (istek.method === 'POST' && url.pathname === '/oda') yanit = await odaKur(istek, env, dogrula, simdi);
    else if (istek.method === 'GET' && odaYol) yanit = (await odaKapi(istek, env, odaYol[1], simdi)) || json({ var: true });
    else if (istek.method === 'GET' && url.pathname === '/tablo') yanit = await tablo(url, env);
    else if (istek.method === 'POST' && url.pathname === '/ad/bildir') yanit = await bildirYol(istek, env, dogrula, simdi);
    else if (istek.method === 'POST' && url.pathname === '/skor') yanit = await skor(istek, env, dogrula, ek.simdi || Date.now(), ek.ertele);
    else if (istek.method === 'GET' && url.pathname === '/skor/saglik') yanit = json(await kosuOku(env));
    else if (istek.method === 'POST' && url.pathname === '/olay') yanit = await olay(istek, env, dogrula, ek.simdi || Date.now());
    else yanit = json({ hata: 'yok' }, 404);
  } catch (e) { yanit = json({ hata: 'sunucu' }, 500); }
  for (const k in c) yanit.headers.set(k, c[k]);
  return yanit;
}

export { temizAd, acikTahtalar, belgeDogrula };
export { Oda } from './oda.js';
export { Kuyruk } from './kuyruk.js';
export { Kosu } from './kosu.js';
// scheduled (v0.99.116): günlük saklama temizliği; ölçüm gönderimi gelmese de çalışır
export default {
  fetch: (istek, env, ctx) => isle(istek, env, { ertele: s => ctx.waitUntil(s) }),
  scheduled: (olay, env, ctx) => { const t = olay.scheduledTime || Date.now(); ctx.waitUntil(temizle(env, t, true).then(async h => h + await aboneGunluk(env, t))); }
};
