import os
from datetime import date, timedelta
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import desc
from dotenv import load_dotenv
from .database import Base, engine, get_db
from . import models, schemas
from .security import hash_password, verify_password, create_token, read_token
from .insights import sleep_insight, wellness_summary

load_dotenv()
Base.metadata.create_all(bind=engine)
app = FastAPI(title="THRIVE API", version="2.0.0", description="Local wellness and fitness companion API")
origins = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

def current_user(authorization: Optional[str] = Header(default=None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Please sign in.")
    uid = read_token(authorization.split(" ", 1)[1])
    user = db.query(models.User).filter(models.User.id == uid).first() if uid else None
    if not user:
        raise HTTPException(status_code=401, detail="Session expired. Please sign in again.")
    return user

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "THRIVE API"}

@app.post("/api/auth/register")
def register(payload: schemas.RegisterIn, db: Session = Depends(get_db)):
    email = payload.email.lower()
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    user = models.User(name=payload.name.strip(), email=email, password_hash=hash_password(payload.password),
        age=payload.age, fitness_goal=payload.fitness_goal, activity_level=payload.activity_level, sleep_goal=payload.sleep_goal)
    db.add(user); db.commit(); db.refresh(user)
    return {"token": create_token(user.id), "user": user_out(user)}

@app.post("/api/auth/login")
def login(payload: schemas.LoginIn, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    return {"token": create_token(user.id), "user": user_out(user)}

def user_out(u):
    return {"id": u.id, "name": u.name, "email": u.email, "age": u.age, "fitness_goal": u.fitness_goal,
            "activity_level": u.activity_level, "sleep_goal": u.sleep_goal}

@app.get("/api/profile")
def profile(user=Depends(current_user)):
    return user_out(user)

@app.put("/api/profile")
def update_profile(payload: dict, user=Depends(current_user), db: Session = Depends(get_db)):
    for key in ("name", "age", "fitness_goal", "activity_level", "sleep_goal"):
        if key in payload:
            setattr(user, key, payload[key])
    db.commit(); db.refresh(user)
    return user_out(user)

@app.get("/api/dashboard")
def dashboard(user=Depends(current_user), db: Session = Depends(get_db)):
    today = date.today()
    sleep = db.query(models.SleepLog).filter_by(user_id=user.id).order_by(desc(models.SleepLog.date)).first()
    activity = db.query(models.ActivityLog).filter_by(user_id=user.id, date=today).all()
    water = db.query(models.WaterLog).filter_by(user_id=user.id, date=today).first()
    mins = sum(a.minutes for a in activity)
    glasses = water.glasses if water else 0
    hours = sleep.hours if sleep else None
    return {"sleep_hours": hours, "sleep_goal": user.sleep_goal, "activity_minutes": mins, "water_glasses": glasses,
            "wellness_score": wellness_summary(hours, mins, glasses, user.sleep_goal),
            "sleep_insight": sleep_insight([x.hours for x in db.query(models.SleepLog).filter_by(user_id=user.id).order_by(desc(models.SleepLog.date)).limit(7).all()], user.sleep_goal)}

@app.post("/api/sleep")
def add_sleep(payload: schemas.SleepIn, user=Depends(current_user), db: Session = Depends(get_db)):
    row = models.SleepLog(user_id=user.id, **payload.model_dump())
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "message": "Sleep entry saved."}

@app.get("/api/sleep")
def get_sleep(user=Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(models.SleepLog).filter_by(user_id=user.id).order_by(desc(models.SleepLog.date)).limit(30).all()
    return [{"id": r.id, "date": r.date.isoformat(), "hours": r.hours, "bedtime": r.bedtime, "wake_time": r.wake_time, "quality": r.quality} for r in rows]

@app.post("/api/activity")
def add_activity(payload: schemas.ActivityIn, user=Depends(current_user), db: Session = Depends(get_db)):
    row = models.ActivityLog(user_id=user.id, **payload.model_dump())
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "message": "Activity saved."}

@app.get("/api/activity")
def get_activity(user=Depends(current_user), db: Session = Depends(get_db)):
    rows = db.query(models.ActivityLog).filter_by(user_id=user.id).order_by(desc(models.ActivityLog.date)).limit(30).all()
    return [{"id": r.id, "date": r.date.isoformat(), "activity": r.activity, "minutes": r.minutes, "steps": r.steps} for r in rows]

@app.post("/api/water")
def add_water(payload: schemas.WaterIn, user=Depends(current_user), db: Session = Depends(get_db)):
    row = db.query(models.WaterLog).filter_by(user_id=user.id, date=payload.date).first()
    if row: row.glasses = payload.glasses
    else: db.add(models.WaterLog(user_id=user.id, **payload.model_dump()))
    db.commit()
    return {"message": "Hydration saved."}

@app.get("/api/water")
def get_water(user=Depends(current_user), db: Session = Depends(get_db)):
    row = db.query(models.WaterLog).filter_by(user_id=user.id, date=date.today()).first()
    return {"date": date.today().isoformat(), "glasses": row.glasses if row else 0}

@app.post("/api/companion")
async def companion(payload: schemas.ChatIn, user=Depends(current_user), db: Session = Depends(get_db)):
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=key)
            model = genai.GenerativeModel(os.getenv("GEMINI_MODEL", "gemini-2.0-flash"))
            prompt = ("You are THRIVE Companion, a supportive general wellness assistant. Be concise, practical, "
                      "non-judgmental. Do not diagnose, prescribe, or claim medical certainty. Encourage professional "
                      "care for concerning symptoms. User profile: "
                      f"goal={user.fitness_goal}, activity={user.activity_level}, sleep goal={user.sleep_goal} hours. "
                      f"User asks: {payload.message}")
            response = await model.generate_content_async(prompt)
            return {"reply": response.text, "mode": "gemini"}
        except Exception:
            pass
    msg = payload.message.lower()
    if "sleep" in msg:
        reply = "Try keeping a steady wake-up time, dimming screens before bed, and making your room cool and quiet. Log a few nights in THRIVE to spot patterns."
    elif "workout" in msg or "exercise" in msg or "fat" in msg:
        reply = f"Your current goal is {user.fitness_goal}. Try a comfortable 20-minute session: 5 minutes warm-up, 10 minutes strength or low-impact cardio, then 5 minutes cool-down."
    elif "water" in msg or "hydration" in msg:
        reply = "Keep water nearby and spread drinks across the day. Your hydration tracker can help you notice your routine."
    else:
        reply = "Start small and stay consistent. Choose one manageable habit today, then use your sleep, activity and hydration logs to notice what helps."
    return {"reply": reply, "mode": "local"}

@app.get("/")
def root():
    return {"message": "THRIVE API is running. Visit /docs for API documentation."}
