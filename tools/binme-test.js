// v0.99.194 (Görev 96): oyun sonu kartlarında binme testi. Gerçek tarayıcıda (Chrome) bütün kartları kurar, iki görünüşte ve iPhone Safari'nin çubukları açıkkenki
// boylarda ölçer: metin metnin üstüne binmesin, gruplar yapışmasın, düğme ekranda ve en az 44 px olsun, kapalı kartta az yazı olsun.
// node tools/binme-test.js [görüntü klasörü]   · ortam: GORUNUS=fener,takim DIL=tr,en BOY=390x844,... KART=bolum,gunluk YAZI=buyuk ACIK=0 OLC=1 (yalnız ölç, hata sayma)
// Hiçbir dış sunucuya istek gitmez (ad çözümü kapalı); geçici Chrome profili silinir. Chrome yoksa test atlanır.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const KOK = path.resolve(process.env.KOK || path.join(__dirname, '..')), CIK = process.argv[2], V = process.env;
const CHROME = [V.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
if (!CHROME || typeof WebSocket === 'undefined') { console.log('Atlandı: Chrome ya da WebSocket yok, binme testi koşmadı'); process.exit(0); }
const liste = (ad, d) => (V[ad] || d).split(',').filter(Boolean);
// 390×664 ve 375×553: 390×844 ve 375×667 iPhone'da Safari'nin adres ve alt çubuğu açıkken kalan yer
const BOY = liste('BOY', '390x844,390x664,375x553,360x640').map(b => b.split('x').map(Number)), GOR = liste('GORUNUS', 'fener,takim'), DIL = liste('DIL', 'tr'), KART = V.KART ? liste('KART', '') : null, BOLUM = liste('BOLUM', V.KART ? 'kart' : 'ekran,bildirim,kart'), EKR = V.EKRAN ? liste('EKRAN', '') : null;
const DN = require('./binme-ekran.js'), EBOY = liste('BOY', '390x844,390x664,375x667,430x932,360x640').map(b => b.split('x').map(Number)), EDIL = liste('DIL', 'tr,en'), IHLAL = []; // IHLAL: [görünüş, dil, ekran, boy, tür, öğe, ölçü]
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/json', '.json': 'application/json', '.svg': 'image/svg+xml' };
const bek = ms => new Promise(r => setTimeout(r, ms));
let hata = 0, n = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('  HATA ' + m); } };

