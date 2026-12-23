// Hoook · kalıcı hesap (Fable Görev 62 · 2b; docs/kalici-giris.md). Bağlı (Google) oyuncunun oyun kaydı, çakışma yedeği, ödül taşıma, hesap silme.
// D1 tabloları kayit ve kayit_yedek (göç goc/006-kayit.sql); Worker bunları kendisi KURMAZ, yokken uçlar 503 döner.
//   GET  /hesap/saglik  → { ok, kayit }                                   (giriş gerekmez)
//   GET  /hesap/kayit   → { surum, veri, ozet, guncel, yedek }            (?ozet=1: veri olmadan; kayıt yoksa surum 0)
//   POST /hesap/kayit   { taban, veri, ozet, sec? } → { surum, guncel }   (taban: cihazın bildiği sürüm; tutmazsa 409, hiçbir şey yazılmaz)
//   POST /hesap/yedek   { veri, ozet } → { ok }                           (çakışmada hesaptaki seçildi: cihazdaki 30 gün yedekte)
//   POST /hesap/geri    { taban } → { surum, guncel }                     (yedek ile kayıt yer değiştirir)
//   POST /hesap/tasi    { eski } → { ok }                                 (eski: misafirin belgesi; yarış ödülleri bağlı hesaba geçer, rank geçmez)
//   POST /hesap/sil     { onay: true } → { ok }                           (bağlı ve misafir; bu kimliğin bütün satırları)
// GÜVEN: kayıt istemcinin beyanıdır. Rank, yarış ödülü, sayaç ve puan bu tablolardan ASLA okunmaz; bu dosya dışında kimse kayit okumaz
// (tek istisna tirman-odul.js: "bu kimlik bağlı mı" diye satırın varlığına bakar, içine değil).
import { kazanOku, odulVar } from './tirman-odul.js';

