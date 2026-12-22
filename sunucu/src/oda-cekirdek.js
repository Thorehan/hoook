// Hoook · arkadaş odası çekirdeği (Görev 5a). Saf durum makinesi: ağ, saat ya da depo bilmez.
// Cloudflare'de Durable Object sarmalar (oda.js), yerelde sahte sunucu (tools/sahte-sunucu.js); testler doğrudan çağırır.
// Her çağrı bir "giden" listesi döner: [hedef, ileti] (hedef 'kuran' | 'misafir' | 'hepsi'), ayrıca kapatılacak koltuklar.
// Durum (this.D) düz JSON'dur; sarmalayıcı yalnız this.kalici true olunca depoya yazar (her konum iletisinde yazmaz: yazım sınırı).
//
// Protokol 1 ve 2 (istemci → sunucu): merhaba {p, token?, ad, gor, enY} · mod {mod} · basla · k {tur, o, d} · terk {tur} ·
//   rovans · odaya · ayril · ping {c}
// Sunucu → istemci: hos {koltuk, token} · oda {…anlık görünüm} · basla {tur, mod, tohum, enY, baslaAn, kural} · k {o} ·
//   sonuc {tur, kazanan, neden, d} · rovans {kuran, misafir} · kopuk {kim} · geri {kim} · ayrildi {kim} · pong {c, s} ·
//   hata {kod: yok | dolu | surum | kapandi | kuran-cikti | gecersiz}
// Protokol 2 (v0.99.55): 30 Saniye puan kuralı. Koltuk protokolü (K.p) her bağlanışta yazılır; maç başlarken iki koltuk da 2 ise
// M.kural 'puan', değilse 'hiz' (AG.odaKural). Karar M.kural ile verilir; kural yazılmamış eski maç durumu 'hiz' sayılır.
// Protokol 1 istemcisi değişmeden oynar: basla'daki kural alanını yok sayar, hız kuralı zaten onun gördüğü kuraldır.
// Protokol 3 (v0.99.57): makara. Maç başlarken (rövanş dahil) iki koltuk da 3 ise M.makara true (AG.odaMakara), basla'da gider;
// 1 ve 2 istemcileri alanı yok sayar ve makarasız oynar (öbür taraf da 3 olmadığından makara false).
// Eşleşme odası (Görev 5b, v0.99.61, docs/istisare-11-canli.md): kuyruk nesnesi (kuyruk.js) iki koltuğu jetonlarıyla önceden kurar
// (kurEslesme); ikisi de bağlanınca maç kendiliğinden başlar. Başlat, mod ve odaya yok; biri ayrılınca (ya da 30 sn dönmezse) öbürüne
// "ayrildi" gider ve oda kapanır (hata kodu 'rakip-ayrildi'). Biri 15 sn içinde hiç gelmezse oda 'gelmedi' koduyla kapanır.
// Maç, karar, kopma (5 sn), terk, rövanş, protokol 2–3 ve enY kuralı arkadaş odasıyla aynı.
// v0.99.111 (Görev 39): eşleşme odasında mod 'tirman' (tırmanma yarışı): D.ayar {tavan, boy} kuyruktan gelir; "basla" yalnız bu modda
// tavan ve boy alanlarını taşır (öbür modların iletileri bayt bayt aynı); karar tavanla (AG.agKarar), sunucu sınırı tavan + 20 sn.
// v0.99.113 (Görev 41): Ranked eşleşme odası: D.ranked { sezon, k: { kuran, misafir: { uid, puan, guc } }, n, supheli, is }. "basla" iki tarafın
// puanını da taşır (kademe rozeti); uid hiçbir iletide yok. Sonuç kesinleşince D.ranked.is yazılacak işi tutar: oda.js D1'e yazar
// (tirman-rank.js), her koltuğa kendi "rank" iletisi gider. Olanaksız ya da şüpheli maçta (AG.makul, AG.rankedSupheli) puan yazılmaz. Rövanş yok.
// v0.99.127 (Görev 50): bitiş çizgisini sunucu bilir: tırmanmada "bitirdim" gelince maçın tohumundan kuyu kurulur (istemciyle aynı dosya, js/yaris.js)
// ve çizgisi M.cizgi'ye yazılır; altındaki bitiş reddedilir (AG.makul 'cizgi'). İletiler değişmedi, protokol aynı.
// v0.99.128 (Görev 51): tırmanma eşleşmesinde D.oyuncu { say, k: { kuran, misafir: { uid | null, odul, puan, mac } } } (oda.js D1'den okur; tablo yoksa null).
// Rakibe giden görünümden sunucuda kayıtlı olmayan ödüller atılır (ODUL.izinli). Maç sonunda D.odulIs.L yazılacak sayımları tutar: oda.js "sonuc" gittikten
// sonra yazar, koltuğa "odul" {kazan} iletisi gider. Ranked'de rank yazılmadan bekler; puan yazılmayan maç sayılmaz. k iletisinin özetindeki ds (düşüş)
// ve sr (üç TAM) yalnız tırmanmada gelir; eski istemci göndermezse düşmeden bitirme sayılmaz. İletiler geriye uyumlu, protokol aynı.
import AG from '../../js/kapisma-ag.js';
import YARIS from '../../js/yaris.js';
import ODUL from '../../js/odul.js';
import { temizAd } from './ad.js';

