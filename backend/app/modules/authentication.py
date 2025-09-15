import redis
import json
import logging
from fastapi import Request, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models import ApiKey
from jose import jwt, JWTError

logger = logging.getLogger(__name__)

async def handle_authentication(
    request: Request, endpoint_config: dict, r_client: redis.Redis
):
    """Handles API key and JWT authentication."""
    if endpoint_config.get("auth_required"):
        api_key_from_header = request.headers.get("X-API-Key")
        if not api_key_from_header:
            raise HTTPException(status_code=401, detail="API Key is missing")

        if r_client:
            cached_key_data = r_client.get(f"api_key:{api_key_from_header}")
            if cached_key_data:
                valid_key_data = json.loads(cached_key_data)
                if valid_key_data.get("endpoint_id") == endpoint_config["id"]:
                    return

        db: Session = next(get_db())
        valid_key = db.query(ApiKey).filter(ApiKey.api_key == api_key_from_header).first()
        if not valid_key or valid_key.endpoint_id != endpoint_config["id"]:
            raise HTTPException(status_code=403, detail="Invalid API Key for this endpoint")

        if r_client:
            key_data = {"api_key": valid_key.api_key, "endpoint_id": valid_key.endpoint_id}
            r_client.set(f"api_key:{valid_key.api_key}", json.dumps(key_data))

    if endpoint_config.get("jwt_required"):
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="Bearer token is missing or malformed")

        token = auth_header.split(" ")[1]
        jwt_secret = endpoint_config.get("jwt_secret")
        jwt_algorithm = endpoint_config.get("jwt_algorithm")
        if jwt_algorithm:
            jwt_algorithm = jwt_algorithm.upper()

        if not jwt_secret or not jwt_algorithm:
            raise HTTPException(status_code=500, detail="JWT configuration missing for this endpoint.")

        try:
            jwt.decode(
                token=token,
                key=jwt_secret,
                algorithms=[jwt_algorithm],
                options={"verify_aud": False}
            )
            logger.info("JWT validated successfully.")
        except JWTError as e:
            logger.warning(f"Invalid token: {e}")
            raise HTTPException(status_code=401, detail=f"Invalid JWT: {e}")