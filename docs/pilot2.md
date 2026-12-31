# İlk bölge oynanış pilotu 2 (Görev 109)

Açma: `?pilot2=1` (oturum boyunca kalır), `?pilot2=0` kapatır. Varsayılan kapalı. Kod: `js/pilot2.js`; ölçüm `node tools/pilot2-olcum.js`; test `node tools/pilot2-test.js`.
Kapsam: Hikâye 1–10. Günlük, Haftalık, Kapışma ve yarış kuyuları aynı. Törehan telefonda deneyip onaylamadan açılmaz.

## Bugünkü tahta (ölçüm, 31/12/2026)
- Tahta yan duvara yapışık dik bir panel (10 × 110 birim). Kanca halkaya saplanır gibi saplanır; gövdeyle çarpınca sekme yoktur, duvara doğru hız sıfırlanır.
- İlk 10 bölümde 20 tahta: 7'de 8, 8'de 7, 9'da 5. Bot 20'sine kancayla tutunuyor; ipsiz çarptığı yalnız 4.

## 109-A · Duvar paneli ve sekme
Törehan "çarp ve zıpla" derken duvardaki dik ahşap paneli kastetti (31/12). Asıl öğe panel, eğimli tahta ikincil.
- İpsizken panele çarpınca yatay hız ters döner (en az 420), yukarı hız 480 artar ve en az 700 birim/sn olur: düşerken çarpan da zıplar. Her panel bir uçuşta bir kez tam iter.
- Çıplak duvar zayıf iter (300); tutunmadan art arda sekmede payı %100, %70, %40, sonra 0. Tutununca sıfırlanır. Hız tavanı (1150) aynı.
- İp varken sekme yok. Akış sekmeyle ne artar ne kopar.
- Panel bugünkü gibi kanca hedefi: basınca kanca ahşaba da saplanabilir. Sekmek için basmadan uçulur.
- Yer (`PANEL`): her bölümde en az bir yeni panel. Ölçüt: dört tempodan en az üçünde, halkadan bırakınca uçulan yol panele varır.
- 4, 5, 6 ve 9'da karşı duvarda ikinci panel: duvardan duvara zincir. Dört tempoda da kurulur.
- İşaret: panelin yüzünde sakin ışık çizgisi ve iki ince yukarı ok. Çarpınca kısa parlar. 1. bölümde tek satır öğretim yazısı.
- Eğimli tahta yalnız 2, 6, 8 ve 10'da birer tane; artık yaylı çizilir. Kanca hedefi değildir, ipi kesmez, ipteyken içinden geçilir.

### Kazanç (bot; insan değil): `node tools/pilot2-olcum.js`
Orta oyuncu her halkada 0,25–0,45 sn asılı kalır. Panele uçunca bölümler %7–18, toplam %11 kısalır; bunun %4'ü panelin önünde erken bırakmaktan gelir. Karşı duvardaki ikinci panel süreye yalnız %1 katar: zincir his içindir.
Panelden haberi olmayan oyuncu yavaşlamaz. Halkada neredeyse hiç durmayan (0,05 sn) oyuncu ise panele uğrarsa %9 kaybeder: ip zaten daha hızlıdır.

## Yalıtım
Ayrı kayıt (`kuyu.pilot2`), ilk 10 bölüm baştan açık. Ateşböceği, görev, pass, sıralama, canlı maç yok. Motor dosyaları değişmedi: `KOSU_MOTOR` aynı, Worker dağıtımı gerekmez.
