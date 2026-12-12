import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Sparkles,
  Star,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { SpotlightCard } from '../components/SpotlightCard';
import { buildWhatsAppUrl, sanitizeDigits } from '../demos/demoUtils';
import type { RoutePath } from '../hooks/useHashRoute';

interface ProspeccaoPageProps {
  onNavigate: (to: RoutePath, query?: Record<string, string>) => void;
}

type NicheKey = 'buffet' | 'odonto' | 'vet' | 'barbearia';

interface LeadPreset {
  niche: NicheKey;
  nome: string;
  bairro: string;
  nota: string;
  aval: string;
  tel: string;
  situacao: string;
}

const NICHE_META: Record<
  NicheKey,
  { label: string; route: RoutePath; hook: string }
> = {
  buffet: {
    label: 'Buffet & Eventos',
    route: '/demo/buffet',
    hook: 'com galeria dos espaços e simulador automático de orçamento que já chega estruturado no WhatsApp',
  },
  odonto: {
    label: 'Clínica Odontológica',
    route: '/demo/odonto',
    hook: 'com agendamento online por tratamento, destaque para urgência e envio direto pro WhatsApp da recepção',
  },
  vet: {
    label: 'Clínica Veterinária',
    route: '/demo/vet',
    hook: 'com pré-agendamento por ficha rápida do pet, botão de urgência e guia interativo de vacinas',
  },
  barbearia: {
    label: 'Barbearia Premium',
    route: '/demo/barbearia',
    hook: 'com agendamento rápido de serviços/barbeiro, clube de assinatura mensal e confirmação no WhatsApp',
  },
};

const HOT_LEADS_CG: LeadPreset[] = [
  { niche: 'buffet', nome: 'Encanto Verde Buffet e Recepções', bairro: 'Alto Branco', nota: '4.5', aval: '691', tel: '83987108207', situacao: 'Sem site' },
  { niche: 'buffet', nome: 'Regallier Buffet', bairro: 'Universitário', nota: '4.8', aval: '407', tel: '83991458987', situacao: 'Só link WhatsApp' },
  { niche: 'buffet', nome: 'JS Recepções Buffet e Eventos', bairro: 'Cinza', nota: '4.6', aval: '184', tel: '83986612686', situacao: 'Sem site' },
  { niche: 'buffet', nome: 'DJu Festas & Eventos', bairro: 'Três Irmãs', nota: '4.8', aval: '91', tel: '83988896810', situacao: 'Sem site' },
  { niche: 'odonto', nome: 'OdontoDuarte', bairro: 'Estação Velha', nota: '4.9', aval: '1.459', tel: '83987572028', situacao: 'Sem site próprio' },
  { niche: 'odonto', nome: 'Clínica Dr. Angelim Dentista 24h', bairro: 'Centro', nota: '4.8', aval: '128', tel: '8333416266', situacao: 'Sem site' },
  { niche: 'odonto', nome: 'Odontoclínica Centro Odontológico', bairro: 'Centro', nota: '5.0', aval: '114', tel: '83991980988', situacao: 'Só Instagram' },
  { niche: 'odonto', nome: 'Dr. Pedro Freitas Dentista 24h', bairro: 'Prata', nota: '4.9', aval: '30', tel: '83988069696', situacao: 'Sem site' },
  { niche: 'vet', nome: 'Climev Veterinários', bairro: 'São José', nota: '4.4', aval: '918', tel: '8333223556', situacao: 'Sem site' },
  { niche: 'vet', nome: 'CIVET Centro Integrado Veterinário', bairro: 'Prata', nota: '4.5', aval: '844', tel: '8333222607', situacao: 'Sem site' },
  { niche: 'vet', nome: 'Cuidar Clínica Veterinária', bairro: 'Liberdade', nota: '4.4', aval: '798', tel: '8333369925', situacao: 'Sem site' },
  { niche: 'vet', nome: 'Prontocão Consultório Veterinário', bairro: 'Centro', nota: '4.6', aval: '392', tel: '8333420971', situacao: 'Sem site' },
  { niche: 'barbearia', nome: 'Honorato Barber Club Partage', bairro: 'Catolé', nota: '4.7', aval: '1.187', tel: '83991399084', situacao: 'Só Instagram' },
  { niche: 'barbearia', nome: 'Barbeiro das Estrelas', bairro: 'Catolé', nota: '5.0', aval: '618', tel: '83991252517', situacao: 'Só Instagram/AppBarber' },
  { niche: 'barbearia', nome: "Caio's Barbearia Catolé", bairro: 'Catolé', nota: '4.9', aval: '186', tel: '83998074276', situacao: 'Só Instagram' },
];

