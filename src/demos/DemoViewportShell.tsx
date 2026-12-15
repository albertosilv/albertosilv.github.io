import { type ReactNode, useEffect, useState } from 'react';
import { ArrowLeft, Monitor, RotateCcw, Smartphone, Wifi, Battery } from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';

interface DemoViewportShellProps {
  route: RoutePath;
  params: URLSearchParams;
  title: string;
  onNavigate: (to: RoutePath) => void;
  children: ReactNode;
}

export function DemoViewportShell({
  route,
  params,
  title,
  onNavigate,
  children,
}: DemoViewportShellProps) {
  const isEmbeddedMobile = params.get('embed') === 'mobile';
  const initialMode = params.get('view') === 'mobile' ? 'mobile' : 'desktop';
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>(initialMode);
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    if (params.get('view') === 'mobile') {
      setViewMode('mobile');
    }
  }, [params]);

  // Inside the mobile preview iframe, render the raw demo cleanly so all Tailwind mobile breakpoints work natively
  if (isEmbeddedMobile) {
    return <div className="min-h-screen w-full overflow-x-hidden">{children}</div>;
  }

  // Build iframe URL keeping any prospect query params (?nome=..., ?bairro=...) plus embed=mobile
  const iframeParams = new URLSearchParams(params);
  iframeParams.delete('view');
  iframeParams.set('embed', 'mobile');
  const iframeSrc = `${window.location.origin}${window.location.pathname}#${route}?${iframeParams.toString()}`;

  if (viewMode === 'mobile') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-between bg-[#09090b] px-4 py-5 text-zinc-100">
        {/* Top studio bar */}
        <div className="flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-4 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/servicos')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portfólio</span>
            </button>
            <div className="hidden sm:block">
              <div className="text-xs font-semibold text-white">{title}</div>
              <div className="text-[11px] text-zinc-400">Preview Mobile Interativo · 390 × 812</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950 p-1">
              <button
                type="button"
                onClick={() => setViewMode('desktop')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mobile')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Mobile</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIframeKey((k) => k + 1)}
              title="Recarregar preview mobile"
              className="rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-zinc-400 transition hover:border-zinc-600 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Realistic Smartphone Frame */}
        <div className="my-5 flex flex-1 items-center justify-center">
          <div className="relative flex h-[780px] max-h-[82vh] w-[396px] max-w-[95vw] flex-col overflow-hidden rounded-[48px] border-[8px] border-zinc-800 bg-black shadow-[0_30px_90px_-15px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)]">
            {/* Status bar + Dynamic Island */}
            <div className="relative z-20 flex h-11 shrink-0 items-center justify-between bg-zinc-950 px-7 text-[11px] font-semibold text-white select-none">
              <span>09:41</span>
              <div className="h-6 w-28 rounded-full bg-black ring-1 ring-zinc-800" />
              <div className="flex items-center gap-1.5 text-zinc-200">
                <Wifi className="h-3 w-3" />
                <Battery className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Live interactive mobile iframe */}
            <iframe
              key={iframeKey}
              src={iframeSrc}
              title={`Versão mobile — ${title}`}
              className="h-full w-full flex-1 border-0 bg-white"
            />

            {/* Home indicator */}
            <div className="flex h-5 shrink-0 items-center justify-center bg-zinc-950">
              <div className="h-1 w-28 rounded-full bg-zinc-600" />
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-zinc-500">
          Interaja normalmente dentro do celular: role, faça login, agende e teste o chat em tempo real.
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      {children}

      {/* Floating Desktop / Mobile Switcher (visible on md+ screens only) */}
      <div className="fixed bottom-4 right-4 z-[60] hidden items-center gap-1 rounded-full border border-zinc-700/80 bg-zinc-950/90 p-1 text-xs shadow-2xl backdrop-blur-md md:inline-flex">
        <button
          type="button"
          onClick={() => setViewMode('desktop')}
          className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1.5 font-semibold text-white transition"
        >
          <Monitor className="h-3.5 w-3.5" />
          <span>Desktop</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('mobile')}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span>Ver Mobile</span>
        </button>
      </div>
    </div>
  );
}