// ---------- kartlar: [kurulum, yaris=2 mi] ----------
const J = JSON.stringify, D0 = { best: {}, hikayeV: 8, last: 61, maxLevel: 61, kademe: 'hepsi', gunluk: {}, kapGordu: true, muzik: false, profile: { name: 'Deneme', method: 'misafir', createdAt: 1 }, cuzdan: { ates: 1200, kazanilan: 1200, harcanan: 0 } };
const KISA = `(()=>{const s=KuyuGame.save(),E=KuyuEkonomi,L=E.KATALOG.filter(i=>i.fiyat>300&&s.dolap.sahip.indexOf(i.id)<0&&E.satista(i.id,KuyuGame.tahtalar().haftalik.slice(2))).sort((a,b)=>a.fiyat-b.fiyat);if(L[0])s.cuzdan.ates=L[0].fiyat-1})()`; // Market kısa yolu çıksın
const SERI = `(()=>{const s=KuyuGame.save(),d=new Date(new Date(KuyuGame.dailyInfo().key+'T12:00:00Z')-864e5).toISOString().slice(0,10);s.streak={last:d,count:6,max:6,donma:1}})()`;
const GERI = m => `(()=>{const s=KuyuGame.save();for(let i=${m};i<=61;i++)delete s.best[i];s.maxLevel=${m};s.last=${m};s.kademe='yeni';s.kademeGor=[];s.dolap.sahip=s.dolap.sahip.filter(i=>!KuyuEkonomi.KATALOG.some(k=>k.id===i&&k.bolgeOdul))})()`;
const TABLO = `(()=>{const O=KuyuOnline;O.acik=()=>true;O.gonder=()=>Promise.resolve();O.kimlik=()=>'ben';O.tablo=()=>Promise.resolve([{ad:'Mert',puan:9700,metre:120},{ad:'Deneme',puan:9200,metre:120,ben:true}]);O.ozet=()=>({sira:3,toplam:28,liste:[{sira:1,ad:'Mert',puan:9700},{sira:2,ad:'Ayşe',puan:9500},{sira:3,ad:'Deneme',puan:9200,ben:true}]})})()`;
const TEMIZ = `document.querySelectorAll('.katman-ust').forEach(k=>{k.hidden=true});document.getElementById('yeniKatman').hidden=true;KuyuScreens.hikayeKapat&&KuyuScreens.hikayeKapat()`;
const bolum = (no, ff, o, once) => ({ gir: `${once || ''};KuyuGame.startLevel(${no})`, son: `(()=>{const s=KuyuDebug.state().sim;s.fireflies.forEach((f,i)=>{f.got=i<${ff}});Object.assign(s,${J(Object.assign({ misses: 0, tam: 3, maxSpeed: 620, t: 31.4 }, o))});KuyuDebug.sonuc()})()` });
const kosu = (gir, m, o, won, once) => ({ gir: `${TABLO};${once || ''};${gir}`, son: `(()=>{const s=KuyuDebug.state().sim;Object.assign(s,${J(Object.assign({ maxCombo: 9, tam: 4, maxSpeed: 610 }, o))});s.topY=s.startY-${m}*20;s.fireflies.forEach((f,i)=>{f.got=i<12});${won ? `s.status='won';s.bitisT=s.t=${won};menuBtn.click()` : 'KuyuDebug.sonuc()'}})()` });
const OY = { k: "{m:64,status:'won',bitisT:41.3,maxVy:1450,t:41.3,sondu:false,akis:7,kanca:21,bos:2,tam:6,hiz:20}", y: "{m:52,status:'play',bitisT:null,maxVy:1180,t:44,sondu:false,akis:4,kanca:17,bos:3,tam:3,hiz:16}", s: "{m:38,status:'dead',bitisT:null,maxVy:1020,t:33.2,sondu:true,akis:3,kanca:12,bos:4,tam:2}" };
const ag = (o, ad) => `k.ag=Object.assign({kanal:{gonder(){},yolla(){},kapat(){}},koltuk:'kuran',gor:{},menu(){},odaya(){},yeni(){},rovans(){}},${o});k.mac.rakip.ad='${ad}';`;
const mac = (mod, neden, kaz, a, b, ek, on) => ({ kap: true, y2: /^(tirman|ders)/.test(mod), gir: `(()=>{const s=KuyuGame.save();KuyuGame.altin();s.altin.bakiye=90;s.altin.hediye=true;KuyuGame.rank&&KuyuGame.rank();${on || ''}${/^ders/.test(mod) ? `KuyuGame.yarisDers(${mod.slice(4)})` : `KuyuGame.startKapisma('${mod}',null,null,${mod === 'tirman' ? '{deneme:true,ara:false}' : 'null'})`};KuyuDebug.kapFaz('mac')})()`,
  son: `(()=>{const k=KuyuDebug.kapisma();${ek || ''}const o=${OY[a]},r=${OY[b]};k.mac.sonuc=${neden ? `{kazanan:'${kaz}',neden:'${neden}',oy:o,rakip:r,sure:44}` : 'null'};k.mac.oy.durum=()=>o;k.mac.bitti=true;KuyuDebug.kare(0)})()` });
