// Hoook · Apple ile giriş, sunucu yarısı (Görev 90; docs/magaza/giris-paket.md). Oyuncuyu Firebase tanır (kimlik.js); burada yalnız hesap silinirken
// Apple'daki bağlantı kaldırılır: tek kullanımlık yetki kodu → yenileme belgesi → iptal. Kod da belge de saklanmaz, günlüğe yazılmaz.
// Gizli değerler (yalnız ortam değişkeni): APPLE_GIRIS_ANAHTAR (.p8 içeriği), APPLE_GIRIS_ANAHTAR_NO, APPLE_EKIP. Eksikse iptal yapılmaz, silme sürer.
// Belgeler (25/12/2026): developer.apple.com/documentation/signinwithapplerestapi → generate-and-validate-tokens, revoke-tokens, authenticating-users-with-sign-in-with-apple
import { b64coz, jwtYaz } from './imza.js';
export const AYAR = { adres: 'https://appleid.apple.com', paket: 'com.fundaymorninggames.hoook', sure: 8000 };
const metin = u => new TextDecoder().decode(u);
export const girisVar = env => !!(env.APPLE_GIRIS_ANAHTAR && env.APPLE_GIRIS_ANAHTAR_NO && env.APPLE_EKIP);

// Apple'ın kimlik belgesi (RS256). Döner: { sub, tek (nonce) } ya da null. anahtarlar: Apple'ın açık anahtar listesi (JWKS → keys)
export async function kimlikOku(belge, anahtarlar, an) {
  try {
    const p = String(belge || '').split('.'); if (p.length !== 3) return null;
    const b = JSON.parse(metin(b64coz(p[0]))), g = JSON.parse(metin(b64coz(p[1]))), j = (anahtarlar || []).find(k => k.kid === b.kid && k.kty === 'RSA'); if (b.alg !== 'RS256' || !j) return null;
    const k = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: j.n, e: j.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, b64coz(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]))) return null;
    const sn = Math.floor(an / 1000); if (g.iss !== AYAR.adres || g.aud !== AYAR.paket || !(g.exp > sn) || !(g.iat <= sn + 60) || typeof g.sub !== 'string' || !g.sub) return null;
    return { sub: g.sub, tek: typeof g.nonce === 'string' ? g.nonce : null };
  } catch (e) { return null; }
}
async function git(yol, form) {
  const r = await fetch(AYAR.adres + yol, Object.assign({ signal: AbortSignal.timeout(AYAR.sure) }, form ? { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form).toString() } : {}));
  let v = null; try { v = JSON.parse(await r.text()); } catch (e) { /* iptalin yanıtı boştur */ } return { ok: r.status === 200, v: v || {} };
}
// kod: Apple'ın bu girişte verdiği tek kullanımlık kod (5 dakika geçerli); sub: Firebase belgesindeki Apple kimliği. Başka kişinin kodu iptal edilmez. Döner: true (iptal oldu) | false
export async function iptal(env, kod, sub, an) {
  try {
    if (!girisVar(env) || typeof kod !== 'string' || !kod || kod.length > 1000 || !sub) return false;
    const sn = Math.floor(an / 1000), kim = { client_id: AYAR.paket, client_secret: await jwtYaz('ES256', env.APPLE_GIRIS_ANAHTAR, { kid: env.APPLE_GIRIS_ANAHTAR_NO }, { iss: env.APPLE_EKIP, iat: sn, exp: sn + 300, aud: AYAR.adres, sub: AYAR.paket }) };
    const y = await git('/auth/token', Object.assign({ grant_type: 'authorization_code', code: kod }, kim)), t = y.v.refresh_token || y.v.access_token; if (!y.ok || !t) return false;
    const k = await kimlikOku(y.v.id_token, (await git('/auth/keys')).v.keys, an); if (!k || k.sub !== sub) return false;
    return (await git('/auth/revoke', Object.assign({ token: t, token_type_hint: y.v.refresh_token ? 'refresh_token' : 'access_token' }, kim))).ok;
  } catch (e) { return false; }
}
