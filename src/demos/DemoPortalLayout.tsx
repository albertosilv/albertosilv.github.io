import type { ReactNode } from 'react';
import { ArrowLeft, ChevronRight, type LucideIcon } from 'lucide-react';

export interface PortalMenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}

export type PortalVariant = 'light' | 'warm' | 'dark' | 'wine' | 'sage' | 'indigo' | 'burgundy';

interface DemoPortalLayoutProps {
  badge: string;
  title: string;
  subtitle?: string;
  items: PortalMenuItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onBackToSite?: () => void;
  backLabel?: string;
  variant?: PortalVariant;
  children: ReactNode;
}

const VARIANT_STYLES: Record<
  PortalVariant,
  {
    page: string;
    sidebar: string;
    topbar: string;
    divider: string;
    avatar: string;
    badgeText: string;
    activeItem: string;
    activeIndicator: string;
    activeIcon: string;
    inactiveItem: string;
    badgePillActive: string;
    badgePillInactive: string;
    muted: string;
    backBtn: string;
    mobileTabActive: string;
    mobileTabInactive: string;
    liveChip: string;
  }
> = {
  light: {
    page: 'bg-[#FAFAFB] text-zinc-900',
    sidebar: 'bg-white border-zinc-200/80',
    topbar: 'bg-white/80 border-zinc-200/80 backdrop-blur-md',
    divider: 'border-zinc-200/70',
    avatar: 'bg-gradient-to-br from-[#C2593F] to-[#9E422B] text-white shadow-sm shadow-[#C2593F]/20',
    badgeText: 'text-[#C2593F]',
    activeItem: 'bg-[#C2593F]/[0.08] text-[#9E422B] font-semibold',
    activeIndicator: 'bg-[#C2593F]',
    activeIcon: 'text-[#C2593F]',
    inactiveItem: 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-950',
    badgePillActive: 'bg-[#C2593F] text-white',
    badgePillInactive: 'bg-zinc-100 text-zinc-600',
    muted: 'text-zinc-500',
    backBtn: 'border-zinc-200 bg-zinc-50/70 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950',
    mobileTabActive: 'bg-[#C2593F]/10 text-[#9E422B] ring-1 ring-[#C2593F]/25 font-semibold',
    mobileTabInactive: 'text-zinc-600 hover:bg-zinc-100',
    liveChip: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
  },
  warm: {
    page: 'bg-[#F7F5F0] text-[#0F1E36]',
    sidebar: 'bg-white border-[#E4DFD3]',
    topbar: 'bg-white/80 border-[#E4DFD3] backdrop-blur-md',
    divider: 'border-[#EAE5DA]',
    avatar: 'bg-gradient-to-br from-[#0F1E36] to-[#1E3559] text-[#E2C285] shadow-sm shadow-[#0F1E36]/20',
    badgeText: 'text-[#9A7432]',
    activeItem: 'bg-[#0F1E36]/[0.07] text-[#0F1E36] font-semibold',
    activeIndicator: 'bg-[#C29B52]',
    activeIcon: 'text-[#0F1E36]',
    inactiveItem: 'text-slate-600 hover:bg-[#F7F5F0] hover:text-[#0F1E36]',
    badgePillActive: 'bg-[#0F1E36] text-[#E2C285]',
    badgePillInactive: 'bg-[#F0ECE3] text-slate-600',
    muted: 'text-slate-500',
    backBtn: 'border-[#E4DFD3] bg-[#FAF8F4] text-[#0F1E36] hover:bg-[#F0ECE3]',
    mobileTabActive: 'bg-[#0F1E36]/10 text-[#0F1E36] ring-1 ring-[#0F1E36]/20 font-semibold',
    mobileTabInactive: 'text-slate-600 hover:bg-[#F0ECE3]',
    liveChip: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
  },
  burgundy: {
    page: 'bg-[#FAF6F7] text-[#231217]',
    sidebar: 'bg-white border-[#ECE1E4]',
    topbar: 'bg-white/90 border-[#ECE1E4] backdrop-blur-md',
    divider: 'border-[#F1E6E9]',
    avatar: 'bg-gradient-to-br from-[#4A1C28] to-[#7A3244] text-[#E3C798] shadow-sm shadow-[#4A1C28]/25',
    badgeText: 'text-[#8E4352]',
    activeItem: 'bg-[#4A1C28]/[0.07] text-[#4A1C28] font-semibold',
    activeIndicator: 'bg-[#D4B483]',
    activeIcon: 'text-[#4A1C28]',
    inactiveItem: 'text-[#6B5B60] hover:bg-[#FAF4F6] hover:text-[#231217]',
    badgePillActive: 'bg-[#4A1C28] text-[#E3C798]',
    badgePillInactive: 'bg-[#F4EAED] text-[#6B2A3A]',
    muted: 'text-[#7A686E]',
    backBtn: 'border-[#E6D6DA] bg-[#FAF4F6] text-[#4A1C28] hover:bg-[#F3E6EA]',
    mobileTabActive: 'bg-[#4A1C28]/10 text-[#4A1C28] ring-1 ring-[#4A1C28]/20 font-semibold',
    mobileTabInactive: 'text-[#6B5B60] hover:bg-[#F4EAED]',
    liveChip: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
  },
  dark: {
    page: 'bg-[#09090B] text-zinc-100',
    sidebar: 'bg-[#0E0E11] border-white/[0.08]',
    topbar: 'bg-[#0E0E11]/80 border-white/[0.08] backdrop-blur-md',
    divider: 'border-white/[0.07]',
    avatar: 'bg-gradient-to-br from-yellow-400 to-amber-500 text-zinc-950 shadow-sm shadow-yellow-500/20',
    badgeText: 'text-yellow-400',
    activeItem: 'bg-yellow-500/[0.12] text-yellow-300 font-semibold',
    activeIndicator: 'bg-yellow-400',
    activeIcon: 'text-yellow-400',
    inactiveItem: 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100',
    badgePillActive: 'bg-yellow-400 text-zinc-950',
    badgePillInactive: 'bg-white/[0.08] text-zinc-300',
    muted: 'text-zinc-400',
    backBtn: 'border-white/[0.1] bg-white/[0.03] text-zinc-300 hover:border-yellow-500/50 hover:text-yellow-300',
    mobileTabActive: 'bg-yellow-500/15 text-yellow-300 ring-1 ring-yellow-500/30 font-semibold',
    mobileTabInactive: 'text-zinc-400 hover:bg-white/[0.05]',
    liveChip: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
  },
  wine: {
    page: 'bg-[#170B0D] text-[#FAF6F0]',
    sidebar: 'bg-[#200F12] border-white/[0.08]',
    topbar: 'bg-[#200F12]/80 border-white/[0.08] backdrop-blur-md',
    divider: 'border-white/[0.07]',
    avatar: 'bg-gradient-to-br from-amber-400 to-orange-500 text-[#200F12] shadow-sm shadow-amber-500/20',
    badgeText: 'text-amber-400',
    activeItem: 'bg-amber-400/[0.14] text-amber-200 font-semibold',
    activeIndicator: 'bg-amber-400',
    activeIcon: 'text-amber-400',
    inactiveItem: 'text-[#D6C3B5] hover:bg-white/[0.05] hover:text-white',
    badgePillActive: 'bg-amber-400 text-[#200F12]',
    badgePillInactive: 'bg-white/[0.09] text-[#E6D7CB]',
    muted: 'text-[#C6B1A2]',
    backBtn: 'border-white/[0.12] bg-white/[0.04] text-[#FAF6F0] hover:border-amber-400/50 hover:text-amber-300',
    mobileTabActive: 'bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/30 font-semibold',
    mobileTabInactive: 'text-[#D6C3B5] hover:bg-white/[0.06]',
    liveChip: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300',
  },
  sage: {
    page: 'bg-[#F6F5F1] text-[#1F2421]',
    sidebar: 'bg-white border-[#E5E0D5]',
    topbar: 'bg-white/80 border-[#E5E0D5] backdrop-blur-md',
    divider: 'border-[#ECE7DD]',
    avatar: 'bg-gradient-to-br from-[#2E473B] to-[#1D3027] text-white shadow-sm shadow-[#2E473B]/20',
    badgeText: 'text-[#2E473B]',
    activeItem: 'bg-[#2E473B]/[0.09] text-[#1E332A] font-semibold',
    activeIndicator: 'bg-[#2E473B]',
    activeIcon: 'text-[#2E473B]',
    inactiveItem: 'text-stone-600 hover:bg-[#F6F5F1] hover:text-[#1F2421]',
    badgePillActive: 'bg-[#2E473B] text-white',
    badgePillInactive: 'bg-stone-100 text-stone-600',
    muted: 'text-stone-500',
    backBtn: 'border-[#E5E0D5] bg-[#FAF9F6] text-[#1F2421] hover:bg-[#F0EDE6]',
    mobileTabActive: 'bg-[#2E473B]/10 text-[#1E332A] ring-1 ring-[#2E473B]/25 font-semibold',
    mobileTabInactive: 'text-stone-600 hover:bg-[#F0EDE6]',
    liveChip: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
  },
  indigo: {
    page: 'bg-[#F8FAFC] text-slate-900',
    sidebar: 'bg-white border-slate-200/80',
    topbar: 'bg-white/80 border-slate-200/80 backdrop-blur-md',
    divider: 'border-slate-200/70',
    avatar: 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-600/20',
    badgeText: 'text-indigo-600',
    activeItem: 'bg-indigo-600/[0.08] text-indigo-700 font-semibold',
    activeIndicator: 'bg-indigo-600',
    activeIcon: 'text-indigo-600',
    inactiveItem: 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950',
    badgePillActive: 'bg-indigo-600 text-white',
    badgePillInactive: 'bg-slate-100 text-slate-600',
    muted: 'text-slate-500',
    backBtn: 'border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-slate-100 hover:text-slate-950',
    mobileTabActive: 'bg-indigo-600/10 text-indigo-700 ring-1 ring-indigo-600/20 font-semibold',
    mobileTabInactive: 'text-slate-600 hover:bg-slate-100',
    liveChip: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
  },
};

