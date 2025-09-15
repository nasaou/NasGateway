import axios from "axios";

// Types based on OpenAPI specification
export interface AllowedMethodCreate {
  method: string;
}

export interface AllowedMethodResponse {
  method: string;
  id: number;
}

export interface EndpointCreate {
  path: string;
  target_url: string;
  methods: AllowedMethodCreate[];
  auth_required?: boolean;
  cache_enabled?: boolean;
  cache_ttl?: number;
  jwt_required?: boolean;
  jwt_secret?: string;
  jwt_issuer?: string;
  jwt_algorithm?: string;
}

export interface EndpointResponse {
  path: string;
  target_url: string;
  methods: AllowedMethodResponse[];
  auth_required?: boolean;
  cache_enabled?: boolean;
  cache_ttl?: number;
  jwt_required?: boolean;
  jwt_secret?: string;
  jwt_issuer?: string;
  jwt_algorithm?: string;
  id: number;
  api_keys?: ApiKeyResponse[];
}

export interface SettingsSchema {
  max_connections?: number;
  timeout_ms?: number;
  allowed_origins?: string;
  enable_rate_limiting?: boolean;
  rate_limit_requests?: number;
  rate_limit_window_s?: number;
  enable_global_cache?: boolean;
  default_ttl_s?: number;
  email_alerts_enabled?: boolean;
  alert_email?: string;
}

const getApiBaseUrl = () => {
  return "http://127.0.0.1:8000";
};

const API_BASE = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Endpoints API
export const endpointsApi = {
  // GET /config/endpoints
  getEndpoints: async (): Promise<EndpointResponse[]> => {
    const response = await api.get("/config/endpoints");
    return response.data;
  },

  // POST /config/endpoints
  createEndpoint: async (
    endpoint: EndpointCreate
  ): Promise<EndpointResponse> => {
    const response = await api.post("/config/endpoints", endpoint);
    return response.data;
  },

  // GET /config/endpoints/{endpoint_id}
  getEndpoint: async (endpointId: number): Promise<EndpointResponse> => {
    const response = await api.get(`/config/endpoints/${endpointId}`);
    return response.data;
  },

  // PUT /config/endpoints/{endpoint_id}
  updateEndpoint: async (
    endpointId: number,
    endpoint: EndpointCreate
  ): Promise<EndpointResponse> => {
    const response = await api.put(`/config/endpoints/${endpointId}`, endpoint);
    return response.data;
  },

  // DELETE /config/endpoints/{endpoint_id}
  deleteEndpoint: async (endpointId: number): Promise<void> => {
    await api.delete(`/config/endpoints/${endpointId}`);
  },
};

// Settings API
export const settingsApi = {
  // GET /settings
  getSettings: async (): Promise<SettingsSchema> => {
    const response = await api.get("/settings");
    return response.data;
  },

  // PUT /settings
  updateSettings: async (settings: SettingsSchema): Promise<SettingsSchema> => {
    const response = await api.put("/settings", settings);
    return response.data;
  },
};

// JWT Validation
export const jwtApi = {
  validateJwt: async (token: string, endpointId: number) => {
    const response = await api.post("/config/jwt-validate", {
      token,
      endpoint_id: endpointId,
    });
    return response.data;
  },
};

export interface ApiKeyResponse {
  id: number;
  api_key: string;
  description?: string;
  endpoint_id: number;
  created_at?: string;
  updated_at?: string;
}