export function ProspeccaoPage({ onNavigate }: ProspeccaoPageProps) {
  const [niche, setNiche] = useState<NicheKey>('buffet');
  const [nome, setNome] = useState('Encanto Verde Buffet e Recepções');
  const [bairro, setBairro] = useState('Alto Branco');
  const [cidade, setCidade] = useState('Campina Grande - PB');
  const [nota, setNota] = useState('4.5');
  const [aval, setAval] = useState('691');
  const [tel, setTel] = useState('83987108207');
  const [filterNiche, setFilterNiche] = useState<NicheKey | 'all'>('all');
  const [copiedField, setCopiedField] = useState<'link' | 'msg' | null>(null);

  const meta = NICHE_META[niche];

  const queryObj = useMemo(
    () => ({
      nome: nome.trim(),
      bairro: bairro.trim(),
      cidade: cidade.trim(),
      nota: nota.trim(),
      aval: aval.trim(),
      tel: sanitizeDigits(tel),
    }),
    [nome, bairro, cidade, nota, aval, tel],
  );

  const generatedUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://albertosilv.github.io/';
    const qs = new URLSearchParams(
      Object.entries(queryObj).filter(([, v]) => v !== ''),
    ).toString();
    return `${base}#${meta.route}?${qs}`;
  }, [meta.route, queryObj]);

  const approachMessage = useMemo(() => {
    return `Olá, pessoal da ${nome || '[Empresa]'}, tudo bem? Sou José Alberto, desenvolvedor aqui de Campina Grande.\n\nVi o perfil de vocês no Google Maps (${nota} estrelas com ${aval} avaliações — parabéns pelo trabalho!) e notei que vocês ainda não têm um site próprio.\n\nMontei uma prévia rápida de como ficaria um site profissional para a ${nome || '[Empresa]'}, ${meta.hook}:\n${generatedUrl}\n\nSe curtirem a ideia, posso adaptar com as fotos reais de vocês e colocar no ar em poucos dias. Posso te explicar como funciona?`;
  }, [nome, nota, aval, meta.hook, generatedUrl]);

  function copyText(text: string, type: 'link' | 'msg') {
    navigator.clipboard?.writeText(text);
    setCopiedField(type);
    setTimeout(() => setCopiedField(null), 2000);
  }

  function loadLead(lead: LeadPreset) {
    setNiche(lead.niche);
    setNome(lead.nome);
    setBairro(lead.bairro);
    setCidade('Campina Grande - PB');
    setNota(lead.nota);
    setAval(lead.aval);
    setTel(lead.tel);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const visibleLeads =
    filterNiche === 'all'
      ? HOT_LEADS_CG
      : HOT_LEADS_CG.filter((l) => l.niche === filterNiche);

  return (
    <div className="animate-page-enter py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading
          index="LAB"
          title="Gerador de Prévias & Prospecção"
          subtitle="Ferramenta interna para personalizar as demos por empresa e gerar mensagem pronta de abordagem no WhatsApp."
        />

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Form */}
          <SpotlightCard className="space-y-4 p-5 sm:p-6 lg:col-span-6">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                Template / Nicho
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(Object.keys(NICHE_META) as NicheKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setNiche(key)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      niche === key
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {NICHE_META[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                Nome da Empresa
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Bairro
                </label>
                <input
                  type="text"
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Telefone / WhatsApp
                </label>
                <input
                  type="text"
                  value={tel}
                  onChange={(e) => setTel(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Nota Google
                </label>
                <input
                  type="text"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Avaliações
                </label>
                <input
                  type="text"
                  value={aval}
                  onChange={(e) => setAval(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Cidade
                </label>
                <input
                  type="text"
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
          </SpotlightCard>

          {/* Output */}
          <SpotlightCard className="flex flex-col justify-between space-y-4 p-5 sm:p-6 lg:col-span-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Link Personalizado
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(generatedUrl, 'link')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    {copiedField === 'link' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar link</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="mt-1.5 break-all rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono-tech text-[11px] text-[var(--text-muted)]">
                  {generatedUrl}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Mensagem Pronta para WhatsApp
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(approachMessage, 'msg')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    {copiedField === 'msg' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar texto</span>
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={8}
                  value={approachMessage}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-[var(--text)] outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate(meta.route, queryObj)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-hover)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Abrir Prévia</span>
              </button>
              <a
                href={buildWhatsAppUrl(tel, approachMessage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Enviar no WhatsApp</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </SpotlightCard>
        </div>

        {/* Pre-loaded Campina Grande Leads */}
        <div className="mt-12 border-t border-[var(--border)] pt-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)]">
                Leads Mapeados em Campina Grande ({HOT_LEADS_CG.length})
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Clique em qualquer empresa para carregar os dados no gerador acima em 1 clique.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'Todos'],
                  ['buffet', 'Buffets'],
                  ['odonto', 'Odonto'],
                  ['vet', 'Veterinária'],
                  ['barbearia', 'Barbearias'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilterNiche(id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    filterNiche === id
                      ? 'bg-[var(--accent)] text-white'
                      : 'border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleLeads.map((lead) => (
              <button
                key={lead.nome}
                type="button"
                onClick={() => loadLead(lead)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:border-[var(--accent)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[var(--accent)]">
                    {NICHE_META[lead.niche].label}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                    <Star className="h-3 w-3 fill-amber-400" />
                    {lead.nota} ({lead.aval})
                  </span>
                </div>
                <div className="mt-2 text-sm font-semibold text-[var(--text)]">{lead.nome}</div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  {lead.bairro} · {lead.situacao}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
