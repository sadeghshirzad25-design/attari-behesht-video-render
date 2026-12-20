#!/usr/bin/env python3
"""Choose a topic-specific Attari Behesht reel style without repeating recent work.

Usage:
  python creative_selector.py --topic "سته ضروریه"
  python creative_selector.py --topic "گیاه بابونه" --history-json '["documentary","macro_botanical"]'
"""
from __future__ import annotations

import argparse
import json
import re
from typing import Iterable

STYLE_LABELS = {
    "cinematic_story": "روایت سینمایی",
    "documentary": "مستند کوتاه",
    "motion_graphics": "موشن‌گرافیک آموزشی",
    "3d_visualization": "تصویرسازی سه‌بعدی",
    "macro_botanical": "ماکرو و طبیعت",
    "demonstration": "نمایش عملی",
    "dialogue": "گفت‌وگوی دوصدایی",
    "kinetic_type": "تایپوگرافی متحرک",
    "historical_reconstruction": "بازسازی تاریخی",
    "news_explainer": "توضیح روند و خبر",
    "product_film": "فیلم محصول",
    "hybrid_editorial": "ترکیب مستند و موشن",
    "comparison": "مقایسه تصویری",
    "mystery_reveal": "روایت پرسش‌محور",
}

ROUTES = [
    {
        "category": "six_essentials",
        "keywords": ["سته ضروریه", "شش اصل", "شش سته", "هوا", "غذا و نوشیدنی", "خواب و بیداری"],
        "candidates": ["documentary", "motion_graphics", "3d_visualization"],
        "support": ["macro_botanical", "kinetic_type"],
        "hook": "یک پرسش روزمره را به یک مفهوم تصویری قابل فهم تبدیل کن.",
        "visual_rule": "هر اصل با یک تصویر یا حرکت مستقل؛ از تکرار یک بک‌گراند برای چند بخش خودداری شود.",
    },
    {
        "category": "sage_history",
        "keywords": ["ابن سینا", "رازی", "جرجانی", "عقیلی", "حکیم", "تاریخ طب"],
        "candidates": ["historical_reconstruction", "cinematic_story", "dialogue"],
        "support": ["documentary", "kinetic_type"],
        "hook": "با یک لحظه یا پرسش تاریخی کنجکاوی ایجاد کن.",
        "visual_rule": "بازسازی تاریخی را با سند تاریخی اشتباه نگیر؛ چهره‌های تاریخی بدون منبع تصویری قطعی بازآفرینی واقع‌نما نشوند.",
    },
    {
        "category": "plant",
        "keywords": ["بابونه", "نعناع", "آویشن", "گل گاوزبان", "گیاه", "دانه", "ریشه", "برگ"],
        "candidates": ["macro_botanical", "documentary", "3d_visualization"],
        "support": ["cinematic_story", "motion_graphics"],
        "hook": "جزئیات بافت، شکل یا کاربرد سنتی گیاه را با یک نمای نزدیک آشکار کن.",
        "visual_rule": "گونه و بخش گیاه باید دقیق و مرتبط باشد؛ تصویر تزئینی نامرتبط پذیرفته نیست.",
    },
    {
        "category": "health_education",
        "keywords": ["سلامت", "بدن", "گوارش", "سرماخوردگی", "آنفولانزا", "تغذیه", "خواب"],
        "candidates": ["motion_graphics", "demonstration", "dialogue"],
        "support": ["documentary", "3d_visualization"],
        "hook": "یک سؤال رایج یا سوءبرداشت را در همان ابتدا مطرح کن.",
        "visual_rule": "نمایش علمی باید ساده و غیرگمراه‌کننده باشد؛ از تصویرسازی بدن به‌عنوان مدرک درمان استفاده نشود.",
    },
    {
        "category": "trend",
        "keywords": ["ترند", "روند", "فصل", "امروز", "این روزها", "محبوب"],
        "candidates": ["news_explainer", "documentary", "mystery_reveal"],
        "support": ["motion_graphics", "kinetic_type"],
        "hook": "موضوع روز را با یک سؤال مشخص و قابل پاسخ باز کن.",
        "visual_rule": "تاریخ و منبع ادعای ترندی در پرونده تولید ثبت شود؛ محبوبیت به معنی اثربخشی نیست.",
    },
    {
        "category": "product",
        "keywords": ["محصول", "معرفی", "بسته", "روغن", "عرق", "دمنوش", "خرید"],
        "candidates": ["product_film", "macro_botanical", "cinematic_story"],
        "support": ["documentary", "motion_graphics"],
        "hook": "با جزئیات واقعی محصول یا یک موقعیت استفاده معتبر شروع کن.",
        "visual_rule": "بسته‌بندی، برچسب، رنگ و اندازه محصول باید مطابق مرجع واقعی بماند؛ ادعای درمانی ساخته نشود.",
    },
    {
        "category": "myth_busting",
        "keywords": ["باور غلط", "واقعیت", "درست است", "اشتباه", "مقایسه", "شایعه"],
        "candidates": ["dialogue", "comparison", "kinetic_type"],
        "support": ["documentary", "motion_graphics"],
        "hook": "باور رایج را کوتاه بیان کن و سپس آن را با شواهد بررسی کن.",
        "visual_rule": "مقایسه منصفانه باشد و نتیجه قطعی فراتر از شواهد ارائه نشود.",
    },
]

