// Askıda takımının sesi ve dokunuşu (js/takim-his.js, Görev 69 Aşama 2). Çalıştır: node tools/takim-his-test.js
'use strict';
const fs = require('fs'), path = require('path'), KOK = path.join(__dirname, '..'), oku = p => fs.readFileSync(path.join(KOK, p), 'utf8').replace(/\r\n/g, '\n');
let n = 0, hata = 0; const ok = (c, m) => { n++; if (!c) { hata++; console.log('HATA: ' + m); } };
const H = require('../js/takim-his.js'), V = require('../vitrin/his-ses.js'), SR = 44100;

// ---------- sesler: seçilen C takımının kendisi, bugünkü dokunuştan yüksek değil ----------
for (const ad of Object.keys(H.SES)) for (let t = 0; t < 3; t++) {
  const o = H.uret(ad, SR, t); let tepe = 0, bozuk = false; for (const x of o) { tepe = Math.max(tepe, Math.abs(x)); if (!isFinite(x)) bozuk = true; }
  ok(!bozuk && tepe > 0.005 && tepe <= 0.2001, ad + ' ' + t + ': tepe ' + tepe.toFixed(3)); ok(Math.abs(o[0]) < 0.02 && Math.abs(o[o.length - 1]) < 0.001, ad + ' ' + t + ': başta ve sonda çıt yok'); ok(o.length / SR <= 0.6, ad + ': en çok 0,6 sn');
  const olcu = H.duzey(H.eski(H.SES[ad][2], SR), SR); ok(H.duzey(o, SR) <= olcu * H.SES[ad][3] * 1.001, ad + ' ' + t + ': yükseklik bugünkü dokunuşa göre');
  if (V.TAKIM.c[ad]) { const v = V.uret('c', ad, SR, t); ok(v.length === o.length && v.every((x, i) => x === o[i]), ad + ' ' + t + ': tahtada dinlenen C sesinin aynısı'); }
}
ok(Object.keys(V.TAKIM.c).filter(k => k !== 'ad').every(k => H.SES[k]), 'tahtadaki bütün C sesleri oyunda');
{ const parlak = ad => { const o = H.uret(ad, SR, 0); let g = 0; for (let i = 1; i < o.length; i++) g += (o[i] - o[i - 1]) ** 2; let e = 0; for (const x of o) e += x * x; return g / e; }; // yüksek = parlak
  ok(parlak('tehlike') < parlak('levha') / 4 && parlak('tehlike') < parlak('kusan') / 4 && H.SES.tehlike[0] <= 0.12, 'tehlikeli eylemin sesi boğuk ve kısa'); }

