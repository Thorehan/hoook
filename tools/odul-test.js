/* Yarışla kazanılan ödüller testi (v0.99.118, Görev 45; js/odul.js, docs/yaris.md → "Yarışla kazanılan ödüller").
   node tools/odul-test.js
   1) kurallar: koşullar ve sayılar, yalnız canlı maç sayılır, sunucu enIyi olmadan sezon kostümü yok
   2) kayıt: yalnız save.yaris.kazan değişir; save.dolap, save.cuzdan ve save.kolGor bayt bayt aynı
   3) kapalıyken: katalog, Koleksiyon ve Market çıktısı ödül dosyaları hiç yüklenmemiş sayfayla bayt bayt aynı; açıkken ekranlar hatasız çizilir
   4) her metnin İngilizcesi var */
process.env.YARIS = '2';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), kok = path.join(__dirname, '..');
const O = require('../js/odul.js'), E = require('../js/ekonomi.js'), R = require('../js/rank.js');
let bad = 0, say = 0; const ok = (c, m) => { say++; if (!c) { bad++; if (bad <= 25) console.log('HATA:', m); } }, J = JSON.stringify;
const yeni = () => { const s = { best: {} }; E.ensure(s); return s; };
const mac = o => Object.assign({ canli: true, kazandi: false, neden: 'tepe', bitti: true, sure: 60, donus: 2, seri: 0 }, o);
const rank = o => Object.assign({ sezon: '2026-12', puan: 0, mac: 1, galibiyet: 0, yenilgi: 1, berabere: 0, enIyi: 0 }, o);
const A = O.AYAR;

