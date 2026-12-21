from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    age = Column(Integer, nullable=True)
    fitness_goal = Column(String(80), default="General fitness")
    activity_level = Column(String(40), default="Beginner")
    sleep_goal = Column(Float, default=8.0)
    created_at = Column(DateTime, default=datetime.utcnow)

class SleepLog(Base):
    __tablename__ = "sleep_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    date = Column(Date, nullable=False)
    hours = Column(Float, nullable=False)
    bedtime = Column(String(10), default="23:00")
    wake_time = Column(String(10), default="07:00")
    quality = Column(Integer, default=3)

class ActivityLog(Base):
    __tablename__ = "activity_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    date = Column(Date, nullable=False)
    activity = Column(String(100), default="Workout")
    minutes = Column(Integer, default=0)
    steps = Column(Integer, default=0)

class WaterLog(Base):
    __tablename__ = "water_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    date = Column(Date, nullable=False)
    glasses = Column(Integer, default=0)
