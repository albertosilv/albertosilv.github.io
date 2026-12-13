import { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: 'client' | 'admin';
  author: string;
  text: string;
  time: string;
}

interface DemoChatPanelProps {
  role: 'client' | 'admin';
  messages: ChatMessage[];
  onSend: (text: string) => void;
  title: string;
  subtitle: string;
  quickReplies: string[];
  accentBg: string;
  surfaceBg: string;
}

export function DemoChatPanel({
  role,
  messages,
  onSend,
  title,
  subtitle,
  quickReplies,
  accentBg,
  surfaceBg,
}: DemoChatPanelProps) {
  const [draft, setDraft] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft.trim());
    setDraft('');
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className={`flex h-8 w-8 items-center justify-center rounded-xl text-white ${accentBg}`}>
            <MessageSquare className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-bold text-stone-900">{title}</div>
            <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>{subtitle}</span>
            </div>
          </div>
        </div>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-600">
          Chat Interno
        </span>
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        className={`flex max-h-80 min-h-[240px] flex-col gap-3 overflow-y-auto p-4 ${surfaceBg}`}
      >
        {messages.map((m) => {
          const isMine = m.sender === role;
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
            >
              <div className="mb-1 px-1 text-[10px] font-semibold text-stone-400">
                {m.author} · {m.time}
              </div>
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                  isMine
                    ? `${accentBg} rounded-br-sm text-white`
                    : 'rounded-bl-sm border border-stone-200 bg-white text-stone-800'
                }`}
              >
                {m.text}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Replies */}
      {quickReplies.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-stone-100 bg-white px-4 pt-3">
          {quickReplies.map((qr) => (
            <button
              key={qr}
              type="button"
              onClick={() => onSend(qr)}
              className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-[11px] font-medium text-stone-600 transition hover:border-stone-400 hover:bg-stone-100 hover:text-stone-900"
            >
              {qr}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-stone-100 bg-white p-3.5"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            role === 'admin'
              ? 'Responder ao cliente pelo sistema...'
              : 'Escreva sua mensagem para a clínica...'
          }
          className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-900 outline-none focus:border-stone-400"
        />
        <button
          type="submit"
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90 ${accentBg}`}
        >
          <Send className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Enviar</span>
        </button>
      </form>
    </div>
  );
}
