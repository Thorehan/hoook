/* Hoook · nişan çizgisi ile atışın uyuşması (Fable Görev 29). Yalnız ölçüm: motor, nişan kuralı ve oyun değişmez.
   Oyundaki kare döngüsü başsız taklit edilir (js/game.js → frame): 60 Hz kare, kare başına 2 motor adımı (DT 1/120), adımlardan
   sonra bekleyen atış (bekleyeniAt), sonra çizim: drawAimMarkers'ın E.aim(sim, 0.25/0.75) sonucu ve nisanCizgi'nin uç kayması
   (NC_GECIS 100 ms, ncGuncelle/ncKonum'un kopyası), kamera (kameraIlerlet'in kopyası). Dokunuş iki kare arasında gelir: oyundaki
   pointerdown gibi E.aim(sim, f, dünyaX, dünyaY) (hassas dokunuş dahil), bekle → bekleyen, yoksa E.press (kilitliyse giriş tamponu).
   Oyuncu modeli karar anında ekrandaki çizgilere bakar (yukarıdaki hedefin yanı), insan gecikmesi (80–250 ms) sonra basar.
   Her atışta: karar karesindeki ve basıştan önceki son karedeki o yanın çizgi hedefi (ref) ile kancanın gerçekten tutunduğu ref.
     node tools/nisan-cizgi-olcum.js   [ortam: BOY=390x844 · DOKUN=bolge|hedef|fare|yok|hepsi · ESKI=1 · MOD=hikaye,gunluk,kapisma · SEYREK=n (her n. parkur)
                                        · ORNEK=1 ya da ORNEK=<neden> örnek satırları]  ~4 dk / dokunuş modeli
   Dokunuş modelleri (v0.99.95: dokunmatikte dokunuş yeri E.aim'e verilmez; ESKI=1 v0.99.94 gibi her dokunuşta verir): bolge
   (dokunmatik, başparmak ekranın alt %55–90'ında, bastığı yarıda; gerçek telefon), hedef (dokunmatik, çizginin gösterdiği halkanın
   üstüne ±18 px), fare (aynı yer, hassas açık: fare ve kalem), yok (dokunuş koordinatı yok, yalnız yarı: botlar gibi).
   Oyuncu tarzları: temkinli (ip sarılınca karar, bırak + bas), akis (ip ≤ 70'te bırakmadan bas), hava (ip ≤ 70'te bırak, havada
   karar), gec (bırak, tepe noktasını geçip düşerken karar). Durum = karar anındaki durum (ipte / yükselirken / düşerken).
   Neden sırası (ilk tutan): gecikme (yalnız karar tablosunda: çizgi karar ile basış arasında değişti, son kare doğruydu) · hassas (dokunuş halkanın 40 px yakınında, çizgisiz hedef seçildi) · bekle (çizgi bekleyen yukarı hedefi
   gösteriyordu, kanca başkasına) · tampon (kilitliyken basıldı, sonra yeniden nişan) · yolda (kanca hedefe atıldı, yolda başka şeye
   takıldı, ya da tutunmadan döndü) · kanat (kanatla uçarken basıldı: motor kancayı atmaz; v0.99.94'te çizgi görünürdü, v0.99.95'ten beri çizgi yok, basış eşleşmiş sayılır) · cizgiYok (çizgi yoktu, kanca bir şeye tutundu) · bos (çizgi vardı, kanca boşa gitti) · diger. */
'use strict';
const E = require('../js/engine.js');
const G = require('../js/gen.js');
const KP = require('../js/kapisma.js');
const C = E.CFG;

