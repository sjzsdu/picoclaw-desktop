export interface ConnectionProfile {
  id: string;
  name: string;
  url: string;
  token: string;
  createdAt: number;
}

export interface Agent {
  id: string;
  name: string;
  model: string;
  capabilities: string[];
}

export interface Session {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  attachments?: Attachment[];
}

export interface Attachment {
  type: 'image' | 'file' | 'audio';
  name: string;
  url: string;
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface WailsMessage {
  type: string;
  id?: string;
  session_id?: string;
  timestamp?: number;
  payload?: Record<string, unknown>;
}

export interface ErrorResponse {
  code: string;
  message: string;
}
