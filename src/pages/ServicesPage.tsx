import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Compass,
  Crown,
  Database,
  ExternalLink,
  Flower2,
  Globe,
  GraduationCap,
  Layout,
  MessageCircle,
  Monitor,
  PawPrint,
  Plug,
  Scale,
  Scissors,
  Server,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Stethoscope,
  Store,
  UtensilsCrossed,
  Workflow,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { SpotlightCard } from '../components/SpotlightCard';
import { SERVICES, type ServiceItem } from '../data/portfolio';
import { buildWhatsAppUrl, DEVELOPER_WHATSAPP } from '../demos/demoUtils';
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
    route: '/demo/escola',
    kind: 'web',
    title: 'Escolas & Cursos Online (AVA)',
    tag: 'Web + Mobile',
    desc: 'Vitrine de cursos com matrícula online via Pix, Portal do Aluno (player de aulas, progresso, boletim e certificado) e Secretaria com Kanban arrastável de matrículas.',
    features: ['Player AVA + Certificado', 'Funil Kanban Drag & Drop', 'Boletim & Pix'],
    icon: GraduationCap,
  },
  {
    route: '/demo/estetica',
    kind: 'web',
    title: 'Clínica de Estética & Harmonização',
    tag: 'Web + Mobile',
    desc: 'Protocolos e pacotes de sessões com comparador Antes & Depois, área da cliente com saldo de sessões e anamnese digital, agenda por sala/equipamento e alertas de retorno.',
    features: ['Saldo de Pacotes', 'Agenda por Sala/Laser', 'Anamnese & CRM Retorno'],
    icon: Flower2,
  },
  {
    route: '/demo/ecommerce',
    kind: 'web',
    title: 'E-commerce Moderno D2C',
    tag: 'Web + Mobile',
    desc: 'Loja virtual com variações de tamanho/cor, barra dinâmica de frete grátis, cupom, checkout Pix transparente, rastreio do cliente e Kanban arrastável de pedidos no painel lojista.',
    features: ['Checkout Pix + Frete', 'Kanban de Pedidos', 'Estoque & Recuperação'],
    icon: Store,
  },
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
    route: '/demo/juridico',
    kind: 'web',
    title: 'Advocacia & Contabilidade',
    tag: 'Web + Mobile',
    desc: 'Portal de autoridade sóbrio com áreas de atuação claras, corpo de sócios, FAQ e canal de triagem inteligente que gera protocolo e resumo pronto pro WhatsApp.',
    features: ['Triagem 3 passos', 'Áreas interativas', 'Protocolo & WhatsApp'],
    icon: Scale,
  },
  {
    route: '/demo/imobiliaria',
    kind: 'web',
    title: 'Imobiliária & Construtora',
    tag: 'Web + Mobile',
    desc: 'Vitrine organizada com filtros (comprar, alugar, lançamentos, quartos), acompanhamento de obra, simulador de financiamento e captura de leads/visitas.',
    features: ['Vitrine filtrável', 'Simulador financiamento', 'Captura de leads'],
    icon: Building2,
  },
  {
    route: '/demo/restaurante',
    kind: 'web',
    title: 'Restaurante & Delivery Web',
    tag: 'Web + Mobile',
    desc: 'Cardápio rápido por categorias com sacola interativa, envio de pedido estruturado direto no WhatsApp e sistema de reserva de mesa online.',
    features: ['Cardápio + Sacola', 'Pedido via WhatsApp', 'Reserva de mesa'],
    icon: UtensilsCrossed,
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

const PROJECT_TYPES = [
  { id: 'site', label: 'Site Profissional / Landing Page', baseWeeks: '1 a 2 semanas' },
  { id: 'sistema', label: 'Sistema Web com Login & Painel', baseWeeks: '3 a 5 semanas' },
  { id: 'app', label: 'Aplicativo Mobile (Android/iOS)', baseWeeks: '4 a 6 semanas' },
  { id: 'api', label: 'API / Integração / Automação', baseWeeks: '1 a 3 semanas' },
] as const;

const PROJECT_EXTRAS = [
  'Agendamento online',
  'Painel Admin',
  'Pagamento Pix / Cartão',
  'Chat interno',
  'Integração WhatsApp',
  'Domínio & Publicação',
];

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const [demoFilter, setDemoFilter] = useState<DemoCategory>('all');
  const [selectedType, setSelectedType] = useState<(typeof PROJECT_TYPES)[number]['id']>('site');
  const [selectedExtras, setSelectedExtras] = useState<string[]>(['Integração WhatsApp']);

  const filteredDemos = DEMO_SHOWCASE.filter(
    (d) => demoFilter === 'all' || d.kind === demoFilter,
  );

  const activeProjectType = PROJECT_TYPES.find((t) => t.id === selectedType) ?? PROJECT_TYPES[0];
  const scopeWhatsAppUrl = buildWhatsAppUrl(
    DEVELOPER_WHATSAPP,
    `Olá José Alberto! Montei um resumo pelo seu site:\n- Tipo de projeto: ${activeProjectType.label}\n- Recursos desejados: ${selectedExtras.length > 0 ? selectedExtras.join(', ') : 'A definir'}\nPodemos conversar sobre prazo e orçamento?`,
  );

  function toggleExtra(extra: string) {
    setSelectedExtras((prev) =>
      prev.includes(extra) ? prev.filter((e) => e !== extra) : [...prev, extra],
    );
  }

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
                { key: 'all', label: 'Todos (9)' },
                { key: 'web', label: 'Sites & Sistemas Web (7)' },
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

          {/* Lightweight 3-click Scope Estimator */}
          <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent)]">
                  Estimativa rápida
                </div>
                <h3 className="mt-1 text-base font-semibold text-[var(--text)]">
                  Monte o escopo do seu projeto em 3 cliques
                </h3>
              </div>
              <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono-tech text-[11px] text-[var(--text-muted)]">
                Prazo médio: <strong className="text-[var(--text)]">{activeProjectType.baseWeeks}</strong>
              </span>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {PROJECT_TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setSelectedType(type.id)}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                    selectedType === type.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <div className="text-[11px] font-medium text-[var(--text-subtle)]">
                Recursos desejados (opcional):
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {PROJECT_EXTRAS.map((extra) => {
                  const active = selectedExtras.includes(extra);
                  return (
                    <button
                      key={extra}
                      type="button"
                      onClick={() => toggleExtra(extra)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      <span>{extra}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <p className="text-xs text-[var(--text-muted)]">
                Envie esse resumo direto no WhatsApp para receber uma proposta objetiva sem compromisso.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={scopeWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enviar resumo no WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/contato')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-medium text-[var(--text)] transition hover:border-[var(--border-strong)]"
                >
                  <span>Prefiro e-mail</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
