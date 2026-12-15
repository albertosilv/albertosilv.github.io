import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Crown,
  Database,
  ExternalLink,
  Globe,
  Layout,
  Monitor,
  PawPrint,
  Plug,
  Scissors,
  Server,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Stethoscope,
  Workflow,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { SpotlightCard } from '../components/SpotlightCard';
import { SERVICES, type ServiceItem } from '../data/portfolio';
import type { RoutePath } from '../hooks/useHashRoute';

interface ServicesPageProps {
  onNavigate: (to: RoutePath, query?: Record<string, string>) => void;
}

type DemoCategory = 'all' | 'web' | 'mobile';

const DEMO_SHOWCASE: {
  route: RoutePath;
  kind: 'web' | 'mobile';
  title: string;
  tag: string;
  desc: string;
  features: string[];
  icon: typeof Sparkles;
}[] = [
  {
    route: '/demo/buffet',
    kind: 'web',
    title: 'Buffet & Casa de Festas',
    tag: 'Web + Mobile',
    desc: 'Site editorial com simulador interativo de eventos (convidados, data, adicionais e estimativa), galeria com lightbox e envio pronto pro WhatsApp.',
    features: ['Simulador 3 passos', 'Galeria filtrável', 'Pacotes & FAQ'],
    icon: Sparkles,
  },
  {
    route: '/demo/odonto',
    kind: 'web',
    title: 'Clínica Odontológica',
    tag: 'Web + Mobile',
    desc: 'Sistema clínico completo com login Paciente/Admin, agendamento com bloqueio de horários, odontograma 32 dentes interativo e chat em tempo real.',
    features: ['Odontograma 32 dentes', 'Chat ao vivo', 'Portal Paciente/Admin'],
    icon: Stethoscope,
  },
  {
    route: '/demo/vet',
    kind: 'web',
    title: 'Clínica Veterinária & Pet',
    tag: 'Web + Mobile',
    desc: 'Plataforma completa com multi-pet, acompanhamento ao vivo de Banho & Tosa (Kanban sincronizado), prontuário/vacinas, planos pet e chat interno.',
    features: ['Kanban Banho & Tosa', 'Multi-Pet & Vacinas', 'Chat + Emergência'],
    icon: PawPrint,
  },
  {
    route: '/demo/barbearia',
    kind: 'web',
    title: 'Barbearia Premium',
    tag: 'Web + Mobile',
    desc: 'Interface dark com agendamento autenticado no sistema, bloqueio de horários, clube de assinatura mensal, painel fidelidade e edição de preços Admin.',
    features: ['Agendamento interno', 'Clube & Fidelidade', 'Painel Admin'],
    icon: Scissors,
  },
  {
    route: '/demo/app-delivery',
    kind: 'mobile',
    title: 'App Delivery & Pedidos',
    tag: 'App Mobile',
    desc: 'Experiência nativa de delivery sem taxas de marketplace: cardápio com busca e adicionais, carrinho com cupom (PRIMEIRA10), Pix e rastreio ao vivo com push.',
    features: ['Cardápio + Adicionais', 'Pix + Cupom', 'Rastreio & Push'],
    icon: ShoppingBag,
  },
  {
    route: '/demo/app-fidelidade',
    kind: 'mobile',
    title: 'App Agenda & Fidelidade',
    tag: 'App Mobile',
    desc: 'Aplicativo do cliente para barbearias, clínicas e estúdios: agendamento em 3 toques, cartão fidelidade de 10 selos com check-in QR Code, push e chat.',
    features: ['Agenda em 3 toques', 'Cartão 10 selos + QR', 'Push & Chat'],
    icon: Crown,
  },
];

