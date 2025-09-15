# backend/app/api/config/endpoints_api.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import sqlalchemy 
from typing import List
from app.core.database import get_db
from app.models import Endpoint, AllowedMethod, ApiKey
from app.schemas import EndpointCreate, EndpointResponse
import secrets
from app.core.redis_utils import get_redis_client_dependency
import redis

router = APIRouter(tags=["Endpoints"])

@router.post("", response_model=EndpointResponse, status_code=status.HTTP_201_CREATED)
def create_endpoint(endpoint: EndpointCreate, db: Session = Depends(get_db), r_client: redis.Redis = Depends(get_redis_client_dependency),):
    """Create a new endpoint configuration with multiple methods."""
    existing_endpoint = db.query(Endpoint).filter(Endpoint.path == endpoint.path).first()
    if existing_endpoint:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Endpoint with this path already exists."
        )

    db_endpoint = Endpoint(**endpoint.model_dump(exclude={"methods"}))
    db.add(db_endpoint)
    db.commit()
    db.refresh(db_endpoint)

    if db_endpoint.auth_required:
        new_api_key = secrets.token_urlsafe(32)
        db_api_key = ApiKey(api_key=new_api_key, endpoint_id=db_endpoint.id)
        db.add(db_api_key)
        db.commit()
        db.refresh(db_endpoint)
    
    # Add allowed methods
    for method_schema in endpoint.methods:
        db_method = AllowedMethod(method=method_schema.method, endpoint_id=db_endpoint.id)
        db.add(db_method)
    
    db.commit()
    db.refresh(db_endpoint)
    
    # Invalidate cache for new endpoint
    if r_client:
        r_client.delete(f"config:{db_endpoint.path}")
        
    return db_endpoint

@router.get("", response_model=List[EndpointResponse])
def get_endpoints(db: Session = Depends(get_db)):
    """Retrieve all endpoint configurations."""
    endpoints = db.query(Endpoint).options(sqlalchemy.orm.joinedload(Endpoint.methods), sqlalchemy.orm.joinedload(Endpoint.api_keys)).all()
    return endpoints

@router.get("/{endpoint_id}", response_model=EndpointResponse)
def get_endpoint(endpoint_id: int, db: Session = Depends(get_db)):
    """Retrieve a single endpoint configuration by ID."""
    endpoint = db.query(Endpoint).options(sqlalchemy.orm.joinedload(Endpoint.methods), sqlalchemy.orm.joinedload(Endpoint.api_keys)).filter(Endpoint.id == endpoint_id).first()
    if not endpoint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Endpoint not found."
        )
    return endpoint

@router.put("/{endpoint_id}", response_model=EndpointResponse)
def update_endpoint(endpoint_id: int, endpoint: EndpointCreate, db: Session = Depends(get_db), r_client: redis.Redis = Depends(get_redis_client_dependency),):
    """Update an existing endpoint configuration."""
    db_endpoint = db.query(Endpoint).options(sqlalchemy.orm.joinedload(Endpoint.methods), sqlalchemy.orm.joinedload(Endpoint.api_keys)).filter(Endpoint.id == endpoint_id).first()
    if not db_endpoint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Endpoint not found.")

    old_path = db_endpoint.path
    
    # Update main endpoint fields
    update_data = endpoint.model_dump(exclude={"methods"})
    for key, value in update_data.items():
        setattr(db_endpoint, key, value)

    if db_endpoint.auth_required and not db_endpoint.api_keys:
        new_api_key = secrets.token_urlsafe(32)
        db_api_key = ApiKey(api_key=new_api_key, endpoint_id=db_endpoint.id)
        db.add(db_api_key)
    elif not db_endpoint.auth_required and db_endpoint.api_keys:
        for api_key in db_endpoint.api_keys:
            db.delete(api_key)
    
    # Update allowed methods
    db.query(AllowedMethod).filter(AllowedMethod.endpoint_id == endpoint_id).delete()
    for method_schema in endpoint.methods:
        db_method = AllowedMethod(method=method_schema.method, endpoint_id=endpoint_id)
        db.add(db_method)
    
    db.commit()
    db.refresh(db_endpoint)
    
    if r_client:
        r_client.delete(f"config:{old_path}")
        r_client.delete(f"config:{db_endpoint.path}")
        print(f"Cache for config:{old_path} and config:{db_endpoint.path} invalidated.")
    
    return db_endpoint

@router.delete("/{endpoint_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_endpoint(endpoint_id: int, db: Session = Depends(get_db), r_client: redis.Redis = Depends(get_redis_client_dependency),):
    """Delete an endpoint configuration."""
    db_endpoint = db.query(Endpoint).filter(Endpoint.id == endpoint_id).first()
    if not db_endpoint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Endpoint not found.")
    
    path_to_delete = db_endpoint.path
    
    db.delete(db_endpoint)
    db.commit()
    
    if r_client:
        r_client.delete(f"config:{path_to_delete}")
        print(f"Cache for config:{path_to_delete} invalidated.")
        
    return {"message": "Endpoint deleted successfully."}