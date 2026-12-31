// v0.99.196 (Görev 96): tools/binme-test.js'in ekran, bildirim ve okunaklılık ölçümleri. Tek başına koşmaz; binme-test.js çağırır.
// Metin: binme, kabından taşma, kırpılma, üç nokta, örtülme, ekran dışı. Okunaklılık: karşıtlık (yazısız ekran görüntüsünden, en kötü nokta),
// yazı boyu, satır aralığı, dokunma alanı. Eşikler aşağıda; hepsi ekran · öğe · ölçü ile listelenir.
'use strict';
const zlib = require('zlib');
const ESIK = { govde: 4.5, baslik: 3, pasif: 3, boy: 12, miniBoy: 11, satir: 1.15, dugme: 43.5 };

// ---------- ekranlar: [ad, kurulum, bekleme, seçenek] ----------
const T = `document.querySelectorAll('.katman-ust').forEach(k=>{if(!k.hidden)k.hidden=true})`, $ = id => `document.getElementById('${id}')`;
const SEK = id => `document.querySelector('#altMenu [data-sekme="${id}"]').click()`, TIK = id => `${$(id)}.click()`;
const TEK = id => `document.querySelectorAll('.ekran').forEach(e=>{e.hidden=e.id!=='${id}'});${$('altMenu')}.hidden=true`; // akışı beklemeden tek ekran
const PEN = (id) => `KuyuScreens.pencere.ac('${id}')`;
const kosu = (gir, n) => `${gir};KuyuDebug.kare(${n || 30})`;
const EKRAN = {
  'giris-yukleme': [TEK('ekAcilis'), 500, { ilk: 1 }], 'giris-dil': [TEK('ekDil'), 600, { ilk: 1 }], 'giris-ad': [`KuyuScreens.girisAc();document.getElementById('oyuncuAd').value=KuyuGame.save().profile.name`, 700],
  'tanitim': [`${TEK('ekTanitim')};${$('ekTanitim')}.classList.add('gun')`, 900],
  'ana': ['1', 900], 'ana-yeni': ['1', 900, { yeni: 1 }],
  'market': [SEK('ekDolap'), 1600], 'market-yeni': [SEK('ekDolap'), 1200, { yeni: 1 }], 'koleksiyon': [SEK('ekKoleksiyon'), 1500], 'koleksiyon-isik': [`${SEK('ekKoleksiyon')};setTimeout(()=>{document.querySelector('#kolSekmeler [data-kol="karakter"]').click();document.querySelector('#kolIzgara [data-kol-id="kr-bocek"]').click()},300)`, 1500], 'yarisma': [SEK('ekYarisma'), 1200], 'yarisma-tablo': [`${TABLO()};${SEK('ekYarisma')}`, 1300], 'profil': [SEK('ekProfil'), 1200],
  'ayarlar': [TIK('ayarBtn'), 900], 'istatistik': [`${SEK('ekProfil')};${TIK('istatBtn')}`, 900], 'gorevler': [TIK('anaGorevBtn'), 900], 'sezon': [`KuyuScreens.passSayfa()`, 1100], 'harita': [TIK('bolumHap'), 1500, { sahne: 1 }], 'bolumler': ['KuyuScreens.levels(true)', 900, { kisa: 1 }],
  'p-bolum': [`${TIK('bolumHap')};setTimeout(()=>{document.querySelector('#hrDuvar [aria-current="step"]').click()},900)`, 2400],
  'p-gunluk-giris': [`delete KuyuGame.save().giris;KuyuGame.persist&&KuyuGame.persist();${TIK('anaGorevBtn')};setTimeout(()=>{(document.getElementById('girisSatirBtn')||document.querySelector('[data-bugun="giris"]')).click()},400)`, 1700],
  'p-bilgi-raf': [`${SEK('ekDolap')};setTimeout(()=>{document.querySelector('[data-bilgi="raf"]').click()},300)`, 1000], 'p-bilgi-kutu': [`${SEK('ekDolap')};setTimeout(()=>{document.querySelector('[data-bilgi="kutu"]').click()},300)`, 1000],
  'p-hak-gunluk': [`KuyuScreens.hak('gunluk')`, 900], 'p-hak-haftalik': [`KuyuScreens.hak('haftalik')`, 900], 'p-video': ['KuyuScreens.video(()=>{},3)', 450], 'p-urun': [`KuyuScreens.dolap(KuyuEkonomi.KATALOG.filter(i=>i.fiyat>300&&KuyuEkonomi.satista(i.id,KuyuGame.tahtalar().haftalik.slice(2)))[0].id)`, 1400],
  'p-kapisma': [`KuyuScreens.kapAc()`, 900], 'p-kap-mod': [`KuyuScreens.kapAc('mod')`, 900], 'p-kap-eksik': [`KuyuScreens.kapAc('eksik')`, 900], 'p-arkadas': [`KuyuScreens.arkadasSayfa('kapArk')`, 900], 'p-kod': [`KuyuScreens.arkadasSayfa('kapKod')`, 900],
  'p-altin': [`${TIK('altinBtn')}`, 900], 'p-sezon-karti': ['KuyuScreens.passKart()', 900], 'p-yedek': [`${TIK('ayarBtn')};${TIK('yedekYukleBtn')}`, 900],
  'p-haber': [TIK('ayarBtn') + `;setTimeout(()=>{${PEN('kuralKatman')}},200)`, 1000, { y2: 1, haber: 1 }], 'yarisma-y2': [SEK('ekYarisma'), 1200, { y2: 1 }],
  'kosu-bolum': [kosu('KuyuGame.startLevel(20)'), 1100, { kosu: 1 }], 'kosu-son-bolum': [kosu('KuyuGame.startLevel(61)'), 1100, { kosu: 1 }], 'kosu-gunluk': [kosu('KuyuGame.startDaily()'), 1100, { kosu: 1 }], 'kosu-haftalik': [kosu('KuyuGame.startWeekly()'), 1100, { kosu: 1 }],
  'kosu-kapisma': [`KuyuGame.startKapisma('yaris',null,null);KuyuDebug.kapFaz('mac');KuyuDebug.kare(40)`, 900, { kosu: 1 }], 'kosu-tirman': [`KuyuGame.startKapisma('tirman',null,null,{deneme:true,ara:false});KuyuDebug.kapFaz('mac');KuyuDebug.kare(40)`, 900, { kosu: 1, y2: 1 }], 'kosu-ders': [`KuyuGame.yarisDers(2);KuyuDebug.kapFaz('mac');KuyuDebug.kare(40)`, 1200, { kosu: 1, y2: 1 }],
  'mac-karti': [`delete KuyuGame.save().seen.makara;KuyuGame.startKapisma('yaris',null,null);KuyuDebug.kapFaz('kart')`, 2600, { kosu: 1, perde: 'kapPerde' }],
  'mac-rovans': [`KuyuGame.save().seen.makara=true;KuyuGame.startKapisma('otuz',null,null,{ara:false});KuyuDebug.kapisma().zam.forEach(clearTimeout)`, 1400, { kosu: 1, perde: 'kapPerde' }],
  'mac-ara': [`KuyuGame.save().seen.makara=true;KuyuGame.startKapisma('yaris',null,null);KuyuDebug.kapFaz('ara');KuyuDebug.kapisma().zam.forEach(clearTimeout)`, 1400, { kosu: 1, perde: 'kapPerde' }], 'mac-oncesi': [`KuyuGame.save().seen.makara=true;KuyuGame.startKapisma('yaris',null,null);KuyuDebug.kapFaz('kart');KuyuDebug.kapisma().zam.forEach(clearTimeout)`, 1400, { kosu: 1, perde: 'kapPerde' }], 'mac-sayim': [`KuyuGame.save().seen.makara=true;KuyuGame.startKapisma('yaris',null,null);KuyuDebug.kapFaz('kart');KuyuDebug.kapFaz('sayim');KuyuDebug.kapisma().zam.forEach(clearTimeout)`, 1400, { kosu: 1, perde: 'kapPerde' }], // perde ölçülecek adımda durdurulur
  'duraklat': [`${kosu('KuyuGame.startLevel(20)')};setTimeout(()=>{${TIK('menuBtn')}},700)`, 1500, { perde: 'duraklat' }],
  'tanitim-karti': [`KuyuGame.startLevel(20);KuyuDebug.tanit('hiz')`, 1100, { perde: 'yeniKatman' }], 'tanitim-iki': [`KuyuGame.startLevel(20);KuyuDebug.tanit(['hiz','cark'])`, 1100, { perde: 'yeniKatman' }],
  'sonme': [`KuyuGame.startLevel(40);KuyuDebug.sonmeGoster('bos')`, 1000, { perde: 'sonmeKatman' }]
};
function TABLO() { return `(()=>{const O=KuyuOnline;O.acik=()=>true;O.gonder=()=>Promise.resolve();O.kimlik=()=>'ben';const L=[];for(let i=1;i<=24;i++)L.push({sira:i,ad:i%5===0?'WWWWMMMMWWWWMMMM':'Oyuncu '+i,puan:998765-i*1371,metre:987,ben:i===7});O.tablo=()=>Promise.resolve(L);O.ozet=()=>({sira:7,toplam:1284,liste:L})})()`; }

