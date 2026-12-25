// Hoook · kalıcı hesap (Fable Görev 62 · 2b; docs/kalici-giris.md). Bağlı (Google) oyuncunun oyun kaydı, çakışma yedeği, ödül taşıma, hesap silme.
// D1 tabloları kayit ve kayit_yedek (göç goc/006-kayit.sql); Worker bunları kendisi KURMAZ, yokken uçlar 503 döner.
//   GET  /hesap/saglik  → { ok, kayit, apple }                            (giriş gerekmez; apple: Apple bağlantısını kaldırma anahtarları girili mi)
//   GET  /hesap/kayit   → { surum, veri, ozet, guncel, yedek }            (?ozet=1: veri olmadan; ?yedek=1: yedeğin verisi de; kayıt yoksa surum 0)
//   POST /hesap/kayit   { taban, veri, ozet, sec?, elle? } → { surum, guncel }   (taban: cihazın bildiği sürüm; tutmazsa 409, hiçbir şey yazılmaz; elle: oyuncu başlattı, ör. çıkış)
//   POST /hesap/yedek   { veri, ozet } → { ok }                           (çakışmada hesaptaki seçildi: cihazdaki 30 gün yedekte)
//   POST /hesap/geri    { taban, zaman? } → { surum, guncel }             (yedek ile kayıt yer değiştirir; zaman: istemcinin baktığı yedek, değiştiyse 409)
//   POST /hesap/tasi    { eski } → { ok }                                 (eski: misafirin belgesi; yarış ödülleri bağlı hesaba geçer, rank geçmez)
//   POST /hesap/sil     { onay: true, appleKod? } → { ok, apple? }        (appleKod: Apple'ın tek kullanımlık kodu, bağlantı Apple'da da kaldırılır; apple: kaldırıldı mı. bağlı ve misafir; bu kimliğin bütün satırları; bağlı hesapta giriş en çok 10 dakika önce yapılmış olmalı, yoksa 403)
// Göç 007 (hesap_sinir, hesap_bagli) yoksa sınırlar yalnız kayit satırından okunur, işaret yazılmaz: önceki davranış.
// GÜVEN: kayıt istemcinin beyanıdır. Rank, yarış ödülü, sayaç ve puan bu tablolardan ASLA okunmaz; bu dosya dışında kimse kayit okumaz
// (tek istisna tirman-odul.js: "bu kimlik bağlı mı" diye satırın varlığına bakar, içine değil).
import { kazanOku, odulVar } from './tirman-odul.js';
import { aboneTasi } from './abone.js';
import { gizliTasi } from './bildir.js';
import { girisVar, iptal } from './apple-giris.js';