// ---------- 1. kurallar ----------
O.ay = () => '2026-12'; // vitrin takvimi testte sabit
ok(J(A) === J({ galip: 10, seri: 3, temiz: 1, hizliSn: 40, izMac: 25, izKademe: 1, sezonMac: 1 }), 'koşul sayıları görevdeki gibi: ' + J(A));
{ // a: 10 canlı galibiyet (rakip çıksa da galibiyet)
  const s = yeni(); let L = [];
  for (let i = 0; i < 9; i++) L = L.concat(O.macYaz(s, mac({ kazandi: true, neden: i % 2 ? 'terk' : 'tepe' })));
  ok(!O.sahip(s, 'bas-zafer') && L.length === 0, '9 galibiyette bant yok');
  ok(J(O.macYaz(s, mac({ kazandi: true }))) === '["bas-zafer"]' && O.sahip(s, 'bas-zafer'), '10. galibiyette bant'); ok(!O.macYaz(s, mac({ kazandi: true })).length, 'ödül bir kez verilir');
}
{ // b: bir maçta 3 kez üç TAM (maçlar toplanmaz)
  const s = yeni(); O.macYaz(s, mac({ seri: 2 })); O.macYaz(s, mac({ seri: 2 })); ok(!O.sahip(s, 'yuz-vizor'), '2 + 2 fırlatma iki maçta: gözlük yok');
  O.macYaz(s, mac({ seri: 3 })); ok(O.sahip(s, 'yuz-vizor'), 'bir maçta 3: gözlük');
}
{ // c: düşmeden bitirmek; tavanda biten (bitişe varmayan) maç sayılmaz
  const s = yeni(); O.macYaz(s, mac({ donus: 1 })); O.macYaz(s, mac({ donus: 0, bitti: false, neden: 'sure' })); ok(!O.sahip(s, 'atki-ip'), 'düşülen ya da bitirilmeyen maçta ip yok');
  O.macYaz(s, mac({ donus: 0 })); ok(O.sahip(s, 'atki-ip'), 'düşmeden bitirince ip');
}
{ // d: 40 sn altı
  const s = yeni(); O.macYaz(s, mac({ sure: 40 })); O.macYaz(s, mac({ sure: 20, bitti: false, neden: 'sure' })); ok(!O.sahip(s, 'bas-ruzgar'), '40,00 sn ve bitişsiz maç: miğfer yok');
  O.macYaz(s, mac({ sure: 39.99 })); ok(O.sahip(s, 'bas-ruzgar'), '39,99 sn: miğfer');
}
{ // b–d yalnız biten maçta; kaybedilen kopma hiç sayılmaz
  const s = yeni(); O.macYaz(s, mac({ kazandi: true, neden: 'kopma', seri: 5, donus: 0, sure: 30 })); const K = O.oku(s);
  ok(K.galip === 1 && K.mac === 1 && !K.enSeri && !K.temiz && K.hizli == null && !K.sahip.length, 'rakibi kopan maç: yalnız galibiyet'); O.macYaz(s, mac({ neden: 'terk', seri: 5 })); ok(O.oku(s).mac === 1, 'çıkılan maç sayılmaz');
  O.macYaz(s, mac({ neden: 'gecersiz', seri: 5 })); ok(O.oku(s).mac === 1, 'geçersiz maç sayılmaz');
}
{ // yalnız canlı maç
  const s = yeni(), once = J(s);
  for (const c of [false, undefined, null, 1, 'true']) for (let i = 0; i < 30; i++) O.macYaz(s, mac({ canli: c, kazandi: true, seri: 9, donus: 0, sure: 20 }));
  ok(J(s) === once, 'bot ya da kayıtlı koşu maçı hiçbir şey yazmaz');
}
{ // kombo izleri
  const s = yeni(); for (let i = 0; i < 24; i++) O.macYaz(s, mac()); ok(!O.sahip(s, 'kombo-koz'), '24 maç: köz yok'); O.macYaz(s, mac()); ok(O.sahip(s, 'kombo-koz'), '25 maç: köz');
  ok(!O.rankYaz(s, rank({ puan: 299 })).length && !O.sahip(s, 'kombo-serit'), '299 puan: şerit yok'); ok(J(O.rankYaz(s, rank({ puan: 300, enIyi: 1 }))) === '["kombo-serit"]', 'Silver: şerit');
  O.rankYaz(s, rank({ puan: 250, enIyi: 1 })); ok(O.sahip(s, 'kombo-serit'), 'Bronze\'a düşünce şerit kalır'); ok(O.kusanilan(yeni()).kombo === 'kombo-isik', 'varsayılan iz: bugünkü ışık çizgisi');
}
{ // sezon kostümü: yalnız sunucunun enIyi'siyle ve sezon bitince
  const s = yeni(), kisVar = q => O.ESYA.some(i => i.yaris === 'sezon' && O.sahip(q, i.id));
  for (const v of [null, undefined, {}, { sezon: '2027-01' }, rank({ enIyi: undefined }), rank({ enIyi: 'Gold' }), rank({ enIyi: 7 }), rank({ enIyi: -1 }), rank({ enIyi: 2.5 }), rank({ sezon: 'x' }), rank({ puan: undefined })]) ok(!O.rankYaz(s, v).length && !(s.yaris && s.yaris.kazan && s.yaris.kazan.rank), 'eksik ya da bozuk yanıt yazılmaz: ' + J(v));
  for (let i = 0; i < 40; i++) O.macYaz(s, mac({ kazandi: true, seri: 9, donus: 0, sure: 20 })); ok(!kisVar(s), 'maç kazanmak kostüm vermez');
  O.rankYaz(s, rank({ sezon: '2027-01', enIyi: 6, puan: 2600 })); ok(!kisVar(s), 'Aralık yanıtı hiç gelmemişse Ocak yanıtı kostüm vermez');
  for (let k = 0; k < 7; k++) {
    const q = yeni(); O.rankYaz(q, rank({ puan: R.KADEMELER[k].esik === undefined ? 100 : R.KADEMELER[k].esik, enIyi: k })); const V = O.vitrin(q); ok(!kisVar(q) && V.sahip === null && V.aday === Math.max(0, k - 1), R.KADEMELER[k].ad + ': sezon bitmeden yalnız "kazanılacak"');
    const L = O.rankYaz(q, rank({ sezon: '2027-01', mac: 0, enIyi: 0 })); ok(L.includes('atki-kis-' + Math.max(0, k - 1)) && O.ESYA.filter(i => i.yaris === 'sezon' && O.sahip(q, i.id)).length === 1, R.KADEMELER[k].ad + ': sezon bitince tek kostüm, doğru basamak');
    ok(!O.rankYaz(q, rank({ enIyi: 6, puan: 2600 })).length, 'geciken eski sezon yanıtı değiştirmez');
  }
  { // sezon değişimi (v0.99.120): Aralık → Ocak (Buz Camı pelerini) → Şubat
    const BZ = O.ESYA.filter(i => i.aile === 'atki-buzcam'), KS = O.ESYA.filter(i => i.aile === 'atki-kis'), gr = (q, L) => L.filter(i => O.gorunur(q, i)).map(i => i.id).join(), q = yeni();
    ok(BZ.length === 6 && BZ.every(i => i.tur === 'atki' && i.yarisSezon === '2027-01') && O.SEZON_KOSTUM['2027-01'] === 'atki-buzcam', 'Ocak kostümü: 6 basamak, Sırt yuvası, 2027-01');
    ok(E.KATALOG.filter(i => i.sezon === '2027-01').every(i => i.tur !== 'atki' && i.aile !== 'atki-buzcam'), 'pass\'in Buz Feneri takımında sırt parçası yok (karışmaz)');
    ok(!gr(q, BZ) && gr(q, KS) === 'atki-kis-0' && O.vitrin(q).aile === 'atki-kis', 'Aralık, kayıt boşken: vitrinde yalnız Aralık kostümü, Ocak görünmez');
    O.rankYaz(q, rank({ puan: 1400, enIyi: 4, mac: 8 })); ok(!gr(q, BZ) && O.vitrin(q).sezon === '2026-12', 'Aralık, Ranked oynanmışken de Ocak görünmez');
    O.ay = () => '2027-01'; ok(O.vitrin(q).aile === 'atki-buzcam' && O.vitrin(q).aday === null && gr(q, BZ) === 'atki-buzcam-0' && gr(q, KS) === 'atki-kis-3', 'Ocak başı, sunucu yanıtı gelmeden: vitrin Ocak, Aralık sonucu beklemede');
    ok(!gr(yeni(), KS), 'Aralık\'ı oynamayana Ocak\'ta Aralık kostümü görünmez');
    let L = O.rankYaz(q, rank({ sezon: '2027-01', puan: 0, mac: 0, enIyi: 0, gecen: { sezon: '2026-12', mac: 8, enIyi: 4 } })); ok(L.join() === 'atki-kis-3' && gr(q, KS) === 'atki-kis-3' && !BZ.some(i => O.sahip(q, i.id)), 'Ocak yanıtı: Aralık kostümü verilir, Ocak kostümü verilmez');
    ok(!O.rankYaz(q, rank({ sezon: '2027-01', puan: 2700, mac: 30, enIyi: 6, gecen: { sezon: '2026-12', mac: 8, enIyi: 4 } })).some(x => /^atki/.test(x)) && O.vitrin(q).aday === 5, 'Ocak sürerken yalnız "kazanılacak"; aynı "gecen" ikinci kez ödül vermez');
    O.ay = () => '2027-02'; L = O.rankYaz(q, rank({ sezon: '2027-02', puan: 0, mac: 0, enIyi: 0, gecen: { sezon: '2027-01', mac: 30, enIyi: 6 } })); ok(L.join() === 'atki-buzcam-5' && O.sahip(q, 'atki-buzcam-5') && O.sahip(q, 'atki-kis-3') && O.vitrin(q) === null, 'Şubat: Ocak kostümü Challenger basamağından, Aralık\'ınki durur; kostümü olmayan ayda vitrin yok');
    const c = yeni(); ok(O.rankYaz(c, rank({ sezon: '2027-02', puan: 0, mac: 0, enIyi: 0, gecen: { sezon: '2027-01', mac: 3, enIyi: 1 } })).join() === 'atki-buzcam-0', 'yeni cihaz: yalnız sunucunun "gecen" alanıyla verilir');
    const h = yeni(); O.rankYaz(h, rank({ puan: 700, enIyi: 2 })); L = O.rankYaz(h, rank({ sezon: '2027-02', mac: 0, gecen: { sezon: '2027-01', mac: 4, enIyi: 3 } })); ok(L.includes('atki-kis-1') && L.includes('atki-buzcam-2'), 'iki sezon birden: "gecen" ve son görülen sezon ayrı ayrı verilir');
    ok(!O.rankYaz(yeni(), rank({ sezon: '2027-02', mac: 0, gecen: null })).length, 'gecen: null hiçbir şey vermez'); O.ay = () => '2026-12';
  }
  const g = yeni(); O.rankYaz(g, rank({ enIyi: 2, puan: 700 })); const L = O.rankYaz(g, rank({ sezon: '2027-01', mac: 0, gecen: { sezon: '2026-12', mac: 9, enIyi: 4 } })); ok(L.includes('atki-kis-3'), 'sunucunun "gecen" alanı istemcinin son gördüğünden önce gelir');
  const b = yeni(); O.rankYaz(b, rank({ mac: 0 })); O.rankYaz(b, rank({ sezon: '2027-01', mac: 0 })); ok(!kisVar(b), 'Ranked oynamayana kostüm yok');
}
{ // rank çerçevesi ve rozeti kademeyi izler
  const s = yeni(); ok(!O.sahip(s, 'cerceve-rank-0'), 'Ranked maçı olmadan çerçeve yok'); O.rankYaz(s, rank({ puan: 700, enIyi: 2 })); ok(E.kusan(s, 'cerceve-rank-2') && E.kusan(s, 'rozet-rank-2') && !E.kusan(s, 'cerceve-rank-3'), 'yalnız bugünkü kademe kuşanılır');
  O.rankYaz(s, rank({ puan: 1500, enIyi: 4, mac: 9 })); const k = E.kusanilan(s); ok(k.cerceve === 'cerceve-rank-4' && k.rozet === 'rozet-rank-4', 'kademe değişince kuşanılan da değişir');
  O.rankYaz(s, rank({ sezon: '2027-01', puan: 0, mac: 0 })); ok(E.kusanilan(s).cerceve === s.dolap.kusan.cerceve, 'yeni sezonda ilk maça dek gerçek çerçeve');
}

