import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Crown,
  Download,
  Github,
  Linkedin,
  Mail,
  PawPrint,
  ShoppingBag,
  Smartphone,
  Stethoscope,
} from 'lucide-react';
import { InteractiveTerminal } from '../components/InteractiveTerminal';
import { NeuralMeshCanvas } from '../components/NeuralMeshCanvas';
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
  'GO · PYTHON · POSTGRESQL · OBSERVABILIDADE',
];

const TECH_STRIP = [
  'TYPESCRIPT',
  'REACT',
  'NEXT.JS',
  'NODE.JS',
  'NESTJS',
  'GO',
  'PYTHON',
  'POSTGRESQL',
  'DOCKER',
  'OPENTELEMETRY',
];

const QUICK_PAGES: Array<{ path: RoutePath; index: string; title: string; subtitle: string }> = [
  { path: '/experiencia', index: '01', title: 'Experiência', subtitle: 'Trajetória & UFCG' },
  { path: '/projetos', index: '02', title: 'Projetos', subtitle: 'Código & Stack' },
  { path: '/servicos', index: '03', title: 'Serviços', subtitle: 'Sob demanda & APIs' },
  { path: '/contato', index: '04', title: 'Contato', subtitle: 'Vagas & Orçamentos' },
];

const FEATURED_DEMOS: Array<{
  route: RoutePath;
  title: string;
  tag: string;
  desc: string;
  isMobile?: boolean;
  icon: typeof Stethoscope;
}> = [
  {
    route: '/demo/odonto',
    title: 'Clínica Odontológica',
    tag: 'Web + Mobile',
    desc: 'Odontograma 32 dentes, agenda e chat ao vivo.',
    icon: Stethoscope,
  },
  {
    route: '/demo/vet',
    title: 'Clínica Vet & Pet',
    tag: 'Web + Mobile',
    desc: 'Multi-pet, Kanban Banho & Tosa e vacinas.',
    icon: PawPrint,
  },
  {
    route: '/demo/app-delivery',
    title: 'App Delivery & Pedidos',
    tag: 'App Mobile',
    desc: 'Cardápio, Pix, cupom e rastreio com push.',
    isMobile: true,
    icon: ShoppingBag,
  },
  {
    route: '/demo/app-fidelidade',
    title: 'App Agenda & Fidelidade',
    tag: 'App Mobile',
    desc: 'Agendamento 3 toques, cartão 10 selos e QR.',
    isMobile: true,
    icon: Crown,
  },
];

