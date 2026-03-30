import { create } from 'zustand';
import { ConnectionProfile, ConnectionStatus } from '../types/protocol';

interface ConnectionState {
  status: ConnectionStatus;
  currentProfile: ConnectionProfile | null;
  profiles: ConnectionProfile[];
  error: string | null;
  setStatus: (status: ConnectionStatus) => void;
  setCurrentProfile: (profile: ConnectionProfile | null) => void;
  setProfiles: (profiles: ConnectionProfile[]) => void;
  addProfile: (profile: ConnectionProfile) => void;
  removeProfile: (id: string) => void;
  setError: (error: string | null) => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  status: 'disconnected',
  currentProfile: null,
  profiles: [],
  error: null,
  setStatus: (status) => set({ status }),
  setCurrentProfile: (currentProfile) => set({ currentProfile }),
  setProfiles: (profiles) => set({ profiles }),
  addProfile: (profile) => set((state) => ({ 
    profiles: [...state.profiles, profile] 
  })),
  removeProfile: (id) => set((state) => ({ 
    profiles: state.profiles.filter(p => p.id !== id) 
  })),
  setError: (error) => set({ error }),
}));
