from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
import models
from routers import auth_router, admin_router, student_router

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ERP Portal API",
    description="Backend API for the ERP Student Portal",
    version="1.0.0"
)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8501",
        "http://127.0.0.1:8501",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router, prefix="/auth")
app.include_router(admin_router.router, prefix="/admin")
app.include_router(student_router.router, prefix="/student")


@app.get("/")
def root():
    return {"message": "ERP Portal API is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
