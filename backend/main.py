from fastapi import FastAPI
from routers import feedback, groups, members, recordings, sessions
from pathlib import Path

app = FastAPI()

app.include_router(groups.router)
app.include_router(members.router)
app.include_router(sessions.router)
app.include_router(recordings.router)
app.include_router(feedback.router)

UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

@app.get("/health")
def health():
    return {"status": "healthy"}
