import time
from html import escape

from fastapi import APIRouter, HTTPException, Request

from emailer import send_email
from models.contact import ContactMessageRequest, ContactMessageResponse

router = APIRouter()
_recent_sends: dict[str, float] = {}
_COOLDOWN_SECONDS = 60
_RECIPIENT = "mohqalbi2537@gmail.com"
_SUBJECT = "Pesan baru dari portfolio MQT"


def _client_key(request: Request) -> str:
    return request.client.host if request.client else "unknown"


@router.post("/contact", response_model=ContactMessageResponse)
async def send_contact_message(payload: ContactMessageRequest, request: Request) -> ContactMessageResponse:
    now = time.monotonic()
    client_key = _client_key(request)
    if now - _recent_sends.get(client_key, 0) < _COOLDOWN_SECONDS:
        raise HTTPException(429, "Tunggu sebentar sebelum mengirim pesan lagi")
    html = (
        '<table role="presentation" width="100%" style="border-collapse:collapse;background:#f5f6f8;">'
        '<tr><td style="padding:28px;font-family:Arial,sans-serif;color:#17191d;">'
        '<h2 style="margin:0 0 20px;font-size:20px;">Pesan baru dari portfolio MQT</h2>'
        f'<p style="margin:0 0 8px;"><strong>Nama:</strong> {escape(payload.name)}</p>'
        f'<p style="margin:0 0 8px;"><strong>Email:</strong> {escape(payload.email)}</p>'
        f'<p style="margin:20px 0 8px;"><strong>Pesan:</strong></p>'
        f'<p style="margin:0;white-space:pre-wrap;line-height:1.6;">{escape(payload.message)}</p>'
        '<p style="margin:24px 0 0;font-size:12px;color:#687080;">Dikirim melalui form kontak MQT. Portfolio &amp; CV Online.</p>'
        '</td></tr></table>'
    )
    await send_email(to=[_RECIPIENT], subject=_SUBJECT, html=html, idempotency_key=f"contact-{client_key}-{int(now)}")
    _recent_sends[client_key] = now
    return ContactMessageResponse(status="sent", message="Pesan berhasil dikirim. Terima kasih sudah menghubungi saya.")