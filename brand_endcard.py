"""Create a branded final card for Attari Behesht reels."""
from __future__ import annotations
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont, features

W, H = 1080, 1920
BG = (20, 30, 25, 255)
GOLD = (205, 177, 119, 255)
CREAM = (250, 246, 235, 255)

def _font(size: int) -> ImageFont.FreeTypeFont:
    candidates = [
        "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf",
        "/usr/share/fonts/truetype/noto/NotoSansArabicUI-Regular.ttf",
        "/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf",
    ]
    for item in candidates:
        if Path(item).is_file():
            return ImageFont.truetype(item, size, layout_engine=ImageFont.Layout.RAQM)
    raise RuntimeError("Persian font not found for branded end card.")

def _latin_font(size: int) -> ImageFont.FreeTypeFont:
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
    ]
    for item in candidates:
        if Path(item).is_file():
            return ImageFont.truetype(item, size)
    raise RuntimeError("Latin font not found for Instagram handle.")

def _trim_logo(logo: Image.Image) -> Image.Image:
    # Preserve the official artwork exactly; remove only empty canvas around it.
    alpha = logo.getchannel("A")
    bbox = alpha.getbbox()
    if bbox == (0, 0, *logo.size):
        rgb = logo.convert("RGB")
        corner = rgb.getpixel((0, 0))
        diff = ImageChops.difference(rgb, Image.new("RGB", rgb.size, corner)).convert("L")
        mask = diff.point(lambda p: 255 if p > 24 else 0)
        bbox = mask.getbbox()
    if bbox:
        logo = logo.crop(bbox)
    pad_x = max(8, int(logo.width * 0.035))
    pad_y = max(8, int(logo.height * 0.035))
    canvas = Image.new("RGBA", (logo.width + 2*pad_x, logo.height + 2*pad_y), (0,0,0,0))
    canvas.alpha_composite(logo, (pad_x, pad_y))
    return canvas

def create_end_card(logo_path: Path, output_path: Path) -> Path:
    if not features.check_feature("raqm"):
        raise RuntimeError("Pillow RAQM support is required for Persian end-card text.")
    logo = _trim_logo(Image.open(logo_path).convert("RGBA"))
    logo.thumbnail((850, 850), Image.Resampling.LANCZOS)
    card = Image.new("RGBA", (W, H), BG)
    draw = ImageDraw.Draw(card)
    draw.line((150, 300, 930, 300), fill=(205, 177, 119, 120), width=2)
    draw.line((150, 1590, 930, 1590), fill=(205, 177, 119, 120), width=2)
    card.alpha_composite(logo, ((W - logo.width) // 2, 190))

    def centered_fa(text: str, y: int, font: ImageFont.FreeTypeFont, fill=CREAM):
        draw.text((W // 2, y), text, font=font, fill=fill, anchor="mm",
                  direction="rtl", language="fa", align="center")

    centered_fa("عطاری بهشت فسا", 1000, _font(88), CREAM)
    centered_fa("شناخت گیاه؛ انتخاب آگاهانه", 1085, _font(42), GOLD)
    centered_fa("فسا، بلوار صاحب‌الزمان، روبه‌روی افق کوروش،", 1230, _font(35), CREAM)
    centered_fa("جنب میوه‌فروشی، طبقه زیرزمین", 1290, _font(35), CREAM)
    centered_fa("۰۹۱۷۵۵۵۰۰۴۰", 1390, _font(48), GOLD)
    draw.text((W // 2, 1480), "@attaribehesht.ir", font=_latin_font(40),
              fill=CREAM, anchor="mm", direction="ltr")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    card.convert("RGB").save(output_path, quality=95)
    return output_path