// ---------- sayfada ölçüm ----------
// Dönen: L ihlaller [tür, öğe, ölçü], Y yazılar (karşıtlık için: mürekkep kutusu, renk, saydamlık, boy, kalınlık)
const OLC = `(o=>{const L=[],W=innerWidth,H=innerHeight,cs=x=>getComputedStyle(x),P=x=>x.textContent.replace(/\\s+/g,' ').trim().slice(0,26);
 const ek=(t,x,m)=>{if(x&&x.id==='selamAd'&&/nokta|taşma|kesik|dışı/.test(t))return; // ana ekranda uzun ad bilerek kısalır, "+" ve sayılar kısalmaz
  const a=typeof x==='string'?x:P(x)||x.id||x.className;L.push([t,a,m])};
 const pen=[...document.querySelectorAll('.katman-ust:not([hidden]):not(.kapaniyor),#yeniKatman:not([hidden])')].pop();
 let K=o.perde&&${"document.getElementById(o.perde)"}?[document.getElementById(o.perde)]:pen?[pen]:!oyunEkrani.hidden&&!document.getElementById('katman').hidden?[document.getElementById('kart')]:!oyunEkrani.hidden?[oyunEkrani]:[...document.querySelectorAll('.ekran:not([hidden])'),altMenu];
 if(o.once)document.getElementById('bildirim').hidden=true;K=K.filter(k=>k&&!k.hidden);
 const st=document.createElement('style');
 const alfa=c=>{const m=/rgba?\\(([^)]+)\\)/.exec(c);if(!m)return 1;const p=m[1].split(/[ ,\\/]+/);return p.length>3?+p[3]:1};
 const opak=x=>{let a=1;for(let e=x;e&&e!==document.documentElement;e=e.parentElement)a*=+cs(e).opacity;return a};
 const gor=x=>{const r=x.getBoundingClientRect(),c=cs(x);return r.width>1&&r.height>1&&c.visibility!=='hidden'&&opak(x)>.05&&(!x.checkVisibility||x.checkVisibility())};
 const dolu=x=>{const c=cs(x);if(/^(CANVAS|SVG|PATH|USE)$/i.test(x.tagName)||opak(x)<.5)return false;if(x.tagName==='IMG')return true;if(alfa(c.backgroundColor)>=.6)return true;const b=c.backgroundImage;if(b==='none')return false;if(/url\\(/.test(b))return false;const A=(b.match(/rgba?\\([^)]+\\)/g)||[]).map(alfa);return A.length>0&&Math.min(...A)>=.6};
 const D=[];K.forEach(k=>k.querySelectorAll('button,a[href],input:not([type=hidden]),textarea,[role=button],[role=tab]').forEach(b=>{if(!gor(b)||b.closest('.sr')||b.disabled)return;const r=b.getBoundingClientRect();if(r.top<0||r.bottom>H)return;if(r.width>=${43.5}&&r.height>=${43.5})return;
  const cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2,v=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&(e===b||b.contains(e))};const gx=Math.max(r.width/2,21.5),gy=Math.max(r.height/2,21.5);
  if(!v(cx,cy)||!v(cx,r.top+2)||!v(cx,r.bottom-2))return;if(v(cx-Math.min(gx,21.5),cy)&&v(cx+Math.min(gx,21.5),cy)&&v(cx,cy-Math.min(gy,21.5))&&v(cx,cy+Math.min(gy,21.5)))return;if([-21.5,21.5].some(q=>{for(let e=document.elementFromPoint(cx,cy+q);e;e=e.parentElement)if(/(sticky|fixed)/.test(cs(e).position)&&!e.contains(b))return true;return false}))return; /* kayarken çubuğun altına giren alan */D.push(b);ek('dokunma',P(b)||b.getAttribute('aria-label')||b.id,Math.round(r.width)+'×'+Math.round(r.height))}));
 st.textContent='*,*::before,*::after{pointer-events:auto!important}';document.head.appendChild(st);
 const kay=(x,y)=>{for(let e=x.parentElement;e;e=e.parentElement){const c=cs(e);if((y?/(auto|scroll)/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+1:/(auto|scroll)/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+1))return e}return null};
 const yapis=(x,dis)=>{for(let e=x;e&&e!==document.body;e=e.parentElement){if(e.contains(dis))return null;if(/(sticky|fixed)/.test(cs(e).position))return e}return null}; // dış öğeyi içermeyen yapışık üst öğe: kayan içerik bunun altından geçer
 const orten=(x,px,py)=>{for(const e of document.elementsFromPoint(px,py)){if(e===x||x.contains(e)||e.contains(x))return null;let a=e;while(a&&!a.contains(x)){if(dolu(a))return a;a=a.parentElement}}return null};
 const CUBUK=K.flatMap(k=>[k,...k.querySelectorAll('*')]).filter(x=>/(sticky|fixed)/.test(cs(x).position)&&x.clientHeight<H*.35&&x.clientHeight>20&&x.clientWidth>W*.5&&gor(x)).map(x=>[x,x.getBoundingClientRect()]); // yapışık çubuğun altından geçen yazının karşıtlığı ölçülmez
 const Y=[];K.forEach(k=>{const hep=k.childNodes.length&&k.id==='bildirim'?[k,...k.querySelectorAll('*')]:k.querySelectorAll('*');hep.forEach(x=>{if(x.closest('svg,canvas,.sr,script,style')||!gor(x))return;const c=cs(x),f=parseFloat(c.fontSize),lh=parseFloat(c.lineHeight)||f*1.2;
  for(const d of x.childNodes){if(d.nodeType!==3||!d.data.trim())continue;const a=document.createRange();a.selectNodeContents(d);const R=[...a.getClientRects()].filter(r=>r.width>1.5);if(!R.length)continue;
   if(f<${ESIK.boy}-.01&&!(o.kosu&&f>=${ESIK.miniBoy}))ek('boy',x,f+' px');
   if(o.olcek&&![12,13,15,17,20,24,28,32].includes(f))ek('ölçek dışı boy',x,f+' px');
   if(new Set(R.map(r=>Math.round(r.top))).size>1&&lh/f<${ESIK.satir})ek('satır',x,(lh/f).toFixed(2));
   if(c.textOverflow==='ellipsis'&&x.scrollWidth>x.clientWidth+1)ek('üç nokta',x,x.scrollWidth+'>'+x.clientWidth);
   const op=opak(x),pasif=!!x.closest(':disabled,.oz-kilit,.kilitli,[aria-disabled=true]');
   for(const r of R){const m=(r.top+r.bottom)/2;let t=m-f*.36,b=m+f*.36,l=r.left,g=r.right;const t0=t,b0=b,l0=l,g0=g;
    let kes=null,abs=false,kap=null;for(let e=x;e&&e!==document.body;e=e.parentElement){const q=cs(e),z=e.getBoundingClientRect();
      if(e!==x||q.display!=='inline'){const kx=/(hidden|clip|auto|scroll)/.test(q.overflowX),ky=/(hidden|clip|auto|scroll)/.test(q.overflowY);
       if(kx){if((l<z.left-1||g>z.right+1)&&!(/(auto|scroll)/.test(q.overflowX)&&e.scrollWidth>e.clientWidth+1)&&!kay(x,false)&&q.textOverflow!=='ellipsis')kes=kes||e;l=Math.max(l,z.left);g=Math.min(g,z.right)}
       if(ky){if((t<z.top-2||b>z.bottom+2)&&!(/(auto|scroll)/.test(q.overflowY)&&e.scrollHeight>e.clientHeight+1)&&!kay(x,true))kes=kes||e;t=Math.max(t,z.top);b=Math.min(b,z.bottom)}}
      if(!kap&&e.classList.contains('ekran')||/(auto|scroll)/.test(q.overflowY+q.overflowX)&&!kap)kap=e;if(!kap&&!abs&&q.display!=='inline'&&(alfa(q.backgroundColor)>.25||parseFloat(q.borderTopWidth)>0&&alfa(q.borderTopColor)>.1)){kap=e;if(l0<z.left-1||g0>z.right+1||t0<z.top-1||b0>z.bottom+1)ek('taşma',x,'kap '+(e.id||e.className.toString().split(' ')[0])+' '+Math.round(Math.max(z.left-l0,g0-z.right,z.top-t0,b0-z.bottom))+' px')}
      if(q.position==='absolute'||q.position==='fixed')abs=true}
    if(kes)ek('kesik',x,'');if(g-l<2||b-t<2)continue;
    if((l0<-.5||g0>W+.5)&&!kay(x,false))ek('ekran dışı',x,Math.round(l0)+'…'+Math.round(g0));if(b>H+1&&t<H&&!kay(x,true)&&!o.kosu)ek('ekran dışı',x,'alt');
    t=Math.max(0,t);b=Math.min(H,b);l=Math.max(0,l);g=Math.min(W,g);if(b-t<f*.3||g-l<2)continue;
    const my=(t+b)/2;let o1=0,kim=null;const N=5;for(let i=0;i<N;i++){const e=orten(x,l+(g-l)*(i+.5)/N,my);if(e){o1++;kim=e}}
    if(o1){const s=kay(x,true)||kay(x,false);if(!(s&&(!s.contains(kim)||yapis(kim,x))))ek('örtülü',x,(kim.id||kim.className.toString().split(' ')[0])+' '+o1+'/'+N);continue}
    const renk=c.webkitTextFillColor||c.color;if(c.webkitBackgroundClip==='text')continue;
    Y.push({ort:!!o.perde&&!!pen&&!document.getElementById(o.perde).contains(pen)&&!pen.contains(x)||CUBUK.some(([e,q])=>!e.contains(x)&&t<q.bottom&&b>q.top&&l<q.right&&g>q.left)||[t+2,b-2].some(yy=>[.1,.5,.9].some(q=>!!orten(x,l+(g-l)*q,yy))),s:P(x)||'?',l,r:g,t,b,f,k:+c.fontWeight||400,renk,op,pasif,d:Y.d=(Y.d||0),n:0,x,dn:d})}}})});
 for(let i=0;i<Y.length;i++)for(let j=i+1;j<Y.length;j++){const p=Y[i],q=Y[j];if(p.dn===q.dn||yapis(p.x,q.x)||yapis(q.x,p.x))continue;const ox=Math.min(p.r,q.r)-Math.max(p.l,q.l),oy=Math.min(p.b,q.b)-Math.max(p.t,q.t);if(ox>1&&oy>1)ek('binme',p.s+' / '+q.s,Math.round(ox)+'×'+Math.round(oy)+' px')}
 st.textContent='*,*::before,*::after{transition:none!important}*{color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-text-stroke-color:transparent!important;caret-color:transparent!important}';st.id='olcGizle';
 return JSON.stringify({L,Y:Y.map(p=>({ort:p.ort,s:p.s,l:p.l,r:p.r,t:p.t,b:p.b,f:p.f,k:p.k,renk:p.renk,op:p.op,pasif:p.pasif})),W,H})})`;
