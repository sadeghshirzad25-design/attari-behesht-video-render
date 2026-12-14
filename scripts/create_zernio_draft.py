#!/usr/bin/env python3
"""Upload the verified Remotion MP4 to Zernio and save an Instagram Reel draft.

This script never schedules or publishes. It requires ZERNIO_API_KEY in the
environment and uses the dedicated Attari Behesht Instagram account ID.
"""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

API_BASE = "https://zernio.com/api/v1"
ACCOUNT_ID = "6b1e675462961d48a6a783e3"
VIDEO = Path("work/free-stock-reel/attari-behesht-remotion.mp4")
CAPTION = """🍐 به تازه؛ فقط برای مربا نیست!

با چند برش به تازه و آب داغ، یک نوشیدنی خوش‌عطر زمستانی آماده کنید. چند دقیقه فرصت بدهید تا عطر میوه آزاد شود.

این نوشیدنی یک انتخاب خوراکی دل‌چسب است، نه درمان بیماری. در مصرف گیاهان و فرآورده‌های طبیعی، شناخت و توجه به شرایط فردی اهمیت دارد.

عطاری بهشت؛ همراه انتخاب آگاهانه‌تر شما.
📍 فسا، بلوار صاحب‌الزمان، روبه‌روی افق کوروش، جنب میوه‌فروشی، طبقه زیرزمین
📞 09175550040

#عطاری_بهشت #عطاری_فسا #به_تازه #دمنوش_زمستانی #سبک_زندگی_سالم"""

def request_json(url: str, method: str, payload: dict | None = None, token: str | None = None):
    body = None if payload is None else json.dumps(payload, ensure_ascii=False).encode("utf-8")
    headers = {"Accept": "application/json"}
    if body is not None:
        headers["Content-Type"] = "application/json"
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=90) as response:
            raw = response.read()
            return json.loads(raw.decode("utf-8")) if raw else {}
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:2000]
        raise RuntimeError(f"Zernio API returned HTTP {exc.code}: {detail}") from exc

def main() -> int:
    # Safety gate: do not hand off reels until topic-specific footage and scene QC are enabled.
    if os.environ.get("ENABLE_ZERNIO_DRAFTS", "").strip().lower() != "true":
        print("Zernio handoff is paused: topic-specific footage/QC pipeline is not yet enabled.")
        return 0
    token = os.environ.get("ZERNIO_API_KEY", "").strip()
    if not token:
        print("ZERNIO_API_KEY is not configured; render completed, no Zernio draft was created.")
        return 0
    if not VIDEO.is_file() or VIDEO.stat().st_size < 100_000:
        raise RuntimeError(f"Verified render is missing or too small: {VIDEO}")
    size = VIDEO.stat().st_size

    # Ask Zernio for a permanent media URL, then upload the exact MP4 bytes.
    presign = request_json(
        f"{API_BASE}/media/presign",
        "POST",
        {"filename": VIDEO.name, "contentType": "video/mp4", "size": size, "permanent": True},
        token,
    )
    data = presign.get("data", presign)
    upload_url = data.get("uploadUrl")
    public_url = data.get("publicUrl")
    if not upload_url or not public_url:
        raise RuntimeError(f"Zernio presign response missing uploadUrl/publicUrl: {presign}")

    put = urllib.request.Request(
        upload_url,
        data=VIDEO.read_bytes(),
        headers={"Content-Type": "video/mp4"},
        method="PUT",
    )
    try:
        with urllib.request.urlopen(put, timeout=300) as response:
            if response.status not in (200, 201, 204):
                raise RuntimeError(f"Media upload returned HTTP {response.status}")
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"Media upload failed with HTTP {exc.code}") from exc

    post_payload = {
        "content": CAPTION,
        "mediaItems": [{"type": "video", "url": public_url}],
        "platforms": [{
            "platform": "instagram",
            "accountId": ACCOUNT_ID,
            "platformSpecificData": {"instagram": {"shareToFeed": True}},
        }],
        "isDraft": True,
    }
    created = request_json(f"{API_BASE}/posts", "POST", post_payload, token)
    result = created.get("data", created)
    post = result.get("post", result)
    post_id = post.get("_id") or post.get("id")
    status = post.get("status")
    if not post_id:
        raise RuntimeError(f"Zernio did not return a post ID: {created}")
    if status and status.lower() != "draft":
        raise RuntimeError(f"Safety check failed: expected draft, got {status!r}; post ID {post_id}")
    print(f"ZERNIO_DRAFT_ID={post_id}")
    print(f"ZERNIO_DRAFT_STATUS={status or 'created; verify in Zernio'}")
    print("ZERNIO_PUBLISH_ACTION=NOT_REQUESTED")
    return 0

if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Zernio draft handoff failed: {exc}", file=sys.stderr)
        raise SystemExit(1)