function getInitials(title: string): string {
  const words = title
    .replace(/[^a-zA-ZÀ-ÿ0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 2);
  if (words.length === 0) return 'SP';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function DemoPortalLayout({
  badge,
  title,
  subtitle,
  items,
  activeId,
  onSelect,
  onBackToSite,
  backLabel = 'Voltar ao Site',
  variant = 'light',
  children,
}: DemoPortalLayoutProps) {
  const s = VARIANT_STYLES[variant];
  const activeItem = items.find((i) => i.id === activeId) ?? items[0];
  const cleanBackLabel = backLabel.replace(/^←\s*/, '');
  const initials = getInitials(title);

  return (
    <div className={`min-h-[calc(100vh-110px)] flex flex-col lg:flex-row ${s.page}`}>
      {/* DESKTOP DOCKED LEFT SIDEBAR (Modern SaaS App Shell) */}
      <aside
        className={`hidden lg:flex lg:w-[264px] lg:shrink-0 lg:flex-col lg:border-r ${s.sidebar}`}
      >
        {/* Workspace Brand Header */}
        <div className={`flex items-center gap-3 border-b px-5 py-4 ${s.divider}`}>
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold tracking-tight ${s.avatar}`}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold leading-tight tracking-tight">{title}</div>
            <div className={`mt-0.5 truncate text-[10px] font-semibold uppercase tracking-wider ${s.badgeText}`}>
              {badge}
            </div>
          </div>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className={`mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] opacity-50 ${s.muted}`}>
            Navegação
          </div>
          <nav className="space-y-1" aria-label="Menu do portal">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeId;
              const showBadge =
                item.badge !== undefined && item.badge !== '' && item.badge !== 0 && item.badge !== '0';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className={`group relative flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] transition-all duration-150 ${
                    isActive ? s.activeItem : s.inactiveItem
                  }`}
                >
                  {isActive && (
                    <span
                      className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full ${s.activeIndicator}`}
                    />
                  )}
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                        isActive ? s.activeIcon : 'opacity-70 group-hover:opacity-100'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {showBadge && (
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                        isActive ? s.badgePillActive : s.badgePillInactive
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Pinned Sidebar Footer */}
        <div className={`border-t p-3 ${s.divider}`}>
          {onBackToSite && (
            <button
              type="button"
              onClick={onBackToSite}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${s.backBtn}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="truncate">{cleanBackLabel}</span>
            </button>
          )}
          <div className={`mt-2.5 flex items-center justify-center gap-1.5 text-[10px] opacity-65 ${s.muted}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Ambiente salvo localmente</span>
          </div>
        </div>
      </aside>

      {/* MOBILE STICKY HORIZONTAL TAB RAIL */}
      <div className={`sticky top-0 z-20 border-b lg:hidden ${s.topbar}`}>
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${s.avatar}`}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold leading-tight">{title}</div>
              <div className={`truncate text-[10px] font-semibold uppercase tracking-wider ${s.badgeText}`}>
                {badge}
              </div>
            </div>
          </div>
          {onBackToSite && (
            <button
              type="button"
              onClick={onBackToSite}
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${s.backBtn}`}
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Site</span>
            </button>
          )}
        </div>

        <nav
          aria-label="Menu mobile do portal"
          className="flex gap-1.5 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;
            const showBadge =
              item.badge !== undefined && item.badge !== '' && item.badge !== 0 && item.badge !== '0';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition ${
                  isActive ? s.mobileTabActive : s.mobileTabInactive
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
                {showBadge && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                      isActive ? s.badgePillActive : s.badgePillInactive
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* MAIN WORKSPACE CANVAS */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Desktop Workspace Top Bar with Breadcrumb & Active Screen Title */}
        <header className={`hidden border-b px-6 py-4 sm:px-8 lg:flex lg:items-center lg:justify-between lg:gap-4 ${s.topbar}`}>
          <div className="min-w-0">
            <div className={`flex items-center gap-1.5 text-[11px] font-medium ${s.muted}`}>
              <span className="truncate">{title}</span>
              <ChevronRight className="h-3 w-3 shrink-0 opacity-60" />
              <span className={`font-semibold ${s.badgeText}`}>{activeItem?.label}</span>
            </div>
            <h1 className="mt-0.5 text-lg font-bold tracking-tight">{activeItem?.label}</h1>
            {subtitle && <p className={`mt-0.5 text-xs ${s.muted}`}>{subtitle}</p>}
          </div>

          <div
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${s.liveChip}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Sincronizado</span>
          </div>
        </header>

        {/* Active Screen Body */}
        <div className="w-full max-w-6xl flex-1 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-6">
          {children}
        </div>
      </main>
    </div>
  );
}
