import { useState, type FormEvent } from 'react';
import { Terminal } from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';

interface InteractiveTerminalProps {
  onNavigate: (to: RoutePath) => void;
}

interface TerminalLine {
  type: 'cmd' | 'output' | 'accent';
  text: string;
}

const INITIAL_LINES: TerminalLine[] = [
  { type: 'cmd', text: 'whoami' },
  { type: 'output', text: 'jose-alberto · Full Stack Developer (~5 anos em produção)' },
  { type: 'cmd', text: 'stack --core' },
  { type: 'accent', text: 'TypeScript · React · Next.js · Node.js · NestJS · Go · Python · PostgreSQL' },
  { type: 'cmd', text: 'status --current' },
  { type: 'output', text: 'AURA Kairos EMET (Go, NestJS, PostgreSQL RLS, OTel/Grafana) · UFCG CC' },
];

const QUICK_COMMANDS = ['help', 'stack', 'projetos', 'experiencia', 'contato', 'clear'];

export function InteractiveTerminal({ onNavigate }: InteractiveTerminalProps) {
  const [lines, setLines] = useState<TerminalLine[]>(INITIAL_LINES);
  const [input, setInput] = useState('');

  function runCommand(rawCmd: string) {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      setLines([]);
      return;
    }

    const next: TerminalLine[] = [{ type: 'cmd', text: rawCmd.trim() }];

    if (cmd === 'help') {
      next.push(
        { type: 'output', text: 'Comandos disponíveis:' },
        { type: 'accent', text: '  whoami       -> resumo profissional' },
        { type: 'accent', text: '  stack        -> principais tecnologias' },
        { type: 'accent', text: '  experiencia  -> abre página de experiências' },
        { type: 'accent', text: '  projetos     -> abre página de projetos' },
        { type: 'accent', text: '  servicos     -> abre página de serviços' },
        { type: 'accent', text: '  contato      -> abre página de contato' },
        { type: 'accent', text: '  clear        -> limpa o terminal' }
      );
    } else if (cmd === 'whoami') {
      next.push(
        { type: 'output', text: 'José Alberto Viana da Silva — Full Stack Developer' },
        { type: 'output', text: 'Base: Campina Grande, PB (Remoto) · Ciência da Computação @ UFCG (jul/2027)' }
      );
    } else if (cmd === 'stack' || cmd === 'stack --core') {
      next.push(
        { type: 'accent', text: 'Front/Mobile : TypeScript, React, Next.js, Tailwind, React Native, Expo' },
        { type: 'accent', text: 'Back-end     : Node.js, NestJS, Express, Go, Python, Java/Spring Boot' },
        { type: 'accent', text: 'Dados/Infra  : PostgreSQL (RLS), MySQL, MongoDB, Redis, Docker, OpenTelemetry' }
      );
    } else if (cmd === 'projetos') {
      next.push({ type: 'accent', text: 'Navegando para /projetos ...' });
      window.setTimeout(() => onNavigate('/projetos'), 220);
    } else if (cmd === 'experiencia' || cmd === 'experiência') {
      next.push({ type: 'accent', text: 'Navegando para /experiencia ...' });
      window.setTimeout(() => onNavigate('/experiencia'), 220);
    } else if (cmd === 'servicos' || cmd === 'serviços') {
      next.push({ type: 'accent', text: 'Navegando para /servicos ...' });
      window.setTimeout(() => onNavigate('/servicos'), 220);
    } else if (cmd === 'contato') {
      next.push({ type: 'accent', text: 'Navegando para /contato ...' });
      window.setTimeout(() => onNavigate('/contato'), 220);
    } else {
      next.push({
        type: 'output',
        text: `comando não reconhecido: "${rawCmd.trim()}". Digite "help" para ver as opções.`,
      });
    }

    setLines((prev) => [...prev.slice(-14), ...next]);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runCommand(input);
    setInput('');
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]/85 shadow-xl shadow-black/10 backdrop-blur-md dark:shadow-black/40">
      {/* Terminal titlebar */}
      <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
        </div>
        <div className="font-mono-tech flex items-center gap-1.5 text-[11px] text-[var(--text-subtle)]">
          <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>jose-alberto@portfolio:~</span>
        </div>
        <div className="w-10" aria-hidden="true" />
      </div>

      {/* Terminal output */}
      <div className="font-mono-tech max-h-64 space-y-1.5 overflow-y-auto p-4 text-xs leading-relaxed">
        {lines.map((line, i) => (
          <div key={i} className="break-words">
            {line.type === 'cmd' && (
              <div>
                <span className="text-emerald-500">➜</span>{' '}
                <span className="text-[var(--accent)]">~</span>{' '}
                <span className="text-[var(--text)]">{line.text}</span>
              </div>
            )}
            {line.type === 'output' && (
              <div className="pl-4 text-[var(--text-muted)]">{line.text}</div>
            )}
            {line.type === 'accent' && (
              <div className="pl-4 text-[var(--accent)]">{line.text}</div>
            )}
          </div>
        ))}

        {/* Interactive prompt */}
        <form onSubmit={handleSubmit} className="flex items-center gap-1.5 pt-1">
          <span className="text-emerald-500">➜</span>
          <span className="text-[var(--accent)]">~</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="digite 'help' ou clique abaixo..."
            aria-label="Terminal interativo do portfólio"
            className="w-full bg-transparent text-xs text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:outline-none"
          />
          <span className="animate-cursor inline-block h-3.5 w-1.5 bg-[var(--accent)]" aria-hidden="true" />
        </form>
      </div>

      {/* Quick command pills */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2">
        <span className="font-mono-tech mr-1 text-[10px] uppercase tracking-wider text-[var(--text-subtle)]">
          atalhos:
        </span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => runCommand(cmd)}
            className="font-mono-tech rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
