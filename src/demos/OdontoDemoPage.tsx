import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  FileText,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Sparkles,
  Star,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoAuthModal, type DemoSession } from './DemoAuthModal';
import { DemoChatPanel, type ChatMessage } from './DemoChatPanel';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface OdontoDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const DENTISTS = [
  { id: 'camila', name: 'Dra. Camila Medeiros', cro: 'CRO-PB 7198', role: 'Clínica Geral & Estética', initials: 'CM' },
  { id: 'rafael', name: 'Dr. Rafael Nóbrega', cro: 'CRO-PB 6412', role: 'Implantodontia & Prótese', initials: 'RN' },
  { id: 'beatriz', name: 'Dra. Beatriz Almeida', cro: 'CRO-PB 7845', role: 'Ortodontia & Alinhadores', initials: 'BA' },
];

const TREATMENTS = [
  { id: 'avaliacao', name: 'Avaliação & Limpeza', duration: '40 min', price: 180, desc: 'Profilaxia com ultrassom e plano preventivo completo.', dentistId: 'camila' },
  { id: 'clareamento', name: 'Clareamento a Laser', duration: '50 min', price: 850, desc: 'Protocolo seguro em consultório sem sensibilidade.', dentistId: 'camila' },
  { id: 'implante', name: 'Implantes Dentários 3D', duration: '45 min', price: 2400, desc: 'Planejamento digital e próteses em porcelana.', dentistId: 'rafael' },
  { id: 'ortodontia', name: 'Alinhadores Transparentes', duration: '40 min', price: 1600, desc: 'Ortodontia discreta com previsão do resultado.', dentistId: 'beatriz' },
];

const INSURANCES = ['Particular', 'Unimed Odonto', 'Amil Dental', 'Bradesco Dental', 'SulAmérica'];
const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

const UPPER_TEETH = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_TEETH = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

type ToothCondition = 'saudavel' | 'carie' | 'canal' | 'implante' | 'concluido';

const TOOTH_META: Record<ToothCondition, { label: string; pill: string; dot: string; price: number; procedure: string }> = {
  saudavel: { label: 'Saudável', pill: 'border-slate-200 bg-white text-slate-700', dot: 'bg-slate-300', price: 0, procedure: '' },
  carie: { label: 'Restauração', pill: 'border-amber-400 bg-amber-50 text-amber-900', dot: 'bg-amber-500', price: 290, procedure: 'Restauração em Resina' },
  canal: { label: 'Canal', pill: 'border-rose-400 bg-rose-50 text-rose-900', dot: 'bg-rose-500', price: 780, procedure: 'Tratamento de Canal' },
  implante: { label: 'Implante', pill: 'border-sky-400 bg-sky-50 text-sky-900', dot: 'bg-sky-500', price: 2400, procedure: 'Implante + Coroa' },
  concluido: { label: 'Concluído', pill: 'border-teal-500 bg-teal-50 text-teal-900', dot: 'bg-teal-500', price: 0, procedure: '' },
};

type ApptStatus = 'aguardando' | 'confirmada' | 'em_atendimento' | 'concluida' | 'cancelada';

interface DentalAppt {
  id: string;
  protocol: string;
  patient: string;
  dentistId: string;
  treatment: string;
  insurance: string;
  time: string;
  price: number;
  status: ApptStatus;
}

const SEED_APPTS: DentalAppt[] = [
  { id: 'o1', protocol: '#OD-4102', patient: 'Lucas Andrade', dentistId: 'camila', treatment: 'Avaliação & Limpeza', insurance: 'Unimed Odonto', time: '09:00', price: 180, status: 'confirmada' },
  { id: 'o2', protocol: '#OD-4103', patient: 'Mariana Costa', dentistId: 'rafael', treatment: 'Implantes Dentários 3D', insurance: 'Particular', time: '10:00', price: 2400, status: 'em_atendimento' },
  { id: 'o3', protocol: '#OD-4104', patient: 'Fernando Lima', dentistId: 'beatriz', treatment: 'Alinhadores Transparentes', insurance: 'Particular', time: '14:00', price: 1600, status: 'aguardando' },
];

