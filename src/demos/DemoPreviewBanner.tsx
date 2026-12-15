import { useState } from 'react';
import { ArrowLeft, ExternalLink, Sparkles, X } from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { buildWhatsAppUrl, DEVELOPER_WHATSAPP } from './demoUtils';

interface DemoPreviewBannerProps {
  clientName: string;
  isProspectMode: boolean;
  onNavigate: (to: RoutePath) => void;
  bottomOffsetClass?: string;
}

export function DemoPreviewBanner({
  clientName,
  isProspectMode,
  onNavigate,
  bottomOffsetClass = 'bottom-4',
}: DemoPreviewBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const isEmbeddedMobile =
    typeof window !== 'undefined' && window.location.hash.includes('embed=mobile');

  const devWhatsAppUrl = buildWhatsAppUrl(
    DEVELOPER_WHATSAPP,
    `Olá José Alberto! Vi a prévia interativa do site para "${clientName}" e gostaria de saber como colocamos no ar com nossas fotos e domínio próprio.`,
  );

  if (isProspectMode) {
    if (dismissed) return null;
    return (
      <div className="sticky top-0 z-[60] border-b border-violet-500/30 bg-[#0b0716]/95 px-4 py-2.5 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-semibold text-violet-300">
              <Sparkles className="h-3 w-3" />
              Prévia Exclusiva
            </span>
            <span className="text-zinc-200">
              Protótipo criado para <strong className="text-white">{clientName}</strong> por José Alberto.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={devWhatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              <span>Quero publicar meu site</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Fechar faixa de prévia"
              className="rounded-full p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isEmbeddedMobile) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => onNavigate('/servicos')}
      className={`fixed left-4 z-[60] inline-flex items-center gap-1.5 rounded-full border border-zinc-700/80 bg-zinc-950/90 px-3.5 py-2 text-xs font-medium text-zinc-100 shadow-xl backdrop-blur-md transition hover:border-violet-400 hover:text-white ${bottomOffsetClass}`}
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      <span>Voltar ao Portfólio</span>
    </button>
  );
}
