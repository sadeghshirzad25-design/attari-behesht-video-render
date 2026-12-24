"""Create a branded final card for Attari Behesht reels."""
from __future__ import annotations
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, features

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

def create_end_card(logo_path: Path, output_path: Path) -> Path:
    if not features.check_feature("raqm"):
        raise RuntimeError("Pillow RAQM support is required for Persian end-card text.")
    logo = Image.open(logo_path).convert("RGBA")
    logo.thumbnail((380, 380), Image.Resampling.LANCZOS)
    card = Image.new("RGBA", (W, H), BG)
    draw = ImageDraw.Draw(card)
    draw.line((150, 360, 930, 360), fill=(205, 177, 119, 120), width=2)
    draw.line((150, 1545, 930, 1545), fill=(205, 177, 119, 120), width=2)
    card.alpha_composite(logo, ((W - logo.width) // 2, 440))

    def centered_fa(text: str, y: int, font: ImageFont.FreeTypeFont, fill=CREAM):
        draw.text((W // 2, y), text, font=font, fill=fill, anchor="mm",
                  direction="rtl", language="fa", align="center")

    centered_fa("عطاری بهشت فسا", 850, _font(88), CREAM)
    centered_fa("شناخت گیاه؛ انتخاب آگاهانه", 940, _font(42), GOLD)
    centered_fa("فسا، بلوار صاحب‌الزمان، روبه‌روی افق کوروش،", 1175, _font(35), CREAM)
    centered_fa("جنب میوه‌فروشی، طبقه زیرزمین", 1235, _font(35), CREAM)
    centered_fa("۰۹۱۷۵۵۵۰۰۴۰", 1340, _font(48), GOLD)

    handle = "@attaribehesht.ir"
    handle_font = _latin_font(40)
    draw.text((W // 2, 1430), handle, font=handle_font, fill=CREAM,
              anchor="mm", direction="ltr")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    card.convert("RGB").save(output_path, quality=95)
    return output_path
