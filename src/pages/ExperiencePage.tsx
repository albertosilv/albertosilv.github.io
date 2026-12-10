import { useState } from 'react';
import { BookOpen, Briefcase, CheckCircle2, GraduationCap } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { SpotlightCard } from '../components/SpotlightCard';
import { EXPERIENCES, PROFILE } from '../data/portfolio';

const FILTERS = ['Todas', 'TypeScript', 'React', 'Node.js', 'Go', 'React Native'] as const;

export function ExperiencePage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Todas');

  const visibleExperiences =
    filter === 'Todas'
      ? EXPERIENCES
      : EXPERIENCES.filter((exp) =>
          exp.technologies.some((t) => t.toLowerCase().includes(filter.toLowerCase()))
        );

  return (
    <div className="animate-page-enter py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading
          index="01"
          title="Experiência profissional"
          subtitle="Sistemas, APIs e aplicativos entregues em produção ao longo dos últimos 5 anos."
        />

        {/* Interactive stack filter */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="font-mono-tech mr-1 text-xs text-[var(--text-subtle)]">Filtrar:</span>
          {FILTERS.map((item) => (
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

        <div className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[11px] before:hidden before:w-px before:bg-[var(--border)] sm:before:block">
          {visibleExperiences.map((exp) => (
            <article key={exp.id} className="relative sm:pl-9">
              <span
                className="absolute top-6 left-[7px] hidden h-2.5 w-2.5 rounded-full border-2 border-[var(--accent)] bg-[var(--bg)] sm:block"
                aria-hidden="true"
              />

              <SpotlightCard className="p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                  <div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-[var(--accent)] sm:hidden" />
                      <h2 className="text-base font-semibold text-[var(--text)]">{exp.company}</h2>
                    </div>
                    <p className="text-sm font-medium text-[var(--text-muted)]">{exp.role}</p>
                  </div>

                  <div className="font-mono-tech text-xs text-[var(--text-subtle)] sm:text-right">
                    <span>{exp.period}</span>
                    <span className="mx-1.5">·</span>
                    <span>{exp.location}</span>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  {exp.summary}
                </p>

                {exp.highlight && (
                  <div className="mt-3 flex items-start gap-2 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    <span>{exp.highlight}</span>
                  </div>
                )}

                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  {exp.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--border-strong)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-4">
                  {exp.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-tech rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </SpotlightCard>
            </article>
          ))}
        </div>

        {/* Formação & Publicação */}
        <div className="mt-14 border-t border-[var(--border)] pt-12">
          <SectionHeading
            index="02"
            title="Formação acadêmica & pesquisa"
            subtitle="Base sólida em Ciência da Computação e pesquisa experimental."
          />

          <div className="grid gap-5 md:grid-cols-2">
            <SpotlightCard className="p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <GraduationCap className="h-4 w-4 text-[var(--accent)]" />
                <span>{PROFILE.education.degree}</span>
              </div>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                {PROFILE.education.institution}
              </p>
              <p className="font-mono-tech mt-1.5 text-xs text-[var(--text-subtle)]">
                {PROFILE.education.period}
              </p>
              <div className="mt-3 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
                Técnico em Informática Integrado — IFPB (2017 – 2019)
              </div>
            </SpotlightCard>

            <SpotlightCard className="p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <BookOpen className="h-4 w-4 text-[var(--accent)]" />
                <span>Publicação Científica</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
                {PROFILE.education.publication}
              </p>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </div>
  );
}