// ---------- 2. kayıt sınırı ----------
{
  const s = yeni(); s.cuzdan.ates = 500; E.satinAl(s, 'bas-bere'); s.kolGor = ['x']; const ger = q => J([q.dolap, q.cuzdan, q.kolGor, q.best, q.giris]), once = ger(s);
  for (let i = 0; i < 30; i++) O.macYaz(s, mac({ kazandi: true, seri: 4, donus: 0, sure: 30 })); O.rankYaz(s, rank({ puan: 2600, enIyi: 6 })); O.rankYaz(s, rank({ sezon: '2027-01', mac: 2, puan: 400, enIyi: 1 }));
  let n = 0; O.ESYA.forEach(i => { if (O.sahip(s, i.id)) { n++; ok(E.kusan(s, i.id), i.id + ' kuşanılır'); O.gor(s, i.id); } E.ensure(s); E.gorunum(s); ok(!E.satinAl(s, i.id).ok, i.id + ' satın alınamaz'); });
  ok(n === 4 + 3 + 2 + 1, 'herkesin alabileceği on eşya (' + n + ')'); ok(ger(s) === once, 'gerçek koleksiyon, cüzdan ve ilerleme bayt bayt aynı');
  ok(!J(s.dolap).includes('kombo'), 'kombo izi gerçek koleksiyona yazılmaz');
  const L = E.gorunum(s); ok(L.atkiSekil === 'kis5' || L.atkiSekil === 'kangal', 'kuşanılan parça görünümde (' + L.atkiSekil + ')'); E.kusan(s, 'atki-turkuaz'); ok(!O.kusanilan(s).atki && !/kis|kangal/.test(E.gorunum(s).atkiSekil || ''), 'gerçek atkı seçilince ödül bırakılır');
  ok(E.KATALOG.filter(i => i.yaris).every(i => !i.fiyat && !i.sezon), 'ödüllerin fiyatı yok');
  let c = 0; for (let g = 0; g < 400; g++) { const u = [].concat(...['vitrin', 'gunlukVitrin'].filter(f => E[f]).map(f => { try { return E[f]('2026-' + String(g % 12 + 1).padStart(2, '0') + '-' + String(g % 28 + 1).padStart(2, '0')); } catch (e) { return []; } })); if (/yaris/.test(J(u))) c++; } ok(c === 0, 'vitrinde ödül çıkmaz');
}

