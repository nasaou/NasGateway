from typing import Optional, List, ForwardRef
from pydantic import BaseModel,ConfigDict

class AllowedMethodBase(BaseModel):
    method: str

class AllowedMethodCreate(AllowedMethodBase):
    pass

class AllowedMethodResponse(AllowedMethodBase):
    id: int
    class Config:
        from_attributes = True

class EndpointBase(BaseModel):
    path: str
    target_url: str
    methods: List[AllowedMethodCreate]
    auth_required: Optional[bool] = False
    cache_enabled: Optional[bool] = False
    cache_ttl: Optional[float] = 300.0
    jwt_required: Optional[bool] = False
    jwt_secret: Optional[str] = None
    jwt_issuer: Optional[str] = None
    jwt_algorithm: Optional[str] = None

class EndpointCreate(EndpointBase):
    pass

class EndpointResponse(EndpointBase):
    id: int
    methods: List[AllowedMethodResponse]
    api_keys: List['ApiKeyResponse'] = []

    class Config:
        from_attributes = True

class ApiKeyBase(BaseModel):
    api_key: str
    description: Optional[str] = None
    endpoint_id: int

class ApiKeyCreate(ApiKeyBase):
    pass

class ApiKeyResponse(ApiKeyBase):
    id: int
    class Config:
        from_attributes = True

EndpointResponse.model_rebuild()

class JWTValidationRequest(BaseModel):
    token: str
    endpoint_id: int

# New schema for dashboard display
class DashboardStatsResponse(BaseModel):
    date: str
    total_requests: int
    cache_hits: int
    cache_misses: int
    errors: int
    total_endpoints: int
    total_api_keys: int
    cache_hit_rate: float

class SettingsSchema(BaseModel):
    # A schema for retrieving and displaying settings
    id: int
    max_connections: int
    timeout_ms: int
    allowed_origins: str
    enable_rate_limiting: bool
    rate_limit_requests: int
    rate_limit_window_s: int
    enable_global_cache: bool
    default_ttl_s: int
    email_alerts_enabled: bool
    alert_email: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

# Define a separate schema for updating settings
class SettingsUpdate(BaseModel):
    # All fields are optional for an update
    max_connections: Optional[int] = None
    timeout_ms: Optional[int] = None
    allowed_origins: Optional[str] = None
    enable_rate_limiting: Optional[bool] = None
    rate_limit_requests: Optional[int] = None
    rate_limit_window_s: Optional[int] = None
    enable_global_cache: Optional[bool] = None
    default_ttl_s: Optional[int] = None
    email_alerts_enabled: Optional[bool] = None
    alert_email: Optional[str] = None