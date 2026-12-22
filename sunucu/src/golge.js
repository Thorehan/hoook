// Hoook · gölge kipi (v0.99.134, Görev 53; docs/yaris.md → Sunucuda oynatma). Canlı tırmanma maçında oyuncuların gönderdiği dokunuş
// kaydını (js/kayit.js) sunucu aynı motorla maç sürerken dilim dilim oynatır ve istemcinin özetiyle karşılaştırır. MAÇIN SONUCUNA KARIŞMAZ:
// yalnız sayar (D1 golge_sayac: gün × sonuç × kaba neden × tarayıcı ailesi). Kimlik, IP, tam kullanıcı aracısı, kayıt metni yazılmaz.
// Sonuçlar:  tuttu · tutmadi (bitis | yukseklik | dusus | uctam) · kayit-yok (eski | eksik | bozuk) · motor-farkli · oynatilamadi (hata | yeniden | gec)
// Oyunu korumak için: bütün iş iletiler gittikten sonra ve try içinde; bir olayda en çok BUTCE adım (ücretsiz planda istek başına 10 ms CPU);
// nesne maç ortasında yeniden kurulduysa (süre aşımı, dağıtım) o maçta oynatma bir daha denenmez; aynı gün çok başarısızlık varsa hiç açılmaz.
import E from '../../js/engine.js';
import K from '../../js/kapisma.js';
import Y from '../../js/yaris.js';
import AG from '../../js/kapisma-ag.js';
import KAYIT from '../../js/kayit.js';

export const BUTCE = [[60, 15], [240, 30], [Infinity, 90]]; // [bu nesnenin o güne dek attığı adım < x, bir olayda en çok y]: soğuk kod yavaş, ilk dilimler küçük
// 3-2-1 sayımında ISIT_MS'de bir, sırayla: iki tarafın sim'i, sonra motor imzasının giderek büyüyen dilimleri. Kod böylece ısınır, maçın ilk dilimleri kısalır
export const ISIT = [0, 1, 3, 6, 12, 20, 30, 45, 60], ISIT_MS = 250;
const KOLTUK = ['kuran', 'misafir'], METIN_UST = 12000, GEC_UST = 120, GUNLUK_HATA = 20;

