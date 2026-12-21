// Hoook · genel eşleşme kuyruğu çekirdeği (Görev 5b, v0.99.61; docs/istisare-11-canli.md). Saf kurallar: ağ, saat ya da depo bilmez.
// Cloudflare'de kuyruk nesnesi (kuyruk.js) kullanır, yerelde sahte sunucu (tools/sahte-sunucu.js); testler doğrudan çağırır.
// Bekleyenler depoda değil, kuyruk nesnesinin soket eklerinde durur ({ durum, mod, t, ip, ag }); nesne uyuyup uyanınca da kaybolmaz.
// Kural (Fable 07/12): mod başına kuyruk, ilk gelen ilk eşleşir, gizli güç yok. Parkur ve halka türleri eşleşme odasında belirlenir
// (iki tarafın en küçük enY'si, arkadaş odası kuralı); kuyruk yalnız modu ve protokolü bilir.
// Protokol (istemci → kuyruk): ara {p, mod, ayar?} · iptal · ping
// v0.99.111 (Görev 39): mod 'tirman' (tırmanma yarışı denemesi, AG.ESLESME_MODLAR) ayrı kuyrukta; ayar {tavan sn, boy m} kuyruk anahtarına
// girer (AG.kuyrukAnahtar): yalnız tavanı ve uzunluğu aynı olanlar eşleşir. Öbür modların araması ve yanıtları bayt bayt aynı.
// Kuyruk → istemci: sira {mod} (kuyruğa girdin) · eslesti {oda, token, koltuk, mod} · iptal (çıktın) · hata {kod: gecersiz | surum | cok | sure | sunucu}
// v0.99.113 (Görev 41): tırmanma Ranked denemesi: ara {p, mod: 'tirman-ranked', belge} (Firebase kimlik belgesi) · yokla (istemci 10 sn'de bir:
// aralık genişledi, yeniden bak). Rank puanı en yakın olanla eşleşir (AG.RANKED.olcu), aralık bekledikçe genişler (AG.rankedAralik). Ek hata kodları:
// kimlik (belge yok ya da geçersiz) · yakinda (rank tablosu yok).
// v0.99.128 (Görev 51): mod 'tirman' aramasında belge isteğe bağlı: hesabı olan oyuncunun başarımları sunucuda sayılsın. Geçersizse hata yok, misafir gibi girer.
import AG from '../../js/kapisma-ag.js';

export const KUYRUK_OMUR = 60e3; // bir arama en çok 60 sn bekler (istemci 15 sn'de bota düşer; bu yalnız asılı kalmış soketler için)
export const IP_UST = 4;         // aynı IP'den aynı anda en çok 4 arama (aynı evdeki iki telefon sığar)
export const ARA_UST = 512;      // kuyruk iletisinin en çok uzunluğu (bayt)
export const RANKED_ARA_UST = 4096; // ranked araması kimlik belgesi taşır (~1 KB)
export const RANKED_OMUR = 10 * 60e3; // ranked araması en çok 10 dk (istemci sonra yeniden girer)