YARIS.imza(); // yükleme sırasında bir kez: dizilim kodu ısınır, maçtaki ilk çizgi hesabı istek süresinden yemez (docs/yaris.md → Bitiş çizgisi)

export const ODA_SURE = 10 * 60e3;   // bekleme odası: maç başlamazsa 10 dk sonra kapanır (yalnız beklerken işler; Fable 06/12)
export const ODA_OMUR = 2 * 3600e3;  // bir oda en çok 2 saat (kod sonra yeniden kullanılabilir)
export const BEKLE_KOPMA = 30e3;     // bekleme odasında bağlantı 30 sn içinde dönmezse koltuk boşalır (kuransa oda kapanır)
export const ROVANS_MS = 15e3;       // rövanş isteği 15 sn geçerli
export const BASLA_MS = 5000;        // "basla"dan maçın ilk anına: maç kartı + 3·2·1 (iki tarafta aynı sunucu anı)
export const ILETI_UST = 4096;       // bir iletinin en çok uzunluğu (bayt)
export const ESLESME_GEL = 15e3;     // eşleşme odası: iki taraf bu sürede bağlanmazsa oda kapanır ('gelmedi')
export const ESLESME_SONUC = 3 * 60e3; // eşleşme odası: sonuçtan sonra rövanş olmazsa 3 dk'da kapanır

const KOLTUK = ['kuran', 'misafir'];
const obur = k => (k === 'kuran' ? 'misafir' : 'kuran');
const rastgele32 = () => crypto.getRandomValues(new Uint32Array(1))[0] >>> 0;
const jeton = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
// Karakter görünümü: yalnız kuşanılan eşya kimlikleri ({ govde: 'govde-mavi', … }); istemci kendi kataloğundan çizer
function gorTemiz(g) {
  const o = {};
  if (!g || typeof g !== 'object') return o;
  let n = 0;
  for (const k of Object.keys(g)) {
    if (n >= 12) break;
    if (/^[a-z]{1,12}$/.test(k) && typeof g[k] === 'string' && /^[a-z0-9-]{1,32}$/.test(g[k])) { o[k] = g[k]; n++; }
  }
  return o;
}
const enYTemiz = v => Math.max(0, Math.min(5000, Math.floor(+v) || 0));

