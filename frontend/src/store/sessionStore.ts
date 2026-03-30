import { create } from 'zustand';
import { Session, Message } from '../types/protocol';

interface SessionState {
  sessions: Session[];
  currentSession: Session | null;
  messages: Message[];
  loading: boolean;
  setSessions: (sessions: Session[]) => void;
  setCurrentSession: (session: Session | null) => void;
  addMessage: (message: Message) => void;
  updateLastMessage: (content: string) => void;
  setMessages: (messages: Message[]) => void;
  clearMessages: () => void;
  setLoading: (loading: boolean) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  sessions: [],
  currentSession: null,
  messages: [],
  loading: false,
  setSessions: (sessions) => set({ sessions }),
  setCurrentSession: (currentSession) => set({ currentSession }),
  addMessage: (message) => set((state) => ({ 
    messages: [...state.messages, message] 
  })),
  updateLastMessage: (content) => set((state) => {
    if (state.messages.length === 0) return state;
    const updated = [...state.messages];
    const lastIndex = updated.length - 1;
    updated[lastIndex] = { ...updated[lastIndex], content };
    return { messages: updated };
  }),
  setMessages: (messages) => set({ messages }),
  clearMessages: () => set({ messages: [] }),
  setLoading: (loading) => set({ loading }),
}));
