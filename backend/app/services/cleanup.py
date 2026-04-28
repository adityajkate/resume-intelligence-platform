from __future__ import annotations

import logging

from apscheduler.schedulers.background import BackgroundScheduler

from app.core.config import get_settings
from app.services.session_store import get_session_store

logger = logging.getLogger(__name__)


def cleanup_expired_sessions() -> None:
    settings = get_settings()
    store = get_session_store()
    deleted = 0
    for metadata in store.list_sessions():
        try:
            if store.delete_if_expired(metadata, settings.session_ttl_hours):
                deleted += 1
        except Exception:
            logger.exception("Failed to clean session", extra={"session_id": metadata.session_id})
    if deleted:
        logger.info("Cleaned up %s expired sessions", deleted)


def create_cleanup_scheduler() -> BackgroundScheduler:
    scheduler = BackgroundScheduler(timezone="UTC")
    scheduler.add_job(cleanup_expired_sessions, trigger="interval", minutes=30, id="session-cleanup", replace_existing=True)
    scheduler.start()
    return scheduler
