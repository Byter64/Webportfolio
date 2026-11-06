# Converts raw project media into web-ready WebP files in site-src/public/img.
# Run from the repo root: python site-src/prepare_media.py   (needs Pillow; raw folders are gitignored)
import os, shutil
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site-src", "public", "img")
os.makedirs(OUT, exist_ok=True)
PROMO = os.path.join(ROOT, "WueHans", "Promo", "Promomaterial")
RAW = os.path.join(ROOT, "media", "raw")
TB = os.path.join(ROOT, "media", "tonyblob")

def save(src, name, width, crop=None, q=80, pixel=False):
    im = Image.open(src)
    im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
    if crop:
        w, h = im.size
        im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
    if im.width > width:
        h = round(im.height * width / im.width)
        im = im.resize((width, h), Image.NEAREST if pixel else Image.LANCZOS)
    path = os.path.join(OUT, name + ".webp")
    im.save(path, "WEBP", quality=q, lossless=pixel)
    print(f"{name}.webp {im.width}x{im.height} {os.path.getsize(path)//1024} kB")

# portrait (AI draft, approved as placeholder)
save(os.path.join(ROOT, "Freundliches Porträt im blauen Studiolicht.png"), "portrait", 720)
# wueHans
save(os.path.join(PROMO, "Bilder", "_DSC5607_Cutout.png"), "wuehans-console", 900)
save(os.path.join(PROMO, "Bilder", "_DSC5600.JPG"), "wuehans-desk", 1600)
save(os.path.join(PROMO, "Bilder", "_DSC5604.JPG"), "wuehans-photo-2", 1400)
save(os.path.join(PROMO, "Htd_gameplay.png"), "wuehans-htd", 794, pixel=True)
save(os.path.join(PROMO, "Hans_Tennis_gameplay.png"), "wuehans-tennis", 800, pixel=True)
save(os.path.join(PROMO, "Gamejam Poster.png"), "wuehans-jam-poster", 900)
save(os.path.join(RAW, "yt_cowshooter.jpg"), "wuehans-cowshooter", 1280)
save(os.path.join(RAW, "yt_wuehans_talk.jpg"), "wuehans-talk", 1280)
# Crocodile Invasion (crop away the Windows taskbar of the video frame)
save(os.path.join(RAW, "yt_croc.jpg"), "croc-gameplay", 1280, crop=(0, 0.01, 1, 0.94))
# Tony Blob
for s in ["01_title", "02_orbit", "03_chase", "04_slowmo", "05_plan", "06_cannon"]:
    save(os.path.join(TB, "stills", s + ".webp"), "tony-" + s[3:], 1600)
# Mitzi
save(os.path.join(RAW, "yt_mitzi.jpg"), "mitzi-title", 1280)
save(os.path.join(RAW, "mitzi_cover.png"), "mitzi-cover", 994)
save(os.path.join(RAW, "mitzi_2.png"), "mitzi-character", 800)
# Hungry Hungry Ant
save(os.path.join(RAW, "ant_cover.png"), "ant-cover", 827)
save(os.path.join(RAW, "yt_ant.jpg"), "ant-gameplay", 1280)
# Phoebus Cartell
save(os.path.join(RAW, "phoebus_gameplay.png"), "phoebus-gameplay", 960)
# Cityplan Masters
save(os.path.join(RAW, "cityplan_cover.png"), "cityplan-cover", 630)
