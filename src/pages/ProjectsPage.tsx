import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Database,
  FolderGit2,
  Github,
  Layers,
  Layout,
  Server,
  Terminal,
  X,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { SpotlightCard } from '../components/SpotlightCard';
import { PROJECTS, SKILL_CATEGORIES, type ProjectItem, type SkillCategory } from '../data/portfolio';

const PROJECT_FILTERS = ['Todos', 'Full Stack', 'Back-end', 'Front-end', 'Web3'] as const;

const ICON_MAP: Record<SkillCategory['icon'], typeof Layout> = {
  layout: Layout,
  server: Server,
  database: Database,
  terminal: Terminal,
  layers: Layers,
};

function buildArchitectureFlow(project: ProjectItem): string[] {
  const cat = project.category.toLowerCase();
  if (cat.includes('agentes de ia')) {
    return [
      'Next.js 15 + Painel Admin',
      'NestJS 11 (Hexagonal / RBAC)',
      'Orquestrador de 4 Agentes IA',
      'PostgreSQL 16 + Calendar/Social',
    ];
  }
  if (cat.includes('web3')) {
    return ['Interface Web / Wallet', 'Smart Contracts / RPC', 'Indexação & Validação', 'Estado On-chain'];
  }
  if (cat.includes('back-end')) {
    return ['Cliente / Gateway', 'API REST / Regras de Negócio', 'Persistência & Cache', 'Observabilidade & Logs'];
  }
  if (cat.includes('front-end')) {
    return ['UI Modular / Design System', 'Estado & Validação', 'Consumo de APIs REST', 'Build Estático / CDN'];
  }
  return ['Interface Web (React/Next)', 'API & Regras (Node/Nest/Go)', 'Banco de Dados Relacional', 'Docker / Produção'];
}

export function ProjectsPage() {
  const [filter, setFilter] = useState<(typeof PROJECT_FILTERS)[number]>('Todos');
  const [selectedArch, setSelectedArch] = useState<ProjectItem | null>(null);

  const visibleProjects =
    filter === 'Todos'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="animate-page-enter py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading
          index="01"
          title="Projetos selecionados"
          subtitle="Repositórios públicos e sistemas que demonstram arquitetura, APIs, testes e operação."
        />

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="font-mono-tech mr-1 text-xs text-[var(--text-subtle)]">Categoria:</span>
          {PROJECT_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`font-mono-tech rounded-md border px-3 py-1 text-xs transition-colors ${
                filter === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {visibleProjects.map((project) => (
            <SpotlightCard
              key={project.id}
              className={`flex flex-col justify-between p-5 sm:p-6 ${
                project.featured && filter === 'Todos' ? 'md:col-span-2' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-mono-tech text-[11px] text-[var(--accent)]">
                      {project.category}
                    </div>
                    <h2 className="mt-1 text-lg font-semibold text-[var(--text)]">
                      {project.name}
                    </h2>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedArch(project)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
                    >
                      <Cpu className="h-3.5 w-3.5" />
                      <span>Arquitetura</span>
                    </button>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Repositório GitHub de ${project.name}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>Código</span>
                    </a>
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-[var(--text)] px-2.5 py-1.5 text-xs font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
                      >
                        <span>Demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  {project.description}
                </p>

                <div className="mt-4 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
                  <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-subtle)]">
                    Problema resolvido
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text)]">
                    {project.problem}
                  </p>
                </div>

                <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                  {project.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <FolderGit2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-4">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-tech rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </SpotlightCard>
          ))}
        </div>

        {/* Technical Skills Matrix */}
        <div className="mt-14 border-t border-[var(--border)] pt-12">
          <SectionHeading
            index="02"
            title="Habilidades técnicas"
            subtitle="Mapa completo das tecnologias usadas em projetos reais."
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SKILL_CATEGORIES.map((category) => {
              const Icon = ICON_MAP[category.icon];
              return (
                <SpotlightCard key={category.id} className="p-5">
                  <div className="flex items-center gap-2.5">
                    <div className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--text)]">{category.title}</h3>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    {category.description}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {category.items.map((item) => (
                      <li
                        key={item}
                        className="font-mono-tech rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--text)]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lightweight Architecture & Technical Decisions Modal */}
      {selectedArch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedArch(null)}
        >
          <div
            className="animate-page-enter max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent)]">
                  Visão de Arquitetura · {selectedArch.category}
                </span>
                <h3 className="mt-1 text-lg font-bold text-[var(--text)]">{selectedArch.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArch(null)}
                aria-label="Fechar modal"
                className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-muted)] transition hover:text-[var(--text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Visual Flow Diagram (pure lightweight CSS) */}
            <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-subtle)]">
                Fluxo de camadas
              </div>
              <div className="mt-3 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                {buildArchitectureFlow(selectedArch).map((step, i, arr) => (
                  <div key={step} className="flex flex-1 items-center gap-2">
                    <div className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-center font-mono-tech text-[11px] font-medium text-[var(--text)]">
                      {step}
                    </div>
                    {i < arr.length - 1 && (
                      <ArrowRight className="hidden h-3.5 w-3.5 shrink-0 text-[var(--accent)] sm:block" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed sm:text-sm">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5">
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-subtle)]">
                  Contexto &amp; Problema
                </div>
                <p className="mt-1 text-[var(--text)]">{selectedArch.problem}</p>
              </div>

              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-subtle)]">
                  Entregas técnicas
                </div>
                <ul className="mt-2 space-y-1.5 text-[var(--text-muted)]">
                  {selectedArch.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <FolderGit2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <div className="flex flex-wrap gap-1.5">
                {selectedArch.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-tech rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <a
                href={selectedArch.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Ver repositório</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
