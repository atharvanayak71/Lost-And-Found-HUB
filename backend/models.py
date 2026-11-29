from datetime import date, datetime
from sqlalchemy import String, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from database import Base


class Item(Base):
    __tablename__ = "items"

    id: Mapped[int] = mapped_column(primary_key=True)
    item_type: Mapped[str] = mapped_column(String(10))
    title: Mapped[str] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(50))
    location: Mapped[str] = mapped_column(String(150))
    event_date: Mapped[date]
    contact_name: Mapped[str] = mapped_column(String(100))
    contact_info: Mapped[str] = mapped_column(String(100))
    status: Mapped[str] = mapped_column(String(20), default="open")
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())