export class OdaCekirdek {
  constructor(D) { this.D = D || null; this.kalici = false; }
  // Yeni oda (POST /oda): kuranın jetonu döner; eski durum (aynı kodun önceki odası) silinir
  kur(kod, mod, simdi) {
    const token = jeton();
    this.D = { v: 1, kod, kurT: simdi, durum: 'bekle', mod: AG.MODLAR.includes(mod) ? mod : 'yaris', tur: 0,
      k: { kuran: { token, ad: 'Tırmanıcı', gor: {}, enY: 0, bagli: false, kopT: simdi, ilk: true }, misafir: null },
      kapanis: simdi + ODA_SURE, mac: null, sonuc: null, rovans: null };
    this.kalici = true;
    return token;
  }
  // Eşleşme odası (kuyruk kurar): iki koltuk jetonlarıyla hazır; dönüş [kuranJeton, misafirJeton]
  kurEslesme(kod, mod, simdi, ayar, ranked, oyuncu) {
    const a = jeton(), b = jeton(), K = token => ({ token, ad: 'Tırmanıcı', gor: {}, enY: 0, bagli: false, kopT: null, ilk: true });
    this.D = { v: 1, kod, eslesme: true, kurT: simdi, durum: 'bekle', mod: AG.ESLESME_MODLAR.includes(mod) ? mod : 'yaris', tur: 0,
      k: { kuran: K(a), misafir: K(b) }, kapanis: simdi + ESLESME_GEL, mac: null, sonuc: null, rovans: null };
    if (this.D.mod === 'tirman') this.D.ayar = AG.tirmanAyar(ayar);
    if (this.D.mod === 'tirman' && ranked) { const r = o => ({ uid: o.uid, puan: o.puan, guc: o.guc }); this.D.ayar = AG.tirmanAyar({}); this.D.ranked = { sezon: ranked.sezon, k: { kuran: r(ranked.kuran), misafir: r(ranked.misafir) }, n: { kuran: 0, misafir: 0 }, supheli: {}, is: null }; }
    if (this.D.mod === 'tirman' && oyuncu) { this.D.oyuncu = oyuncu; this.D.odulIs = { L: [], bekle: false, deneme: 0, sonra: 0 }; }
    this.kalici = true;
    return [a, b];
  }
  // Nesne maç sürerken yeniden kuruldu (dağıtım, bellekten çıkma, süre aşımı; v0.99.134): depodaki maçın haber saatleri ve özet sayıları eskidir.
  // Sessizlik saati şimdi başlar (kimse yanlışlıkla kopmuş sayılmasın), Ranked özet sayısı geçen süreye göre tamamlanır ('seyrek' yanlış işaretlenmesin).
  uyan(simdi) {
    const M = this.D && this.D.mac; if (!M || this.D.durum !== 'mac') return false;
    for (const k of KOLTUK) { M.haber[k] = Math.max(M.haber[k], simdi); if (this.D.ranked) this.D.ranked.n[k] = Math.max(this.D.ranked.n[k], Math.floor((simdi - M.baslaAn) / 500)); }
    return simdi > M.baslaAn;
  }
  var() { return !!this.D && this.D.durum !== 'kapali'; }

