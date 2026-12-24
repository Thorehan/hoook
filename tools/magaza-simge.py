# Mağaza ve Android paket simgeleri. Çizim tek yerde: tools/simge.py → draw. Simge değişince önce o, sonra bu çalışır.
#   python tools/magaza-simge.py
# Çıktı: docs/magaza/gorseller/simge-play-512.png (tam kare; köşeyi Play keser), simge-appstore-1024.png (saydamsız),
#        android/app/src/main/res/ altında mipmap simgeleri ve açılış görselleri (Capacitor'ın öntanımlı çizimlerinin yerine).
import glob, os
from PIL import Image, ImageDraw

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RES = os.path.join(KOK, 'android', 'app', 'src', 'main', 'res')
GOR = os.path.join(KOK, 'docs', 'magaza', 'gorseller')
ZEMIN = (15, 16, 22)  # capacitor.config.json backgroundColor, values/ic_launcher_background.xml hoook_zemin

# simge.py içe aktarılınca web simgelerini yeniden yazar: yalnız çizim işlevi alınır
yol = os.path.join(KOK, 'tools', 'simge.py')
kaynak = open(yol, encoding='utf8').read()
if '\nfor name, size, mask in' not in kaynak:
    raise SystemExit('tools/simge.py değişmiş: draw işlevi ayrılamadı')
ns = {'__file__': yol}
exec(kaynak.split('\nfor name, size, mask in')[0], ns)

def kare(boy):  # tam kare, içerik ortadaki güvenli alanda (uyarlanır simgenin 66/108'lik dairesine de sığar)
    return ns['draw'](boy, True).convert('RGB')

def yaz(img, *p):
    y = os.path.join(*p); img.save(y, optimize=True); print(os.path.relpath(y, KOK).replace('\\', '/'), img.size)

def kes(img, daire):  # eski Android'in hazır kesilmiş simgesi
    b = img.size[0]; m = Image.new('L', (b * 4, b * 4), 0); c = ImageDraw.Draw(m); k = [0, 0, b * 4 - 1, b * 4 - 1]
    c.ellipse(k, fill=255) if daire else c.rounded_rectangle(k, radius=int(b * 4 * 0.2), fill=255)
    o = img.convert('RGBA'); o.putalpha(m.resize((b, b), Image.LANCZOS)); return o

buyuk = kare(1024)
yaz(buyuk, GOR, 'simge-appstore-1024.png')
yaz(buyuk.resize((512, 512), Image.LANCZOS), GOR, 'simge-play-512.png')
for ad, k in (('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)):
    d = os.path.join(RES, 'mipmap-' + ad)
    s = buyuk.resize((int(48 * k),) * 2, Image.LANCZOS)
    yaz(kes(s, False), d, 'ic_launcher.png'); yaz(kes(s, True), d, 'ic_launcher_round.png')
    yaz(buyuk.resize((int(108 * k),) * 2, Image.LANCZOS), d, 'ic_launcher_foreground.png')
for y in sorted(glob.glob(os.path.join(RES, 'drawable*', 'splash.png'))):  # düz koyu zemin: oyunun kendi açılışı hemen arkasından gelir
    with Image.open(y) as e: b = e.size
    yaz(Image.new('RGB', b, ZEMIN), y)
