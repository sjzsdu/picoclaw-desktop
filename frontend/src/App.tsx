import { useEffect, useState } from 'react';
import { useConnectionStore } from './store/connectionStore';
import { useAgentStore } from './store/agentStore';
import { useSessionStore } from './store/sessionStore';
import Sidebar from './components/Sidebar/Sidebar';
import ChatArea from './components/Chat/ChatArea';
import WelcomePage from './pages/WelcomePage';
import './index.css';

function App() {
  const { status, currentProfile } = useConnectionStore();
  const { currentAgent } = useAgentStore();
  const { currentSession } = useSessionStore();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const isReady = status === 'connected' && currentProfile && currentAgent && currentSession;

  return (
    <div className={`h-screen flex ${darkMode ? 'dark' : ''}`}>
      <div className="h-full flex-1 flex flex-col bg-background dark:bg-background-dark">
        {isReady ? (
          <>
            <Sidebar />
            <ChatArea />
          </>
        ) : (
          <WelcomePage />
        )}
      </div>
    </div>
  );
}

export default App;