// ---------- rol: yazıdan değil, sınıftan ----------
const dug = (sinif, o) => { o = o || {}; const C = sinif.split(' '), tek = s => { // yalnız gereken seçiciler: .a.b, #id, [x="y"], #id button, :not(.a)
    const not = [...s.matchAll(/:not\(([^)]*)\)/g)].map(m => m[1]); s = s.replace(/:not\([^)]*\)/g, ''); if (not.some(tek)) return false;
    const p = s.trim().split(' '); if (p.length > 1) return (o.ic || []).includes(p[0]) && p[1] === 'button';
    return [...s.matchAll(/\.([\w-]+)|#([\w-]+)|\[([\w-]+)="([^"]*)"\]/g)].every(m => m[1] ? C.includes(m[1]) : m[2] ? o.id === m[2] : (o.a || {})[m[3]] === m[4]); };
  return { disabled: !!o.disabled, textContent: 'Sil', getAttribute: a => (o.a || {})[a] || null, matches: q => q.split(/,\s*/).some(tek) }; };
for (const [ist, b, ana] of [['birincil', dug('ana tk-birincil')], ['levha', dug('pano-dugme tk-ikincil')], ['tehlike', dug('ana tk-tehlike')], ['tehlike', dug('hs-tehlike')], ['tehlike', dug('metin-btn hs-sil')], ['halka', dug('tk-kapat')], ['halka', dug('tk-kapat tk-geri')], ['halka', dug('ps-geri tk-yenile')], ['anahtar', dug('anahtar')],
  ['kilitli', dug('ana', { disabled: true })], ['kilitli', dug('oda-mod', { a: { 'aria-disabled': 'true' }, ic: ['.tk-sekmeler'] })], ['kilitli', dug('oz-kilit', { ic: ['#altMenu'] }), true], ['kilitli', dug('ps-od u')], ['birincil', dug('ps-od u al')], ['levha', dug('ps-od u alindi')], ['halka', dug('oyna-sekme', { ic: ['#altMenu'] }), true], ['sekme', dug('oda-mod', { ic: ['.tk-sekmeler'] })],
  ['halka', dug('yan-kart e-mdl'), true], ['kilitli', dug('yan-kart e-mdl oz-kilit'), true], ['halka', dug('cark-btn')], ['halka', dug('hr-halka gecildi')], ['kilitli', dug('hr-halka bekliyor kilitli')], ['levha', dug('bkart gecildi')], ['kilitli', dug('bkart kilitli')], ['levha', dug('yan-kart e-vs'), true], ['levha', dug('g-kart m3-urun')], ['tik', dug('dil-sec')], ['levha', dug('tk-satir')], ['levha', dug('g-kart kilitli')], ['sonuc', dug('ana', { a: { 'data-rol': 'sonuc' } })], ['tehlike', dug('metin-btn', { a: { 'data-rol': 'tehlike' } })], ['sonuc', dug('g-dugme', { a: { 'data-eylem': 'kusan' } })], ['birincil', dug('oyna-dugme'), true], ['birincil', dug('', { id: 'kapSeritSiradan' })]]) ok(H.rol(b, ana) === ist, 'rol: ' + ist + ' beklenirken ' + H.rol(b, ana));

// ---------- çalma: tek ses kabı, 40 ms koruması, askıdaki kap ----------
(async () => {
  const kap = () => { const K = { state: 'running', currentTime: 1, L: [], destination: 'cikis', createBuffer: (a, b) => ({ b, getChannelData: () => ({ set() {} }) }), createGain: () => ({ gain: { setTargetAtTime() {} }, connect(h) { K.son = h; } }), createBufferSource: () => ({ playbackRate: {}, connect() {}, start(t) { K.L.push(t); }, stop() {} }) }; return K; };
  let z = 0, K = kap(), T = new H.Calici({ kap: () => K, simdi: () => z });
  T.cal('levha'); T.cal('levha'); ok(K.L.length === 1, 'aynı ses 40 ms içinde bir kez'); K.currentTime += 0.05; T.cal('levha'); ok(K.L.length === 2, '50 ms sonra yeniden'); T.cal('pencereTok', 245); ok(Math.abs(K.L[2] - K.currentTime - 0.245) < 1e-9, 'gecikme ms'); T.cal('say'); T.cal('say'); ok(K.L.length === 5, 'sayaç üst üste sayar'); ok(K.son === 'cikis', 'doğrudan oyunun çıkışına');
  K = null; T.cal('halka'); ok(T.calinan.length === 5, 'ses kapalıyken çalmaz');
  K = kap(); K.state = 'suspended'; const bek = []; K.resume = () => new Promise(o => bek.push(o)); T = new H.Calici({ kap: () => K, simdi: () => z });
  z = 0; T.cal('levha'); z = 200; T.cal('halka'); z = 400; T.cal('pencereIp', 20); T.cal('pencereTok', 245); K.state = 'running'; bek.forEach(f => f()); await new Promise(o => setTimeout(o, 5)); ok(T.calinan.join() === 'pencereIp,pencereTok', 'askıdan dönünce yalnız son dokunuş: ' + T.calinan);
  K.state = 'suspended'; T.calinan.length = 0; z = 1000; T.cal('halka'); z = 1700; K.state = 'running'; bek.forEach(f => f()); await new Promise(o => setTimeout(o, 5)); ok(!T.calinan.length, 'yarım saniyeyi geçen dokunuş çalmaz');

  // ---------- oyuna bağlantı ve sınırlar ----------
  const js = oku('js/takim-his.js'), g = oku('js/game.js'), s = oku('js/screens.js'), t = oku('js/takim.js'), css = oku('css/takim.css');
  ok(!/AudioContext/.test(js) && /G\.sesYolu\(\)/.test(js) && /sesYolu: function \(\) \{ return save\.mute \? null : ac\(\); \}/.test(g), 'ikinci ses kabı açılmaz; efekt sesi ayarına uyar');
  ok(/getAttribute\('aria-current'\) === 'page' && !\(b\.matches\('\.oyna-sekme'\)/.test(js), 'bulunduğun sekmeye yeniden dokunuş sessiz');
  ok(/if \(!TK \|\| !TK\.ACIK/.test(js), 'anahtar kapalıyken çalışmaz'); ok(/if \(!\(h && h\.dokun\(el, ana\)\)\) \{ if \(ana\) SFX\.dokunAna\(\); else SFX\.dokun\(\); \}/.test(g), 'takım yoksa bugünkü ses');
  const cagri = [...s.matchAll(/his\(\)\.(olay|nabiz)\(/g)].length; ok(cagri >= 8 && s.split('\n').filter(l => /his\(\)\.(olay|nabiz)\(/.test(l)).every(l => /if \([^)]*his\(\)/.test(l)), 'her çağrı takım açıkken (' + cagri + ')');
  ok(/pencere\(k, true\)/.test(t) && /pencere\(k, false\)/.test(t), 'pencere açılış ve kapanışı tek yerden');
  const E = css.slice(css.indexOf('v0.99.160 · dokunuş efektleri')); ok(!/infinite|scale\(|backdrop-filter|filter:/.test(E) && !/infinite|iterations|scale\(|shake/.test(js), 'sürekli hareket, büyüme ve süzgeç yok'); ok(/#thKat \{[^}]*pointer-events: none/.test(E), 'efekt katmanı dokunuşu engellemez');
  ok([...js.matchAll(/oynat\([^;]*?\{ (\w+):/g)].every(m => ['opacity', 'transform'].includes(m[1])), 'yalnız transform ve opacity');
  const belge = oku('docs/gorsel-dil/askida-takim.md'); ok(H.EFEKT.length === 9 && H.EFEKT.every(e => js.includes('VAR.' + e) && belge.includes('| `' + e + '` |')), 'her efekt listeden kapatılabilir ve belgede');
  ok(!/takim-his/.test(oku('vitrin/his.html')) && /seçilmedi/.test(oku('vitrin/his.html')), 'tahta kendi dosyasıyla durur; A ve B "seçilmedi"');
  console.log(hata ? hata + ' hata / ' + n : 'Tamam: takımın sesi ve dokunuşu, ' + n + ' denetim'); process.exit(hata ? 1 : 0);
})();
