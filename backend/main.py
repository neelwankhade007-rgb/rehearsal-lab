from fastapi import FastAPI
from routers import feedback, groups, members, recordings, sessions

app = FastAPI()

app.include_router(groups.router)
app.include_router(members.router)
app.include_router(sessions.router)
app.include_router(recordings.router)
app.include_router(feedback.router)


@app.get("/health")
def health():
    return {"status": "healthy"}
