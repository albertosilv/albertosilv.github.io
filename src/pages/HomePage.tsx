import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Building2,
  Command,
  Cpu,
  Download,
  Github,
  Layers,
  Linkedin,
  Mail,
  PawPrint,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { InteractiveTerminal } from '../components/InteractiveTerminal';
import { NeuralMeshCanvas } from '../components/NeuralMeshCanvas';
import { SpotlightCard } from '../components/SpotlightCard';
import { PROFILE } from '../data/portfolio';
import type { RoutePath } from '../hooks/useHashRoute';

interface HomePageProps {
  theme: 'dark' | 'light';
  onNavigate: (to: RoutePath, query?: Record<string, string>) => void;
  onOpenCommandPalette: () => void;
}

const ROTATING_ROLES = [
  'FULL STACK DEVELOPER · ~5 ANOS EM PRODUÇÃO',
  'TYPESCRIPT · REACT · NEXT.JS · NODE.JS · NESTJS',
  'GO · PYTHON · POSTGRESQL · AGENTES DE IA',
];

const TECH_MARQUEE: Array<{ label: string; dot: string }> = [
  { label: 'TypeScript', dot: 'bg-sky-400' },
  { label: 'React 19', dot: 'bg-cyan-400' },
  { label: 'Next.js 15', dot: 'bg-zinc-300' },
  { label: 'Node.js', dot: 'bg-emerald-400' },
  { label: 'NestJS 11', dot: 'bg-rose-400' },
  { label: 'Go', dot: 'bg-sky-300' },
  { label: 'Python', dot: 'bg-amber-400' },
  { label: 'PostgreSQL', dot: 'bg-blue-400' },
  { label: 'Redis & BullMQ', dot: 'bg-red-400' },
  { label: 'Docker', dot: 'bg-sky-500' },
  { label: 'OpenTelemetry', dot: 'bg-violet-400' },
  { label: 'Agentes de IA', dot: 'bg-fuchsia-400' },
  { label: 'Prisma ORM', dot: 'bg-teal-400' },
  { label: 'React Native', dot: 'bg-indigo-400' },
];

const FEATURED_DEMOS: Array<{
  route: RoutePath;
  title: string;
  tag: string;
  desc: string;
  isMobile?: boolean;
  icon: typeof Stethoscope;
  previewBg: string;
  accentDot: string;
  previewBars: string[];
}> = [
  {
    route: '/demo/imobiliaria',
    title: 'Imobiliária & CRM Kanban',
    tag: 'Web + Drag & Drop',
    desc: 'Funil de vendas arrastável, simulador de parcelas e chat.',
    icon: Building2,
    previewBg: 'from-[#C2593F]/25 via-[#C2593F]/10 to-transparent',
    accentDot: 'bg-[#C2593F]',
    previewBars: ['w-10 bg-[#C2593F]/80', 'w-14 bg-amber-400/70', 'w-8 bg-emerald-400/70'],
  },
  {
    route: '/demo/odonto',
    title: 'Clínica Odontológica',
    tag: 'Web + Mobile',
    desc: 'Odontograma 32 dentes, agenda por dentista e chat ao vivo.',
    icon: Stethoscope,
    previewBg: 'from-emerald-600/25 via-emerald-500/10 to-transparent',
    accentDot: 'bg-emerald-400',
    previewBars: ['w-12 bg-emerald-400/80', 'w-9 bg-teal-300/70', 'w-14 bg-emerald-300/60'],
  },
  {
    route: '/demo/vet',
    title: 'Clínica Vet & Pet',
    tag: 'Web + Mobile',
    desc: 'Multi-pet, Kanban Banho & Tosa, PVE e carteira de vacinas.',
    icon: PawPrint,
    previewBg: 'from-indigo-500/25 via-violet-500/10 to-transparent',
    accentDot: 'bg-indigo-400',
    previewBars: ['w-11 bg-indigo-400/80', 'w-16 bg-violet-400/70', 'w-9 bg-orange-400/70'],
  },
  {
    route: '/demo/app-delivery',
    title: 'App Delivery & Pedidos',
    tag: 'App Mobile',
    desc: 'Cardápio mobile, Pix, cupom, rastreio em tempo real e push.',
    isMobile: true,
    icon: ShoppingBag,
    previewBg: 'from-amber-500/25 via-orange-500/10 to-transparent',
    accentDot: 'bg-amber-400',
    previewBars: ['w-14 bg-amber-400/80', 'w-10 bg-orange-400/70', 'w-12 bg-rose-400/70'],
  },
];