const BOY = (process.env.BOY || '390x844').split('x').map(Number);
const ORNEK = !!process.env.ORNEK;
const ESKI = process.env.ESKI === '1'; // v0.99.94 davranışı: dokunmatikte de hassas dokunuş
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- ekran (js/game.js → layout, camTarget, kameraIlerlet) ----------
function ekran(w, h) {
  const vw = Math.min(w, 480); let vh = h; if (vh / vw > 2.3) vh = vw * 2.3; if (vh < 360) vh = 360;
  return { viewW: Math.floor(vw), viewH: Math.floor(vh), K: Math.floor(vw) / C.W };
}
function Kamera(ek, sim, sonsuz) { this.ek = ek; this.sim = sim; this.sonsuz = sonsuz; this.camBak = 0; this.camV = 0; this.cam = this.hedef(); }
Kamera.prototype.hedef = function () {
  const vh = this.ek.viewH / this.ek.K, s = this.sim;
  const t = s.p.y - vh * (this.sonsuz ? 0.58 : 0.62) + this.camBak;
  if (this.sonsuz) return Math.min(s.startY + 80 - vh, t);
  return Math.max(-170, Math.min(s.H + 30 - vh, t));
};
Kamera.prototype.ilerlet = function (dt) {
  const vh = this.ek.viewH / this.ek.K, s = this.sim;
  if (s.status === 'play') { const vy = (s.p.y - s.p.py) / C.DT, bak = Math.max(-0.16, Math.min(0.05, vy / 2600)) * vh; this.camBak += (bak - this.camBak) * Math.min(1, dt * 2.2); }
  const target = this.hedef(), w = 11;
  this.camV += ((target - this.cam) * w * w - 2 * w * this.camV) * dt; this.cam += this.camV * dt;
};

// ---------- çizgi (js/game.js → ncHedef, ncGuncelle, ncKonum; NC_GECIS 100 ms) ----------
const NC_GECIS = 100, SURE = [];
function ncHedef(s, a) {
  if (!a || a.rescue || a.miss || a.kind === 'none') return null;
  const b = a.bekle || a;
  return { x: b.x, y: b.y, ref: b.ref || (Math.round(b.x) + ',' + Math.round(b.y)), bekle: !!a.bekle, asagi: !a.bekle && !(s.rope && s.rope.kind === 'anchor') && b.y > s.p.y + 5 };
}
function Cizgi() { this.yan = [null, null]; }
Cizgi.prototype.guncelle = function (i, h, t) {
  const y = this.yan[i];
  if (!h) { if (y && y.h) { y.cik = this.konum(y, t); y.cikT = t; y.h = null; } return; }
  if (!y || !y.h) { this.yan[i] = { h, ref: h.ref, from: null, t0: t, cik: null, cikT: 0, onceki: y && y.ref }; if (y && y.cik && t - y.cikT < NC_GECIS) { this.yan[i].from = y.cik; this.yan[i].t0 = t; } return; }
  if (h.ref !== y.ref) { y.from = this.konum(y, t); y.t0 = t; y.onceki = y.ref; y.ref = h.ref; }
  y.h = h;
};
Cizgi.prototype.konum = function (y, t) {
  const h = y.h; if (!h) return y.cik;
  if (!y.from) return { x: h.x, y: h.y };
  const k = Math.min(1, (t - y.t0) / NC_GECIS), e = 1 - Math.pow(1 - k, 3);
  const q = { x: y.from.x + (h.x - y.from.x) * e, y: y.from.y + (h.y - y.from.y) * e };
  if (k >= 1) y.from = null;
  return q;
};
// nisanCizgi: iki yan aynı hedefse sağ çizgi çizilmez (sol renk tek çizgi)
Cizgi.prototype.kare = function (s, L, R, t) {
  // v0.99.95: kanatla uçarken çizgi yok; boş atış kilidinde çok soluk (kayıtta 'soluk')
  const kanat = !ESKI && s.guc && s.guc.kanat > 0, soluk = !ESKI && E.kilitli(s);
  const rescue = L.rescue || R.rescue || kanat; let hl = rescue ? null : ncHedef(s, L), hr = rescue ? null : ncHedef(s, R);
  const ayniHedef = hl && hr && Math.hypot(hl.x - hr.x, hl.y - hr.y) < 4;
  this.guncelle(0, hl, t); this.guncelle(1, ayniHedef ? null : hr, t);
  // kayıt: o yanın gösterdiği hedef (aynı hedefse sağ yan da sol çizgiyi görür)
  const kay = i => { const y = this.yan[i]; if (!y || !y.h) return null; const kay = !!y.from && t - y.t0 < NC_GECIS; return { ref: y.h.ref, x: y.h.x, y: y.h.y, bekle: y.h.bekle, asagi: y.h.asagi, soluk, kayma: kay, onceki: kay ? y.onceki : null }; };
  const l = kay(0); let r = kay(1); if (!r && ayniHedef) r = l;
  return [l, r];
};

