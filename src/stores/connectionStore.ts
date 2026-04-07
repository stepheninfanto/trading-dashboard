import { create } from 'zustand';
import type { ConnectionStatus } from '../types/market';

interface ConnectionState {
  status: ConnectionStatus;
  reconnectAttempts: number;
  lastError: string | null;
  
  setStatus: (status: ConnectionStatus) => void;
  incrementReconnectAttempts: () => void;
  resetReconnectAttempts: () => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const INITIAL_STATE = {
  status: 'disconnected' as ConnectionStatus,
  reconnectAttempts: 0,
  lastError: null,
};

export const useConnectionStore = create<ConnectionState>((set) => ({
  ...INITIAL_STATE,

  setStatus: (status) => set({ status }),
  
  incrementReconnectAttempts: () => 
    set((state) => ({ reconnectAttempts: state.reconnectAttempts + 1 })),
  
  resetReconnectAttempts: () => set({ reconnectAttempts: 0 }),
  
  setError: (error) => set({ lastError: error }),
  
  reset: () => set(INITIAL_STATE),
}));
