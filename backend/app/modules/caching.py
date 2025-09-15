import redis
import logging
from fastapi import Response
import httpx

logger = logging.getLogger(__name__)

def get_cached_response(full_path: str, endpoint_config: dict, r_client: redis.Redis):
    """Retrieves a cached response if available."""
    if endpoint_config.get("cache_enabled", False) and r_client:
        cache_key = f"response:{full_path}"
        cached_response = r_client.get(cache_key)
        if cached_response:
            logger.info("Serving from response cache.")
            return Response(content=cached_response, media_type="application/json")
    return None

def cache_response(
    response: httpx.Response,
    full_path: str,
    endpoint_config: dict,
    r_client: redis.Redis,
):
    """Caches a successful response."""
    if (
        endpoint_config.get("cache_enabled", False)
        and r_client
        and response.status_code == 200
    ):
        
        r_client.setex(
            f"response:{full_path}", endpoint_config["cache_ttl"], response.content
        )
        logger.info(f"Cached response for {full_path}.")