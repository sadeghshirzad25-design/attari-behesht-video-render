#!/usr/bin/env python3
"""Upload a QC-passed Remotion MP4 to Zernio and save an Instagram Reel draft only."""
from __future__ import annotations
import json, os, sys, uuid, urllib.error, urllib.request
from pathlib import Path

API_BASE = "https://zernio.com/api/v1"
ACCOUNT_ID = "6b1e675462961d48a6a783e3"
VIDEO = Path("work/mixkit-validation/attari-behesht-mixkit-preview.mp4")
CAPTION = """🤧 سرماخوردگی یا آنفولانزا؟ این دو یکی نیستند!

سرماخوردگی اغلب تدریجی شروع می‌شود؛ اما آنفولانزا می‌تواند ناگهانی‌تر و با تب، بدن‌درد و خستگی شدید همراه باشد.

استراحت، نوشیدن مایعات و رعایت بهداشت تنفسی را جدی بگیریم. اگر سالمند، باردار یا مبتلا به بیماری زمینه‌ای هستید، برای راهنمایی زودتر با پزشک تماس بگیرید.

❗️تنگی نفس، درد مداوم قفسه سینه، گیجی یا ضعف شدید نیازمند ارزیابی فوری پزشکی است.

این محتوا آموزشی است و جایگزین تشخیص یا درمان پزشکی نیست.

📍 عطاری بهشت فسا
فسا، بلوار صاحب‌الزمان، روبه‌روی افق کوروش، جنب میوه‌فروشی، طبقه زیرزمین
📞 09175550040
📷 @attaribehesht.ir

#عطاری_بهشت #عطاری_فسا #آنفولانزا #سرماخوردگی #سلامت_زمستان"""

def request_json(url: str, method: str, payload: dict | None = None, token: str | None = None, idempotency_key: str | None = None):
    body = None if payload is None else json.dumps(payload, ensure_ascii=False).encode("utf-8")
    headers = {"Accept": "application/json"}
    if body is not None: headers["Content-Type"] = "application/json"
    if token: headers["Authorization"] = f"Bearer {token}"
    if idempotency_key: headers["Idempotency-Key"] = idempotency_key
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=90) as response:
            raw=response.read()
            return json.loads(raw.decode("utf-8")) if raw else {}
    except urllib.error.HTTPError as exc:
        detail=exc.read().decode("utf-8", errors="replace")[:2000]
        raise RuntimeError(f"Zernio API returned HTTP {exc.code}: {detail}") from exc

def main() -> int:
    if os.environ.get("ENABLE_ZERNIO_DRAFTS","").strip().lower() != "true":
        print("Zernio draft handoff disabled."); return 0
    token=os.environ.get("ZERNIO_API_KEY","").strip()
    if not token: raise RuntimeError("ZERNIO_API_KEY is not configured.")
    if not VIDEO.is_file() or VIDEO.stat().st_size < 100_000:
        raise RuntimeError(f"QC-passed render missing or too small: {VIDEO}")
    size=VIDEO.stat().st_size
    presign=request_json(f"{API_BASE}/media/presign","POST",
        {"filename":VIDEO.name,"contentType":"video/mp4","size":size,"permanent":True},token)
    data=presign.get("data",presign)
    upload_url,public_url=data.get("uploadUrl"),data.get("publicUrl")
    if not upload_url or not public_url: raise RuntimeError("Zernio presign response missing uploadUrl/publicUrl.")
    put=urllib.request.Request(upload_url,data=VIDEO.read_bytes(),headers={"Content-Type":"video/mp4"},method="PUT")
    try:
        with urllib.request.urlopen(put,timeout=300) as response:
            if response.status not in (200,201,204): raise RuntimeError(f"Media upload returned HTTP {response.status}")
    except urllib.error.HTTPError as exc: raise RuntimeError(f"Media upload failed with HTTP {exc.code}") from exc
    reel_id=os.environ.get("ATTARI_REEL_ID","influenza-cold-2026-12-15").strip()
    revision=os.environ.get("ATTARI_REEL_REVISION","2").strip()
    idempotency_key=str(uuid.uuid5(uuid.NAMESPACE_URL,f"attari-behesht:{reel_id}:{revision}"))
    payload={"content":"برای انتخاب آگاهانه گیاهان و نوشیدنی‌های گرم، همراه عطاری بهشت باشید.\n\n"+CAPTION,
      "title":"سرماخوردگی یا آنفولانزا؟","contentType":"reel",
      "mediaItems":[{"type":"video","url":public_url}],
      "platforms":[{"platform":"instagram","accountId":ACCOUNT_ID,
      "platformSpecificData":{"instagram":{"shareToFeed":True}}}],"isDraft":True}
    created=request_json(f"{API_BASE}/posts","POST",payload,token,idempotency_key=idempotency_key)
    result=created.get("data",created); post=result.get("post",result)
    post_id=post.get("_id") or post.get("id"); status=post.get("status")
    if not post_id: raise RuntimeError(f"Zernio did not return a post ID: {created}")
    if status and status.lower()!="draft": raise RuntimeError(f"Safety check failed: expected draft, got {status!r}; post ID {post_id}")
    print(f"ZERNIO_DRAFT_ID={post_id}")
    print(f"ZERNIO_DRAFT_STATUS={status or 'created; verify in Zernio'}")
    print("ZERNIO_PUBLISH_ACTION=NOT_REQUESTED")
    return 0
if __name__=="__main__":
    try: raise SystemExit(main())
    except Exception as exc:
        print(f"Zernio draft handoff failed: {exc}",file=sys.stderr); raise SystemExit(1)
