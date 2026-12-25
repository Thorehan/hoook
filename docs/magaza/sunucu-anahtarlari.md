# Sunucunun mağaza anahtarları (hesap açılınca)

> Görev 88 (v0.99.187). Kod hazır; aşağıdaki değerler girilene kadar `/abone/saglik` iki mağaza için `false` döner ve satın alma doğrulanmaz.
> **Değerler yalnız Törehan tarafından girilir.** Dosyaya, belgeye, sohbete yazılmaz. İndirilen anahtar dosyaları depo klasörüne konmaz.
> Adımlar resmî belgelerden (25/12/2026); ekranlar değişmişse ekrandaki yazı esas alınır.

## Beş gizli değer

| Ad | Ne | Nereden |
|---|---|---|
| `PLAY_HESAP` | Servis hesabının JSON anahtar dosyası, olduğu gibi | Google Cloud |
| `APPLE_ANAHTAR` | `.p8` dosyasının içeriği, olduğu gibi | App Store Connect |
| `APPLE_ANAHTAR_NO` | O anahtarın Key ID'si | aynı sayfa |
| `APPLE_YAYINCI` | Issuer ID | aynı sayfanın üstü |
| `ZIL_YOL` | Bildirim adresinin gizli parçası: en az 24 karakter, yalnız harf, rakam, `-`, `_` | Parola yöneticisi üretir |

`sunucu/` klasöründe, her biri için ayrı ayrı. Dosyadan girmek satır sonlarını korur:

```powershell
Get-Content -Raw "C:\guvenli-yer\play-hesap.json" | npx wrangler@4 secret put PLAY_HESAP
```

```powershell
Get-Content -Raw "C:\guvenli-yer\AuthKey.p8" | npx wrangler@4 secret put APPLE_ANAHTAR
```

Ötekiler sorulunca yapıştırılır:

```powershell
npx wrangler@4 secret put ZIL_YOL
```

## Google Play

1. Google Cloud'da (bugünkü `hoook-6fed5` projesi olur) **Google Play Android Developer API** ve **Cloud Pub/Sub API** açılır.
2. IAM → Service Accounts → yeni servis hesabı. Projede rol gerekmez. Keys → JSON anahtar indirilir (`PLAY_HESAP`).
3. Play Console → Users & Permissions → Invite new users: servis hesabının adresi. İki izin: **View financial data, orders, and cancellation survey responses** ve **Manage orders and subscriptions** ([kaynak](https://developers.google.com/android-publisher/getting_started)). İlki olmazsa iade "süresi doldu" gibi görünür, hak iki durumda da kapanır.
4. Pub/Sub'da konu açılır; Google Play'in bildirim hesabına (adı kaynakta yazar) **Pub/Sub Publisher** verilir ([kaynak](https://developer.android.com/google/play/billing/getting-ready)).
5. Konuya **push** aboneliği: adres `https://<Worker adresi>/abone/zil/google/<ZIL_YOL>`.
6. Play Console → Monetize with Play → Monetization setup: konu adı, "Subscriptions and voided purchases only", **Send test notification**. Pub/Sub'da onaylanmamış ileti kalmamalı.

## App Store

1. App Store Connect → Users and Access → Integrations → **In-App Purchase** → Generate. `.p8` **yalnız bir kez** indirilir ([kaynak](https://developer.apple.com/documentation/appstoreserverapi/creating-api-keys-to-authorize-api-requests)).
2. Uygulama → App Information → App Store Server Notifications: üretim ve deneme (sandbox) adresleri aynı olabilir, `https://<Worker adresi>/abone/zil/apple/<ZIL_YOL>`, **Version 2**.
3. Abonelik grubunda **Billing Grace Period** açılır (ek süre ekranı buna bağlı). Family Sharing kapalı kalır.

## Bittiğinde

- `/abone/saglik` → `"google": true, "apple": true, "sahte": false`. `true`, anahtarın biçimce okunduğunu gösterir; çalıştığı ilk deneme alımında görülür.
- `ABONE_SAHTE` canlıya **girilmez**.
- Deneme alımı, iptal, iade ve ek süre: [satin-alma.md](satin-alma.md) ve cihaz listesi.
