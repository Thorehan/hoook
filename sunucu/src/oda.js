// Hoook · arkadaş odası Durable Object (Görev 5a). Oda başına bir nesne (adı oda kodu), SQLite tabanlı (ücretsiz katman),
// WebSocket Hibernation: bekleme odasında bağlantılar açık dururken nesne bellekten çıkabilir, ileti gelince uyanır.
// Kurallar oda-cekirdek.js'de; burada yalnız soket, depo ve saat.
//   POST /kur {kod, mod} → { token }   (Worker çağırır; aynı kodun eski odası silinir)
//   POST /kur {kod, mod, eslesme: true} → { token, token2 }   (v0.99.61: kuyruk nesnesi çağırır; eşleşme odası)
//   GET  /ws (Upgrade: websocket)       (Worker yönlendirir; oda kodu ve hız sınırı Worker'da denetlenir)
// Depoya yalnız durum değişince yazılır (konum iletilerinde yazılmaz). Maç sürerken saniyede bir saat (setInterval:
// nesne bu sırada uyumaz); diğer süreler (oda kapanışı, bekleme kopması, rövanş) depo alarmıyla.
import { OdaCekirdek, ILETI_UST } from './oda-cekirdek.js';
import { macYaz } from './tirman-rank.js';
import { macSay, odaOyuncu } from './tirman-odul.js';
import { Golge, golgeAcik, golgeYaz, aile, ISIT_MS } from './golge.js';

const RANK_BEKLE = 3000, RANK_DENEME = 6; // sonuç iletisi rank yazımını en çok 3 sn bekler; yazılamazsa 5, 10, 15 … sn sonra yeniden

const yaz = (ws, m) => { try { ws.send(JSON.stringify(m)); } catch (e) { /* kapanmış */ } };
const ek = ws => { try { return ws.deserializeAttachment() || {}; } catch (e) { return {}; } };