// Görev 98: ürün kartı. Çizimin mürekkep sınırı kutunun kenarına 6 px'ten çok yaklaşmaz, nadirlik ve indirim etiketine değmez; bütün tür sekmeleri gezilir
// kol: aynı ölçüt Koleksiyon ızgarasında; kilit, tik ve nadirlik işareti resme değmez, en üstte tam sıra durur, seçilen kart bütünüyle görünür
const KARTRES = kol => `(async()=>{const L=[],bek=n=>new Promise(r=>setTimeout(r,n)),kol=${!!kol},A=kol?'kol':'mtur',Q=kol?'#kolSekmeler':'#m3Ic',R0=kol?'#kolIzgara':'#m3Ic';let n=0;for(const t of [...document.querySelectorAll(Q+' [data-'+A+']')].map(b=>b.dataset[A])){
 document.querySelector(Q+' [data-'+A+'="'+t+'"]').click();await bek(120);
 for(const c of document.querySelectorAll(R0+' canvas[data-res]')){if(!c.dataset.px){c.scrollIntoView({block:'center'});for(let i=0;i<40&&!c.dataset.px;i++)await bek(30)}const R=c.getBoundingClientRect(),w=c.width,h=c.height,D=c.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>110){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  n++;const k=R.width/w,q=R.height/h,I={l:R.left+x0*k,r:R.left+(x1+1)*k,t:R.top+y0*q,b:R.top+(y1+1)*q},pay=Math.min(I.l-R.left,R.right-I.r,I.t-R.top,R.bottom-I.b);if(x1<0||pay<6)L.push(['kart resmi',c.dataset.res,x1<0?'boş':'pay '+pay.toFixed(1)+' px']);
  c.closest('button').querySelectorAll('.nd,.m3-serit,.m3-ad,.k3-ad,.k3-nd,.k3-isaret,.k3-neden').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&Math.min(r.right,I.r)-Math.max(r.left,I.l)>.5&&Math.min(r.bottom,I.b)-Math.max(r.top,I.t)>.5)L.push(['etiket resme biniyor',c.dataset.res,e.className])})}
  if(kol){const g=document.querySelector('#kolIzgara'),G=()=>g.getBoundingClientRect(),K=()=>[...g.querySelectorAll('.k3-kart')],ust=()=>K().find(k=>k.getBoundingClientRect().bottom>G().top+8);
   for(const i of [K().length-1,0,Math.floor(K().length/2)]){K()[i].click();for(let y=-1,k=0;k<40&&y!==g.scrollTop;k++){y=g.scrollTop;await bek(60)}const s=g.querySelector('[aria-selected=true]').getBoundingClientRect(),q=G(),u=ust().getBoundingClientRect();
    if(s.top<q.top-1||s.bottom>q.bottom+1)L.push(['seçilen kart görünmüyor',t,i+': '+Math.round(s.top-q.top)+'…'+Math.round(q.bottom-s.bottom)]);if(u.top<q.top-1)L.push(['üst sıra yarım',t,Math.round(u.top-q.top)+' px'])}
   g.scrollTop=1e5;await bek(200);const u=ust().getBoundingClientRect();if(u.top<G().top-1)L.push(['üst sıra yarım',t,'en altta '+Math.round(u.top-G().top)+' px'])}}
 if(kol){const r=document.querySelector('#k3Cira').getBoundingClientRect().width/2.6,c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d'),V=KuyuEkonomi.VARSAYILAN;KuyuGame.kahramanCiz(x,200,200,r,.6,KuyuGame.gorunumIle(Object.assign({},V)),{x:.6,y:-.6});const D=x.getImageData(0,0,400,400).data;let a=400,b=0;for(let i=3;i<D.length;i+=4)if(D[i]>180){const y=(i>>2)/400|0;a=Math.min(a,y);b=Math.max(b,y)}if(b-a+1<96)L.push(['önizleme küçük','sade karakter',(b-a+1)+' px (r '+r.toFixed(0)+')'])}
 document.querySelector(Q+' [data-'+A+']').click();return JSON.stringify({n,L})})()`;
