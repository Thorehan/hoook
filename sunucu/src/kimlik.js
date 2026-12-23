// Hoook · Firebase kimlik belgesi denetimi (v0.99.113'te index.js'ten ayrıldı, davranış aynı). Worker uçları ve kuyruk nesnesi (Ranked) kullanır.
const JWK_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const metin = u8 => new TextDecoder().decode(u8);
let anahtarBellek = { bitis: 0, keys: null };
async function googleAnahtarlari(getir) {
  if (anahtarBellek.keys && Date.now() < anahtarBellek.bitis) return anahtarBellek.keys;
  const r = await (getir || fetch)(JWK_URL);
  if (!r.ok) throw new Error('anahtarlar alınamadı');
  const yas = /max-age=(\d+)/.exec(r.headers.get('Cache-Control') || '');
  anahtarBellek = { keys: (await r.json()).keys || [], bitis: Date.now() + (yas ? +yas[1] : 3600) * 1000 };
  return anahtarBellek.keys;
}
// Geçerliyse oyuncu kimliğini (uid) döner, değilse null. anahtarlar: test için verilebilir (yoksa Google'dan alınır).
export async function belgeDogrula(belge, proje, anahtarlar, simdi) { const k = await belgeOku(belge, proje, anahtarlar, simdi); return k ? k.uid : null; }
// Aynı denetim, bağlı mı bilgisiyle (v0.99.140, hesap.js): { uid, bagli } ya da null. bagli: hesaba Google ya da Apple eklenmiş (Firebase'in imzaladığı alan).
export async function belgeOku(belge, proje, anahtarlar, simdi) {
  try {
    const p = String(belge || '').split('.');
    if (p.length !== 3 || !proje) return null;
    const bas = JSON.parse(metin(b64(p[0]))), icerik = JSON.parse(metin(b64(p[1])));
    if (bas.alg !== 'RS256' || !bas.kid) return null;
    const jwk = (anahtarlar || await googleAnahtarlari()).find(k => k.kid === bas.kid);
    if (!jwk) return null;
    const anahtar = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const dogru = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', anahtar, b64(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]));
    if (!dogru) return null;
    const sn = Math.floor((simdi || Date.now()) / 1000);
    if (icerik.aud !== proje || icerik.iss !== 'https://securetoken.google.com/' + proje) return null;
    if (!(icerik.exp > sn) || !(icerik.iat <= sn + 60) || !(icerik.auth_time <= sn + 60)) return null;
    if (typeof icerik.sub !== 'string' || !icerik.sub || icerik.sub.length > 128) return null;
    const f = icerik.firebase || {}, id = f.identities || {};
    return { uid: icerik.sub, bagli: ['google.com', 'apple.com'].some(s => f.sign_in_provider === s || (Array.isArray(id[s]) && id[s].length > 0)) };
  } catch (e) { return null; }
}
