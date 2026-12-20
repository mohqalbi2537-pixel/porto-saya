import logging
import os

import httpx
from fastapi import HTTPException

from email_guard import _assert_safe_email

logger = logging.getLogger(__name__)
EMAIL_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
EMAIL_FROM_NAME = "MQT. Portfolio"
EMAIL_REPLY_TO = "mohqalbi2537@gmail.com"
BILLING_CODES = ("insufficient_credits", "integration_disabled", "daily_limit_reached")


async def send_email(*, to: list[str], subject: str, html: str, idempotency_key: str | None = None) -> str:
    _assert_safe_email(subject, html)
    key = os.environ.get("EMERGENT_EMAIL_KEY")
    if not key:
        raise HTTPException(503, "Email belum dikonfigurasi")
    payload = {"to": to, "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME, "contact_email": EMAIL_REPLY_TO}
    if idempotency_key:
        payload["idempotency_key"] = idempotency_key
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(f"{EMAIL_BASE.rstrip('/')}/api/v1/email/send", headers={"X-Email-Key": key}, json=payload)
    if response.status_code == 202:
        return response.json().get("id", "")
    try:
        error = response.json()
    except ValueError:
        error = {}
    if error.get("code") in BILLING_CODES:
        logger.warning("Email paused: %s: %s", error.get("code"), error.get("message", ""))
        raise HTTPException(503, "Email sedang tidak tersedia")
    if response.status_code == 422:
        logger.warning("Email rejected: %s", error.get("error") or response.text[:200])
        raise HTTPException(422, "Pesan tidak dapat dikirim")
    if response.status_code == 429:
        raise HTTPException(429, "Terlalu banyak pesan, coba lagi beberapa menit")
    logger.error("Email send failed: %s %s", response.status_code, response.text[:200])
    raise HTTPException(502, "Pengiriman pesan gagal")