const GERI = `document.getElementById('olcGizle')&&document.getElementById('olcGizle').remove();1`;

// ---------- PNG çözücü (8 bit RGB/RGBA) ve karşıtlık ----------
function png(b) {
  let p = 8, w = 0, h = 0, ct = 0; const D = [];
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (t === 'IDAT') D.push(d); p += n + 12; }
  const z = zlib.inflateSync(Buffer.concat(D)), bp = ct === 6 ? 4 : 3, s = w * bp, o = Buffer.alloc(s * h);
  for (let y = 0; y < h; y++) { const f = z[y * (s + 1)], q = y * (s + 1) + 1, u = y * s; for (let i = 0; i < s; i++) { const a = i >= bp ? o[u + i - bp] : 0, c = y ? o[u - s + i] : 0, e = y && i >= bp ? o[u - s + i - bp] : 0; let v = z[q + i];
    if (f === 1) v += a; else if (f === 2) v += c; else if (f === 3) v += (a + c) >> 1; else if (f === 4) { const r = a + c - e, x = Math.abs(r - a), yy = Math.abs(r - c), t = Math.abs(r - e); v += x <= yy && x <= t ? a : yy <= t ? c : e; } o[u + i] = v & 255; } }
  return { w, h, bp, o };
}
const LIN = Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
const isik = (r, g, b) => 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b];
// yazının kutusundaki en kötü %5'lik zemin: tek bir pikselin gürültüsü sayılmaz
function karsitlik(im, y) {
  const m = /rgba?\(([^)]+)\)/.exec(y.renk); if (!m) return null; const R = m[1].split(/[ ,/]+/).map(Number), a = (R.length > 3 ? R[3] : 1) * y.op, V = [];
  for (let j = Math.floor(y.t); j < Math.ceil(y.b) && j < im.h; j++) for (let i = Math.floor(y.l); i < Math.ceil(y.r) && i < im.w; i++) { const p = (j * im.w + i) * im.bp, c = [im.o[p], im.o[p + 1], im.o[p + 2]], k = c.map((v, n) => Math.round(v + (R[n] - v) * a)), A = isik(...c), B = isik(...k); V.push((Math.max(A, B) + .05) / (Math.min(A, B) + .05)); }
  if (!V.length) return null; V.sort((p, q) => p - q); return V[Math.floor(V.length * .05)];
}
const esikNe = y => y.pasif ? ESIK.pasif : y.f >= 24 || y.f >= 18.66 && y.k >= 700 ? ESIK.baslik : ESIK.govde;
// kodun boş değeri ekrana yazılmasın: görünen metinde ve ekran okuyucu etiketinde undefined, NaN, null, [object …]
const BOZUK = `(()=>{const L=[],R=/undefined|\\bNaN\\b|\\bnull\\b|\\[object /,W=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
 for(let n;n=W.nextNode();){const t=n.nodeType===3,x=t?n.parentElement:n;if(x.closest('script,style')||!x.getClientRects().length)continue;const m=t?n.data:n.getAttribute('aria-label')||'';if(R.test(m))L.push(['bozuk metin',(x.id||x.className||x.tagName)+'',m.trim().slice(0,40)])}return JSON.stringify(L)})()`;
