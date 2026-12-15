import { CheckCircle2, Eye, RotateCcw, Shield, User } from 'lucide-react';

export type QuickRoleView = 'public' | 'client' | 'admin';

interface DemoRoleBarProps {
  currentView: QuickRoleView;
  onSelectView: (view: QuickRoleView) => void;
  publicLabel?: string;
  clientLabel?: string;
  adminLabel?: string;
  hideClient?: boolean;
  onReset?: () => void;
  dark?: boolean;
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
}: DemoRoleBarProps) {
  return (
    <div
      className={`no-print border-b px-3 py-2 text-xs ${
        dark
          ? 'border-zinc-800 bg-zinc-950 text-zinc-300'
          : 'border-slate-200/80 bg-slate-900 text-slate-200'
      }`}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 hidden text-[10px] font-semibold tracking-wider text-slate-400 uppercase sm:inline">
            Alternar tela (1 clique):
          </span>
          <button
            type="button"
            onClick={() => onSelectView('public')}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
              currentView === 'public'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>{publicLabel}</span>
          </button>

          {!hideClient && (
            <button
              type="button"
              onClick={() => onSelectView('client')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                currentView === 'client'
                  ? 'bg-emerald-400 text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <User className="h-3 w-3" />
              <span>{clientLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelectView('admin')}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
              currentView === 'admin'
                ? 'bg-violet-400 text-slate-950 shadow-xs'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Shield className="h-3 w-3" />
            <span>{adminLabel}</span>
          </button>
        </div>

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
