import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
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
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoAuthModal, type DemoSession } from './DemoAuthModal';
import { DemoChatPanel, type ChatMessage } from './DemoChatPanel';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { DemoRoleBar, type QuickRoleView } from './DemoRoleBar';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface OdontoDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const DENTISTS = [
  { id: 'camila', name: 'Dra. Camila Medeiros', cro: 'CRO-PB 7198', role: 'Clínica Geral & Estética', bio: 'Especialista em lentes de contato dental e clareamento com foco em naturalidade.', initials: 'CM' },
  { id: 'rafael', name: 'Dr. Rafael Nóbrega', cro: 'CRO-PB 6412', role: 'Implantodontia & Prótese', bio: 'Mais de 10 anos em reabilitação oral e cirurgia guiada por tomografia 3D.', initials: 'RN' },
  { id: 'beatriz', name: 'Dra. Beatriz Almeida', cro: 'CRO-PB 7845', role: 'Ortodontia & Alinhadores', bio: 'Certificada em alinhadores transparentes e ortodontia digital para adultos e jovens.', initials: 'BA' },
];

const ODONTO_PILLARS = [
  { title: 'Atendimento sem dor', desc: 'Anestesia computadorizada, manejo gentil e foco total no conforto de quem tem receio de dentista.' },
  { title: 'Scanner Intraoral 3D', desc: 'Adeus às massinhas desconfortáveis: escaneamento digital preciso para implantes, lentes e alinhadores.' },
  { title: 'Orçamento Transparente', desc: 'Você visualiza seu odontograma no Portal do Paciente com valores claros antes de aprovar qualquer etapa.' },
  { title: 'Biossegurança Hospitalar', desc: 'Central de esterilização monitorada e protocolos rigorosos em cada consultório.' },
];

const ODONTO_STEPS = [
  { step: '01', title: 'Agendamento Online', desc: 'Escolha o dentista, convênio e horário livre direto no sistema — sem espera no telefone.' },
  { step: '02', title: 'Diagnóstico & Odontograma', desc: 'Avaliação completa com mapeamento digital dente a dente e explicação sem termos difíceis.' },
  { step: '03', title: 'Acompanhamento no Portal', desc: 'Aprove seu orçamento, tire dúvidas no chat interno e acompanhe cada evolução do tratamento.' },
];

const ODONTO_REVIEWS = [
  { name: 'Renata Oliveira', treatment: 'Clareamento & Profilaxia', text: 'Eu sempre tive pavor de dentista, mas o ambiente é super calmo e a Dra. Camila explicou cada passo. Não senti nada de dor.' },
  { name: 'Marcos Vinícius', treatment: 'Implante Dentário 3D', text: 'Fiz o planejamento 3D com o Dr. Rafael e acompanhei todo o orçamento pelo portal. Transparência total do início ao fim.' },
  { name: 'Beatriz Cunha', treatment: 'Alinhadores Transparentes', text: 'Agendei pelo site em 1 minuto, fui atendida no horário certinho e já comecei meus alinhadores na mesma semana.' },
];

const ODONTO_FAQS = [
  { q: 'Quais convênios odontológicos são aceitos?', a: 'Atendemos Unimed Odonto, Amil Dental, Bradesco Dental, SulAmérica e OdontoPrev, além de atendimento particular com parcelamento em até 12x sem juros.' },
  { q: 'Tenho medo de dentista. Como funciona o atendimento?', a: 'Nossas consultas são sem pressa, com anestesia tópica antes de qualquer procedimento e explicação passo a passo para reduzir completamente a ansiedade.' },
  { q: 'Posso ir em caso de dor de dente urgente?', a: 'Sim! Clique no link Plantão 24h no topo ou rodapé para atendimento prioritário no mesmo dia, sem precisar criar conta antes.' },
  { q: 'A clínica possui estacionamento e acessibilidade?', a: 'Sim, contamos com estacionamento próprio para pacientes e acesso facilitado para idosos e cadeirantes.' },
];

