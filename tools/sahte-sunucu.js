// Yerel skor sunucusu: gerçek Worker kodunu (sunucu/src/index.js) Node'da, bellekteki bir SQLite (D1 yerine) ile çalıştırır.
// Firebase'in iki giriş çağrısını da taklit eder (anonim hesap, belge yenileme), böylece hesap açmadan uçtan uca denenir.
// Veriler bellekte durur, kapatınca silinir.
//   node tools/sahte-sunucu.js [port varsayılan 8767] [--dolu: tabloya örnek oyuncular ekler]
// Sonra oyunu http://localhost:8766/?online=yerel ile aç; Haftalık ya da Günlük Kuyu'yu oyna.
// Arkadaş odası (Görev 5a): gerçek oda nesnesi (sunucu/src/oda.js) sahte bir Durable Object ortamında, WebSocket'ler
// bağımlılıksız küçük bir sunucuyla. Ağ koşulu denemesi (iki yönde, sıra korunur):
//   --gecikme <ms> tek yön gecikme · --titreme <ms> rastgele ek · --kayip <oran> rakibe giden konum paketlerinden düşen
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const W = require('../sunucu/src/index.js');

// D1'in kullanılan kısmı (prepare → bind → first/all/run) node:sqlite üstünde
function d1(db) {
  return {
    prepare(sql) {
      const st = db.prepare(sql); let args = [];
      const o = {
        bind(...a) { args = a; return o; },
        async first() { const r = st.get(...args); return r ? Object.assign({}, r) : null; },
        async all() { return { results: st.all(...args).map(r => Object.assign({}, r)) }; },
        async run() { const r = st.run(...args); return { success: true, meta: { changes: Number(r.changes) } }; }
      };
      return o;
    },
    // D1 batch: tek işlem, biri hata verirse hiçbiri yazılmaz
    async batch(L) { db.exec('BEGIN'); try { const r = []; for (const o of L) r.push(await o.run()); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } }
  };
}

const arg = (ad, v) => { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : v; };

// ---------- sahte Durable Object ortamı (yalnız oda.js'in kullandığı kısım) ----------
function sahteNesneler(ag, ortam, dogrula) { // ortam: { DB } (v0.99.113: Ranked puanı); dogrula: sahte Firebase belgesi
  const odalar = new Map();
  function ctxKur() {
    const depo = new Map(), soketler = new Set(); let alarmZ = null, oda = null;
    const ctx = {
      storage: {
        async get(k) { return depo.has(k) ? JSON.parse(depo.get(k)) : undefined; },
        async put(k, v) { depo.set(k, JSON.stringify(v)); ctx.yazim++; },
        async deleteAll() { depo.clear(); },
        async setAlarm(ms) { clearTimeout(alarmZ); ctx.yazim++; alarmZ = setTimeout(() => oda.alarm(), Math.max(0, ms - Date.now())); },
        async deleteAlarm() { clearTimeout(alarmZ); }
      },
      yazim: 0,
      acceptWebSocket(ws) { soketler.add(ws); ws._ctx = ctx; },
      getWebSockets() { return Array.from(soketler); },
      blockConcurrencyWhile(f) { return f(); },
      _cik(ws) { soketler.delete(ws); },
      _oda(o) { oda = o; }
    };
    return ctx;
  }
  const ODA = {
    idFromName: n => n,
    get(id) {
      if (!odalar.has(id)) { const ctx = ctxKur(), o = new ag.Oda(ctx, ortam); ctx._oda(o); odalar.set(id, o); }
      const o = odalar.get(id);
      return { fetch: (u, init) => o.fetch(u instanceof Request ? u : new Request(u, init)) };
    }
  };
  // v0.99.61: genel eşleşme kuyruğu (tek nesne; kuyruk.js gerçek kodu)
  const KQ = require('../sunucu/src/kuyruk.js'), kctx = ctxKur(), kuyruk = new KQ.Kuyruk(kctx, Object.assign({ ODA }, ortam)); kuyruk.dogrula = dogrula;
  const KUYRUK = { idFromName: n => n, get: () => ({ fetch: () => new Response('yerel', { status: 501 }) }) };
  return { ODA, odalar, KUYRUK, kuyruk };
}