// bir ekranın o anki hâli: ihlaller [tür, öğe, ölçü]
async function olcBir(e, S, o) {
  if (o && o.once) await e(`document.getElementById('olcBild')||document.head.insertAdjacentHTML('beforeend','<style id="olcBild">#bildirim{display:none!important}</style>');1`); // ölçüm arasında gelen bildirim yazıyı örtmesin; bildirimlerin kendi bölümü var
  const r = JSON.parse(await e(`${OLC}(${JSON.stringify(o || {})})`)); await new Promise(z => setTimeout(z, 60));
  const al = async () => png(Buffer.from((await S('Page.captureScreenshot', { format: 'png' })).data, 'base64')), im = await al(); let gz = null;
  for (const y of r.Y) if (!y.ort) { const s = esikNe(y); let k = karsitlik(im, y);
    if (k != null && k < s - .05) { if (!gz) { await e(`document.getElementById('olcGizle').textContent+='*{text-shadow:none!important}';1`); await new Promise(z => setTimeout(z, 60)); gz = await al(); } k = Math.max(k, karsitlik(gz, y)); } // koyu yazının koyu gölgesi zemin sayılmaz
    if (k != null && k < s - .05) r.L.push([y.pasif ? 'karşıtlık (kilitli)' : 'karşıtlık', y.s, k.toFixed(1) + ' < ' + s + ' · ' + y.f + ' px']); }
  await e(GERI); r.L.push(...JSON.parse(await e(BOZUK)));
  const g = new Set(); return r.L.filter(x => { const a = x.join('|'); if (g.has(a)) return false; g.add(a); return true; });
}
// Karşıtlık bir anlık görüntüden okunur: bilgisayar yavaşken kart daha açılırken yakalanabilir. Eksik çıkarsa 0,7 sn sonra bütün ölçüm bir kez daha
// yapılır; süren eksik hatadır, geçen eksik "geçici" diye yazılır (saklanmaz)
async function olc(e, S, o) {
  const K = x => /^karşıtlık/.test(x[0]), A = await olcBir(e, S, o); if (!A.some(K)) return A;
  await new Promise(z => setTimeout(z, 700)); const B = await olcBir(e, S, o), surer = new Set(B.filter(K).map(x => x[1]));
  for (const x of A) if (K(x) && !surer.has(x[1])) console.log('  geçici ' + x.join(' · '));
  return A.filter(x => !K(x)).concat(B.filter(K));
}
// ---------- bildirimler: aynı anda gelebilenlerin hepsi birlikte tetiklenir ----------
// Yağmur: görev, madalya, sezon kademesi, rekor, ışık, kademeli açılış, çevrimdışı, ad bildirimi sonucu; üstüne Hikâye kartı ve pencereler
const YAGMUR = ['Görev tamam: 3 bölümde ustalık · +40 ateşböceği', 'Kuyu biraz daha aydınlandı · Işık 12/20', 'Yeni açıldı: Yarışma · Günlük ve Haftalık Kuyu', 'Geçen hafta Altın ligindeydin · +120 ateşböceği', 'Bağlantı yok. Puanın bağlantı gelince gönderilecek.', 'Bildirimin alındı. Adı inceleyeceğiz.'];
const YAGDIR = `(()=>{window.__gor=new Set();new MutationObserver(()=>{const b=document.getElementById('bildirim');if(!b.hidden)__gor.add(b.textContent)}).observe(document.getElementById('bildirim'),{attributes:true,childList:true,characterData:true,subtree:true});${JSON.stringify(YAGMUR)}.forEach((m,i)=>KuyuScreens.toast(m,900,i%2?'':'bekle'));KuyuScreens.hikaye('Bekçinin notu','Fener sönse de yol bitmez; ışığı taşıyan bilir.',3000)})()`;
const NOT = `document.getElementById('denemeNot').hidden=false;window.dispatchEvent(new Event('resize'))`;
const GORULDU = `'ff hiz ahsap kutu kapi yay gecit sarkac firlat zincir kor cark akinti yuzen makara guc_kalkan guc_fener guc_kanat su bolgeSu bosBirak kayma akis'.split(' ').forEach(k=>{KuyuGame.save().seen[k]=true})`; // koşu başı kartı çıkmasın
const BILDIRIM = {
  'ana': ['1', 500], 'ana-not': [NOT, 600], 'ana-pencere': [`delete KuyuGame.save().giris;${'setTimeout'}(()=>KuyuScreens.pencere.ac('girisKatman'),900)`, 100], 'market': [SEK('ekDolap'), 1200], 'koleksiyon': [SEK('ekKoleksiyon'), 1200], 'yarisma': [SEK('ekYarisma'), 1000], 'profil': [SEK('ekProfil'), 1000], 'profil-not': [`${SEK('ekProfil')};${NOT}`, 1000], 'sezon': ['KuyuScreens.passSayfa()', 1000], 'gorevler': [TIK('anaGorevBtn'), 900],
  'kart-bolum': [`KuyuGame.startLevel(20);setTimeout(()=>{const s=KuyuDebug.state().sim;s.fireflies.forEach(f=>{f.got=true});Object.assign(s,{misses:0,tam:3,maxSpeed:620,t:31.4,maxCombo:30,shots:2});KuyuDebug.sonuc()},700)`, 3200], 'kart-gunluk': [`KuyuGame.startDaily();setTimeout(()=>{const s=KuyuDebug.state().sim;s.topY=s.startY-9000;s.maxCombo=9;KuyuDebug.sonuc()},700)`, 3200],
  'kosu': [`KuyuGame.startLevel(20);KuyuDebug.kare(30)`, 900], 'kosu-gunluk': ['KuyuGame.startDaily();KuyuDebug.kare(30)', 900], 'kosu-etiket': [`${GORULDU};KuyuGame.startLevel(20);KuyuDebug.kare(30);KuyuDebug.etiket('kor',true)`, 700]
};
// Bir an: görünen bildirimler birbirine, ana düğmeye, üst panele ve alt sekmeye değiyor mu. Pencere açıkken arkasındakiler sayılmaz
const AN = `(()=>{const g=x=>{if(!x||x.hidden)return null;const r=x.getBoundingClientRect(),c=getComputedStyle(x);let o=1;for(let e=x;e&&e.nodeType===1;e=e.parentElement){if(e.hidden)return null;o*=+getComputedStyle(e).opacity}return r.width>2&&r.height>2&&c.visibility!=='hidden'&&o>.3?r:null},q=s=>document.querySelector(s);
 const pen=[...document.querySelectorAll('.katman-ust:not([hidden]):not(.kapaniyor),#yeniKatman:not([hidden])')].pop();
 const B=[['bildirim',q('#bildirim')],['Hikâye kartı',q('#hikayeKart')],['deneme notu',q('#denemeNot')],['asılı etiket',q('#ogEtiket')],['sönme hatırlatması',q('#skHatir')],['Yeni: Kapışma',q('#kapYeni')]].filter(a=>!pen||a[0]==='bildirim').map(a=>[a[0],g(a[1])]).filter(a=>a[1]); // pencere ötekilerin üstünde, perdeli
 const P=(pen?[['pencere düğmesi',pen.querySelector('button.ana:not([hidden])')],['pencere başlığı',pen.querySelector('h2')]]:[['OYNA',q('#ekAna:not([hidden]) #dokunBtn')],['cüzdan satırı',q('#ekAna:not([hidden]) .ana-ust')],['sayfa başlığı',q('.sayfa-ekran:not([hidden]) .sayfa-ust')],['alt sekme',q('#altMenu')],['kart ana düğmesi',q('#katman:not([hidden]) #kart button.ana')],['kart başlığı',q('#katman:not([hidden]) #kart h2')],['koşu paneli',q('#katman').hidden&&q('#oyunEkrani:not([hidden]) .serit')]]).map(a=>[a[0],g(a[1])]).filter(a=>a[1]);
 const L=[],k=(a,b)=>{const x=Math.min(a[1].right,b[1].right)-Math.max(a[1].left,b[1].left),y=Math.min(a[1].bottom,b[1].bottom)-Math.max(a[1].top,b[1].top);if(x>1&&y>1)L.push([a[0]+' / '+b[0],Math.round(x)+'×'+Math.round(y)+' px'])};
 for(let i=0;i<B.length;i++){for(let j=i+1;j<B.length;j++)k(B[i],B[j]);P.forEach(p=>k(B[i],p));const r=B[i][1];if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)L.push([B[i][0]+' ekran dışı',Math.round(r.left)+','+Math.round(r.top)])}
 return JSON.stringify({L,var:B.map(b=>b[0]),pen:pen?pen.id:''})})()`;
