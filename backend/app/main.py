import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager

from app.core.config import settings
from app.database.session import init_db
from app.api import chat, models, knowledge, memory, agents, workspace, dev

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    
    
    await init_db()
    print("[Nexa AI] Backend Initialized & Database Models Ready!")
    yield
    # Shutdown actions
    print("[Nexa AI] Shutting down Nexa AI Backend...")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Advanced Local-First AI Operating System Powered by Ollama",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# Register API Routers
app.include_router(chat.router, prefix=settings.API_V1_STR)
app.include_router(models.router, prefix=settings.API_V1_STR)
app.include_router(knowledge.router, prefix=settings.API_V1_STR)
app.include_router(memory.router, prefix=settings.API_V1_STR)
app.include_router(agents.router, prefix=settings.API_V1_STR)
app.include_router(workspace.router, prefix=settings.API_V1_STR)
app.include_router(dev.router, prefix=settings.API_V1_STR)

_frontend_dist = os.getenv("FRONTEND_DIST_DIR", "")
_serve_frontend = os.getenv("SERVE_FRONTEND") == "1" and _frontend_dist and os.path.isfile(os.path.join(_frontend_dist, "index.html"))

if _serve_frontend:
    _assets_dir = os.path.join(_frontend_dist, "assets")
    if os.path.isdir(_assets_dir):
        app.mount("/assets", StaticFiles(directory=_assets_dir), name="assets")

    @app.get("/")
    async def serve_spa():
        return FileResponse(os.path.join(_frontend_dist, "index.html"))
else:
    @app.get("/")
    async def root():
        return {
            "status": "online",
            "system": settings.PROJECT_NAME,
            "version": settings.VERSION,
            "docs_url": "/docs",
            "api_v1": settings.API_V1_STR
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
