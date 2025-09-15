import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGatewayStore } from '@/store/useGatewayStore';
import { useEffect } from 'react';

export function ConnectionStatus() {
  const { 
    wsConnected, 
    backendConnected, 
    lastBackendCheck,
    checkBackendConnection,
    attemptReconnection,
    isRetrying
  } = useGatewayStore();

  // Check backend connection on mount and periodically
  useEffect(() => {
    // Initial check
    checkBackendConnection();
    
    // Set up periodic check every 30 seconds
    const interval = setInterval(() => {
      checkBackendConnection();
    }, 30000);

    return () => clearInterval(interval);
  }, [checkBackendConnection]);

  const getConnectionStatus = () => {
    if (wsConnected && backendConnected) return 'Connected';
    if (isRetrying) return 'Reconnecting...';
    if (!backendConnected) return 'Backend Offline';
    return 'Connecting...';
  };

  const getStatusColor = () => {
    if (wsConnected && backendConnected) return 'bg-green-500';
    if (isRetrying) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getStatusIcon = () => {
    if (wsConnected && backendConnected) {
      return <Wifi className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />;
    }
    if (isRetrying) {
      return <RefreshCw className={`h-3 w-3 sm:h-4 sm:w-4 text-yellow-500 ${isRetrying ? 'animate-spin' : ''}`} />;
    }
    return <WifiOff className="h-3 w-3 sm:h-4 sm:w-4 text-red-500" />;
  };

  const getLastCheckTime = () => {
    if (!lastBackendCheck) return null;
    
    const now = Date.now();
    const diffInSeconds = Math.floor((now - lastBackendCheck) / 1000);
    
    if (diffInSeconds < 60) {
      return `${diffInSeconds}s ago`;
    }
    
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    return `${diffInMinutes}m ago`;
  };

  return (
    <div className="flex items-center gap-2">
      <div className="hidden sm:flex items-center gap-2">
        <div className="relative">
          {getStatusIcon()}
          <div className={`absolute bottom-0 right-0 h-2 w-2 rounded-full ${getStatusColor()} border-2 border-background ${wsConnected || isRetrying ? 'animate-pulse' : ''}`} />
        </div>
        <span className="text-xs sm:text-sm text-muted-foreground">
          {getConnectionStatus()}
        </span>
        {lastBackendCheck && (
          <span className="text-xs text-muted-foreground/60">
            {getLastCheckTime()}
          </span>
        )}
      </div>
      
      {!backendConnected && (
        <Button
          variant="ghost"
          size="sm"
          onClick={attemptReconnection}
          className="h-6 px-2 text-xs"
          disabled={isRetrying}
        >
          <RefreshCw className={`h-3 w-3 mr-1 ${isRetrying ? 'animate-spin' : ''}`} />
          Retry
        </Button>
      )}
    </div>
  );
}
