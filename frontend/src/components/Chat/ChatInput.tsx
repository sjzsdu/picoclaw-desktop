import { useState, KeyboardEvent } from 'react';
import clsx from 'clsx';

interface ChatInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [content, setContent] = useState('');

  const handleSend = () => {
    if (!content.trim() || disabled) return;
    onSend(content);
    setContent('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 border-t border-border">
      <div className="flex gap-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={disabled}
          rows={1}
          className={clsx(
            'input resize-none',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          style={{ minHeight: '44px', maxHeight: '200px' }}
        />
        <button
          onClick={handleSend}
          disabled={disabled || !content.trim()}
          className="btn px-6"
        >
          Send
        </button>
      </div>
      <div className="text-xs text-text-secondary mt-2">
        Press Enter to send, Shift+Enter for new line
      </div>
    </div>
  );
}
