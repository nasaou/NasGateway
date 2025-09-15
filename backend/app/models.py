# backend/app/models.py
from sqlalchemy import Column, Integer, String, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Endpoint(Base):
    __tablename__ = "endpoints"
    id = Column(Integer, primary_key=True, index=True)
    path = Column(String, unique=True, index=True)
    target_url = Column(String)
    auth_required = Column(Boolean, default=False)
    cache_enabled = Column(Boolean, default=False)
    cache_ttl = Column(Integer, default=300.0)
    jwt_required = Column(Boolean, default=False)
    jwt_secret = Column(String, nullable=True)
    jwt_issuer = Column(String, nullable=True)
    jwt_algorithm = Column(String, nullable=True)
    api_keys = relationship("ApiKey", back_populates="endpoint", cascade="all, delete-orphan")
    methods = relationship("AllowedMethod", back_populates="endpoint", cascade="all, delete-orphan")

class AllowedMethod(Base):
    __tablename__ = "allowed_methods"
    id = Column(Integer, primary_key=True, index=True)
    method = Column(String, index=True)
    endpoint_id = Column(Integer, ForeignKey("endpoints.id"))
    endpoint = relationship("Endpoint", back_populates="methods")

class ApiKey(Base):
    __tablename__ = "api_keys"
    id = Column(Integer, primary_key=True, index=True)
    api_key = Column(String, unique=True, index=True)
    description = Column(String, nullable=True)
    endpoint_id = Column(Integer, ForeignKey("endpoints.id"))
    endpoint = relationship("Endpoint", back_populates="api_keys")
class Settings(Base):
    __tablename__ = "settings"
    id = Column(Integer, primary_key=True, default=1)
    max_connections = Column(Integer, default=1000)
    timeout_ms = Column(Integer, default=30000)
    allowed_origins = Column(String, default="*")
    enable_rate_limiting = Column(Boolean, default=False)
    rate_limit_requests = Column(Integer, default=100)
    rate_limit_window_s = Column(Integer, default=60)
    enable_global_cache = Column(Boolean, default=False)
    default_ttl_s = Column(Integer, default=300)
    email_alerts_enabled = Column(Boolean, default=False)
    alert_email = Column(String, nullable=True)