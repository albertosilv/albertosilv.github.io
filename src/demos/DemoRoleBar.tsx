import { useState } from 'react';
import { Bell, CheckCheck, CheckCircle2, Eye, RotateCcw, Shield, User } from 'lucide-react';

export type QuickRoleView = 'public' | 'client' | 'admin';

export interface DemoNotification {
  id: string;
  targetRole: 'client' | 'admin';
  title: string;
  body: string;
  time: string;
  read: boolean;
  actionTab?: string;
}

interface DemoRoleBarProps {
  currentView: QuickRoleView;
  onSelectView: (view: QuickRoleView) => void;
  publicLabel?: string;
  clientLabel?: string;
  adminLabel?: string;
  hideClient?: boolean;
  onReset?: () => void;
  dark?: boolean;
  notifications?: DemoNotification[];
  onNotificationClick?: (notif: DemoNotification) => void;
  onMarkAllRead?: () => void;
}

export function DemoRoleBar({
  currentView,
  onSelectView,
  publicLabel = 'Site Público',
  clientLabel = 'Visão Cliente',
  adminLabel = 'Visão Gestor',
  hideClient = false,
  onReset,
  dark = false,
  notifications = [],
  onNotificationClick,
  onMarkAllRead,
}: DemoRoleBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);

  const visibleNotifs =
    currentView === 'public'
      ? notifications
      : notifications.filter((n) => n.targetRole === currentView);
  const unreadCount = visibleNotifs.filter((n) => !n.read).length;

  return (
    <div
      className={`no-print relative z-50 border-b px-4 py-2 text-xs sm:px-6 ${
        dark
          ? 'border-white/[0.08] bg-[#0B0B0D] text-zinc-300'
          : 'border-white/[0.08] bg-[#0F172A] text-slate-200'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase md:inline">
            Modo de visualização
          </span>
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.04] p-0.5">
            <button
              type="button"
              onClick={() => onSelectView('public')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                currentView === 'public'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>{publicLabel}</span>
            </button>

            {!hideClient && (
              <button
                type="button"
                onClick={() => onSelectView('client')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  currentView === 'client'
                    ? 'bg-emerald-400 text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <User className="h-3 w-3" />
                <span>{clientLabel}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectView('admin')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                currentView === 'admin'
                  ? 'bg-violet-400 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Shield className="h-3 w-3" />
              <span>{adminLabel}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onNotificationClick && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Central de notificações"
                className="relative inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:border-white/40 hover:text-white"
              >
                <Bell className="h-3.5 w-3.5" />
                {unreadCount > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 text-slate-100 shadow-2xl sm:w-80">
                  <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2.5">
                    <span className="text-xs font-bold text-white">
                      Notificações ({unreadCount} não lidas)
                    </span>
                    {onMarkAllRead && unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 hover:underline"
                      >
                        <CheckCheck className="h-3 w-3" />
                        <span>Marcar todas</span>
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 divide-y divide-slate-800/80 overflow-y-auto">
                    {visibleNotifs.length === 0 ? (
                      <p className="p-4 text-center text-[11px] text-slate-400">
                        Nenhuma notificação ainda. Execute ações (chat, agendamentos, aprovações) para gerar eventos em tempo real.
                      </p>
                    ) : (
                      visibleNotifs.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onNotificationClick(n);
                            setNotifOpen(false);
                          }}
                          className={`flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left transition hover:bg-slate-900 ${
                            n.read ? 'opacity-65' : 'bg-slate-900/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[11px] font-bold text-white">
                              {!n.read && <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                              {n.title}
                            </span>
                            <span className="shrink-0 text-[10px] text-slate-400">{n.time}</span>
                          </div>
                          <p className="line-clamp-2 text-[11px] text-slate-300">{n.body}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              title="Restaurar dados iniciais da demonstração"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-medium text-slate-300 transition hover:border-white/40 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">Resetar demo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface DemoToastProps {
  message: string | null;
}

export function DemoToast({ message }: DemoToastProps) {
  if (!message) return null;
  return (
    <div className="no-print animate-page-enter fixed top-20 right-4 z-[95] flex max-w-xs items-center gap-2 rounded-xl border border-emerald-500/30 bg-zinc-950/95 px-4 py-3 text-xs font-semibold text-white shadow-2xl backdrop-blur-md">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
      <span>{message}</span>
    </div>
  );
}