// ---------- bağımlılıksız küçük WebSocket sunucusu (RFC 6455: metin, kapatma, ping) ----------
function wsYukselt(req, soket, kafa) {
  const anahtar = req.headers['sec-websocket-key'];
  if (!anahtar) { soket.destroy(); return null; }
  const kabul = crypto.createHash('sha1').update(anahtar + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  soket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + kabul + '\r\n\r\n');
  soket.setNoDelay(true);
  const o = { acik: true, onmesaj: null, onkapat: null };
  let tampon = kafa && kafa.length ? Buffer.from(kafa) : Buffer.alloc(0);
  const cerceve = (op, veri) => {
    const n = veri.length, bas = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : null;
    if (!bas) return; try { soket.write(Buffer.concat([bas, veri])); } catch (e) { /* */ }
  };
  o.gonder = m => { if (o.acik) cerceve(1, Buffer.from(m, 'utf8')); };
  o.kapat = (kod, neden) => { if (!o.acik) return; o.acik = false; const b = Buffer.alloc(2); b.writeUInt16BE(kod || 1000); cerceve(8, Buffer.concat([b, Buffer.from(neden || '', 'utf8')])); setTimeout(() => soket.end(), 50); if (o.onkapat) o.onkapat(kod || 1000); };
  soket.on('data', d => {
    tampon = Buffer.concat([tampon, d]);
    for (;;) {
      if (tampon.length < 2) return;
      const op = tampon[0] & 15, maskeli = tampon[1] & 128; let n = tampon[1] & 127, i = 2;
      if (n === 126) { if (tampon.length < 4) return; n = tampon.readUInt16BE(2); i = 4; } else if (n === 127) { soket.destroy(); return; }
      if (tampon.length < i + (maskeli ? 4 : 0) + n) return;
      const maske = maskeli ? tampon.slice(i, i + 4) : null; i += maskeli ? 4 : 0;
      const veri = Buffer.from(tampon.slice(i, i + n)); tampon = tampon.slice(i + n);
      if (maske) for (let j = 0; j < veri.length; j++) veri[j] ^= maske[j & 3];
      if (op === 1 && o.onmesaj) o.onmesaj(veri.toString('utf8'));
      else if (op === 8) { o.kapat(veri.length >= 2 ? veri.readUInt16BE(0) : 1000); }
      else if (op === 9) cerceve(10, veri);
    }
  });
  const bitti = () => { if (o.acik) { o.acik = false; if (o.onkapat) o.onkapat(1006); } };
  soket.on('close', bitti); soket.on('error', bitti);
  return o;
}

const ABONE_SAHTE = 'yerel-deneme-anahtari'; // İstişare 13: sahte mağaza (sunucu/src/abone.js) yalnız yerel adreste çalışır; gizli değildir. Belge: node tools/sahte-abone.js
const googleBelge = (sub, nonce, aud) => 'sahte.' + Buffer.from(JSON.stringify({ sub, nonce, aud })).toString('base64url') + '.imza';