// ---------- parkurlar ----------
function parkurlar(mod) {
  const o = [];
  if (mod === 'hikaye') { for (let n = 1; n <= 83; n += 2) o.push({ ad: 'H' + n, yap: () => ({ s: E.createSim(G.createKisa(n)) }), sonsuz: false, maxT: 75 }); for (let n = 1; n <= 83; n += 6) o.push({ ad: 'H2-' + n, yap: () => ({ s: E.createSim(G.createKisaIkinci(n)) }), sonsuz: false, maxT: 75 }); }
  else if (mod === 'gunluk') { for (let sd = 1; sd <= 24; sd++) o.push({ ad: 'G' + sd, yap: () => ({ s: E.createSim(G.createEndless(9000 + sd * 7919, null, { kor: true, cark: true, akinti: true, zincirHalka: true })) }), sonsuz: true, maxT: 90 }); }
  else if (mod === 'kapisma') { ['yaris', 'otuz', 'su'].forEach(m => KP.HAVUZ[m].slice(0, 10).forEach(td => o.push({ ad: 'K' + m + td, yap: () => { const T = new KP.Taraf(m, KP.parkur(m, td, null, null, null), null); return { s: T.s, T }; }, sonsuz: true, maxT: 60 }))); }
  return o;
}

// ---------- oyuncu modelleri ----------
// tarz: temkinli (ip sarılınca bırak + bas, tek parmak), akis (ip ≤ 70'te bırakmadan bas: iki parmak), hava (ip ≤ 70'te bırak,
// havada çizgiye bakıp bas), gec (bırak, tepe noktasını geçip düşerken bas)
const TARZ = ['temkinli', 'akis', 'hava', 'gec'];
function durumAd(s) { if (s.rope && s.rope.kind === 'anchor') return 'ipte'; return s.p.y - s.p.py < 0 ? 'yukselirken' : 'duserken'; }
function yanSec(L, R) { // oyuncunun gördüğü: çizgi/işaret yukarıdakinin yanı (tools/nisan.js → play seçimi)
  const yy = a => (a.bekle || a).y, ok = a => !a.miss || a.bekle;
  if (L.rescue || R.rescue) return L.rescue ? 0.25 : 0.75;
  if (!L.miss && !L.bekle && !R.miss && !R.bekle) return L.y <= R.y ? 0.25 : 0.75;
  if (!L.miss && !L.bekle && L.tier === 0) return 0.25;
  if (!R.miss && !R.bekle && R.tier === 0) return 0.75;
  if (ok(L) && ok(R)) return yy(L) <= yy(R) ? 0.25 : 0.75;
  if (ok(L)) return 0.25; if (ok(R)) return 0.75; return null;
}
function tutulan(s) { const r = s.rope; if (!r) return null; if (r.kind === 'box') return r.box; if (r.target === 'goal') return 'goal'; return r.ref || (Math.round(r.x) + ',' + Math.round(r.y)); }

