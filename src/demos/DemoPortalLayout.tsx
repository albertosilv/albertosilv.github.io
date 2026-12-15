import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface PortalMenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}

interface DemoPortalLayoutProps {
  badge: string;
  title: string;
  subtitle?: string;
  items: PortalMenuItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onBackToSite?: () => void;
  backLabel?: string;
  variant?: 'light' | 'warm' | 'dark' | 'wine';
  children: ReactNode;
}

const VARIANT_STYLES = {
  light: {
    page: 'bg-zinc-50 text-zinc-900',
    sidebar: 'border-zinc-200 bg-white',
    badge: 'bg-[#C2593F] text-white',
    active: 'bg-[#C2593F] text-white shadow-xs',
    inactive: 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950',
    muted: 'text-zinc-500',
    backBtn: 'border-zinc-200 text-zinc-700 hover:border-zinc-400',
  },
  warm: {
    page: 'bg-[#EFECE4] text-[#0F1E36]',
    sidebar: 'border-[#DDD6C7] bg-white',
    badge: 'bg-[#0F1E36] text-[#E2C285]',
    active: 'bg-[#0F1E36] text-white shadow-xs',
    inactive: 'text-slate-600 hover:bg-[#F8F7F4] hover:text-[#0F1E36]',
    muted: 'text-slate-500',
    backBtn: 'border-[#DDD6C7] text-[#0F1E36] hover:border-[#0F1E36]',
  },
  dark: {
    page: 'bg-[#09090B] text-zinc-100',
    sidebar: 'border-zinc-800 bg-zinc-950',
    badge: 'bg-yellow-500 text-zinc-950',
    active: 'bg-yellow-500 text-zinc-950 font-bold',
    inactive: 'text-zinc-400 hover:bg-zinc-900 hover:text-white',
    muted: 'text-zinc-400',
    backBtn: 'border-zinc-800 text-zinc-300 hover:border-yellow-500 hover:text-yellow-400',
  },
  wine: {
    page: 'bg-[#241214] text-[#FAF6F0]',
    sidebar: 'border-white/10 bg-black/25',
    badge: 'bg-amber-400 text-[#241214]',
    active: 'bg-amber-400 text-[#241214] font-bold',
    inactive: 'text-[#DFD2BC] hover:bg-white/10 hover:text-white',
    muted: 'text-[#D6C3B5]',
    backBtn: 'border-white/20 text-[#FAF6F0] hover:border-amber-400',
  },
};

export function DemoPortalLayout({
  badge,
  title,
  subtitle,
  items,
  activeId,
  onSelect,
  onBackToSite,
  backLabel = '← Voltar ao Site Público',
  variant = 'light',
  children,
}: DemoPortalLayoutProps) {
  const s = VARIANT_STYLES[variant];

  return (
    <main className={`min-h-[calc(100vh-120px)] pt-6 pb-24 ${s.page}`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Sidebar Menu (Vertical on Desktop, Clean Horizontal Pills on Mobile) */}
          <aside className="lg:col-span-3">
            <div className={`rounded-2xl border p-4 shadow-xs ${s.sidebar}`}>
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${s.badge}`}
              >
                {badge}
              </span>
              <h2 className="mt-2 text-base font-bold leading-snug">{title}</h2>
              {subtitle && <p className={`mt-0.5 text-[11px] ${s.muted}`}>{subtitle}</p>}

              <nav className="mt-4 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:overflow-visible lg:pb-0">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === activeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelect(item.id)}
                      className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition lg:w-full ${
                        isActive ? s.active : s.inactive
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== undefined && item.badge !== '' && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            isActive ? 'bg-black/15' : 'bg-current/10'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {onBackToSite && (
                <button
                  type="button"
                  onClick={onBackToSite}
                  className={`mt-4 hidden w-full rounded-xl border px-3 py-2 text-center text-xs font-semibold transition lg:block ${s.backBtn}`}
                >
                  {backLabel}
                </button>
              )}
            </div>
          </aside>

          {/* Focused Active Screen */}
          <section className="min-w-0 lg:col-span-9">{children}</section>
        </div>
      </div>
    </main>
  );
}
