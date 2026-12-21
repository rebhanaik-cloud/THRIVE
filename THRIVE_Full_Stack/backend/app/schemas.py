from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import date

class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)
    age: Optional[int] = Field(default=None, ge=13, le=110)
    fitness_goal: str = "General fitness"
    activity_level: str = "Beginner"
    sleep_goal: float = Field(default=8.0, ge=4, le=12)

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class SleepIn(BaseModel):
    date: date
    hours: float = Field(ge=0, le=24)
    bedtime: str = "23:00"
    wake_time: str = "07:00"
    quality: int = Field(default=3, ge=1, le=5)

class ActivityIn(BaseModel):
    date: date
    activity: str = "Workout"
    minutes: int = Field(ge=0, le=1440)
    steps: int = Field(default=0, ge=0, le=100000)

class WaterIn(BaseModel):
    date: date
    glasses: int = Field(ge=0, le=30)

class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
