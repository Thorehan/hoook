// Hoook · sıralamadaki adı bildirme ve yönetici gizlemesi (Fable Görev 81, göç 009; docs/ad-bildirme.md)
//   GET  /tablo?tahta=…&kim=1        → satırlara kim eklenir (index.js tablo): kimliğin kısa, tek yönlü özeti. Kimlik verilmez.
//   POST /ad/bildir { tahta, kim }   → { ok } · 401 kimlik · 400 değer | kendin · 404 yok · 429 cok · 503 yakinda (göç yok)
// Kendiliğinden gizleme YOK: birkaç kişi birleşip temiz bir adı gizletemesin. Stüdyo bakar, ad_gizli'ye yazar; o oyuncunun adı sıralamada "Tırmanıcı" olur.
import { VARSAYILAN } from './ad.js';

export const AYAR = { liste: 200, gunUst: 10, hedefUst: 50, sakla: 60 }; // kişi başına 24 saatte 10 bildirim; hedef başına en çok 50 satır (sayı şişirilemez)
export const TAHTA = /^[hg]-\d{4}-\d{2}-\d{2}$/;
const KIM = /^[0-9a-f]{16}$/, GUN = 864e5;
const json = (veri, kod) => new Response(JSON.stringify(veri), { status: kod || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

// Özet tahtaya göre tuzlu: aynı oyuncu her günde ve haftada başka özet alır, özetle tablolar arasında izlenemez. Firebase kimliği 28 rastgele harf:
// özetten geri bulunamaz, gizli değer gerekmez. Cihazdaki gizleme yeni tabloda adla sürer (js/bildir.js).
export async function kimOzet(uid, tahta) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hoook-ad:' + tahta + ':' + uid));
  return Array.from(new Uint8Array(h).slice(0, 8), b => b.toString(16).padStart(2, '0')).join('');
}
let varMi = false;
export async function bildirVar(env) {
  if (varMi) return true;
  try { await env.DB.prepare('SELECT uid FROM ad_gizli LIMIT 1').first(); await env.DB.prepare('SELECT hedef FROM ad_bildirim LIMIT 1').first(); varMi = true; } catch (e) { return false; }
  return true;
}
// Sıralamanın satırları: { ad, puan, metre } (kim istenirse + kim). Stüdyonun gizlediği ad herkese "Tırmanıcı".
export async function satirlar(env, tahta, n, kim) {
  const g = await bildirVar(env);
  const r = (await env.DB.prepare(g ? 'SELECT s.uid, s.ad, s.puan, s.metre, g.uid AS gizli FROM skorlar s LEFT JOIN ad_gizli g ON g.uid = s.uid WHERE s.tahta = ? ORDER BY s.puan DESC, s.zaman ASC LIMIT ?'
    : 'SELECT uid, ad, puan, metre FROM skorlar WHERE tahta = ? ORDER BY puan DESC, zaman ASC LIMIT ?').bind(tahta, n).all()).results || [];
  return Promise.all(r.map(async x => Object.assign({ ad: x.gizli ? VARSAYILAN : x.ad, puan: x.puan, metre: x.metre }, kim && g ? { kim: await kimOzet(x.uid, tahta) } : {})));
}
// sinir: { bak(anahtar), say(anahtar) } → index.js'in 10 dakikalık sayaçları (deneme sayısı; aşağıdaki günlük sınır kabul edilen bildirimleri sayar)
export async function adBildir(istek, env, dogrula, simdi, sinir) {
  const belge = (istek.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''), uid = belge ? await dogrula(belge) : null;
  if (!uid) return json({ hata: 'kimlik' }, 401);
  let b; try { const ham = await istek.text(); if (ham.length > 512) return json({ hata: 'büyük' }, 413); b = JSON.parse(ham); } catch (e) { return json({ hata: 'gövde' }, 400); }
  if (!b || !TAHTA.test(String(b.tahta || '')) || !KIM.test(String(b.kim || ''))) return json({ hata: 'değer' }, 400);
  if (!await bildirVar(env)) return json({ hata: 'yakinda' }, 503);
  if (b.kim === await kimOzet(uid, b.tahta)) return json({ hata: 'kendin' }, 400);
  const anahtar = 'bildir:' + uid;
  if (await sinir.bak(anahtar)) return json({ hata: 'cok' }, 429);
  await sinir.say(anahtar);
  // Hedef ve adı istemciden alınmaz: sunucu kendi sıralamasında arar
  const L = (await env.DB.prepare('SELECT uid, ad FROM skorlar WHERE tahta = ? ORDER BY puan DESC, zaman ASC LIMIT ?').bind(b.tahta, AYAR.liste).all()).results || [];
  let h = null; for (const x of L) if (await kimOzet(x.uid, b.tahta) === b.kim) { h = x; break; }
  if (!h) return json({ hata: 'yok' }, 404);
  const eski = await env.DB.prepare('SELECT ad FROM ad_bildirim WHERE hedef = ? AND bildiren = ?').bind(h.uid, uid).first();
  if (eski) { // aynı kişi aynı oyuncuyu bir kez sayar; ad değiştiyse yeni adı görürüz
    if (eski.ad !== h.ad) await env.DB.prepare('UPDATE ad_bildirim SET ad = ?, zaman = ? WHERE hedef = ? AND bildiren = ?').bind(h.ad, simdi, h.uid, uid).run();
    return json({ ok: true });
  }
  const say = async (alan, v, ek) => (await env.DB.prepare('SELECT COUNT(*) AS n FROM ad_bildirim WHERE ' + alan + ' = ?' + (ek ? ' AND zaman > ?' : '')).bind(...(ek ? [v, ek] : [v])).first()).n;
  if (await say('bildiren', uid, simdi - GUN) >= AYAR.gunUst) return json({ hata: 'cok' }, 429);
  if (await say('hedef', h.uid) < AYAR.hedefUst) await env.DB.prepare('INSERT OR IGNORE INTO ad_bildirim (hedef, bildiren, ad, zaman) VALUES (?, ?, ?, ?)').bind(h.uid, uid, h.ad, simdi).run();
  return json({ ok: true });
}
// Günlük temizlik: 60 günden eski bildirimler; sıralamada satırı kalmamış oyuncunun 60 günden eski gizlemesi
export async function bildirTemizle(env, simdi) {
  if (!await bildirVar(env)) return;
  const eski = simdi - AYAR.sakla * GUN;
  await env.DB.prepare('DELETE FROM ad_bildirim WHERE zaman < ?').bind(eski).run();
  await env.DB.prepare('DELETE FROM ad_gizli WHERE zaman < ? AND uid NOT IN (SELECT uid FROM skorlar)').bind(eski).run();
}
// Misafir hesaba bağlanınca gizleme de taşınır: bağlanmak gizlemeyi kaldırmasın
export async function gizliTasi(env, eski, yeni) {
  if (await bildirVar(env)) await env.DB.prepare('INSERT OR IGNORE INTO ad_gizli (uid, zaman) SELECT ?, zaman FROM ad_gizli WHERE uid = ?').bind(yeni, eski).run();
}
