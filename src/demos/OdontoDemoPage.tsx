import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  FileText,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Stethoscope,
  Users,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoAuthModal, type DemoSession } from './DemoAuthModal';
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
    coverage: 'Particular ou Convênio',
    desc: 'Profilaxia completa com ultrassom, remoção de tártaro, polimento e plano preventivo personalizado.',
    steps: ['Anamnese digital rápida', 'Limpeza com ultrassom sem dor', 'Plano preventivo claro'],
  },
  {
    id: 'implante',
    name: 'Implantes Dentários 3D',
    tag: 'Reabilitação',
    duration: 'Avaliação 45 min',
    coverage: 'Particular (até 12x)',
    desc: 'Planejamento tomográfico guiado por computador para implantes seguros e próteses em porcelana.',
    steps: ['Avaliação óssea e estética', 'Planejamento digital preciso', 'Acompanhamento pós-operatório'],
  },
  {
    id: 'ortodontia',
    name: 'Ortodontia & Alinhadores',
    tag: 'Estética',
    duration: '40 min',
    coverage: 'Particular ou Convênio',
    desc: 'Alinhadores transparentes removíveis e aparelhos autoligados com previsão do resultado.',
    steps: ['Escaneamento do sorriso', 'Previsão de tempo de tratamento', 'Manutenções ágeis'],
  },
  {
    id: 'clareamento',
    name: 'Clareamento Dental a Laser',
    tag: 'Estética',
    duration: '50 min',
    coverage: 'Particular (até 6x)',
    desc: 'Protocolo seguro em consultório com dessensibilizante e resultado natural desde a 1ª sessão.',
    steps: ['Registro de tonalidade inicial', 'Aplicação protegida a laser', 'Orientações de manutenção'],
  },
  {
    id: 'lentes',
    name: 'Lentes de Contato Dental',
    tag: 'Estética',
    duration: 'Planejamento 1h',
    coverage: 'Particular (até 12x)',
    desc: 'Facetas ultrafinas em porcelana para harmonizar formato, cor e proporção do sorriso.',
    steps: ['Mockup (teste do sorriso)', 'Confecção artesanal em porcelana', 'Cimentação definitiva'],
  },
  {
    id: 'urgencia',
    name: 'Encaixe Prioritário / Dor de Dente',
    tag: 'Prioritário',
    duration: 'Atendimento imediato',
    coverage: 'Particular ou Convênio',
    desc: 'Alívio rápido para dor aguda, dente quebrado, inchaço ou queda de restauração e coroa.',
    steps: ['Triagem prioritária', 'Encaixe no mesmo dia', 'Resolução rápida da dor'],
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
    q: 'Como funciona o agendamento online pelo sistema?',
    a: 'Você escolhe o tratamento, convênio, dia e horário livre, entra na sua conta de paciente e o horário fica reservado automaticamente na agenda da clínica.',
  },
  {
    q: 'Vocês atendem urgência odontológica sem precisar agendar antes?',
    a: 'Sim. Para dor aguda ou trauma, você pode acionar o botão vermelho de Plantão 24h direto no topo sem precisar fazer login.',
  },
  {
    q: 'A primeira avaliação já inclui o plano de tratamento?',
    a: 'Sim, seu plano fica registrado no Portal do Paciente com todas as etapas e valores transparentes.',
  },
];

type AppointmentStatus = 'aguardando' | 'confirmada' | 'em_atendimento' | 'concluida' | 'cancelada';

interface DentalAppointment {
  id: string;
  protocol: string;
  patient: string;
  treatment: string;
  isUrgent: boolean;
  insurance: string;
  day: string;
  time: string;
  status: AppointmentStatus;
}

const SEED_APPOINTMENTS: DentalAppointment[] = [
  {
    id: 'od-1',
    protocol: '#OD-2041',
    patient: 'Lucas Andrade',
    treatment: 'Avaliação & Limpeza Ultrassônica',
    isUrgent: false,
    insurance: 'Unimed Odonto',
    day: 'Hoje',
    time: '09:30',
    status: 'confirmada',
  },
  {
    id: 'od-2',
    protocol: '#OD-2042',
    patient: 'Mariana Souza',
    treatment: 'Encaixe Prioritário / Dor de Dente',
    isUrgent: true,
    insurance: 'Particular',
    day: 'Hoje',
    time: '11:00',
    status: 'aguardando',
  },
  {
    id: 'od-3',
    protocol: '#OD-2043',
    patient: 'Carlos Eduardo',
    treatment: 'Clareamento Dental a Laser',
    isUrgent: false,
    insurance: 'Particular',
    day: 'Hoje',
    time: '15:30',
    status: 'concluida',
  },
];