function kostur(pk, tarz, dokun, ek, seed, top) {
  const P = pk.yap(), s = P.s, r = rng(seed), kam = new Kamera(ek, s, pk.sonsuz), cz = new Cizgi();
  const sure = [null, null]; let frame = 0, bekleyen = null, plan = null, durum = 'karar', d0 = 0, son = [null, null], kayit = null, Ls = null, Rs = null;
  const adim = () => { if (P.T) P.T.adim(); else E.step(s); };
  const fr = () => Math.round((0.08 + r() * 0.17) * 60); // 80–250 ms
  const tKare = () => frame * 1000 / 60;
  function bas(f, tap) { // js/game.js → pointerdown
    // js/game.js → pointerdown (v0.99.95): dokunmatikte dokunuş yeri E.aim'e verilmez, yalnız fare ve kalemde (ESKI=1: v0.99.94, her dokunuşta)
    const hassasAcik = !!tap && (tap.fare || ESKI);
    const base = E.aim(s, f), tgt = hassasAcik ? E.aim(s, f, tap.x, tap.y) : base;
    const bb = base.bekle || base, tb = tgt.bekle || tgt;
    kayit.halkaDokun = !!tap && E.candidates(s).some(c => c.kind === 'ring' && Math.hypot(tap.x - c.x, tap.y - c.y) < 40);
    kayit.hassas = hassasAcik && (Math.hypot(bb.x - tb.x, bb.y - tb.y) > 1 || !!base.bekle !== !!tgt.bekle);
    kayit.kanat = !!(s.guc && s.guc.kanat > 0); kayit.kilitli = E.kilitli(s); kayit.aimBekle = !!tgt.bekle; kayit.ilkHedef = { x: tb.x, y: tb.y, kind: tb.kind, miss: !!tgt.miss };
    if (tgt.bekle) { bekleyen = { f, son: s.t + C.BEKLE_SN }; return; }
    bekleyen = null; kayit.atilan = { x: tgt.x, y: tgt.y, miss: !!tgt.miss, gec: !!tgt.gec, ref: tgt.ref }; E.press(s, tgt.x, tgt.y, { rescue: !!tgt.rescue, keep: !!tgt.miss, f: tgt.f }); kayit.yakin = s.hook && s.hook.yakin;
  }
  function bekleyeniAt() { // js/game.js → bekleyeniAt
    if (!bekleyen || s.status !== 'play') { bekleyen = null; return; }
    const a = E.aim(s, bekleyen.f), vy = (s.p.y - s.p.py) / C.DT;
    if (a.bekle && s.t < bekleyen.son && vy < 0) return;
    bekleyen = null; kayit.atilan = { x: a.x, y: a.y, miss: !!a.miss, gec: !!a.gec, ref: a.ref }; kayit.bekleSonra = true; E.press(s, a.x, a.y, { rescue: !!a.rescue, keep: !!a.miss, f: a.f }); kayit.yakin = s.hook && s.hook.yakin;
  }
  function dokunus(f, hedefCizgi) {
    if (dokun === 'yok') return null;
    const K = ek.K;
    if ((dokun === 'hedef' || dokun === 'fare') && hedefCizgi) { // çizginin gösterdiği halkanın üstüne (karar anındaki ekran yeri), ±18 px
      const g = () => (r() + r() + r() - 1.5) * 18 * 1.15;
      const sx = hedefCizgi.x * K + g(), sy = (hedefCizgi.y - hedefCizgi.cam) * K + g();
      return { x: sx / K, y: kam.cam + sy / K, sx, sy, fare: dokun === 'fare' };
    }
    // başparmak bölgesi: bastığı yarıda, ekranın alt %55–90'ı
    const sx = (f < 0.5 ? 0.06 + r() * 0.38 : 0.56 + r() * 0.38) * ek.viewW, sy = (0.55 + r() * 0.35) * ek.viewH;
    return { x: sx / K, y: kam.cam + sy / K, sx, sy };
  }
  function bitir() {
    const k = kayit; kayit = null; if (!k) return;
    const at = k.tut;
    const sonuc = (cizRef, kim) => {
      if (cizRef === undefined) return null;
      const cz = cizRef ? cizRef.ref : null;
      if (cz === at) return 'eslesti';
      if (kim === 'karar' && k.cizSon && k.cizSon.ref === at) return 'gecikme'; // çizgi karar ile basış arasında değişti; son kare doğru
      if (k.kanat) return 'kanat'; // kanatla uçarken kanca atılmaz (motor); ESKI=1'de çizgi yine çizilir
      if (k.hassas) return 'hassas';
      if (k.aimBekle && k.bekleSonra) return 'bekle';
      if (k.kilitli) return 'tampon';
      if (!cz && at) return 'cizgiYok';
      if (cz && !at) return k.atilan && k.atilan.miss ? 'bos' : 'yolda';
      if (k.atilan && !k.atilan.miss) return 'yolda';
      return 'diger';
    };
    const nS = sonuc(k.cizSon, 'son'), nK = sonuc(k.cizKarar, 'karar');
    const kk = k.cizKarar, kr = kk && at && k.rx != null ? { uzak: Math.hypot(k.rx - k.px, k.ry - k.py) > Math.hypot(kk.x - k.px, kk.y - k.py) + 20, yukari: k.ry < kk.y - 20, asagi: k.ry > kk.y + 20, kararHedefAltta: kk.y > k.py + 5 } : null;
    top.push({ kr, pk: pk.ad, tarz, durum: k.durum, son: nS, karar: nK, kayma: !!(k.cizSon && k.cizSon.kayma), kaymaOnceki: k.cizSon && k.cizSon.kayma ? k.cizSon.onceki === at : false,
      halkaDokun: k.halkaDokun, asagi: k.asagi, uzak: k.uzak, tTur: k.tTur, yakinda: k.yakinda, yoldaTur: k.atilan ? (k.atilan.ref === at ? 'atilanTutuldu' : k.atilan.gec ? 'gec' : (k.atilan.ref && (k.atilan.ref.sw || k.atilan.ref.cark || k.atilan.ref.makara || k.atilan.ref.yuzen)) ? 'hareketli' : 'baska') : 'yok', hassas: k.hassas, cizAsagi: !!(k.cizSon && k.cizSon.asagi), cizBekle: !!(k.cizSon && k.cizSon.bekle), cizSoluk: !!(k.cizSon && k.cizSon.soluk), at: at != null, ornek: k.ornek });
  }
  while (s.status === 'play' && s.t < pk.maxT) {
    // ---- motor ----
    for (let i = 0; i < 2 && s.status === 'play'; i++) {
      adim();
      if (kayit && kayit.atilan && kayit.tut === undefined) { // atılan kancanın sonucu
        if (s.rope && !s.hook && s.t > kayit.tB) { const tu = tutulan(s); kayit.tut = tu; const tr = s.rope.ref; kayit.tTur = tr && typeof tr === 'object' ? ((tr.sw ? 'sarkac' : '') + (tr.cark ? 'cark' : '') + (tr.makara ? 'makara' : '') + (tr.yuzen ? 'yuzen' : '') + (tr.w ? 'ahsap' : '')) || 'halka' : String(tr); kayit.yakinda = !!(kayit.yakin && kayit.yakin.indexOf(tr) >= 0); const ry = s.rope.kind === 'box' ? s.rope.box.y : s.rope.y, rx = s.rope.kind === 'box' ? s.rope.box.x : s.rope.x;
          kayit.rx = rx; kayit.ry = ry; kayit.asagi = ry > kayit.py + 5; kayit.uzak = kayit.cizSon && kayit.cizSon.ref !== tu ? Math.hypot(rx - kayit.px, ry - kayit.py) > Math.hypot(kayit.cizSon.x - kayit.px, kayit.cizSon.y - kayit.py) + 20 : false;
          if (ORNEK && kayit.cizSon && kayit.cizSon.ref !== tu) kayit.ornek = `${pk.ad} t=${s.t.toFixed(2)} ${kayit.durum} çizgi (${kayit.cizSon.x | 0},${kayit.cizSon.y | 0}) → tutundu (${rx | 0},${ry | 0}) Çıra (${kayit.px | 0},${kayit.py | 0}) hassas=${kayit.hassas} atılan=${kayit.atilan ? (kayit.atilan.x | 0) + ',' + (kayit.atilan.y | 0) + (kayit.atilan.ref === tu ? '(=tutunulan)' : kayit.atilan.ref === kayit.cizSon.ref ? '(=çizgi)' : '') : '-'} kilitli=${kayit.kilitli} bekle=${kayit.aimBekle} dokunuş=${kayit.dok ? (kayit.dok.sx | 0) + ',' + (kayit.dok.sy | 0) : '-'}`;
          bitir(); }
        else if (!s.hook && !s.rope) { kayit.tut = null; kayit.tTur = 'kancaYok'; bitir(); }
        else if (s.hook && s.hook.state === 'back') { const ev = s.events.slice(-6).map(e => e.type).filter(t => t === 'clink' || t === 'miss' || t === 'detach'); kayit.tut = null; kayit.tTur = 'geriDondu:' + (ev.pop() || '?') + ':pressed=' + s.pressed + ':d=' + Math.round(Math.hypot(s.hook.x - s.hook.ox, s.hook.y - s.hook.oy)) + '/' + Math.round(Math.hypot(kayit.atilan.x - s.hook.ox, kayit.atilan.y - s.hook.oy)); bitir(); }
      }
    }
    if (bekleyen) bekleyeniAt();
    // tampondan atılan: motor tamponAt ile atar (kayit.atilan yok); kancayı yakala
    if (kayit && !kayit.atilan && kayit.kilitli && !s.tampon && s.hook && s.hook.state === 'fly') kayit.atilan = { x: s.hook.x + s.hook.dx * 300, y: s.hook.y + s.hook.dy * 300, miss: !!s.hook.keep };
    if (kayit && s.t - kayit.tB > 1.5 && kayit.tut === undefined) { kayit.tut = tutulan(s); kayit.tTur = "zamanAsimi:" + (kayit.atilan ? "atildi" : "atilmadi") + (s.hook ? ":kanca-" + s.hook.state : "") + (s.rope ? ":ip-" + s.rope.kind : "") + (bekleyen ? ":bekleyen" : "") + (s.tampon ? ":tampon" : ""); bitir(); }
    // ---- çizim ----
    frame++;
    const t = tKare();
    Ls = E.aim(s, 0.25); Rs = E.aim(s, 0.75);
    son = cz.kare(s, Ls, Rs, t);
    { const dd = durumAd(s); for (let q = 0; q < 2; q++) { const rf = son[q] ? son[q].ref : null; const cur = sure[q];
      if (!cur || cur.ref !== rf) { if (cur && cur.ref) SURE.push({ d: cur.d, ms: t - cur.t0 }); sure[q] = { ref: rf, t0: t, d: dd }; } } }
    kam.ilerlet(1 / 60);
    if (s.status !== 'play') break;
    // ---- oyuncu ----
    if (plan) {
      if (plan.birakKare != null && frame >= plan.birakKare) { E.release(s); plan.birakKare = null; }
      if (frame >= plan.basKare) {
        const f = plan.f, cs = son[f < 0.5 ? 0 : 1];
        kayit = { tB: s.t, durum: plan.durum, cizKarar: plan.ciz, cizSon: cs ? Object.assign({}, cs) : null, px: s.p.x, py: s.p.y, hassas: false };
        const dok = dokunus(f, plan.hedef); kayit.dok = dok;
        bas(f, dok);
        plan = null; durum = 'atis'; d0 = s.t;
      }
      continue;
    }
    const kur = (birakSimdi, gecikmeKare) => {
      const f = yanSec(Ls, Rs); if (f == null) return false;
      const cs = son[f < 0.5 ? 0 : 1];
      if (birakSimdi) E.release(s);
      const g = gecikmeKare;
      plan = { f, basKare: frame + g, durum: durumAd(s), ciz: cs ? Object.assign({}, cs) : null, hedef: cs ? { x: cs.x, y: cs.y, cam: kam.cam } : null,
        birakKare: tarz === 'temkinli' && s.rope ? frame + Math.max(1, g - 2 - Math.floor(r() * 4)) : null };
      return true;
    };
    if (durum === 'karar') { if (!kur(false, fr())) d0 = s.t; continue; }
    if (durum === 'atis') {
      if (!kayit) { durum = s.rope ? 'asili' : 'karar'; d0 = s.t; }
      continue;
    }
    if (durum === 'asili') {
      if (!s.rope) { durum = 'karar'; continue; }
      const sp = Math.hypot(s.p.x - s.p.px, s.p.y - s.p.py) / C.DT;
      if (tarz === 'temkinli') { if (s.t - d0 > 1.6 || (s.rope.len <= C.MIN_LEN + 0.01 && sp < 120)) { if (kur(false, fr())) durum = 'plan'; } }
      else if (tarz === 'akis') { if (s.t - d0 > 1.2 || s.rope.len <= 70) { if (kur(false, fr())) durum = 'plan'; } }
      else if (tarz === 'hava') { if (s.t - d0 > 1.2 || s.rope.len <= 70) { E.release(s); durum = 'havaBekle'; d0 = s.t; } }
      else if (tarz === 'gec') { if (s.t - d0 > 1.2 || s.rope.len <= 70) { E.release(s); durum = 'gecBekle'; d0 = s.t; } }
      continue;
    }
    if (durum === 'havaBekle') { if (s.t - d0 >= 0.06) { if (kur(false, fr())) durum = 'plan'; } continue; }
    if (durum === 'gecBekle') { if (s.p.y - s.p.py > 0 && s.t - d0 > 0.1) { if (kur(false, fr())) durum = 'plan'; } continue; }
  }
  if (kayit) { kayit.tut = tutulan(s); bitir(); }
}

