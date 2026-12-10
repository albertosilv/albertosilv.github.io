interface SectionHeadingProps {
  index: string;
  title: string;
  subtitle?: string;
}

export function SectionHeading({ index, title, subtitle }: SectionHeadingProps) {
  return (
    <div className="mb-10">
      <div className="mb-2 flex items-center gap-3">
        <span className="font-mono-tech text-xs font-medium text-[var(--accent)]">{index}</span>
        <span className="h-px w-8 bg-[var(--border-strong)]" aria-hidden="true" />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
