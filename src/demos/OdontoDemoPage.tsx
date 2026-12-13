import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  FileText,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Plus,
  ShieldCheck,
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
  { id: 'rafael', name: 'Dr. Rafael Nóbrega', cro: 'CRO-PB 6412', role: 'Implantodontia & Prótese', initials: 'RN' },
  { id: 'camila', name: 'Dra. Camila Medeiros', cro: 'CRO-PB 7198', role: 'Estética & Lentes', initials: 'CM' },
  { id: 'beatriz', name: 'Dra. Beatriz Almeida', cro: 'CRO-PB 7845', role: 'Ortodontia & Alinhadores', initials: 'BA' },
];

const TREATMENTS = [
  { id: 'avaliacao', name: 'Avaliação Digital & Profilaxia', duration: '40 min', price: 180, coverage: 'Convênio ou Particular', dentistId: 'camila' },
  { id: 'clareamento', name: 'Clareamento Dental a Laser', duration: '50 min', price: 850, coverage: 'Particular (até 6x)', dentistId: 'camila' },
  { id: 'implante', name: 'Planejamento de Implante 3D', duration: '45 min', price: 2400, coverage: 'Particular (até 12x)', dentistId: 'rafael' },
  { id: 'ortodontia', name: 'Alinhadores Transparentes', duration: '40 min', price: 1600, coverage: 'Particular / Convênio', dentistId: 'beatriz' },
  { id: 'restauracao', name: 'Restauração em Resina Estética', duration: '45 min', price: 290, coverage: 'Convênio ou Particular', dentistId: 'camila' },
  { id: 'canal', name: 'Endodontia (Tratamento de Canal)', duration: '60 min', price: 780, coverage: 'Convênio ou Particular', dentistId: 'rafael' },
];

const INSURANCES = ['Particular', 'Unimed Odonto', 'Amil Dental', 'Bradesco Dental', 'SulAmérica', 'OdontoPrev'];
const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

const UPPER_TEETH = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_TEETH = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

type ToothCondition = 'saudavel' | 'carie' | 'canal' | 'implante' | 'concluido';

const TOOTH_META: Record<ToothCondition, { label: string; color: string; price: number; procedure: string }> = {
  saudavel: { label: 'Saudável', color: 'border-stone-200 bg-white text-stone-700', price: 0, procedure: '' },
  carie: { label: 'Restauração', color: 'border-amber-500 bg-amber-100 text-amber-900', price: 290, procedure: 'Restauração em Resina' },
  canal: { label: 'Endodontia', color: 'border-rose-500 bg-rose-100 text-rose-900', price: 780, procedure: 'Tratamento de Canal' },
  implante: { label: 'Implante', color: 'border-sky-500 bg-sky-100 text-sky-900', price: 2400, procedure: 'Implante + Coroa' },
  concluido: { label: 'Concluído', color: 'border-emerald-600 bg-emerald-100 text-emerald-900', price: 0, procedure: '' },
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
  day: string;
  price: number;
  status: ApptStatus;
}

const SEED_APPTS: DentalAppt[] = [
  { id: 'o1', protocol: '#OD-4102', patient: 'Lucas Andrade', dentistId: 'camila', treatment: 'Avaliação Digital & Profilaxia', insurance: 'Unimed Odonto', day: 'Hoje', time: '09:00', price: 180, status: 'confirmada' },
  { id: 'o2', protocol: '#OD-4103', patient: 'Mariana Costa', dentistId: 'rafael', treatment: 'Planejamento de Implante 3D', insurance: 'Particular', day: 'Hoje', time: '10:00', price: 2400, status: 'em_atendimento' },
  { id: 'o3', protocol: '#OD-4104', patient: 'Fernando Lima', dentistId: 'beatriz', treatment: 'Alinhadores Transparentes', insurance: 'Particular', day: 'Hoje', time: '14:00', price: 1600, status: 'aguardando' },
  { id: 'o4', protocol: '#OD-4105', patient: 'Juliana Mendes', dentistId: 'camila', treatment: 'Clareamento Dental a Laser', insurance: 'Particular', day: 'Hoje', time: '15:00', price: 850, status: 'concluida' },
];

