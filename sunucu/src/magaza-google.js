// Hoook · Google Play doğrulayıcısı (İstişare 13, Görev 88). Belge = purchaseToken. Sözleşme abone.js başında; belgeler docs/istisare-13-pass-satin-alma.md §16.
//   sor    → purchases.subscriptionsv2.get; süresi bitmişse iade mi diye orders.get     onayla → purchases.subscriptions.acknowledge
//   zil    → Pub/Sub itmesi (RTDN): yalnız hangi alım olduğu okunur, durum Google'a yeniden sorulur
// Sır: PLAY_HESAP = servis hesabının JSON anahtarı (client_email, private_key, private_key_id). Erişim belgesi 1 saatlik, bellekte.
import { jwtYaz, b64coz } from './imza.js';
const KOK = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/', BELGE = 'https://oauth2.googleapis.com/token', KAPSAM = 'https://www.googleapis.com/auth/androidpublisher';
const SURE = 10000, IADE = ['REFUNDED', 'PARTIALLY_REFUNDED', 'PENDING_REFUND', 'CANCELED'];

export function googleMagaza(AYAR, ozet) {
  let bellek = { kim: '', belge: '', bitis: 0 };
  const hesap = env => { try { const h = JSON.parse(env.PLAY_HESAP); return h && h.client_email && /PRIVATE KEY/.test(h.private_key) ? h : null; } catch (e) { return null; } };
  const anahtar = async b => (/^[\w.\-]{20,4000}$/.test(b) ? 'g:' + await ozet(b) : null);
  async function belgeAl(env, yeni) {
    const h = hesap(env), an = Date.now(); if (!h) throw new Error('PLAY_HESAP okunamadı');
    if (!yeni && bellek.kim === h.client_email && an < bellek.bitis) return bellek.belge;
    const s = Math.floor(an / 1000), jwt = await jwtYaz('RS256', h.private_key, h.private_key_id ? { kid: h.private_key_id } : {}, { iss: h.client_email, scope: KAPSAM, aud: BELGE, iat: s, exp: s + 3600 });
    const r = await fetch(BELGE, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }).toString(), signal: AbortSignal.timeout(SURE) });
    const y = r.ok ? await r.json() : null; if (!y || !y.access_token) throw new Error('google belgesi ' + r.status);
    bellek = { kim: h.client_email, belge: y.access_token, bitis: an + Math.max(60, (+y.expires_in || 3600) - 120) * 1000 }; return bellek.belge;
  }
  async function iste(env, yol, govde, yeniden) {
    const r = await fetch(KOK + AYAR.paket + yol, { method: govde ? 'POST' : 'GET', headers: Object.assign({ Authorization: 'Bearer ' + await belgeAl(env, yeniden) }, govde ? { 'Content-Type': 'application/json' } : {}), body: govde ? JSON.stringify(govde) : undefined, signal: AbortSignal.timeout(SURE) });
    return r.status === 401 && !yeniden ? iste(env, yol, govde, true) : r; // erişim belgesi iptal edilmiş olabilir: bir kez yenisiyle
  }
  // Süresi bitmiş abonelikte son ödemenin hali. Yetki yoksa ya da yanıt alınamazsa "bitti" denir (hak iki durumda da kapalı).
  async function iadeMi(env, no) { try { const r = no ? await iste(env, '/orders/' + encodeURIComponent(no)) : null; return !!r && r.ok && IADE.includes((await r.json()).state); } catch (e) { return false; } }
  return {
    sirlar: ['PLAY_HESAP'], anahtar, hazir: env => !!hesap(env),
    async sor(env, belge, simdi) {
      const r = await iste(env, '/purchases/subscriptionsv2/tokens/' + encodeURIComponent(belge));
      if (r.status === 400 || r.status === 404 || r.status === 410) return null; // bizim uygulamamızın alımı değil ya da 60 günü geçmiş
      if (!r.ok) throw new Error('google ' + r.status);
      const y = await r.json(), hal = String(y.subscriptionState || '').replace('SUBSCRIPTION_STATE_', '');
      if (hal === 'PENDING') return { bekliyor: true };
      const k = (y.lineItems || []).find(x => x.productId === AYAR.urun.google), bitis = k ? Date.parse(k.expiryTime) : NaN; if (!(bitis > 0)) return null; // başka ürün ya da hiç başlamamış alım (PENDING_PURCHASE_CANCELED)
      const surer = !!(k.autoRenewingPlan && k.autoRenewingPlan.autoRenewEnabled);
      let durum = { ACTIVE: surer ? 'aktif' : 'iptal', CANCELED: 'iptal', IN_GRACE_PERIOD: 'ek', ON_HOLD: 'askida', PAUSED: 'askida', EXPIRED: 'bitti' }[hal]; if (!durum) throw new Error('google durumu ' + hal);
      if (durum === 'iptal' && bitis <= simdi) durum = 'bitti';
      if (durum === 'bitti' && await iadeMi(env, k.latestSuccessfulOrderId)) durum = 'iade';
      return { urun: k.productId, durum, bitis, yenilenir: surer && durum !== 'bitti' && durum !== 'iade', deneme: y.testPurchase ? 1 : 0, onayli: y.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' ? 1 : 0, onceki: y.linkedPurchaseToken ? await anahtar(y.linkedPurchaseToken) : null };
    },
    async onayla(env, belge) { const r = await iste(env, '/purchases/subscriptions/' + AYAR.urun.google + '/tokens/' + encodeURIComponent(belge) + ':acknowledge', {}); if (!r.ok) throw new Error('google onayı ' + r.status); },
    async zil(govde) {
      const d = JSON.parse(new TextDecoder().decode(b64coz(JSON.parse(govde).message.data))), n = d.subscriptionNotification || d.voidedPurchaseNotification;
      return d.packageName === AYAR.paket && n ? anahtar(String(n.purchaseToken)) : null;
    }
  };
}
