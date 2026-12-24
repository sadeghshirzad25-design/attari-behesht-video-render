"""Render Persian captions as transparent PNG overlays using Pillow's RAQM shaping."""
from __future__ import annotations

from pathlib import Path
from typing import Iterable

from PIL import Image, ImageDraw, ImageFont, features


CANVAS_WIDTH = 1000
CANVAS_HEIGHT = 230


def find_persian_font(explicit: str | None = None) -> Path:
    candidates = []
    if explicit:
        candidates.append(Path(explicit))
    candidates.extend([
        Path("/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf"),
        Path("/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf"),
        Path("/usr/share/fonts/truetype/noto/NotoSansArabicUI-Regular.ttf"),
    ])
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    raise RuntimeError(
        "Persian font not found. Install fonts-noto-core or pass a local Arabic/Persian font."
    )


def _wrap_text(text: str, font: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    words = text.split()
    if not words:
        raise ValueError("Caption text must not be empty.")
    lines: list[str] = []
    current = ""
    probe = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    for word in words:
        candidate = f"{current} {word}".strip()
        bounds = probe.textbbox((0, 0), candidate, font=font, direction="rtl", language="fa")
        if current and bounds[2] - bounds[0] > max_width:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    if len(lines) > 3:
        raise ValueError("Caption is too long; split it into shorter timed captions.")
    return lines


def create_caption_png(
    text: str,
    output_path: Path,
    font_path: str | None = None,
    width: int = CANVAS_WIDTH,
    height: int = CANVAS_HEIGHT,
) -> Path:
    cleaned = " ".join(text.replace("\u200c", " ").replace("ي", "ی").replace("ك", "ک").split())
    if not cleaned:
        raise ValueError("Caption text must not be empty.")
    if len(cleaned) > 180:
        raise ValueError("Caption text must be 180 characters or fewer.")
    if not features.check_feature("raqm"):
        raise RuntimeError(
            "Pillow was built without libraqm; Persian shaping is unavailable. "
            "Install a Pillow build with RAQM support."
        )

    font_file = find_persian_font(font_path)
    for font_size in range(64, 31, -2):
        font = ImageFont.truetype(str(font_file), font_size, layout_engine=ImageFont.Layout.RAQM)
        try:
            lines = _wrap_text(cleaned, font, width - 150)
            break
        except ValueError:
            if font_size <= 32:
                raise
    line_height = round(font_size * 1.28)
    block_height = len(lines) * line_height + 36
    image = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    top = (height - block_height) // 2
    # Minimal subtitles: no heavy panel, only a restrained shadow/outline
    # to preserve readability over bright or detailed footage.
    y = top + 10
    for line in lines:
        position = (width // 2 - 8, y + line_height // 2)
        draw.text(
            (position[0] + 3, position[1] + 3),
            line,
            font=font,
            fill=(0, 0, 0, 185),
            anchor="mm",
            align="center",
            direction="rtl",
            language="fa",
            stroke_width=5,
            stroke_fill=(0, 0, 0, 150),
        )
        draw.text(
            position,
            line,
            font=font,
            fill=(255, 252, 244, 255),
            anchor="mm",
            align="center",
            direction="rtl",
            language="fa",
            stroke_width=1,
            stroke_fill=(20, 28, 22, 210),
        )
        y += line_height
    output_path.parent.mkdir(parents=True, exist_ok=True)
    image.save(output_path, format="PNG")
    return output_path


def create_caption_overlays(
    captions: Iterable[dict],
    work_dir: Path,
    font_path: str | None = None,
) -> list[tuple[Path, float, float]]:
    rendered = []
    for index, caption in enumerate(captions):
        path = work_dir / f"caption-{index:03d}.png"
        create_caption_png(caption["text"], path, font_path=font_path)
        rendered.append((path, float(caption["start"]), float(caption["duration"])))
    return rendered
