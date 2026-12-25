// Hoook · imza işleri (İstişare 13, Görev 88): mağazalara giden kısa ömürlü belge (JWT) ve App Store'un imzalı metni (JWS + x5c sertifika zinciri). Yalnız WebCrypto; ağ yok.
// Zincir kuralları Apple'ın kendi kitaplığıyla aynı (github.com/apple/app-store-server-library-node → jws_verification.ts): üç sertifika, kök sabit, ara sertifika CA ve
// 1.2.840.113635.100.6.2.1 uzantılı, imza sertifikası 1.2.840.113635.100.6.11.1 uzantılı, tarihler imza anında geçerli. İptal sorgusu (OCSP) yapılmaz.
const yazi = s => new TextEncoder().encode(s), metin = u => new TextDecoder().decode(u);
export const b64coz = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const b64url = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const govdeOku = jws => JSON.parse(metin(b64coz(String(jws).split('.')[1]))); // imzaya BAKMAZ: yalnız mağazanın kendi adresinden gelen yanıtta ya da dış imzası denetlenmiş metnin içinde

// ---------- JWT imzalama ----------
const pem = s => b64coz(String(s).replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, ''));
const ALG = { RS256: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, ES256: { name: 'ECDSA', namedCurve: 'P-256', hash: 'SHA-256' } };
export async function jwtYaz(alg, anahtar, baslik, govde) {
  const k = await crypto.subtle.importKey('pkcs8', pem(anahtar), ALG[alg], false, ['sign']), p = o => b64url(yazi(JSON.stringify(o)));
  const x = p(Object.assign({ alg, typ: 'JWT' }, baslik)) + '.' + p(govde); return x + '.' + b64url(new Uint8Array(await crypto.subtle.sign(ALG[alg], k, yazi(x))));
}

