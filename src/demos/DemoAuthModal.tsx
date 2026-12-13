import { useState } from 'react';
import { Lock, Mail, ShieldCheck, User, X } from 'lucide-react';

export type DemoRole = 'guest' | 'client' | 'admin';

export interface DemoSession {
  role: DemoRole;
  name: string;
  email: string;
}

interface DemoAuthModalProps {
  open: boolean;
  onClose: () => void;
  onLogin: (session: DemoSession) => void;
  businessName: string;
  clientLabel?: string;
  adminLabel?: string;
  theme?: 'dark' | 'sky' | 'orange';
}

export function DemoAuthModal({
  open,
  onClose,
  onLogin,
  businessName,
  clientLabel = 'Cliente',
  adminLabel = 'Administrador',
  theme = 'dark',
}: DemoAuthModalProps) {
  const [mode, setMode] = useState<'client' | 'admin'>('client');
  const [email, setEmail] = useState('cliente@demo.com');
  const [password, setPassword] = useState('123456');

  if (!open) return null;

  const isDark = theme === 'dark';
  const accentBtn =
    theme === 'dark'
      ? 'bg-yellow-500 text-zinc-950 hover:bg-yellow-400'
      : theme === 'sky'
        ? 'bg-sky-600 text-white hover:bg-sky-700'
        : 'bg-orange-600 text-white hover:bg-orange-700';

  const activeTab =
    theme === 'dark'
      ? 'bg-yellow-500 text-zinc-950'
      : theme === 'sky'
        ? 'bg-sky-600 text-white'
        : 'bg-orange-600 text-white';

  function selectMode(next: 'client' | 'admin') {
    setMode(next);
    setEmail(next === 'admin' ? 'admin@demo.com' : 'cliente@demo.com');
    setPassword('123456');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onLogin({
      role: mode,
      name: mode === 'admin' ? `Gestor · ${businessName}` : `Lucas Andrade (${clientLabel})`,
      email: email.trim() || (mode === 'admin' ? 'admin@demo.com' : 'cliente@demo.com'),
    });
    onClose();
  }

  function quickLogin(targetRole: 'client' | 'admin') {
    onLogin({
      role: targetRole,
      name: targetRole === 'admin' ? `Gestor · ${businessName}` : `Lucas Andrade (${clientLabel})`,
      email: targetRole === 'admin' ? 'admin@demo.com' : 'cliente@demo.com',
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md overflow-hidden border shadow-2xl ${
          isDark
            ? 'border-zinc-800 bg-[#0D0D10] text-zinc-100'
            : 'rounded-3xl border-slate-200 bg-white text-slate-900'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between border-b px-6 py-4 ${
            isDark ? 'border-zinc-800' : 'border-slate-100'
          }`}
        >
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">
              Acesso ao Sistema
            </div>
            <div className="text-base font-bold">{businessName}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg p-1.5 transition ${
              isDark ? 'text-zinc-400 hover:bg-zinc-800 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Role switcher */}
          <div
            className={`grid grid-cols-2 gap-1.5 p-1 ${
              isDark ? 'bg-zinc-900' : 'rounded-2xl bg-slate-100'
            }`}
          >
            <button
              type="button"
              onClick={() => selectMode('client')}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-bold transition ${
                isDark ? '' : 'rounded-xl'
              } ${mode === 'client' ? activeTab : 'opacity-65 hover:opacity-100'}`}
            >
              <User className="h-3.5 w-3.5" />
              <span>{clientLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => selectMode('admin')}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-bold transition ${
                isDark ? '' : 'rounded-xl'
              } ${mode === 'admin' ? activeTab : 'opacity-65 hover:opacity-100'}`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{adminLabel}</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold opacity-70">E-mail</label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 opacity-40" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full border py-2.5 pr-3 pl-9 text-sm outline-none ${
                    isDark
                      ? 'border-zinc-800 bg-black text-white focus:border-yellow-500'
                      : 'rounded-xl border-slate-200 bg-slate-50 text-slate-900 focus:border-sky-500'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold opacity-70">Senha</label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 opacity-40" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full border py-2.5 pr-3 pl-9 text-sm outline-none ${
                    isDark
                      ? 'border-zinc-800 bg-black text-white focus:border-yellow-500'
                      : 'rounded-xl border-slate-200 bg-slate-50 text-slate-900 focus:border-sky-500'
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-3 text-xs font-bold uppercase tracking-wider transition ${
                isDark ? '' : 'rounded-xl'
              } ${accentBtn}`}
            >
              Entrar como {mode === 'admin' ? adminLabel : clientLabel}
            </button>
          </form>

          {/* 1-click Demo Access */}
          <div
            className={`border-t pt-4 ${isDark ? 'border-zinc-800' : 'border-slate-100'}`}
          >
            <div className="text-center text-[11px] opacity-60">
              Acesso rápido para demonstração (1 clique):
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickLogin('client')}
                className={`border py-2 text-xs font-semibold transition ${
                  isDark
                    ? 'border-zinc-700 text-zinc-200 hover:border-yellow-500'
                    : 'rounded-xl border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                Demo {clientLabel}
              </button>
              <button
                type="button"
                onClick={() => quickLogin('admin')}
                className={`border py-2 text-xs font-semibold transition ${
                  isDark
                    ? 'border-zinc-700 text-zinc-200 hover:border-yellow-500'
                    : 'rounded-xl border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                Demo {adminLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