export const AYAR = {
  veriUst: 160000,   // bir kaydın en çok harfi (bugünkü en büyük kayıt düz 67 bin, sıkıştırılmış 18 bin)
  aralik: 20000,     // iki yazma arası en az (istemci kendisi 5 dakika bekler; bu, bozuk ya da kötü istemci içindir)
  gunUst: 80,        // oyuncu başına günde en çok yazma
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
const yedekSatir = (env, uid, simdi) => env.DB.prepare('SELECT bolum, yildiz, oyun, bicim, zaman FROM kayit_yedek WHERE uid = ? AND zaman >= ?').bind(uid, simdi - AYAR.yedekGun * GUN).first();

async function oku(env, uid, simdi, yalnizOzet) {
  const r = yalnizOzet ? await satir(env, uid) : await env.DB.prepare('SELECT * FROM kayit WHERE uid = ?').bind(uid).first(), y = await yedekSatir(env, uid, simdi);
  const o = r ? { surum: r.surum, ozet: ozet(r), guncel: r.guncel } : { surum: 0 };
  if (r && !yalnizOzet) o.veri = r.veri;
  o.yedek = y ? { ozet: ozet(y), zaman: y.zaman, biter: y.zaman + AYAR.yedekGun * GUN } : null;
  return json(o);
}
const YEDEKLE = 'INSERT INTO kayit_yedek (uid, veri, bolum, yildiz, oyun, bicim, zaman) SELECT uid, veri, bolum, yildiz, oyun, bicim, ? FROM kayit WHERE uid = ? AND surum = ?' +
  ' ON CONFLICT(uid) DO UPDATE SET veri = excluded.veri, bolum = excluded.bolum, yildiz = excluded.yildiz, oyun = excluded.oyun, bicim = excluded.bicim, zaman = excluded.zaman';
// sec: oyuncu çakışma kartında bu kaydı seçti; eskisi aynı işlemde yedeğe geçer. sec yoksa ilerlemesi belirgin geri olan kayıt yazılmaz.
async function yaz(env, uid, b, simdi) {
  const o = ozetOku(b.ozet, simdi), taban = tam(b.taban, 1e9), sec = b.sec === true;
  if (!o || taban == null || !veriOk(b.veri)) return json({ hata: typeof b.veri === 'string' && b.veri.length > AYAR.veriUst ? 'büyük' : 'değer' }, typeof b.veri === 'string' && b.veri.length > AYAR.veriUst ? 413 : 400);
  const r = await satir(env, uid), gun = Math.floor(simdi / GUN), surum = r ? r.surum : 0;
  const red = (hata, kod) => json(Object.assign({ hata, surum }, r ? { ozet: ozet(r), guncel: r.guncel } : {}), kod || 409);
  if (surum !== taban) return red('surum');
  if (r) {
    if (o.bicim < r.bicim) return red('eski-bicim');            // eski sürümlü sayfa yeni kaydı ezmesin
    if (!sec && o.bolum < r.bolum) return red('gerileme');
    const bekle = r.guncel + AYAR.aralik - simdi; if (bekle > 0) return json({ hata: 'çok sık', bekle: Math.ceil(bekle / 1000) }, 429);
    if (r.gun === gun && r.gun_n >= AYAR.gunUst) return json({ hata: 'çok sık', bekle: Math.ceil(((gun + 1) * GUN - simdi) / 1000) }, 429);
  }
  let q;
  if (!r) q = await env.DB.prepare('INSERT INTO kayit (uid, surum, veri, bolum, yildiz, oyun, bicim, guncel, gun, gun_n) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, 1) ON CONFLICT(uid) DO NOTHING').bind(uid, b.veri, o.bolum, o.yildiz, o.oyun, o.bicim, simdi, gun).run();
  else {
    const g = env.DB.prepare('UPDATE kayit SET surum = surum + 1, veri = ?, bolum = ?, yildiz = ?, oyun = ?, bicim = ?, guncel = ?, gun = ?, gun_n = ? WHERE uid = ? AND surum = ?')
      .bind(b.veri, o.bolum, o.yildiz, o.oyun, o.bicim, simdi, gun, r.gun === gun ? r.gun_n + 1 : 1, uid, taban);
    if (sec) { const y = env.DB.prepare(YEDEKLE).bind(simdi, uid, taban); q = (await env.DB.batch([y, g]))[1]; } else q = await g.run();
  }
  if (!(q.meta && q.meta.changes)) { const s = await satir(env, uid); return json(Object.assign({ hata: 'surum', surum: s ? s.surum : 0 }, s ? { ozet: ozet(s), guncel: s.guncel } : {}), 409); } // okuma ile yazma arasında öbür cihaz yazdı
  return json({ surum: taban + 1, guncel: simdi });
}
async function yedekle(env, uid, b, simdi) {
  const o = ozetOku(b.ozet, simdi); if (!o || !veriOk(b.veri)) return json({ hata: 'değer' }, 400);
  if (!await satir(env, uid)) return json({ hata: 'kayıt yok' }, 409);
  const y = await yedekSatir(env, uid, simdi); if (y && simdi - y.zaman < AYAR.aralik) return json({ hata: 'çok sık', bekle: Math.ceil((y.zaman + AYAR.aralik - simdi) / 1000) }, 429);
  await env.DB.prepare('INSERT INTO kayit_yedek (uid, veri, bolum, yildiz, oyun, bicim, zaman) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(uid) DO UPDATE SET veri = excluded.veri, bolum = excluded.bolum, yildiz = excluded.yildiz, oyun = excluded.oyun, bicim = excluded.bicim, zaman = excluded.zaman')
    .bind(uid, b.veri, o.bolum, o.yildiz, o.oyun, o.bicim, simdi).run();
  return json({ ok: true, biter: simdi + AYAR.yedekGun * GUN });
}
async function geri(env, uid, b, simdi) {
  const y = await env.DB.prepare('SELECT * FROM kayit_yedek WHERE uid = ? AND zaman >= ?').bind(uid, simdi - AYAR.yedekGun * GUN).first();
  if (!y) return json({ hata: 'yedek yok' }, 404);
  return yaz(env, uid, { taban: b.taban, veri: y.veri, ozet: ozet(y), sec: true }, simdi); // o anki kayıt yedeğe geçer: hiçbiri kaybolmaz
}

// Bu kimliğe ait her satır. Yeni bir tabloya uid yazılırsa buraya da eklenir (tools/hesap-test.js şemayı tarar ve eksikte hata verir).
export const UID_TABLO = [
  ['skorlar', 'uid = ?', u => [u]], ['gonderim', 'uid IN (?, ?)', u => [u, 'olay:' + u]], ['olay_oyuncu', 'uid = ?', u => [u]], ['oda_sinir', 'anahtar = ?', u => ['kur:' + u]],
  ['tirman_rank', 'uid = ?', u => [u]], ['tirman_odul', 'uid = ?', u => [u]], ['tirman_sayac', 'uid = ?', u => [u]], ['kayit_yedek', 'uid = ?', u => [u]], ['kayit', 'uid = ?', u => [u]]
];
export async function uidSil(env, uid) {
  for (const [t, k, v] of UID_TABLO) try { await env.DB.prepare('DELETE FROM ' + t + ' WHERE ' + k).bind(...v(uid)).run(); }
    catch (e) { if (!/no such table/i.test(String(e && e.message))) throw e; } // göçü yapılmamış tablo: silinecek satır da yok. Öbür hatada istek 500 döner, istemci yeniden dener
}
async function tasi(env, uid, eski, simdi) {
  if (!eski || eski.bagli || eski.uid === uid) return json({ hata: 'eski' }, 400); // yalnız misafir hesabı taşınır: bağlı bir hesabın ödülü başka hesaba geçmez
  if (await odulVar(env)) {
    await kazanOku(env, eski.uid, simdi); // hak edilip henüz yazılmamış ödüller
    await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO tirman_sayac (uid, guncel) SELECT ?, ? FROM tirman_sayac WHERE uid = ?').bind(uid, simdi, eski.uid),
      env.DB.prepare('UPDATE tirman_sayac AS s SET mac = MAX(s.mac, e.mac), galip = MAX(s.galip, e.galip), en_seri = MAX(s.en_seri, e.en_seri), temiz = MAX(s.temiz, e.temiz), hizli = CASE WHEN s.hizli IS NULL THEN e.hizli WHEN e.hizli IS NULL THEN s.hizli ELSE MIN(s.hizli, e.hizli) END, guncel = ? FROM (SELECT mac, galip, en_seri, temiz, hizli FROM tirman_sayac WHERE uid = ?) AS e WHERE s.uid = ?').bind(simdi, eski.uid, uid),
      env.DB.prepare('INSERT INTO tirman_odul (uid, odul, deger, zaman) SELECT ?, odul, deger, zaman FROM tirman_odul WHERE uid = ? ON CONFLICT(uid, odul) DO UPDATE SET deger = MAX(deger, excluded.deger)').bind(uid, eski.uid)
    ]);
  }
  await env.DB.prepare('UPDATE OR IGNORE skorlar SET uid = ? WHERE uid = ?').bind(uid, eski.uid).run(); // açık tahtadaki puan; hesabın o tahtada puanı varsa hesabınki kalır
  await uidSil(env, eski.uid); // misafir hesabı biter: rank'i dahil sunucuda satırı kalmaz
  return json({ ok: true });
}
export async function hesapTemizle(env, simdi) { if (await kayitVar(env)) await env.DB.prepare('DELETE FROM kayit_yedek WHERE zaman < ?').bind(simdi - AYAR.yedekGun * GUN).run(); }