// ---------- 3. sayfa ----------
const sayfa = require('./sahte-sayfa.js')(kok), DOSYA = ['js/odul.js', 'js/odul-ciz.js'], TUR = ['karakter', 'govde', 'bas', 'yuz', 'atki', 'ip', 'kanca', 'iz', 'alev', 'cerceve', 'rozet'];
const tik = (P, id) => { const b = P.bul(id); if (b) b.click(); };
function ekranlar(P, turler) { // Koleksiyon'un her türü, her eşyanın bilgisi, Market, Profil
  const o = []; const s = P.G.save(); s.kademe = 'hepsi'; for (let i = 1; i <= 40; i++) s.best[i] = { done: true, ff: 1, time: 20 }; P.kos(100);
  const yaz = (ad, idler) => idler.forEach(i => { const e = P.bul(i); if (e) o.push(ad + '#' + i + '=' + e.innerHTML + '|' + e.textContent); });
  for (const t of turler) { P.S.koleksiyon(t); P.kos(50); yaz(t, ['kolSay', 'k3Bilgi', 'kolSekmeler', 'kolIzgara', 'kolAd', 'kolNadir', 'kolAcilis']); }
  P.W.KuyuEkonomi.KATALOG.forEach(it => { P.S.koleksiyon(it.tur, it.id); yaz(it.id, ['k3Bilgi', 'kolAd', 'kolAcilis']); });
  P.S.dolap(); P.kos(50); o.push('market=' + P.bul('ekDolap').innerHTML); (P.bul('ekDolap').children || []).forEach(c => o.push(c.innerHTML));
  P.S.tablo(); P.kos(50); yaz('yarisma', ['yarisSerit', 'ekYarisma']); o.push(J([s.dolap, s.cuzdan, s.kolGor])); return o;
}
{
  for (const ara of ['', '?kanca=2', '?hiz=2']) { const a = sayfa(ara, {}), b = sayfa(ara, {}, DOSYA), x = ekranlar(a, TUR), y = ekranlar(b, TUR);
    ok(a.W.KuyuOdul && !a.W.KuyuOdul.ACIK && !b.W.KuyuOdul, (ara || 'anahtarsız') + ': ödül modülü kapalı'); ok(x.join('').length > 20000, (ara || 'anahtarsız') + ': ekranlar dolu (' + x.join('').length + ' bayt)');
    const f = x.findIndex((q, i) => q !== y[i]); ok(x.length === y.length && f < 0, (ara || 'anahtarsız') + ': Koleksiyon ve Market aynı (fark: ' + (f < 0 ? '-' : x[f].slice(0, 60)) + ')'); ok(!/YARIŞ<|Yarışla/.test(x.join('')), 'kapalıyken ödül yazısı yok'); ok(!a.hatalar.length, 'kapalı sayfada hata yok: ' + a.hatalar[0]); }
  const P = sayfa('?yaris=2', {}), s = P.G.save(), W = P.W; W.KuyuOdul.ay = () => '2026-12'; P.kos(100); const bos = ekranlar(P, TUR.concat('kombo')).join('');
  ok(/YARIŞ/.test(bos) && /satılmaz/.test(bos), 'açıkken Koleksiyon\'da "yarışla kazanılır" notu'); ok(!/yaris-|bas-zafer/.test(P.bul('ekDolap').innerHTML), 'Market\'te ödül yok');
  try { P.S.oduller(); } catch (e) { ok(false, 'ödül listesi açılır: ' + e.message); } const g = P.bul('odulIc').innerHTML; ok((g.match(/bugun-satir/g) || []).length === 6 && /kazanılacak/.test(g) && (g.match(/<img/g) || []).length === 12, 'ödül listesi: 6 satır, 6 basamaklı vitrin');
  P.S.koleksiyon('atki'); P.kos(50); const iz = P.bul('kolIzgara').innerHTML; ok(/atki-kis-/.test(iz) && !/buzcam|Buz Camı/.test(iz + g + P.bul('kolSay').textContent), 'sayfa, Aralık: Ocak kostümü Koleksiyon\'da ve ödül listesinde yok'); W.KuyuOdul.ay = () => '2027-01'; P.S.oduller(); ok(/Buz Camı/.test(P.bul('odulIc').innerHTML) && /Ocak 2027/.test(P.bul('odulIc').innerHTML) && !/Kış Işığı/.test(P.bul('odulIc').innerHTML), 'sayfa, Ocak: vitrinde Buz Camı pelerini'); W.KuyuOdul.ay = () => '2026-12';
  const once = J([s.dolap, s.cuzdan]); for (let i = 0; i < 25; i++) W.KuyuOdul.macYaz(s, mac({ kazandi: true, seri: 3, donus: 0, sure: 30 })); P.G.odulRank(rank({ puan: 1950, enIyi: 5, mac: 25 })); P.G.odulRank(rank({ sezon: '2027-01', puan: 700, enIyi: 2 }));
  W.KuyuOdul.ESYA.forEach(i => P.G.kusan(i.id)); ekranlar(P, TUR.concat('kombo')); P.S.oduller(); ok(/kazanıldı/.test(P.bul('odulIc').innerHTML) && (P.bul('odulIc').innerHTML.match(/ tamam"/g) || []).length === 6, 'hepsi kazanılınca liste tamam');
  ok(J([s.dolap, s.cuzdan]) === once, 'sayfada kuşanmak gerçek koleksiyonu değiştirmez'); const k = P.G.kusanilan(); ok(!('kombo' in k) && Object.keys(k).length <= 12 && Object.values(k).every(v => /^[a-z0-9-]{1,32}$/.test(v)), 'rakibe giden kimlikler sunucu sınırında, kombo izi yok'); ok(!P.hatalar.length, 'açık sayfada hata yok: ' + P.hatalar[0]);
}

// ---------- 4. metinler ----------
{
  const en = fs.readFileSync(path.join(kok, 'js/dil/en.js'), 'utf8'), var_ = m => en.includes("'" + m.replace(/'/g, "\\'") + "':") || en.includes('"' + m + '":');
  const M = new Set(O.ESYA.map(i => i.ad).concat(O.liste(yeni()).map(r => r.metin))); const src = fs.readFileSync(path.join(kok, 'js/screens.js'), 'utf8').replace(/\r/g, ''), i = src.indexOf('// ---------- yarış ödülleri'), blok = src.slice(i, src.indexOf('function openYarisma(', i));
  for (const m of blok.matchAll(/\btx\((?:[^'()]*\? )?'((?:[^'\\]|\\.)*)'(?: : '((?:[^'\\]|\\.)*)')?/g)) [m[1], m[2]].forEach(q => q && M.add(q.replace(/\\'/g, "'"))); ['Kombo izi', 'YARIŞ', 'Ödüller', 'Yeni ödül, Koleksiyon\'da', 'Rank çerçevesi ve rozeti ilk Ranked maçınla gelir.', 'Aralık', 'Ocak'].forEach(q => M.add(q));
  for (const m of M) ok(var_(m), 'İngilizcesi yok: ' + m); ok(M.size > 25, 'taranan metin ' + M.size);
}
// Anahtarsız Node: katalogda ödül yok
{ const c = execFileSync(process.execPath, ['-e', "const E=require('./js/ekonomi.js');console.log(E.KATALOG.filter(i=>i.yaris).length+'|'+('kombo' in E.TURLER)+'|'+('kombo' in E.VARSAYILAN))"], { cwd: kok, env: Object.assign({}, process.env, { YARIS: '' }) }).toString().trim(); ok(c === '0|false|false', 'anahtarsız katalog eskisi gibi (' + c + ')'); }

console.log(bad ? 'BAŞARISIZ ' + bad + '/' + say : 'Tamam: yarış ödülleri, ' + say + ' denetim');
process.exit(bad ? 1 : 0);