const TREATMENTS = [
  { num: '01', id: 'avaliacao', name: 'Avaliação Digital & Profilaxia', duration: '40 min', price: 180, desc: 'Check-up completo com ultrassom sem dor e plano preventivo transparente.', dentistId: 'camila' },
  { num: '02', id: 'clareamento', name: 'Clareamento Dental a Laser', duration: '50 min', price: 850, desc: 'Protocolo seguro em consultório com controle de sensibilidade.', dentistId: 'camila' },
  { num: '03', id: 'implante', name: 'Implantes Dentários Guiados 3D', duration: '45 min', price: 2400, desc: 'Planejamento tomográfico e próteses artesanais em porcelana.', dentistId: 'rafael' },
  { num: '04', id: 'ortodontia', name: 'Ortodontia & Alinhadores Invisíveis', duration: '40 min', price: 1600, desc: 'Alinhamento discreto com previsão digital do seu novo sorriso.', dentistId: 'beatriz' },
];

const INSURANCES = ['Particular', 'Unimed Odonto', 'Amil Dental', 'Bradesco Dental', 'SulAmérica'];
const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

const UPPER_TEETH = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_TEETH = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

type ToothCondition = 'saudavel' | 'carie' | 'canal' | 'implante' | 'concluido';

const TOOTH_META: Record<ToothCondition, { label: string; pill: string; dot: string; price: number; procedure: string }> = {
  saudavel: { label: 'Saudável', pill: 'border-stone-200 bg-white text-stone-700', dot: 'bg-stone-300', price: 0, procedure: '' },
  carie: { label: 'Restauração', pill: 'border-amber-400 bg-amber-50 text-amber-900', dot: 'bg-amber-500', price: 290, procedure: 'Restauração em Resina' },
  canal: { label: 'Canal', pill: 'border-rose-400 bg-rose-50 text-rose-900', dot: 'bg-rose-500', price: 780, procedure: 'Tratamento de Canal' },
  implante: { label: 'Implante', pill: 'border-sky-400 bg-sky-50 text-sky-900', dot: 'bg-sky-500', price: 2400, procedure: 'Implante + Coroa' },
  concluido: { label: 'Concluído', pill: 'border-emerald-500 bg-emerald-50 text-emerald-900', dot: 'bg-emerald-600', price: 0, procedure: '' },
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
  { id: 'o1', protocol: '#OD-4102', patient: 'Lucas Andrade', dentistId: 'camila', treatment: 'Avaliação Digital & Profilaxia', insurance: 'Unimed Odonto', time: '09:00', price: 180, status: 'confirmada' },
  { id: 'o2', protocol: '#OD-4103', patient: 'Mariana Costa', dentistId: 'rafael', treatment: 'Implantes Dentários Guiados 3D', insurance: 'Particular', time: '10:00', price: 2400, status: 'em_atendimento' },
  { id: 'o3', protocol: '#OD-4104', patient: 'Fernando Lima', dentistId: 'beatriz', treatment: 'Ortodontia & Alinhadores Invisíveis', insurance: 'Particular', time: '14:00', price: 1600, status: 'aguardando' },
];

const SEED_CHAT: ChatMessage[] = [
  { id: 'oc-1', sender: 'admin', author: 'Recepção', text: 'Olá, Lucas! Seu plano de tratamento já está disponível na aba Plano & Orçamento. Qualquer dúvida, fale por aqui.', time: '09:15' },
  { id: 'oc-2', sender: 'client', author: 'Lucas Andrade', text: 'Obrigado! Consigo parcelar a restauração junto com o implante?', time: '09:22' },
];

const STATUS_BADGE: Record<ApptStatus, { label: string; cls: string }> = {
  aguardando: { label: 'Aguardando', cls: 'bg-amber-100 text-amber-800' },
  confirmada: { label: 'Confirmada', cls: 'bg-sky-100 text-sky-800' },
  em_atendimento: { label: 'Na Cadeira', cls: 'bg-violet-100 text-violet-800' },
  concluida: { label: 'Concluída', cls: 'bg-emerald-100 text-emerald-800' },
  cancelada: { label: 'Cancelada', cls: 'bg-rose-100 text-rose-800' },
};

const STORAGE_KEY = 'demo-odonto-saas-v5';
const CHAT_KEY = 'demo-odonto-chat-v3';

