// Hoook · yarış başarımlarının sayaçları ve kazanılan ödüller (v0.99.128, Fable Görev 51; docs/yaris.md → "Sunucuda saklanan ödüller").
// D1 tabloları tirman_sayac ve tirman_odul (göç goc/004-tirman-odul.sql). Yalnız buradaki kod yazar: sayaç, odanın kendi verdiği kararla (oda.js) artar;
// istemcinin sayaç ya da ödül bildirdiği hiçbir yol yok. Kurallar istemciyle tek kaynaktan: js/odul.js artis (maçın katkısı), hak (kazanılanlar).
// Tablolar yoksa bu dosya hiçbir şey yapmaz, ödüller istemcinin deneme kaydında kalır (v0.99.127'deki davranış).
import ODUL from '../../js/odul.js';
import { rankOku, sezonAy } from './tirman-rank.js';

export const ODUL_SAKLA_GUN = 730; // 24 ay hiç kıpırdamayan sayaç ve ödüller silinir (60 günlük kural bunlara uygulanmaz)
const TAZE_MS = 7 * 864e5;         // okumada "guncel" en çok haftada bir yazılır

let varMi = false;
export async function odulVar(env) {
  if (varMi) return true;
  try { await env.DB.prepare('SELECT mac FROM tirman_sayac LIMIT 1').first(); await env.DB.prepare('SELECT deger FROM tirman_odul LIMIT 1').first(); varMi = true; } catch (e) { return false; }
  return true;
}
const UPSERT = ' ON CONFLICT(uid, odul) DO UPDATE SET deger = MAX(deger, excluded.deger)';
// Oyuncunun kaydı: { mac, galip, enSeri, temiz, hizli, odul: { kimlik: değer } }. Hak edilip henüz yazılmamış ödüller burada yazılır (sezon bitince ilk okumada).
export async function kazanOku(env, uid, simdi) {
  const s = await env.DB.prepare('SELECT * FROM tirman_sayac WHERE uid = ?').bind(uid).first();
  const R = (await env.DB.prepare('SELECT sezon, mac, en_iyi FROM tirman_rank WHERE uid = ?').bind(uid).all()).results.map(r => ({ sezon: r.sezon, mac: r.mac, enIyi: r.en_iyi }));
  const odul = {}; for (const r of (await env.DB.prepare('SELECT odul, deger FROM tirman_odul WHERE uid = ?').bind(uid).all()).results) odul[r.odul] = r.deger;
  const S = { mac: s ? s.mac : 0, galip: s ? s.galip : 0, enSeri: s ? s.en_seri : 0, temiz: s ? s.temiz : 0, hizli: s && s.hizli != null ? s.hizli : null };
  const h = ODUL.hak(S, R, sezonAy(simdi)), yeni = Object.keys(h).filter(id => odul[id] == null || odul[id] < h[id]);
  if (yeni.length && !s) await env.DB.prepare('INSERT OR IGNORE INTO tirman_sayac (uid, guncel) VALUES (?, ?)').bind(uid, simdi).run(); // saklama süresi bu satırdan okunur
  else if (s && simdi - s.guncel > TAZE_MS) await env.DB.prepare('UPDATE tirman_sayac SET guncel = ? WHERE uid = ?').bind(simdi, uid).run();
  for (const id of yeni) { await env.DB.prepare('INSERT INTO tirman_odul (uid, odul, deger, zaman) VALUES (?, ?, ?, ?)' + UPSERT).bind(uid, id, h[id], simdi).run(); odul[id] = h[id]; }
  return Object.assign(S, { odul });
}
// Biten maçı sayar. mac: maçın kodu (aynı maç iki kez sayılmaz: son_mac); o: { canli, kazandi, neden, bitti, sure, donus, seri } (oda-cekirdek.js _karar).
// Dönüş: güncel kayıt ya da null (maç sayılmaz: çıkıldı, koptu, geçersiz)
export async function macSay(env, uid, mac, o, simdi) {
  const A = ODUL.artis(o); if (!A) return null;
  await env.DB.prepare('INSERT OR IGNORE INTO tirman_sayac (uid, guncel) VALUES (?, ?)').bind(uid, simdi).run();
  await env.DB.prepare('UPDATE tirman_sayac SET mac = mac + 1, galip = galip + ?, en_seri = MAX(en_seri, ?), temiz = temiz + ?, hizli = CASE WHEN hizli IS NULL THEN ? ELSE MIN(hizli, COALESCE(?, hizli)) END, son_mac = ?, guncel = ? WHERE uid = ? AND (son_mac IS NULL OR son_mac != ?)')
    .bind(A.galip, A.enSeri, A.temiz, A.hizli, A.hizli, mac, simdi, uid, mac).run();
  return kazanOku(env, uid, simdi);
}
// Eşleşme odası kurulurken: iki oyuncunun gösterebileceği ödüller (rakibe giden görünüm bununla süzülür, oda-cekirdek.js). q: { say, kuran: uid|null, misafir: uid|null }
export async function odaOyuncu(env, q, simdi) {
  if (!q || !await odulVar(env)) return null;
  const biri = async uid => { if (!uid) return { uid: null, odul: null }; const [K, r] = [await kazanOku(env, uid, simdi), await rankOku(env, uid, sezonAy(simdi))]; return { uid, odul: K.odul, puan: r.puan, mac: r.mac }; };
  return { say: q.say === true, k: { kuran: await biri(q.kuran), misafir: await biri(q.misafir) } };
}
// Temizlikten (index.js) önce: silinecek rank satırlarının (60 gün güncellenmemiş, yani geçmiş sezon) kazandırdıkları kalıcı tabloya geçer.
export async function odulAktar(env, eski, simdi) {
  if (!await odulVar(env)) return;
  const sec = k => ' FROM tirman_rank WHERE guncel < ? AND mac > 0' + (k ? ' AND en_iyi >= ' + ODUL.AYAR.izKademe : '');
  await env.DB.prepare('INSERT OR IGNORE INTO tirman_sayac (uid, guncel) SELECT uid, MAX(guncel)' + sec() + ' GROUP BY uid').bind(eski).run();
  await env.DB.prepare("INSERT INTO tirman_odul (uid, odul, deger, zaman) SELECT uid, 'sezon-' || sezon, en_iyi, ?" + sec() + UPSERT).bind(simdi, eski).run();
  await env.DB.prepare("INSERT OR IGNORE INTO tirman_odul (uid, odul, deger, zaman) SELECT DISTINCT uid, 'kombo-serit', 0, ?" + sec(1)).bind(simdi, eski).run();
}
export async function odulTemizle(env, simdi) {
  if (!await odulVar(env)) return;
  const e = simdi - ODUL_SAKLA_GUN * 864e5;
  // v0.99.140 (Görev 62): bağlı hesabın ödülleri hareketsizlikten silinmez, hesap silinene kadar durur. Bağlı: kayit ya da hesap_bagli satırı var (göç 006 ve 007; ikisi de yoksa herkes misafir sayılır)
  let b = ''; try { await env.DB.prepare('SELECT uid FROM kayit LIMIT 1').first(); b = ' AND uid NOT IN (SELECT uid FROM kayit)'; } catch (x) { /* tablo yok */ }
  try { await env.DB.prepare('SELECT uid FROM hesap_bagli LIMIT 1').first(); b += ' AND uid NOT IN (SELECT uid FROM hesap_bagli)'; } catch (x) { /* göç 007 yok */ }
  await env.DB.prepare('DELETE FROM tirman_odul WHERE uid IN (SELECT uid FROM tirman_sayac WHERE guncel < ?' + b + ')').bind(e).run();
  await env.DB.prepare('DELETE FROM tirman_sayac WHERE guncel < ?' + b).bind(e).run();
}
