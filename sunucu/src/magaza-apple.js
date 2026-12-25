// Hoook · App Store doğrulayıcısı (İstişare 13, Görev 88). Sözleşme abone.js başında; belgeler docs/istisare-13-pass-satin-alma.md §16.
//   istemci → telefonun yolladığı belge StoreKit 2'nin imzalı metnidir (jwsRepresentation). İmza Apple köküne kadar denetlenir, içinden originalTransactionId alınır; veritabanına yalnız o numara yazılır.
//             Çıplak numara kabul edilmez: numaralar tahmin edilebilir, başkasının aboneliği bağlanabilirdi.
//   sor     → App Store Server API, Get All Subscription Statuses: önce üretim, "yok" derse deneme (sandbox) ortamı (App Store incelemesi ve TestFlight orada satın alır)
//   zil     → App Store Server Notifications V2: signedPayload imzası denetlenir, durum yine Apple'a sorulur
// Sırlar: APPLE_ANAHTAR (.p8 içeriği, In-App Purchase anahtarı) · APPLE_ANAHTAR_NO (Key ID) · APPLE_YAYINCI (Issuer ID)
import { jwtYaz, appleOku, govdeOku } from './imza.js';
const ORTAM = ['https://api.storekit.apple.com', 'https://api.storekit-sandbox.apple.com'], SURE = 10000;
const YOK = [4040010, 4040001, 4040003, 4040005, 4000006]; // işlem, hesap ya da uygulama yok, numara bozuk. Sonu 2/4/6 olan 404'ler "yeniden dene" demektir, burada yok

export function appleMagaza(AYAR, kok) {
  const anahtar = async b => (/^\d{5,30}$/.test(b) ? 'a:' + b : null);
  async function iste(env, ortam, no) { // Döner: yanıt | null (bu ortamda yok) | undefined (belge kabul edilmedi)
    const s = Math.floor(Date.now() / 1000), jwt = await jwtYaz('ES256', env.APPLE_ANAHTAR, { kid: env.APPLE_ANAHTAR_NO }, { iss: env.APPLE_YAYINCI, iat: s, exp: s + 600, aud: 'appstoreconnect-v1', bid: AYAR.paket });
    const r = await fetch(ORTAM[ortam] + '/inApps/v1/subscriptions/' + no, { headers: { Authorization: 'Bearer ' + jwt }, signal: AbortSignal.timeout(SURE) });
    if (r.ok) return r.json(); if (r.status === 401) return undefined;
    let h = null; try { h = await r.json(); } catch (e) { /* gövdesiz hata */ } if (h && YOK.includes(h.errorCode)) return null;
    throw new Error('apple ' + r.status);
  }
  return {
    sirlar: ['APPLE_ANAHTAR', 'APPLE_ANAHTAR_NO', 'APPLE_YAYINCI'], anahtar,
    hazir: env => /PRIVATE KEY/.test(env.APPLE_ANAHTAR || '') && !!env.APPLE_ANAHTAR_NO && !!env.APPLE_YAYINCI,
    async istemci(b) { const t = await appleOku(b, kok), a = t && t.bundleId === AYAR.paket ? await anahtar(String(t.originalTransactionId)) : null; return a ? { anahtar: a, belge: a.slice(2) } : null; },
    async sor(env, no) {
      let y = await iste(env, 0, no); const ret = y === undefined; if (!y) y = await iste(env, 1, no); // üretim 401 verirse de denenir; ikisi de tanımıyorsa kesin "yok" yalnız üretim açıkça yok dediyse
      if (!y) { if (ret || y === undefined) throw new Error('apple 401'); return null; }
      if (y.bundleId !== AYAR.paket) return null;
      const k = (y.data || []).flatMap(g => g.lastTransactions || []).find(x => x.originalTransactionId === no); if (!k) return null;
      const t = govdeOku(k.signedTransactionInfo), n = k.signedRenewalInfo ? govdeOku(k.signedRenewalInfo) : {}, surer = n.autoRenewStatus === 1; // Apple'ın kendi adresinden TLS ile geldi, imzaya yeniden bakılmaz
      if (t.bundleId !== AYAR.paket) return null;
      const durum = { 1: surer ? 'aktif' : 'iptal', 2: 'bitti', 3: 'askida', 4: 'ek', 5: 'iade' }[k.status]; if (!durum) throw new Error('apple durumu ' + k.status);
      const bitis = durum === 'ek' ? n.gracePeriodExpiresDate || t.expiresDate : durum === 'iade' ? t.revocationDate || t.expiresDate : t.expiresDate;
      return { urun: t.productId, durum, bitis, yenilenir: surer && durum !== 'bitti' && durum !== 'iade', deneme: y.environment === 'Production' ? 0 : 1, onayli: 1, onceki: null }; // App Store'da sunucu onayı yok; işlemi telefon kapatır (köprü: bitir)
    },
    async onayla() { /* gerekmez */ },
    async zil(govde) {
      const n = await appleOku(JSON.parse(govde).signedPayload, kok); if (!n) return false; // imza yanlış
      const d = n.data; return d && d.bundleId === AYAR.paket && d.signedTransactionInfo ? anahtar(String(govdeOku(d.signedTransactionInfo).originalTransactionId)) : null;
    }
  };
}
