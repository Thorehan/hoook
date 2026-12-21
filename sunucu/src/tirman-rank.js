// Hoook · tırmanma yarışı Ranked puanı (v0.99.113, Fable Görev 41; docs/yaris.md → Ranked). D1 tablosu tirman_rank (göç goc/002-tirman-rank.sql).
// Puanı yalnız buradaki kod yazar: kuyruk (kuyruk.js) okur, oda (oda.js) kendi verdiği kararla yazar; istemcinin puan bildirdiği hiçbir yol yok.
// Kural bugünkü Ranked'inki (js/rank.js isle): galibiyet +25, yenilgi kademeye göre −10 … −25, puan 0'ın altına inmez; gizli güç Elo (başlangıç
// 1000, K 32). Tek ek: beraberlikte görünen puan değişmez, gizli güç Elo'nun yarım sonucuyla biraz oynar. Özel görev puanı yok.
// Sezon: takvim ayı (Türkiye saati, bugünkü Ranked'in ay anahtarı). Yeni ayda puan ve sayılar sıfırdan; gizli güç önceki sezondan taşınır (rank.js kuralı).
import RNK from '../../js/rank.js';

const GUN_KAYMA = 3 * 3600e3;
export const sezonAy = ms => new Date(ms + GUN_KAYMA).toISOString().slice(0, 7);

let varMi = false; // tablo bir kez görülünce bu Worker örneği boyunca var sayılır
export async function tabloVar(env) {
  if (varMi) return true;
  try { await env.DB.prepare('SELECT mac FROM tirman_rank LIMIT 1').first(); varMi = true; } catch (e) { return false; }
  return true;
}
const satirOku = (env, uid) => env.DB.prepare('SELECT * FROM tirman_rank WHERE uid = ? ORDER BY sezon DESC LIMIT 1').bind(uid).first();
const kayit = (s, sezon) => (s && s.sezon === sezon
  ? { sezon, puan: s.puan, guc: s.guc, mac: s.mac, galip: s.galibiyet, yenik: s.yenilgi, ber: s.berabere, enIyi: s.en_iyi, supheli: s.supheli, sonMac: s.son_mac }
  : { sezon, puan: 0, guc: s ? s.guc : RNK.ELO_BAS, mac: 0, galip: 0, yenik: 0, ber: 0, enIyi: 0, supheli: 0, sonMac: null });
// Oyuncunun bu sezonki rankı (satır yoksa başlangıç değerleri; hiçbir şey yazmaz)
export async function rankOku(env, uid, sezon) { return kayit(await satirOku(env, uid), sezon); }
// İstemciye giden görünüm: kimlik, gizli güç ve şüpheli sayacı yok
export function gorunum(r) { return { sezon: r.sezon, puan: r.puan, mac: r.mac, galibiyet: r.galip, yenilgi: r.yenik, berabere: r.ber, enIyi: r.enIyi }; }

// Saf hesap: r kaydı + sonuc 'galip' | 'yenik' | 'berabere' → { r: yeni kayıt, d: değişim (rank.js isle dönüşü) }
export function hesap(r, sonuc, rakipGuc) {
  const k = Object.assign(RNK.yeni(r.sezon), { puan: r.puan, guc: r.guc, mac: r.mac, galip: r.galip, yenik: r.yenik, ber: r.ber, enIyi: r.enIyi });
  const d = RNK.isle(k, { sonuc, gorev: false, rakipGuc });
  if (sonuc === 'berabere') k.guc = Math.round((k.guc + RNK.ELO_K * (0.5 - RNK.beklenen(k.guc, rakipGuc))) * 10) / 10;
  return { r: Object.assign({}, r, { puan: k.puan, guc: k.guc, mac: k.mac, galip: k.galip, yenik: k.yenik, ber: k.ber, enIyi: k.enIyi }), d };
}
// Bir oyuncunun satırını günceller. sonuc null: şüpheli maç, puan yazılmaz; suphe true ise sayaç artar. Aynı maç ikinci kez yazılmaz (son_mac);
// okuma ile yazma arasında satır değiştiyse (iki sekme) yeniden okunur.
async function oyuncuYaz(env, mac, sezon, uid, sonuc, rakipGuc, suphe, simdi) {
  for (let i = 0; i < 4; i++) {
    const r = await rankOku(env, uid, sezon);
    if (r.sonMac === mac) return Object.assign({ yazildi: true }, gorunum(r));
    if (!sonuc && !suphe) return Object.assign({ supheli: true }, gorunum(r));
    await env.DB.prepare('INSERT OR IGNORE INTO tirman_rank (uid, sezon, guc, guncel) VALUES (?, ?, ?, ?)').bind(uid, sezon, r.guc, simdi).run();
    const h = sonuc ? hesap(r, sonuc, rakipGuc) : { r: Object.assign({}, r, { supheli: r.supheli + 1 }), d: null }, y = h.r;
    const q = await env.DB.prepare('UPDATE tirman_rank SET puan = ?, guc = ?, mac = ?, galibiyet = ?, yenilgi = ?, berabere = ?, en_iyi = ?, supheli = ?, son_mac = ?, guncel = ? WHERE uid = ? AND sezon = ? AND mac = ? AND supheli = ?')
      .bind(y.puan, y.guc, y.mac, y.galip, y.yenik, y.ber, y.enIyi, y.supheli, mac, simdi, uid, sezon, r.mac, r.supheli).run();
    if (!(q.meta && q.meta.changes)) continue;
    if (!h.d) return Object.assign({ supheli: true }, gorunum(y));
    return Object.assign(gorunum(y), { degisim: { once: h.d.once, sonra: h.d.sonra, kazanc: h.d.kazanc, kOnce: h.d.kOnce, kSonra: h.d.kSonra, atladi: h.d.atladi, dustu: h.d.dustu } });
  }
  throw new Error('rank yazılamadı');
}
// Odanın kararını yazar. R: oda çekirdeğinin D.ranked'i (is dolu). Dönüş: { kuran, misafir } istemci görünümleri
export async function macYaz(env, mac, R, simdi) {
  const is = R.is, sp = !!(is.supheli.kuran || is.supheli.misafir), o = {};
  for (const [k, b] of [['kuran', 'misafir'], ['misafir', 'kuran']]) {
    const sonuc = sp ? null : is.kazanan === 'berabere' ? 'berabere' : is.kazanan === k ? 'galip' : 'yenik';
    o[k] = await oyuncuYaz(env, mac, R.sezon, R.k[k].uid, sonuc, R.k[b].guc, !!is.supheli[k], simdi);
  }
  return o;
}