// ---------- çalıştır ----------
const MODLAR = (process.env.MOD || 'hikaye,gunluk,kapisma').split(',');
const SEYREK = +process.env.SEYREK || 1; // her n. parkur (hızlı deneme)
const DOKUNLAR = process.env.DOKUN === 'hepsi' ? ['yok', 'bolge', 'hedef', 'fare'] : [process.env.DOKUN || 'bolge'];
const ek = ekran(BOY[0], BOY[1]);
console.log(`Ekran ${BOY.join('×')}: tuval ${ek.viewW}×${ek.viewH}, K ${ek.K.toFixed(3)} (40 dünya px = ${(40 * ek.K).toFixed(0)} ekran px)`);
const NEDEN = ['gecikme', 'kanat', 'hassas', 'bekle', 'tampon', 'yolda', 'cizgiYok', 'bos', 'diger'];
for (const dokun of DOKUNLAR) {
  const top = [];
  MODLAR.forEach(mod => parkurlar(mod).filter((_, i) => i % SEYREK === 0).forEach((pk, i) => TARZ.forEach((tz, j) => { const n0 = top.length; kostur(pk, tz, dokun, ek, 1 + i * 31 + j * 7, top); for (let q = n0; q < top.length; q++) top[q].mod = mod; })));
  console.log(`\n=== dokunuş: ${dokun} (${dokun === 'yok' ? 'yalnız yarı, botlar gibi' : dokun === 'bolge' ? 'başparmak bölgesi, alt %55–90, dokunmatik' : dokun === 'hedef' ? 'çizginin gösterdiği halkanın üstü ±18 px, dokunmatik' : 'fare: çizginin gösterdiği halkanın üstü ±18 px, hassas açık'}${ESKI ? ', ESKİ: dokunmatikte de hassas (v0.99.94)' : ''}) · ${top.length} atış ===`);
  console.log(`Dokunuş bir halkanın 40 birim yakınındaydı: ${top.filter(x => x.halkaDokun).length}`);
  const tablo = (baslik, alan) => {
    console.log(`\n-- ${baslik} --`);
    console.log('mod      durum        atış  uyuşmaz  %     ' + NEDEN.map(n => n.padStart(8)).join(''));
    MODLAR.forEach(m => ['ipte', 'yukselirken', 'duserken', 'hepsi'].forEach(d => {
      const a = top.filter(x => x.mod === m && (d === 'hepsi' || x.durum === d) && x[alan] != null); if (!a.length) return;
      const u = a.filter(x => x[alan] !== 'eslesti');
      console.log(`${m.padEnd(8)} ${d.padEnd(12)} ${String(a.length).padStart(5)} ${String(u.length).padStart(7)}  ${(100 * u.length / a.length).toFixed(1).padStart(4)}  ` + NEDEN.map(n => String(u.filter(x => x[alan] === n).length).padStart(8)).join(''));
    }));
  };
  tablo('basıştan önceki son karedeki çizgi ↔ tutunulan', 'son');
  tablo('karar anındaki çizgi (80–250 ms önce) ↔ tutunulan', 'karar');
  const ky = top.filter(x => x.kayma), kyU = ky.filter(x => x.son !== 'eslesti');
  console.log(`\nUç kayarken (100 ms) basılan: ${ky.length} / ${top.length} (%${(100 * ky.length / top.length).toFixed(1)}); bunlarda son kare uyuşmaz ${kyU.length}; kancanın tutunduğu = kaymadan önceki hedef ${ky.filter(x => x.kaymaOnceki).length}`);
  const ka = top.filter(x => x.karar !== 'eslesti' && x.son === 'eslesti');
  console.log(`Karar anı ≠ son kare (çizgi karar ile basış arasında değişti, son kare tutunulanla aynı): ${ka.length}`);
  const gk = top.filter(x => x.karar === 'gecikme' && x.kr);
  ['ipte', 'yukselirken', 'duserken'].forEach(d => { const a = gk.filter(x => x.durum === d); if (!a.length) return;
    console.log(`Gecikme (${d}, ${a.length}): tutunulan karar hedefinden uzak ${a.filter(x => x.kr.uzak).length}, daha yukarıda ${a.filter(x => x.kr.yukari).length}, daha aşağıda ${a.filter(x => x.kr.asagi).length}; basışta karar hedefi Çıra'nın altında kalmış ${a.filter(x => x.kr.kararHedefAltta).length}`); });
  ['ipte', 'yukselirken', 'duserken'].forEach(d => { const a = SURE.filter(x => x.d === d).map(x => x.ms).sort((u, v) => u - v); if (!a.length) return;
    const q = f => Math.round(a[Math.floor(a.length * f)]); console.log(`Çizgi hedefinin aynı kalma süresi (${d}, ${a.length} parça): %25 ${q(0.25)} ms, ortanca ${q(0.5)} ms, %75 ${q(0.75)} ms; 250 ms'den kısa ${(100 * a.filter(x => x < 250).length / a.length).toFixed(0)}%`); });
  SURE.length = 0;
  const ha = top.filter(x => x.hassas);
  console.log(`Hassas dokunuş devreye girdi: ${ha.length} (%${(100 * ha.length / top.length).toFixed(1)}); bunların aşağı tutunması ${ha.filter(x => x.asagi).length}, çizgi hedefinden uzağa ${ha.filter(x => x.uzak).length}`);
  const uz = top.filter(x => x.son !== 'eslesti' && x.at);
  console.log(`Uyuşmazlıkta tutunulan: aşağı (Çıra'nın altında) ${uz.filter(x => x.asagi).length}, çizginin hedefinden ≥20 px uzak ${uz.filter(x => x.uzak).length} / ${uz.length}`);
  console.log(`Çizgi soluk (kilit) iken basılan: ${top.filter(x => x.cizSoluk).length}, bunlarda son kare uyuşmaz ${top.filter(x => x.cizSoluk && x.son !== 'eslesti').length}`);
  console.log(`Çizgi kesikli (aşağı hedef) gösterirken basılan: ${top.filter(x => x.cizAsagi).length}; bekleyen (yarı saydam) gösterirken: ${top.filter(x => x.cizBekle).length}`);
  const yo = top.filter(x => x.son === 'yolda'), yt = {}; yo.forEach(x => { yt[x.yoldaTur] = (yt[x.yoldaTur] || 0) + 1; });
  const yt2 = {}; yo.forEach(x => { const k2 = String(x.tTur).replace(/:d=.*$/, '') + (x.yakinda ? '+atışta Çıra değiyordu' : ''); yt2[k2] = (yt2[k2] || 0) + 1; });
  console.log('"yolda" tutunulan türü: ' + JSON.stringify(yt2));
  console.log('"yolda" ayrıntısı (son kare): ' + JSON.stringify(yt) + ' (atilanTutuldu: kanca çizgiden başka hedefe atıldı ve ona tutundu; gec: geç basma payı; hareketli: sarkaç/çark/makara)');
  if (ORNEK) top.filter(x => x.ornek && (process.env.ORNEK === '1' || x.son === process.env.ORNEK)).slice(0, 14).forEach(x => console.log('  · ' + x.son + ' ' + x.ornek));
}
