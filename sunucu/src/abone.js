// Hoook · sezon kartı aboneliği, sunucu yarısı (İstişare 13; docs/istisare-13-pass-satin-alma.md §5). Hakkı yalnız burası bilir; oyun kaydından hak OKUNMAZ.
// D1 tabloları abone, abone_uid, abone_sinir (göç goc/008-abonelik.sql); Worker bunları kendisi KURMAZ, yokken uçlar 503 döner.
//   GET  /abone/saglik                → { ok, surum, tablo, google, apple, sahte }         (giriş gerekmez; gizli değer dönmez)
//   GET  /abone/durum                 → HAK                                                (misafir ya da bağlı; satır eskiyse mağazaya sorar)
//   POST /abone/dogrula { magaza, belge } → HAK | 202 { hata: 'bekliyor' }                 (satın alma ve geri yükleme; aynı belge yeniden gelebilir)
//   POST /abone/zil/<google|apple>/<ZIL_YOL> → { ok }                                      (mağaza bildirimi: yalnız "yeniden sor" demektir, içeriğine güvenilmez)
//   HAK: { aktif, durum, bitis, magaza, yenilenir, simdi }   durum: aktif | iptal | ek | askida | bitti | iade | yok   (js/pass.js → hakYaz olduğu gibi okur)
// Hata kodları: 401 kimlik · 409 cok-cihaz · 413 büyük · 422 belge (mağaza tanımadı) · 429 çok sık · 503 yakinda (göç yok) | magaza-kapali | magaza (yanıt yok; istemci son bildiği hakkı korur)
//
// DOĞRULAYICI (takılabilir): { sirlar, hazir(env), anahtar(belge), sor(env, belge, simdi), onayla(env, belge) }
//   anahtar → 'g:…' | 'a:…' ya da null (biçim bozuk)
//   sor     → null (mağaza tanımıyor ya da başka uygulamanın) | { bekliyor: true } | { urun, durum, bitis, yenilenir, deneme, onayli, onceki }   yanıt alınamazsa hata fırlatır
//             onceki: bu alımın yerine geçtiği eski aboneliğin anahtarı (Google linkedPurchaseToken) ya da null