export function aile(ua) { // yalnız üç aile; iPhone'da her tarayıcı Safari motorudur
  ua = String(ua || '');
  if (/iPhone|iPad|iPod|CriOS|FxiOS/.test(ua)) return 'safari';
  if (/Chrome\/|Chromium\//.test(ua)) return 'chrome';
  return /Safari\//.test(ua) ? 'safari' : 'obur';
}
const yan = () => ({ metin: '', imza: null, geldi: false, kayitli: false, eksik: false, bozuk: false, L: [], P: null, neden: null, aile: 'obur' });

export class Golge {
  // M: OdaCekirdek'in maçı (D.mac). motor: test için { E, K, Y } yerine geçer
  constructor(M, motor) {
    this.tur = M.tur; this.an = M.baslaAn; this.tavan = M.tavan; this.boy = M.boy; this.tohum = M.tohum; this.m = motor || { E, K, Y };
    this.k = { kuran: yan(), misafir: yan() }; this.adim = 0; this.isi = 0; this.hata = null; this.bitti = false; this.gec = null; this.tik = 0; this.imza = null;
  }
  // Kuyuyu ve iki tarafın sim'ini kurar (sayımın ilk saniyesinde). Tohum istemcideki gibi odanınkinden türer.
  _kur(k) {
    const Q = this.k[k]; if (Q.kuruldu) return false; Q.kuruldu = true;
    const t = Math.floor(this.m.Y.rng(this.tohum)() * 4294967296);
    Q.P = new KAYIT.Oynatici(this.m.E, this.m.K, KAYIT.kuyu(this.m.K, t, this.boy)); return true;
  }
  _imza(n) { if (this.imza == null) this.imza = KAYIT.imza(this.m.E, this.m.K, this.m.Y, n); return this.imza; }
  _dene(f) { if (this.hata) return; try { f(); } catch (e) { this.hata = 'hata'; this.k.kuran.P = this.k.misafir.P = null; } }

  // Gelen kayıt parçası (k iletisinin g alanı) ve özeti; hesap yapmaz, sıraya koyar
  al(k, g, d, simdi, ail) {
    const Q = this.k[k]; if (this.bitti || !Q) return;
    Q.geldi = true; if (ail) Q.aile = ail;
    if (!Array.isArray(g)) return;
    const [b, m, n, im] = g;
    if (!Number.isInteger(b) || b < 0 || !KAYIT.gecerli(m) || !Number.isInteger(n) || n < 0 || b + m.length > METIN_UST ||
      n > Math.max(0, simdi - this.an + 3000) * 0.12 + 240 || n > (this.tavan + 5) * 120) { Q.bozuk = true; return; }
    Q.kayitli = true;
    if (b === 0 && typeof im === 'string' && im) Q.imza = im.slice(0, 16);
    if (b > Q.metin.length) { Q.eksik = true; return; } // arada kaybolan ileti var; istemci son pakette (ya da yeniden bağlanınca) baştan yollar
    if (Q.metin.slice(b, b + m.length) !== m.slice(0, Q.metin.length - b)) { Q.bozuk = true; return; } // önce gelenle çelişiyor
    if (b + m.length > Q.metin.length) Q.metin += m.slice(Q.metin.length - b);
    if (b === 0) Q.eksik = false;
    if (d && typeof d === 'object' && !Q.eksik) Q.L.push({ n, u: Q.metin.length, d: { T: d.T, m: d.m, won: !!d.won, bitisT: d.won ? d.bitisT : null, ds: d.ds, sr: d.sr } });
  }
  _isVar(k) { const Q = this.k[k]; return !!(Q.L.length && !Q.neden && !Q.bozuk && !(Q.imza && this.imza && Q.imza !== this.imza)); }
  isVar() { return !this.hata && KOLTUK.some(k => this._isVar(k)); }
  _butce() { for (const [x, y] of BUTCE) if (this.adim < x) return y; }
  // Bir dilim: önce verilen koltuk, yoksa en çok geride kalan
  dilim(once) {
    this._dene(() => {
      KOLTUK.forEach(k => this._kur(k)); if (this._imza(60) == null) return; // ısınma yetişmediyse önce imza biter (60 adımlık dilimlerle)
      const geri = k => this._isVar(k) ? this.k[k].L[this.k[k].L.length - 1].n - this.k[k].P.n + 1 : 0;
      let b = this._butce();
      const S = KOLTUK.slice().sort((x, y) => geri(y) - geri(x)); if (once && geri(once)) { S.splice(S.indexOf(once), 1); S.unshift(once); }
      for (const k of S) while (b > 0 && this._isVar(k)) {
        const Q = this.k[k], x = Q.L[0], y = Q.P.git(Q.metin, x.u, x.n, b);
        this.adim += y; b -= Math.max(1, y);
        if (Q.P.n >= x.n) { Q.L.shift(); Q.neden = this._bak(Q.P.ozet(AG), x.d); if (Q.neden) Q.P = null; }
      }
    });
  }
  _bak(a, d) {
    if (a.won !== d.won || a.bitisT !== d.bitisT || a.T !== d.T) return 'bitis';
    if (a.m !== d.m) return 'yukseklik';
    if (a.ds !== d.ds) return 'dusus';
    return a.sr !== d.sr ? 'uctam' : null;
  }
  // Sayımda ISIT_MS'de bir (oda.js): bir ısınma dilimi; dönüş false: ısındı
  isit() {
    if (this.bitti || this.hata) return false;
    this._dene(() => { if (!this._kur('kuran') && !this._kur('misafir')) this._imza(ISIT[Math.min(this.isi++, ISIT.length - 1)]); });
    return !this.hata && this.imza == null;
  }
  // Saniyede bir (oda.js tik): maçta geride kalanı kapatma, maçtan sonra kuyruğu bitirme
  saat(simdi) {
    if (this.bitti || simdi < this.an) return;
    this.dilim();
    if (this.gec != null && ++this.tik > GEC_UST && this.isVar()) this.hata = 'gec';
  }
  // Maç karara bağlandı: geride kalan iş var mıydı (yaptırım gelirse karar beklemek zorunda kalır mı ölçüsü)
  kapan() { if (this.gec == null) this.gec = { kuran: this._isVar('kuran'), misafir: this._isVar('misafir') }; }
  hazir() { return !this.bitti && this.gec != null && !this.isVar(); }
  // Sayılacak satırlar [{ sonuc, neden, aile, gec }]; hiç ileti göndermemiş taraf sayılmaz
  sonuc() {
    this.bitti = true; const L = [];
    for (const k of KOLTUK) {
      const Q = this.k[k]; if (!Q.geldi) continue;
      const [s, n] = this.hata ? ['oynatilamadi', this.hata] : Q.bozuk ? ['kayit-yok', 'bozuk'] : !Q.kayitli ? ['kayit-yok', 'eski'] : !Q.imza ? ['kayit-yok', 'eksik'] : this.imza != null && Q.imza !== this.imza ? ['motor-farkli', '']
        : Q.neden ? ['tutmadi', Q.neden] : Q.eksik ? ['kayit-yok', 'eksik'] : ['tuttu', ''];
      L.push({ sonuc: s, neden: n, aile: Q.aile, gec: this.gec && this.gec[k] ? 1 : 0 });
    }
    this.k = null; return L;
  }
}

// ---------- D1 ----------
const gunKey = ms => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10); // Türkiye günü (index.js ile aynı)
// Gölge kipi bu maçta çalışsın mı: tablo kurulu (göç 005), wrangler [vars] GOLGE '0' değil, bugün en çok GUNLUK_HATA başarısız taraf
export async function golgeAcik(env, simdi) {
  if (!env || !env.DB || env.GOLGE === '0') return false;
  try { const r = await env.DB.prepare("SELECT COALESCE(SUM(n), 0) AS n FROM golge_sayac WHERE gun = ? AND sonuc = 'oynatilamadi'").bind(gunKey(simdi)).first(); return !!r && r.n < GUNLUK_HATA; } catch (e) { return false; }
}
export async function golgeYaz(env, L, simdi) {
  for (const x of L) await env.DB.prepare('INSERT INTO golge_sayac (gun, sonuc, neden, aile, n, gec) VALUES (?, ?, ?, ?, 1, ?) ON CONFLICT(gun, sonuc, neden, aile) DO UPDATE SET n = n + 1, gec = gec + excluded.gec')
    .bind(gunKey(simdi), x.sonuc, x.neden, x.aile, x.gec).run();
}
// GET /golge/saglik: toplu sayım (kimlik gerekmez; satırlarda kişi bilgisi yok)
export async function golgeOku(env, simdi) {
  let L; try { L = (await env.DB.prepare('SELECT gun, sonuc, neden, aile, n, gec FROM golge_sayac ORDER BY gun').all()).results || []; } catch (e) { return { tablo: false, acik: false }; }
  const o = { tablo: true, acik: await golgeAcik(env, simdi), ilk: L.length ? L[0].gun : null, son: L.length ? L[L.length - 1].gun : null, taraf: 0, gec: 0,
    sonuc: { tuttu: 0, tutmadi: 0, 'kayit-yok': 0, 'motor-farkli': 0, oynatilamadi: 0 }, neden: {}, aile: {} };
  for (const r of L) {
    o.taraf += r.n; o.gec += r.gec; o.sonuc[r.sonuc] = (o.sonuc[r.sonuc] || 0) + r.n;
    if (r.neden) { const a = r.sonuc + ':' + r.neden; o.neden[a] = (o.neden[a] || 0) + r.n; }
    const f = o.aile[r.aile] || (o.aile[r.aile] = {}); f[r.sonuc] = (f[r.sonuc] || 0) + r.n;
  }
  return o;
}