// Koşu içi mini yazılar tuvalde çizilir: fillText dinlenir, aynı karedekiler birbirine ve üst panele değmesin
const MINI_KUR = `(()=>{if(window.__mini)return;window.__mini=[];const F=CanvasRenderingContext2D.prototype.strokeText;CanvasRenderingContext2D.prototype.strokeText=function(t,x,y){if(this.canvas.id==='oyun'&&this.globalAlpha>.35&&/^800 /.test(this.font)&&this.lineWidth===3&&this.textAlign==='center'){const m=this.getTransform(),s=parseFloat(this.font.slice(4)),w=this.measureText(t).width/2,d=this.canvas.width/this.canvas.getBoundingClientRect().width,X=(m.a*x+m.e)/d,Y=(m.d*y+m.f)/d,k=m.a/d;__mini.push({t,l:X-w*k,r:X+w*k,u:Y-s*.36*k,b:Y+s*.36*k,s:s*k})}return F.apply(this,arguments)}})()`;
const MINI = [ // aynı anda doğabilen olaylar
  ['akış + zincir + ustalık', `[{type:'combo',combo:5,x:X,y:Y},{type:'zincirAdim',n:1,x:X,y:Y}]`], ['TAM + akış', `[{type:'tam',seri:3,x:X,y:Y},{type:'combo',combo:9,x:X,y:Y}]`],
  ['hepsi birden', `[{type:'fener',x:X,y:Y},{type:'combo',combo:5,x:X,y:Y},{type:'tam',seri:3,x:X,y:Y},{type:'zincirAdim',n:1,x:X,y:Y},{type:'erken',x:X,y:Y},{type:'missShot'},{type:'slip'}]`],
  ['akış bitti + erken', `[{type:'comboBreak',combo:4,why:'yavaş',x:X,y:Y},{type:'erken',x:X,y:Y}]`], ['fener + zincir', `[{type:'fener',x:X,y:Y},{type:'zincirAdim',n:2,x:X,y:Y}]`]];
