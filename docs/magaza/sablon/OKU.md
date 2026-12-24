# Bağlantı dosyası şablonları

Hiçbiri yayında değil. Yol kararı [baglantilar.md](../baglantilar.md) içinde; öneri A + C.

| Dosya | Nereye | Doldurulacak |
|---|---|---|
| `assetlinks.json` | `https://thorehan.github.io/.well-known/assetlinks.json` | Play Console → App integrity'deki imza parmak izi (SHA-256) ve yükleme anahtarınınki |
| `apple-app-site-association` (uzantısız) | aynı klasör | Apple Team ID |
| `niyet-suzgeci.xml` | `AndroidManifest.xml` | hiçbir şey |

- Dosyalar alanın **kökünde** durur, `/hoook/` altında çalışmaz; HTTPS, yönlendirmesiz, JSON içerik türüyle sunulur ([Android](https://developer.android.com/training/app-links/configure-assetlinks), 24/12/2026).
- Android süzgeci yalnız `/hoook/` adresini alır; `privacy.html` ve `hesap-sil.html` tarayıcıda açılmaya devam eder. `?` sorgusuz açılan oyun adresi de uygulamayı açar.
- Parmak izi gizli değildir. İmza anahtarı ve parolası gizlidir, depoya girmez.
- Aynı kök depoya `app-ads.txt` de konur ([reklam.md](../reklam.md) §6).
