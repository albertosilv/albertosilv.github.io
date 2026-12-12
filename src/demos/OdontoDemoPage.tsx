import { useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Stethoscope,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface OdontoDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const TREATMENTS = [
  {
    id: 'avaliacao',
    name: 'Avaliação & Limpeza Ultrassônica',
    tag: 'Prevenção',
    duration: '40 min',
    desc: 'Profilaxia completa com ultrassom, remoção de tártaro, polimento e plano preventivo personalizado.',
    steps: ['Anamnese digital rápida', 'Limpeza com ultrassom sem dor', 'Plano preventivo claro'],
  },
  {
    id: 'implante',
    name: 'Implantes Dentários 3D',
    tag: 'Reabilitação',
    duration: 'Avaliação 45 min',
    desc: 'Planejamento tomográfico guiado por computador para implantes seguros e próteses em porcelana.',
    steps: ['Avaliação óssea e estética', 'Planejamento digital preciso', 'Acompanhamento pós-operatório'],
  },
  {
    id: 'ortodontia',
    name: 'Ortodontia & Alinhadores',
    tag: 'Estética',
    duration: '40 min',
    desc: 'Alinhadores transparentes removíveis e aparelhos autoligados com previsão do resultado.',
    steps: ['Escaneamento do sorriso', 'Previsão de tempo de tratamento', 'Manutenções ágeis'],
  },
  {
    id: 'clareamento',
    name: 'Clareamento Dental a Laser',
    tag: 'Estética',
    duration: '50 min',
    desc: 'Protocolo seguro em consultório com dessensibilizante e resultado natural desde a 1ª sessão.',
    steps: ['Registro de tonalidade inicial', 'Aplicação protegida a laser', 'Orientações de manutenção'],
  },
  {
    id: 'lentes',
    name: 'Lentes de Contato Dental',
    tag: 'Estética',
    duration: 'Planejamento 1h',
    desc: 'Facetas ultrafinas em porcelana para harmonizar formato, cor e proporção do sorriso.',
    steps: ['Mockup (teste do sorriso)', 'Confecção artesanal em porcelana', 'Cimentação definitiva'],
  },
  {
    id: 'urgencia',
    name: 'Urgência / Dor de Dente 24h',
    tag: 'Prioritário',
    duration: 'Atendimento imediato',
    desc: 'Alívio rápido para dor aguda, dente quebrado, inchaço ou queda de restauração e coroa.',
    steps: ['Triagem imediata no WhatsApp', 'Encaixe prioritário no dia', 'Resolução rápida da dor'],
  },
];

const INSURANCES = [
  'Particular',
  'Unimed Odonto',
  'Amil Dental',
  'Bradesco Dental',
  'SulAmérica Odonto',
  'OdontoPrev',
];

const TIME_SLOTS = ['08:00', '09:30', '11:00', '14:00', '15:30', '17:00', '18:30'];

const TEAM = [
  { initials: 'RN', name: 'Dr. Rafael Nóbrega', cro: 'CRO-PB 6412', role: 'Implantodontia e Prótese', spec: 'implante' },
  { initials: 'CM', name: 'Dra. Camila Medeiros', cro: 'CRO-PB 7198', role: 'Estética Dental e Lentes', spec: 'lentes' },
  { initials: 'BA', name: 'Dra. Beatriz Almeida', cro: 'CRO-PB 7845', role: 'Ortodontia e Alinhadores', spec: 'ortodontia' },
];

const FAQS = [
  {
    q: 'Vocês atendem urgência odontológica no mesmo dia?',
    a: 'Sim. Reservamos janelas prioritárias todos os dias para dor aguda, dente quebrado ou desconforto repentino.',
  },
  {
    q: 'Como funciona o parcelamento e os convênios?',
    a: 'Aceitamos Pix, cartões em até 12x conforme o plano de tratamento e os principais convênios odontológicos.',
  },
  {
    q: 'A primeira avaliação já inclui o orçamento?',
    a: 'Sim, você sai da avaliação com o diagnóstico claro, opções de tratamento e valores transparentes.',
  },
];

function getNextDays(): string[] {
  const fmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  const now = new Date();
  return Array.from({ length: 4 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    return i === 0 ? `Hoje (${fmt.format(d)})` : fmt.format(d);
  });
}

export function OdontoDemoPage({ params, onNavigate }: OdontoDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Clínica OdontoVida Campina',
    bairro: 'Estação Velha',
    nota: '4.9',
    aval: '1.459',
    tel: '83987572028',
    endereco: 'Estação Velha, Campina Grande - PB',
  });

  const nextDays = getNextDays();
  const [selectedTreatment, setSelectedTreatment] = useState(TREATMENTS[0].id);
  const [activeExplorer, setActiveExplorer] = useState(TREATMENTS[0].id);
  const [insurance, setInsurance] = useState('Particular');
  const [selectedDay, setSelectedDay] = useState(nextDays[0]);
  const [selectedTime, setSelectedTime] = useState('09:30');
  const [patientName, setPatientName] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const treatmentObj = TREATMENTS.find((t) => t.id === selectedTreatment) ?? TREATMENTS[0];
  const explorerObj = TREATMENTS.find((t) => t.id === activeExplorer) ?? TREATMENTS[0];

  const bookingMessage = `Olá, equipe da ${client.nome}! Pré-agendamento pelo site:\n\n• Paciente: ${patientName || 'Não informado'}\n• Tratamento: ${treatmentObj.name}\n• Modalidade: ${insurance}\n• Dia/Hora: ${selectedDay} às ${selectedTime}\n\nPodemos confirmar?`;

  const urgencyUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá ${client.nome}! Preciso de atendimento de URGÊNCIA odontológica hoje. Há encaixe disponível?`,
  );

  function selectAndScrollTop(treatmentId: string) {
    setSelectedTreatment(treatmentId);
    setConfirmed(false);
    scrollToSection('hero-agendar');
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* FLOATING DETACHED PILL NAVBAR (Swiss Clinical Style) */}
      <div className="sticky top-3 z-40 px-4 pt-3">
        <header className="mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border border-sky-200/80 bg-white/95 px-4 shadow-lg shadow-sky-950/5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-white">
              <Stethoscope className="h-4 w-4" />
            </span>
            <span className="truncate text-sm font-bold tracking-tight text-slate-900">
              {client.nome}
            </span>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            {[
              ['especialidades', 'Especialidades'],
              ['equipe', 'Corpo Clínico'],
              ['duvidas', 'Dúvidas'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-sky-50 hover:text-sky-700"
              >
                {label}
              </button>
            ))}
          </nav>

          <a
            href={urgencyUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            <span>Plantão 24h</span>
          </a>
        </header>
      </div>

      {/* HERO WITH EMBEDDED INSTANT BOOKING ABOVE THE FOLD */}
      <section
        id="hero-agendar"
        className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-20"
      >
        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* Left: Clean Swiss Medical Typography */}
          <div className="lg:col-span-6 lg:pt-4">
            <div className="inline-flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>
                {client.nota} no Google ({client.aval} avaliações) · {client.bairro}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.08]">
              Precisão clínica e cuidado humano para o seu sorriso.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Agende sua consulta na <strong>{client.nome}</strong> em menos de 30 segundos ao lado.
              Atendimento particular, convênios e encaixe prioritário para dor de dente.
            </p>

            {/* Clean Swiss Metric Strip */}
            <div className="mt-8 grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-slate-50/70 py-4 text-center">
              <div className="px-2">
                <div className="text-lg font-bold text-sky-700 sm:text-xl">{client.nota}★</div>
                <div className="text-[11px] text-slate-500">{client.aval} aval.</div>
              </div>
              <div className="px-2">
                <div className="text-lg font-bold text-slate-900 sm:text-xl">12x</div>
                <div className="text-[11px] text-slate-500">Sem juros*</div>
              </div>
              <div className="px-2">
                <div className="text-lg font-bold text-rose-600 sm:text-xl">24h</div>
                <div className="text-[11px] text-slate-500">Urgências</div>
              </div>
            </div>

            {/* Subtle clinic photo */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
              <img
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80"
                alt="Consultório odontológico moderno"
                className="h-48 w-full object-cover"
              />
            </div>
          </div>

          {/* Right: Embedded Quick-Triage Booking Box */}
          <div className="rounded-3xl border border-sky-200 bg-[#F0F9FF]/60 p-5 shadow-xl shadow-sky-950/5 sm:p-7 lg:col-span-6">
            <div className="flex items-center justify-between border-b border-sky-200/70 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
                  Agendamento Rápido
                </div>
                <div className="text-base font-bold text-slate-900">
                  Reserve seu horário agora
                </div>
              </div>
              <CalendarCheck className="h-5 w-5 text-sky-600" />
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600">Tratamento</label>
                <select
                  value={selectedTreatment}
                  onChange={(e) => {
                    setSelectedTreatment(e.target.value);
                    setConfirmed(false);
                  }}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-sky-500"
                >
                  {TREATMENTS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.duration})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Convênio</label>
                  <select
                    value={insurance}
                    onChange={(e) => setInsurance(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500"
                  >
                    {INSURANCES.map((ins) => (
                      <option key={ins} value={ins}>
                        {ins}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Seu Nome</label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Ex: Ana Paula"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Dia preferido</label>
                <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {nextDays.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDay(d)}
                      className={`rounded-xl py-2 text-xs font-semibold transition ${
                        selectedDay === d
                          ? 'bg-sky-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-400'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Horário</label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        selectedTime === slot
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-400'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {confirmed && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Pré-agendamento pronto! Envie no WhatsApp para confirmar na recepção.</span>
                </div>
              )}

              <a
                href={buildWhatsAppUrl(client.telDigits, bookingMessage)}
                target="_blank"
                rel="noreferrer"
                onClick={() => setConfirmed(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition hover:bg-sky-700"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Confirmar Horário no WhatsApp</span>
              </a>

              <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-sky-600" />
                  Biossegurança total
                </span>
                <span className="inline-flex items-center gap-1">
                  <CreditCard className="h-3.5 w-3.5 text-sky-600" />
                  Pix, Cartão &amp; Convênios
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE MASTER-DETAIL SPECIALTY EXPLORER */}
      <section id="especialidades" className="border-y border-slate-200 bg-slate-50/70 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-700">
              Especialidades Clínicas
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-950 sm:text-3xl">
              Explore cada tratamento em detalhes
            </h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Left Vertical Tabs */}
            <div className="space-y-2 lg:col-span-5">
              {TREATMENTS.map((t) => {
                const active = activeExplorer === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveExplorer(t.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white shadow-md'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold">{t.name}</div>
                      <div className={`text-xs ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                        {t.duration}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        active ? 'bg-white/20 text-white' : 'bg-sky-50 text-sky-700'
                      }`}
                    >
                      {t.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Detail Panel */}
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{explorerObj.duration}</span>
                </div>
                <h3 className="mt-4 text-2xl font-bold text-slate-950">{explorerObj.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {explorerObj.desc}
                </p>

                <div className="mt-6 border-t border-slate-100 pt-6">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Como funciona na {client.nome}
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {explorerObj.steps.map((st, idx) => (
                      <div key={st} className="rounded-2xl bg-slate-50 p-3.5">
                        <div className="text-xs font-bold text-sky-600">0{idx + 1}</div>
                        <div className="mt-1 text-xs font-semibold text-slate-800">{st}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => selectAndScrollTop(explorerObj.id)}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-xs font-bold text-white transition hover:bg-sky-700"
                >
                  <CalendarCheck className="h-4 w-4" />
                  <span>Agendar {explorerObj.name}</span>
                </button>
                {explorerObj.id === 'urgencia' && (
                  <a
                    href={urgencyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-3 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    <AlertCircle className="h-4 w-4" />
                    <span>Chamar Plantão Agora</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HORIZONTAL DOCTOR CARDS */}
      <section id="equipe" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-950">Corpo Clínico</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {TEAM.map((doc) => (
            <div
              key={doc.cro}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sm font-bold text-sky-800">
                  {doc.initials}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{doc.name}</div>
                  <div className="text-[11px] font-semibold text-sky-700">{doc.cro}</div>
                  <div className="text-xs text-slate-500">{doc.role}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => selectAndScrollTop(doc.spec)}
                className="shrink-0 rounded-full border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:border-sky-500 hover:text-sky-700"
              >
                Agendar
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="duvidas" className="border-t border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-950">Dúvidas Frequentes</h2>
          <div className="mt-6 space-y-2.5">
            {FAQS.map((f, idx) => {
              const open = openFaq === idx;
              return (
                <div key={f.q} className="rounded-2xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-sky-600 transition ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-slate-100 px-5 py-3.5 text-sm text-slate-600">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 py-10 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="text-base font-bold text-white">{client.nome}</div>
            <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-sky-400" />
                {client.endereco}
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-sky-400" />
                {client.telFormatted}
              </span>
            </div>
          </div>

          <a
            href={buildWhatsAppUrl(
              client.telDigits,
              `Olá, ${client.nome}! Gostaria de agendar uma avaliação odontológica.`,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-sky-500"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Falar com a Recepção</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
