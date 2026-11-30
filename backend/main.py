from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select
from database import get_db
from models import Item
from schemas import ItemCreate, ItemOut
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Lost & Found Hub API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Lost & Found Hub API is running"}


@app.post("/items", response_model=ItemOut, status_code=201)
def create_item(item: ItemCreate, db: Session = Depends(get_db)):
    new_item = Item(**item.model_dump())
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item

@app.get("/items", response_model=list[ItemOut])
def list_items(db: Session = Depends(get_db)):
    return db.scalars(select(Item).order_by(Item.created_at.desc())).all()