export function OdontoDemoPage({ params, onNavigate }: OdontoDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'OdontoVida Boutique',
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
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [selTreatment, setSelTreatment] = useState(TREATMENTS[0].id);
  const [selDentist, setSelDentist] = useState(DENTISTS[0].id);
  const [selInsurance, setSelInsurance] = useState('Particular');
  const [selTime, setSelTime] = useState('11:00');

  const EXTRA_KEY = 'demo-odonto-extra-v1';
  const INITIAL_TEETH: Record<number, ToothCondition> = {
    16: 'carie',
    21: 'concluido',
    36: 'canal',
    46: 'implante',
  };
  const INITIAL_EHR = [
    { date: '10/12/2026', author: 'Dra. Camila Medeiros', text: 'Profilaxia concluída sem sensibilidade. Indicada restauração preventiva no dente 16.' },
  ];
  const savedExtra = (() => {
    try {
      const raw = window.localStorage.getItem(EXTRA_KEY);
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  })();

  const [teeth, setTeeth] = useState<Record<number, ToothCondition>>(
    () => (savedExtra?.teeth as Record<number, ToothCondition> | undefined) ?? INITIAL_TEETH,
  );
  const [selectedTooth, setSelectedTooth] = useState<number>(16);
  const [budgetApproved, setBudgetApproved] = useState<boolean>(
    () => (savedExtra?.budgetApproved as boolean | undefined) ?? false,
  );

  const [ehrNotes, setEhrNotes] = useState(
    () => (savedExtra?.ehrNotes as typeof INITIAL_EHR | undefined) ?? INITIAL_EHR,
  );
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(EXTRA_KEY, JSON.stringify({ teeth, budgetApproved, ehrNotes }));
    } catch {
      // ignore
    }
  }, [teeth, budgetApproved, ehrNotes]);

  function resetDemo() {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(CHAT_KEY);
    window.localStorage.removeItem(EXTRA_KEY);
    setAppts(SEED_APPTS);
    setChatMessages(SEED_CHAT);
    setTeeth(INITIAL_TEETH);
    setBudgetApproved(false);
    setEhrNotes(INITIAL_EHR);
    notify('Demonstração odontológica restaurada para o estado inicial.');
  }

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

  const serif = { fontFamily: '"Playfair Display", Georgia, serif' };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1F2421]">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      <DemoRoleBar
        currentView={activeView === 'portal' && session ? (session.role === 'admin' ? 'admin' : 'client') : 'public'}
        onSelectView={(v: QuickRoleView) => {
          if (v === 'public') {
            setActiveView('public');
            return;
          }
          setSession({
            role: v,
            name: v === 'admin' ? `Dr. Rafael Nóbrega (${client.nome})` : 'Lucas Andrade (Paciente)',
            email: v === 'admin' ? 'dentista@demo.com' : 'paciente@demo.com',
          });
          setActiveView('portal');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        publicLabel="Site Público"
        clientLabel="Portal Paciente"
        adminLabel="Painel Dentista"
        onReset={resetDemo}
      />

      {toast && (
        <div className="fixed top-20 right-5 z-[90] flex max-w-sm items-center gap-2.5 rounded-2xl border border-[#2E473B]/20 bg-white px-4 py-3 text-sm font-medium text-[#2E473B] shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* KASKADE-STYLE EDITORIAL HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#E6E1D6] bg-[#F7F5F0]/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 sm:px-8">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            style={serif}
            className="text-lg font-semibold tracking-tight text-[#1F2421] sm:text-xl"
          >
            {client.nome}
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-9 text-sm text-stone-600 md:flex">
              <button type="button" onClick={() => scrollToSection('tratamentos')} className="transition hover:text-[#2E473B]">
                Tratamentos
              </button>
              <button type="button" onClick={() => scrollToSection('equipe')} className="transition hover:text-[#2E473B]">
                Corpo Clínico
              </button>
              <a href={urgencyUrl} target="_blank" rel="noreferrer" className="text-rose-700 hover:underline">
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
                  className="rounded-full border border-[#2E473B]/30 bg-white px-4 py-2 text-xs font-semibold text-[#2E473B] hover:bg-[#2E473B] hover:text-white"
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
                  className="rounded-full border border-stone-300 p-2 text-stone-500 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:border-[#2E473B] hover:text-[#2E473B]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-full bg-[#2E473B] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#1F332A]"
              >
                Agendar
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== AUTHENTICATED PORTALS ==================== */}
      {session && activeView === 'portal' ? (
        <div className="min-h-[calc(100vh-4.5rem)] py-10">
          {session.role === 'admin' ? (
            <div className="mx-auto grid max-w-6xl gap-6 px-5 sm:px-8 lg:grid-cols-12">
              <aside className="lg:col-span-3">
                <div className="rounded-3xl bg-white p-3 shadow-xs ring-1 ring-[#E6E1D6]">
                  <div className="px-3 py-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2E473B]">
                      Gestão Clínica
                    </div>
                    <div style={serif} className="mt-0.5 truncate text-base font-semibold text-[#1F2421]">
                      {client.nome}
                    </div>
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
                        className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
                          adminTab === id
                            ? 'bg-[#2E473B] text-white'
                            : 'text-stone-600 hover:bg-[#F7F5F0] hover:text-[#1F2421]'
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
                        <h1 style={serif} className="text-2xl font-semibold text-[#1F2421]">
                          Agenda de Hoje
                        </h1>
                        <p className="text-sm text-stone-500">Organizada por profissional.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBookingModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#2E473B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1F332A]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Novo Encaixe</span>
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      {DENTISTS.map((doc) => {
                        const list = appts.filter((a) => a.dentistId === doc.id);
                        return (
                          <div key={doc.id} className="rounded-3xl bg-white p-5 shadow-xs ring-1 ring-[#E6E1D6]">
                            <div className="border-b border-stone-100 pb-3">
                              <div className="text-sm font-bold text-[#1F2421]">{doc.name}</div>
                              <div className="text-xs text-stone-500">{doc.role}</div>
                            </div>
                            <div className="mt-3 space-y-3">
                              {list.length === 0 ? (
                                <div className="py-6 text-center text-xs text-stone-400">Sem horários hoje</div>
                              ) : (
                                list.map((a) => (
                                  <div key={a.id} className="rounded-2xl bg-[#F7F5F0] p-3.5">
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono-tech text-sm font-bold text-[#2E473B]">{a.time}</span>
                                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[a.status].cls}`}>
                                        {STATUS_BADGE[a.status].label}
                                      </span>
                                    </div>
                                    <div className="mt-2 text-sm font-semibold text-[#1F2421]">{a.patient}</div>
                                    <div className="text-xs text-stone-500">{a.treatment}</div>
                                    <div className="mt-3 flex gap-1.5">
                                      {a.status !== 'em_atendimento' && a.status !== 'concluida' && (
                                        <button
                                          type="button"
                                          onClick={() => setAppts((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'em_atendimento' } : x)))}
                                          className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"
                                        >
                                          Chamar
                                        </button>
                                      )}
                                      {a.status !== 'concluida' && (
                                        <button
                                          type="button"
                                          onClick={() => setAppts((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'concluida' } : x)))}
                                          className="rounded-full bg-[#2E473B] px-3 py-1 text-xs font-semibold text-white"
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
                  <div className="space-y-6 rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#E6E1D6]">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
                      <div>
                        <h1 style={serif} className="text-xl font-semibold text-[#1F2421]">
                          Odontograma — Lucas Andrade
                        </h1>
                        <p className="text-sm text-stone-500">Toque em um dente para alterar o diagnóstico.</p>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-stone-500">Orçamento total</div>
                        <div className="text-xl font-bold text-[#2E473B]">
                          R$ {odontogramaBudget.total.toLocaleString('pt-BR')}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="mb-2 text-xs font-semibold text-stone-400">Arcada Superior</div>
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
                                } ${selectedTooth === num ? 'ring-2 ring-[#2E473B] ring-offset-1' : ''}`}
                              >
                                <span>{num}</span>
                                <span className={`mt-1.5 h-2 w-2 rounded-full ${TOOTH_META[cond].dot}`} />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 text-xs font-semibold text-stone-400">Arcada Inferior</div>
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
                                } ${selectedTooth === num ? 'ring-2 ring-[#2E473B] ring-offset-1' : ''}`}
                              >
                                <span>{num}</span>
                                <span className={`mt-1.5 h-2 w-2 rounded-full ${TOOTH_META[cond].dot}`} />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#F7F5F0] p-4">
                      <div className="text-sm font-semibold text-[#1F2421]">
                        Dente #{selectedTooth} — definir status:
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(Object.keys(TOOTH_META) as ToothCondition[]).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setTeeth((prev) => ({ ...prev, [selectedTooth]: c }))}
                            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                              (teeth[selectedTooth] ?? 'saudavel') === c
                                ? 'bg-[#2E473B] text-white'
                                : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100'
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
                  <div className="space-y-5 rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#E6E1D6]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4">
                      <div>
                        <h1 style={serif} className="text-xl font-semibold text-[#1F2421]">
                          Prontuário — Lucas Andrade
                        </h1>
                        <p className="text-xs text-stone-500">Convênio Unimed Odonto</p>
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
                        className="w-full rounded-2xl border border-stone-200 bg-[#F7F5F0] p-3.5 text-sm outline-none focus:border-[#2E473B]"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="submit" className="rounded-full bg-[#2E473B] px-5 py-2 text-xs font-semibold text-white">
                          Registrar Evolução
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            notify('Receituário / Atestado Digital preparado para impressão.');
                            window.print();
                          }}
                          className="rounded-full border border-[#2E473B]/30 bg-white px-4 py-2 text-xs font-semibold text-[#2E473B] hover:bg-[#F7F5F0]"
                        >
                          Imprimir Receita / Atestado
                        </button>
                      </div>
                    </form>

                    <div className="space-y-3">
                      {ehrNotes.map((n, i) => (
                        <div key={i} className="rounded-2xl bg-[#F7F5F0] p-4 text-sm">
                          <div className="flex justify-between text-xs font-semibold text-stone-500">
                            <span>{n.author}</span>
                            <span>{n.date}</span>
                          </div>
                          <p className="mt-1.5 text-stone-700">{n.text}</p>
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
                    accentBg="bg-[#2E473B]"
                    surfaceBg="bg-[#F7F5F0]"
                  />
                )}

                {adminTab === 'financeiro' && (
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#E6E1D6]">
                      <div className="text-xs font-medium text-stone-500">Previsto Hoje</div>
                      <div className="mt-2 text-2xl font-bold text-[#1F2421]">R$ {finance.forecast.toLocaleString('pt-BR')}</div>
                    </div>
                    <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#E6E1D6]">
                      <div className="text-xs font-medium text-stone-500">Realizado</div>
                      <div className="mt-2 text-2xl font-bold text-[#2E473B]">R$ {finance.realized.toLocaleString('pt-BR')}</div>
                    </div>
                    <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#E6E1D6]">
                      <div className="text-xs font-medium text-stone-500">Orçamento Odontograma</div>
                      <div className="mt-2 text-2xl font-bold text-[#1F2421]">R$ {odontogramaBudget.total.toLocaleString('pt-BR')}</div>
                    </div>
                  </div>
                )}
              </main>
            </div>
          ) : (
            <div className="mx-auto max-w-4xl px-5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 style={serif} className="text-3xl font-semibold text-[#1F2421]">
                    Olá, Lucas Andrade
                  </h1>
                  <p className="text-sm text-stone-500">Portal do Paciente · {client.nome}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(true)}
                  className="rounded-full bg-[#2E473B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F332A]"
                >
                  + Agendar Consulta
                </button>
              </div>

              <div className="mt-7 flex gap-2 border-b border-[#E6E1D6]">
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
                        ? 'border-[#2E473B] text-[#2E473B]'
                        : 'border-transparent text-stone-500 hover:text-[#1F2421]'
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
                        <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5 shadow-xs ring-1 ring-[#E6E1D6]">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-base font-bold text-[#1F2421]">{a.treatment}</span>
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[a.status].cls}`}>
                                {STATUS_BADGE[a.status].label}
                              </span>
                            </div>
                            <div className="mt-1 text-sm text-stone-500">
                              Hoje às {a.time} · {doc?.name} · {a.insurance} ({a.protocol})
                            </div>
                          </div>
                          {a.status !== 'cancelada' && a.status !== 'concluida' && (
                            <button
                              type="button"
                              onClick={() => setAppts((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'cancelada' } : x)))}
                              className="rounded-full border border-stone-200 px-4 py-1.5 text-xs font-semibold text-stone-600 hover:border-rose-400 hover:text-rose-600"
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
                  <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#E6E1D6]">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-5">
                      <div>
                        <h2 style={serif} className="text-xl font-semibold text-[#1F2421]">
                          Orçamento do seu Odontograma
                        </h2>
                        <p className="text-sm text-stone-500">
                          Total: <strong>R$ {odontogramaBudget.total.toLocaleString('pt-BR')}</strong> (em até 12x)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBudgetApproved(true);
                          notify('Orçamento aprovado online!');
                        }}
                        className={`rounded-full px-5 py-2.5 text-sm font-semibold ${
                          budgetApproved ? 'bg-emerald-50 text-emerald-800' : 'bg-[#2E473B] text-white'
                        }`}
                      >
                        {budgetApproved ? '✓ Orçamento Aprovado' : 'Aprovar Orçamento'}
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-stone-100">
                      {odontogramaBudget.items.map((item) => (
                        <div key={item.tooth} className="flex items-center justify-between py-3.5 text-sm">
                          <span className="text-stone-700">
                            <strong>Dente {item.tooth}</strong> — {item.procedure}
                          </span>
                          <span className="font-bold text-[#1F2421]">R$ {item.price}</span>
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
                    accentBg="bg-[#2E473B]"
                    surfaceBg="bg-[#F7F5F0]"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ==================== KASKADE-INSPIRED EDITORIAL PUBLIC SITE ==================== */
        <>
          {/* CENTERED EDITORIAL HERO + PANORAMIC PHOTO BELOW */}
          <section className="mx-auto max-w-5xl px-5 pt-16 pb-12 text-center sm:px-8 sm:pt-24">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD8CA] bg-white px-4 py-1.5 text-xs font-medium text-stone-600">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>
                {client.nota} no Google ({client.aval} avaliações) · {client.bairro}
              </span>
            </div>

            <h1
              style={serif}
              className="mx-auto mt-6 max-w-3xl text-4xl font-medium leading-[1.1] tracking-tight text-[#1F2421] sm:text-6xl"
            >
              Odontologia pensada para sua <em className="text-[#2E473B]">calma</em> e confiança.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-stone-600">
              Ambiente acolhedor, planejamento digital por odontograma e agendamento online direto
              na agenda da <strong>{client.nome}</strong>.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-full bg-[#2E473B] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1F332A]"
              >
                Agendar Avaliação
              </button>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="rounded-full border border-stone-300 bg-white px-7 py-3.5 text-sm font-semibold text-[#1F2421] transition hover:border-[#2E473B]"
              >
                Acessar Portal / Admin
              </button>
            </div>

            {/* Wide Panoramic Clinic Photo */}
            <div className="mt-14 overflow-hidden rounded-[2rem] shadow-xl shadow-stone-900/5">
              <img
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1400&q=85"
                alt="Interior minimalista do consultório"
                className="h-64 w-full object-cover sm:h-[420px]"
              />
            </div>

            {/* Minimalist Trust Strip */}
            <div className="mt-10 grid grid-cols-3 divide-x divide-[#DFD8CA] border-y border-[#DFD8CA] py-6 text-center">
              <div>
                <div style={serif} className="text-2xl font-semibold text-[#2E473B] sm:text-3xl">
                  {client.nota}★
                </div>
                <div className="mt-1 text-xs text-stone-500">{client.aval} pacientes</div>
              </div>
              <div>
                <div style={serif} className="text-2xl font-semibold text-[#1F2421] sm:text-3xl">
                  3D
                </div>
                <div className="mt-1 text-xs text-stone-500">Odontograma Digital</div>
              </div>
              <div>
                <div style={serif} className="text-2xl font-semibold text-[#1F2421] sm:text-3xl">
                  12x
                </div>
                <div className="mt-1 text-xs text-stone-500">Convênios &amp; Parcelamento</div>
              </div>
            </div>
          </section>

          {/* EDITORIAL NUMBERED TREATMENTS LIST (Completely different from card grids!) */}
          <section id="tratamentos" className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2E473B]">
                  Especialidades
                </div>
                <h2 style={serif} className="mt-2 text-3xl font-medium text-[#1F2421] sm:text-4xl">
                  Tratamentos realizados
                </h2>
              </div>
              <span className="text-xs text-stone-500">
                Convênios: {INSURANCES.slice(1).join(' · ')}
              </span>
            </div>

            <div className="mt-10 divide-y divide-[#DFD8CA] border-y border-[#DFD8CA]">
              {TREATMENTS.map((t) => (
                <div
                  key={t.id}
                  className="group flex flex-col justify-between gap-4 py-7 transition sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-5">
                    <span className="font-mono-tech text-xs text-stone-400">{t.num}</span>
                    <div>
                      <h3 style={serif} className="text-xl font-medium text-[#1F2421] sm:text-2xl">
                        {t.name}
                      </h3>
                      <p className="mt-1 max-w-md text-sm text-stone-600">{t.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-6 pl-9 sm:justify-end sm:pl-0">
                    <div className="text-left sm:text-right">
                      <div className="text-sm font-bold text-[#2E473B]">R$ {t.price}</div>
                      <div className="inline-flex items-center gap-1 text-xs text-stone-400">
                        <Clock className="h-3 w-3" /> {t.duration}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelTreatment(t.id);
                        setSelDentist(t.dentistId);
                        setBookingModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#2E473B] px-4 py-2 text-xs font-semibold text-[#2E473B] transition hover:bg-[#2E473B] hover:text-white"
                    >
                      <span>Agendar</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SPECIALISTS IN WARM SAND CARDS */}
          <section id="equipe" className="bg-[#EFECE4] py-20">
            <div className="mx-auto max-w-5xl px-5 sm:px-8">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2E473B]">
                Equipe Especializada
              </div>
              <h2 style={serif} className="mt-2 text-3xl font-medium text-[#1F2421] sm:text-4xl">
                Corpo Clínico
              </h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {DENTISTS.map((doc) => (
                  <div key={doc.id} className="flex flex-col justify-between rounded-3xl bg-[#F7F5F0] p-6">
                    <div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2E473B] text-sm font-semibold text-white">
                        {doc.initials}
                      </div>
                      <h3 style={serif} className="mt-5 text-xl font-medium text-[#1F2421]">
                        {doc.name}
                      </h3>
                      <div className="mt-1 text-xs font-semibold text-[#2E473B]">{doc.cro}</div>
                      <div className="mt-0.5 text-xs font-medium text-stone-500">{doc.role}</div>
                      <p className="mt-3 text-sm leading-relaxed text-stone-600">{doc.bio}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelDentist(doc.id);
                        setBookingModalOpen(true);
                      }}
                      className="mt-5 self-start text-xs font-semibold text-[#2E473B] hover:underline"
                    >
                      Ver horários disponíveis →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* PILLARS + 3-STEP PATIENT JOURNEY */}
          <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2E473B]">
                  Nosso Diferencial
                </div>
                <h2 style={serif} className="mt-2 text-3xl font-medium text-[#1F2421]">
                  Tecnologia clínica com acolhimento real.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-stone-600">
                  Cada detalhe da <strong>{client.nome}</strong> foi pensado para substituir a
                  sensação fria de consultório por uma experiência tranquila e previsível.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
                {ODONTO_PILLARS.map((p) => (
                  <div key={p.title} className="rounded-2xl border border-[#DFD8CA] bg-white p-5">
                    <ShieldCheck className="h-5 w-5 text-[#2E473B]" />
                    <h3 className="mt-3 text-base font-bold text-[#1F2421]">{p.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3-Step Journey */}
            <div className="mt-16 rounded-3xl bg-[#2E473B] p-8 text-white sm:p-10">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5D8CE]">
                Como Funciona
              </div>
              <h3 style={serif} className="mt-2 text-2xl font-medium sm:text-3xl">
                Sua jornada em 3 passos simples
              </h3>
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {ODONTO_STEPS.map((s) => (
                  <div key={s.step} className="border-t border-white/20 pt-4">
                    <div className="font-mono-tech text-xs text-[#C5D8CE]">{s.step}</div>
                    <div className="mt-2 text-base font-bold text-white">{s.title}</div>
                    <p className="mt-1.5 text-sm leading-relaxed text-emerald-100/80">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* PATIENT REVIEWS */}
          <section className="border-t border-[#E6E1D6] bg-white py-20">
            <div className="mx-auto max-w-5xl px-5 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2E473B]">
                    Depoimentos
                  </div>
                  <h2 style={serif} className="mt-2 text-3xl font-medium text-[#1F2421]">
                    O que dizem nossos pacientes
                  </h2>
                </div>
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F2421]">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>{client.nota} no Google ({client.aval} avaliações)</span>
                </div>
              </div>

              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {ODONTO_REVIEWS.map((r) => (
                  <div key={r.name} className="flex flex-col justify-between rounded-3xl bg-[#F7F5F0] p-6">
                    <p className="text-sm leading-relaxed text-stone-700">“{r.text}”</p>
                    <div className="mt-5 border-t border-[#E6E1D6] pt-4">
                      <div className="text-sm font-bold text-[#1F2421]">{r.name}</div>
                      <div className="text-xs text-[#2E473B]">{r.treatment}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ + HOURS */}
          <section className="mx-auto max-w-4xl px-5 py-20 sm:px-8">
            <h2 style={serif} className="text-center text-3xl font-medium text-[#1F2421]">
              Perguntas Frequentes
            </h2>
            <div className="mt-8 divide-y divide-[#DFD8CA] border-y border-[#DFD8CA]">
              {ODONTO_FAQS.map((f, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={f.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-[#1F2421]"
                    >
                      <span>{f.q}</span>
                      <ChevronDown className={`h-4 w-4 shrink-0 text-[#2E473B] transition ${open ? 'rotate-180' : ''}`} />
                    </button>
                    {open && <p className="pb-5 text-sm leading-relaxed text-stone-600">{f.a}</p>}
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#EFECE4] p-6 text-sm">
              <div>
                <div className="font-bold text-[#1F2421]">Horário de Funcionamento</div>
                <div className="mt-1 text-xs text-stone-600">
                  Segunda a Sexta: 08h às 19h · Sábado: 08h às 13h · Plantão Urgência 24h
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-full bg-[#2E473B] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#1F332A]"
              >
                Agendar Horário
              </button>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="bg-[#1F2421] py-12 text-stone-400">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 text-sm sm:px-8">
              <div>
                <div style={serif} className="text-lg font-medium text-white">
                  {client.nome}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-4 text-xs">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[#A7C4B5]" /> {client.endereco}</span>
                  <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-[#A7C4B5]" /> {client.telFormatted}</span>
                </div>
              </div>
              <a href={urgencyUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 hover:text-white">
                <AlertCircle className="h-4 w-4" />
                <span>Urgência Odontológica 24h</span>
              </a>
            </div>
          </footer>
        </>
      )}

      {/* BOOKING MODAL */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" onClick={() => setBookingModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4">
              <h3 style={serif} className="text-xl font-semibold text-[#1F2421]">
                Agendar Consulta
              </h3>
              <button type="button" onClick={() => setBookingModalOpen(false)} className="text-stone-400 hover:text-stone-700">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-stone-600">Tratamento</label>
                <select value={selTreatment} onChange={(e) => setSelTreatment(e.target.value)} className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm">
                  {TREATMENTS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-stone-600">Dentista</label>
                  <select value={selDentist} onChange={(e) => setSelDentist(e.target.value)} className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm">
                    {DENTISTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600">Convênio</label>
                  <select value={selInsurance} onChange={(e) => setSelInsurance(e.target.value)} className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm">
                    {INSURANCES.map((ins) => <option key={ins} value={ins}>{ins}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600">Horário (Hoje)</label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const busy = busySlotsForDentist.has(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={busy}
                        onClick={() => setSelTime(slot)}
                        className={`rounded-xl py-2 text-xs font-semibold ${
                          busy ? 'cursor-not-allowed bg-stone-100 text-stone-400 line-through' : selTime === slot ? 'bg-[#2E473B] text-white' : 'border border-stone-200 text-stone-700 hover:border-[#2E473B]'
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
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2E473B] py-3.5 text-sm font-semibold text-white hover:bg-[#1F332A]"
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