const STATUS_BADGE: Record<ApptStatus, { label: string; cls: string }> = {
  aguardando: { label: 'Aguardando', cls: 'bg-amber-100 text-amber-900' },
  confirmada: { label: 'Confirmada', cls: 'bg-sky-100 text-sky-900' },
  em_atendimento: { label: 'Na Cadeira', cls: 'bg-violet-100 text-violet-900' },
  concluida: { label: 'Concluída', cls: 'bg-emerald-100 text-emerald-900' },
  cancelada: { label: 'Cancelada', cls: 'bg-rose-100 text-rose-900' },
};

const STORAGE_KEY = 'demo-odonto-saas-v3';
const CHAT_STORAGE_KEY = 'demo-odonto-chat-v1';

const SEED_CHAT: ChatMessage[] = [
  {
    id: 'oc-1',
    sender: 'admin',
    author: 'Recepção Clínica',
    text: 'Olá, Lucas! Seu plano de tratamento com o odontograma já está disponível aqui no portal. Qualquer dúvida sobre valores ou datas, pode falar por aqui.',
    time: '09:15',
  },
  {
    id: 'oc-2',
    sender: 'client',
    author: 'Lucas Andrade',
    text: 'Obrigado! Consigo parcelar a restauração do dente 16 junto com o implante?',
    time: '09:22',
  },
];

