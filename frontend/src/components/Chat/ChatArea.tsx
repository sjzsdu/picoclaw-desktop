import { useState, useRef, useEffect } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import MessageList from './MessageList';
import ChatInput from './ChatInput';

export default function ChatArea() {
  const { messages, addMessage, updateLastMessage, currentSession } = useSessionStore();
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (content: string) => {
    if (!content.trim() || sending) return;

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user' as const,
      content: content.trim(),
      timestamp: Date.now(),
    };
    addMessage(userMessage);
    setSending(true);

    try {
      await window.go?.main?.App?.SendMessage(content);
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="h-12 border-b border-border flex items-center px-4">
        <span className="font-medium">
          {currentSession?.name || 'New Chat'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <MessageList messages={messages} />
        <div ref={messagesEndRef} />
      </div>

      <ChatInput onSend={handleSend} disabled={sending} />
    </div>
  );
}
