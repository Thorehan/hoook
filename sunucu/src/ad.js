// Hoook · oyuncu adı süzgeci (skor tablosu ve arkadaş odası)
// Ad: oyundaki temizAd ile aynı, ayrıca kaba sözcük süzgeci (sözcük başında eşleşir; "Işık", "Sıkı" gibi adlar takılmaz:
// noktasız ı ayrı harf sayılır).
export const VARSAYILAN = 'Tırmanıcı'; // boş, kaba ya da gizlenmiş ad
export const KABA = ['amk', 'amina', 'aminak', 'amcik', 'amına', 'amın', 'amcık', 'orospu', 'oruspu', 'pic', 'sik', 'sikis', 'yarak', 'yarrak', 'got', 'gotveren', 'pezevenk', 'kahpe', 'ibne', 'yavsak', 'serefsiz', 'fuck', 'shit', 'bitch', 'cunt', 'nigger', 'nigga', 'dick', 'pussy'];
function sade(s) {
  return s.toLocaleLowerCase('tr').replace(/i̇/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/\$/g, 's').replace(/@/g, 'a');
}
export function temizAd(s) {
  const ad = String(s || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (!ad) return VARSAYILAN;
  const sozcukler = sade(ad).split(/[^a-zı]+/).filter(Boolean), bitisik = sozcukler.join('');
  if (sozcukler.some(w => KABA.some(k => w.startsWith(k) && (k.length >= 4 || w.length <= k.length + 2))) || KABA.some(k => k.length >= 4 && bitisik.includes(k))) return VARSAYILAN;
  return ad;
}

