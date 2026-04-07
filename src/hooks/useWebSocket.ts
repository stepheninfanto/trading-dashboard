import { useEffect, useCallback, useRef } from 'react';
import { useConnectionStore } from '../stores/connectionStore';

const BINANCE_WS_URL = 'wss://stream.binance.com:9443/ws';
const MAX_RECONNECT_ATTEMPTS = 10;
const MAX_RECONNECT_DELAY = 30000;

interface UseWebSocketOptions {
  onMessage?: (data: unknown) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<number | null>(null);
  const reconnectAttempts = useRef(0);
  const subscribedStreams = useRef<Set<string>>(new Set());
  const pendingSubscriptions = useRef<string[]>([]);
  const isConnecting = useRef(false);
  const optionsRef = useRef(options);
  
  optionsRef.current = options;
  
  const { 
    status, 
    setStatus, 
    resetReconnectAttempts,
    setError 
  } = useConnectionStore();

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const calculateBackoff = useCallback((attempt: number) => {
    const delay = Math.min(1000 * Math.pow(2, attempt), MAX_RECONNECT_DELAY);
    return delay + Math.random() * 1000;
  }, []);

  const subscribe = useCallback((streams: string[]) => {
    console.log('[WS] Subscribe requested:', streams);
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      console.log('[WS] Not connected, queueing:', streams);
      pendingSubscriptions.current.push(...streams);
      return;
    }
    
    console.log('[WS] Sending SUBSCRIBE:', streams);
    ws.current.send(
      JSON.stringify({
        method: 'SUBSCRIBE',
        params: streams,
        id: Date.now(),
      }),
    );

    streams.forEach((s) => {
      console.log('[WS] Added to subscribed:', s);
      subscribedStreams.current.add(s);
    });
  }, []);

  const unsubscribe = useCallback((streams: string[]) => {
    console.log('[WS] Unsubscribe requested:', streams);
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      pendingSubscriptions.current = pendingSubscriptions.current.filter(
        (s) => !streams.includes(s),
      );
      return;
    }

    console.log('[WS] Sending UNSUBSCRIBE:', streams);
    ws.current.send(
      JSON.stringify({
        method: 'UNSUBSCRIBE',
        params: streams,
        id: Date.now(),
      }),
    );

    streams.forEach((s) => {
      console.log('[WS] Removed from subscribed:', s);
      subscribedStreams.current.delete(s);
    });
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
      reconnectTimeout.current = null;
    }
    if (ws.current) {
      ws.current.close(1000, 'Client disconnect');
      ws.current = null;
    }
    reconnectAttempts.current = 0;
    setStatus('disconnected');
    resetReconnectAttempts();
  }, [setStatus, resetReconnectAttempts]);

  const connect = useCallback(() => {
    if (ws.current?.readyState === WebSocket.OPEN || isConnecting.current) return;
    
    isConnecting.current = true;
    setStatus('connecting');

    try {
      ws.current = new WebSocket(BINANCE_WS_URL);

      ws.current.onopen = () => {
        isConnecting.current = false;
        setStatus('connected');
        resetReconnectAttempts();
        reconnectAttempts.current = 0;
        optionsRef.current.onConnect?.();

        if (pendingSubscriptions.current.length > 0) {
          subscribe(pendingSubscriptions.current);
          pendingSubscriptions.current = [];
        }
      };

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.result === null) {
            console.log('[WS] Subscription confirmed:', data.id);
          } else if (data.e) {
            console.log('[WS] Event:', data.e, 'Symbol:', data.s);
          } else if (data.lastUpdateId) {
            console.log('[WS] Depth update:', data.lastUpdateId, 'bids:', data.bids?.length, 'asks:', data.asks?.length);
          } else {
            console.log('[WS] Raw message:', data);
          }
          optionsRef.current.onMessage?.(data);
        } catch (e) {
          console.error('Failed to parse WebSocket message:', e);
        }
      };

      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('WebSocket error occurred');
        optionsRef.current.onError?.(error);
      };

      ws.current.onclose = (event) => {
        console.log('[WS] onclose:', event.code, event.reason, 'wasClean:', event.wasClean);
        isConnecting.current = false;
        setStatus('disconnected');
        optionsRef.current.onDisconnect?.();

        if (!event.wasClean && reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
          const attempt = reconnectAttempts.current;
          const delay = calculateBackoff(attempt);
          setStatus('reconnecting');
          reconnectAttempts.current += 1;
          
          reconnectTimeout.current = window.setTimeout(() => {
            isConnecting.current = false;
            connect();
          }, delay);
        }
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      isConnecting.current = false;
      setStatus('error');
      setError('Failed to create WebSocket connection');
    }
  }, [setStatus, resetReconnectAttempts, setError, subscribe, calculateBackoff]);

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, []);

  return {
    status,
    subscribe,
    unsubscribe,
    connect,
    disconnect,
    isConnected: status === 'connected',
    reconnectAttempts: reconnectAttempts.current,
  };
}