DEFAULT_ROUTE = {
    "category": "general",
    "candidates": ["hybrid_editorial", "documentary", "cinematic_story", "motion_graphics"],
    "support": ["macro_botanical", "kinetic_type"],
    "hook": "با یک سؤال روشن و مرتبط با زندگی روزمره مخاطب شروع کن.",
    "visual_rule": "هر نما باید اطلاعات تازه‌ای اضافه کند؛ تصویر صرفاً تزئینی نباشد.",
}

def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip().replace("ي", "ی").replace("ك", "ک")).lower()

def choose_route(topic: str) -> dict:
    value = normalize(topic)
    for route in ROUTES:
        if any(normalize(word) in value for word in route["keywords"]):
            return route
    return DEFAULT_ROUTE

def select_style(topic: str, recent_styles: Iterable[str] = ()) -> dict:
    route = choose_route(topic)
    recent = list(recent_styles)[:5]
    candidates = route["candidates"]
    selected = next((style for style in candidates if style not in recent), None)
    if selected is None:
        selected = next((style for style in DEFAULT_ROUTE["candidates"] if style not in recent), "hybrid_editorial")
    support = [s for s in route["support"] if s != selected][:2]
    return {
        "topic": topic,
        "category": route["category"],
        "base_visual_grammar": "hybrid",
        "dominant_style": selected,
        "dominant_style_label": STYLE_LABELS[selected],
        "supporting_techniques": support,
        "supporting_labels": [STYLE_LABELS[s] for s in support],
        "opening_hook_direction": route["hook"],
        "visual_rule": route["visual_rule"],
        "anti_repetition": {
            "checked_recent_count": len(recent),
            "recent_styles": recent,
            "dominant_style_repeated": selected in recent,
            "rule": "Do not repeat the dominant style from the previous five accepted/published reels.",
        },
        "production_constraints": [
            "9:16 vertical; target 1080x1920 H.264/AAC.",
            "Use the official Attari Behesht logo asset only.",
            "Persian RTL text must be shaped and visually inspected; default captions are unboxed.",
            "Use fresh topic-specific visual assets; never change only the text on old-topic imagery.",
            "Keep publishing disabled until explicit owner authorization for this content.",
        ],
        "status": "creative_brief_only_assets_and_render_not_yet_produced",
    }

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--topic", required=True)
    parser.add_argument("--history-json", default="[]", help="JSON array of recent dominant style keys, newest first")
    args = parser.parse_args()
    try:
        history = json.loads(args.history_json)
        if not isinstance(history, list) or not all(isinstance(x, str) for x in history):
            raise ValueError("history-json must be a JSON array of style strings")
        result = select_style(args.topic, history)
    except (json.JSONDecodeError, ValueError) as exc:
        parser.error(str(exc))
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