const ICON_MAP: Record<ServiceItem['icon'], typeof Globe> = {
  globe: Globe,
  layout: Layout,
  server: Server,
  plug: Plug,
  workflow: Workflow,
  database: Database,
  compass: Compass,
};

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Alinhamento técnico',
    desc: 'Entendimento objetivo do problema de negócio, restrições, integrações existentes e definição de escopo realista.',
  },
  {
    step: '02',
    title: 'Arquitetura & entregas incrementais',
    desc: 'Desenvolvimento organizado com código tipado, testes nos fluxos críticos e entregas frequentes para validação rápida.',
  },
  {
    step: '03',
    title: 'Produção & observabilidade',
    desc: 'Containerização, documentação clara, monitoramento e base pronta para a equipe continuar evoluindo sem fricção.',
  },
];

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const [demoFilter, setDemoFilter] = useState<DemoCategory>('all');
  const filteredDemos = DEMO_SHOWCASE.filter(
    (d) => demoFilter === 'all' || d.kind === demoFilter,
  );

  return (
    <div className="animate-page-enter py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading
          index="01"
          title="Serviços"
          subtitle="Como posso apoiar empresas, times de produto e projetos sob demanda."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => {
            const Icon = ICON_MAP[service.icon];
            return (
              <SpotlightCard key={service.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="mt-4 text-sm font-semibold text-[var(--text)]">{service.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                    {service.description}
                  </p>
                </div>

                <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-3.5">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="font-mono-tech text-[11px] text-[var(--text-subtle)]"
                    >
                      · {item}
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Interactive Demos Showcase */}
        <div className="mt-14 border-t border-[var(--border)] pt-12">
          <SectionHeading
            index="02"
            title="Demonstrações Interativas"
            subtitle="Sites, sistemas web (com preview Desktop e Mobile) e aplicativos mobile funcionais prontos para adaptação."
          />

          <div className="mb-6 flex flex-wrap gap-2">
            {(
              [
                { key: 'all', label: 'Todos (6)' },
                { key: 'web', label: 'Sites & Sistemas Web (4)' },
                { key: 'mobile', label: 'Apps Mobile (2)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setDemoFilter(tab.key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  demoFilter === tab.key
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {filteredDemos.map((demo) => {
              const DemoIcon = demo.icon;
              return (
                <SpotlightCard key={demo.route} className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                        <DemoIcon className="h-4 w-4" />
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] ${
                          demo.kind === 'mobile'
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-subtle)]'
                        }`}
                      >
                        {demo.kind === 'mobile' ? (
                          <Smartphone className="h-3 w-3" />
                        ) : (
                          <Monitor className="h-3 w-3" />
                        )}
                        {demo.tag}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[var(--text)]">
                      {demo.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                      {demo.desc}
                    </p>
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {demo.features.map((f) => (
                        <span
                          key={f}
                          className="rounded-md bg-[var(--surface-hover)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--text-subtle)]"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {demo.kind === 'web' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onNavigate(demo.route)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] transition hover:opacity-80"
                        >
                          <span>Abrir Desktop</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(demo.route, { view: 'mobile' })}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
                        >
                          <Smartphone className="h-3 w-3" />
                          <span>Preview Mobile</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate(demo.route)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 transition hover:opacity-80"
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        <span>Testar App Mobile ao vivo</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>

        {/* How I work */}
        <div className="mt-14 border-t border-[var(--border)] pt-12">
          <SectionHeading
            index="03"
            title="Como trabalho"
            subtitle="Processo direto e transparente do levantamento inicial à entrega em produção."
          />

          <div className="grid gap-4 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <SpotlightCard key={item.step} className="p-5">
                <div className="font-mono-tech text-xs font-semibold text-[var(--accent)]">
                  ETAPA {item.step}
                </div>
                <h3 className="mt-2 text-sm font-semibold text-[var(--text)]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  {item.desc}
                </p>
              </SpotlightCard>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold text-[var(--text)]">
                Tem um projeto ou demanda técnica em mente?
              </h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Podemos conversar sobre escopo, prazos ou arquitetura sem compromisso.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contato')}
              className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[var(--text)] px-4 py-2.5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
            >
              <span>Falar sobre projeto</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
