from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict


class ItemCreate(BaseModel):
    item_type: Literal["lost", "found"]
    title: str = Field(min_length=3, max_length=100)
    description: str | None = None
    category: str = Field(max_length=50)
    location: str = Field(min_length=2, max_length=150)
    event_date: date
    contact_name: str = Field(min_length=2, max_length=100)
    contact_info: str = Field(min_length=3, max_length=100)


class ItemOut(ItemCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    created_at: datetime