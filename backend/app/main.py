import logging
import asyncio
from contextlib import asynccontextmanager
import os

from fastapi import FastAPI
from sqlalchemy.orm import Session

from app.api import gateway, settings_api
from app.api.config import endpoints_api
from app.core.database import create_tables, SessionLocal
from app.core.log_handler import WebSocketHandler
from app.core.redis_utils import get_redis_client_with_retry
from app.api.settings_api import get_settings_db_dependency
from app.api.websocket_endpoint import router as websocket_router
from app.core.middleware import DynamicCORSMiddleware

# --- Logging Setup ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    force=True
)

# Clear existing handlers for all loggers to avoid duplicates
for name in logging.root.manager.loggerDict.keys():
    logger = logging.getLogger(name)
    logger.handlers = []
    logger.propagate = True

# --- Lifespan Context Manager ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    logging.info("Starting app lifespan...")

    # Create DB tables
    logging.info("Creating database tables...")
    create_tables()

    # Load initial settings
    logging.info("Loading initial settings...")
    db_session: Session = SessionLocal()
    try:
        get_settings_db_dependency(db=db_session)
    finally:
        db_session.close()

    # Connect to Redis
    logging.info("Connecting to Redis...")
    app.state.redis_client = get_redis_client_with_retry()

    # Setup WebSocket logging
    loop = asyncio.get_event_loop()
    websocket_handler = WebSocketHandler(loop=loop)
    logging.getLogger().addHandler(websocket_handler)
    logging.info("WebSocket logging handler added.")

    yield

    # Cleanup on shutdown
    if hasattr(app.state, "redis_client") and app.state.redis_client:
        app.state.redis_client.close()
        logging.info("Redis connection closed.")

    logging.info("App lifespan ended.")


# --- FastAPI App Creation ---
app = FastAPI(lifespan=lifespan)

# --- CORS Middleware ---
DASHBOARD_ORIGINS = os.getenv("DASHBOARD_ORIGINS", "").split(",")
DASHBOARD_ORIGINS = [origin.strip() for origin in DASHBOARD_ORIGINS if origin.strip()]

app.add_middleware(
    DynamicCORSMiddleware,
    dashboard_origins=DASHBOARD_ORIGINS
)

# --- Routers ---
app.include_router(endpoints_api.router, prefix="/config/endpoints")
app.include_router(settings_api.router, prefix="/settings")
app.include_router(gateway.router)
app.include_router(websocket_router)