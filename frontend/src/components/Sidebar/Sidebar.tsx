import { useAgentStore } from '../../store/agentStore';
import { useSessionStore } from '../../store/sessionStore';
import { useConnectionStore } from '../../store/connectionStore';

export default function Sidebar() {
  const { agents, currentAgent, setCurrentAgent } = useAgentStore();
  const { sessions, currentSession, setCurrentSession, clearMessages } = useSessionStore();
  const { setStatus, setCurrentProfile } = useConnectionStore();

  const handleNewSession = async () => {
    clearMessages();
    const newSession = await window.go?.main?.App?.CreateSession();
    if (newSession) {
      setCurrentSession({
        id: newSession.id,
        name: newSession.name,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messageCount: 0,
      });
    }
  };

  const handleDisconnect = () => {
    setStatus('disconnected');
    setCurrentProfile(null);
    setCurrentAgent(null);
    setCurrentSession(null);
    clearMessages();
  };

  return (
    <div className="w-64 h-full border-r border-border flex flex-col bg-background-secondary dark:bg-background-dark-secondary">
      <div className="p-4 border-b border-border">
        <h1 className="text-lg font-bold">PicoClaw</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="mb-4">
          <div className="text-xs font-semibold text-text-secondary uppercase px-3 py-2">
            Sessions
          </div>
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => setCurrentSession(session)}
              className={`sidebar-item w-full ${
                currentSession?.id === session.id ? 'active' : ''
              }`}
            >
              <span className="truncate">{session.name}</span>
            </button>
          ))}
          <button
            onClick={handleNewSession}
            className="sidebar-item w-full text-primary"
          >
            <span>+ New Session</span>
          </button>
        </div>

        <div>
          <div className="text-xs font-semibold text-text-secondary uppercase px-3 py-2">
            Agents
          </div>
          {agents.map((agent) => (
            <button
              key={agent.id}
              onClick={() => setCurrentAgent(agent)}
              className={`sidebar-item w-full ${
                currentAgent?.id === agent.id ? 'active' : ''
              }`}
            >
              <span className="truncate">{agent.name}</span>
              <span className="text-xs text-text-secondary ml-auto">
                {agent.model}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-2 border-t border-border">
        <button
          onClick={handleDisconnect}
          className="sidebar-item w-full text-error"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
}
