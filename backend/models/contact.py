import re

from pydantic import BaseModel, Field, field_validator


class ContactMessageRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=160)
    message: str = Field(min_length=10, max_length=3000)

    @field_validator("name", "email", "message")
    @classmethod
    def trim_value(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field wajib diisi")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Email tidak valid")
        return value


class ContactMessageResponse(BaseModel):
    status: str
    message: str