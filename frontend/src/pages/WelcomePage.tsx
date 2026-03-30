import { useState } from 'react';
import { useConnectionStore } from '../store/connectionStore';
import { useAgentStore } from '../store/agentStore';
import { useSessionStore } from '../store/sessionStore';
import { ConnectionProfile } from '../types/protocol';

declare global {
  interface Window {
    go?: {
      main?: {
        App?: {
          Connect: (url: string, token: string) => Promise<{ success: boolean; error?: string }>;
          ListAgents: () => Promise<Array<{ id: string; name: string; model: string; capabilities: string[] }>>;
          ListSessions: () => Promise<Array<{ id: string; name: string; created_at: number; updated_at: number; message_count: number }>>;
          CreateSession: (name?: string) => Promise<{ id: string; name: string }>;
          SendMessage: (content: string) => Promise<void>;
          SaveProfile: (profile: ConnectionProfile) => Promise<void>;
          LoadProfiles: () => Promise<ConnectionProfile[]>;
        };
      };
    };
  }
}

export default function WelcomePage() {
  const [url, setUrl] = useState('localhost:18790');
  const [token, setToken] = useState('');
  const [connecting, setConnecting] = useState(false);
  const { setStatus, setCurrentProfile, setError, error, profiles, addProfile } = useConnectionStore();
  const { setAgents, setCurrentAgent } = useAgentStore();
  const { setSessions, setCurrentSession } = useSessionStore();

  const handleConnect = async () => {
    if (!url || !token) {
      setError('Please enter URL and token');
      return;
    }

    setConnecting(true);
    setError(null);

    try {
      const result = await window.go?.main?.App?.Connect(url, token);
      
      if (result?.success) {
        setStatus('connected');
        const profile: ConnectionProfile = {
          id: crypto.randomUUID(),
          name: new URL(url).hostname,
          url,
          token,
          createdAt: Date.now(),
        };
        setCurrentProfile(profile);
        addProfile(profile);

        const agents = await window.go?.main?.App?.ListAgents();
        if (agents && agents.length > 0) {
          setAgents(agents);
          setCurrentAgent(agents[0]);
        }

        const sessions = await window.go?.main?.App?.ListSessions();
        if (sessions && sessions.length > 0) {
          const mappedSessions = sessions.map(s => ({
            id: s.id,
            name: s.name,
            createdAt: s.created_at,
            updatedAt: s.updated_at,
            messageCount: s.message_count,
          }));
          setSessions(mappedSessions);
          setCurrentSession(mappedSessions[0]);
        } else {
          const newSession = await window.go?.main?.App?.CreateSession('');
          if (newSession) {
            setCurrentSession({
              id: newSession.id,
              name: newSession.name,
              createdAt: Date.now(),
              updatedAt: Date.now(),
              messageCount: 0,
            });
          }
        }
      } else {
        setError(result?.error || 'Connection failed');
        setStatus('error');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
      setStatus('error');
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-primary dark:text-text-dark mb-2">
            PicoClaw Desktop
          </h1>
          <p className="text-text-secondary dark:text-text-dark-secondary">
            Connect to your PicoClaw agent
          </p>
        </div>

        <div className="card space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Server URL
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="localhost:18790"
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Token
            </label>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter your token"
              className="input"
            />
          </div>

          {error && (
            <div className="text-error-dark text-sm p-2 bg-error/10 rounded-lg">
              {error}
            </div>
          )}

          <button
            onClick={handleConnect}
            disabled={connecting}
            className="btn w-full"
          >
            {connecting ? 'Connecting...' : 'Connect'}
          </button>
        </div>

        {profiles.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-text-secondary mb-2">
              Saved Connections
            </h3>
            <div className="space-y-2">
              {profiles.map((profile) => (
                <button
                  key={profile.id}
                  onClick={() => {
                    setUrl(profile.url);
                    setToken(profile.token);
                  }}
                  className="w-full text-left p-3 rounded-lg border border-border hover:bg-background-secondary transition-colors"
                >
                  <div className="font-medium">{profile.name}</div>
                  <div className="text-sm text-text-secondary">{profile.url}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
