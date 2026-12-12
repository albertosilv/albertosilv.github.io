import {
  ArrowRight,
  Compass,
  Database,
  ExternalLink,
  Globe,
  Layout,
  PawPrint,
  Plug,
  Scissors,
  Server,
  Sparkles,
  Stethoscope,
  Workflow,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { SpotlightCard } from '../components/SpotlightCard';
import { SERVICES, type ServiceItem } from '../data/portfolio';
import type { RoutePath } from '../hooks/useHashRoute';

interface ServicesPageProps {
  onNavigate: (to: RoutePath) => void;
}

const DEMO_SHOWCASE: {
  route: RoutePath;
  title: string;
  tag: string;
  desc: string;
  features: string[];
  icon: typeof Sparkles;
}[] = [
  {
    route: '/demo/buffet',
    title: 'Buffet & Casa de Festas',
    tag: 'Simulador de Orçamento',
    desc: 'Site editorial com simulador interativo de eventos (convidados, data, adicionais e estimativa), galeria com lightbox e envio pronto pro WhatsApp.',
    features: ['Simulador 3 passos', 'Galeria filtrável', 'Pacotes & FAQ'],
    icon: Sparkles,
  },
  {
    route: '/demo/odonto',
    title: 'Clínica Odontológica',
    tag: 'Agendamento + Urgência 24h',
    desc: 'Portal clínico de alta confiança com pré-agendamento por tratamento/convênio, faixa de plantão de urgência e catálogo de especialidades.',
    features: ['Grade de horários', 'Destaque 24h', 'Corpo clínico'],
    icon: Stethoscope,
  },
  {
    route: '/demo/vet',
    title: 'Clínica Veterinária & Pet',
    tag: 'Ficha do Pet + Vacinas',
    desc: 'Experiência acolhedora com agendamento por espécie/porte, botão de emergência veterinária e guia interativo de vacinação por idade.',
    features: ['Ficha rápida do pet', 'Guia de vacinas', 'Urgência 1 clique'],
    icon: PawPrint,
  },
  {
    route: '/demo/barbearia',
    title: 'Barbearia Premium',
    tag: 'App de Agendamento + Clube',
    desc: 'Interface dark com seleção múltipla de serviços, cálculo automático de tempo/valor, histórico salvo no navegador e planos de assinatura mensal.',
    features: ['Multi-serviço', 'Clube mensal', 'Meus agendamentos'],
    icon: Scissors,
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
            subtitle="Exemplos funcionais de sites e sistemas sob medida prontos para adaptação a negócios locais e empresas."
          />

          <div className="grid gap-5 sm:grid-cols-2">
            {DEMO_SHOWCASE.map((demo) => {
              const DemoIcon = demo.icon;
              return (
                <SpotlightCard key={demo.route} className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                        <DemoIcon className="h-4 w-4" />
                      </div>
                      <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono-tech text-[10px] text-[var(--text-subtle)]">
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

                  <button
                    type="button"
                    onClick={() => onNavigate(demo.route)}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] transition hover:opacity-80"
                  >
                    <span>Testar demonstração ao vivo</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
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