export function HomePage({ theme, onNavigate, onOpenCommandPalette }: HomePageProps) {
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % ROTATING_ROLES.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="animate-page-enter">
      {/* HERO SECTION: Split Layout + Live NeuralMeshCanvas + Dual Ambient Glow */}
      <section className="bg-tech-grid relative flex min-h-[calc(100vh-9.5rem)] items-center overflow-hidden border-b border-[var(--border)] py-14 sm:py-22">
        <NeuralMeshCanvas theme={theme} />

        {/* Dual subtle ambient glows for depth */}
        <div
          className="pointer-events-none absolute -top-28 right-[-8%] h-[460px] w-[460px] rounded-full bg-[var(--accent)]/18 blur-[130px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 left-[-10%] h-[360px] w-[360px] rounded-full bg-cyan-500/10 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Display Typography & CTAs */}
          <div className="lg:col-span-6">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-3.5 py-1.5 backdrop-blur-md">
              <span
                className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"
                aria-hidden="true"
              />
              <span
                key={roleIdx}
                className="font-mono-tech animate-page-enter text-[11px] font-medium tracking-wider text-[var(--text-muted)]"
              >
                {ROTATING_ROLES[roleIdx]}
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-[var(--text)] sm:text-5xl lg:text-[54px] lg:leading-[1.06]">
              Construo sistemas web e APIs{' '}
              <span className="animate-gradient-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                prontos para produção.
              </span>
            </h1>

            <div className="mt-6 flex items-center gap-4">
              <img
                src="./avatar.jpg"
                alt={PROFILE.name}
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-full border-2 border-[var(--accent)]/70 object-cover shadow-lg shadow-violet-500/15"
              />
              <p className="max-w-lg text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                Sou <strong className="font-medium text-[var(--text)]">{PROFILE.name}</strong> —
                desenvolvedor Full Stack com ~5 anos de experiência prática em aplicações web,
                APIs, agentes de IA, apps mobile e observabilidade.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/contato')}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(139,92,246,0.35)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-hover)]"
              >
                <span>Vamos conversar</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/projetos')}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/85 px-5 py-3 text-sm font-medium text-[var(--text)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
              >
                <span>Ver projetos</span>
              </button>

              <a
                href="./Curriculo-Jose-Alberto-FullStack.pdf"
                download="Curriculo-Jose-Alberto-FullStack.pdf"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/60 px-4 py-3 text-sm font-medium text-[var(--text-muted)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--text)]"
              >
                <Download className="h-4 w-4" />
                <span>Baixar CV</span>
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text)]"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text)]"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text)]"
              >
                <Mail className="h-4 w-4" />
                <span>E-mail</span>
              </a>
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)]/70 px-2 py-1 font-mono-tech text-[11px] text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
              >
                <Command className="h-3 w-3 text-[var(--accent)]" />
                <span>Ctrl + K</span>
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Terminal + Floating Glass Stat Cards */}
          <div className="relative lg:col-span-6">
            <div className="relative lg:pl-4">
              <InteractiveTerminal onNavigate={onNavigate} />

              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="glass-stat rounded-xl px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-[var(--accent)]/60">
                  <div className="font-mono-tech text-base font-bold text-[var(--text)]">~5 anos</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Em produção</div>
                </div>
                <div className="glass-stat rounded-xl px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-[var(--accent)]/60">
                  <div className="font-mono-tech text-base font-bold text-[var(--accent)]">
                    100–200
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Lojas TEF/SiTef</div>
                </div>
                <div className="glass-stat rounded-xl px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-[var(--accent)]/60">
                  <div className="font-mono-tech text-base font-bold text-[var(--text)]">UFCG</div>
                  <div className="text-[11px] text-[var(--text-muted)]">CC · jul/2027</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SMOOTH INFINITE TECH MARQUEE */}
      <section className="marquee-wrap overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/40 py-5">
        <div
          className="relative"
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          }}
        >
          <div className="animate-marquee gap-3">
            {[...TECH_MARQUEE, ...TECH_MARQUEE].map((tech, i) => (
              <span
                key={`${tech.label}-${i}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-mono-tech text-xs font-medium text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
              >
                <span className={`h-1.5 w-1.5 rounded-full ${tech.dot}`} />
                <span>{tech.label}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* BENTO GRID DE ENGENHARIA & IMPACTO REAL */}
      <section className="border-b border-[var(--border)] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
                Engenharia na prática
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
                Destaques de arquitetura e produção
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/projetos')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] transition hover:opacity-80"
            >
              <span>Ver todos os projetos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-7 grid gap-4 lg:grid-cols-12">
            {/* BENTO 1: New AI Agents Project (Highlight) */}
            <SpotlightCard className="group flex flex-col justify-between p-6 transition hover:-translate-y-0.5 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-500/15 px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-fuchsia-400">
                    <Sparkles className="h-3 w-3" />
                    <span>Novo Projeto · Agentes de IA</span>
                  </span>
                  <a
                    href="https://github.com/albertosilv/landing-page-eventos"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[var(--text-muted)] transition hover:text-[var(--accent)]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>Código</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>

                <h3 className="mt-4 text-lg font-bold text-[var(--text)] sm:text-xl">
                  Plataforma Inteligente de Eventos com 4 Agentes de IA
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Monorepo em <strong>Next.js 15 + NestJS 11 + Prisma + PostgreSQL 16</strong> com
                  arquitetura hexagonal, Google Calendar/YouTube/Instagram e pipeline automatizado
                  de campanhas com aprovação humana e RBAC.
                </p>

                {/* Visual 4-Agent Flow Strip */}
                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { step: '01', name: 'Eventos', desc: 'Google Calendar' },
                    { step: '02', name: 'Conteúdo', desc: 'Gemini / Groq' },
                    { step: '03', name: 'Visual IA', desc: 'Arte sem texto' },
                    { step: '04', name: 'Publicação', desc: 'Hero Dinâmica' },
                  ].map((ag) => (
                    <div
                      key={ag.step}
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/70 p-2.5 transition group-hover:border-[var(--accent)]/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-[10px] font-bold text-[var(--accent)]">
                          {ag.step}
                        </span>
                        <Bot className="h-3 w-3 text-fuchsia-400" />
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[var(--text)]">{ag.name}</div>
                      <div className="text-[10px] text-[var(--text-subtle)]">{ag.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {['Next.js 15', 'NestJS 11', 'Prisma', 'Hexagonal', 'RBAC'].map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-[var(--bg)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--text-muted)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/projetos')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  <span>Ver arquitetura</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </SpotlightCard>

            {/* BENTO 2: Current Role Live Status */}
            <SpotlightCard className="flex flex-col justify-between p-6 transition hover:-translate-y-0.5 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-emerald-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    <span>ATUAÇÃO ATUAL · REMOTO</span>
                  </span>
                  <Activity className="h-4 w-4 text-[var(--accent)]" />
                </div>

                <h3 className="mt-4 text-lg font-bold text-[var(--text)]">AURA Kairos EMET</h3>
                <p className="font-mono-tech text-xs text-[var(--accent)]">
                  Desenvolvedor de Software · jul/2026 – atual
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  Template base de microsserviços em <strong>Go</strong> (arquitetura hexagonal,
                  PostgreSQL RLS multi-tenant, Outbox/Inbox), APIs em <strong>NestJS</strong>,
                  observabilidade com <strong>OpenTelemetry + Grafana</strong> e dashboards em
                  Next.js.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
                <span className="font-mono-tech text-[11px] text-[var(--text-subtle)]">
                  Campina Grande, PB · BR
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('/experiencia')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  <span>Trajetória completa</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </SpotlightCard>

            {/* BENTO 3: FatigueVision TCC Metrics */}
            <SpotlightCard className="flex flex-col justify-between p-6 transition hover:-translate-y-0.5 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                    <Cpu className="h-3 w-3" />
                    <span>TCC · UFCG 2026</span>
                  </span>
                  <a
                    href="https://github.com/albertosilv/perception_project"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>

                <h3 className="mt-3 text-lg font-bold text-[var(--text)]">
                  FatigueVision · Visão Computacional
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  Editor Monaco em Next.js + API NestJS + Python/OpenCV via WebSocket com fila
                  SQLite idempotente e sandbox Docker isolado para avaliar código.
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/70 p-2.5 text-center">
                    <div className="font-mono-tech text-base font-bold text-cyan-400">93,3%</div>
                    <div className="text-[10px] text-[var(--text-subtle)]">Detecção YuNet</div>
                  </div>
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/70 p-2.5 text-center">
                    <div className="font-mono-tech text-base font-bold text-[var(--text)]">322k</div>
                    <div className="text-[10px] text-[var(--text-subtle)]">Sinais reais</div>
                  </div>
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/70 p-2.5 text-center">
                    <div className="font-mono-tech text-base font-bold text-emerald-400">183+</div>
                    <div className="text-[10px] text-[var(--text-subtle)]">Testes auto</div>
                  </div>
                </div>
              </div>
            </SpotlightCard>

            {/* BENTO 4: Production Domains Track Record */}
            <SpotlightCard className="flex flex-col justify-between p-6 transition hover:-translate-y-0.5 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    <ShieldCheck className="h-3 w-3" />
                    <span>Domínios Críticos em Produção</span>
                  </span>
                  <Layers className="h-4 w-4 text-[var(--text-subtle)]" />
                </div>

                <h3 className="mt-3 text-lg font-bold text-[var(--text)]">
                  Entregas reais em finanças, varejo e sistemas corporativos
                </h3>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 p-3.5">
                    <div className="font-mono-tech text-[10px] font-bold uppercase text-violet-400">
                      Open Insurance
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[var(--text)]">
                      Cotações &amp; Auditoria
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                      Console Next.js + serviço TypeScript/MongoDB integrando transmissoras e
                      receptoras.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 p-3.5">
                    <div className="font-mono-tech text-[10px] font-bold uppercase text-emerald-400">
                      Pagamentos TEF
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[var(--text)]">
                      SiTef em 100–200 lojas
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                      App React Native homologado com AgenteCliSiTef e regras dinâmicas em MySQL.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/70 p-3.5">
                    <div className="font-mono-tech text-[10px] font-bold uppercase text-amber-400">
                      Monorepo Nx
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[var(--text)]">
                      Friboi &amp; Serasa
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                      Micro frontends Next.js/TS com 100+ checklists/mês e relatórios automáticos.
                    </p>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* INTERACTIVE DEMOS SHOWCASE WITH VISUAL MINI-PREVIEWS + SPOTLIGHT */}
      <section className="border-b border-[var(--border)] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
                Demonstrações ao vivo
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
                Sistemas Web &amp; Apps Mobile interativos
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Clique em qualquer sistema para testar fluxos completos, modo Admin/Cliente e
                versão mobile.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/servicos')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]"
            >
              <span>Ver todas as 12 demos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_DEMOS.map((demo) => {
              const Icon = demo.icon;
              return (
                <SpotlightCard
                  key={demo.route}
                  onClick={() => onNavigate(demo.route)}
                  className="group flex cursor-pointer flex-col justify-between overflow-hidden transition hover:-translate-y-1 hover:border-[var(--accent)]/60"
                >
                  {/* Visual Mini-Window Preview Header */}
                  <div className={`relative border-b border-[var(--border)] bg-gradient-to-br p-4 ${demo.previewBg}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-white/25" />
                        <span className="h-2 w-2 rounded-full bg-white/20" />
                        <span className={`h-2 w-2 rounded-full ${demo.accentDot}`} />
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-tech text-[10px] ${
                          demo.isMobile
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-black/25 text-[var(--text-muted)]'
                        }`}
                      >
                        {demo.isMobile && <Smartphone className="h-2.5 w-2.5" />}
                        {demo.tag}
                      </span>
                    </div>

                    {/* Stylized Mini UI Bars */}
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div className="space-y-1.5">
                        {demo.previewBars.map((barClass, idx) => (
                          <div key={idx} className={`h-1.5 rounded-full ${barClass}`} />
                        ))}
                      </div>
                      <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[var(--surface)]/90 text-[var(--text)] shadow-sm transition group-hover:scale-110">
                        <Icon className="h-4 w-4 text-[var(--accent)]" />
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="text-sm font-bold text-[var(--text)]">{demo.title}</div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        {demo.desc}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                      <span>Abrir sistema</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* CLOSING CTA BANNER */}
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SpotlightCard className="relative overflow-hidden p-7 sm:p-10">
            <div
              className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-[var(--accent)]/15 blur-[80px]"
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
                  Vagas Remotas &amp; Projetos Sob Medida
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text)]">
                  Vamos conversar sobre sua vaga ou projeto?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  Disponível para atuação Full Stack / Back-end 100% remota (CLT ou PJ) e para
                  construir sistemas web, APIs e integrações sob medida.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/contato')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(139,92,246,0.3)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-hover)]"
                >
                  <span>Entrar em contato</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/servicos')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 px-5 py-3 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
                >
                  <span>Estimar projeto</span>
                </button>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </section>
    </div>
  );
}