const STORAGE_KEY = 'demo-odonto-appointments-v2';

const STATUS_STYLE: Record<AppointmentStatus, { label: string; cls: string }> = {
  aguardando: { label: 'Aguardando', cls: 'bg-amber-100 text-amber-800' },
  confirmada: { label: 'Confirmada', cls: 'bg-sky-100 text-sky-800' },
  em_atendimento: { label: 'Em atendimento', cls: 'bg-violet-100 text-violet-800' },
  concluida: { label: 'Concluída', cls: 'bg-emerald-100 text-emerald-800' },
  cancelada: { label: 'Cancelada', cls: 'bg-rose-100 text-rose-800' },
};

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

  const nextDays = useMemo(getNextDays, []);
  const [selectedTreatment, setSelectedTreatment] = useState(TREATMENTS[0].id);
  const [activeExplorer, setActiveExplorer] = useState(TREATMENTS[0].id);
  const [insurance, setInsurance] = useState('Particular');
  const [selectedDay, setSelectedDay] = useState(nextDays[0]);
  const [selectedTime, setSelectedTime] = useState('14:00');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingBook, setPendingBook] = useState(false);
  const [session, setSession] = useState<DemoSession | null>(null);
  const [activeView, setActiveView] = useState<'public' | 'portal'>('public');
  const [toast, setToast] = useState<string | null>(null);

  const [appointments, setAppointments] = useState<DentalAppointment[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DentalAppointment[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return SEED_APPOINTMENTS;
    } catch {
      return SEED_APPOINTMENTS;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch {
      // ignore
    }
  }, [appointments]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  const treatmentObj = TREATMENTS.find((t) => t.id === selectedTreatment) ?? TREATMENTS[0];
  const explorerObj = TREATMENTS.find((t) => t.id === activeExplorer) ?? TREATMENTS[0];

  // Block slots already booked for this day
  const busySlots = useMemo(() => {
    const taken = new Set<string>();
    for (const a of appointments) {
      if (
        a.status !== 'cancelada' &&
        (a.day === selectedDay || (selectedDay.startsWith('Hoje') && a.day === 'Hoje'))
      ) {
        taken.add(a.time);
      }
    }
    return taken;
  }, [appointments, selectedDay]);

  const urgencyUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá ${client.nome}! Preciso de atendimento de URGÊNCIA odontológica agora.`,
  );

  function executeBooking(userSession: DemoSession) {
    if (busySlots.has(selectedTime)) {
      showToast('Este horário já está ocupado. Selecione outro horário livre.');
      return;
    }
    const protocol = `#OD-${Math.floor(2100 + Math.random() * 7800)}`;
    const entry: DentalAppointment = {
      id: `${Date.now()}`,
      protocol,
      patient: userSession.role === 'client' ? 'Lucas Andrade' : userSession.name,
      treatment: treatmentObj.name,
      isUrgent: treatmentObj.id === 'urgencia',
      insurance,
      day: selectedDay,
      time: selectedTime,
      status: 'confirmada',
    };
    setAppointments((prev) => [entry, ...prev]);
    setActiveView('portal');
    showToast(`Consulta ${protocol} agendada no sistema para ${selectedDay} às ${selectedTime}!`);
  }

  function handleBookClick() {
    if (!session) {
      setPendingBook(true);
      setAuthModalOpen(true);
      return;
    }
    executeBooking(session);
  }

  function handleLogin(next: DemoSession) {
    setSession(next);
    if (pendingBook && next.role === 'client') {
      setPendingBook(false);
      executeBooking(next);
      return;
    }
    setPendingBook(false);
    setActiveView('portal');
  }

  function updateStatus(id: string, status: AppointmentStatus) {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  function selectAndScrollTop(treatmentId: string) {
    setSelectedTreatment(treatmentId);
    setActiveView('public');
    setTimeout(() => scrollToSection('hero-agendar'), 50);
  }

  const adminStats = useMemo(
    () => ({
      total: appointments.length,
      urgent: appointments.filter((a) => a.isUrgent && a.status !== 'cancelada').length,
      confirmed: appointments.filter((a) => a.status === 'confirmada' || a.status === 'concluida').length,
      particular: appointments.filter((a) => a.insurance === 'Particular').length,
    }),
    [appointments],
  );

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {toast && (
        <div className="fixed top-20 right-4 z-[90] flex max-w-sm items-center gap-2.5 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* FLOATING DETACHED PILL NAVBAR */}
      <div className="sticky top-3 z-40 px-4 pt-3">
        <header className="mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border border-sky-200/80 bg-white/95 px-4 shadow-lg shadow-sky-950/5 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-white">
              <Stethoscope className="h-4 w-4" />
            </span>
            <span className="truncate text-sm font-bold tracking-tight text-slate-900">
              {client.nome}
            </span>
          </button>

          {activeView === 'public' && (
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
          )}

          <div className="flex items-center gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3.5 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-200"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>
                    {activeView === 'portal'
                      ? 'Site'
                      : session.role === 'admin'
                        ? 'Admin Clínica'
                        : 'Portal Paciente'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="rounded-full border border-slate-200 p-1.5 text-slate-500 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-sky-500 hover:text-sky-700"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            <a
              href={urgencyUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 sm:inline-flex"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
              <span>Plantão 24h</span>
            </a>
          </div>
        </header>
      </div>

      {/* PORTAL VIEW */}
      {session && activeView === 'portal' ? (
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          {session.role === 'admin' ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <span className="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-800">
                    PAINEL RECEPÇÃO &amp; GESTÃO · {session.email}
                  </span>
                  <h1 className="mt-2 text-2xl font-bold text-slate-950">
                    Agenda Clínica — {client.nome}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('public')}
                  className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:border-sky-500"
                >
                  ← Voltar ao Site
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { icon: CalendarCheck, label: 'Consultas na Agenda', val: adminStats.total, cls: 'text-sky-700' },
                  { icon: AlertCircle, label: 'Urgências', val: adminStats.urgent, cls: 'text-rose-600' },
                  { icon: CheckCircle2, label: 'Confirmadas', val: adminStats.confirmed, cls: 'text-emerald-600' },
                  { icon: Users, label: 'Particulares', val: adminStats.particular, cls: 'text-slate-900' },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{kpi.label}</span>
                      <kpi.icon className={`h-4 w-4 ${kpi.cls}`} />
                    </div>
                    <div className={`mt-2 text-2xl font-bold ${kpi.cls}`}>{kpi.val}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-sm font-bold text-slate-900">
                    Agenda Integrada ({appointments.length})
                  </h2>
                  <span className="text-xs text-slate-500">
                    Agendamentos feitos por pacientes logados entram aqui automaticamente
                  </span>
                </div>
                <div className="mt-3 divide-y divide-slate-100">
                  {appointments.map((a) => (
                    <div
                      key={a.id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tech text-xs font-bold text-sky-700">{a.protocol}</span>
                          <span className="text-sm font-bold text-slate-900">{a.patient}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_STYLE[a.status].cls}`}
                          >
                            {STATUS_STYLE[a.status].label}
                          </span>
                          {a.isUrgent && (
                            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              URGENTE
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-slate-600">{a.treatment}</div>
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          {a.day} às {a.time} · {a.insurance}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateStatus(a.id, 'confirmada')}
                          className="rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-sky-600 hover:text-white"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(a.id, 'em_atendimento')}
                          className="rounded-full bg-violet-50 px-3 py-1.5 text-[11px] font-bold text-violet-700 hover:bg-violet-600 hover:text-white"
                        >
                          Chamar
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(a.id, 'concluida')}
                          className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                        >
                          Concluir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <span className="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-800">
                    PORTAL DO PACIENTE · {session.email}
                  </span>
                  <h1 className="mt-2 text-2xl font-bold text-slate-950">Olá, Lucas Andrade</h1>
                </div>
                <button
                  type="button"
                  onClick={() => selectAndScrollTop('avaliacao')}
                  className="rounded-full bg-sky-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-700"
                >
                  + Agendar Nova Consulta
                </button>
              </div>

              <div className="rounded-3xl border border-sky-200 bg-sky-50/50 p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-800">
                  <FileText className="h-4 w-4" />
                  <span>Plano de Tratamento em Andamento</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    { step: 'Etapa 1', name: 'Avaliação & Profilaxia', done: true },
                    { step: 'Etapa 2', name: 'Clareamento Sessão 1', done: true },
                    { step: 'Etapa 3', name: 'Revisão & Manutenção', done: false },
                  ].map((s) => (
                    <div key={s.step} className="rounded-2xl bg-white p-4 shadow-sm">
                      <div className="text-[11px] font-bold text-sky-600">{s.step}</div>
                      <div className="mt-1 text-sm font-bold text-slate-900">{s.name}</div>
                      <div className={`mt-1 text-xs font-semibold ${s.done ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {s.done ? '✓ Concluída' : '• Próxima etapa'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-bold text-slate-900">Minhas Consultas Agendadas</h2>
                <div className="mt-3 divide-y divide-slate-100">
                  {appointments.map((a) => (
                    <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech font-bold text-sky-700">{a.protocol}</span>
                          <span className="font-bold text-slate-900">{a.treatment}</span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_STYLE[a.status].cls}`}>
                            {STATUS_STYLE[a.status].label}
                          </span>
                        </div>
                        <div className="mt-0.5 text-slate-500">
                          {a.day} às {a.time} · {a.insurance}
                        </div>
                      </div>
                      {a.status !== 'cancelada' && a.status !== 'concluida' && (
                        <button
                          type="button"
                          onClick={() => updateStatus(a.id, 'cancelada')}
                          className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-semibold text-slate-600 hover:border-rose-400 hover:text-rose-600"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      ) : (
        <>
          {/* HERO WITH IN-SYSTEM BOOKING BOX */}
          <section
            id="hero-agendar"
            className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-20"
          >
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6 lg:pt-4">
                <div className="inline-flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>
                    {client.nota} no Google ({client.aval} avaliações) · {client.bairro}
                  </span>
                </div>

                <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.08]">
                  Precisão clínica e agenda online integrada para o seu sorriso.
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Reserve sua consulta direto na agenda da <strong>{client.nome}</strong> ao lado e
                  acompanhe seu plano de tratamento pelo Portal do Paciente.
                </p>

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
                    <div className="text-[11px] text-slate-500">Plantão</div>
                  </div>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
                  <img
                    src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80"
                    alt="Consultório odontológico moderno"
                    className="h-48 w-full object-cover"
                  />
                </div>
              </div>

              <div className="rounded-3xl border border-sky-200 bg-[#F0F9FF]/60 p-5 shadow-xl shadow-sky-950/5 sm:p-7 lg:col-span-6">
                <div className="flex items-center justify-between border-b border-sky-200/70 pb-4">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
                      Agenda Online Integrada
                    </div>
                    <div className="text-base font-bold text-slate-900">
                      Agende direto no sistema da clínica
                    </div>
                  </div>
                  <CalendarCheck className="h-5 w-5 text-sky-600" />
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Tratamento</label>
                    <select
                      value={selectedTreatment}
                      onChange={(e) => setSelectedTreatment(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-sky-500"
                    >
                      {TREATMENTS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.duration})
                        </option>
                      ))}
                    </select>
                    <div className="mt-1 text-[11px] text-sky-700">
                      Modalidade: {treatmentObj.coverage}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600">Convênio ou Particular</label>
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
                    <label className="text-xs font-semibold text-slate-600">Dia</label>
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
                    <label className="text-xs font-semibold text-slate-600">
                      Horários Disponíveis (bloqueio em tempo real)
                    </label>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {TIME_SLOTS.map((slot) => {
                        const isBusy = busySlots.has(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBusy}
                            onClick={() => setSelectedTime(slot)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                              isBusy
                                ? 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400 line-through'
                                : selectedTime === slot
                                  ? 'bg-slate-900 text-white'
                                  : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-400'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {!session && (
                    <div className="flex items-start gap-2 rounded-xl bg-white/90 p-3 text-[11px] text-slate-600 ring-1 ring-sky-200/80">
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                      <span>
                        O agendamento exige login do paciente para gerar protocolo e liberar o
                        acompanhamento no portal (1 clique no modo demo).
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleBookClick}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition hover:bg-sky-700"
                  >
                    {!session ? <Lock className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                    <span>
                      {session ? 'Confirmar Consulta no Sistema' : 'Entrar e Confirmar Consulta'}
                    </span>
                  </button>

                  <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-sky-600" />
                      Prontuário digital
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

          {/* MASTER-DETAIL SPECIALTY EXPLORER */}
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
                            {t.duration} · {t.coverage}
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

                <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                      <Clock className="h-3.5 w-3.5" />
                      <span>
                        {explorerObj.duration} · {explorerObj.coverage}
                      </span>
                    </div>
                    <h3 className="mt-4 text-2xl font-bold text-slate-950">{explorerObj.name}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {explorerObj.desc}
                    </p>

                    <div className="mt-6 border-t border-slate-100 pt-6">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Etapas do protocolo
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
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* TEAM */}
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
                  `Olá, ${client.nome}! Tenho uma dúvida sobre convênios e atendimentos.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white"
              >
                <MessageCircle className="h-4 w-4 text-sky-400" />
                <span>Dúvidas? Falar com a Recepção</span>
              </a>
            </div>
          </footer>
        </>
      )}

      <DemoAuthModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingBook(false);
        }}
        onLogin={handleLogin}
        businessName={client.nome}
        clientLabel="Paciente"
        adminLabel="Admin Clínica"
        theme="sky"
      />
    </div>
  );
}
