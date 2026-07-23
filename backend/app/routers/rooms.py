from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Room
from schemas import RoomCreate, RoomOut

router = APIRouter(prefix="/api/rooms", tags=["Rooms"])

@router.get("", response_model=List[RoomOut])
def get_rooms(db: Session = Depends(get_db)):
    return db.query(Room).all()

@router.post("", response_model=RoomOut)
def create_room(payload: RoomCreate, db: Session = Depends(get_db)):
    existing = db.query(Room).filter(Room.name == payload.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Room with name already exists.")

    room = Room(
        name=payload.name,
        building=payload.building,
        capacity=payload.capacity,
        room_type=payload.room_type
    )
    db.add(room)
    db.commit()
    db.refresh(room)
    return room

@router.delete("/{room_id}")
def delete_room(room_id: int, db: Session = Depends(get_db)):
    rm = db.query(Room).filter(Room.id == room_id).first()
    if not rm:
        raise HTTPException(status_code=404, detail="Room not found.")
    db.delete(rm)
    db.commit()
    return {"message": "Room deleted successfully."}

@router.put("/{room_id}", response_model=RoomOut)
def update_room(room_id: int, payload: RoomCreate, db: Session = Depends(get_db)):
    rm = db.query(Room).filter(Room.id == room_id).first()
    if not rm:
        raise HTTPException(status_code=404, detail="Room not found.")
        
    existing = db.query(Room).filter(Room.name == payload.name, Room.id != room_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Room with name already exists.")

    rm.name = payload.name
    rm.building = payload.building
    rm.capacity = payload.capacity
    rm.room_type = payload.room_type
    
    db.commit()
    db.refresh(rm)
    return rm
