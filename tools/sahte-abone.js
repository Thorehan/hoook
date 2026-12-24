// Sahte mağaza belgesi üretir (yerel deneme; İstişare 13). Yalnız tools/sahte-sunucu.js'in sunucusunda geçer, canlıda 422 alır.
//   node tools/sahte-abone.js '{"no":"D1","donem":300000,"kac":3}'      (bas yazılmazsa şu an; alanlar sunucu/src/abone.js → "sahte mağaza")
// Sonra: POST http://localhost:8767/abone/dogrula  Authorization: Bearer sahte.<uid>  { "magaza": "google", "belge": "<çıktı>" }
const A = require('../sunucu/src/abone.js'), { ABONE_SAHTE } = require('./sahte-sunucu.js');
const s = Object.assign({ no: 'D' + Date.now(), bas: Date.now(), donem: 300000, kac: 3 }, JSON.parse(process.argv[2] || '{}'));
A.sahteBelge(ABONE_SAHTE, s).then(b => console.log(b));
