from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models import Settings
from app.schemas import SettingsSchema, SettingsUpdate
import logging
from app.core.redis_utils import get_redis_client_dependency 
import redis

router = APIRouter(tags=["Settings"])

def get_settings_db_dependency(db: Session = Depends(get_db)):
    settings = db.query(Settings).filter(Settings.id == 1).first()
    if not settings:
        default_settings = Settings()
        db.add(default_settings)
        db.commit()
        db.refresh(default_settings)
        return default_settings
    return settings

@router.get("", response_model=SettingsSchema)
def get_settings(settings: Settings = Depends(get_settings_db_dependency)):
    # This is correct; FastAPI handles the conversion
    return settings

@router.put("", response_model=SettingsSchema)
def update_settings(
    settings_update: SettingsUpdate,  # Use the SettingsUpdate schema here
    settings: Settings = Depends(get_settings_db_dependency),
    db: Session = Depends(get_db),
    r_client: redis.Redis = Depends(get_redis_client_dependency)
):
    if not settings:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Settings not found")

    for key, value in settings_update.model_dump(exclude_unset=True).items():
        setattr(settings, key, value)

    db.commit()
    db.refresh(settings)

    if r_client:
        r_client.delete("global_settings")
        logging.info("Global settings cache invalidated.")

    # Return the SQLAlchemy object; FastAPI handles the serialization
    return settings