import redis
from fastapi import APIRouter, Request, Response, HTTPException, Depends, status
from app.core.redis_utils import get_redis_client_dependency
from app.modules.authentication import handle_authentication
from app.modules.caching import get_cached_response, cache_response
from app.modules.config_loader import get_global_settings, get_endpoint_config
from app.modules.middleware import rate_limit_check, manage_connections
from app.core.email_alert import send_alert_email
import httpx
import logging

# Configure logging
logger = logging.getLogger(__name__)
router = APIRouter()


_http_client: httpx.AsyncClient | None = None


def get_http_client() -> httpx.AsyncClient:
    """One shared client, so connections are reused and the TLS context is built once."""
    global _http_client
    if _http_client is None:
        _http_client = httpx.AsyncClient()
    return _http_client


async def forward_request(
    request: Request, endpoint_config: dict, r_client: redis.Redis
):
    """Forwards the request to the target URL."""
    settings = get_global_settings(r_client)
    timeout = settings.get("timeout_ms", 30000) / 1000.0
    target_url = endpoint_config["target_url"]

    client = get_http_client()
    try:
        response = await client.request(
            method=request.method,
            url=target_url,
            headers=dict(request.headers),
            content=await request.body(),
            timeout=timeout,
        )
        return response
    except httpx.RequestError as exc:
        logging.error(f"Error forwarding request to target URL: {exc}")
        if settings.get("email_alerts_enabled"):
            await send_alert_email(
                r_client=r_client,
                subject="Nas Gateway Alert: Microservice Unreachable",
                message="A microservice is unreachable.",
                to_email=settings.get("alert_email"),
                endpoint_path=request.url.path,
                target_url=target_url,
                error_details=str(exc),
            )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error forwarding request: {exc}",
        )


@router.api_route(
    "/{path_name:path}",
    methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"],
)
async def route_request(
    path_name: str,
    request: Request,
    r_client: redis.Redis = Depends(get_redis_client_dependency),
):
    """Main entry point for all API requests."""
    settings = get_global_settings(r_client)
    manage_connections("start", r_client)

    try:
        if settings.get("enable_rate_limiting"):
            client_ip = request.client.host
            limit = settings.get("rate_limit_requests", 100)
            window = settings.get("rate_limit_window_s", 60)
            if rate_limit_check(client_ip, limit, window, r_client):
                raise HTTPException(status_code=429, detail="Too Many Requests")

        full_path = f"/{path_name}"
        endpoint_config = get_endpoint_config(full_path, r_client)

        if request.method.upper() not in [
            m.upper() for m in endpoint_config["methods"]
        ]:
            raise HTTPException(
                status_code=status.HTTP_405_METHOD_NOT_ALLOWED,
                detail="Method Not Allowed",
            )

        await handle_authentication(request, endpoint_config, r_client)

        is_cache_enabled = endpoint_config.get("cache_enabled", False) and settings.get(
            "enable_global_cache", False
        )
        cached_response = None
        if request.method.upper() == "GET" and is_cache_enabled:
            cached_response = get_cached_response(full_path, endpoint_config, r_client)
            if cached_response:
                return cached_response

        response = await forward_request(request, endpoint_config, r_client)
        if request.method.upper() == "GET" and is_cache_enabled:
            cache_response(response, full_path, endpoint_config, r_client)

    except HTTPException as e:
        raise e
    finally:
        manage_connections("end", r_client)

    return Response(
        content=response.content,
        status_code=response.status_code,
        headers=dict(response.headers),
    )
