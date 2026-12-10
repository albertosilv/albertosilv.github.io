import { useState, type FormEvent } from 'react';
import { Check, Copy, Github, Linkedin, Mail, MessageSquare, Send } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { SectionHeading } from './SectionHeading';

type FormStatus = 'idle' | 'submitting' | 'success' | 'fallback';

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<'vaga' | 'projeto' | 'consultoria'>('vaga');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setStatus('submitting');
    const topicLabel =
      topic === 'vaga'
        ? 'Oportunidade profissional'
        : topic === 'projeto'
          ? 'Orçamento / Projeto'
          : 'Consultoria técnica';

    try {
      const response = await fetch(PROFILE.formSubmitEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          _subject: `[Portfólio] ${topicLabel} — ${name}`,
          assunto: topicLabel,
          message,
        }),
      });

      if (!response.ok) throw new Error('Falha no envio');

      setStatus('success');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      // Fallback seguro via mailto caso o serviço externo esteja bloqueado
      const subject = encodeURIComponent(`[Portfólio] ${topicLabel} — ${name}`);
      const body = encodeURIComponent(`Nome: ${name}\nE-mail: ${email}\n\n${message}`);
      window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
      setStatus('fallback');
    }
  }

  return (
    <section id="contato" className="py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading
          index="06"
          title="Vamos conversar?"
          subtitle="Aberto a oportunidades como Desenvolvedor Full Stack e também a conversas sobre projetos sob demanda ou consultoria técnica."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="font-mono-tech text-xs uppercase tracking-wider text-[var(--text-subtle)]">
                Canais diretos
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="flex min-w-0 items-center gap-2.5 text-sm text-[var(--text)] hover:text-[var(--accent)]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span className="truncate">{PROFILE.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copiar endereço de e-mail"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--border)] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent)]"
                >
                  <Linkedin className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>linkedin.com/in/jose-alberto-viana</span>
                </a>

                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent)]"
                >
                  <Github className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>github.com/albertosilv</span>
                </a>

                <a
                  href={PROFILE.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent)]"
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>WhatsApp · {PROFILE.phone}</span>
                </a>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-subtle)]">
              Respondo normalmente no mesmo dia útil. Se preferir enviar detalhes de uma vaga ou
              escopo de projeto, pode usar o formulário ao lado ou mandar um e-mail direto.
            </p>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[var(--text)]">
                    Nome
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[var(--text)]">
                    E-mail
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@empresa.com"
                    className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4">
                <span className="block text-xs font-medium text-[var(--text)]">Assunto</span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'vaga', label: 'Oportunidade / Recrutamento' },
                      { id: 'projeto', label: 'Projeto / Orçamento' },
                      { id: 'consultoria', label: 'Consultoria técnica' },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setTopic(option.id)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        topic === option.id
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="contact-message" className="block text-xs font-medium text-[var(--text)]">
                  Mensagem
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Conte brevemente sobre a vaga, projeto ou necessidade técnica..."
                  className="mt-1.5 w-full resize-y rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--text)] px-4 py-2.5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{status === 'submitting' ? 'Enviando...' : 'Enviar mensagem'}</span>
                </button>

                {status === 'success' && (
                  <p role="status" className="text-xs font-medium text-emerald-500">
                    Mensagem enviada com sucesso. Obrigado pelo contato!
                  </p>
                )}
                {status === 'fallback' && (
                  <p role="status" className="text-xs text-[var(--text-muted)]">
                    Abrimos seu cliente de e-mail para concluir o envio.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
