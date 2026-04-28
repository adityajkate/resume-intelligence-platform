from fastapi import APIRouter

from app.api.routes import chat, health, insights, intelligence, jobs, resume

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(resume.router)
api_router.include_router(insights.router)
api_router.include_router(chat.router)
api_router.include_router(jobs.router)
api_router.include_router(intelligence.router)