const G = 'KuyuGame.startDaily()', H = 'KuyuGame.startWeekly()', M = p => `KuyuGame.startMeydan({tur:'h',seed:7,puan:${p},ad:'Örnek Oyuncu Adı'})`, UZUN = 'Uzun Adlı Rakip12';
const TUM = {
  'bolum': bolum(20, 2, { maxCombo: 5, shots: 24 }), 'bolum-uc': bolum(20, 9, { maxCombo: 30, shots: 2 }), 'bolum-dolu': bolum(61, 9, { maxCombo: 12, shots: 2 }, `KuyuGame.save().best[61]={done:false};${KISA}`),
  'bolge-dolu': bolum(18, 9, { maxCombo: 12, shots: 2, kralice: true }, GERI(18) + ';' + KISA), 'acilis': bolum(10, 1, { maxCombo: 3, shots: 60 }, GERI(10) + ';' + KISA), 'acilis-kalan': bolum(14, 1, { maxCombo: 3, shots: 60 }, GERI(14)),
  'gunluk-tepe': kosu(G, 500, {}, 41.3), 'gunluk-tepe-dolu': kosu(G, 500, { maxCombo: 12 }, 41.3, SERI + ';' + KISA), 'gunluk-su': kosu(G, 286, { bonus: 120 }), 'gunluk-su-dolu': kosu(G, 312, { bonus: 150 }, 0, SERI + ';' + KISA),
  'haftalik': kosu(H, 640, { fireflyPts: 60, bonus: 310 }), 'haftalik-lig': kosu(H, 870, { fireflyPts: 80, bonus: 3460 }, 0, KISA), 'meydan': kosu(M(2100), 640, { fireflyPts: 60, bonus: 310 }), 'meydan-kazan': kosu(M(900), 870, { fireflyPts: 80, bonus: 460 }, 0, KISA),
  'kap-kazan': mac('yaris', 'tepe', 'oy', 'k', 'y'), 'kap-kayip': mac('otuz', 'puan', 'rakip', 'y', 'k'), 'kap-berabere': mac('yaris', 'sure', 'berabere', 'y', 'y'), 'kap-su': mac('su', 'su', 'oy', 'y', 's'),
  'ranked-kazan': mac('cark', 'tepe', 'oy', 'k', 'y'), 'ranked-dus': mac('cark', 'tepe', 'rakip', 'y', 'k', '', 's.rank.puan=304;'), 'canli-kayip': mac('yaris', 'tepe', 'rakip', 'y', 'k', ag('{canli:true}', UZUN)), 'canli-bekle': mac('yaris', null, null, 'k', 'y', ag('{canli:true}', UZUN)),
  'oda-istedin': mac('yaris', 'tepe', 'rakip', 'y', 'k', ag('{}', 'Ayşe') + "k.rovans={t:'rovans',kuran:true};"), 'oda-istiyor': mac('yaris', 'tepe', 'oy', 'k', 'y', ag('{}', 'Ayşe') + "k.rovans={t:'rovans',misafir:true};"),
  'tir-kazan': mac('tirman', 'tepe', 'oy', 'k', 'y', ag('{canli:true,ranked:true,puan:{ben:250,rakip:120}}', UZUN) + "k.agRank={degisim:KuyuRank.isle(Object.assign(KuyuRank.yeni('2026-12'),{puan:250}),{sonuc:'galip',gorev:false,rakipGuc:1000})};"), 'tir-kayip': mac('tirman', 'sure', 'rakip', 'y', 'k', ag('{canli:true}', 'Mert')),
  'tek-bitis': mac('tirman', 'tepe', 'oy', 'k', 'y'), 'ders-tamam': mac('ders2', 'tepe', 'oy', 'k', 'y'), 'ders-son': mac('ders7', 'tepe', 'oy', 'k', 'y')
};

// ---------- ölçüm (sayfada) ----------
// Yazının mürekkebi satır kutusundan küçüktür: her satır üstten ve alttan yazı boyunun payı kadar daraltılır
const OLC = `(()=>{const L=[],E=document.getElementById('kart'),K=document.getElementById('katman'),W=innerWidth,H=innerHeight,ky=K.scrollHeight-K.clientHeight,P=x=>x.textContent.replace(/\\s+/g,' ').trim().slice(0,22);
 const gor=x=>{const r=x.getBoundingClientRect(),c=getComputedStyle(x);return r.width>1&&r.height>1&&c.visibility!=='hidden'&&+c.opacity>.05};
 const T=[];E.querySelectorAll('*').forEach(x=>{if(x.closest('svg,canvas')||!gor(x))return;for(const d of x.childNodes){if(d.nodeType!==3||!d.data.trim())continue;const a=document.createRange();a.selectNodeContents(d);const lh=parseFloat(getComputedStyle(x).lineHeight),f=parseFloat(getComputedStyle(x).fontSize);
  for(const r of a.getClientRects()){if(r.width<2)continue;const o=(r.top+r.bottom)/2;T.push({x,d,s:P(x),l:r.left,r:r.right,t:o-f*.36,b:o+f*.36,f})}}});
 const dug=E.querySelector('.sonuc-dugmeler'),dr=dug&&dug.getBoundingClientRect(),grup=x=>{let g=x;while(g.parentElement!==E)g=g.parentElement;return g};
 for(let i=0;i<T.length;i++){const p=T[i];if(p.l<-.5||p.r>W+.5)L.push('dışarı: '+p.s);if([12,13,15,17,20,24,28,32].indexOf(p.f)<0&&!(p.x.id==='odulSayi'&&(p.f===40||p.f===36)))L.push('boy '+p.f+': '+p.s);
  for(let j=i+1;j<T.length;j++){const q=T[j];if(p.d===q.d||(dug&&dug.contains(p.x)!==dug.contains(q.x)))continue;const ox=Math.min(p.r,q.r)-Math.max(p.l,q.l),ara=Math.max(p.t,q.t)-Math.min(p.b,q.b);
   if(ox>1&&ara<-1)L.push('binme: '+p.s+' / '+q.s+' '+Math.round(-ara)+' px');else if(ox>1&&ara<7&&grup(p.x)!==grup(q.x))L.push('yapışık: '+p.s+' / '+q.s+' '+Math.round(ara)+' px')}}
 E.querySelectorAll('*').forEach(x=>{if(x.closest('svg,canvas')||!gor(x)||getComputedStyle(x).display==='inline')return;if([...x.childNodes].some(d=>d.nodeType===3&&d.data.trim())&&x.scrollWidth>x.clientWidth+1)L.push('kesik: '+P(x))});
 const B=[...E.querySelectorAll('button')].filter(gor);B.forEach(b=>{const r=b.getBoundingClientRect();if(r.height<43.5||r.width<43.5)L.push('küçük düğme: '+P(b)+' '+Math.round(r.width)+'×'+Math.round(r.height));if(dug&&dug.contains(b)&&(r.bottom>H+.5||r.top<0))L.push('düğme ekran dışında: '+P(b))});
 const ana=B.filter(b=>b.classList.contains('ana')).length,yz=new Set(T.filter(p=>!(dug&&dug.contains(p.x))).map(p=>p.d)).size;
 if(E.getBoundingClientRect().top<0&&ky<=0)L.push('kart yukarı taşıyor');
 return JSON.stringify({L:[...new Set(L)],kay:ky,h:Math.round(E.getBoundingClientRect().height),ana,yazi:yz,dug:!!dug})})()`;