export const AYAR = {
  veriUst: 160000,   // bir kaydın en çok harfi (bugünkü en büyük kayıt düz 67 bin, sıkıştırılmış 18 bin)
  aralik: 20000,     // iki yazma arası en az (istemci kendisi 5 dakika bekler; bu, bozuk ya da kötü istemci içindir)
  gunUst: 80,        // oyuncu başına günde en çok yazma ve yedekleme (tek sayaç)
  ellePay: 10,       // aynı sayaçta oyuncunun kendi başlattığı işlere ayrılan paylar: kendiliğinden yazma sınırı dolunca da çakışma seçimi, çıkıştan önceki son kayıt ve yedek geçsin,
  tasiPay: 20,       // ödül taşınabilsin,
  silPay: 40,        // hesap silinebilsin
  okuUst: 60,        // 10 dakikada en çok okuma (bellekte, Worker örneği başına; her okuma için veritabanına yazılmasın)
  okuPencere: 600000,
  silGiris: 600000,  // bağlı hesap silinirken Google girişi en çok bu kadar eski olabilir
  yedekGun: 30
};
const GUN = 864e5;
const json = (v, kod) => new Response(JSON.stringify(v), { status: kod || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

let varMi = false;
export async function kayitVar(env) {
  if (varMi) return true;
  try { await env.DB.prepare('SELECT surum FROM kayit LIMIT 1').first(); await env.DB.prepare('SELECT zaman FROM kayit_yedek LIMIT 1').first(); varMi = true; } catch (e) { return false; }
  return true;
}
// ---------- göç 007: silmeyle sıfırlanmayan günlük sayaç, bağlı hesap işareti ----------
let ekVarMi = false;
async function ekVar(env) {
  if (ekVarMi) return true;
  try { await env.DB.prepare('SELECT n FROM hesap_sinir LIMIT 1').first(); await env.DB.prepare('SELECT zaman FROM hesap_bagli LIMIT 1').first(); ekVarMi = true; } catch (e) { return false; }
  return true;
}
// Sayaç satırında kimlik durmaz: kimliğin o güne bağlı tek yönlü özeti. Hesap silinince de kalır (yoksa sil-yaz döngüsü sınırı sıfırlar), günlük temizlikte gider.
async function sinirAnahtar(uid, gun) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hoook-hesap:' + gun + ':' + uid)); return Array.from(new Uint8Array(h).slice(0, 16), b => b.toString(16).padStart(2, '0')).join('');
}
// Sayaçtan bir pay alır (tek deyim: aynı anda gelen istekler sınırı aşamaz); null ya da 429 yanıtı. o: { yazma: kayıt yazılıyor, ara: son yazmadan beri 20 sn şartı, sil: silme anı da yazılır }
async function sinirAl(env, uid, simdi, ust, o) {
  if (!await ekVar(env)) return null;
  const gun = Math.floor(simdi / GUN), a = await sinirAnahtar(uid, gun); o = o || {};
  const q = await env.DB.prepare('INSERT INTO hesap_sinir (anahtar, gun, n, zaman, silindi) VALUES (?, ?, 1, ?, ?) ON CONFLICT(anahtar) DO UPDATE SET n = n + 1, zaman = MAX(zaman, excluded.zaman), silindi = MAX(silindi, excluded.silindi) WHERE n < ? AND zaman <= ?')
    .bind(a, gun, o.yazma ? simdi : 0, o.sil ? simdi : 0, ust, o.ara ? simdi - AYAR.aralik : simdi + GUN).run();
  if (q.meta && q.meta.changes) return null;
  const r = await env.DB.prepare('SELECT n, zaman FROM hesap_sinir WHERE anahtar = ?').bind(a).first(), dolu = !r || r.n >= ust;
  return json({ hata: 'çok sık', bekle: Math.max(1, Math.ceil((dolu ? (gun + 1) * GUN - simdi : r.zaman + AYAR.aralik - simdi) / 1000)) }, 429);
}
// Bağlı hesap: yarış ödülleri hareketsizlikten silinmez (tirman-odul.js), kaydı hiç yazılmamış olsa da. Silinen hesabın başka cihazdaki eski oturumu işareti geri yazmaz.
async function isaretle(env, k, simdi) {
  if (!await ekVar(env)) return;
  const gun = Math.floor(simdi / GUN);
  await env.DB.prepare('INSERT OR IGNORE INTO hesap_bagli (uid, zaman) SELECT ?, ? WHERE NOT EXISTS (SELECT 1 FROM hesap_sinir WHERE anahtar IN (?, ?) AND silindi > ?)').bind(k.uid, simdi, await sinirAnahtar(k.uid, gun), await sinirAnahtar(k.uid, gun - 1), (k.giris || 0) * 1000).run();
}
let okuma = { pencere: -1, say: new Map() };
function okuSinir(uid, simdi) {
  const p = Math.floor(simdi / AYAR.okuPencere); if (okuma.pencere !== p) okuma = { pencere: p, say: new Map() };
  const n = (okuma.say.get(uid) || 0) + 1; okuma.say.set(uid, n);
  return n > AYAR.okuUst ? json({ hata: 'çok sık', bekle: Math.ceil(((p + 1) * AYAR.okuPencere - simdi) / 1000) }, 429) : null;
}
const tam = (x, ust) => (Number.isInteger(x) && x >= 0 && x <= ust ? x : null);
// ozet: { bolum, yildiz, oyun (son oynama, ms), bicim (kayıt biçimi) }; kartlarda görünür, başka hiçbir yerde kullanılmaz
function ozetOku(o, simdi) {
  if (!o || typeof o !== 'object') return null;
  const r = { bolum: tam(o.bolum, 5000), yildiz: tam(o.yildiz, 20000), oyun: tam(o.oyun, 1e14), bicim: tam(o.bicim, 1000) };
  if (r.bolum == null || r.yildiz == null || r.oyun == null || r.bicim == null) return null;
  r.oyun = Math.min(r.oyun, simdi); return r;
}
const veriOk = v => typeof v === 'string' && v.length > 0 && v.length <= AYAR.veriUst;
const ozet = r => ({ bolum: r.bolum, yildiz: r.yildiz, oyun: r.oyun, bicim: r.bicim });
const satir = (env, uid) => env.DB.prepare('SELECT surum, bolum, yildiz, oyun, bicim, guncel, gun, gun_n FROM kayit WHERE uid = ?').bind(uid).first();
const yedekSatir = (env, uid, simdi, veri) => env.DB.prepare('SELECT ' + (veri ? 'veri, ' : '') + 'bolum, yildiz, oyun, bicim, zaman FROM kayit_yedek WHERE uid = ? AND zaman >= ?').bind(uid, simdi - AYAR.yedekGun * GUN).first();

async function oku(env, uid, simdi, yalnizOzet, yedekVeri) {
  const r = yalnizOzet ? await satir(env, uid) : await env.DB.prepare('SELECT * FROM kayit WHERE uid = ?').bind(uid).first(), y = await yedekSatir(env, uid, simdi, yedekVeri);
  const o = r ? { surum: r.surum, ozet: ozet(r), guncel: r.guncel } : { surum: 0 };
  if (r && !yalnizOzet) o.veri = r.veri;
  o.yedek = y ? { ozet: ozet(y), zaman: y.zaman, biter: y.zaman + AYAR.yedekGun * GUN } : null; if (y && yedekVeri) o.yedek.veri = y.veri;
  return json(o);
}
const yedekleSql = sart => 'INSERT INTO kayit_yedek (uid, veri, bolum, yildiz, oyun, bicim, zaman) SELECT uid, veri, bolum, yildiz, oyun, bicim, ? FROM kayit WHERE uid = ? AND surum = ?' + (sart || '') +
  ' ON CONFLICT(uid) DO UPDATE SET veri = excluded.veri, bolum = excluded.bolum, yildiz = excluded.yildiz, oyun = excluded.oyun, bicim = excluded.bicim, zaman = excluded.zaman';
// sec: oyuncu çakışma kartında bu kaydı seçti; eskisi aynı işlemde yedeğe geçer. sec yoksa ilerlemesi belirgin geri olan kayıt yazılmaz.
// yedekZaman (yalnız geri alma): b.veri bu andaki yedekten okundu; yedek o sırada değiştiyse takas olmaz.
async function yaz(env, uid, b, simdi, yedekZaman) {
  const o = ozetOku(b.ozet, simdi), taban = tam(b.taban, 1e9), sec = b.sec === true;
  if (!o || taban == null || !veriOk(b.veri)) return json({ hata: typeof b.veri === 'string' && b.veri.length > AYAR.veriUst ? 'büyük' : 'değer' }, typeof b.veri === 'string' && b.veri.length > AYAR.veriUst ? 413 : 400);
  const r = await satir(env, uid), ust = AYAR.gunUst + (sec || b.elle === true ? AYAR.ellePay : 0), gun = Math.floor(simdi / GUN), surum = r ? r.surum : 0;
  const red = (hata, kod) => json(Object.assign({ hata, surum }, r ? { ozet: ozet(r), guncel: r.guncel } : {}), kod || 409);
  if (surum !== taban) return red('surum');
  if (r) {
    if (o.bicim < r.bicim) return red('eski-bicim');            // eski sürümlü sayfa yeni kaydı ezmesin
    if (!sec && o.bolum < r.bolum) return red('gerileme');
    const bekle = r.guncel + AYAR.aralik - simdi; if (bekle > 0) return json({ hata: 'çok sık', bekle: Math.ceil(bekle / 1000) }, 429);
    if (r.gun === gun && r.gun_n >= ust) return json({ hata: 'çok sık', bekle: Math.ceil(((gun + 1) * GUN - simdi) / 1000) }, 429);
  }
  const cok = await sinirAl(env, uid, simdi, ust, { yazma: true, ara: !r }); if (cok) return cok; // satır yoksa (hesap az önce silinmiş olabilir) ara sayaçtan okunur
  let q;
  if (!r) q = await env.DB.prepare('INSERT INTO kayit (uid, surum, veri, bolum, yildiz, oyun, bicim, guncel, gun, gun_n) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, 1) ON CONFLICT(uid) DO NOTHING').bind(uid, b.veri, o.bolum, o.yildiz, o.oyun, o.bicim, simdi, gun).run();
  else {
    const takas = yedekZaman != null; // iki deyim tek işlemde: önce kayıt yedeğe (yedek hâlâ okunan yedekse), sonra yedek kayda (yalnız ilki olduysa)
    const g = env.DB.prepare('UPDATE kayit SET surum = surum + 1, veri = ?, bolum = ?, yildiz = ?, oyun = ?, bicim = ?, guncel = ?, gun = ?, gun_n = ? WHERE uid = ? AND surum = ?' + (takas ? ' AND EXISTS (SELECT 1 FROM kayit_yedek y WHERE y.uid = kayit.uid AND y.veri = kayit.veri AND y.zaman = ?)' : ''))
      .bind(b.veri, o.bolum, o.yildiz, o.oyun, o.bicim, simdi, gun, r.gun === gun ? r.gun_n + 1 : 1, uid, taban, ...(takas ? [simdi] : []));
    if (sec) { const y = env.DB.prepare(yedekleSql(takas ? ' AND EXISTS (SELECT 1 FROM kayit_yedek WHERE uid = ? AND zaman = ?)' : '')).bind(simdi, uid, taban, ...(takas ? [uid, yedekZaman] : [])); q = (await env.DB.batch([y, g]))[1]; } else q = await g.run();
  }
  if (!(q.meta && q.meta.changes)) { const s = await satir(env, uid); return json(Object.assign({ hata: yedekZaman != null && s && s.surum === taban ? 'yedek' : 'surum', surum: s ? s.surum : 0 }, s ? { ozet: ozet(s), guncel: s.guncel } : {}), 409); } // okuma ile yazma arasında öbür cihaz yazdı
  return json({ surum: taban + 1, guncel: simdi });
}
async function yedekle(env, uid, b, simdi) {
  const o = ozetOku(b.ozet, simdi); if (!o || !veriOk(b.veri)) return json({ hata: 'değer' }, 400);
  if (!await satir(env, uid)) return json({ hata: 'kayıt yok' }, 409);
  const y = await yedekSatir(env, uid, simdi); if (y && simdi - y.zaman < AYAR.aralik) return json({ hata: 'çok sık', bekle: Math.ceil((y.zaman + AYAR.aralik - simdi) / 1000) }, 429);
  const cok = await sinirAl(env, uid, simdi, AYAR.gunUst + AYAR.ellePay); if (cok) return cok;
  await env.DB.prepare('INSERT INTO kayit_yedek (uid, veri, bolum, yildiz, oyun, bicim, zaman) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(uid) DO UPDATE SET veri = excluded.veri, bolum = excluded.bolum, yildiz = excluded.yildiz, oyun = excluded.oyun, bicim = excluded.bicim, zaman = excluded.zaman')
    .bind(uid, b.veri, o.bolum, o.yildiz, o.oyun, o.bicim, simdi).run();
  return json({ ok: true, biter: simdi + AYAR.yedekGun * GUN });
}
async function geri(env, uid, b, simdi) {
  const y = await env.DB.prepare('SELECT * FROM kayit_yedek WHERE uid = ? AND zaman >= ?').bind(uid, simdi - AYAR.yedekGun * GUN).first();
  if (!y) return json({ hata: 'yedek yok' }, 404);
  if (b.zaman != null && b.zaman !== y.zaman) return json({ hata: 'yedek' }, 409); // istemci başka bir yedeğe bakıyordu
  return yaz(env, uid, { taban: b.taban, veri: y.veri, ozet: ozet(y), sec: true }, simdi, y.zaman); // o anki kayıt yedeğe geçer: hiçbiri kaybolmaz
}

// Bu kimliğe ait her satır. Yeni bir tabloya uid yazılırsa buraya da eklenir (tools/hesap-test.js şemayı tarar ve eksikte hata verir).
export const UID_TABLO = [
  ['skorlar', 'uid = ?', u => [u]], ['gonderim', 'uid IN (?, ?)', u => [u, 'olay:' + u]], ['olay_oyuncu', 'uid = ?', u => [u]], ['oda_sinir', 'anahtar IN (?, ?)', u => ['kur:' + u, 'bildir:' + u]],
  ['tirman_rank', 'uid = ?', u => [u]], ['tirman_odul', 'uid = ?', u => [u]], ['tirman_sayac', 'uid = ?', u => [u]], ['kayit_yedek', 'uid = ?', u => [u]], ['kayit', 'uid = ?', u => [u]], ['hesap_bagli', 'uid = ?', u => [u]], ['abone_uid', 'uid = ?', u => [u]],
  ['ad_bildirim', '(hedef = ? OR bildiren = ?)', u => [u, u]], ['ad_gizli', 'uid = ?', u => [u]]
];
export async function uidSil(env, uid) {
  for (const [t, k, v] of UID_TABLO) try { await env.DB.prepare('DELETE FROM ' + t + ' WHERE ' + k).bind(...v(uid)).run(); }
    catch (e) { if (!/no such table/i.test(String(e && e.message))) throw e; } // göçü yapılmamış tablo: silinecek satır da yok. Öbür hatada istek 500 döner, istemci yeniden dener
}
async function tasi(env, uid, eski, simdi) {
  if (!eski || eski.bagli || eski.uid === uid) return json({ hata: 'eski' }, 400); // yalnız misafir hesabı taşınır: bağlı bir hesabın ödülü başka hesaba geçmez
  const cok = await sinirAl(env, uid, simdi, AYAR.gunUst + AYAR.tasiPay); if (cok) return cok;
  if (await odulVar(env)) {
    await kazanOku(env, eski.uid, simdi); // hak edilip henüz yazılmamış ödüller
    await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO tirman_sayac (uid, guncel) SELECT ?, ? FROM tirman_sayac WHERE uid = ?').bind(uid, simdi, eski.uid),
      env.DB.prepare('UPDATE tirman_sayac AS s SET mac = MAX(s.mac, e.mac), galip = MAX(s.galip, e.galip), en_seri = MAX(s.en_seri, e.en_seri), temiz = MAX(s.temiz, e.temiz), hizli = CASE WHEN s.hizli IS NULL THEN e.hizli WHEN e.hizli IS NULL THEN s.hizli ELSE MIN(s.hizli, e.hizli) END, guncel = ? FROM (SELECT mac, galip, en_seri, temiz, hizli FROM tirman_sayac WHERE uid = ?) AS e WHERE s.uid = ?').bind(simdi, eski.uid, uid),
      env.DB.prepare('INSERT INTO tirman_odul (uid, odul, deger, zaman) SELECT ?, odul, deger, zaman FROM tirman_odul WHERE uid = ? ON CONFLICT(uid, odul) DO UPDATE SET deger = MAX(deger, excluded.deger)').bind(uid, eski.uid)
    ]);
  }
  await env.DB.prepare('UPDATE OR IGNORE skorlar SET uid = ? WHERE uid = ?').bind(uid, eski.uid).run(); // açık tahtadaki puan; hesabın o tahtada puanı varsa hesabınki kalır
  await aboneTasi(env, eski.uid, uid); // göç 008: misafirken alınan sezon kartı hesaba geçer
  await gizliTasi(env, eski.uid, uid); // göç 009
  await uidSil(env, eski.uid); // misafir hesabı biter: rank'i dahil sunucuda satırı kalmaz
  return json({ ok: true });
}
export async function hesapTemizle(env, simdi) {
  if (await kayitVar(env)) await env.DB.prepare('DELETE FROM kayit_yedek WHERE zaman < ?').bind(simdi - AYAR.yedekGun * GUN).run();
  if (await ekVar(env)) await env.DB.prepare('DELETE FROM hesap_sinir WHERE gun < ?').bind(Math.floor(simdi / GUN) - 1).run(); // bugün ve dün kalır (silme anı gece yarısını aşan eski oturumlar için)
}