export function HomePage({ theme, onNavigate }: HomePageProps) {
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % ROTATING_ROLES.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="animate-page-enter">
      {/* Spacious Dark-Mode Behance-inspired Split Hero + Live NeuralMeshCanvas */}
      <section className="bg-tech-grid relative flex min-h-[calc(100vh-9.5rem)] items-center overflow-hidden border-b border-[var(--border)] py-16 sm:py-24">
        <NeuralMeshCanvas theme={theme} />

        {/* Subtle ambient violet glow behind focal area */}
        <div
          className="pointer-events-none absolute -top-24 right-[-8%] h-[440px] w-[440px] rounded-full bg-[var(--accent)]/15 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Clean Display Typography & CTAs */}
          <div className="lg:col-span-6">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/80 px-3.5 py-1.5 backdrop-blur-md">
              <span
                className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]"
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
              <span className="text-[var(--accent)]">prontos para produção.</span>
            </h1>

            <div className="mt-6 flex items-center gap-4">
              <img
                src="./avatar.jpg"
                alt={PROFILE.name}
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-full border-2 border-[var(--accent)]/60 object-cover shadow-md"
              />
              <p className="max-w-lg text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                Sou <strong className="font-medium text-[var(--text)]">{PROFILE.name}</strong> —
                desenvolvedor Full Stack com ~5 anos de experiência prática construindo interfaces,
                APIs, apps mobile e observabilidade em produção.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/contato')}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(139,92,246,0.35)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                <span>Vamos conversar</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/projetos')}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/85 px-5 py-3 text-sm font-medium text-[var(--text)] backdrop-blur-md transition-colors hover:border-[var(--border-strong)]"
              >
                <span>Ver projetos</span>
              </button>

              <a
                href="./Curriculo-Jose-Alberto-FullStack.pdf"
                download="Curriculo-Jose-Alberto-FullStack.pdf"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/60 px-4 py-3 text-sm font-medium text-[var(--text-muted)] backdrop-blur-md transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
              >
                <Download className="h-4 w-4" />
                <span>Baixar CV</span>
              </a>
            </div>

            <div className="mt-8 flex items-center gap-5 text-xs text-[var(--text-muted)]">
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
            </div>
          </div>

          {/* Right Column: Interactive Terminal + Floating Glass Stat Pills */}
          <div className="relative lg:col-span-6">
            <div className="relative lg:pl-4">
              <InteractiveTerminal onNavigate={onNavigate} />

              {/* Floating Glassmorphic Stat Cards (Behance-inspired depth) */}
              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="glass-stat rounded-xl px-3.5 py-2.5">
                  <div className="font-mono-tech text-base font-bold text-[var(--text)]">~5 anos</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Em produção</div>
                </div>
                <div className="glass-stat rounded-xl px-3.5 py-2.5">
                  <div className="font-mono-tech text-base font-bold text-[var(--accent)]">
                    100–200
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Lojas TEF/SiTef</div>
                </div>
                <div className="glass-stat rounded-xl px-3.5 py-2.5">
                  <div className="font-mono-tech text-base font-bold text-[var(--text)]">UFCG</div>
                  <div className="text-[11px] text-[var(--text-muted)]">CC · jul/2027</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Tech Stack Strip (Behance "Trusted by Leaders" rhythm) */}
      <section className="border-b border-[var(--border)] py-8">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="font-mono-tech text-center text-[11px] uppercase tracking-[0.2em] text-[var(--text-subtle)]">
            Tecnologias em produção
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5">
            {TECH_STRIP.map((tech) => (
              <span
                key={tech}
                className="font-mono-tech text-xs font-medium tracking-widest text-[var(--text-muted)]/80 transition-colors hover:text-[var(--text)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Demos Quick Showcase (Web + Mobile) */}
      <section className="border-b border-[var(--border)] py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
                Demonstrações ao vivo
              </p>
              <h2 className="mt-1 text-xl font-bold text-[var(--text)] sm:text-2xl">
                Sistemas Web &amp; Apps Mobile interativos
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/servicos')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] transition hover:opacity-80"
            >
              <span>Ver todas as 6 demos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_DEMOS.map((demo) => {
              const Icon = demo.icon;
              return (
                <button
                  key={demo.route}
                  type="button"
                  onClick={() => onNavigate(demo.route)}
                  className="group flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition-colors hover:border-[var(--accent)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-tech text-[10px] ${
                          demo.isMobile
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-[var(--bg)] text-[var(--text-subtle)]'
                        }`}
                      >
                        {demo.isMobile && <Smartphone className="h-2.5 w-2.5" />}
                        {demo.tag}
                      </span>
                    </div>
                    <div className="mt-3 text-sm font-semibold text-[var(--text)]">
                      {demo.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                      {demo.desc}
                    </p>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)]">
                    <span>Testar agora</span>
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Minimalist Page Switcher Bar */}
      <section className="py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {QUICK_PAGES.map((page) => (
              <button
                key={page.path}
                type="button"
                onClick={() => onNavigate(page.path)}
                className="group flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-left transition-colors hover:border-[var(--accent)]"
              >
                <div>
                  <span className="font-mono-tech block text-[10px] text-[var(--accent)]">
                    {page.index}
                  </span>
                  <span className="block text-sm font-semibold text-[var(--text)]">
                    {page.title}
                  </span>
                  <span className="block text-[11px] text-[var(--text-subtle)]">
                    {page.subtitle}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--text-subtle)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--accent)]" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