(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(KOK, p); if (!f.startsWith(KOK) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port, prof = fs.mkdtempSync(path.join(os.tmpdir(), 'hoook-binme-'));
  const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const son = setTimeout(() => { console.log('HATA süre doldu'); try { ch.kill(); } catch (e) {} process.exit(2); }, (+V.EN_COK || 5400) * 1000);
  let g; const OZ = {};
  try {
    const wsu = await new Promise((r, j) => { let b = ''; ch.stderr.on('data', d => { b += d; const m = /ws:\/\/\S+/.exec(b); if (m) r(m[0]); }); setTimeout(() => j(new Error('Chrome açılmadı')), 20000); });
    const ws = new WebSocket(wsu); await new Promise(r => ws.onopen = r); let id = 0; const B = {}, din = [];
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && B[m.id]) { m.error ? B[m.id][1](new Error(J(m.error))) : B[m.id][0](m.result); delete B[m.id]; } else din.forEach(f => f(m)); };
    g = (method, params, sessionId) => new Promise((r, j) => { const i = ++id; B[i] = [r, j]; ws.send(J({ id: i, method, params: params || {}, sessionId })); });
    const sekme = async () => {
      const { browserContextId } = await g('Target.createBrowserContext'), { targetId } = await g('Target.createTarget', { url: 'about:blank', browserContextId }), { sessionId } = await g('Target.attachToTarget', { targetId, flatten: true }), js = [], S = (m, p) => g(m, p, sessionId);
      din.push(m => { if (m.sessionId !== sessionId) return; if (m.method === 'Runtime.exceptionThrown') js.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') js.push(J(m.params.args.map(a => a.value || a.description))); });
      await S('Runtime.enable'); await S('Page.enable');
      const boy = (w, h) => S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
      const e = async x => { const r = await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description + ' << ' + x.slice(0, 160)); return r.result.value; };
      const git = async u => { await S('Page.navigate', { url: u }); await bek(500); for (let i = 0; i < 80; i++) { if (await e('!!(window.KuyuGame&&window.KuyuDebug&&window.KuyuScreens&&document.readyState==="complete")').catch(() => false)) break; await bek(120); } await bek(300); };
      await S('Emulation.setTouchEmulationEnabled', { enabled: true }); await boy(390, 844); await git('http://localhost:' + port + '/privacy.html').catch(() => {});
      return { S, e, boy, git, js, kapat: () => g('Target.closeTarget', { targetId }) };
    };
    // en uzun ad, en büyük sayılar: ad sınırı kadar geniş harf, 6 haneli ateşböceği, 5 haneli altın
    const kayit = yeni => { const n = yeni ? 3 : 60, s = Object.assign(JSON.parse(J(D0)), { last: n + 1, maxLevel: n + 1, kademe: yeni ? 'yeni' : 'hepsi', profile: { name: 'WWWWMMMMWWWWMMMM', method: 'misafir', createdAt: 1 }, cuzdan: { ates: 987654, kazanilan: 987654, harcanan: 0 } }); if (!yeni) s.altin = { bakiye: 98765, hediye: true, kazanilan: 98765 }; s.giris = { gun: 2, son: new Date(Date.now() + 108e5).toISOString().slice(0, 10), toplam: 2 }; for (let i = 1; i <= n; i++) s.best[i] = { done: true, ff: 2, time: 30, yz: 2 }; if (V.YAZI === 'buyuk') s.buyukYazi = true; return s; };
    const ac = async (P, gr, dil, yeni, y2) => {
      await P.e(`localStorage.clear();localStorage.setItem('kuyu.dil','${dil}');localStorage.setItem('kuyu.v2',${J(J(kayit(yeni)))});1`);
      await P.git('http://localhost:' + port + '/?olcum_gonder=0&canli=0&online=kapat&giris=0&takim=' + (gr === 'takim' ? 1 : 0) + (y2 ? '&yaris=2' : ''));
      for (let i = 0; i < 60 && !await P.e(`!document.getElementById('ekAna').hidden`); i++) { await P.e(`(x=>{if(!x.hidden)x.click()})(document.getElementById('ekTanitim'));1`); await bek(250); }
      await bek(900); await P.e(`KuyuGame.altinHediye&&KuyuGame.altinHediye();${TEMIZ};window.__k0=JSON.stringify(KuyuGame.save());1`);
    };
    const bas = P => P.e(`${TEMIZ};KuyuGame.anaMenu();document.getElementById('altMenu').hidden=false;document.getElementById('sonmeKatman').hidden=true;document.getElementById('duraklat').hidden=true;(()=>{const s=KuyuGame.save(),o=JSON.parse(__k0);for(const x in s)if(!(x in o))delete s[x];Object.assign(s,o)})();${TEMIZ};1`).then(() => bek(500));
    const cek = async (P, ad) => { if (!CIK) return; const r = await P.S('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(CIK, { recursive: true }); fs.writeFileSync(path.join(CIK, ad + '.png'), Buffer.from(r.data, 'base64')); };
    if (BOLUM.includes('ekran')) for (const gr of GOR) for (const dil of EDIL) {
      const P = await sekme(); let acik = null;
      await P.S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); // yanıp sönen yazı ve giriş canlandırması ölçümü oynatmasın
      for (const ad of Object.keys(DN.EKRAN)) { if (EKR && !EKR.includes(ad)) continue; const [kur, sure, o = {}] = DN.EKRAN[ad], hal = (o.yeni ? 1 : 0) + '' + (o.y2 ? 1 : 0);
        try {
          await P.boy(390, 844); if (acik !== hal) { await ac(P, gr, dil, o.yeni, o.y2); acik = hal; } else await bas(P);
          await P.e(kur + ';1'); await bek(sure); let gorundu = 0;
          if (/^p-/.test(ad)) ok(await P.e(`!!document.querySelector('.katman-ust:not([hidden]):not(.kapaniyor),.hr-sayfa:not([hidden])')`), `${gr} ${ad}: pencere açılmadı`); // yanlış ekran ölçülmesin
          for (const [w, h] of EBOY) { await P.boy(w, h); await bek(o.sahne ? 700 : 320); const kap = `(()=>{const p=[...document.querySelectorAll('.katman-ust:not([hidden])')].pop(),R=p?[p,...p.querySelectorAll('*')]:[...document.querySelectorAll('.ekran:not([hidden]),.ekran:not([hidden]) *')];return R.filter(x=>/(auto|scroll)/.test(getComputedStyle(x).overflowY)&&x.scrollHeight>x.clientHeight+24&&x.clientHeight>120).sort((a,b)=>b.clientHeight-a.clientHeight)[0]})()`;
            if (ad === 'market' || ad === 'koleksiyon') { const K = JSON.parse(await P.e(DN.KARTRES(ad === 'koleksiyon'))); ok(K.n > 40, `${gr} ${ad} ${w}×${h}: yalnız ${K.n} kart resmi ölçüldü`); for (const x of K.L) IHLAL.push([gr, dil, ad, w + '×' + h, ...x]); }
            const top = o.kosu || o.perde || o.sahne ? 0 : await P.e(`(()=>{const k=${kap};window.__kay=k;if(!k)return 0;k.scrollTop=0;return Math.min(${o.kisa ? 1 : 5},Math.ceil((k.scrollHeight-k.clientHeight)/(k.clientHeight*.8)))})()`); if (top) await bek(120);
            for (let i = 0; i <= top; i++) { if (i) { await P.e(`__kay.scrollTop=${i}*__kay.clientHeight*.8;1`); await bek(160); }
              const L = await DN.olc(P.e, P.S, { kosu: !!o.kosu, perde: o.perde || null, once: 1, olcek: /^(market|koleksiyon|p-urun|p-bilgi)/.test(ad) }); gorundu++; const yer = `${gr}-${dil}-${ad}-${w}x${h}${i ? '-k' + i : ''}`; if (V.HEPSI || L.length) await cek(P, yer);
              if (ad === 'ana') ok(await P.e(`(()=>{const u=document.querySelector('#ekAna .ana-ust').getBoundingClientRect(),q=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),h=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);return r.width>8&&r.right<=u.right+1&&r.left>=u.left-1&&h&&(e.contains(h)||h.contains(e))&&h.closest('#ekAna .ana-ust')};return !!(q('#paraBtn .arti')&&q('#toplamAtes')&&q('#toplamAltin')&&q('#ayarBtn'))})()`), `${gr} ${dil} ${w}×${h}: üst satırda "+", iki sayı ya da Ayarlar görünmüyor`);
              if (ad === 'ana') { const K = await P.e(`(async()=>{const a=document.getElementById('selamAd'),t=a.textContent,A=document.getElementById('toplamAtes'),B=document.getElementById('toplamAltin'),x=A.textContent,y=B.textContent,L=[],D=KuyuDil;for(const [n,m] of [['1200','30'],[D.kisa(987654),D.kisa(98765)]]){A.textContent=n;B.textContent=m;for(const s of innerWidth>=390?['Muhammed','Törehan1','Elif']:['Deneme','Yılmaz','Elif']){a.textContent=s;dispatchEvent(new Event('resize'));await new Promise(r=>setTimeout(r,30));if(a.scrollWidth>a.clientWidth||!a.clientWidth)L.push(s+' '+n+'/'+m+' '+a.clientWidth+'<'+a.scrollWidth)}}a.textContent=t;A.textContent=x;B.textContent=y;dispatchEvent(new Event('resize'));return L.join(' · ')})()`); ok(!K, `${gr} ${dil} ${w}×${h}: ad kesildi · ${K}`); } // 390'da 8, daha darda 6 harf
              for (const x of L) IHLAL.push([gr, dil, ad, w + '×' + h, ...x]); } }
          ok(gorundu > 0, gr + ' ' + ad + ' ölçülemedi');
        } catch (x) { ok(false, gr + ' ' + dil + ' ' + ad + ' ' + String(x.message).slice(0, 260)); acik = null; } }
      ok(!P.js.length, gr + ' ' + dil + ' ekran konsol: ' + P.js.join(' ; ').slice(0, 500)); await P.kapat();
    }
    // bildirimler: her ekranda hepsi birlikte; sıraya girmeli, birbirine ve düğmelere değmemeli, hiçbiri kaybolmamalı
    if (BOLUM.includes('bildirim')) for (const gr of GOR) for (const dil of EDIL.slice(0, 1)) {
      const P = await sekme(); await ac(P, gr, dil, false, false);
      for (const ad of Object.keys(DN.BILDIRIM)) { if (EKR && !EKR.includes(ad)) continue; const [kur, sure] = DN.BILDIRIM[ad];
        for (const [w, h] of (V.BOY ? EBOY : [[390, 844], [360, 640], [390, 664]])) try {
          await P.boy(w, h); await bas(P); await P.e(`document.getElementById('denemeNot').hidden=true;window.dispatchEvent(new Event('resize'));document.getElementById('skHatir').hidden=true;1`); await bek(300);
          await P.e(`${kur};1`); await bek(sure); await P.e(DN.YAGDIR + ';1'); const gor = new Set(); let cekildi = false; const t0 = Date.now(), menu = !/^kosu/.test(ad);
          while (Date.now() - t0 < (menu ? 9500 : 2600)) { const o = JSON.parse(await P.e(DN.AN)); if (o.pen && Date.now() - t0 > 2500) await P.e(`KuyuScreens.pencere.kapat('${o.pen}');1`);
            for (const [k, m] of o.L) { gor.add(k); IHLAL.push([gr, dil, 'bildirim: ' + ad, w + '×' + h, 'bildirim', k, m]); if (!cekildi) { cekildi = true; await cek(P, `${gr}-bildirim-${ad}-${w}x${h}`); } } await bek(220); }
          if (menu) { const k = await P.e(`(()=>{const b=KuyuScreens.toastBekleyen();return ${J(DN.YAGMUR)}.filter(m=>!__gor.has(m)&&!__gor.has(KuyuDil.T(m))&&!b.includes(m)).length})()`); ok(k === 0, `${gr} ${ad} ${w}×${h}: ${k} bildirim hiç görünmedi`); }
        } catch (x) { ok(false, gr + ' bildirim ' + ad + ' ' + String(x.message).slice(0, 260)); } }
      if (!EKR || EKR.includes('mini')) for (const [w, h] of [[390, 844], [360, 640]]) for (const kip of ['KuyuGame.startLevel(20)', 'KuyuGame.startDaily()']) { await P.boy(w, h);
        { await bas(P); await P.e(`${DN.GORULDU};${kip};1`); await bek(600); await P.e(DN.MINI_KUR + ';1'); const o = JSON.parse(await P.e(DN.miniDizi)); ok(o.n > 90 && !o.bos, `${gr} mini dizi çizilmedi ${JSON.stringify(o)}`);
          ok(o.cok === 1, `${gr} ${dil} ${w}×${h}: aynı anda ${o.cok} mini yazı`); ok(/AKIŞ|FLOW/i.test(o.a) && o.b && o.b !== o.a, `${gr} mini öncelik: "${o.a}" → "${o.b}"`);
          const q = JSON.parse(await P.e(DN.miniBildirim)); ok(q.n > 0 && q.yeni && q.h > 20, `${gr} mini bildirim çizilmedi ${JSON.stringify(q)}`); ok(!q.L.length, `${gr} ${dil} ${w}×${h}: "${q.L}" bildirime biniyor`); }
        for (const [ad, ol] of DN.MINI) for (const ust of [false, true]) { await bas(P); await P.e(`${DN.GORULDU};${kip};1`); await bek(600); await P.e(DN.MINI_KUR + ';1'); const o = JSON.parse(await P.e(DN.miniAn(ol, ust))); ok(o.n > 0, `${gr} mini "${ad}" çizilmedi`); for (const [k, m] of o.L) IHLAL.push([gr, dil, 'mini: ' + ad + (ust ? ' (üst kenarda)' : ''), w + '×' + h, 'bildirim', k, m]); if (o.L.length) await cek(P, `${gr}-mini-${DN.MINI.findIndex(z => z[0] === ad)}-${ust ? 'ust' : 'orta'}-${w}x${h}`); } }
      ok(!P.js.length, gr + ' ' + dil + ' bildirim konsol: ' + P.js.join(' ; ').slice(0, 500)); await P.kapat();
    }
    if (BOLUM.includes('kart')) for (const gr of GOR) for (const dil of DIL) {
      const { browserContextId } = await g('Target.createBrowserContext'), { targetId } = await g('Target.createTarget', { url: 'about:blank', browserContextId }), { sessionId } = await g('Target.attachToTarget', { targetId, flatten: true }), js = [], S = (m, p) => g(m, p, sessionId);
      din.push(m => { if (m.sessionId !== sessionId) return; if (m.method === 'Runtime.exceptionThrown') js.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') js.push(J(m.params.args.map(a => a.value || a.description))); });
      let acikAdres = null; await S('Runtime.enable'); await S('Page.enable');
      const boy = (w, h) => S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
      const e = async x => { const r = await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description + ' << ' + x.slice(0, 160)); return r.result.value; };
      const git = async u => { await S('Page.navigate', { url: u }); await bek(500); for (let i = 0; i < 80; i++) { if (await e('!!(window.KuyuGame&&window.KuyuDebug&&window.KuyuScreens&&document.readyState==="complete")').catch(() => false)) break; await bek(120); } await bek(300); };
      await S('Emulation.setTouchEmulationEnabled', { enabled: true }); await boy(...BOY[0]); await git('http://localhost:' + port + '/privacy.html').catch(() => {});
      for (const ad of Object.keys(TUM)) {
        if (KART && !KART.includes(ad)) continue; const k = TUM[ad];
        try {
          await boy(...BOY[0]);
          if (acikAdres !== !!k.y2) { // yükleme ve giriş bir kez; sonraki kartlar aynı sayfada, kayıt her kartta başa döner
            const s = JSON.parse(J(D0)); s.giris = { gun: 2, son: new Date(Date.now() + 108e5).toISOString().slice(0, 10), toplam: 2 }; for (let i = 1; i <= 60; i++) s.best[i] = { done: true, ff: 2, time: 30, yz: 2 }; if (V.YAZI === 'buyuk') s.buyukYazi = true;
            await e(`localStorage.clear();localStorage.setItem('kuyu.dil','${dil}');localStorage.setItem('kuyu.v2',${J(J(s))});1`);
            await git('http://localhost:' + port + '/?olcum_gonder=0&canli=0&online=kapat&giris=0&takim=' + (gr === 'takim' ? 1 : 0) + (k.y2 ? '&yaris=2' : ''));
            for (let i = 0; i < 60 && !await e(`!document.getElementById('ekAna').hidden`); i++) { await e(`(x=>{if(!x.hidden)x.click()})(document.getElementById('ekTanitim'));1`); await bek(250); }
            await bek(900); await e(`KuyuGame.altinHediye&&KuyuGame.altinHediye();${TEMIZ};window.__k0=JSON.stringify(KuyuGame.save());1`); acikAdres = !!k.y2;
          } else await e(`KuyuGame.anaMenu();${TEMIZ};(()=>{const s=KuyuGame.save(),o=JSON.parse(__k0);for(const x in s)if(!(x in o))delete s[x];Object.assign(s,o)})();1`).then(() => bek(700));
          await e(`${k.gir};1`); await bek(k.kap ? 500 : 900); await e(`${TEMIZ};1`); await bek(250); await e(`${k.son};document.getElementById('yeniKatman').hidden=true;1`); await bek(k.kap ? 1700 : 2400);
          await e(`${TEMIZ};document.querySelectorAll('.sonuc-kagit').forEach(x=>x.remove());1`);
          for (const [w, h] of BOY) {
            await boy(w, h); await e('katman.scrollTop=0;1'); await bek(220);
            const bak = async acik => { const o = JSON.parse(await e(OLC)), yer = `${gr} ${dil} ${ad} ${w}×${h}${acik ? ' ayrıntı' : ''}`; (OZ[gr] = OZ[gr] || []).push([ad, w, h, acik, o]);
              if (!o.yazi) ok(false, yer + ' kart görünmüyor'); if (V.OLC) console.log(yer.padEnd(44), 'yazı', o.yazi, 'kart', o.h, 'kayma', o.kay, o.L.join(' | '));
              else { ok(!o.L.length, yer + ' ' + o.L.join(' | ')); if (o.dug) ok(o.ana === 1, yer + ' ana düğme ' + o.ana); if (!acik) { ok(o.yazi <= (k.kap ? 16 : 22), yer + ' kapalı kartta ' + o.yazi + ' yazı'); if (h > 700) ok(o.kay <= 0, yer + ' kapalı kart kayıyor ' + o.kay); } }
              for (const x of await DN.olc(e, S, { once: 1 })) IHLAL.push([gr, dil, 'kart: ' + ad + (acik ? ' (ayrıntı)' : ''), w + '×' + h, ...x]); // karşıtlık, yazı boyu, kesilme
              if (CIK) { const r = await S('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(CIK, { recursive: true }); fs.writeFileSync(path.join(CIK, `${gr}-${ad}-${w}x${h}${dil === 'tr' ? '' : '-' + dil}${acik ? '-ayrinti' : ''}.png`), Buffer.from(r.data, 'base64')); } };
            await bak(false);
            if (V.ACIK !== '0' && await e(`(()=>{const b=document.querySelector('#kart .ayr-b');if(!b)return false;b.click();return true})()`)) { await bek(480); await bak(true); await e(`document.querySelector('#kart .ayr-b').click();1`); await bek(100); }
          }
        } catch (x) { ok(false, gr + ' ' + ad + ' ' + String(x.message).slice(0, 260)); }
      }
      ok(!js.length, gr + ' ' + dil + ' konsol: ' + js.join(' ; ').slice(0, 500)); await g('Target.closeTarget', { targetId });
    }
  } catch (x) { hata++; console.log('  HATA ' + x.stack); }
  finally { clearTimeout(son); try { await Promise.race([g('Browser.close'), bek(3000)]); } catch (x) {} try { ch.kill(); } catch (x) {} srv.close(); await bek(700); try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }); } catch (x) { console.log('profil silinemedi'); } }
  for (const gr of Object.keys(OZ)) { const K = OZ[gr].filter(x => !x[3]); console.log(gr + ': ' + K.length + ' kart, sorunlu ' + K.filter(x => x[4].L.length).length + ', binen ' + K.filter(x => x[4].L.some(y => /^binme/.test(y))).length + ', yapışık ' + K.filter(x => x[4].L.some(y => /^yapışık/.test(y))).length + ', kayan ' + K.filter(x => x[4].kay > 0).length + ', ortalama yazı ' + (K.reduce((t, x) => t + x[4].yazi, 0) / K.length).toFixed(1)); }
  // ihlal listesi: aynı öğe ve ölçü türü bir satır, görüldüğü yerler yanında
  if (IHLAL.length) { const M = new Map(); for (const [gr, dil, ad, b, tur, oge, olcu] of IHLAL) { const a = [tur, gr, ad, oge].join(' · '), k = M.get(a) || { yer: new Set(), olcu: [] }; k.yer.add(dil + ' ' + b); k.olcu.push(olcu); M.set(a, k); }
    const say = {}; for (const [a, k] of [...M].sort((p, q) => p[0] < q[0] ? -1 : 1)) { const t = a.split(' · ')[0]; say[t] = (say[t] || 0) + 1; console.log('  ' + a + ' · ' + k.olcu[0] + ' · ' + (k.yer.size > 4 ? k.yer.size + ' yerde' : [...k.yer].join(', '))); }
    console.log('ihlal ' + M.size + ' (ölçüm ' + IHLAL.length + '): ' + Object.keys(say).map(t => t + ' ' + say[t]).join(', ')); if (V.RAPOR) fs.writeFileSync(V.RAPOR, J(IHLAL)); if (!V.OLC) { hata += M.size; n += M.size; } }
  console.log(hata ? hata + ' HATA / ' + n : 'Tamam: kart binmesi, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
})();
