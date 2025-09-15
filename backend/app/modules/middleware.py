import redis
from fastapi import HTTPException
from app.modules.config_loader import get_global_settings
import logging

logger = logging.getLogger(__name__)

def rate_limit_check(
    client_ip: str, limit: int, window: int, r_client: redis.Redis
) -> bool:
    """Checks if a client has exceeded the request rate limit."""
    if not r_client:
        return False
    key = f"rate_limit:{client_ip}"
    pipe = r_client.pipeline()
    pipe.incr(key)
    pipe.expire(key, window)
    result = pipe.execute()[0]
    return result > limit

def manage_connections(request_type: str, r_client: redis.Redis):
    """Manages the Redis-based active connection counter."""
    settings = get_global_settings(r_client)
    max_connections = settings.get("max_connections", 1000)
    connection_key = "active_connections"
    if r_client and max_connections > 0:
        try:
            if request_type == "start":
                current_connections = int(r_client.get(connection_key) or 0)
                if current_connections >= max_connections:
                    raise HTTPException(
                        status_code=503,
                        detail="Service Unavailable: Maximum connections reached.",
                    )
                r_client.incr(connection_key)
            elif request_type == "end":
                r_client.decr(connection_key)
        except (redis.exceptions.ConnectionError, ValueError) as e:
            logger.error(f"Failed to manage connection count in Redis: {e}")