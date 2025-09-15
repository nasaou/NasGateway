import { create } from 'zustand';

export interface Endpoint {
  id: number;
  path: string;
  target_url: string;
  methods: Array<{id?: number; method: string}>;
  auth_required?: boolean;
  cache_enabled?: boolean;
  cache_ttl?: number;
  jwt_required?: boolean;
  jwt_secret?: string;
  jwt_issuer?: string;
  jwt_algorithm?: string;
  created_at?: string;
  updated_at?: string;
  api_keys?: ApiKey[];
}

export interface ApiKey {
  id: number;
  api_key: string;
  description?: string;
  endpoint_id: number;
  created_at?: string;
}

export interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
  message: string;
  endpoint?: string;
  method?: string;
  status_code?: number;
}

interface GatewayStore {
  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Endpoints
  endpoints: Endpoint[];
  setEndpoints: (endpoints: Endpoint[]) => void;
  addEndpoint: (endpoint: Endpoint) => void;
  updateEndpoint: (id: number, endpoint: Partial<Endpoint>) => void;
  deleteEndpoint: (id: number) => void;

  // API Keys
  apiKeys: ApiKey[];
  setApiKeys: (apiKeys: ApiKey[]) => void;
  addApiKey: (apiKey: ApiKey) => void;
  updateApiKey: (id: number, apiKey: Partial<ApiKey>) => void;
  deleteApiKey: (id: number) => void;

  // Logs
  logs: LogEntry[];
  addLog: (log: LogEntry) => void;
  clearLogs: () => void;
  
  // UI State
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  selectedPage: string;
  setSelectedPage: (page: string) => void;

  // Connection Status
  // WebSocket connection
  wsConnected: boolean;
  setWsConnected: (connected: boolean) => void;
  // Backend API connection
  backendConnected: boolean;
  setBackendConnected: (connected: boolean) => void;
  lastBackendCheck: number | null;
  setLastBackendCheck: (timestamp: number | null) => void;
  // Connection management
  connectionRetries: number;
  maxRetries: number;
  isRetrying: boolean;
  setConnectionRetries: (retries: number) => void;
  setIsRetrying: (retrying: boolean) => void;
  attemptReconnection: () => void;
  checkBackendConnection: () => Promise<boolean>;
}

export const useGatewayStore = create<GatewayStore>((set, get) => ({
  // Search
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Endpoints
  endpoints: [],
  setEndpoints: (endpoints) => set({ endpoints }),
  addEndpoint: (endpoint) => 
    set((state) => ({ endpoints: [...state.endpoints, endpoint] })),
  updateEndpoint: (id, updatedEndpoint) =>
    set((state) => ({
      endpoints: state.endpoints.map((endpoint) =>
        endpoint.id === id ? { ...endpoint, ...updatedEndpoint } : endpoint
      ),
    })),
  deleteEndpoint: (id) =>
    set((state) => ({
      endpoints: state.endpoints.filter((endpoint) => endpoint.id !== id),
    })),

  // API Keys
  apiKeys: [],
  setApiKeys: (apiKeys) => set({ apiKeys }),
  addApiKey: (apiKey) =>
    set((state) => ({ apiKeys: [...state.apiKeys, apiKey] })),
  updateApiKey: (id, updatedApiKey) =>
    set((state) => ({
      apiKeys: state.apiKeys.map((apiKey) =>
        apiKey.id === id ? { ...apiKey, ...updatedApiKey } : apiKey
      ),
    })),
  deleteApiKey: (id) =>
    set((state) => ({
      apiKeys: state.apiKeys.filter((apiKey) => apiKey.id !== id),
    })),

  // Logs
  logs: [],
  addLog: (log) =>
    set((state) => ({
      logs: [log, ...state.logs].slice(0, 1000), // Keep only last 1000 logs
    })),
  clearLogs: () => set({ logs: [] }),

  // UI State
  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),
  selectedPage: 'dashboard',
  setSelectedPage: (page) => set({ selectedPage: page }),

  // Connection Status
  wsConnected: false,
  setWsConnected: (connected) => set({ wsConnected: connected }),
  
  // Backend API connection
  backendConnected: false,
  setBackendConnected: (connected) => set({ backendConnected: connected }),
  lastBackendCheck: null,
  setLastBackendCheck: (timestamp) => set({ lastBackendCheck: timestamp }),
  
  // Connection management
  connectionRetries: 0,
  maxRetries: 5, // Increased max retries for better resilience
  isRetrying: false,
  setConnectionRetries: (retries) => set({ connectionRetries: retries }),
  setIsRetrying: (retrying) => set({ isRetrying: retrying }),
  
  // Check backend API connection
  checkBackendConnection: async () => {
    try {
      const response = await fetch('/api/health');
      const isConnected = response.ok;
      set({ 
        backendConnected: isConnected,
        lastBackendCheck: Date.now(),
        connectionRetries: isConnected ? 0 : get().connectionRetries
      });
      return isConnected;
    } catch (error) {
      console.error('Failed to check backend connection:', error);
      set({ 
        backendConnected: false,
        lastBackendCheck: Date.now()
      });
      return false;
    }
  },
  
  attemptReconnection: () => {
    const { connectionRetries, maxRetries, isRetrying } = get();
    if (connectionRetries < maxRetries && !isRetrying) {
      set({ isRetrying: true });
      // The actual reconnection logic is in the useWebSocket hook
    }
  },
}));