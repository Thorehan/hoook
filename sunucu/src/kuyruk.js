// Hoook · genel eşleşme kuyruğu Durable Object'i (Görev 5b, v0.99.61; docs/istisare-11-canli.md). Tek nesne (adı 'genel'),
// SQLite tabanlı sınıf (ücretsiz katman), WebSocket Hibernation: arayanlar beklerken nesne bellekten çıkabilir, ileti gelince uyanır.
// Depoya hiç yazılmaz: bekleyenler soket eklerinde. Kurallar kuyruk-cekirdek.js'de; burada yalnız soket ve eşleşme odası kurma.
//   GET /ws (Upgrade: websocket)   (Worker yönlendirir; köken Worker'da denetlenir)
// Eşleşince oda nesnesinde (oda.js, ad 'e:<24 hane>') eşleşme odası kurulur, iki tarafa jetonu gider, kuyruk soketi kapanır.
import { araDogrula, eskiler, ipSay, esBul, esBulRanked, agAdres, odaAdi, odaKimlik, IP_UST, ARA_UST, RANKED_ARA_UST } from './kuyruk-cekirdek.js';
import AG from '../../js/kapisma-ag.js';
import { belgeDogrula } from './kimlik.js';
import { rankOku, sezonAy } from './tirman-rank.js';

const yaz = (ws, m) => { try { ws.send(JSON.stringify(m)); } catch (e) { /* kapanmış */ } };
const ek = ws => { try { return ws.deserializeAttachment() || {}; } catch (e) { return {}; } };
const kapat = (ws, kod, neden) => { try { ws.close(kod || 1000, neden || ''); } catch (e) { /* */ } };
async function ipOzet(ip) { // gizlilik: IP yalnız kısaltılmış özetiyle ve yalnız soket açıkken (bellekte) tutulur
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hoook-kuyruk:' + ip));
  return Array.from(new Uint8Array(h).slice(0, 8), b => b.toString(16).padStart(2, '0')).join('');
}