// belgeOku(belge) → { uid, bagli, giris (oturumun açıldığı an, sn), apple (bağlı Apple kimliği) } | null (kimlik.js)
export async function hesapYol(istek, env, url, belgeOku, simdi) {
  const yol = url.pathname.slice(6), g = istek.method === 'GET', p = istek.method === 'POST';
  if (g && yol === '/saglik') return json({ ok: true, kayit: await kayitVar(env), apple: girisVar(env) });
  if (!((g && yol === '/kayit') || (p && /^\/(kayit|yedek|geri|tasi|sil)$/.test(yol)))) return json({ hata: 'yok' }, 404);
  const belge = (istek.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''), k = belge ? await belgeOku(belge) : null;
  if (!k) return json({ hata: 'kimlik' }, 401);
  if (!await kayitVar(env) && yol !== '/sil') return json({ hata: 'yakinda' }, 503);
  if (!k.bagli && yol !== '/sil') return json({ hata: 'bağlı değil' }, 403);
  if (g) { const cok = okuSinir(k.uid, simdi); if (cok) return cok; }
  if (k.bagli && yol !== '/sil') try { await isaretle(env, k, simdi); } catch (e) { /* işaret sonraki istekte yazılır */ }
  if (g) return oku(env, k.uid, simdi, url.searchParams.get('ozet') === '1', url.searchParams.get('yedek') === '1');
  if (+istek.headers.get('Content-Length') > AYAR.veriUst * 2) return json({ hata: 'büyük' }, 413);
  let b; try { const ham = await istek.text(); if (ham.length > AYAR.veriUst + 4096) return json({ hata: 'büyük' }, 413); b = JSON.parse(ham); } catch (e) { return json({ hata: 'gövde' }, 400); }
  if (!b || typeof b !== 'object') return json({ hata: 'gövde' }, 400);
  if (yol === '/kayit') return yaz(env, k.uid, b, simdi);
  if (yol === '/yedek') return yedekle(env, k.uid, b, simdi);
  if (yol === '/geri') return geri(env, k.uid, b, simdi);
  if (yol === '/tasi') return tasi(env, k.uid, typeof b.eski === 'string' ? await belgeOku(b.eski) : null, simdi);
  if (b.onay !== true) return json({ hata: 'onay' }, 400);
  if (k.bagli && !(k.giris * 1000 > simdi - AYAR.silGiris)) return json({ hata: 'yeniden-giris' }, 403); // belge yenilense de giriş anı ilk girişinkidir: Google ile yeni giriş gerekir
  const cok = await sinirAl(env, k.uid, simdi, AYAR.gunUst + AYAR.silPay, { sil: true }); if (cok) return cok;
  await uidSil(env, k.uid); // önce bizim satırlarımız: Apple'daki iş takılsa da silme tamamdır
  return json(k.apple && b.appleKod ? { ok: true, apple: await iptal(env, b.appleKod, k.apple, simdi) } : { ok: true });
}