export function OdontoDemoPage({ params, onNavigate }: OdontoDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'OdontoVida Clínica Boutique',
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
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [pendingBook, setPendingBook] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [unreadAdmin, setUnreadAdmin] = useState(1);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return SEED_CHAT;
    } catch {
      return SEED_CHAT;
    }
  });

  // Booking form state
  const [selTreatment, setSelTreatment] = useState(TREATMENTS[0].id);
  const [selDentist, setSelDentist] = useState(DENTISTS[1].id);
  const [selInsurance, setSelInsurance] = useState('Particular');
  const [selTime, setSelTime] = useState('11:00');

  // Interactive Odontograma state (32 teeth)
  const [teeth, setTeeth] = useState<Record<number, ToothCondition>>({
    16: 'carie',
    21: 'concluido',
    36: 'canal',
    46: 'implante',
  });
  const [selectedTooth, setSelectedTooth] = useState<number>(16);
  const [budgetApproved, setBudgetApproved] = useState(false);

  // Clinical EHR notes
  const [ehrNotes, setEhrNotes] = useState([
    { date: '10/12/2026', author: 'Dra. Camila Medeiros', text: 'Profilaxia ultrassônica concluída sem sensibilidade. Indicada restauração preventiva no dente 16.' },
    { date: '18/11/2026', author: 'Dr. Rafael Nóbrega', text: 'Tomografia 3D avaliada para região do dente 46. Excelente estrutura óssea para implante.' },
  ]);
  const [newNote, setNewNote] = useState('');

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
      window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatMessages));
    } catch {
      // ignore
    }
  }, [chatMessages]);

  function handleSendChat(sender: 'client' | 'admin', text: string) {
    const now = new Date();
    const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setChatMessages((prev) => [
      ...prev,
      {
        id: `oc-${Date.now()}`,
        sender,
        author: sender === 'admin' ? 'Recepção / Dentista' : 'Lucas Andrade',
        text,
        time,
      },
    ]);
    if (sender === 'client') setUnreadAdmin((n) => n + 1);
  }

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  const treatmentObj = TREATMENTS.find((t) => t.id === selTreatment) ?? TREATMENTS[0];

  const busySlotsForDentist = useMemo(() => {
    const taken = new Set<string>();
    for (const a of appts) {
      if (a.status !== 'cancelada' && a.dentistId === selDentist) {
        taken.add(a.time);
      }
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
    const total = items.reduce((acc, i) => acc + i.price, 0);
    return { items, total };
  }, [teeth]);

  function executeBooking(userSession: DemoSession) {
    if (busySlotsForDentist.has(selTime)) {
      notify('Este horário já está reservado para este dentista. Escolha outro.');
      return;
    }
    const protocol = `#OD-${Math.floor(4200 + Math.random() * 5500)}`;
    const entry: DentalAppt = {
      id: `${Date.now()}`,
      protocol,
      patient: userSession.role === 'client' ? 'Lucas Andrade' : userSession.name,
      dentistId: selDentist,
      treatment: treatmentObj.name,
      insurance: selInsurance,
      day: 'Hoje',
      time: selTime,
      price: treatmentObj.price,
      status: 'confirmada',
    };
    setAppts((prev) => [entry, ...prev]);
    setBookingModalOpen(false);
    setActiveView('portal');
    notify(`Consulta ${protocol} confirmada na agenda às ${selTime}!`);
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

  function updateApptStatus(id: string, status: ApptStatus) {
    setAppts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  function addEhrNote(e: React.FormEvent) {
    e.preventDefault();
    if (!newNote.trim()) return;
    setEhrNotes((prev) => [
      { date: 'Hoje', author: 'Dr. Rafael Nóbrega', text: newNote.trim() },
      ...prev,
    ]);
    setNewNote('');
    notify('Evolução clínica registrada no prontuário.');
  }

  const urgencyUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá ${client.nome}! Preciso de atendimento de URGÊNCIA odontológica hoje.`,
  );

  const financialStats = useMemo(() => {
    const active = appts.filter((a) => a.status !== 'cancelada');
    const realized = appts.filter((a) => a.status === 'concluida').reduce((s, a) => s + a.price, 0);
    const forecast = active.reduce((s, a) => s + a.price, 0);
    return { realized, forecast, count: active.length };
  }, [appts]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C2422]">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {toast && (
        <div className="fixed top-20 right-4 z-[90] flex max-w-sm items-center gap-2.5 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-xs font-semibold text-emerald-900 shadow-2xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* BOUTIQUE WELLNESS HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#E8E4DC] bg-[#FAF9F6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex items-center gap-3 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A34] text-[#E6D5B8]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-bold tracking-tight text-[#1E3A34] sm:text-base">
                {client.nome}
              </div>
              <div className="text-[11px] text-stone-500">{client.endereco}</div>
            </div>
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-7 text-xs font-semibold tracking-wide text-stone-600 md:flex">
              <button type="button" onClick={() => scrollToSection('tratamentos')} className="hover:text-[#1E3A34]">
                Tratamentos
              </button>
              <button type="button" onClick={() => scrollToSection('especialistas')} className="hover:text-[#1E3A34]">
                Especialistas
              </button>
              <button type="button" onClick={() => scrollToSection('convenios')} className="hover:text-[#1E3A34]">
                Convênios
              </button>
            </nav>
          )}

          <div className="flex items-center gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A34]/10 px-3.5 py-2 text-xs font-bold text-[#1E3A34] hover:bg-[#1E3A34]/20"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>
                    {activeView === 'portal'
                      ? 'Ver Site'
                      : session.role === 'admin'
                        ? 'Sistema Clínica'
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
                  className="rounded-xl border border-stone-200 p-2 text-stone-500 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D1C4] bg-white px-3.5 py-2 text-xs font-bold text-[#1E3A34] transition hover:border-[#1E3A34]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-xl bg-[#1E3A34] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#152B26]"
              >
                Agendar Consulta
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== AUTHENTICATED SAAS PORTAL ==================== */}
      {session && activeView === 'portal' ? (
        session.role === 'admin' ? (
          /* REAL DENTAL SAAS ADMIN (Simples Dental / Clinicorp style with Sidebar) */
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
            {/* Sidebar */}
            <aside className="space-y-2 lg:col-span-3">
              <div className="rounded-2xl bg-[#1E3A34] p-4 text-white">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#E6D5B8]">
                  Gestão Odontológica
                </div>
                <div className="mt-1 text-sm font-bold">{client.nome}</div>
                <div className="mt-0.5 text-[11px] text-emerald-200/75">{session.email}</div>
              </div>

              <div className="rounded-2xl border border-[#E8E4DC] bg-white p-2">
                {(
                  [
                    ['agenda', 'Agenda Multi-Dentista', Calendar],
                    ['odontograma', 'Odontograma & Orçamento', Sparkles],
                    ['prontuario', 'Prontuário & Anamnese', ClipboardList],
                    ['chat', 'Mensagens / Chat', MessageSquare],
                    ['financeiro', 'Financeiro & DRE', DollarSign],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setAdminTab(id);
                      if (id === 'chat') setUnreadAdmin(0);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      adminTab === id
                        ? 'bg-[#1E3A34] text-white'
                        : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {id === 'chat' && unreadAdmin > 0 && (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        {unreadAdmin}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </aside>

            {/* Main SaaS Workspace */}
            <main className="space-y-6 lg:col-span-9">
              {adminTab === 'agenda' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h1 className="text-xl font-bold text-[#1E3A34]">Agenda por Profissional — Hoje</h1>
                      <p className="text-xs text-stone-500">
                        Clique nos botões de status para mover o paciente da recepção até a cadeira.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBookingModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A34] px-4 py-2 text-xs font-bold text-white hover:bg-[#152B26]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Novo Encaixe</span>
                    </button>
                  </div>

                  {/* Multi-Dentist Columns */}
                  <div className="grid gap-4 md:grid-cols-3">
                    {DENTISTS.map((doc) => {
                      const docAppts = appts.filter((a) => a.dentistId === doc.id);
                      return (
                        <div key={doc.id} className="rounded-2xl border border-[#E8E4DC] bg-white p-4">
                          <div className="flex items-center gap-2.5 border-b border-stone-100 pb-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A34]/10 text-xs font-bold text-[#1E3A34]">
                              {doc.initials}
                            </span>
                            <div>
                              <div className="text-xs font-bold text-stone-900">{doc.name}</div>
                              <div className="text-[10px] text-stone-500">{doc.role}</div>
                            </div>
                          </div>

                          <div className="mt-3 space-y-2.5">
                            {docAppts.length === 0 ? (
                              <div className="rounded-xl border border-dashed border-stone-200 p-4 text-center text-xs text-stone-400">
                                Agenda livre
                              </div>
                            ) : (
                              docAppts.map((a) => (
                                <div key={a.id} className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3 text-xs">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono-tech font-bold text-[#1E3A34]">{a.time}</span>
                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[a.status].cls}`}>
                                      {STATUS_BADGE[a.status].label}
                                    </span>
                                  </div>
                                  <div className="mt-1.5 font-bold text-stone-900">{a.patient}</div>
                                  <div className="text-[11px] text-stone-600">{a.treatment}</div>
                                  <div className="mt-0.5 text-[10px] text-stone-400">
                                    {a.protocol} · {a.insurance}
                                  </div>

                                  <div className="mt-2.5 flex flex-wrap gap-1 border-t border-stone-200/70 pt-2">
                                    {a.status !== 'em_atendimento' && a.status !== 'concluida' && (
                                      <button
                                        type="button"
                                        onClick={() => updateApptStatus(a.id, 'em_atendimento')}
                                        className="rounded-lg bg-violet-100 px-2 py-1 text-[10px] font-bold text-violet-900 hover:bg-violet-600 hover:text-white"
                                      >
                                        Chamar
                                      </button>
                                    )}
                                    {a.status !== 'concluida' && (
                                      <button
                                        type="button"
                                        onClick={() => updateApptStatus(a.id, 'concluida')}
                                        className="rounded-lg bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-900 hover:bg-emerald-600 hover:text-white"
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
                <div className="space-y-5 rounded-2xl border border-[#E8E4DC] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                    <div>
                      <h1 className="text-lg font-bold text-[#1E3A34]">
                        Odontograma Interativo — Paciente: Lucas Andrade
                      </h1>
                      <p className="text-xs text-stone-500">
                        Clique em qualquer dente (FDI 11–48) para registrar o diagnóstico e montar o orçamento automático.
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FAF9F6] px-4 py-2 text-right">
                      <div className="text-[10px] uppercase tracking-wider text-stone-500">Orçamento Calculado</div>
                      <div className="text-lg font-extrabold text-[#1E3A34]">
                        R$ {odontogramaBudget.total.toLocaleString('pt-BR')}
                      </div>
                    </div>
                  </div>

                  {/* Upper Arch */}
                  <div>
                    <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Arcada Superior (18 → 28)
                    </div>
                    <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-16">
                      {UPPER_TEETH.map((num) => {
                        const cond = teeth[num] ?? 'saudavel';
                        const active = selectedTooth === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setSelectedTooth(num)}
                            className={`flex flex-col items-center rounded-xl border py-2 text-xs font-bold transition ${
                              TOOTH_META[cond].color
                            } ${active ? 'ring-2 ring-[#1E3A34] ring-offset-1' : ''}`}
                          >
                            <span className="text-[10px]">{num}</span>
                            <span className="mt-1 h-2 w-2 rounded-full bg-current opacity-40" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Lower Arch */}
                  <div>
                    <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Arcada Inferior (48 → 38)
                    </div>
                    <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-16">
                      {LOWER_TEETH.map((num) => {
                        const cond = teeth[num] ?? 'saudavel';
                        const active = selectedTooth === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setSelectedTooth(num)}
                            className={`flex flex-col items-center rounded-xl border py-2 text-xs font-bold transition ${
                              TOOTH_META[cond].color
                            } ${active ? 'ring-2 ring-[#1E3A34] ring-offset-1' : ''}`}
                          >
                            <span className="text-[10px]">{num}</span>
                            <span className="mt-1 h-2 w-2 rounded-full bg-current opacity-40" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tooth Action Bar */}
                  <div className="rounded-2xl bg-[#FAF9F6] p-4">
                    <div className="text-xs font-bold text-stone-800">
                      Dente selecionado: <span className="text-[#1E3A34]">#{selectedTooth}</span> —
                      Definir condição clínica:
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(Object.keys(TOOTH_META) as ToothCondition[]).map((cond) => (
                        <button
                          key={cond}
                          type="button"
                          onClick={() => setTeeth((prev) => ({ ...prev, [selectedTooth]: cond }))}
                          className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                            (teeth[selectedTooth] ?? 'saudavel') === cond
                              ? 'border-[#1E3A34] bg-[#1E3A34] text-white'
                              : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
                          }`}
                        >
                          {TOOTH_META[cond].label}
                          {TOOTH_META[cond].price > 0 ? ` (R$ ${TOOTH_META[cond].price})` : ''}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Generated Budget Breakdown */}
                  <div className="border-t border-stone-100 pt-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      Plano de Tratamento Gerado ({odontogramaBudget.items.length} procedimentos)
                    </div>
                    <div className="mt-2 divide-y divide-stone-100">
                      {odontogramaBudget.items.map((item) => (
                        <div key={item.tooth} className="flex items-center justify-between py-2 text-xs">
                          <span>
                            <strong>Dente {item.tooth}</strong> — {item.procedure}
                          </span>
                          <span className="font-bold text-[#1E3A34]">R$ {item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {adminTab === 'prontuario' && (
                <div className="space-y-5 rounded-2xl border border-[#E8E4DC] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                    <div>
                      <h1 className="text-lg font-bold text-[#1E3A34]">Prontuário &amp; Anamnese Digital</h1>
                      <p className="text-xs text-stone-500">Paciente: Lucas Andrade · Convênio Unimed Odonto</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-rose-100 px-3 py-1 text-[11px] font-bold text-rose-800">
                        Alerta: Alergia a Dipirona
                      </span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
                        Anamnese Assinada ✓
                      </span>
                    </div>
                  </div>

                  <form onSubmit={addEhrNote} className="space-y-2.5">
                    <label className="text-xs font-bold text-stone-600">Registrar Nova Evolução Clínica</label>
                    <textarea
                      rows={3}
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Descreva o procedimento realizado, materiais utilizados e recomendações..."
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] p-3 text-xs outline-none focus:border-[#1E3A34]"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#1E3A34] px-4 py-2 text-xs font-bold text-white hover:bg-[#152B26]"
                    >
                      Salvar no Prontuário
                    </button>
                  </form>

                  <div className="space-y-3 border-t border-stone-100 pt-4">
                    {ehrNotes.map((n, i) => (
                      <div key={i} className="rounded-xl bg-[#FAF9F6] p-4 text-xs">
                        <div className="flex items-center justify-between font-bold text-[#1E3A34]">
                          <span>{n.author}</span>
                          <span className="text-stone-400">{n.date}</span>
                        </div>
                        <p className="mt-1.5 leading-relaxed text-stone-700">{n.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'chat' && (
                <DemoChatPanel
                  role="admin"
                  messages={chatMessages}
                  onSend={(text) => handleSendChat('admin', text)}
                  title="Atendimento ao Paciente — Lucas Andrade"
                  subtitle="Vinculado ao Prontuário & Odontograma"
                  quickReplies={[
                    'Sim! Conseguimos parcelar em até 12x sem juros no cartão.',
                    'Sua consulta está confirmada para hoje!',
                    'Orçamento atualizado no seu Portal do Paciente.',
                  ]}
                  accentBg="bg-[#1E3A34]"
                  surfaceBg="bg-[#FAF9F6]"
                />
              )}

              {adminTab === 'financeiro' && (
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5">
                      <div className="text-xs text-stone-500">Faturamento Previsto (Hoje)</div>
                      <div className="mt-2 text-2xl font-extrabold text-[#1E3A34]">
                        R$ {financialStats.forecast.toLocaleString('pt-BR')}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5">
                      <div className="text-xs text-stone-500">Recebido / Concluído</div>
                      <div className="mt-2 text-2xl font-extrabold text-emerald-700">
                        R$ {financialStats.realized.toLocaleString('pt-BR')}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#E8E4DC] bg-white p-5">
                      <div className="text-xs text-stone-500">Orçamento Odontograma</div>
                      <div className="mt-2 text-2xl font-extrabold text-amber-700">
                        R$ {odontogramaBudget.total.toLocaleString('pt-BR')}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        ) : (
          /* PATIENT PORTAL */
          <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8E4DC] pb-5">
              <div>
                <span className="rounded-full bg-[#1E3A34]/10 px-3 py-1 text-[11px] font-bold text-[#1E3A34]">
                  PORTAL DO PACIENTE · {session.email}
                </span>
                <h1 className="mt-2 text-2xl font-bold text-[#1E3A34]">Olá, Lucas Andrade</h1>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-xl bg-[#1E3A34] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#152B26]"
              >
                + Agendar Consulta
              </button>
            </div>

            {/* Patient Budget Approval synced with Admin Odontograma! */}
            <div className="rounded-2xl border border-[#E8E4DC] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1E3A34]">
                    <FileText className="h-4 w-4" />
                    <span>Seu Plano de Tratamento (sincronizado com o Odontograma)</span>
                  </div>
                  <div className="mt-1 text-xs text-stone-500">
                    {odontogramaBudget.items.length} procedimentos recomendados · Total R${' '}
                    {odontogramaBudget.total.toLocaleString('pt-BR')} (em até 12x)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBudgetApproved(true);
                    notify('Orçamento aprovado online! A recepção já recebeu sua confirmação.');
                  }}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    budgetApproved
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-[#1E3A34] text-white hover:bg-[#152B26]'
                  }`}
                >
                  {budgetApproved ? '✓ Orçamento Aprovado' : 'Aprovar Orçamento Online'}
                </button>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                {odontogramaBudget.items.map((item) => (
                  <div key={item.tooth} className="rounded-xl bg-[#FAF9F6] p-3.5 text-xs">
                    <div className="font-bold text-[#1E3A34]">Dente {item.tooth}</div>
                    <div className="mt-0.5 font-semibold text-stone-800">{item.procedure}</div>
                    <div className="mt-1 text-stone-500">R$ {item.price}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* My Appointments */}
            <div className="rounded-2xl border border-[#E8E4DC] bg-white p-6">
              <h2 className="text-sm font-bold text-[#1E3A34]">Minhas Consultas</h2>
              <div className="mt-3 divide-y divide-stone-100">
                {appts.map((a) => {
                  const doc = DENTISTS.find((d) => d.id === a.dentistId);
                  return (
                    <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech font-bold text-[#1E3A34]">{a.protocol}</span>
                          <span className="font-bold text-stone-900">{a.treatment}</span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[a.status].cls}`}>
                            {STATUS_BADGE[a.status].label}
                          </span>
                        </div>
                        <div className="mt-0.5 text-stone-500">
                          {a.day} às {a.time} · {doc?.name} · {a.insurance}
                        </div>
                      </div>
                      {a.status !== 'cancelada' && a.status !== 'concluida' && (
                        <button
                          type="button"
                          onClick={() => updateApptStatus(a.id, 'cancelada')}
                          className="rounded-lg border border-stone-200 px-3 py-1 text-[11px] font-semibold text-stone-600 hover:border-rose-400 hover:text-rose-600"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Patient Direct Chat with Clinic */}
            <DemoChatPanel
              role="client"
              messages={chatMessages}
              onSend={(text) => handleSendChat('client', text)}
              title={`Chat Direto — ${client.nome}`}
              subtitle="Converse com a recepção ou seu dentista pelo sistema"
              quickReplies={[
                'Posso remarcar meu horário?',
                'Dúvida sobre o pós-procedimento',
                'Quero parcelar meu orçamento',
              ]}
              accentBg="bg-[#1E3A34]"
              surfaceBg="bg-[#FAF9F6]"
            />
          </main>
        )
      ) : (
        /* ==================== PUBLIC BOUTIQUE WELLNESS WEBSITE ==================== */
        <>
          <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD8CA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E3A34]">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>
                  {client.nota} no Google ({client.aval} avaliações) · {client.bairro}
                </span>
              </div>

              <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#1E3A34] sm:text-5xl sm:leading-[1.08]">
                Odontologia de precisão em um ambiente pensado para sua tranquilidade.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
                Agende sua consulta online na agenda real da <strong>{client.nome}</strong>,
                acompanhe seu odontograma e plano de tratamento pelo Portal do Paciente.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A34] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#1E3A34]/15 transition hover:bg-[#152B26]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Agendar Consulta Online</span>
                </button>
                <a
                  href={urgencyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs font-bold text-rose-800 transition hover:bg-rose-100"
                >
                  <AlertCircle className="h-4 w-4" />
                  <span>Urgência 24h (sem login)</span>
                </a>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E8E4DC] pt-6">
                <div>
                  <div className="text-lg font-bold text-[#1E3A34]">Odontograma</div>
                  <div className="text-xs text-stone-500">Digital &amp; transparente</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-[#1E3A34]">Convênios</div>
                  <div className="text-xs text-stone-500">e parcelamento 12x</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-[#1E3A34]">Portal Online</div>
                  <div className="text-xs text-stone-500">Prontuário e agenda</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#E8E4DC] bg-white p-3 shadow-2xl shadow-stone-900/5">
                <img
                  src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80"
                  alt="Clínica odontológica boutique"
                  className="h-80 w-full rounded-2xl object-cover sm:h-[420px]"
                />
                <div className="absolute right-6 bottom-6 left-6 flex items-center justify-between rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur-md">
                  <div>
                    <div className="text-xs font-bold text-[#1E3A34]">Sistema Clínico Integrado</div>
                    <div className="text-[11px] text-stone-500">
                      Teste o Odontograma e a Agenda Multi-Dentista no modo Admin
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="shrink-0 rounded-xl bg-[#1E3A34] px-3.5 py-2 text-xs font-bold text-white"
                  >
                    Testar Painel
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* TREATMENTS WITH TRANSPARENT PRICING */}
          <section id="tratamentos" className="border-y border-[#E8E4DC] bg-white py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#9C7A47]">
                    Especialidades &amp; Valores Transparentes
                  </span>
                  <h2 className="mt-1.5 text-2xl font-bold text-[#1E3A34] sm:text-3xl">
                    Tratamentos com planejamento digital
                  </h2>
                </div>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {TREATMENTS.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E8E4DC] bg-[#FAF9F6] p-5 transition hover:border-[#1E3A34]"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {t.duration}
                        </span>
                        <span className="text-[#9C7A47]">{t.coverage}</span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-[#1E3A34]">{t.name}</h3>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E8E4DC] pt-4">
                      <div>
                        <span className="text-[10px] text-stone-400">A partir de</span>
                        <div className="text-base font-extrabold text-[#1E3A34]">R$ {t.price}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelTreatment(t.id);
                          setSelDentist(t.dentistId);
                          setBookingModalOpen(true);
                        }}
                        className="rounded-xl bg-[#1E3A34] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#152B26]"
                      >
                        Agendar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SPECIALISTS & INSURANCES */}
          <section id="especialistas" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-bold text-[#1E3A34]">Corpo Clínico</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {DENTISTS.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between rounded-2xl border border-[#E8E4DC] bg-white p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1E3A34] text-sm font-bold text-[#E6D5B8]">
                      {doc.initials}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-stone-900">{doc.name}</div>
                      <div className="text-[11px] font-semibold text-[#9C7A47]">{doc.cro}</div>
                      <div className="text-xs text-stone-500">{doc.role}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelDentist(doc.id);
                      setBookingModalOpen(true);
                    }}
                    className="rounded-xl border border-[#D8D1C4] px-3 py-1.5 text-xs font-bold text-[#1E3A34] hover:bg-[#1E3A34] hover:text-white"
                  >
                    Agenda
                  </button>
                </div>
              ))}
            </div>

            <div id="convenios" className="mt-12 rounded-2xl border border-[#E8E4DC] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1E3A34]">
                  <ShieldCheck className="h-5 w-5 text-[#9C7A47]" />
                  <span>Convênios Aceitos &amp; Facilidades</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {INSURANCES.map((ins) => (
                    <span key={ins} className="rounded-full bg-[#FAF9F6] px-3.5 py-1.5 text-xs font-semibold text-stone-700 ring-1 ring-[#E8E4DC]">
                      {ins}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-[#1E3A34] py-10 text-emerald-50">
            <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
              <div>
                <div className="text-base font-bold text-white">{client.nome}</div>
                <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-emerald-100/75">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#E6D5B8]" /> {client.endereco}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-[#E6D5B8]" /> {client.telFormatted}
                  </span>
                </div>
              </div>
              <a
                href={buildWhatsAppUrl(client.telDigits, `Olá ${client.nome}, tenho uma dúvida.`)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4 text-[#E6D5B8]" />
                <span>Dúvidas? Falar com a Recepção</span>
              </a>
            </div>
          </footer>
        </>
      )}

      {/* IN-SYSTEM BOOKING MODAL (Requires Login) */}
      {bookingModalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setBookingModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[#E8E4DC] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#9C7A47]">
                  Agendamento Integrado
                </div>
                <div className="text-lg font-bold text-[#1E3A34]">Reservar Horário na Agenda</div>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-stone-600">Tratamento</label>
                <select
                  value={selTreatment}
                  onChange={(e) => setSelTreatment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm outline-none focus:border-[#1E3A34]"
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
                  <label className="text-xs font-bold text-stone-600">Dentista</label>
                  <select
                    value={selDentist}
                    onChange={(e) => setSelDentist(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm"
                  >
                    {DENTISTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-600">Convênio</label>
                  <select
                    value={selInsurance}
                    onChange={(e) => setSelInsurance(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5 text-sm"
                  >
                    {INSURANCES.map((ins) => (
                      <option key={ins} value={ins}>
                        {ins}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600">Horários Livres (Hoje)</label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const busy = busySlotsForDentist.has(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={busy}
                        onClick={() => setSelTime(slot)}
                        className={`rounded-xl py-2 text-xs font-bold transition ${
                          busy
                            ? 'cursor-not-allowed bg-stone-100 text-stone-400 line-through'
                            : selTime === slot
                              ? 'bg-[#1E3A34] text-white'
                              : 'border border-stone-200 text-stone-700 hover:border-[#1E3A34]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!session && (
                <div className="flex items-start gap-2 rounded-xl bg-[#FAF9F6] p-3 text-[11px] text-stone-600">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E3A34]" />
                  <span>
                    Você fará login como Paciente no próximo passo (1 clique no modo demo) para
                    vincular a consulta ao seu prontuário.
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmBooking}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A34] py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#152B26]"
              >
                {!session ? <Lock className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                <span>{session ? 'Confirmar na Agenda' : 'Entrar e Confirmar Consulta'}</span>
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
