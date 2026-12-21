// Hoook · arkadaş odası Durable Object (Görev 5a). Oda başına bir nesne (adı oda kodu), SQLite tabanlı (ücretsiz katman),
// WebSocket Hibernation: bekleme odasında bağlantılar açık dururken nesne bellekten çıkabilir, ileti gelince uyanır.
// Kurallar oda-cekirdek.js'de; burada yalnız soket, depo ve saat.
//   POST /kur {kod, mod} → { token }   (Worker çağırır; aynı kodun eski odası silinir)
//   POST /kur {kod, mod, eslesme: true} → { token, token2 }   (v0.99.61: kuyruk nesnesi çağırır; eşleşme odası)
//   GET  /ws (Upgrade: websocket)       (Worker yönlendirir; oda kodu ve hız sınırı Worker'da denetlenir)
// Depoya yalnız durum değişince yazılır (konum iletilerinde yazılmaz). Maç sürerken saniyede bir saat (setInterval:
// nesne bu sırada uyumaz); diğer süreler (oda kapanışı, bekleme kopması, rövanş) depo alarmıyla.
import { OdaCekirdek, ILETI_UST } from './oda-cekirdek.js';

const yaz = (ws, m) => { try { ws.send(JSON.stringify(m)); } catch (e) { /* kapanmış */ } };
const ek = ws => { try { return ws.deserializeAttachment() || {}; } catch (e) { return {}; } };

export class Oda {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.C = new OdaCekirdek(null); this.tik = null; this.sonAlarm;
    ctx.blockConcurrencyWhile(async () => { this.C = new OdaCekirdek((await ctx.storage.get('d')) || null); });
  }
  async fetch(istek) {
    const u = new URL(istek.url);
    if (istek.method === 'POST' && u.pathname.endsWith('/kur')) {
      let b = {}; try { b = await istek.json(); } catch (e) { /* boş */ }
      for (const ws of this.ctx.getWebSockets()) { ws.serializeAttachment({ koltuk: null, eski: true }); try { ws.close(1000, 'yeni oda'); } catch (e) { /* */ } }
      await this.ctx.storage.deleteAll(); this.sonAlarm = undefined;
      // v0.99.61: eşleşme odası (kuyruk.js kurar): iki koltuk jetonlu, iki jeton döner
      const y = b.eslesme ? this.C.kurEslesme(String(b.kod || ''), b.mod, Date.now(), b.ayar) : [this.C.kur(String(b.kod || ''), b.mod, Date.now())];
      await this._isle({ giden: [], kapat: [] });
      return new Response(JSON.stringify(b.eslesme ? { token: y[0], token2: y[1] } : { token: y[0] }), { headers: { 'Content-Type': 'application/json' } });
    }
    if (u.pathname.endsWith('/ws')) {
      if ((istek.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('websocket', { status: 426 });
      const pair = new WebSocketPair(), [istemci, sunucu] = Object.values(pair);
      this.kabul(sunucu);
      return new Response(null, { status: 101, webSocket: istemci });
    }
    return new Response('yok', { status: 404 });
  }
  kabul(ws) { this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ koltuk: null }); }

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
      ws.serializeAttachment({ koltuk: c.koltuk });
    } else c = this.C.mesaj(a.koltuk, m, simdi);
    await this._isle(c);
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

  async _isle(c) {
    const S = this.ctx.getWebSockets();
    for (const [hedef, m] of c.giden) for (const ws of S) { const a = ek(ws); if (a.koltuk && !a.eski && (hedef === 'hepsi' || a.koltuk === hedef)) yaz(ws, m); }
    for (const k of c.kapat) for (const ws of S) if (ek(ws).koltuk === k) { ws.serializeAttachment({ koltuk: null, eski: true }); try { ws.close(1000, 'kapandi'); } catch (e) { /* */ } }
    if (this.C.kalici) { this.C.kalici = false; await this.ctx.storage.put('d', this.C.D); }
    const al = this.C.alarm();
    if (al !== this.sonAlarm) { this.sonAlarm = al; if (al == null) await this.ctx.storage.deleteAlarm(); else await this.ctx.storage.setAlarm(al); }
    if (this.C.macta() && !this.tik) this.tik = setInterval(() => { this._isle(this.C.zaman(Date.now())); }, 1000);
    else if (!this.C.macta() && this.tik) { clearInterval(this.tik); this.tik = null; }
  }
}
