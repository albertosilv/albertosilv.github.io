import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCheck, MessageSquare, Plus, Search, Send, User } from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: 'client' | 'admin';
  author: string;
  text: string;
  time: string;
}

export interface ChatThread {
  id: string;
  contactName: string;
  contactRole: string;
  messages: ChatMessage[];
  unreadByClient: number;
  unreadByAdmin: number;
}

interface DemoChatPanelProps {
  role: 'client' | 'admin';
  /** Legacy single-thread mode (still supported cleanly) */
  messages?: ChatMessage[];
  onSend?: (text: string) => void;
  /** Full multi-conversation mode */
  threads?: ChatThread[];
  activeThreadId?: string;
  onSelectThread?: (threadId: string) => void;
  onSendToThread?: (threadId: string, text: string) => void;
  onCreateThread?: (contactName: string, contactRole: string) => void;
  availableContacts?: Array<{ name: string; role: string }>;
  title: string;
  subtitle: string;
  quickReplies: string[];
  accentBg: string;
  surfaceBg: string;
}

export function DemoChatPanel({
  role,
  messages = [],
  onSend,
  threads,
  activeThreadId,
  onSelectThread,
  onSendToThread,
  onCreateThread,
  availableContacts = [],
  title,
  subtitle,
  quickReplies,
  accentBg,
  surfaceBg,
}: DemoChatPanelProps) {
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const isMulti = Boolean(threads && onSelectThread && onSendToThread);

  const activeThread = useMemo(() => {
    if (!threads || threads.length === 0) return null;
    return threads.find((t) => t.id === activeThreadId) ?? threads[0];
  }, [threads, activeThreadId]);

  const activeMessages = isMulti ? (activeThread?.messages ?? []) : messages;

  const filteredThreads = useMemo(() => {
    if (!threads) return [];
    const q = search.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.contactName.toLowerCase().includes(q) ||
        t.contactRole.toLowerCase().includes(q) ||
        t.messages.some((m) => m.text.toLowerCase().includes(q)),
    );
  }, [threads, search]);

  useEffect(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [activeMessages.length, activeThread?.id]);

  function handleSend(textToSend: string) {
    const clean = textToSend.trim();
    if (!clean) return;
    if (isMulti && activeThread && onSendToThread) {
      onSendToThread(activeThread.id, clean);
    } else if (onSend) {
      onSend(clean);
    }
    setDraft('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    handleSend(draft);
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-200/80 shadow-xs ${surfaceBg} ${
        isMulti ? 'grid md:grid-cols-12' : 'flex flex-col'
      }`}
    >
      {/* Multi-Conversation Sidebar (Contacts, Search, Unread Badges, New Chat) */}
      {isMulti && threads && onSelectThread && (
        <aside className="flex flex-col border-b border-slate-200/80 bg-slate-50/70 md:col-span-5 md:border-r md:border-b-0">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 px-3.5 py-3">
            <div className="text-xs font-bold text-slate-900">
              Conversas ({threads.length})
            </div>
            {onCreateThread && availableContacts.length > 0 && (
              <button
                type="button"
                onClick={() => setNewChatOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700 transition hover:border-slate-500"
              >
                <Plus className="h-3 w-3" />
                <span>Nova</span>
              </button>
            )}
          </div>

          {/* New conversation picker */}
          {newChatOpen && onCreateThread && (
            <div className="border-b border-slate-200 bg-white p-2.5">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Iniciar conversa com:
              </div>
              <div className="mt-1.5 space-y-1">
                {availableContacts.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      onCreateThread(c.name, c.role);
                      setNewChatOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-slate-100"
                  >
                    <span className="font-semibold text-slate-800">{c.name}</span>
                    <span className="text-[10px] text-slate-500">{c.role}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search box */}
          <div className="p-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar contato ou mensagem..."
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-2.5 pl-8 text-[11px] text-slate-800 outline-none focus:border-slate-400"
              />
            </div>
          </div>

          {/* Threads list */}
          <div className="max-h-56 divide-y divide-slate-200/60 overflow-y-auto md:max-h-[340px]">
            {filteredThreads.length === 0 ? (
              <p className="p-4 text-center text-[11px] text-slate-400">
                Nenhuma conversa encontrada.
              </p>
            ) : (
              filteredThreads.map((t) => {
                const lastMsg = t.messages[t.messages.length - 1];
                const unread = role === 'client' ? t.unreadByClient : t.unreadByAdmin;
                const active = activeThread?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectThread(t.id)}
                    className={`flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition ${
                      active ? 'bg-white shadow-xs' : 'hover:bg-white/60'
                    }`}
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                      <User className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-bold text-slate-900">
                          {t.contactName}
                        </span>
                        {lastMsg && (
                          <span className="shrink-0 text-[10px] text-slate-400">
                            {lastMsg.time}
                          </span>
                        )}
                      </div>
                      <div className="truncate text-[10px] text-slate-500">{t.contactRole}</div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <span className="truncate text-[11px] text-slate-600">
                          {lastMsg ? lastMsg.text : 'Iniciar conversa...'}
                        </span>
                        {unread > 0 && (
                          <span className="flex h-4 min-w-[16px] shrink-0 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>
      )}

      {/* Active Conversation Column */}
      <div className={`flex flex-col ${isMulti ? 'md:col-span-7' : ''}`}>
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${accentBg}`}>
              <MessageSquare className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-slate-900">
                {isMulti && activeThread ? activeThread.contactName : title}
              </div>
              <div className="truncate text-[11px] text-slate-500">
                {isMulti && activeThread ? activeThread.contactRole : subtitle}
              </div>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Online
          </span>
        </div>

        {/* Messages Feed */}
        <div ref={listRef} className="h-64 space-y-2.5 overflow-y-auto bg-slate-50/40 p-4">
          {activeMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-xs text-slate-400">
              <MessageSquare className="h-6 w-6 opacity-40" />
              <p className="mt-1.5">Nenhuma mensagem nesta conversa ainda.</p>
              <p className="text-[11px]">Envie a primeira mensagem abaixo.</p>
            </div>
          ) : (
            activeMessages.map((msg) => {
              const isMine = msg.sender === role;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      isMine
                        ? `${accentBg} text-white`
                        : 'border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <div
                      className={`mb-0.5 text-[10px] font-semibold ${
                        isMine ? 'text-white/75' : 'text-slate-400'
                      }`}
                    >
                      {msg.author}
                    </div>
                    <div>{msg.text}</div>
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-slate-400">
                    <span>{msg.time}</span>
                    {isMine && <CheckCheck className="h-3 w-3 text-emerald-500" />}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Quick Replies */}
        {quickReplies.length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white px-3.5 py-2">
            {quickReplies.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => handleSend(qr)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-medium text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
              >
                {qr}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-slate-200/80 bg-white p-3">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Escreva uma mensagem..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-slate-400 focus:bg-white"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white transition disabled:opacity-40 ${accentBg}`}
            aria-label="Enviar mensagem"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
