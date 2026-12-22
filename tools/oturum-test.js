// v0.99.138 (Fable Görev 62 · 2a): oturum yenileme. Hesap yalnız Firebase'in kesin "oturum bitti" yanıtında değişir;
// geçici rette (429, 408, 403, ağ hatası, okunamayan gövde, tanınmayan kod) kimlik yerinde kalır ve sonraki istek yeniden dener.
// Yerel sahte Firebase, uydurma kimlikler. node tools/oturum-test.js
'use strict';
const http = require('http');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };
const kasa = {}; global.localStorage = { getItem: k => (k in kasa ? kasa[k] : null), setItem: (k, v) => { kasa[k] = String(v); }, removeItem: k => { delete kasa[k]; } };
const O = require('../js/online.js'); O.AYAR.url = ''; O.AYAR.firebase = ''; // canlı sunucuya gitmez
const fb = (kod, m) => ({ kod, govde: JSON.stringify({ error: { code: kod, message: m, errors: [{ message: m, domain: 'global', reason: 'invalid' }] } }) });
let cevap = null, yeni = 0, istek = 0;
const s = http.createServer((q, r) => { q.resume(); q.on('end', () => {
  if (q.url.startsWith('/v1/accounts:signUp')) { yeni++; r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ localId: 'yeni-' + yeni, idToken: 'b', refreshToken: 'y', expiresIn: '3600' })); }
  istek++; if (cevap === 'kopuk') return q.socket.destroy();
  r.writeHead(cevap.kod, { 'Content-Type': 'application/json' }); r.end(cevap.govde);
}); });
const IYI = { kod: 200, govde: JSON.stringify({ user_id: 'eski', id_token: 'yb', refresh_token: 'yy', expires_in: '3600' }) };
const BITER = [['TOKEN_EXPIRED', fb(400, 'TOKEN_EXPIRED')], ['USER_DISABLED', fb(400, 'USER_DISABLED')], ['USER_NOT_FOUND', fb(400, 'USER_NOT_FOUND')], ['INVALID_REFRESH_TOKEN', fb(400, 'INVALID_REFRESH_TOKEN')], ['açıklamalı kod', fb(400, 'TOKEN_EXPIRED : oturum bitti')]];
const KALIR = [['429', fb(429, 'RESOURCE_EXHAUSTED')], ['429, kesin kodla', fb(429, 'TOKEN_EXPIRED')], ['408', { kod: 408, govde: '' }], ['400, TOO_MANY_ATTEMPTS_TRY_LATER', fb(400, 'TOO_MANY_ATTEMPTS_TRY_LATER')], ['400, anahtar geçersiz', fb(400, 'API key not valid. Please pass a valid API key.')],
  ['403, anahtar kısıtı', fb(403, 'Requests from referer are blocked.')], ['404', { kod: 404, govde: '<html>yok</html>' }], ['400, gövde okunamıyor', { kod: 400, govde: '<html>TOKEN_EXPIRED</html>' }], ['400, gövde boş', { kod: 400, govde: '' }], ['400, gövde null', { kod: 400, govde: 'null' }], ['400, hata metin', { kod: 400, govde: '{"error":"TOKEN_EXPIRED"}' }],
  ['400, tanınmayan kod', fb(400, 'YENI_BIR_KOD')], ['PROJECT_NUMBER_MISMATCH', fb(400, 'PROJECT_NUMBER_MISMATCH')], ['INVALID_GRANT_TYPE', fb(400, 'INVALID_GRANT_TYPE')], ['500', fb(500, 'INTERNAL')], ['503, kesin kodla', fb(503, 'TOKEN_EXPIRED')], ['200, belgesiz', { kod: 200, govde: '{}' }], ['ağ koptu', 'kopuk']];
const kur = () => { kasa['kuyu.oturum'] = JSON.stringify({ uid: 'eski', belge: 'x', yenile: 'e', bitis: 0 }); yeni = 0; istek = 0; };
const uid = () => (JSON.parse(kasa['kuyu.oturum'] || 'null') || {}).uid;
s.listen(0, '127.0.0.1', async () => {
  const url = 'http://127.0.0.1:' + s.address().port; localStorage.setItem('kuyu.online', JSON.stringify({ url, firebase: 'deneme', kimlikUrl: url, yenileUrl: url }));
  try {
    for (const [ad, c] of BITER) { kur(); cevap = c; const x = await O.oturum(); ok(x.uid === 'yeni-1' && uid() === 'yeni-1' && yeni === 1, ad + ': uid değişti, bir yeni hesap'); }
    for (const [ad, c] of KALIR) {
      kur(); cevap = c; let e = null; try { await O.oturum(); } catch (x) { e = x; }
      const o = JSON.parse(kasa['kuyu.oturum'] || '{}'); ok(e && o.uid === 'eski' && o.yenile === 'e' && yeni === 0, ad + ': uid değişmedi, istek hata döndü, hesap açılmadı');
      const once = istek; cevap = IYI; const x = await O.oturum().catch(() => ({})); ok(x.uid === 'eski' && uid() === 'eski' && istek === once + 1 && yeni === 0, ad + ': sonraki istek aynı hesapla sürdü');
    }
    kur(); cevap = { kod: 200, govde: JSON.stringify({ id_token: 'yb', expires_in: '3600' }) }; await O.oturum(); const o = JSON.parse(kasa['kuyu.oturum']); ok(o.uid === 'eski' && o.yenile === 'e' && o.belge === 'yb', 'eksik alanlı başarılı yanıtta kimlik ve yenileme belgesi korunur');
    kur(); cevap = fb(429, 'x'); await Promise.all([O.oturum().catch(() => 0), O.oturum().catch(() => 0)]); ok(istek === 1 && uid() === 'eski', 'aynı anda tek yenileme isteği');
  } catch (e) { hata++; console.log('  HATA ' + (e.stack || e)); }
  s.close(); console.log(hata ? hata + ' HATA / ' + n : 'Tamam: oturum yenileme, ' + n + ' denetim (' + BITER.length + ' kesin, ' + KALIR.length + ' geçici yanıt)'); process.exit(hata ? 1 : 0);
});
