// Hoook · sıralama koşusunun yeniden oynatılması (Görev 106-B; docs/online-kurulum.md → Koşu doğrulama). Günlük ve Haftalık'ta oyuncunun kendi en
// iyisini geçen gönderim (POST /skor) dokunuş kaydıyla (js/kayit.js → KosuYazici) gelir; tek bir Durable Object ('genel') aynı motorla aynı kuyuyu
// kurup koşuyu oynatır, puanı ve metresi tutuyor mu bakar. ŞİMDİLİK YALNIZ SAYAR: tabloya, puana, oyuncuya karışmaz
// (D1 kosu_sayac: gün × tahta türü × sonuç × kaba neden × tarayıcı ailesi). Kimlik, ad, IP tutulmaz; kayıt metni oynatılınca silinir.
// Sonuçlar:  tuttu · tutmadi (bitis | puan | metre) · kayit-yok (eski | uzun | bozuk | dolu) · motor-farkli · oynatilamadi (hata | yeniden)
// İş alarmla dilim dilim yürür. Bir dilimde kaç adım atılacağını nesne kendisi bulur: temiz geçen dilimden sonra büyütür; dilim ortasında
// kapatıldıysa (işlemci sınırı) yarıya iner ve bir daha o boyu denemez. Ücretsiz planın sınırı ne olursa olsun çalışır, oyunu bekletmez.
import E from '../../js/engine.js';
import GEN from '../../js/gen.js';
import EKO from '../../js/ekonomi.js';
import KAYIT from '../../js/kayit.js';

export const DILIM = { bas: 240, alt: 60, ust: 6000 }, KUYRUK_UST = 200, DENEME = 10, ARA_MS = 50;
export const GOVDE_UST = 16384; // POST /skor gövdesi (kayıtla)
const SONUC = { eski: 'kayit-yok', uzun: 'kayit-yok', bozuk: 'kayit-yok', dolu: 'kayit-yok', motor: 'motor-farkli' };

// Tahtanın kuyusu, oyundaki gibi (js/game.js → newEndlessDef)
export function kuyu(tahta) {
  const tur = tahta.charAt(0), gun = tahta.slice(2), d = GEN.tahtaKuyu(tur, gun);
  if (tur === 'g' && EKO.gunBitisli(gun)) d.bitisM = EKO.GUN_BITIS.metre;
  return d;
}
// Bu tahtanın koşusu oynatılabilir mi: açı hesabı her tarayıcıda aynı olduğu günden itibaren
export const oynatilir = tahta => tahta.slice(2) >= GEN.TAHTA_GUN[tahta.charAt(0)].trig;
export function karsilastir(q, is) { return !q.bitti || q.adim !== is.k.adim ? 'bitis' : q.metre !== is.metre ? 'metre' : q.puan !== is.puan ? 'puan' : null; }

export class Kosu {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.P = null; this.id = null; }
  // Worker'dan: { tahta, puan, metre, k: { kural, adim, metin }, aile, gun }
  async fetch(istek) {
    const is = await istek.json(), L = await this.ctx.storage.list({ prefix: 'is:', limit: KUYRUK_UST + 1 });
    if (L.size >= KUYRUK_UST) { await say(this.env, is, 'kayit-yok', 'dolu'); return new Response('dolu'); }
    const sira = ((await this.ctx.storage.get('sira')) || 0) + 1;
    await this.ctx.storage.put({ sira, ['is:' + String(sira).padStart(12, '0')]: is });
    if (await this.ctx.storage.getAlarm() == null) await this.ctx.storage.setAlarm(Date.now() + ARA_MS);
    return new Response('ok');
  }
  async alarm() {
    const D = this.ctx.storage, [anahtar, is] = [...(await D.list({ prefix: 'is:', limit: 1 }))][0] || [];
    if (!is) return;
    const h = (await D.get('hal')) || { dilim: DILIM.bas, ust: DILIM.ust };
    if (h.gun !== is.gun) { h.gun = is.gun; h.ust = DILIM.ust; } // günde bir kez yeniden büyümeyi dener (dağıtım da dilimi yarıda kesebilir)
    if (h.acik) { h.ust = h.dilim = Math.max(DILIM.alt, Math.floor(h.dilim / 2)); this.P = null; } // önceki dilim yarıda kesilmiş
    if (!this.P || this.id !== anahtar) { this.P = null; h.deneme = h.id === anahtar ? (h.deneme || 0) + 1 : 1; h.id = anahtar; } // nesne yeniden kurulduysa koşu baştan
    let sonuc = null;
    if (h.deneme > DENEME) sonuc = ['oynatilamadi', 'yeniden']; // dilim en küçüğe inene dek yetecek kadar
    else {
      h.acik = true; await D.put('hal', h); if (D.sync) await D.sync();
      try {
        if (!this.P) { this.P = new KAYIT.KosuOynatici(E, kuyu(is.tahta), is.k); this.id = anahtar; }
        if (this.P.git(h.dilim)) { const n = karsilastir(this.P.sonuc(EKO), is); sonuc = n ? ['tutmadi', n] : ['tuttu', '']; }
      } catch (e) { sonuc = /bozuk/.test(e && e.message) ? ['kayit-yok', 'bozuk'] : ['oynatilamadi', 'hata']; }
      h.acik = false; h.dilim = Math.min(h.ust, Math.floor(h.dilim * 1.5));
    }
    await D.put('hal', h);
    if (sonuc) { this.P = null; this.id = null; await D.delete(anahtar); try { await say(this.env, is, sonuc[0], sonuc[1]); } catch (e) { /* tablo yoksa sayılmaz */ } }
    if (!sonuc || (await D.list({ prefix: 'is:', limit: 1 })).size) await D.setAlarm(Date.now() + ARA_MS);
  }
}

