import { useEffect, useRef, useCallback } from 'react';
import { useGatewayStore } from '@/store/useGatewayStore';

// Keep a single global WebSocket instance
let globalWsInstance: WebSocket | null = null;

export const useWebSocket = (url: string) => {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<number | null>(null);

  const { 
    setWsConnected, 
    setConnectionRetries, 
    connectionRetries, 
    maxRetries,
    setIsRetrying,
    addLog 
  } = useGatewayStore();

  /** Attach all event listeners to the socket */
  const attachListeners = useCallback((ws: WebSocket) => {
    ws.onopen = () => {
      setWsConnected(true);
      setConnectionRetries(0);
      setIsRetrying(false);

      addLog({
        timestamp: new Date().toISOString(),
        level: 'SUCCESS',
        message: 'WebSocket connection established',
      });
    };

    ws.onmessage = (event) => {
      try {
        let logData;
        try {
          logData = JSON.parse(event.data);
        } catch {
          console.error('Received non-JSON message:', event.data);
          return;
        }

        if (logData.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
          return;
        }

        const logEntry = {
          timestamp: logData.timestamp || new Date().toISOString(),
          level: (logData.level || 'INFO').toUpperCase(),
          message: logData.message || JSON.stringify(logData),
          endpoint: logData.endpoint,
          method: logData.method,
          status_code: logData.status_code,
        };

        addLog(logEntry);
      } catch (error: any) {
        console.error('Error processing WebSocket message:', error, event.data);
        addLog({
          timestamp: new Date().toISOString(),
          level: 'ERROR',
          message: `Error processing message: ${error.message}`,
        });
      }
    };

    ws.onclose = (event) => {
      setWsConnected(false);

      // Don't reconnect if closed normally
      if (event.code === 1000) {
        return;
      }

      if (connectionRetries < maxRetries) {
        const nextRetry = Math.min(1000 * Math.pow(2, connectionRetries), 30000);

        setIsRetrying(true);
        setConnectionRetries(connectionRetries + 1);

        reconnectTimeout.current = window.setTimeout(() => {
          connect();
        }, nextRetry);
      } else {
        addLog({
          timestamp: new Date().toISOString(),
          level: 'ERROR',
          message: 'Max reconnection attempts reached. Refresh the page to retry.',
        });
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setWsConnected(false);
    };
  }, [connectionRetries, maxRetries, setWsConnected, setConnectionRetries, setIsRetrying, addLog]);

  /** Establish connection */
  const connect = useCallback(() => {
    // If already open/connecting → don’t recreate
    if (globalWsInstance && 
       (globalWsInstance.readyState === WebSocket.OPEN || 
        globalWsInstance.readyState === WebSocket.CONNECTING)) {
      wsRef.current = globalWsInstance;
      attachListeners(globalWsInstance); // always attach listeners
      return;
    }

    const ws = new WebSocket(url);
    wsRef.current = ws;
    globalWsInstance = ws;
    attachListeners(ws);
  }, [url, attachListeners]);

  /** Cleanup */
  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
        reconnectTimeout.current = null;
      }
      // Don't close globalWsInstance → keep alive across components
    };
  }, [connect]);

  /** Send message */
  const sendMessage = useCallback((message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
      return true;
    }
    return false;
  }, []);

  return { sendMessage };
};