// ---------- X.509 (yalnız gereken alanlar) ----------
function der(u, i) { // bir alan: { tur, ham, ic }; taşarsa hata
  const bas = i, tur = u[i++]; let n = u[i++];
  if (n & 128) { let k = n & 127; if (!k || k > 3) throw new Error('der'); n = 0; while (k--) n = n * 256 + u[i++]; }
  if (!(i + n <= u.length)) throw new Error('der'); return { tur, ham: u.subarray(bas, i + n), ic: u.subarray(i, i + n), son: i + n };
}
function cocuk(u) { const L = []; for (let i = 0; i < u.length;) { const a = der(u, i); L.push(a); i = a.son; } return L; }
const hex = u => Array.from(u, x => x.toString(16).padStart(2, '0')).join('');
const EGRI = { '2a8648ce3d030107': ['P-256', 32], '2b81040022': ['P-384', 48] }, OZET = { '2a8648ce3d040302': 'SHA-256', '2a8648ce3d040303': 'SHA-384' };
const ARA_OID = '2a864886f763640602' + '01', YAPRAK_OID = '2a864886f76364060b01', CA_OID = '551d13';
function zaman(a) { // UTCTime (iki haneli yıl) ya da GeneralizedTime
  const s = metin(a.ic), m = (a.tur === 0x17 ? /^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/ : /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/).exec(s); if (!m) throw new Error('tarih');
  return Date.UTC(a.tur === 0x17 ? +m[1] + (+m[1] < 50 ? 2000 : 1900) : +m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
}
export function sertifika(u) {
  const [tbs, alg, im] = cocuk(der(u, 0).ic), T = cocuk(tbs.ic); if (T[0].tur === 0xa0) T.shift(); // sürüm
  const [, , veren, sure, ad, acar] = T, [bas, son] = cocuk(sure.ic).map(zaman), ek = {}, E = T.find(x => x.tur === 0xa3);
  if (E) for (const x of cocuk(der(E.ic, 0).ic)) { const p = cocuk(x.ic); ek[hex(p[0].ic)] = p[p.length - 1].ic; }
  return { tbs: tbs.ham, ozet: OZET[hex(cocuk(alg.ic)[0].ic)], imza: im.ic.subarray(1), veren: hex(veren.ham), ad: hex(ad.ham), bas, son, acar: acar.ham, egri: EGRI[hex(cocuk(cocuk(acar.ic)[0].ic)[1].ic)], ek };
}
// ECDSA imzası sertifikada DER (r, s), WebCrypto'da yan yana iki sabit boy sayı ister
function duzImza(d, n) { const o = new Uint8Array(2 * n); cocuk(der(d, 0).ic).forEach((x, i) => { let v = x.ic; while (v.length > n && v[0] === 0) v = v.subarray(1); if (v.length > n || i > 1) throw new Error('imza'); o.set(v, n * (i + 1) - v.length); }); return o; }
async function anahtarla(s, ozet, imza, veri) {
  if (!s.egri || !ozet) return false;
  const k = await crypto.subtle.importKey('spki', s.acar, { name: 'ECDSA', namedCurve: s.egri[0] }, false, ['verify']); return crypto.subtle.verify({ name: 'ECDSA', hash: ozet }, k, imza, veri);
}
// Döner: imza sertifikası ya da null
export async function zincir(x5c, an, kok) {
  if (!Array.isArray(x5c) || x5c.length !== 3) return null;
  const K = sertifika(b64coz(kok || APPLE_KOK)), Y = sertifika(b64coz(x5c[0])), A = sertifika(b64coz(x5c[1])); // üçüncüsü (kök) gelen metinden okunmaz, elimizdeki kullanılır
  const ca = A.ek[CA_OID]; if (!ca || hex(cocuk(der(ca, 0).ic)[0]?.ham || []) !== '0101ff' || !(ARA_OID in A.ek) || !(YAPRAK_OID in Y.ek)) return null;
  if (A.veren !== K.ad || Y.veren !== A.ad || ![K, A, Y].every(s => an >= s.bas && an <= s.son) || !K.egri || !A.egri || !Y.egri) return null;
  return await anahtarla(K, A.ozet, duzImza(A.imza, K.egri[1]), A.tbs) && await anahtarla(A, Y.ozet, duzImza(Y.imza, A.egri[1]), Y.tbs) ? Y : null;
}
// App Store'un imzaladığı metni denetler. Döner: içeriği ya da null (imza, zincir ya da biçim yanlış)
export async function appleOku(jws, kok) {
  try {
    const p = String(jws).split('.'); if (p.length !== 3) return null;
    const b = JSON.parse(metin(b64coz(p[0]))), g = govdeOku(jws); if (b.alg !== 'ES256' || !(g.signedDate > 0)) return null;
    const s = await zincir(b.x5c, g.signedDate, kok); if (!s || s.egri[0] !== 'P-256') return null;
    return await anahtarla(s, 'SHA-256', b64coz(p[2]), yazi(p[0] + '.' + p[1])) ? g : null;
  } catch (e) { return null; }
}
// Apple Root CA - G3 (https://www.apple.com/certificateauthority/AppleRootCA-G3.cer; herkese açık, 30/04/2039'a kadar). SHA-256: 63343abf…653e9179
export const APPLE_KOK = 'MIICQzCCAcmgAwIBAgIILcX8iNLFS5UwCgYIKoZIzj0EAwMwZzEbMBkGA1UEAwwSQXBwbGUgUm9vdCBDQSAtIEczMSYwJAYDVQQLDB1BcHBsZSBDZXJ0aWZpY2F0aW9uIEF1dGhvcml0eTETMBEGA1UECgwKQXBwbGUgSW5jLjELMAkGA1UEBhMCVVMwHhcNMTQwNDMwMTgxOTA2WhcNMzkwNDMwMTgxOTA2WjBnMRswGQYDVQQDDBJBcHBsZSBSb290IENBIC0gRzMxJjAkBgNVBAsMHUFwcGxlIENlcnRpZmljYXRpb24gQXV0aG9yaXR5MRMwEQYDVQQKDApBcHBsZSBJbmMuMQswCQYDVQQGEwJVUzB2MBAGByqGSM49AgEGBSuBBAAiA2IABJjpLz1AcqTtkyJygRMc3RCV8cWjTnHcFBbZDuWmBSp3ZHtfTjjTuxxEtX/1H7YyYl3J6YRbTzBPEVoA/VhYDKX1DyxNB0cTddqXl5dvMVztK517IDvYuVTZXpmkOlEKMaNCMEAwHQYDVR0OBBYEFLuw3qFYM4iapIqZ3r6966/ayySrMA8GA1UdEwEB/wQFMAMBAf8wDgYDVR0PAQH/BAQDAgEGMAoGCCqGSM49BAMDA2gAMGUCMQCD6cHEFl4aXTQY2e3v9GwOAEZLuN+yRhHFD/3meoyhpmvOwgPUnPWTxnS4at+qIxUCMG1mihDK1A3UT82NQz60imOlM27jbdoXt2QfyFMm+YhidDkLF1vLUagM6BgD56KyKA==';
