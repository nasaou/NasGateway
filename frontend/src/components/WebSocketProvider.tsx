import { useEffect, useCallback } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useGatewayStore } from '@/store/useGatewayStore';

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const { addLog, setWsConnected } = useGatewayStore();
  
  // Connect to backend running in Docker container
  const getWebSocketUrl = useCallback(() => {
    // When frontend runs outside Docker but backend is in Docker
    // Docker host IP is typically 127.0.0.1 on Windows
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Use window.location.hostname to make it work in both dev and prod
    const host = process.env.NODE_ENV === 'development' 
      ? '127.0.0.1:8000' 
      : window.location.host;
    return `${protocol}//${host}/ws/logs`;
  }, []);

  // Initialize WebSocket connection
  const { sendMessage } = useWebSocket(getWebSocketUrl());

  // Log WebSocket connection status changes
  useEffect(() => {
    const handleOnline = () => {
      setWsConnected(true);
      addLog({
        timestamp: new Date().toISOString(),
        level: 'SUCCESS',
        message: 'Network connection restored',
      });
      // Force reconnection when coming back online
      if (window.navigator.onLine) {
        const wsUrl = getWebSocketUrl();
        // The useWebSocket hook will handle reconnection
      }
    };

    const handleOffline = () => {
      setWsConnected(false);
      addLog({
        timestamp: new Date().toISOString(),
        level: 'WARNING',
        message: 'Network connection lost',
      });
    };

    // Add event listeners for online/offline detection
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial connection status check
    setWsConnected(navigator.onLine);
    
    // Cleanup
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [addLog, setWsConnected]);

  // Handle page visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Page became visible, check connection status
        setWsConnected(navigator.onLine);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [setWsConnected]);

  // Expose sendMessage via window for debugging
  useEffect(() => {
    // @ts-ignore - For debugging purposes
    window.sendWebSocketMessage = sendMessage;
    
    return () => {
      // @ts-ignore
      delete window.sendWebSocketMessage;
    };
  }, [sendMessage]);

  return <>{children}</>;
}
