import { useEffect, useState } from 'react';
import {
  Briefcase,
  Code2,
  Copy,
  Github,
  Home,
  Linkedin,
  Mail,
  Moon,
  Search,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import type { RoutePath } from '../hooks/useHashRoute';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (to: RoutePath) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

interface ActionItem {
  id: string;
  label: string;
  group: string;
  icon: typeof Home;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  theme,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const actions: ActionItem[] = [
    {
      id: 'home',
      label: 'Ir para Início',
      group: 'Navegação',
      icon: Home,
      run: () => {
        onNavigate('/');
        onClose();
      },
    },
    {
      id: 'exp',
      label: 'Ir para Experiência & Formação',
      group: 'Navegação',
      icon: Briefcase,
      run: () => {
        onNavigate('/experiencia');
        onClose();
      },
    },
    {
      id: 'proj',
      label: 'Ir para Projetos & Stack',
      group: 'Navegação',
      icon: Code2,
      run: () => {
        onNavigate('/projetos');
        onClose();
      },
    },
    {
      id: 'serv',
      label: 'Ir para Serviços',
      group: 'Navegação',
      icon: Wrench,
      run: () => {
        onNavigate('/servicos');
        onClose();
      },
    },
    {
      id: 'contact',
      label: 'Ir para Contato',
      group: 'Navegação',
      icon: Mail,
      run: () => {
        onNavigate('/contato');
        onClose();
      },
    },
    {
      id: 'theme',
      label: theme === 'dark' ? 'Alternar para Tema Claro' : 'Alternar para Tema Escuro',
      group: 'Ações',
      icon: theme === 'dark' ? Sun : Moon,
      run: () => {
        onToggleTheme();
        onClose();
      },
    },
    {
      id: 'copy-email',
      label: `Copiar e-mail (${PROFILE.email})`,
      group: 'Ações',
      icon: Copy,
      run: () => {
        navigator.clipboard?.writeText(PROFILE.email);
        onClose();
      },
    },
    {
      id: 'github',
      label: 'Abrir GitHub (github.com/albertosilv)',
      group: 'Links externos',
      icon: Github,
      run: () => {
        window.open(PROFILE.githubUrl, '_blank', 'noreferrer');
        onClose();
      },
    },
    {
      id: 'linkedin',
      label: 'Abrir LinkedIn',
      group: 'Links externos',
      icon: Linkedin,
      run: () => {
        window.open(PROFILE.linkedinUrl, '_blank', 'noreferrer');
        onClose();
      },
    },
  ];

  const filtered = actions.filter((a) =>
    `${a.label} ${a.group}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Paleta de comandos"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-subtle)]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ir para página, copiar e-mail, trocar tema..."
            className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar paleta"
            className="rounded p-1 text-[var(--text-subtle)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[var(--text-subtle)]">
              Nenhuma ação encontrada.
            </p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.run}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm text-[var(--text)] transition-colors hover:bg-[var(--surface-subtle)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                    <span>{item.label}</span>
                  </span>
                  <span className="font-mono-tech text-[10px] text-[var(--text-subtle)]">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