// "ara" iletisini denetler: { mod, p } ya da { hata }
export function araDogrula(m) {
  if (!m || m.t !== 'ara') return { hata: 'gecersiz' };
  if (!AG.PROTOKOL_DESTEK.includes(m.p)) return { hata: 'surum' };
  if (m.mod === AG.RANKED.mod) return typeof m.belge === 'string' && m.belge ? { mod: 'tirman', p: m.p, ayar: AG.tirmanAyar({}), anahtar: AG.RANKED.mod, ranked: true, belge: m.belge } : { hata: 'kimlik' };
  if (!AG.ESLESME_MODLAR.includes(m.mod)) return { hata: 'gecersiz' };
  if (m.mod === 'tirman') {
    const ayar = AG.tirmanAyar(m.ayar), o = { mod: m.mod, p: m.p, ayar, anahtar: AG.kuyrukAnahtar(m.mod, ayar) };
    if (typeof m.belge === 'string' && m.belge) o.belge = m.belge; // v0.99.128 (Görev 51): isteğe bağlı kimlik; yalnız başarımlar sayılsın diye
    return o;
  }
  return { mod: m.mod, p: m.p };
}
// Süresi dolmuş bekleyenler (kapatılacak)
export function eskiler(L, simdi) { return L.filter(x => x.a && x.a.durum === 'bekle' && simdi - x.a.t > (x.a.ranked ? RANKED_OMUR : KUYRUK_OMUR)); }
// Bu IP'nin kuyrukta (bekleyen ya da eşleşen) kaç araması var
export function ipSay(L, ip) { return L.filter(x => x.a && x.a.ip === ip && (x.a.durum === 'bekle' || x.a.durum === 'eslesiyor' || x.a.durum === 'kimlik')).length; }
// Aynı moddaki (tırmanmada aynı anahtardaki) en eski bekleyen (ilk gelen ilk eşleşir) ya da null. L: [{ a: ek, … }] (aramayı yapanın kendisi L'de olmamalı)
export function esBul(L, mod, simdi) {
  let en = null;
  for (const x of L) {
    const a = x.a;
    if (!a || a.durum !== 'bekle' || (a.anahtar || a.mod) !== mod || simdi - a.t > KUYRUK_OMUR) continue;
    if (!en || a.t < en.a.t || (a.t === en.a.t && a.s < en.a.s)) en = x;
  }
  return en;
}
// Ranked'de aynı ağdan gelen iki arama eşleşmez (v0.99.116, Görev 43): IPv4'te adresin kendisi; IPv6'da aynı evdeki her cihazın adresi
// farklı olduğundan ilk 64 bit. Yalnız özeti alınır (kuyruk.js), adres hiçbir yere yazılmaz.
export function agAdres(ip) {
  ip = String(ip || '').trim().toLowerCase();
  const d = /^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/.exec(ip); if (d) return d[1];
  if (!ip.includes(':')) return ip;
  const [bas, son] = ip.split('%')[0].split('::'), b = bas ? bas.split(':') : [], k = son ? son.split(':') : [];
  const L = son === undefined ? b : b.concat(Array(Math.max(0, 8 - b.length - k.length)).fill('0'), k);
  return L.slice(0, 4).map(x => (parseInt(x, 16) || 0).toString(16)).join(':') + '::/64';
}
// Ranked: b (arayanın eki) için puanı en yakın bekleyen (eşitlikte en eski). İkisinden uzun bekleyenin aralığı geçerli; aynı oyuncu kendisiyle ve aynı ağdaki oyuncuyla eşleşmez.
export function esBulRanked(L, b, simdi) {
  const o = AG.RANKED.olcu, bAg = b.ag || b.ip; let en = null, enF = Infinity;
  for (const x of L) {
    const a = x.a;
    if (!a || a.durum !== 'bekle' || !a.ranked || a.ranked.uid === b.ranked.uid || simdi - a.t > RANKED_OMUR) continue;
    if (bAg && (a.ag || a.ip) === bAg) continue; // aynı ağ (v0.99.116)
    const f = Math.abs(a.ranked[o] - b.ranked[o]);
    if (f > AG.rankedAralik(simdi - Math.min(a.t, b.t))) continue;
    if (!en || f < enF || (f === enF && a.t < en.a.t)) { en = x; enF = f; }
  }
  return en;
}
// Odaya giden kimlikler (v0.99.128, Görev 51; oda.js ödülleri okur): a kuran, b misafir. say: maç başarımlara sayılır mı; Sıradan'da aynı oyuncu ve
// aynı ağdaki iki arama eşleşebilir ama sayılmaz (Ranked'de zaten eşleşmez).
export function odaKimlik(a, b) {
  const u = x => (x.ranked ? x.ranked.uid : x.uid) || null, g = x => x.ag || x.ip, ua = u(a), ub = u(b);
  return { say: !(ua && ua === ub) && !(g(a) && g(a) === g(b)), kuran: ua, misafir: ub };
}
// Eşleşme odası adı: 24 onaltılık hane (96 bit; tahmin edilemez, D1'e yazılmaz)
export function odaAdi() { return Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); }
export const ODA_AD = /^[0-9a-f]{24}$/;