export class Kuyruk {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.sira = 0; this.dogrula = b => belgeDogrula(b, env.FIREBASE_PROJE); } // dogrula: yerel sahte sunucu ve testler değiştirir
  async fetch(istek) {
    if ((istek.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('websocket', { status: 426 });
    const pair = new WebSocketPair(), [istemci, sunucu] = Object.values(pair);
    const ip = istek.headers.get('CF-Connecting-IP') || 'yerel';
    this.kabul(sunucu, await ipOzet(ip), await ipOzet('ag:' + agAdres(ip)));
    return new Response(null, { status: 101, webSocket: istemci });
  }
  // ip: arama sınırı için; ag: Ranked'de aynı ağdan iki arama eşleşmesin (v0.99.116). İkisi de özet, soket kapanınca yok olur
  kabul(ws, ip, ag) { this.ctx.acceptWebSocket(ws); ws.serializeAttachment(ag ? { durum: 'yeni', ip, ag } : { durum: 'yeni', ip }); }
  _liste(haric) { return this.ctx.getWebSockets().filter(o => o !== haric).map(o => ({ ws: o, a: ek(o) })); }

  async webSocketMessage(ws, veri) {
    if (typeof veri !== 'string' || veri.length > RANKED_ARA_UST) return;
    let m; try { m = JSON.parse(veri); } catch (e) { return; }
    if (veri.length > ARA_UST && !(m && (m.mod === AG.RANKED.mod || (m.mod === 'tirman' && m.belge)))) return;
    const a = ek(ws); let simdi = Date.now();
    if (!m || m.t === 'ping') return;
    if (m.t === 'iptal') { // eşleşiyorsa yok sayılır: "eslesti" zaten yolda (istemci onu alır)
      if (a.durum === 'yeni' || a.durum === 'bekle' || a.durum === 'kimlik') { ws.serializeAttachment(Object.assign(a, { durum: 'bitti' })); yaz(ws, { t: 'iptal' }); kapat(ws, 1000, 'iptal'); }
      return;
    }
    if (m.t === 'yokla') { // ranked: aralık genişledi, yeniden bak
      if (a.durum !== 'bekle' || !a.ranked) return;
      const es = esBulRanked(this._liste(ws), a, simdi); if (es) await this._eslestir(ws, a, es, a);
      return;
    }
    if (m.t !== 'ara' || a.durum !== 'yeni') return;
    const v = araDogrula(m);
    if (v.hata) { ws.serializeAttachment(Object.assign(a, { durum: 'bitti' })); yaz(ws, { t: 'hata', kod: v.hata }); kapat(ws, 1000, v.hata); return; }
    let L = this._liste(ws);
    for (const x of eskiler(L, simdi)) { x.ws.serializeAttachment(Object.assign(x.a, { durum: 'bitti' })); yaz(x.ws, { t: 'hata', kod: 'sure' }); kapat(x.ws, 1000, 'sure'); }
    L = this._liste(ws);
    if (ipSay(L, a.ip) >= IP_UST) { ws.serializeAttachment(Object.assign(a, { durum: 'bitti' })); yaz(ws, { t: 'hata', kod: 'cok' }); kapat(ws, 1000, 'cok'); return; }
    if (v.ranked) { await this._araRanked(ws, a, v); return; }
    if (v.belge) { // v0.99.128: Sıradan tırmanmada isteğe bağlı kimlik (başarımlar için); okunurken 'kimlik' durumunda, geçersizse misafir
      let uid = null; Object.assign(a, { durum: 'kimlik', mod: v.mod, p: v.p }); ws.serializeAttachment(a);
      try { uid = await this.dogrula(v.belge); } catch (e) { uid = null; }
      if (!this.ctx.getWebSockets().includes(ws) || ek(ws).durum !== 'kimlik') return; // bu arada çıktı
      if (uid) a.uid = uid;
      simdi = Date.now(); L = this._liste(ws);
    }
    Object.assign(a, { durum: 'bekle', mod: v.mod, p: v.p, t: simdi, s: ++this.sira });
    if (v.anahtar) Object.assign(a, { anahtar: v.anahtar, ayar: v.ayar }); // v0.99.111: tırmanma yarışı ayrı kuyrukta
    const es = esBul(L, v.anahtar || v.mod, simdi);
    if (!es) { ws.serializeAttachment(a); yaz(ws, { t: 'sira', mod: v.mod }); return; }
    await this._eslestir(ws, a, es, v);
  }
  // Ranked araması: kimlik ve rank okunurken soket 'kimlik' durumunda (iptal edilebilir, IP sınırına sayılır, eşleşmez)
  async _araRanked(ws, a, v) {
    Object.assign(a, { durum: 'kimlik', mod: v.mod, p: v.p }); ws.serializeAttachment(a);
    let uid = null, r = null, hata = null;
    try { uid = await this.dogrula(v.belge); } catch (e) { uid = null; }
    if (!uid) hata = 'kimlik';
    else try { r = await rankOku(this.env, uid, sezonAy(Date.now())); } catch (e) { hata = 'yakinda'; }
    if (!this.ctx.getWebSockets().includes(ws) || ek(ws).durum !== 'kimlik') return; // bu arada çıktı
    if (hata) { ws.serializeAttachment(Object.assign(a, { durum: 'bitti' })); yaz(ws, { t: 'hata', kod: hata }); kapat(ws, 1000, hata); return; }
    const simdi = Date.now();
    Object.assign(a, { durum: 'bekle', t: simdi, s: ++this.sira, anahtar: v.anahtar, ayar: v.ayar, ranked: { uid, puan: r.puan, guc: r.guc, sezon: r.sezon } });
    ws.serializeAttachment(a);
    const es = esBulRanked(this._liste(ws), a, simdi);
    if (es) await this._eslestir(ws, a, es, a); else yaz(ws, { t: 'sira', mod: v.mod, ranked: true });
  }
  // ws (a eki) ile bekleyen es eşleşir; v: { mod, ayar }
  async _eslestir(ws, a, es, v) {
    // eşleşti: iki taraf "eslesiyor" (başka aramaya verilmesin), oda kurulur
    a.durum = 'eslesiyor'; ws.serializeAttachment(a);
    es.a.durum = 'eslesiyor'; es.ws.serializeAttachment(es.a);
    const ad = odaAdi();
    let j = null;
    try {
      const y = await this.env.ODA.get(this.env.ODA.idFromName('e:' + ad)).fetch('https://oda/kur', { method: 'POST', body: JSON.stringify(Object.assign(a.ranked ? { kod: 'e:' + ad, mod: v.mod, eslesme: true, ayar: v.ayar, ranked: { sezon: a.ranked.sezon, kuran: es.a.ranked, misafir: a.ranked } } : v.ayar ? { kod: 'e:' + ad, mod: v.mod, eslesme: true, ayar: v.ayar } : { kod: 'e:' + ad, mod: v.mod, eslesme: true }, v.mod === 'tirman' ? { oyuncu: odaKimlik(es.a, a) } : {})) });
      if (y.ok) j = await y.json();
    } catch (e) { j = null; }
    const S = this.ctx.getWebSockets(), acik = w => S.includes(w);
    if (!j || !j.token || !j.token2) {
      for (const w of [ws, es.ws]) if (acik(w)) { w.serializeAttachment(Object.assign(ek(w), { durum: 'bitti' })); yaz(w, { t: 'hata', kod: 'sunucu' }); kapat(w, 1000, 'sunucu'); }
      return;
    }
    // kurulurken taraflardan biri gittiyse kalan kuyruğa geri döner (kurulan oda 15 sn'de kendiliğinden kapanır)
    if (!acik(ws) || !acik(es.ws)) {
      for (const [w, x] of [[ws, a], [es.ws, es.a]]) if (acik(w)) { x.durum = 'bekle'; w.serializeAttachment(x); }
      return;
    }
    // ilk gelen (bekleyen) odayı "kuran" koltuğunda açar; ikisi de kuyruktan çıkar
    yaz(es.ws, { t: 'eslesti', oda: ad, token: j.token, koltuk: 'kuran', mod: v.mod });
    yaz(ws, { t: 'eslesti', oda: ad, token: j.token2, koltuk: 'misafir', mod: v.mod });
    for (const w of [ws, es.ws]) { w.serializeAttachment(Object.assign(ek(w), { durum: 'bitti' })); kapat(w, 1000, 'eslesti'); }
  }
  async webSocketClose(ws, kod) { ws.serializeAttachment(Object.assign(ek(ws), { durum: 'bitti' })); kapat(ws, kod === 1005 ? 1000 : kod); }
  async webSocketError(ws) { await this.webSocketClose(ws, 1011); }
}