  // ---- yardımcılar ----
  _bos() { return { giden: [], kapat: [] }; }
  _gorunum() {
    const D = this.D, kis = k => (D.k[k] ? { ad: D.k[k].ad, gor: D.k[k].gor, bagli: D.k[k].bagli } : null);
    return { t: 'oda', kod: D.kod, durum: D.durum, mod: D.mod, tur: D.tur, kuran: kis('kuran'), misafir: kis('misafir'), kapanis: D.kapanis };
  }
  _odaYay(c) { c.giden.push(['hepsi', this._gorunum()]); }
  _kapat(c, kod, kime) {
    const D = this.D; D.durum = 'kapali'; D.kapanis = null; D.mac = null; this.kalici = true;
    for (const k of KOLTUK) if (D.k[k]) { c.giden.push([k, { t: 'hata', kod: kime === k ? 'kapandi' : kod }]); c.kapat.push(k); }
    D.k = { kuran: null, misafir: null }; D.sonuc = null; D.rovans = null; if (D.oyuncu) D.oyuncu = null; // gizlilik: kapanan odada ad, görünüm, jeton, kimlik kalmaz (yazılmamış sayım varsa yalnız D.odulIs'te)
  }
  _basla(c, simdi) {
    const D = this.D;
    D.tur++; D.durum = 'mac'; D.kapanis = null; D.sonuc = null; D.rovans = null;
    D.mac = { tur: D.tur, mod: D.mod, tohum: rastgele32(), enY: Math.min(D.k.kuran.enY, D.k.misafir.enY), baslaAn: simdi + BASLA_MS,
      kural: D.mod === 'otuz' ? AG.odaKural(D.k.kuran.p || 1, D.k.misafir.p || 1) : null,
      makara: AG.odaMakara(D.k.kuran.p || 1, D.k.misafir.p || 1),
      sinir: simdi + BASLA_MS + ((D.mod === 'tirman' ? D.ayar.tavan : AG.SINIR[D.mod].enCok || AG.SINIR[D.mod].sure) + 20) * 1000,
      d: { kuran: null, misafir: null }, haber: { kuran: simdi + BASLA_MS, misafir: simdi + BASLA_MS }, terk: {}, gecersiz: {}, son: {} };
    if (D.oyuncu) D.mac.s = {};
    if (D.mod === 'tirman') { D.mac.tavan = D.ayar.tavan; D.mac.boy = D.ayar.boy; }
    this.kalici = true;
    const M = D.mac;
    c.giden.push(['hepsi', this._baslaIleti(M, { s: simdi })]);
  }
  // "basla" iletisi: alan sırası eskisiyle aynı; tavan ve boy yalnız tırmanma yarışında (v0.99.111)
  _baslaIleti(M, ek) {
    const m = { t: 'basla', tur: M.tur, mod: M.mod, tohum: M.tohum, enY: M.enY, baslaAn: M.baslaAn, kural: M.kural, makara: ek.geri ? !!M.makara : M.makara };
    if (M.mod === 'tirman') { m.tavan = M.tavan; m.boy = M.boy; }
    const R = this.D.ranked; if (R) { m.ranked = true; m.puan = { kuran: R.k.kuran.puan, misafir: R.k.misafir.puan }; }
    m.s = ek.s; if (ek.geri) m.geri = true;
    return m;
  }
  _karar(c, simdi, zorla) {
    const D = this.D, M = D.mac; if (!M || D.durum !== 'mac') return;
    const ek = k => {
      const d = M.d[k];
      if (M.gecersiz[k]) return { terk: true, gecersiz: true };
      if (M.terk[k]) return { terk: true };
      const kopuk = (D.k[k] && D.k[k].kopT != null && simdi - D.k[k].kopT >= AG.KOPMA_MS) || (simdi - M.haber[k] >= AG.KOPMA_MS && !(d && AG.sonMu(M.mod, d, M.tavan)));
      return kopuk ? Object.assign({}, d || {}, { kopuk: true }) : d;
    };
    const a = ek('kuran'), b = ek('misafir');
    const kural = M.kural || 'hiz'; // v0.99.55: kuralı yazılmamış (protokol 2 öncesi) maç eski kuralda
    let s = AG.agKarar(M.mod, a, b, kural, M.tavan);
    if (!s && zorla) s = AG.zorlaKarar(M.mod, a, b, kural, M.tavan);
    if (!s) return;
    if ((a && a.gecersiz) || (b && b.gecersiz)) s = { kazanan: a && a.gecersiz ? (b && b.gecersiz ? 'berabere' : 'b') : 'a', neden: 'gecersiz' };
    const kazanan = s.kazanan === 'a' ? 'kuran' : s.kazanan === 'b' ? 'misafir' : 'berabere';
    D.sonuc = { tur: M.tur, kazanan, neden: s.neden, d: { kuran: M.d.kuran, misafir: M.d.misafir } };
    D.durum = 'sonuc'; D.kapanis = simdi + (D.eslesme ? ESLESME_SONUC : ODA_SURE); D.mac = null; this.kalici = true;
    if (D.ranked) D.ranked.is = { kazanan, supheli: Object.assign({}, M.gecersiz, D.ranked.supheli), deneme: 0, sonra: 0 };
    if (D.oyuncu && D.oyuncu.say && !(D.ranked && (D.ranked.is.supheli.kuran || D.ranked.is.supheli.misafir))) for (const k of KOLTUK) {
      const u = D.oyuncu.k[k].uid, d = M.d[k] || {}, e = M.s[k] || {}; if (!u) continue;
      D.odulIs.L.push({ k, uid: u, mac: D.kod + ':' + M.tur, o: { canli: true, kazandi: kazanan === k, neden: s.neden, bitti: !!d.won && d.bitisT != null, sure: d.bitisT, donus: e.ds == null ? 1 : e.ds, seri: e.sr | 0 } });
      D.odulIs.bekle = !!D.ranked; if (D.ranked) D.oyuncu.k[k].uid = null; // rövanşı yok: kimlik yalnız yazılacak işte, yazılınca silinir
    }
    c.giden.push(['hepsi', Object.assign({ t: 'sonuc' }, D.sonuc)]);
  }