export const SURUM = 1; // /abone uçlarının kendi sürümü; canlı yarışın protokolüyle (kapisma-ag.js) ilgisi yok
export const AYAR = {
  urun: { google: 'season_pass', apple: 'hoook_season_pass_monthly' },
  paket: 'com.fundaymorninggames.hoook',
  kimlikUst: 5,                                        // bir abonelik en çok bu kadar oyun kimliğinde; fazlası gelince en uzun süredir doğrulanmayan düşer
  yeniUst: 10, yeniPencere: 30 * 864e5,                // 30 günde en çok bu kadar yeni kimlik: elden ele dolaşan belge
  belgeUst: 20000,
  dogrulaUst: 10, durumUst: 60, pencere: 600000,       // oyuncu başına 10 dakikada
  soruAra: 10000,                                      // aynı abonelik mağazaya en sık
  taze: 864e5, tazeAski: 3600000,                      // satır bundan eskiyse /durum mağazaya sorar
  gunlukUst: 40, sakla: 180 * 864e5
};
const DURUM = ['aktif', 'iptal', 'ek', 'askida', 'bitti', 'iade'], ACIK = ['aktif', 'iptal', 'ek'];
const json = (v, kod) => new Response(JSON.stringify(v), { status: kod || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const ozet = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
function esit(a, b) { a = String(a); b = String(b); let f = a.length ^ b.length; for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return f === 0; }

let varMi = false;
export async function aboneVar(env) {
  if (varMi) return true;
  try { for (const t of ['abone', 'abone_uid', 'abone_sinir']) await env.DB.prepare('SELECT anahtar FROM ' + t + ' LIMIT 1').first(); varMi = true; } catch (e) { return false; }
  return true;
}

// ---------- gerçek mağazalar: BOŞ YUVA ----------
// Hesaplar açılınca sor ve onayla yazılır, yazildi: true olur. sirlar: "wrangler secret put" ile girilecek değerlerin yalnız ADLARI.
const yuva = (sirlar, anahtar) => ({
  yazildi: false, sirlar, anahtar,
  hazir(env) { return this.yazildi && sirlar.every(a => !!env[a]); },
  async sor() { throw new Error('mağaza doğrulayıcısı yazılmadı'); },
  async onayla() { throw new Error('mağaza doğrulayıcısı yazılmadı'); }
});
export const GERCEK = {
  // purchases.subscriptionsv2.get + acknowledge; belge = purchaseToken
  google: yuva(['PLAY_HESAP'], async b => (/^[\w.\-]{20,4000}$/.test(b) ? 'g:' + await ozet(b) : null)),
  // App Store Server API; belge = originalTransactionId (istemci imzalı metinden okuyup yollar; hak Apple'ın yanıtından gelir)
  apple: yuva(['APPLE_ANAHTAR', 'APPLE_ANAHTAR_NO', 'APPLE_YAYINCI'], async b => (/^\d{5,30}$/.test(b) ? 'a:' + b : null))
};
export const ZIL_SIR = 'ZIL_YOL'; // bildirim adresindeki gizli yol parçası (en az 24 harf)

// ---------- sahte mağaza ----------
// İki kilit: ABONE_SAHTE (en az 16 harflik deneme anahtarı) verilmiş VE istek yerel adrese gelmiş olmalı. Canlı adreste anahtar yanlışlıkla girilse bile kapalıdır.
// Belge: "sahte.<içerik>.<imza>"; içerik abonelik senaryosudur, durum saatten hesaplanır (yenileme, iptal, iade kendiliğinden gelir; belleği yok):
//   { no, bas, donem (ms), kac (kaç dönem ödendi), iptal (iptal anı), ek (ms), aski (ms), iade (an), bekle (ödeme onayı anı), onceki (eski no), paket, urun, deneme, bozuk: [bas, son] (mağaza yanıt vermez), onayBozuk }
export function sahteAcik(env, url) { return String(env.ABONE_SAHTE || '').length >= 16 && !!url && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname); }
async function sahteImza(sir, x) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(sir), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(x)));
}
export async function sahteBelge(sir, senaryo) {
  const x = btoa(JSON.stringify(senaryo)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return 'sahte.' + x + '.' + await sahteImza(sir, x);
}
export function sahteDurum(s, simdi) {
  const son = s.bas + s.donem * (s.kac || 1), ek = s.ek || 0, aski = s.aski || 0;
  if (s.iade && simdi >= s.iade) return { durum: 'iade', bitis: s.iade, yenilenir: false };
  if (s.iptal && simdi >= s.iptal) { // içinde bulunulan dönemin sonuna kadar
    const b = Math.min(son, s.bas + s.donem * Math.max(1, Math.ceil((s.iptal - s.bas) / s.donem))); return { durum: simdi < b ? 'iptal' : 'bitti', bitis: b, yenilenir: false };
  }
  if (simdi < son) return { durum: 'aktif', bitis: s.bas + s.donem * (Math.floor(Math.max(0, simdi - s.bas) / s.donem) + 1), yenilenir: true };
  if (simdi < son + ek) return { durum: 'ek', bitis: son + ek, yenilenir: true };
  if (simdi < son + ek + aski) return { durum: 'askida', bitis: son + ek, yenilenir: true };
  return { durum: 'bitti', bitis: son + ek, yenilenir: false };
}
export function sahteMagaza(sir, magaza) {
  const on = magaza === 'google' ? 'g:' : 'a:', no = async n => on + await ozet('sahte:' + n);
  const coz = async b => {
    const p = String(b).split('.'); if (p.length !== 3 || p[0] !== 'sahte' || !esit(p[2], await sahteImza(sir, p[1]))) return null;
    try { const s = JSON.parse(atob(p[1].replace(/-/g, '+').replace(/_/g, '/'))); return s && s.no && s.bas > 0 && s.donem > 0 ? s : null; } catch (e) { return null; }
  };
  return {
    hazir: () => true,
    async anahtar(b) { const s = await coz(b); return s ? no(s.no) : null; },
    async sor(env, b, simdi) {
      const s = await coz(b); if (!s) return null;
      if (s.bozuk && simdi >= s.bozuk[0] && simdi < s.bozuk[1]) throw new Error('sahte mağaza yanıt vermiyor');
      if ((s.paket || AYAR.paket) !== AYAR.paket || simdi < s.bas) return null;
      if (s.bekle && simdi < s.bekle) return { bekliyor: true };
      return Object.assign(sahteDurum(s, simdi), { urun: s.urun || AYAR.urun[magaza], deneme: s.deneme === false ? 0 : 1, onayli: magaza === 'apple' ? 1 : 0, onceki: s.onceki ? await no(s.onceki) : null });
    },
    async onayla(env, b, simdi) { const s = await coz(b); if (s && s.onayBozuk && simdi < s.onayBozuk) throw new Error('sahte onay yanıt vermiyor'); }
  };
}
// url yoksa (günlük iş) sahte mağaza kullanılmaz
function magazaSec(env, url, ad, ek) {
  if (ad !== 'google' && ad !== 'apple') return null;
  if (ek && ek.magazalar) return ek.magazalar[ad] || null; // testler
  if (sahteAcik(env, url)) return sahteMagaza(env.ABONE_SAHTE, ad);
  return GERCEK[ad];
}

// ---------- satırlar ----------
const hakVar = (r, simdi) => ACIK.includes(r.durum) && r.bitis > simdi;
const satir = (env, a) => env.DB.prepare('SELECT * FROM abone WHERE anahtar = ?').bind(a).first();
function gorunum(r, simdi) {
  if (!r) return { aktif: false, durum: 'yok', bitis: 0, magaza: null, yenilenir: false, simdi };
  return { aktif: hakVar(r, simdi), durum: r.durum, bitis: r.bitis, magaza: r.magaza, yenilenir: !!r.yenilenir, simdi };
}
const dogruMu = (s, ad) => !!s && s.urun === AYAR.urun[ad] && DURUM.includes(s.durum) && Number.isSafeInteger(s.bitis) && s.bitis > 0;
// Mağazanın yanıtını yazar. denetim: soru gönderilirken alınan an; geç dönen eski yanıt yenisini ezmez. Yerine yenisi geçmiş abonelik (yerine) hep 'bitti' kalır.
const yazDeyim = (env, a, ad, belge, s, simdi) => env.DB.prepare('INSERT INTO abone (anahtar, magaza, belge, urun, durum, bitis, yenilenir, deneme, onayli, denetim, sorgu, guncel) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ' +
  "ON CONFLICT(anahtar) DO UPDATE SET belge = excluded.belge, durum = CASE WHEN yerine IS NULL THEN excluded.durum ELSE 'bitti' END, bitis = excluded.bitis, yenilenir = CASE WHEN yerine IS NULL THEN excluded.yenilenir ELSE 0 END, " +
  'deneme = excluded.deneme, onayli = MAX(onayli, excluded.onayli), guncel = CASE WHEN durum = excluded.durum AND bitis = excluded.bitis THEN guncel ELSE excluded.guncel END, denetim = excluded.denetim, sorgu = MAX(sorgu, excluded.sorgu) WHERE excluded.denetim >= denetim')
  .bind(a, ad, belge, s.urun, s.durum, s.bitis, s.yenilenir ? 1 : 0, s.deneme ? 1 : 0, s.onayli ? 1 : 0, simdi, simdi, simdi);
// Google'da onaylanmayan alım 3 günde kendiliğinden iade olur. Olmazsa onayli 0 kalır, sonraki soru ve günlük iş yeniden dener.
async function onayla(env, m, r, simdi) {
  if (r.onayli || !hakVar(r, simdi)) return;
  try { await m.onayla(env, r.belge, simdi); await env.DB.prepare('UPDATE abone SET onayli = 1 WHERE anahtar = ?').bind(r.anahtar).run(); } catch (e) { /* sonra yeniden */ }
}
// Eldeki satırı mağazaya yeniden sorar. Döner: { r, sonuc: 'yeni' | 'ara' (az önce soruldu) | 'yok' (mağaza yanıt vermedi ya da kapalı) }
async function yenidenSor(env, m, r, simdi) {
  if (r.yerine) return { r, sonuc: 'yeni' };
  if (!m || !m.hazir(env)) return { r, sonuc: 'yok' };
  const q = await env.DB.prepare('UPDATE abone SET sorgu = ? WHERE anahtar = ? AND sorgu <= ?').bind(simdi, r.anahtar, simdi - AYAR.soruAra).run(); // tek deyim: aynı anda gelen istekler mağazaya bir kez sorar
  if (!(q.meta && q.meta.changes)) return { r, sonuc: 'ara' };
  let s; try { s = await m.sor(env, r.belge, simdi); } catch (e) { return { r, sonuc: 'yok' }; }
  if (s && s.bekliyor) return { r, sonuc: 'yeni' };
  if (!dogruMu(s, r.magaza)) { // mağaza eldeki belgeyi artık tanımıyor: süresi dolmadıysa satır bozulmaz, dolduysa biter
    if (r.bitis > simdi) return { r, sonuc: 'yok' };
    s = { urun: r.urun, durum: r.durum === 'iade' ? 'iade' : 'bitti', bitis: r.bitis, yenilenir: false, deneme: r.deneme, onayli: r.onayli };
  }
  await yazDeyim(env, r.anahtar, r.magaza, r.belge, s, simdi).run();
  const y = await satir(env, r.anahtar); if (y) await onayla(env, m, y, simdi);
  return { r: y || r, sonuc: 'yeni' };
}
const eskidi = (r, simdi) => (ACIK.includes(r.durum) ? r.bitis <= simdi || simdi - r.denetim > AYAR.taze : r.durum === 'askida' && simdi - r.denetim > AYAR.tazeAski);
const sirala = (L, simdi) => L.sort((a, b) => hakVar(b, simdi) - hakVar(a, simdi) || (hakVar(a, simdi) ? b.bitis - a.bitis : b.guncel - a.guncel));

// ---------- sınırlar ----------
async function sinir(env, uid, simdi) { // kimlik yazılmaz: pencereye bağlı tek yönlü özet
  const p = Math.floor(simdi / AYAR.pencere), a = (await ozet('hoook-abone:' + p + ':' + uid)).slice(0, 32);
  const q = await env.DB.prepare('INSERT INTO abone_sinir (anahtar, pencere, n) VALUES (?, ?, 1) ON CONFLICT(anahtar) DO UPDATE SET n = n + 1 WHERE n < ?').bind(a, p, AYAR.dogrulaUst).run();
  return q.meta && q.meta.changes ? null : json({ hata: 'çok sık', bekle: Math.ceil(((p + 1) * AYAR.pencere - simdi) / 1000) }, 429);
}
let okuma = { pencere: -1, say: new Map() }; // bellekte, Worker örneği başına
function okuSinir(uid, simdi) {
  const p = Math.floor(simdi / AYAR.pencere); if (okuma.pencere !== p) okuma = { pencere: p, say: new Map() };
  const n = (okuma.say.get(uid) || 0) + 1; okuma.say.set(uid, n);
  return n > AYAR.durumUst ? json({ hata: 'çok sık', bekle: Math.ceil(((p + 1) * AYAR.pencere - simdi) / 1000) }, 429) : null;
}

// ---------- uçlar ----------
const satirlar = async (env, uid) => (await env.DB.prepare('SELECT a.* FROM abone_uid u JOIN abone a ON a.anahtar = u.anahtar WHERE u.uid = ? ORDER BY a.bitis DESC LIMIT 10').bind(uid).all()).results;
// Doğrulama yanıtı: bu alım hak vermiyorsa ama oyuncunun açık başka aboneliği varsa (öbür mağaza, yenisi) o döner
async function enIyi(env, uid, g, simdi) { if (g.aktif) return json(g); const r = sirala(await satirlar(env, uid), simdi)[0]; return json(r && hakVar(r, simdi) ? gorunum(r, simdi) : g); }
async function durum(env, uid, simdi, sec) {
  const L = await satirlar(env, uid); let yanitsiz = false;
  for (let i = 0; i < L.length; i++) if (eskidi(L[i], simdi)) { const y = await yenidenSor(env, sec(L[i].magaza), L[i], simdi); L[i] = y.r; if (y.sonuc !== 'yeni' && ACIK.includes(y.r.durum) && y.r.bitis <= simdi) yanitsiz = true; }
  const r = sirala(L, simdi)[0];
  if (yanitsiz && !(r && hakVar(r, simdi))) return json({ hata: 'magaza' }, 503); // yenilendi mi bilinmiyor: "bitti" denmez
  return json(gorunum(r, simdi));
}
// Kimliği aboneliğe bağlar; yer yoksa en uzun süredir doğrulanmayan kimlik düşer. false: 30 günde çok fazla yeni kimlik
async function bagla(env, a, uid, simdi) {
  if (!await env.DB.prepare('SELECT 1 AS v FROM abone_uid WHERE uid = ? AND anahtar = ?').bind(uid, a).first()) {
    const sin = simdi - AYAR.yeniPencere;
    const q = await env.DB.prepare('UPDATE abone SET yeni_n = CASE WHEN yeni_bas <= ? THEN 1 ELSE yeni_n + 1 END, yeni_bas = CASE WHEN yeni_bas <= ? THEN ? ELSE yeni_bas END WHERE anahtar = ? AND (yeni_bas <= ? OR yeni_n < ?)').bind(sin, sin, simdi, a, sin, AYAR.yeniUst).run();
    if (!(q.meta && q.meta.changes)) return false;
  }
  await env.DB.batch([
    env.DB.prepare('INSERT INTO abone_uid (uid, anahtar, zaman) VALUES (?, ?, ?) ON CONFLICT(uid, anahtar) DO UPDATE SET zaman = excluded.zaman').bind(uid, a, simdi),
    env.DB.prepare('DELETE FROM abone_uid WHERE anahtar = ? AND uid NOT IN (SELECT uid FROM abone_uid WHERE anahtar = ? ORDER BY (uid = ?) DESC, zaman DESC LIMIT ?)').bind(a, a, uid, AYAR.kimlikUst)
  ]);
  return true;
}
async function dogrula(env, uid, b, simdi, url, sec) {
  if (typeof b.belge !== 'string' || !b.belge || (b.magaza !== 'google' && b.magaza !== 'apple')) return json({ hata: 'değer' }, 400);
  if (b.belge.length > AYAR.belgeUst) return json({ hata: 'büyük' }, 413);
  const cok = await sinir(env, uid, simdi); if (cok) return cok;
  const m = sec(b.magaza);
  if (b.belge.startsWith('sahte.') && m === GERCEK[b.magaza]) return json({ hata: 'belge' }, 422); // sahte belge canlıda hiçbir zaman mağazaya sorulmaz
  if (!m || !m.hazir(env)) return json({ hata: 'magaza-kapali' }, 503);
  const a = await m.anahtar(b.belge); if (!a) return json({ hata: 'belge' }, 422);
  const eski = await satir(env, a);
  if (eski && eski.yerine) return enIyi(env, uid, gorunum(eski, simdi), simdi); // yerine yenisi geçmiş alımın eski belgesi: hak ve kimlik vermez
  let s; try { s = await m.sor(env, b.belge, simdi); } catch (e) { return json({ hata: 'magaza' }, 503); }
  if (s && s.bekliyor) return json({ hata: 'bekliyor' }, 202);
  if (!dogruMu(s, b.magaza)) return json({ hata: 'belge' }, 422);
  const acik = ACIK.includes(s.durum) || s.durum === 'askida';
  if (!acik && !eski) return enIyi(env, uid, Object.assign(gorunum(null, simdi), { durum: s.durum, bitis: s.bitis, magaza: b.magaza }), simdi); // bitmiş alımın yeniden oynatılan belgesi: satır açılmaz
  await yazDeyim(env, a, b.magaza, b.belge, s, simdi).run();
  if (s.onceki && s.onceki !== a) await env.DB.batch([ // yeni alım eskisinin yerine geçti: kimlikler taşınır, eski belge bir daha hak vermez
    env.DB.prepare("UPDATE abone SET durum = 'bitti', yenilenir = 0, yerine = ?, guncel = ? WHERE anahtar = ? AND magaza = ? AND yerine IS NULL").bind(a, simdi, s.onceki, b.magaza),
    env.DB.prepare('INSERT OR IGNORE INTO abone_uid (uid, anahtar, zaman) SELECT uid, ?, zaman FROM abone_uid WHERE anahtar = ?').bind(a, s.onceki),
    env.DB.prepare('DELETE FROM abone_uid WHERE anahtar = ?').bind(s.onceki)
  ]);
  const r = await satir(env, a);
  await onayla(env, m, r, simdi); // kimlik sınırından önce: ödenmiş alım her durumda onaylanır
  if (acik && !await bagla(env, a, uid, simdi)) return json({ hata: 'cok-cihaz' }, 409);
  return enIyi(env, uid, gorunum(r, simdi), simdi);
}
// Bildirimden yalnız hangi abonelik olduğu okunur. Döner: anahtar ya da null
async function zilAnahtar(ad, m, govde) {
  const coz = x => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(String(x).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
  try {
    const g = JSON.parse(govde);
    if (ad === 'google') { const d = coz(g.message.data), n = d.subscriptionNotification || d.voidedPurchaseNotification; return d.packageName === AYAR.paket && n ? await m.anahtar(String(n.purchaseToken)) : null; }
    const d = coz(g.signedPayload.split('.')[1]).data, t = coz(d.signedTransactionInfo.split('.')[1]); return d.bundleId === AYAR.paket ? await m.anahtar(String(t.originalTransactionId)) : null;
  } catch (e) { return null; }
}
async function zil(istek, env, ad, gizli, simdi, sec) {
  if (String(env[ZIL_SIR] || '').length < 24 || !esit(gizli, env[ZIL_SIR])) return json({ hata: 'yok' }, 404);
  const m = sec(ad); if (!m || !m.hazir(env)) return json({ hata: 'magaza-kapali' }, 503);
  const govde = await istek.text(); if (govde.length > 65536) return json({ hata: 'büyük' }, 413);
  const a = await zilAnahtar(ad, m, govde), r = a ? await satir(env, a) : null;
  if (!r) return json({ ok: true }); // deneme bildirimi, başka ürün ya da bilinmeyen alım: mağaza yeniden göndermesin
  const y = await yenidenSor(env, m, r, simdi);
  return y.sonuc === 'yeni' ? json({ ok: true }) : json({ hata: 'sonra' }, 503); // mağaza bildirimi yeniden gönderir
}

export async function aboneYol(istek, env, url, belgeOku, simdi, ek) {
  const yol = url.pathname.slice(6), g = istek.method === 'GET', p = istek.method === 'POST', sec = ad => magazaSec(env, url, ad, ek);
  if (g && yol === '/saglik') return json({ ok: true, surum: SURUM, tablo: await aboneVar(env), google: GERCEK.google.hazir(env), apple: GERCEK.apple.hazir(env), sahte: sahteAcik(env, url) });
  const z = p && /^\/zil\/(google|apple)\/([\w-]{1,128})$/.exec(yol);
  if (!z && !(g && yol === '/durum') && !(p && yol === '/dogrula')) return json({ hata: 'yok' }, 404);
  if (z) return await aboneVar(env) ? zil(istek, env, z[1], z[2], simdi, sec) : json({ hata: 'yakinda' }, 503);
  const belge = (istek.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''), k = belge ? await belgeOku(belge) : null;
  if (!k) return json({ hata: 'kimlik' }, 401);
  if (!await aboneVar(env)) return json({ hata: 'yakinda' }, 503);
  if (g) return okuSinir(k.uid, simdi) || durum(env, k.uid, simdi, sec);
  if (+istek.headers.get('Content-Length') > AYAR.belgeUst * 2) return json({ hata: 'büyük' }, 413);
  let b; try { b = JSON.parse(await istek.text()); } catch (e) { return json({ hata: 'gövde' }, 400); }
  if (!b || typeof b !== 'object') return json({ hata: 'gövde' }, 400);
  return dogrula(env, k.uid, b, simdi, url, sec);
}

// ---------- hesap taşıma (hesap.js → tasi) ve günlük iş (index.js → scheduled) ----------
// Misafirin aboneliği bağlı hesaba geçer; hesabın aynı abonelikte yeri varsa o kalır (misafirinki uidSil ile gider). Göç yoksa iş yok.
export async function aboneTasi(env, eski, yeni) {
  if (await aboneVar(env)) await env.DB.prepare('UPDATE OR IGNORE abone_uid SET uid = ? WHERE uid = ?').bind(yeni, eski).run();
}
// Bildirim hiç gelmese de satırlar en geç bir günde doğrulanır. Döner: hata sayısı (0: sorun yok ya da göç yapılmamış)
export async function aboneGunluk(env, simdi, ek) {
  if (!await aboneVar(env)) return 0;
  let hata = 0; const is = async f => { try { await f(); } catch (e) { hata++; } };
  await is(async () => {
    const L = (await env.DB.prepare("SELECT * FROM abone WHERE yerine IS NULL AND sorgu <= ? AND ((onayli = 0 AND durum IN ('aktif', 'iptal', 'ek') AND bitis > ?) OR (durum IN ('aktif', 'iptal', 'ek') AND bitis <= ?) OR durum = 'askida') ORDER BY onayli, sorgu LIMIT ?")
      .bind(simdi - AYAR.soruAra, simdi, simdi, AYAR.gunlukUst).all()).results;
    for (const r of L) await is(() => yenidenSor(env, magazaSec(env, null, r.magaza, ek), r, simdi));
  });
  await is(() => env.DB.prepare('DELETE FROM abone_sinir WHERE pencere < ?').bind(Math.floor(simdi / AYAR.pencere) - 1).run());
  // Kimliği kalmamış satır (hesap silindi) ve 180 gündür kapalı abonelik silinir; mağazadaki abonelik sürüyorsa geri yükleme satırı yeniden açar.
  // yerine yazılı satır 180 gün kalır (eski belge yeniden oynatılamasın). 1 saat payı: doğrulama ile bağlama arasındaki satıra dokunulmaz.
  await is(() => env.DB.prepare("DELETE FROM abone WHERE (yerine IS NULL AND denetim < ? AND (onayli = 1 OR bitis <= ? OR durum NOT IN ('aktif', 'iptal', 'ek')) AND NOT EXISTS (SELECT 1 FROM abone_uid u WHERE u.anahtar = abone.anahtar)) OR (durum IN ('bitti', 'iade') AND guncel < ?)")
    .bind(simdi - 3600000, simdi, simdi - AYAR.sakla).run());
  await is(() => env.DB.prepare('DELETE FROM abone_uid WHERE NOT EXISTS (SELECT 1 FROM abone a WHERE a.anahtar = abone_uid.anahtar)').run());
  return hata;
}
