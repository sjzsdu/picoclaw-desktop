import { create } from 'zustand';
import { Agent } from '../types/protocol';

interface AgentState {
  agents: Agent[];
  currentAgent: Agent | null;
  loading: boolean;
  setAgents: (agents: Agent[]) => void;
  setCurrentAgent: (agent: Agent | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAgentStore = create<AgentState>((set) => ({
  agents: [],
  currentAgent: null,
  loading: false,
  setAgents: (agents) => set({ agents }),
  setCurrentAgent: (currentAgent) => set({ currentAgent }),
  setLoading: (loading) => set({ loading }),
}));
