import { ArrowLeft, Send } from 'lucide-react';
import { useState } from 'react';
import type { MessageThread } from '../../os/types';
import { AppShell } from './AppShell';

interface MessagesAppProps {
  threads: MessageThread[];
  airplaneMode: boolean;
  onSendMessage: (threadId: string, text: string) => void;
  onMarkRead: (threadId: string) => void;
  onClose: () => void;
}

export function MessagesApp({
  threads,
  airplaneMode,
  onSendMessage,
  onMarkRead,
  onClose,
}: MessagesAppProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [validationError, setValidationError] = useState('');

  const activeThread = threads.find((t) => t.id === selectedId) ?? null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread) return;
    if (airplaneMode) {
      setValidationError('Airplane Mode is enabled. Turn it off to send messages.');
      return;
    }
    if (!draft.trim()) {
      setValidationError('Type a message before sending.');
      return;
    }
    setValidationError('');
    onSendMessage(activeThread.id, draft);
    setDraft('');
  };

  if (activeThread) {
    return (
      <AppShell
        title={activeThread.contactName}
        onClose={onClose}
        rightAction={
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setValidationError('');
            }}
            className="min-h-[36px] px-2 flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Inbox
          </button>
        }
      >
        <div className="flex flex-col h-full">
          <div className="flex-1 p-4 space-y-3 overflow-y-auto iclone-scroll">
            {activeThread.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    msg.sender === 'me'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[11px] text-slate-400 mt-1 px-1">{msg.time}</span>
              </div>
            ))}
          </div>

          {validationError && (
            <div
              role="alert"
              className="mx-3 mb-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3 py-1.5 text-xs text-rose-700 dark:text-rose-200"
            >
              {validationError}
            </div>
          )}

          <form
            onSubmit={handleSend}
            className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (validationError) setValidationError('');
              }}
              placeholder="Write a message..."
              aria-label="Message text"
              className="flex-1 min-h-[42px] rounded-full bg-slate-100 dark:bg-slate-800 px-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="min-w-[44px] min-h-[44px] rounded-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Messages" onClose={onClose}>
      <div className="divide-y divide-slate-200 dark:divide-slate-800 px-4">
        {threads.map((thread) => {
          const last = thread.messages[thread.messages.length - 1];
          return (
            <button
              key={thread.id}
              type="button"
              onClick={() => {
                setSelectedId(thread.id);
                onMarkRead(thread.id);
              }}
              className="w-full py-3.5 flex items-center gap-3 text-left hover:bg-slate-100/70 dark:hover:bg-slate-900/60 transition cursor-pointer"
            >
              <div
                className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center text-white text-sm font-semibold"
                style={{ backgroundColor: thread.avatarColor }}
                aria-hidden="true"
              >
                {thread.initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {thread.contactName}
                  </span>
                  <span className="text-xs text-slate-400 shrink-0">{last?.time}</span>
                </div>
                <p
                  className={`text-xs truncate mt-0.5 ${
                    thread.unread
                      ? 'font-semibold text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {last?.text}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </AppShell>
  );
}
