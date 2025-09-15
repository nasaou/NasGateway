import redis
import json
from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.models import Endpoint, Settings

global_settings = None

def get_global_settings_from_db() -> dict:
    """Fetches global settings from the database."""
    db: Session = next(get_db())
    settings_obj = db.query(Settings).filter(Settings.id == 1).first()
    if not settings_obj:
        return {}
    
    return {
        "enable_cors": settings_obj.enable_cors,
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


def get_global_settings(r_client: redis.Redis) -> dict:
    """Retrieves and caches global settings."""
    global global_settings
    if global_settings:
        return global_settings

    if r_client:
        cached_settings = r_client.get("global_settings")
        if cached_settings:
            global_settings = json.loads(cached_settings)
            return global_settings

    global_settings = get_global_settings_from_db()
    if r_client and global_settings:
        r_client.set("global_settings", json.dumps(global_settings))

    return global_settings


def get_endpoint_config(full_path: str, r_client: redis.Redis) -> dict:
    """Retrieves endpoint configuration from cache or database."""
    endpoint_config = None
    if r_client:
        cached_config = r_client.get(f"config:{full_path}")
        if cached_config:
            endpoint_config = json.loads(cached_config)

    if not endpoint_config:
        db: Session = next(get_db())
        endpoint_obj = (
            db.query(Endpoint)
            .options(joinedload(Endpoint.methods))
            .filter(Endpoint.path == full_path)
            .first()
        )
        if not endpoint_obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Endpoint not found: {full_path}",
            )

        method_list = [method_obj.method for method_obj in endpoint_obj.methods]
        endpoint_config = {
            "id": endpoint_obj.id,
            "path": endpoint_obj.path,
            "target_url": endpoint_obj.target_url,
            "methods": method_list,
            "auth_required": endpoint_obj.auth_required,
            "cache_enabled": endpoint_obj.cache_enabled,
            "cache_ttl": endpoint_obj.cache_ttl,
            "jwt_required": getattr(endpoint_obj, "jwt_required", False),
            "jwt_secret": getattr(endpoint_obj, "jwt_secret", None),
            "jwt_algorithm": getattr(endpoint_obj, "jwt_algorithm", "HS256"),
        }
        if r_client:
            r_client.set(f"config:{full_path}", json.dumps(endpoint_config))

    return endpoint_config