const miniAn = (ol, ust) => `(()=>{const D=KuyuDebug.state(),s=D.sim,X=${ust ? 'innerWidth/2/D.K' : 's.p.x'},Y=${ust ? '(D.cam*1)+(document.querySelector(".serit").getBoundingClientRect().bottom-10)/D.K' : 's.p.y-40'};s.combo=5;try{s.events=(${ol});}catch(e){}__mini.length=0;KuyuDebug.kare(0,performance.now()+1);const M=__mini.slice(),L=[],p=document.querySelector('.serit').getBoundingClientRect(),C=[...document.querySelectorAll('.serit .bilgi,.serit .puan:not([hidden]),.serit button,.serit small:not([hidden]),#hikayeKart:not([hidden])')].map(e=>e.getBoundingClientRect());
 const c=(a,l,r,u,b)=>Math.min(a.r,r)-Math.max(a.l,l)>1&&Math.min(a.b,b)-Math.max(a.u,u)>1;M.forEach((a,i)=>{M.slice(i+1).forEach(b=>{if(a.t!==b.t&&c(a,b.l,b.r,b.u,b.b))L.push([a.t+' / '+b.t,Math.round(Math.min(a.b,b.b)-Math.max(a.u,b.u))+' px'])});C.forEach(q=>{if(c(a,q.left,q.right,q.top,q.bottom))L.push([a.t+' / koşu paneli',''])});if(a.l<-1||a.r>innerWidth+1)L.push([a.t+' ekran dışı','']);if(a.s<${ESIK.miniBoy}-.05)L.push([a.t+' boy',a.s.toFixed(1)+' px'])});if(new Set(M.map(a=>a.t)).size>1)L.push(['aynı anda '+M.length+' yazı',M.map(a=>a.t).join(' + ')]);return JSON.stringify({L,n:M.length})})()`;
