// Hoook · genel eşleşme kuyruğu çekirdeği (Görev 5b, v0.99.61; docs/istisare-11-canli.md). Saf kurallar: ağ, saat ya da depo bilmez.
// Cloudflare'de kuyruk nesnesi (kuyruk.js) kullanır, yerelde sahte sunucu (tools/sahte-sunucu.js); testler doğrudan çağırır.
// Bekleyenler depoda değil, kuyruk nesnesinin soket eklerinde durur ({ durum, mod, t, ip }); nesne uyuyup uyanınca da kaybolmaz.
// Kural (Fable 07/12): mod başına kuyruk, ilk gelen ilk eşleşir, gizli güç yok. Parkur ve halka türleri eşleşme odasında belirlenir
// (iki tarafın en küçük enY'si, arkadaş odası kuralı); kuyruk yalnız modu ve protokolü bilir.
// Protokol (istemci → kuyruk): ara {p, mod, ayar?} · iptal · ping
// v0.99.111 (Görev 39): mod 'tirman' (tırmanma yarışı denemesi, AG.ESLESME_MODLAR) ayrı kuyrukta; ayar {tavan sn, boy m} kuyruk anahtarına
// girer (AG.kuyrukAnahtar): yalnız tavanı ve uzunluğu aynı olanlar eşleşir. Öbür modların araması ve yanıtları bayt bayt aynı.
// Kuyruk → istemci: sira {mod} (kuyruğa girdin) · eslesti {oda, token, koltuk, mod} · iptal (çıktın) · hata {kod: gecersiz | surum | cok | sure | sunucu}
import AG from '../../js/kapisma-ag.js';

export const KUYRUK_OMUR = 60e3; // bir arama en çok 60 sn bekler (istemci 15 sn'de bota düşer; bu yalnız asılı kalmış soketler için)
export const IP_UST = 4;         // aynı IP'den aynı anda en çok 4 arama (aynı evdeki iki telefon sığar)
export const ARA_UST = 512;      // kuyruk iletisinin en çok uzunluğu (bayt)

// "ara" iletisini denetler: { mod, p } ya da { hata }
export function araDogrula(m) {
  if (!m || m.t !== 'ara') return { hata: 'gecersiz' };
  if (!AG.PROTOKOL_DESTEK.includes(m.p)) return { hata: 'surum' };
  if (!AG.ESLESME_MODLAR.includes(m.mod)) return { hata: 'gecersiz' };
  if (m.mod === 'tirman') { const ayar = AG.tirmanAyar(m.ayar); return { mod: m.mod, p: m.p, ayar, anahtar: AG.kuyrukAnahtar(m.mod, ayar) }; }
  return { mod: m.mod, p: m.p };
}
// Süresi dolmuş bekleyenler (kapatılacak)
export function eskiler(L, simdi) { return L.filter(x => x.a && x.a.durum === 'bekle' && simdi - x.a.t > KUYRUK_OMUR); }
// Bu IP'nin kuyrukta (bekleyen ya da eşleşen) kaç araması var
export function ipSay(L, ip) { return L.filter(x => x.a && x.a.ip === ip && (x.a.durum === 'bekle' || x.a.durum === 'eslesiyor')).length; }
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
// Eşleşme odası adı: 24 onaltılık hane (96 bit; tahmin edilemez, D1'e yazılmaz)
export function odaAdi() { return Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); }
export const ODA_AD = /^[0-9a-f]{24}$/;
