import { PROFILE } from '../data/portfolio';

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] py-8">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-3 px-5 text-xs text-[var(--text-subtle)] sm:flex-row sm:items-center sm:px-8">
        <p>
          © {new Date().getFullYear()} {PROFILE.name}
        </p>
        <p className="font-mono-tech">React · TypeScript · Tailwind CSS · GitHub Pages</p>
      </div>
    </footer>
  );
}