// v0.99.201: aynı anda en çok bir mini yazı. Üç saniyelik yoğun akış: her 7 karede bir olay; gösterilen yazı sayısı her karede sayılır.
// Öncelik: akışla aynı karedeki "erken!" çıkmaz, "el kaydı!" akışın yerini hemen alır
const miniDizi = `(()=>{const s=KuyuDebug.state().sim,X=s.p.x,Y=s.p.y-40,O=[{type:'combo',combo:4,x:X,y:Y},{type:'tam',seri:1,x:X,y:Y},{type:'zincirAdim',n:1,x:X,y:Y},{type:'erken',x:X,y:Y},{type:'missShot'},{type:'comboBreak',combo:4,why:'yavaş',x:X,y:Y},{type:'slip'}];let cok=0,n=0;const kare=(...e)=>{s.combo=5;s.events=e;__mini.length=0;KuyuDebug.kare(0,performance.now()+1);const m=[...new Set(__mini.map(a=>a.t))];cok=Math.max(cok,m.length);n+=m.length>0;return m};
 for(let i=0;i<180;i++)i%7?kare():kare(O[(i/7*3)%7|0]);const ara=n;for(let i=0;i<70;i++)kare();const bos=kare().length;const a=kare(O[0],O[3]).join();kare();const b=kare(O[6]).join();return JSON.stringify({cok,n:ara,bos,a,b})})()`;
// Açık bildirimin tam üstünde doğan yazı ona binmez (Fener'de altta, Askıda'da üstte durur). Önce eski yazılar söndürülür: ileri saatle çizilen
// kareler gerçek döngüde bir kez eksi süre verir, sönen yazının ömrü uzar ve ölçüme karışırdı (28/12)
const miniBildirim = `(async()=>{const b=document.getElementById('bildirim');b.textContent='Deneme bildirimi';b.classList.remove('cik');b.hidden=false;await new Promise(r=>setTimeout(r,700));for(let i=0;i<150;i++)KuyuDebug.kare(0,performance.now()+1);const D=KuyuDebug.state(),s=D.sim,r=b.getBoundingClientRect(),X=(r.left+r.right)/2/D.K,Y=D.cam+(r.top+r.bottom)/2/D.K+16;s.combo=5;s.events=[{type:'combo',combo:5,x:X,y:Y}];__mini.length=0;KuyuDebug.kare(0,performance.now()+1);const q=b.getBoundingClientRect(),L=__mini.filter(a=>Math.min(a.r,q.right)-Math.max(a.l,q.left)>1&&Math.min(a.b,q.bottom)-Math.max(a.u,q.top)>1).map(a=>a.t);const n=__mini.length,yeni=__mini.length>0&&__mini.every(a=>/x5/.test(a.t));b.hidden=true;return JSON.stringify({n,yeni,h:Math.round(q.height),yer:Math.round(q.top),L})})()`;
module.exports = { miniBildirim, miniDizi, KARTRES, BOZUK, GORULDU, BILDIRIM, YAGMUR, YAGDIR, AN, MINI, MINI_KUR, miniAn, ESIK, EKRAN, TABLO, olc, png, karsitlik, T };
