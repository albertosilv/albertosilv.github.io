import type { ReactNode } from 'react';
import {
  ArrowLeft,
  Battery,
  Bell,
  CheckCircle2,
  ExternalLink,
  Smartphone,
  Wifi,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { buildWhatsAppUrl, DEVELOPER_WHATSAPP } from './demoUtils';

export interface PushToast {
  id: number;
  title: string;
  body: string;
  time: string;
}

interface MobileAppShellProps {
  appName: string;
  subtitle: string;
  badge: string;
  accentClass: string;
  statusBarTheme: 'light' | 'dark';
  highlights: string[];
  pushToast: PushToast | null;
  onDismissPush: () => void;
  onTriggerDemoPush?: () => void;
  onNavigate: (to: RoutePath) => void;
  children: ReactNode;
}

export function MobileAppShell({
  appName,
  subtitle,
  badge,
  accentClass,
  statusBarTheme,
  highlights,
  pushToast,
  onDismissPush,
  onTriggerDemoPush,
  onNavigate,
  children,
}: MobileAppShellProps) {
  const devWhatsAppUrl = buildWhatsAppUrl(
    DEVELOPER_WHATSAPP,
    `Olá José Alberto! Testei a demonstração do aplicativo "${appName}" no seu portfólio e gostaria de conversar sobre um app sob medida.`,
  );

  const isDarkStatus = statusBarTheme === 'dark';

  return (
    <div className="min-h-screen w-full bg-[#09090b] text-zinc-100 md:flex md:items-center md:justify-center md:px-6 md:py-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-10 md:flex-row md:items-center">
        {/* Desktop left presentation column */}
        <aside className="hidden max-w-sm flex-1 flex-col gap-5 md:flex">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('/servicos')}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar ao Portfólio</span>
            </button>
          </div>

          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${accentClass}`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              {badge}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">{appName}</h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{subtitle}</p>
          </div>

          <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
            <div className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              O que você pode testar ao vivo
            </div>
            <ul className="mt-3 space-y-2.5 text-xs text-zinc-200">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {onTriggerDemoPush && (
              <button
                type="button"
                onClick={onTriggerDemoPush}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs font-semibold text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800"
              >
                <Bell className="h-3.5 w-3.5 text-amber-400" />
                <span>Simular Push no Celular</span>
              </button>
            )}
            <a
              href={devWhatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              <span>Quero um App assim</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <p className="font-mono text-[11px] text-zinc-500">
            Arquitetura mobile-first · React Native / Expo · Estado persistido localmente
          </p>
        </aside>

        {/* Smartphone Device Container (Full-screen on real mobile, Realistic Frame on Desktop) */}
        <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-black md:h-[812px] md:max-h-[90vh] md:w-[396px] md:shrink-0 md:rounded-[50px] md:border-[8px] md:border-zinc-800 md:shadow-[0_30px_90px_-15px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)]">
          {/* Desktop Phone Status Bar + Dynamic Island */}
          <div
            className={`relative z-30 hidden h-11 shrink-0 items-center justify-between px-7 text-[11px] font-semibold select-none md:flex ${
              isDarkStatus ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-900'
            }`}
          >
            <span>09:41</span>
            <div className="h-6 w-28 rounded-full bg-black ring-1 ring-zinc-800" />
            <div className="flex items-center gap-1.5">
              <Wifi className="h-3 w-3" />
              <Battery className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Native-like Push Notification Banner */}
          {pushToast && (
            <button
              type="button"
              onClick={onDismissPush}
              className="animate-page-enter absolute top-3 right-3 left-3 z-50 flex items-start gap-3 rounded-2xl border border-zinc-700/80 bg-zinc-900/95 p-3 text-left text-white shadow-2xl backdrop-blur-md md:top-12"
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                <Bell className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold text-white">{pushToast.title}</span>
                  <span className="shrink-0 text-[10px] text-zinc-400">{pushToast.time}</span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-zinc-300">
                  {pushToast.body}
                </p>
              </div>
            </button>
          )}

          {/* App Viewport */}
          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>

          {/* Desktop Home Indicator */}
          <div
            className={`hidden h-5 shrink-0 items-center justify-center md:flex ${
              isDarkStatus ? 'bg-zinc-950' : 'bg-white'
            }`}
          >
            <div className="h-1 w-28 rounded-full bg-zinc-400/60" />
          </div>
        </div>
      </div>
    </div>
  );
}