const SEED_CHAT: ChatMessage[] = [
  { id: 'oc-1', sender: 'admin', author: 'Recepção', text: 'Olá, Lucas! Seu plano de tratamento já está disponível na aba Tratamento. Qualquer dúvida, é só chamar por aqui.', time: '09:15' },
  { id: 'oc-2', sender: 'client', author: 'Lucas Andrade', text: 'Obrigado! Consigo parcelar a restauração junto com o implante?', time: '09:22' },
];

const STATUS_BADGE: Record<ApptStatus, { label: string; cls: string }> = {
  aguardando: { label: 'Aguardando', cls: 'bg-amber-100 text-amber-800' },
  confirmada: { label: 'Confirmada', cls: 'bg-sky-100 text-sky-800' },
  em_atendimento: { label: 'Na Cadeira', cls: 'bg-violet-100 text-violet-800' },
  concluida: { label: 'Concluída', cls: 'bg-teal-100 text-teal-800' },
  cancelada: { label: 'Cancelada', cls: 'bg-rose-100 text-rose-800' },
};

const STORAGE_KEY = 'demo-odonto-saas-v4';
const CHAT_KEY = 'demo-odonto-chat-v2';

export function OdontoDemoPage({ params, onNavigate }: OdontoDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'OdontoVida Clínica',
    bairro: 'Estação Velha',
    nota: '4.9',
    aval: '1.459',
    tel: '83987572028',
    endereco: 'Estação Velha, Campina Grande - PB',
  });

  const [session, setSession] = useState<DemoSession | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeView, setActiveView] = useState<'public' | 'portal'>('public');
  const [adminTab, setAdminTab] = useState<'agenda' | 'odontograma' | 'prontuario' | 'chat' | 'financeiro'>('agenda');
  const [patientTab, setPatientTab] = useState<'consultas' | 'plano' | 'chat'>('consultas');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [pendingBook, setPendingBook] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [selTreatment, setSelTreatment] = useState(TREATMENTS[0].id);
  const [selDentist, setSelDentist] = useState(DENTISTS[0].id);
  const [selInsurance, setSelInsurance] = useState('Particular');
  const [selTime, setSelTime] = useState('11:00');

  const [teeth, setTeeth] = useState<Record<number, ToothCondition>>({
    16: 'carie',
    21: 'concluido',
    36: 'canal',
    46: 'implante',
  });
  const [selectedTooth, setSelectedTooth] = useState<number>(16);
  const [budgetApproved, setBudgetApproved] = useState(false);

  const [ehrNotes, setEhrNotes] = useState([
    { date: '10/12/2026', author: 'Dra. Camila Medeiros', text: 'Profilaxia concluída sem sensibilidade. Indicada restauração preventiva no dente 16.' },
  ]);
  const [newNote, setNewNote] = useState('');

  const [unreadAdmin, setUnreadAdmin] = useState(1);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = window.localStorage.getItem(CHAT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return SEED_CHAT;
    } catch {
      return SEED_CHAT;
    }
  });

  const [appts, setAppts] = useState<DentalAppt[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DentalAppt[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return SEED_APPTS;
    } catch {
      return SEED_APPTS;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appts));
    } catch {
      // ignore
    }
  }, [appts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAT_KEY, JSON.stringify(chatMessages));
    } catch {
      // ignore
    }
  }, [chatMessages]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  const treatmentObj = TREATMENTS.find((t) => t.id === selTreatment) ?? TREATMENTS[0];

  const busySlotsForDentist = useMemo(() => {
    const taken = new Set<string>();
    for (const a of appts) {
      if (a.status !== 'cancelada' && a.dentistId === selDentist) taken.add(a.time);
    }
    return taken;
  }, [appts, selDentist]);

  const odontogramaBudget = useMemo(() => {
    const items: { tooth: number; procedure: string; price: number }[] = [];
    for (const [toothStr, cond] of Object.entries(teeth)) {
      const meta = TOOTH_META[cond];
      if (meta.price > 0) {
        items.push({ tooth: Number(toothStr), procedure: meta.procedure, price: meta.price });
      }
    }
    return { items, total: items.reduce((acc, i) => acc + i.price, 0) };
  }, [teeth]);

  function handleSendChat(sender: 'client' | 'admin', text: string) {
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setChatMessages((prev) => [
      ...prev,
      { id: `oc-${Date.now()}`, sender, author: sender === 'admin' ? 'Recepção / Dentista' : 'Lucas Andrade', text, time },
    ]);
    if (sender === 'client') setUnreadAdmin((n) => n + 1);
  }

  function executeBooking(userSession: DemoSession) {
    if (busySlotsForDentist.has(selTime)) {
      notify('Horário já ocupado para este profissional. Escolha outro.');
      return;
    }
    const protocol = `#OD-${Math.floor(4200 + Math.random() * 5500)}`;
    setAppts((prev) => [
      {
        id: `${Date.now()}`,
        protocol,
        patient: userSession.role === 'client' ? 'Lucas Andrade' : userSession.name,
        dentistId: selDentist,
        treatment: treatmentObj.name,
        insurance: selInsurance,
        time: selTime,
        price: treatmentObj.price,
        status: 'confirmada',
      },
      ...prev,
    ]);
    setBookingModalOpen(false);
    setActiveView('portal');
    setPatientTab('consultas');
    notify(`Consulta ${protocol} confirmada para hoje às ${selTime}!`);
  }

  function handleConfirmBooking() {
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

  const urgencyUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá ${client.nome}! Preciso de atendimento de URGÊNCIA odontológica agora.`,
  );

  const finance = useMemo(() => {
    const active = appts.filter((a) => a.status !== 'cancelada');
    return {
      forecast: active.reduce((s, a) => s + a.price, 0),
      realized: appts.filter((a) => a.status === 'concluida').reduce((s, a) => s + a.price, 0),
    };
  }, [appts]);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {toast && (
        <div className="fixed top-20 right-5 z-[90] flex max-w-sm items-center gap-2.5 rounded-xl border border-teal-200 bg-white px-4 py-3 text-sm font-medium text-teal-900 shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* CLEAN MINIMAL HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight text-slate-900">{client.nome}</span>
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
              <button type="button" onClick={() => scrollToSection('tratamentos')} className="hover:text-teal-700">
                Tratamentos
              </button>
              <button type="button" onClick={() => scrollToSection('equipe')} className="hover:text-teal-700">
                Especialistas
              </button>
              <a href={urgencyUrl} target="_blank" rel="noreferrer" className="font-semibold text-rose-600 hover:text-rose-700">
                Plantão 24h
              </a>
            </nav>
          )}

          <div className="flex items-center gap-2.5">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200"
                >
                  {activeView === 'portal'
                    ? 'Ver Site'
                    : session.role === 'admin'
                      ? 'Painel Admin'
                      : 'Meu Portal'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-rose-600"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-slate-400"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
              >
                Agendar
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== AUTHENTICATED PORTALS ==================== */}
      {session && activeView === 'portal' ? (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-8">
          {session.role === 'admin' ? (
            /* CLEAN SAAS ADMIN */
            <div className="mx-auto grid max-w-6xl gap-6 px-5 sm:px-8 lg:grid-cols-12">
              <aside className="lg:col-span-3">
                <div className="rounded-2xl bg-white p-3 shadow-xs ring-1 ring-slate-200/80">
                  <div className="px-3 py-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-600">
                      Gestão Clínica
                    </div>
                    <div className="mt-0.5 truncate text-sm font-bold text-slate-900">{client.nome}</div>
                  </div>
                  <div className="mt-2 space-y-1">
                    {(
                      [
                        ['agenda', 'Agenda', Calendar],
                        ['odontograma', 'Odontograma', Sparkles],
                        ['prontuario', 'Prontuário', ClipboardList],
                        ['chat', 'Mensagens', MessageSquare],
                        ['financeiro', 'Financeiro', DollarSign],
                      ] as const
                    ).map(([id, label, Icon]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setAdminTab(id);
                          if (id === 'chat') setUnreadAdmin(0);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          adminTab === id
                            ? 'bg-teal-600 text-white'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4" />
                          <span>{label}</span>
                        </span>
                        {id === 'chat' && unreadAdmin > 0 && (
                          <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">
                            {unreadAdmin}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </aside>

              <main className="lg:col-span-9">
                {adminTab === 'agenda' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="text-xl font-bold text-slate-900">Agenda de Hoje</h1>
                        <p className="text-sm text-slate-500">Organizada por dentista com status em tempo real.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBookingModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Novo Encaixe</span>
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      {DENTISTS.map((doc) => {
                        const list = appts.filter((a) => a.dentistId === doc.id);
                        return (
                          <div key={doc.id} className="rounded-2xl bg-white p-4 shadow-xs ring-1 ring-slate-200/80">
                            <div className="border-b border-slate-100 pb-3">
                              <div className="text-sm font-bold text-slate-900">{doc.name}</div>
                              <div className="text-xs text-slate-500">{doc.role}</div>
                            </div>
                            <div className="mt-3 space-y-3">
                              {list.length === 0 ? (
                                <div className="py-6 text-center text-xs text-slate-400">Sem horários hoje</div>
                              ) : (
                                list.map((a) => (
                                  <div key={a.id} className="rounded-xl bg-slate-50 p-3.5">
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono-tech text-sm font-bold text-teal-700">{a.time}</span>
                                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[a.status].cls}`}>
                                        {STATUS_BADGE[a.status].label}
                                      </span>
                                    </div>
                                    <div className="mt-2 text-sm font-semibold text-slate-900">{a.patient}</div>
                                    <div className="text-xs text-slate-500">{a.treatment}</div>
                                    <div className="mt-3 flex gap-1.5">
                                      {a.status !== 'em_atendimento' && a.status !== 'concluida' && (
                                        <button
                                          type="button"
                                          onClick={() => setAppts((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'em_atendimento' } : x)))}
                                          className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                                        >
                                          Chamar
                                        </button>
                                      )}
                                      {a.status !== 'concluida' && (
                                        <button
                                          type="button"
                                          onClick={() => setAppts((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'concluida' } : x)))}
                                          className="rounded-lg bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-700"
                                        >
                                          Concluir
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {adminTab === 'odontograma' && (
                  <div className="space-y-6 rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <div>
                        <h1 className="text-lg font-bold text-slate-900">Odontograma — Lucas Andrade</h1>
                        <p className="text-sm text-slate-500">Toque em um dente para alterar o diagnóstico.</p>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-slate-500">Orçamento total</div>
                        <div className="text-xl font-bold text-teal-700">
                          R$ {odontogramaBudget.total.toLocaleString('pt-BR')}
                        </div>
                      </div>
                    </div>

                    {/* Clean 8-col responsive arch grids */}
                    <div className="space-y-4">
                      <div>
                        <div className="mb-2 text-xs font-semibold text-slate-400">Arcada Superior</div>
                        <div className="grid grid-cols-8 gap-2">
                          {UPPER_TEETH.map((num) => {
                            const cond = teeth[num] ?? 'saudavel';
                            return (
                              <button
                                key={num}
                                type="button"
                                onClick={() => setSelectedTooth(num)}
                                className={`flex flex-col items-center rounded-xl border py-2.5 text-xs font-bold transition ${
                                  TOOTH_META[cond].pill
                                } ${selectedTooth === num ? 'ring-2 ring-slate-900 ring-offset-1' : ''}`}
                              >
                                <span>{num}</span>
                                <span className={`mt-1.5 h-2 w-2 rounded-full ${TOOTH_META[cond].dot}`} />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 text-xs font-semibold text-slate-400">Arcada Inferior</div>
                        <div className="grid grid-cols-8 gap-2">
                          {LOWER_TEETH.map((num) => {
                            const cond = teeth[num] ?? 'saudavel';
                            return (
                              <button
                                key={num}
                                type="button"
                                onClick={() => setSelectedTooth(num)}
                                className={`flex flex-col items-center rounded-xl border py-2.5 text-xs font-bold transition ${
                                  TOOTH_META[cond].pill
                                } ${selectedTooth === num ? 'ring-2 ring-slate-900 ring-offset-1' : ''}`}
                              >
                                <span>{num}</span>
                                <span className={`mt-1.5 h-2 w-2 rounded-full ${TOOTH_META[cond].dot}`} />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="text-sm font-semibold text-slate-800">
                        Dente #{selectedTooth} — marcar como:
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(Object.keys(TOOTH_META) as ToothCondition[]).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setTeeth((prev) => ({ ...prev, [selectedTooth]: c }))}
                            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                              (teeth[selectedTooth] ?? 'saudavel') === c
                                ? 'bg-slate-900 text-white'
                                : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {TOOTH_META[c].label}
                            {TOOTH_META[c].price > 0 ? ` · R$ ${TOOTH_META[c].price}` : ''}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {adminTab === 'prontuario' && (
                  <div className="space-y-5 rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                      <div>
                        <h1 className="text-lg font-bold text-slate-900">Prontuário — Lucas Andrade</h1>
                        <p className="text-xs text-slate-500">Convênio Unimed Odonto</p>
                      </div>
                      <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                        Alerta: Alergia a Dipirona
                      </span>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newNote.trim()) return;
                        setEhrNotes((prev) => [{ date: 'Hoje', author: 'Dr. Rafael Nóbrega', text: newNote.trim() }, ...prev]);
                        setNewNote('');
                        notify('Evolução salva no prontuário.');
                      }}
                      className="space-y-3"
                    >
                      <textarea
                        rows={3}
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Escreva a evolução clínica do atendimento..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-teal-600"
                      />
                      <button type="submit" className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700">
                        Registrar Evolução
                      </button>
                    </form>

                    <div className="space-y-3">
                      {ehrNotes.map((n, i) => (
                        <div key={i} className="rounded-xl bg-slate-50 p-4 text-sm">
                          <div className="flex justify-between text-xs font-semibold text-slate-500">
                            <span>{n.author}</span>
                            <span>{n.date}</span>
                          </div>
                          <p className="mt-1.5 text-slate-700">{n.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === 'chat' && (
                  <DemoChatPanel
                    role="admin"
                    messages={chatMessages}
                    onSend={(t) => handleSendChat('admin', t)}
                    title="Mensagens — Lucas Andrade"
                    subtitle="Chat interno vinculado ao prontuário"
                    quickReplies={[
                      'Sim! Parcelamos em até 12x sem juros.',
                      'Sua consulta de hoje está confirmada!',
                      'Orçamento atualizado no seu portal.',
                    ]}
                    accentBg="bg-teal-600"
                    surfaceBg="bg-slate-50"
                  />
                )}

                {adminTab === 'financeiro' && (
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                      <div className="text-xs font-medium text-slate-500">Previsto Hoje</div>
                      <div className="mt-2 text-2xl font-bold text-slate-900">R$ {finance.forecast.toLocaleString('pt-BR')}</div>
                    </div>
                    <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                      <div className="text-xs font-medium text-slate-500">Realizado</div>
                      <div className="mt-2 text-2xl font-bold text-teal-700">R$ {finance.realized.toLocaleString('pt-BR')}</div>
                    </div>
                    <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                      <div className="text-xs font-medium text-slate-500">Orçamento Odontograma</div>
                      <div className="mt-2 text-2xl font-bold text-slate-900">R$ {odontogramaBudget.total.toLocaleString('pt-BR')}</div>
                    </div>
                  </div>
                )}
              </main>
            </div>
          ) : (
            /* CLEAN TABBED PATIENT PORTAL (Zero clutter — 1 clear screen per tab!) */
            <div className="mx-auto max-w-4xl px-5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Olá, Lucas Andrade</h1>
                  <p className="text-sm text-slate-500">Portal do Paciente · {client.nome}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(true)}
                  className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  + Agendar Consulta
                </button>
              </div>

              {/* Clean Segmented Tabs */}
              <div className="mt-6 flex gap-2 border-b border-slate-200">
                {(
                  [
                    ['consultas', 'Minhas Consultas', Calendar],
                    ['plano', 'Plano & Orçamento', FileText],
                    ['chat', 'Chat com a Clínica', MessageSquare],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPatientTab(id)}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                      patientTab === id
                        ? 'border-teal-600 text-teal-700'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6">
                {patientTab === 'consultas' && (
                  <div className="space-y-3">
                    {appts.map((a) => {
                      const doc = DENTISTS.find((d) => d.id === a.dentistId);
                      return (
                        <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-base font-bold text-slate-900">{a.treatment}</span>
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[a.status].cls}`}>
                                {STATUS_BADGE[a.status].label}
                              </span>
                            </div>
                            <div className="mt-1 text-sm text-slate-500">
                              Hoje às {a.time} · {doc?.name} · {a.insurance} ({a.protocol})
                            </div>
                          </div>
                          {a.status !== 'cancelada' && a.status !== 'concluida' && (
                            <button
                              type="button"
                              onClick={() => setAppts((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'cancelada' } : x)))}
                              className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-400 hover:text-rose-600"
                            >
                              Cancelar
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {patientTab === 'plano' && (
                  <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">Orçamento do seu Odontograma</h2>
                        <p className="text-sm text-slate-500">
                          Total: <strong>R$ {odontogramaBudget.total.toLocaleString('pt-BR')}</strong> (até 12x sem juros)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBudgetApproved(true);
                          notify('Orçamento aprovado online!');
                        }}
                        className={`rounded-xl px-5 py-2.5 text-sm font-semibold ${
                          budgetApproved ? 'bg-teal-50 text-teal-800' : 'bg-teal-600 text-white hover:bg-teal-700'
                        }`}
                      >
                        {budgetApproved ? '✓ Orçamento Aprovado' : 'Aprovar Orçamento'}
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-slate-100">
                      {odontogramaBudget.items.map((item) => (
                        <div key={item.tooth} className="flex items-center justify-between py-3.5 text-sm">
                          <span className="text-slate-700">
                            <strong>Dente {item.tooth}</strong> — {item.procedure}
                          </span>
                          <span className="font-bold text-slate-900">R$ {item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {patientTab === 'chat' && (
                  <DemoChatPanel
                    role="client"
                    messages={chatMessages}
                    onSend={(t) => handleSendChat('client', t)}
                    title={`Chat — ${client.nome}`}
                    subtitle="Atendimento direto pelo sistema"
                    quickReplies={[
                      'Posso remarcar meu horário?',
                      'Dúvida sobre o pós-procedimento',
                      'Quero parcelar meu orçamento',
                    ]}
                    accentBg="bg-teal-600"
                    surfaceBg="bg-slate-50"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ==================== CLEAN PUBLIC WEBSITE (Zero clutter!) ==================== */
        <>
          <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-teal-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>
                  {client.nota} no Google ({client.aval} avaliações) · {client.bairro}
                </span>
              </div>

              <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.1]">
                Cuidado odontológico moderno, simples e transparente.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-600">
                Agende sua consulta online direto na agenda da <strong>{client.nome}</strong> e
                acompanhe seu tratamento pelo Portal do Paciente.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(true)}
                  className="rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
                >
                  Agendar Consulta
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-500"
                >
                  Acessar Portal / Admin
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <img
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80"
                alt="Consultório odontológico moderno"
                className="h-80 w-full rounded-3xl object-cover shadow-lg sm:h-[420px]"
              />
            </div>
          </section>

          {/* TREATMENTS — CLEAN 2x2 GRID */}
          <section id="tratamentos" className="border-t border-slate-100 bg-slate-50 py-20">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <h2 className="text-2xl font-bold text-slate-950 sm:text-3xl">Tratamentos</h2>
              <p className="mt-2 text-sm text-slate-600">
                Valores transparentes e atendimento particular ou por convênios ({INSURANCES.slice(1).join(', ')}).
              </p>

              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                {TREATMENTS.map((t) => (
                  <div key={t.id} className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/70">
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-teal-600" /> {t.duration}
                        </span>
                        <span className="font-semibold text-teal-700">A partir de R$ {t.price}</span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-slate-900">{t.name}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelTreatment(t.id);
                        setSelDentist(t.dentistId);
                        setBookingModalOpen(true);
                      }}
                      className="mt-6 self-start text-sm font-semibold text-teal-700 hover:text-teal-900"
                    >
                      Agendar horário →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SPECIALISTS — CLEAN 3-COL */}
          <section id="equipe" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <h2 className="text-2xl font-bold text-slate-950 sm:text-3xl">Corpo Clínico</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {DENTISTS.map((doc) => (
                <div key={doc.id} className="rounded-2xl border border-slate-200 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-sm font-bold text-teal-700">
                    {doc.initials}
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{doc.name}</h3>
                  <div className="text-xs font-medium text-teal-700">{doc.cro}</div>
                  <p className="mt-1 text-sm text-slate-500">{doc.role}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FOOTER */}
          <footer className="border-t border-slate-100 bg-slate-950 py-10 text-slate-400">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-sm sm:px-8">
              <div>
                <div className="font-bold text-white">{client.nome}</div>
                <div className="mt-1 flex flex-wrap gap-4 text-xs">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-teal-400" /> {client.endereco}</span>
                  <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-teal-400" /> {client.telFormatted}</span>
                </div>
              </div>
              <a href={urgencyUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300">
                <AlertCircle className="h-4 w-4" />
                <span>Urgência Odontológica 24h</span>
              </a>
            </div>
          </footer>
        </>
      )}

      {/* CLEAN BOOKING MODAL */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" onClick={() => setBookingModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-lg font-bold text-slate-900">Agendar Consulta</h3>
              <button type="button" onClick={() => setBookingModalOpen(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600">Tratamento</label>
                <select value={selTreatment} onChange={(e) => setSelTreatment(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                  {TREATMENTS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Dentista</label>
                  <select value={selDentist} onChange={(e) => setSelDentist(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                    {DENTISTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Convênio</label>
                  <select value={selInsurance} onChange={(e) => setSelInsurance(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                    {INSURANCES.map((ins) => <option key={ins} value={ins}>{ins}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Horário (Hoje)</label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const busy = busySlotsForDentist.has(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={busy}
                        onClick={() => setSelTime(slot)}
                        className={`rounded-lg py-2 text-xs font-semibold ${
                          busy ? 'cursor-not-allowed bg-slate-100 text-slate-400 line-through' : selTime === slot ? 'bg-teal-600 text-white' : 'border border-slate-200 text-slate-700 hover:border-teal-500'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={handleConfirmBooking}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white hover:bg-teal-700"
              >
                {!session && <Lock className="h-4 w-4" />}
                <span>{session ? 'Confirmar na Agenda' : 'Entrar e Confirmar'}</span>
              </button>
            </div>
          </div>
        </div>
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