// ---------- D1 ----------
async function say(env, is, sonuc, neden) {
  await env.DB.prepare('INSERT INTO kosu_sayac (gun, tur, sonuc, neden, aile, n) VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT(gun, tur, sonuc, neden, aile) DO UPDATE SET n = n + 1')
    .bind(is.gun, is.tahta.charAt(0), sonuc, neden, is.aile).run();
}
// POST /skor kabul edilip yazılınca. Hiçbir hatası skora geçmez; KOSU nesnesi ya da tablo yoksa bir şey yapmaz
export async function kosuGonder(env, tahta, puan, metre, k, aile, gun) {
  try {
    if (!env.KOSU || env.KOSU_SAY === '0' || !oynatilir(tahta)) return;
    const b = KAYIT.kosuBak(k), is = { tahta, puan, metre, aile, gun };
    if (b.neden) { await say(env, is, SONUC[b.neden], b.neden === 'motor' ? '' : b.neden); return; }
    is.k = b; await env.KOSU.get(env.KOSU.idFromName('genel')).fetch('https://kosu/', { method: 'POST', body: JSON.stringify(is) });
  } catch (e) { /* yalnız sayım */ }
}
// Günlük temizlik: eski sayım satırları. Göç 010 yapılmamışsa bir şey yapmaz
export async function kosuTemizle(env, sinir) {
  try { await env.DB.prepare('DELETE FROM kosu_sayac WHERE gun < ?').bind(sinir).run(); } catch (e) { if (!/no such table/i.test(String(e && e.message))) throw e; }
}
// GET /skor/saglik: kimliksiz toplu sayım
export async function kosuOku(env) {
  let L; try { L = (await env.DB.prepare('SELECT gun, tur, sonuc, neden, aile, n FROM kosu_sayac ORDER BY gun').all()).results || []; } catch (e) { return { tablo: false, motor: KAYIT.KOSU_MOTOR }; }
  const o = { tablo: true, nesne: !!env.KOSU, motor: KAYIT.KOSU_MOTOR, ilk: L.length ? L[0].gun : null, son: L.length ? L[L.length - 1].gun : null, kosu: 0,
    sonuc: { tuttu: 0, tutmadi: 0, 'kayit-yok': 0, 'motor-farkli': 0, oynatilamadi: 0 }, neden: {}, aile: {}, gun: {} };
  for (const r of L) {
    o.kosu += r.n; o.sonuc[r.sonuc] = (o.sonuc[r.sonuc] || 0) + r.n;
    if (r.neden) { const a = r.tur + ':' + r.sonuc + ':' + r.neden; o.neden[a] = (o.neden[a] || 0) + r.n; }
    for (const [x, y] of [[o.aile, r.aile], [o.gun, r.gun]]) { const f = x[y] || (x[y] = {}); f[r.sonuc] = (f[r.sonuc] || 0) + r.n; }
  }
  return o;
}