// saat: () => ms (testler için sahte saat); verilmezse gerçek saat. worker: başka bir Worker modülü (v0.99.86: eski sürüm uyum testi)
function kur(secenek) {
  secenek = secenek || {};
  const WK = secenek.worker || W;
  const db = new DatabaseSync(':memory:');
  db.exec(fs.readFileSync(path.join(__dirname, '../sunucu/schema.sql'), 'utf8'));
  // --koken <adres>: başka bir yerel sayfaya da izin (ör. ayrı çalışma ağacı http://localhost:8768)
  const ek = process.argv.indexOf('--koken') > 0 ? ',' + process.argv[process.argv.indexOf('--koken') + 1] : '';
  const ag = secenek.ag || { gecikme: +arg('--gecikme', 0), titreme: +arg('--titreme', 0), kayip: +arg('--kayip', 0) };
  const belgeOku = b => { const m = /^(sahte|bagli)\.([\w-]{1,64})(?:\.(\d+))?$/.exec(b); return m ? { uid: m[2], bagli: m[1] === 'bagli', giris: +m[3] || 0, apple: ([...google].find(([s, v]) => v === m[2] && s.startsWith('apple:')) || [''])[0].slice(6) || null } : null; }; // "bagli.<uid>.<giriş anı, sn>": Google'a bağlı hesap (v0.99.140); belge yenilenince giriş anı aynı kalır (auth_time)
  const DB = d1(db), dogrula = async b => { const k = belgeOku(b); return k ? k.uid : null; }; // sahte Firebase: belge "sahte.<uid>", yenileme belgesi "yenile.<uid>"
  const N = sahteNesneler(secenek.odaModul || require('../sunucu/src/oda.js'), { DB }, dogrula);
  const env = { DB, FIREBASE_PROJE: 'yerel', KOKENLER: 'http://localhost:8766,http://127.0.0.1:8766' + ek, ODA: N.ODA, KUYRUK: N.KUYRUK, ABONE_SAHTE: ABONE_SAHTE };
  const saat = secenek.saat || Date.now;
  let sayac = 0, baglanti = 0;
  // v0.99.141 (Görev 62 · 2c): sahte Google. Hesap adı → uid; silinen kimlikler. Belge sahte JWT: baş.{sub, nonce, aud}.imza
  const google = secenek.google || new Map(), silinen = new Set(), eskiGiris = new Set(), guncelleme = [];
  const fbHata = (res, m) => yanit(res, 400, { error: { code: 400, message: m } });
  const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
  const yanit = (res, kod, veri) => { res.writeHead(kod, Object.assign({ 'Content-Type': 'application/json' }, CORS)); res.end(JSON.stringify(veri)); };

  const sunucu = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://localhost');
    let govde = '';
    req.on('data', c => { govde += c; if (govde.length > 400000) req.destroy(); });
    req.on('end', async () => {
      if (u.pathname === '/sahte-google') { // Google'ın hesap seçme sayfasının yerine
        const q = u.searchParams, don = s => { const h = new URLSearchParams(s ? { id_token: googleBelge(s, q.get('nonce'), q.get('client_id')), state: q.get('state') } : { error: 'access_denied', state: q.get('state') }); return q.get('redirect_uri').replace(/"/g, '') + '#' + h; };
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end('<!doctype html><meta name="viewport" content="width=device-width"><title>Sahte Google</title><h1>Sahte Google (yerel deneme)</h1>' + ['ayse', 'mehmet', 'zeynep'].map(s => '<p><a id="g-' + s + '" href="' + don(s).replace(/&/g, '&amp;') + '">' + s + '</a>').join('') + '<p><a id="g-vazgec" href="' + don('').replace(/&/g, '&amp;') + '">Vazgeç</a>');
      }
      if (u.pathname === '/sahte-magaza') { // tools/sahte-magaza.js: senaryoyu imzalı belgeye çevirir
        let x = null; try { x = JSON.parse(u.searchParams.get('s')); } catch (e) { /* */ } if (!x || typeof x !== 'object') return yanit(res, 400, {});
        return yanit(res, 200, { belge: await require('../sunucu/src/abone.js').sahteBelge(ABONE_SAHTE, x) });
      }
      if (u.pathname.startsWith('/v1/')) { // sahte Firebase
        if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }
        if (u.pathname === '/v1/accounts:signUp') { const uid = 'yerel-' + (++sayac) + '-' + Math.random().toString(36).slice(2, 8); return yanit(res, 200, { idToken: 'sahte.' + uid, refreshToken: 'yenile.' + uid, expiresIn: '3600', localId: uid }); }
        if (u.pathname === '/v1/accounts:signInWithIdp') { // bağlama (idToken ile) ya da giriş
          let b, g; try { b = JSON.parse(govde); const f = new URLSearchParams(b.postBody); g = JSON.parse(Buffer.from(f.get('id_token').split('.')[1], 'base64url').toString()); if (f.get('providerId') === 'apple.com') { if (!f.get('nonce') || require('crypto').createHash('sha256').update(f.get('nonce')).digest('hex') !== g.nonce) return fbHata(res, 'MISSING_OR_INVALID_NONCE : özet tutmuyor'); g.sub = 'apple:' + g.sub; } else if (f.get('providerId') !== 'google.com') return fbHata(res, 'INVALID_IDP_RESPONSE'); } catch (e) { return fbHata(res, 'INVALID_IDP_RESPONSE : okunamadı'); }
          const mis = b.idToken ? belgeOku(b.idToken) : null, var_ = google.get(g.sub); if (b.idToken && (!mis || silinen.has(mis.uid))) return fbHata(res, 'USER_NOT_FOUND');
          if (mis && var_ && var_ !== mis.uid) return fbHata(res, 'FEDERATED_USER_ID_ALREADY_LINKED');
          const uid = var_ || (mis ? mis.uid : 'google-' + g.sub.replace(':', '-') + '-' + (++sayac)); google.set(g.sub, uid); eskiGiris.delete(uid); const an = '.' + Math.floor(saat() / 1000);
          return yanit(res, 200, { localId: uid, idToken: 'bagli.' + uid + an, refreshToken: 'yenileb.' + uid + an, expiresIn: '3600', isNewUser: !var_ && !mis });
        }
        if (u.pathname === '/v1/accounts:update') { let b = null; try { b = JSON.parse(govde); } catch (e) { /* */ } const k = b && belgeOku(b.idToken); if (!k) return fbHata(res, 'INVALID_ID_TOKEN'); guncelleme.push({ uid: k.uid, sil: b.deleteAttribute }); return yanit(res, 200, {}); } // paketteki giriş: ad ve fotoğraf silinir (Görev 90)
        if (u.pathname === '/v1/accounts:delete') {
          let k = null; try { k = belgeOku(JSON.parse(govde).idToken); } catch (e) { /* */ } if (!k) return fbHata(res, 'INVALID_ID_TOKEN'); if (silinen.has(k.uid)) return fbHata(res, 'USER_NOT_FOUND');
          if (eskiGiris.has(k.uid)) return fbHata(res, 'CREDENTIAL_TOO_OLD_LOGIN_AGAIN');
          silinen.add(k.uid); for (const [s, v] of google) if (v === k.uid) google.delete(s); return yanit(res, 200, {});
        }
        if (u.pathname === '/v1/token') {
          const rt = new URLSearchParams(govde).get('refresh_token') || '';
          const rb = /^yenileb\.([\w-]+)(\.\d+)?$/.exec(rt); if (silinen.has(rb ? rb[1] : rt.slice(7))) return fbHata(res, 'USER_NOT_FOUND');
          if (rb) return yanit(res, 200, { id_token: 'bagli.' + rb[1] + (rb[2] || ''), refresh_token: rt, expires_in: '3600', user_id: rb[1] });
          if (!rt.startsWith('yenile.')) return yanit(res, 400, { error: { message: 'INVALID_REFRESH_TOKEN' } });
          const uid = rt.slice(7); return yanit(res, 200, { id_token: 'sahte.' + uid, refresh_token: rt, expires_in: '3600', user_id: uid });
        }
        return yanit(res, 404, {});
      }
      const istek = new Request('http://localhost' + req.url, { method: req.method, headers: req.headers, body: req.method === 'POST' ? govde : undefined });
      const r = await WK.isle(istek, env, { dogrula, belgeOku, simdi: saat() });
      const baslik = {}; r.headers.forEach((v, k) => { baslik[k] = v; });
      res.writeHead(r.status, baslik); res.end(await r.text());
    });
  });

  // Oda WebSocket'i: kapı (kod ve hız sınırı) Worker kodundan, sonra soket sahte oda nesnesine bağlanır
  const sayim = { gelen: 0, giden: 0, kayip: 0 };
  const gecik = () => ag.gecikme + Math.random() * ag.titreme;
  sunucu.on('upgrade', async (req, soket, kafa) => {
    const m = /^\/oda\/([^/?]{1,8})\/ws/.exec(req.url || '');
    const me = /^\/eslesme\/oda\/([0-9a-f]{24})\/ws/.exec(req.url || ''), mk = /^\/eslesme\/ws(\?|$)/.test(req.url || ''); // v0.99.61
    const reddet = kod => { soket.write('HTTP/1.1 ' + kod + ' Hata\r\nConnection: close\r\n\r\n'); soket.destroy(); };
    if (!m && !me && !mk) return reddet(404);
    const koken = req.headers.origin;
    if (koken && !env.KOKENLER.split(',').includes(koken)) return reddet(403);
    if (m) {
      const engel = await WK.odaKapi(new Request('http://localhost' + req.url, { headers: { 'CF-Connecting-IP': req.socket.remoteAddress || 'yerel' } }), env, m[1], saat());
      if (engel) return reddet(engel.status);
    }
    const tel = wsYukselt(req, soket, kafa); if (!tel) return;
    // kuyruk soketi ya da oda soketi (eşleşme odası 'e:<ad>'; kurulmamışsa boş oda nesnesi "yok" der)
    if (me) N.ODA.get('e:' + me[1]);
    const oda = mk ? N.kuyruk : N.odalar.get(me ? 'e:' + me[1] : m[1]);
    if (!oda) { tel.kapat(1011, 'yok'); return; }
    // oda.js'in gördüğü soket: gönderilen iletiler ağ koşuluna göre geciktirilir (sıra korunur), konum paketleri düşebilir
    // sıralı kuyruk: her yön tek zamanlayıcıyla, gönderildiği sırayla teslim (gerçek WebSocket gibi; ayrı setTimeout'lar aynı
    // milisaniyede sırayı kaydırabiliyordu)
    const sirali = () => { const q = []; let z = null, son = 0;
      const pompa = () => { z = null; while (q.length && q[0][0] <= Date.now()) q.shift()[1](); if (q.length) z = setTimeout(pompa, Math.max(0, q[0][0] - Date.now())); };
      return (fn) => { const t = Math.max(son, Date.now() + gecik()); son = t; q.push([t, fn]); if (!z) z = setTimeout(pompa, Math.max(0, q[0][0] - Date.now())); return t; }; };
    const giden = sirali(), gelen = sirali();
    let sonGiden = 0, ek = null;
    const ws = {
      send(veri) {
        sayim.giden++;
        if (ag.kayip && veri.startsWith('{"t":"k"') && Math.random() < ag.kayip) { sayim.kayip++; return; }
        sonGiden = giden(() => tel.gonder(veri));
      },
      close(kod, neden) { setTimeout(() => { tel.kapat(kod, neden); ws._ctx && ws._ctx._cik(ws); }, Math.max(0, sonGiden - Date.now())); },
      serializeAttachment(o) { ek = JSON.parse(JSON.stringify(o)); },
      deserializeAttachment() { return ek; }
    };
    // Ranked'de aynı ağdan iki arama eşleşmez (v0.99.116); yerelde her şey aynı bilgisayardan geldiği için her bağlantı ayrı ağ sayılır.
    // Kuralı denemek için --ayni-ag (ya da secenek.ayniAg)
    if (mk) oda.kabul(ws, String(req.socket.remoteAddress || 'yerel') + (req.headers['x-sahte-ip'] || ''), secenek.ayniAg || process.argv.includes('--ayni-ag') ? 'ayni' : 'ag' + (++baglanti)); else oda.kabul(ws, require('../sunucu/src/golge.js').aile(req.headers['user-agent']));
    tel.onmesaj = veri => { sayim.gelen++; gelen(() => oda.webSocketMessage(ws, veri)); };
    tel.onkapat = kod => { gelen(() => { ws._ctx && ws._ctx._cik(ws); oda.webSocketClose(ws, kod); }); };
  });

  function ornekDoldur(tahta) {
    const adlar = ['Kıvılcım', 'Fitil', 'Bekçi', 'Yosun', 'Kova', 'Sarkaç', 'Halka', 'Rüzgâr'];
    const ekle = db.prepare('INSERT OR REPLACE INTO skorlar (tahta, uid, ad, puan, metre, zaman) VALUES (?, ?, ?, ?, ?, ?)');
    adlar.forEach((ad, i) => ekle.run(tahta, 'ornek-' + i, ad + ' (örnek)', 800 + i * i * 900, 400 + i * 350, saat() - 6e4));
  }
  return { sunucu, db, env, ornekDoldur, odalar: N.odalar, kuyruk: N.kuyruk, sayim, ag, google, silinen, eskiGiris, guncelleme };
}

if (require.main === module) {
  const PORT = +process.argv[2] || 8767; // ilk argüman sayıysa port
  const k = kur();
  k.sunucu.listen(PORT, () => {
    console.log('Yerel skor sunucusu (Worker + SQLite + sahte Firebase + arkadaş odası): http://localhost:' + PORT + '  (oyunu ?online=yerel ile aç)');
    if (k.ag.gecikme || k.ag.titreme || k.ag.kayip) console.log('Ağ koşulu: gecikme ' + k.ag.gecikme + ' ms, titreme ' + k.ag.titreme + ' ms, konum paketi kaybı %' + Math.round(k.ag.kayip * 100));
    if (process.argv.includes('--dolu')) {
      for (const t of W.acikTahtalar(Date.now())) k.ornekDoldur(t);
      console.log('Örnek oyuncular eklendi (adlarında "örnek" yazar).');
    }
  });
}
module.exports = { kur, d1, googleBelge, ABONE_SAHTE };