  // ---- bağlantı ----
  // Yeni soket "merhaba" dedi: koltuk bulunur ya da hata. Dönüş: { koltuk | null, giden, kapat }
  baglan(m, simdi) {
    const c = this._bos(), D = this.D;
    c.koltuk = null;
    if (!m || m.t !== 'merhaba') { c.hata = 'gecersiz'; return c; }
    if (!AG.PROTOKOL_DESTEK.includes(m.p)) {
      c.hata = 'surum';
      if (D && D.durum !== 'kapali') for (const k of KOLTUK) if (D.k[k] && D.k[k].bagli) c.giden.push([k, { t: 'uyari', kod: 'surum' }]);
      return c;
    }
    if (!D) { c.hata = 'yok'; return c; }
    if (D.durum === 'kapali' || simdi - D.kurT > ODA_OMUR) { c.hata = 'kapandi'; return c; }
    let k = KOLTUK.find(x => D.k[x] && m.token && D.k[x].token === m.token) || null, yeni = false;
    if (!k) {
      if (D.eslesme || D.k.misafir || D.durum !== 'bekle') { c.hata = 'dolu'; return c; }
      D.k.misafir = { token: jeton(), ad: 'Tırmanıcı', gor: {}, enY: 0, bagli: false, kopT: null };
      D.kapanis = simdi + ODA_SURE; // ikisi de odada: 10 dk içinde maç başlamazsa kapanır
      k = 'misafir'; yeni = true;
    }
    const K = D.k[k], geri = !yeni && !K.ilk && !K.bagli;
    K.ilk = false;
    K.ad = temizAd(m.ad); K.gor = gorTemiz(m.gor);
    if (D.oyuncu) for (const t of Object.keys(K.gor)) if (!ODUL.izinli(D.oyuncu.k[k], K.gor[t])) delete K.gor[t];
    K.enY = enYTemiz(m.enY); K.p = m.p; K.bagli = true; K.kopT = null;
    if (D.mac) D.mac.haber[k] = Math.max(D.mac.haber[k], simdi);
    this.kalici = true;
    c.koltuk = k;
    c.giden.push([k, { t: 'hos', koltuk: k, token: K.token, s: simdi }]);
    if (geri && D.k[obur(k)]) c.giden.push([obur(k), { t: 'geri', kim: k }]);
    this._odaYay(c);
    // maç ya da sonuç sürerken dönen tarafa durum yeniden gönderilir
    if (D.mac) c.giden.push([k, this._baslaIleti(D.mac, { s: simdi, geri: true })]);
    else if (D.sonuc && D.durum === 'sonuc') c.giden.push([k, Object.assign({ t: 'sonuc' }, D.sonuc)]);
    // eşleşme odası: iki taraf da geldi → maç kendiliğinden başlar (yalnız ilk tur; sonrası rövanşla)
    if (D.eslesme && D.durum === 'bekle' && D.tur === 0 && D.k.kuran.bagli && D.k.misafir.bagli) this._basla(c, simdi);
    return c;
  }
  // Soket kapandı (ağ koptu ya da uygulama kapandı)
  kop(k, simdi) {
    const c = this._bos(), D = this.D;
    if (!D || !D.k[k] || D.durum === 'kapali') return c;
    D.k[k].bagli = false; D.k[k].kopT = simdi; this.kalici = true;
    if (D.k[obur(k)]) c.giden.push([obur(k), { t: 'kopuk', kim: k }]);
    return c;
  }
  // Gelen ileti (koltuğu bilinen soketten)
  mesaj(k, m, simdi) {
    const c = this._bos(), D = this.D;
    if (!D || D.durum === 'kapali' || !D.k[k] || !m || typeof m.t !== 'string') return c;
    const M = D.mac;
    if (M) M.haber[k] = Math.max(M.haber[k], simdi);
    switch (m.t) {
      case 'ping': c.giden.push([k, { t: 'pong', c: m.c, s: simdi }]); break;
      case 'mod':
        if (!D.eslesme && k === 'kuran' && D.durum === 'bekle' && AG.MODLAR.includes(m.mod) && m.mod !== D.mod) { D.mod = m.mod; this.kalici = true; this._odaYay(c); }
        break;
      case 'basla':
        if (!D.eslesme && k === 'kuran' && D.durum === 'bekle' && D.k.misafir && D.k.kuran.bagli && D.k.misafir.bagli) this._basla(c, simdi);
        break;
      case 'k': {
        if (!M || m.tur !== M.tur || simdi < M.baslaAn - 1000) break;
        let yeniD = false;
        if (m.d && !M.gecersiz[k]) {
          if (M.mod === 'tirman' && m.d.won && M.cizgi == null) M.cizgi = YARIS.odaCizgi(M.tohum, M.boy);
          const neden = AG.makul(M.mod, m.d, M.d[k], (simdi - M.baslaAn) / 1000, M.boy, M.cizgi);
          if (neden) { M.gecersiz[k] = neden; this.kalici = true; }
          else {
            const R = D.ranked; if (R) { R.n[k]++; const sp = !R.supheli[k] && AG.rankedSupheli(m.d, M.d[k], R.n[k], M.cizgi); if (sp) { R.supheli[k] = sp; this.kalici = true; } }
            M.d[k] = { T: m.d.T, m: m.d.m, maxVy: m.d.maxVy, won: !!m.d.won, bitisT: m.d.won ? m.d.bitisT : null, sondu: !!m.d.sondu, sonduT: m.d.sondu ? m.d.sonduT : null }; yeniD = true;
            if (M.s) { const e = M.s[k] || (M.s[k] = { ds: null, sr: 0 }), sayi = v => Number.isInteger(v) && v >= 0 && v < 1000; // sayaçlar maç içinde azalmaz; üç TAM saniyede 1'den sık olamaz
              if (sayi(m.d.ds)) e.ds = Math.max(e.ds || 0, m.d.ds); if (sayi(m.d.sr) && m.d.sr <= m.d.T) e.sr = Math.max(e.sr, m.d.sr); } }
        }
        // konum örnekleri ve (doğrulanmış) özet yalnız rakibe
        const o = Array.isArray(m.o) ? m.o.slice(0, 20).filter(x => Array.isArray(x) && x.length === 6 && x.every(v => v === null || (typeof v === 'number' && isFinite(v)))) : [];
        if (D.k[obur(k)] && (o.length || yeniD)) c.giden.push([obur(k), yeniD ? { t: 'k', o, d: M.d[k] } : { t: 'k', o }]);
        this._karar(c, simdi);
        break;
      }
      case 'terk':
        if (M && m.tur === M.tur) { M.terk[k] = true; this._karar(c, simdi); }
        break;
      case 'rovans':
        if (!D.ranked && D.durum === 'sonuc' && D.k.misafir && D.k.kuran.bagli && D.k.misafir.bagli) {
          D.rovans = Object.assign({ kuran: false, misafir: false }, D.rovans || {}, { [k]: true, t: simdi });
          if (D.rovans.kuran && D.rovans.misafir) this._basla(c, simdi);
          else c.giden.push(['hepsi', { t: 'rovans', kuran: D.rovans.kuran, misafir: D.rovans.misafir }]);
        }
        break;
      case 'odaya':
        if (!D.eslesme && D.durum === 'sonuc') { D.durum = 'bekle'; D.rovans = null; D.kapanis = simdi + ODA_SURE; this.kalici = true; c.giden.push(['hepsi', { t: 'odaya', kim: k }]); this._odaYay(c); }
        break;
      case 'ayril': this._ayril(c, k, simdi); break;
    }
    return c;
  }
  _ayril(c, k, simdi) {
    const D = this.D;
    if (D.eslesme) { // eşleşme odası: maçtaysa terk sayılır, öbürüne haber gider, oda kapanır (rövanş yok)
      if (D.mac) { D.mac.terk[k] = true; this._karar(c, simdi); }
      if (D.k[obur(k)]) c.giden.push([obur(k), { t: 'ayrildi', kim: k }]);
      this._kapat(c, 'rakip-ayrildi', k); return;
    }
    if (k === 'kuran') { this._kapat(c, 'kuran-cikti', 'kuran'); return; }
    if (D.mac) { D.mac.terk.misafir = true; this._karar(c, simdi); }
    D.k.misafir = null; c.kapat.push('misafir');
    if (D.durum !== 'mac') { D.durum = 'bekle'; D.rovans = null; }
    D.kapanis = simdi + ODA_SURE; this.kalici = true;
    c.giden.push(['kuran', { t: 'ayrildi', kim: 'misafir' }]);
    this._odaYay(c);
  }
  // Saat işledi (sarmalayıcı: maçta saniyede bir, değilse alarm anında)
  zaman(simdi) {
    const c = this._bos(), D = this.D;
    if (!D || D.durum === 'kapali') return c;
    if (simdi - D.kurT > ODA_OMUR || (D.kapanis != null && simdi >= D.kapanis)) { this._kapat(c, D.eslesme && D.tur === 0 ? 'gelmedi' : 'kapandi'); return c; }
    if (D.durum === 'mac') this._karar(c, simdi, simdi >= D.mac.sinir);
    else {
      for (const k of KOLTUK) {
        const K = D.k[k];
        if (!K || K.bagli || K.kopT == null || simdi - K.kopT < BEKLE_KOPMA) continue;
        if (D.eslesme) { if (D.tur > 0) { this._ayril(c, k, simdi); return c; } continue; } // ilk maçtan önce: 15 sn kuralı
        if (k === 'kuran') { this._kapat(c, 'kuran-cikti', 'kuran'); return c; }
        this._ayril(c, 'misafir', simdi);
      }
      if (D.rovans && simdi - D.rovans.t >= ROVANS_MS) { D.rovans = null; this.kalici = true; c.giden.push(['hepsi', { t: 'rovans', kuran: false, misafir: false }]); }
    }
    return c;
  }
  // Sıradaki zaman olayı (ms) ya da null; maç sürerken sarmalayıcı ayrıca saniyede bir zaman() çağırır
  alarm() {
    const D = this.D, is = D && D.ranked && D.ranked.is, oi = D && D.odulIs && D.odulIs.L.length && !D.odulIs.bekle ? D.odulIs : null;
    if (!D || D.durum === 'kapali') return is || oi ? Math.min(is ? is.sonra : Infinity, oi ? oi.sonra : Infinity) : null;
    const L = [D.kurT + ODA_OMUR];
    if (D.kapanis != null) L.push(D.kapanis);
    if (D.mac) L.push(D.mac.sinir);
    else for (const k of KOLTUK) if (D.k[k] && !D.k[k].bagli && D.k[k].kopT != null) L.push(D.k[k].kopT + BEKLE_KOPMA);
    if (D.rovans) L.push(D.rovans.t + ROVANS_MS);
    if (oi) L.push(oi.sonra);
    if (is) L.push(is.sonra); // rank yazılamadı: yeniden denenecek
    return Math.min(...L);
  }
  macta() { return !!this.D && this.D.durum === 'mac'; }
}
