// Hoook · Firebase kimlik belgesi denetimi (v0.99.113'te index.js'ten ayrıldı, davranış aynı). Worker uçları ve kuyruk nesnesi (Ranked) kullanır.
const JWK_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const metin = u8 => new TextDecoder().decode(u8);
let anahtarBellek = { bitis: 0, keys: null }, sonCekis = 0;
const YENIDEN = 5 * 60e3; // bilinmeyen anahtar numarası (kid) yüzünden yeniden çekme: Worker örneği başına en sık 5 dakikada bir (uydurma kid'li istekler Google'a istek yağdıramasın)
async function googleAnahtarlari(an, zorla) {
  if (!zorla && anahtarBellek.keys && an < anahtarBellek.bitis) return anahtarBellek.keys;
  sonCekis = an; const r = await fetch(JWK_URL);
  if (!r.ok) throw new Error('anahtarlar alınamadı');
  const yas = /max-age=(\d+)/.exec(r.headers.get('Cache-Control') || '');
  anahtarBellek = { keys: (await r.json()).keys || [], bitis: an + (yas ? +yas[1] : 3600) * 1000 };
  return anahtarBellek.keys;
}
// Google anahtarlarını süresi dolmadan döndürdüyse listede olmayan kid gelir: istek başına en çok bir kez, küresel en az arayla yeniden çekilir. Çekilemezse eldekiler durur.
async function anahtarBul(kid, an) {
  const bul = L => L.find(k => k.kid === kid), j = bul(await googleAnahtarlari(an)); if (j || an - sonCekis < YENIDEN) return j;
  try { return bul(await googleAnahtarlari(an, true)); } catch (e) { return null; }
}
// Geçerliyse oyuncu kimliğini (uid) döner, değilse null. anahtarlar: test için verilebilir (yoksa Google'dan alınır).
export async function belgeDogrula(belge, proje, anahtarlar, simdi) { const k = await belgeOku(belge, proje, anahtarlar, simdi); return k ? k.uid : null; }
// Aynı denetim, bağlı mı bilgisiyle (v0.99.140, hesap.js): { uid, bagli, giris, apple } ya da null. bagli: hesaba Google ya da Apple eklenmiş (Firebase'in imzaladığı alan). giris: oturumun açıldığı an, sn (auth_time; belge yenilenince değişmez). apple: bağlı Apple kimliği ya da null (yalnız silerken, apple-giris.js; saklanmaz).
export async function belgeOku(belge, proje, anahtarlar, simdi) {
  try {
    const p = String(belge || '').split('.');
    if (p.length !== 3 || !proje) return null;
    const bas = JSON.parse(metin(b64(p[0]))), icerik = JSON.parse(metin(b64(p[1])));
    if (bas.alg !== 'RS256' || !bas.kid) return null;
    const jwk = anahtarlar ? anahtarlar.find(k => k.kid === bas.kid) : await anahtarBul(bas.kid, simdi || Date.now());
    if (!jwk) return null;
    const anahtar = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const dogru = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', anahtar, b64(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]));
    if (!dogru) return null;
    const sn = Math.floor((simdi || Date.now()) / 1000);
    if (icerik.aud !== proje || icerik.iss !== 'https://securetoken.google.com/' + proje) return null;
    if (!(icerik.exp > sn) || !(icerik.iat <= sn + 60) || !(icerik.auth_time <= sn + 60)) return null;
    if (typeof icerik.sub !== 'string' || !icerik.sub || icerik.sub.length > 128) return null;
    const f = icerik.firebase || {}, id = f.identities || {}, ap = Array.isArray(id['apple.com']) ? id['apple.com'][0] : null;
    return { uid: icerik.sub, giris: icerik.auth_time, bagli: ['google.com', 'apple.com'].some(s => f.sign_in_provider === s || (Array.isArray(id[s]) && id[s].length > 0)), apple: typeof ap === 'string' ? ap : null };
  } catch (e) { return null; }
}
