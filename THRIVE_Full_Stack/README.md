# THRIVE — Full-stack Wellness App

A local-first wellness dashboard with a React + Vite frontend and FastAPI + SQLite backend.

## Features
- Register/login with hashed passwords and JWT authentication
- Persistent profile, sleep logs, activity logs and hydration
- Sleep Intelligence with circular goal progress and weekly history
- Fitness Coach with personalized workout suggestions and animated exercise demonstrations
- Workout player with sets/reps, rest timer, progress and completion summary
- Gemini-powered wellness companion (optional; works with a safe local fallback when no key is configured)
- Lightweight wellness insights and activity/sleep trend analysis
- Responsive pastel interface

## Requirements
- Python 3.10+
- Node.js 18+

## Run on Windows PowerShell

### 1. Backend
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Optional: add your Gemini API key to .env
uvicorn app.main:app --reload
```
Backend: http://127.0.0.1:8000  
API docs: http://127.0.0.1:8000/docs

### 2. Frontend (new terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

## Demo account
Register your own account from the app. No default password is shipped.

## Environment
Set `GEMINI_API_KEY` in `backend/.env` to enable Gemini. Never put this key in frontend files or commit `.env`.

## Notes
- This is a wellness and habit-support prototype, not a medical device or diagnostic service.
- Sleep and activity insights are informational, not clinical predictions.
- The exercise instructor is a locally rendered animated visual guide. It demonstrates simplified movement phases; follow safe form guidance and stop if you feel pain.
