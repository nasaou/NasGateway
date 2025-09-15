import json
from typing import Optional, List
from sqlalchemy.orm import Session
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from fastapi import Request, Response
import redis

from app.core.database import SessionLocal
from app.api.settings_api import get_settings_db_dependency

# This function is defined here to avoid circular dependencies with `gateway`.
def get_global_settings_for_middleware(r_client: Optional[redis.Redis]) -> dict:
    """Retrieves and caches global settings without using FastAPI Depends."""
    if r_client:
        cached_settings = r_client.get("global_settings")
        if cached_settings:
            return json.loads(cached_settings)

    db: Session = SessionLocal()
    try:
        settings_obj = get_settings_db_dependency(db)
    finally:
        db.close()
    
    # Convert the SQLAlchemy object to a dictionary before caching
    settings_dict = {
        "allowed_origins": settings_obj.allowed_origins,
        "enable_rate_limiting": settings_obj.enable_rate_limiting,
        "rate_limit_requests": settings_obj.rate_limit_requests,
        "rate_limit_window_s": settings_obj.rate_limit_window_s,
        "enable_global_cache": settings_obj.enable_global_cache,
        "default_ttl_s": settings_obj.default_ttl_s,
        "timeout_ms": settings_obj.timeout_ms,
        "email_alerts_enabled": bool(settings_obj.email_alerts_enabled),
        "alert_email": settings_obj.alert_email,
        "max_connections": settings_obj.max_connections,
    }

    if r_client and settings_dict:
        r_client.set("global_settings", json.dumps(settings_dict))
    
    return settings_dict

class DynamicCORSMiddleware(BaseHTTPMiddleware):
    """Dynamically applies CORS headers based on database settings and dashboard origins."""
    
    # The __init__ method is where the fix is applied.
    def __init__(self, app, dashboard_origins: Optional[List[str]] = None):
        super().__init__(app)
        self.dashboard_origins = dashboard_origins if dashboard_origins is not None else []

    async def dispatch(self, request: Request, call_next):
        r_client = request.app.state.redis_client
        settings = get_global_settings_for_middleware(r_client)
        
        # Combine database-configured origins with environment variable origins
        db_origins = settings.get("allowed_origins", "").split(",")
        combined_origins = [origin.strip() for origin in db_origins + self.dashboard_origins if origin.strip()]
        
        origin = request.headers.get("origin")
        is_origin_allowed = (origin in combined_origins or "*" in combined_origins) if origin else True

        # Check if there are any origins to whitelist, including the dashboard origins
        if combined_origins:
            if is_origin_allowed:
                if request.method == "OPTIONS":
                    response = Response(status_code=204)
                else:
                    response = await call_next(request)

                response.headers["Access-Control-Allow-Origin"] = origin or "*"
                response.headers["Access-Control-Allow-Credentials"] = "true"
                response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD"
                response.headers["Access-Control-Allow-Headers"] = "Content-Type, X-API-Key, Authorization"
                return response
            else:
                return JSONResponse(
                    status_code=403, 
                    content={"detail": "Forbidden: Origin not allowed by CORS policy."}
                )
        
        # If combined_origins is empty, CORS is effectively disabled
        return await call_next(request)