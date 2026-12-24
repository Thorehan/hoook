# Uygulama simgesi: web, mağaza, Android. Çizim tek yerde: vitrin/magaza-simge.js → T.b (Törehan'ın seçimi, 25/12/2026).
#   python tools/simge.py        (Node, Pillow ve Chrome ister; ağa çıkmaz, geçici Chrome profili kullanır)
# Çıktı: assets/icons/ (web ve PWA), docs/magaza/gorseller/simge-play-512.png ve simge-appstore-1024.png (iOS simge setinin de kaynağı),
#        android/app/src/main/res/ altında mipmap simgeleri (zemin, şekil, tek renk, eski Android) ve düz açılış görselleri.
import glob, os, shutil, subprocess, tempfile
from PIL import Image, ImageDraw

KOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
WEB = os.path.join(KOK, 'assets', 'icons')
GOR = os.path.join(KOK, 'docs', 'magaza', 'gorseller')
RES = os.path.join(KOK, 'android', 'app', 'src', 'main', 'res')
ACILIS = (15, 16, 22)  # capacitor.config.json backgroundColor, values/ic_launcher_background.xml hoook_zemin
TUVAL = 3072           # Android'in 108 birimlik tuvali; mağaza karesi ortadaki 72 birim (2048 px)
CHROME = os.environ.get('CHROME') or next((p for p in ('C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', shutil.which('google-chrome') or '') if p and os.path.exists(p)), None)
if not CHROME: raise SystemExit('Chrome bulunamadı: CHROME ortam değişkenine yolunu yaz')

def katman(kat, d):  # çizimin bir katmanı, saydam zeminde
    js = "process.stdout.write(require(process.argv[1]).svg('b',{uyar:true,kat:process.argv[2],boy:%d}))" % TUVAL
    svg = subprocess.run(['node', '-e', js, os.path.join(KOK, 'vitrin', 'magaza-simge.js'), kat], capture_output=True, check=True).stdout.decode('utf8')
    h, p = os.path.join(d, kat + '.html'), os.path.join(d, kat + '.png')
    with open(h, 'w', encoding='utf8') as f: f.write('<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:none}svg{display:block}</style>' + svg)
    # pencere tuvalden büyük açılır, fazlası kesilir: başsız Chrome'un görünen alanı pencereden biraz kısadır
    subprocess.run([CHROME, '--headless=new', '--user-data-dir=' + os.path.join(d, 'profil'), '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--hide-scrollbars', '--force-device-scale-factor=1', '--default-background-color=00000000', '--window-size=%d,%d' % (TUVAL + 200, TUVAL + 200), '--screenshot=' + p, 'file:///' + h.replace('\\', '/')], capture_output=True, check=True, timeout=120)
    with Image.open(p) as i: return i.convert('RGBA').crop((0, 0, TUVAL, TUVAL))

def orta(img, birim):  # tuvalin ortasından kare (birim: 1536'lık çizim ızgarasında kenar)
    k = round(TUVAL * birim / 1536); a = (TUVAL - k) // 2
    return img.crop((a, a, a + k, a + k))

def boy(img, n): return img.resize((n, n), Image.LANCZOS)

def kes(img, daire):  # hazır kesilmiş simge: köşe %20 ya da daire
    b = img.size[0]; m = Image.new('L', (b * 4, b * 4), 0); c = ImageDraw.Draw(m); k = [0, 0, b * 4 - 1, b * 4 - 1]
    c.ellipse(k, fill=255) if daire else c.rounded_rectangle(k, radius=int(b * 4 * 0.2), fill=255)
    o = img.convert('RGBA'); o.putalpha(m.resize((b, b), Image.LANCZOS)); return o

def yaz(img, *p):
    y = os.path.join(*p); img.save(y, optimize=True); print(os.path.relpath(y, KOK).replace('\\', '/'), img.size, img.mode, os.path.getsize(y), 'bayt')

d = tempfile.mkdtemp(prefix='hoook-simge-')
try: zemin, sekil, tek = katman('zemin', d), katman('sekil', d), katman('tek', d)
finally: shutil.rmtree(d, ignore_errors=True)
if zemin.getextrema()[3] != (255, 255) or sekil.getpixel((5, 5))[3] or tek.getpixel((5, 5))[3]: raise SystemExit('katmanlar beklenen gibi değil: zemin dolu, şekil ve tek renk saydam olmalı')
butun = Image.alpha_composite(zemin, sekil).convert('RGB'); kare = orta(butun, 1024)

yaz(kes(boy(kare, 192), False), WEB, 'icon-192.png'); yaz(kes(boy(kare, 512), False), WEB, 'icon-512.png')
yaz(boy(orta(butun, 1112), 512), WEB, 'maskable-512.png')  # halka ortadaki %80'lik daireye sığar
yaz(boy(kare, 180), WEB, 'apple-180.png')
yaz(boy(kare, 1024), GOR, 'simge-appstore-1024.png')
yaz(boy(kare, 512).convert('RGBA'), GOR, 'simge-play-512.png')  # Play 32 bit ister; alfa kanalı var, her nokta dolu
for ad, k in (('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)):
    r = os.path.join(RES, 'mipmap-' + ad); s = boy(kare, int(48 * k)); u = int(108 * k)
    yaz(kes(s, False), r, 'ic_launcher.png'); yaz(kes(s, True), r, 'ic_launcher_round.png')
    yaz(boy(zemin.convert('RGB'), u), r, 'ic_launcher_background.png'); yaz(boy(sekil, u), r, 'ic_launcher_foreground.png'); yaz(boy(tek, u), r, 'ic_launcher_monochrome.png')
for y in sorted(glob.glob(os.path.join(RES, 'drawable*', 'splash.png'))):  # düz koyu zemin: oyunun kendi açılışı hemen arkasından gelir
    with Image.open(y) as e: b = e.size
    yaz(Image.new('RGB', b, ACILIS), y)