export class Oda {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.C = new OdaCekirdek(null); this.tik = null; this.sonAlarm; this.G = null;
    ctx.blockConcurrencyWhile(async () => { this.C = new OdaCekirdek((await ctx.storage.get('d')) || null); const D = this.C.D;
      if (this.C.uyan(Date.now()) && D.golge) { this.G = new Golge(D.mac); this.G.hata = 'yeniden'; } }); // maç ortasında yeniden kurulan nesne oynatmayı bir daha denemez
  }
  async fetch(istek) {
    const u = new URL(istek.url);
    if (istek.method === 'POST' && u.pathname.endsWith('/kur')) {
      let b = {}; try { b = await istek.json(); } catch (e) { /* boş */ }
      for (const ws of this.ctx.getWebSockets()) { ws.serializeAttachment({ koltuk: null, eski: true }); try { ws.close(1000, 'yeni oda'); } catch (e) { /* */ } }
      await this.ctx.storage.deleteAll(); this.sonAlarm = undefined;
      let oy = null; // v0.99.128: iki oyuncunun sunucudaki ödülleri (tablo ya da D1 yoksa null: ödüller sayılmaz ve süzülmez)
      if (b.eslesme && b.oyuncu) try { oy = await odaOyuncu(this.env, b.oyuncu, Date.now()); } catch (e) { oy = null; }
      // v0.99.61: eşleşme odası (kuyruk.js kurar): iki koltuk jetonlu, iki jeton döner
      const y = b.eslesme ? this.C.kurEslesme(String(b.kod || ''), b.mod, Date.now(), b.ayar, b.ranked, oy) : [this.C.kur(String(b.kod || ''), b.mod, Date.now())];
      this.G = null; if (b.eslesme && b.mod === 'tirman' && await golgeAcik(this.env, Date.now())) this.C.D.golge = true; // v0.99.134: gölge kipi (golge.js), yalnız sayar
      await this._isle({ giden: [], kapat: [] });
      return new Response(JSON.stringify(b.eslesme ? { token: y[0], token2: y[1] } : { token: y[0] }), { headers: { 'Content-Type': 'application/json' } });
    }
    if (u.pathname.endsWith('/ws')) {
      if ((istek.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('websocket', { status: 426 });
      const pair = new WebSocketPair(), [istemci, sunucu] = Object.values(pair);
      this.kabul(sunucu, aile(istek.headers.get('User-Agent')));
      return new Response(null, { status: 101, webSocket: istemci });
    }
    return new Response('yok', { status: 404 });
  }
  kabul(ws, ail) { this.ctx.acceptWebSocket(ws); ws.serializeAttachment(ail ? { koltuk: null, aile: ail } : { koltuk: null }); }

  async webSocketMessage(ws, veri) {
    if (typeof veri !== 'string' || veri.length > ILETI_UST) return;
    let m; try { m = JSON.parse(veri); } catch (e) { return; }
    const simdi = Date.now(), a = ek(ws);
    if (a.eski) return;
    let c;
    if (!a.koltuk) {
      if (m && m.t === 'ping') return; // merhaba'dan önce gelen ping (olmamalı; sayılmaz, bağlantıyı da kesmez)
      c = this.C.baglan(m, simdi);
      if (c.hata) { yaz(ws, { t: 'hata', kod: c.hata }); ws.serializeAttachment({ koltuk: null, eski: true }); try { ws.close(1000, c.hata); } catch (e) { /* */ } await this._isle(c); return; }
      // aynı koltuğun eski soketi (ikinci sekme ya da yarım kalmış bağlantı) kapanır
      for (const o of this.ctx.getWebSockets()) if (o !== ws && ek(o).koltuk === c.koltuk) { o.serializeAttachment({ koltuk: null, eski: true }); try { o.close(4001, 'baska'); } catch (e) { /* */ } }
      ws.serializeAttachment(a.aile ? { koltuk: c.koltuk, aile: a.aile } : { koltuk: c.koltuk });
    } else {
      const M = this.C.D && this.C.D.mac;
      if (m && m.t === 'k' && M && this.G && m.tur === M.tur && this.G.tur === M.tur) try { this.G.al(a.koltuk, m.g, m.d, simdi, a.aile); } catch (e) { this.G.hata = 'hata'; }
      c = this.C.mesaj(a.koltuk, m, simdi);
    }
    await this._isle(c);
    await this._golge(a.koltuk, false); // iletiler gittikten sonra
  }
  // Gölge kipi (v0.99.134, golge.js): maçın kaydını dilim dilim oynatır, bitince D1'e sayar. Hiçbir hatası maça ya da iletilere geçmez.
  async _golge(once, saat) {
    try {
      const D = this.C.D, M = D && D.mac;
      if (M && D.golge && (!this.G || this.G.tur !== M.tur)) { // golgeMotor: yalnız test
        const G0 = this.G = new Golge(M, this.golgeMotor), z = setInterval(() => { if (this.G !== G0 || Date.now() >= G0.an || !G0.isit()) clearInterval(z); }, ISIT_MS); // 3-2-1 sayımında ısınma
      }
      const G = this.G; if (!G || G.bitti || (M && Date.now() < G.an)) return; // sayımda yalnız ısınma
      if (saat) G.saat(Date.now()); else G.dilim(once);
      if (!M) G.kapan();
      if (G.hazir()) { const L = G.sonuc(); await golgeYaz(this.env, L, Date.now()); }
    } catch (e) { if (this.G) { this.G.hata = 'hata'; if (this.G.k == null) this.G.bitti = true; } }
  }
  async webSocketClose(ws, kod) {
    const a = ek(ws);
    try { ws.close(kod === 1005 ? 1000 : kod, ''); } catch (e) { /* */ }
    if (!a.koltuk || a.eski) return;
    ws.serializeAttachment({ koltuk: null, eski: true });
    await this._isle(this.C.kop(a.koltuk, Date.now()));
  }
  async webSocketError(ws) { await this.webSocketClose(ws, 1011); }
  async alarm() { this.sonAlarm = undefined; await this._isle(this.C.zaman(Date.now())); }

  // Ranked sonucu D1'e yazar (v0.99.113). Her koltuğa kendi "rank" iletisi "sonuc"tan hemen sonra eklenir. Yazılamazsa iş depoda kalır,
  // alarmla yeniden denenir; aynı maç iki kez yazılmaz (son_mac).
  async _rankYaz(c) {
    const D = this.C.D, R = D && D.ranked, is = R && R.is;
    if (!is || this.rankYaziyor || Date.now() < is.sonra) return;
    this.rankYaziyor = true;
    let y = null, z = null;
    try {
      await this.ctx.storage.put('d', D); // iş kaybolmasın
      y = await Promise.race([macYaz(this.env, D.kod, R, Date.now()), new Promise(r => { z = setTimeout(() => r(null), RANK_BEKLE); })]);
    } catch (e) { y = null; }
    clearTimeout(z); this.rankYaziyor = false; this.C.kalici = true;
    if (this.C.D !== D) return; // oda bu arada yeniden kuruldu
    const oi = D.odulIs; // v0.99.128: başarım sayımı rank yazılınca; puan yazılmayan (günde 4. ve sonraki) maç sayılmaz
    if (oi && y) { oi.bekle = false; if (y.kuran.sinir || y.misafir.sinir) oi.L = []; }
    if (!y) { is.deneme++; if (is.deneme >= RANK_DENEME) { R.is = null; R.k = null; if (oi) oi.L = []; } else is.sonra = Date.now() + 5000 * is.deneme; }
    else { R.is = null; R.k = null; } // gizlilik: yazılınca kimlikler silinir
    const L = ['kuran', 'misafir'].map(k => [k, y ? Object.assign({ t: 'rank' }, y[k]) : { t: 'rank', bekliyor: true }]);
    const i = c.giden.findIndex(x => x[1].t === 'sonuc');
    if (i >= 0) c.giden.splice(i + 1, 0, ...L); else if (y) c.giden.push(...L);
  }
  // Başarım sayımı (v0.99.128, tirman-odul.js): "sonuc" ve "rank" iletileri gittikten sonra; yazılamazsa alarmla yeniden denenir, aynı maç iki kez sayılmaz.
  async _odulYaz() {
    const D = this.C.D, oi = D && D.odulIs;
    if (!oi || !oi.L.length || oi.bekle || this.odulYaziyor || Date.now() < oi.sonra) return;
    this.odulYaziyor = true;
    const c = { giden: [], kapat: [] };
    try {
      await this.ctx.storage.put('d', D); // iş kaybolmasın
      while (oi.L.length) { const x = oi.L[0], K = await macSay(this.env, x.uid, x.mac, x.o, Date.now()); oi.L.shift(); if (K && this.C.D === D) c.giden.push([x.k, { t: 'odul', kazan: K }]); }
      oi.deneme = 0; oi.sonra = 0;
    } catch (e) { oi.deneme++; if (oi.deneme >= RANK_DENEME) { oi.L = []; oi.deneme = 0; oi.sonra = 0; } else oi.sonra = Date.now() + 5000 * oi.deneme; }
    this.odulYaziyor = false; if (this.C.D !== D) return;
    this.C.kalici = true; await this._isle(c);
  }
  async _isle(c) {
    if (this.C.D && this.C.D.ranked && this.C.D.ranked.is) await this._rankYaz(c);
    const S = this.ctx.getWebSockets();
    for (const [hedef, m] of c.giden) for (const ws of S) { const a = ek(ws); if (a.koltuk && !a.eski && (hedef === 'hepsi' || a.koltuk === hedef)) yaz(ws, m); }
    for (const k of c.kapat) for (const ws of S) if (ek(ws).koltuk === k) { ws.serializeAttachment({ koltuk: null, eski: true }); try { ws.close(1000, 'kapandi'); } catch (e) { /* */ } }
    if (this.C.kalici) { this.C.kalici = false; await this.ctx.storage.put('d', this.C.D); }
    const al = this.C.alarm();
    if (al !== this.sonAlarm) { this.sonAlarm = al; if (al == null) await this.ctx.storage.deleteAlarm(); else await this.ctx.storage.setAlarm(al); }
    if (this.C.macta() && !this.tik) this.tik = setInterval(() => { this._isle(this.C.zaman(Date.now())).then(() => this._golge(null, true)); }, 1000);
    else if (!this.C.macta() && this.tik && !(this.G && !this.G.bitti && this.C.D && this.C.D.golge)) { clearInterval(this.tik); this.tik = null; }
    await this._odulYaz();
  }
}