// belgeOku(belge) → { uid, bagli } | null (kimlik.js)
export async function hesapYol(istek, env, url, belgeOku, simdi) {
  const yol = url.pathname.slice(6), g = istek.method === 'GET', p = istek.method === 'POST';
  if (g && yol === '/saglik') return json({ ok: true, kayit: await kayitVar(env) });
  if (!((g && yol === '/kayit') || (p && /^\/(kayit|yedek|geri|tasi|sil)$/.test(yol)))) return json({ hata: 'yok' }, 404);
  const belge = (istek.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''), k = belge ? await belgeOku(belge) : null;
  if (!k) return json({ hata: 'kimlik' }, 401);
  if (!await kayitVar(env) && yol !== '/sil') return json({ hata: 'yakinda' }, 503);
  if (!k.bagli && yol !== '/sil') return json({ hata: 'bağlı değil' }, 403);
  if (g) return oku(env, k.uid, simdi, url.searchParams.get('ozet') === '1');
  if (+istek.headers.get('Content-Length') > AYAR.veriUst * 2) return json({ hata: 'büyük' }, 413);
  let b; try { const ham = await istek.text(); if (ham.length > AYAR.veriUst + 4096) return json({ hata: 'büyük' }, 413); b = JSON.parse(ham); } catch (e) { return json({ hata: 'gövde' }, 400); }
  if (!b || typeof b !== 'object') return json({ hata: 'gövde' }, 400);
  if (yol === '/kayit') return yaz(env, k.uid, b, simdi);
  if (yol === '/yedek') return yedekle(env, k.uid, b, simdi);
  if (yol === '/geri') return geri(env, k.uid, b, simdi);
  if (yol === '/tasi') return tasi(env, k.uid, typeof b.eski === 'string' ? await belgeOku(b.eski) : null, simdi);
  if (b.onay !== true) return json({ hata: 'onay' }, 400);
  await uidSil(env, k.uid); return json({ ok: true });
}
