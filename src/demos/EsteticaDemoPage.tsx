import { useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  DollarSign,
  FileSignature,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoAuthModal, type DemoSession } from './DemoAuthModal';
import { type ChatThread, DemoChatPanel } from './DemoChatPanel';
import { DemoMiniChart } from './DemoMiniChart';
import { DemoPortalLayout } from './DemoPortalLayout';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import {
  type DemoNotification,
  DemoRoleBar,
  DemoToast,
  type QuickRoleView,
} from './DemoRoleBar';
import { getDemoClient, scrollToSection } from './demoUtils';

interface EsteticaDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type TreatmentCategory = 'Todos' | 'Faciais' | 'Corporais' | 'Laser' | 'Harmonização';
type SessionStatus = 'agendada' | 'confirmada' | 'concluida' | 'cancelada';

interface TreatmentItem {
  id: string;
  name: string;
  category: Exclude<TreatmentCategory, 'Todos'>;
  duration: string;
  singlePrice: number;
  packageSessions: number;
  packagePrice: number;
  room: string;
  professional: string;
  desc: string;
  imageUrl: string;
}

interface ClientPackage {
  id: string;
  name: string;
  totalSessions: number;
  usedSessions: number;
  expiresAt: string;
}

interface EsteticaAppointment {
  id: string;
  clientName: string;
  treatment: string;
  professional: string;
  room: string;
  date: string;
  time: string;
  price: number;
  packageId?: string;
  status: SessionStatus;
}

interface SupplyItem {
  id: string;
  name: string;
  qty: number;
  minQty: number;
  unit: string;
}

const STORAGE_KEY = 'demo-estetica-clinica-v1';

const TREATMENTS: TreatmentItem[] = [
  {
    id: 'tr-laser',
    name: 'Depilação a Laser Soprano Ice',
    category: 'Laser',
    duration: '30 min',
    singlePrice: 180,
    packageSessions: 10,
    packagePrice: 1390,
    room: 'Sala Laser 01',
    professional: 'Dra. Larissa Monteiro',
    desc: 'Tecnologia de resfriamento contínuo para conforto máximo e resultados progressivos desde a 1ª sessão.',
    imageUrl: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'tr-limpeza',
    name: 'Limpeza de Pele Diamante + LED',
    category: 'Faciais',
    duration: '60 min',
    singlePrice: 190,
    packageSessions: 4,
    packagePrice: 640,
    room: 'Cabine Facial 02',
    professional: 'Est. Camila Duarte',
    desc: 'Extração delicada, peeling de diamante, máscara calmante e fotobiomodulação em LED.',
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'tr-botox',
    name: 'Toxina Botulínica Preventiva (3 regiões)',
    category: 'Harmonização',
    duration: '40 min',
    singlePrice: 1150,
    packageSessions: 2,
    packagePrice: 2050,
    room: 'Consultório Biomédico',
    professional: 'Dra. Larissa Monteiro',
    desc: 'Aplicação personalizada preservando a naturalidade da expressão facial com retorno de revisão incluso.',
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'tr-drenagem',
    name: 'Drenagem Linfática Método Renata',
    category: 'Corporais',
    duration: '50 min',
    singlePrice: 160,
    packageSessions: 8,
    packagePrice: 1040,
    room: 'Cabine Corporal 03',
    professional: 'Est. Juliana Paiva',
    desc: 'Redução imediata de retenção de líquidos, melhora da circulação e contorno corporal.',
    imageUrl: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80',
  },
];

const INITIAL_PACKAGES: ClientPackage[] = [
  {
    id: 'pkg-laser',
    name: 'Pacote Depilação a Laser (10 sessões)',
    totalSessions: 10,
    usedSessions: 7,
    expiresAt: '30/06/2027',
  },
  {
    id: 'pkg-drenagem',
    name: 'Protocolo Drenagem Linfática (8 sessões)',
    totalSessions: 8,
    usedSessions: 3,
    expiresAt: '15/04/2027',
  },
];

const INITIAL_APPOINTMENTS: EsteticaAppointment[] = [
  {
    id: 'ap-1',
    clientName: 'Mariana Alencar',
    treatment: 'Depilação a Laser Soprano Ice (Sessão 8/10)',
    professional: 'Dra. Larissa Monteiro',
    room: 'Sala Laser 01',
    date: 'Hoje',
    time: '15:00',
    price: 180,
    packageId: 'pkg-laser',
    status: 'confirmada',
  },
  {
    id: 'ap-2',
    clientName: 'Fernanda Nóbrega',
    treatment: 'Limpeza de Pele Diamante + LED',
    professional: 'Est. Camila Duarte',
    room: 'Cabine Facial 02',
    date: 'Hoje',
    time: '16:30',
    price: 190,
    status: 'agendada',
  },
  {
    id: 'ap-3',
    clientName: 'Patrícia Lima',
    treatment: 'Toxina Botulínica Preventiva (3 regiões)',
    professional: 'Dra. Larissa Monteiro',
    room: 'Consultório Biomédico',
    date: 'Amanhã',
    time: '10:00',
    price: 1150,
    status: 'agendada',
  },
];

const INITIAL_SUPPLIES: SupplyItem[] = [
  { id: 'sup-1', name: 'Toxina Botulínica 100U', qty: 6, minQty: 4, unit: 'frascos' },
  { id: 'sup-2', name: 'Ácido Hialurônico 1ml', qty: 3, minQty: 5, unit: 'seringas' },
  { id: 'sup-3', name: 'Gel Condutor Laser 5kg', qty: 9, minQty: 3, unit: 'galões' },
  { id: 'sup-4', name: 'Máscara Calmante Pós-Peeling', qty: 4, minQty: 4, unit: 'potes' },
];

const RETURN_ALERTS = [
  { id: 'ret-1', client: 'Mariana Alencar', procedure: 'Toxina Botulínica', lastDate: 'Há 5 meses', suggestion: 'Janela ideal para manutenção preventiva' },
  { id: 'ret-2', client: 'Beatriz Gomes', procedure: 'Limpeza de Pele Diamante', lastDate: 'Há 35 dias', suggestion: 'Retorno mensal recomendado' },
  { id: 'ret-3', client: 'Sofia Vasconcelos', procedure: 'Bioestimulador de Colágeno', lastDate: 'Há 60 dias', suggestion: '2ª sessão do protocolo' },
];

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'est-1',
    contactName: 'Recepção & Concierge',
    contactRole: 'Agendamentos e pacotes',
    unreadByClient: 0,
    unreadByAdmin: 0,
    messages: [
      {
        id: 'em-1',
        sender: 'admin',
        author: 'Recepção & Concierge',
        text: 'Olá, Mariana! Sua 8ª sessão de Laser está confirmada para hoje às 15h na Sala Laser 01. Lembre-se de evitar exposição solar direta.',
        time: '10:00',
      },
    ],
  },
  {
    id: 'est-2',
    contactName: 'Dra. Larissa Monteiro',
    contactRole: 'Biomédica Esteta · CRBM',
    unreadByClient: 1,
    unreadByAdmin: 0,
    messages: [
      {
        id: 'em-2',
        sender: 'admin',
        author: 'Dra. Larissa Monteiro',
        text: 'Oi Mariana! Vi sua ficha de anamnese atualizada. Tudo certo para o protocolo de hoje!',
        time: '11:20',
      },
    ],
  },
];

export function EsteticaDemoPage({ params, onNavigate }: EsteticaDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Maison Lumière Estética',
    bairro: 'Mirante',
    nota: '5.0',
    aval: '412',
    tel: '83999957453',
    endereco: 'Mirante, Campina Grande - PB',
  });

  const saved = (() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  })();

  const [session, setSession] = useState<DemoSession | null>(null);
  const [activeView, setActiveView] = useState<'public' | 'portal'>('public');
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [clientTab, setClientTab] = useState<'pacotes' | 'agenda' | 'anamnese' | 'chat'>('pacotes');
  const [adminTab, setAdminTab] = useState<'agenda' | 'comissoes' | 'estoque' | 'chat'>('agenda');
  const [adminStatusFilter, setAdminStatusFilter] = useState<'todos' | SessionStatus>('todos');
  const [clientAgendaFilter, setClientAgendaFilter] = useState<'proximas' | 'historico'>('proximas');

  const [catFilter, setCatFilter] = useState<TreatmentCategory>('Todos');
  const [finderRegion, setFinderRegion] = useState<'Todas' | 'Rosto' | 'Corpo' | 'Pelos'>('Todas');
  const [finderGoal, setFinderGoal] = useState<'Todos' | 'Rejuvenescimento' | 'Depilação' | 'Contorno'>('Todos');
  const [beforeAfterPct, setBeforeAfterPct] = useState(55);
  const [bookingModal, setBookingModal] = useState<TreatmentItem | null>(null);
  const [bookingTime, setBookingTime] = useState('14:00');
  const [bookingMode, setBookingMode] = useState<'avulso' | 'pacote'>('avulso');

  const [packages, setPackages] = useState<ClientPackage[]>(
    () => (saved?.packages as ClientPackage[] | undefined) ?? INITIAL_PACKAGES,
  );
  const [appointments, setAppointments] = useState<EsteticaAppointment[]>(
    () => (saved?.appointments as EsteticaAppointment[] | undefined) ?? INITIAL_APPOINTMENTS,
  );
  const [supplies, setSupplies] = useState<SupplyItem[]>(
    () => (saved?.supplies as SupplyItem[] | undefined) ?? INITIAL_SUPPLIES,
  );
  const [anamnese, setAnamnese] = useState<{
    skinType: string;
    allergies: string;
    pregnant: string;
    termSigned: boolean;
  }>(
    () =>
      (saved?.anamnese as
        | { skinType: string; allergies: string; pregnant: string; termSigned: boolean }
        | undefined) ?? {
        skinType: 'Mista / Fototipo III',
        allergies: 'Nenhuma alergia relatada',
        pregnant: 'Não',
        termSigned: false,
      },
  );
  const [sentReturns, setSentReturns] = useState<string[]>(
    () => (saved?.sentReturns as string[] | undefined) ?? [],
  );
  const [threads, setThreads] = useState<ChatThread[]>(
    () => (saved?.threads as ChatThread[] | undefined) ?? INITIAL_THREADS,
  );
  const [activeThreadId, setActiveThreadId] = useState(INITIAL_THREADS[0].id);
  const [notifications, setNotifications] = useState<DemoNotification[]>(
    () => (saved?.notifications as DemoNotification[] | undefined) ?? [],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ packages, appointments, supplies, anamnese, sentReturns, threads, notifications }),
      );
    } catch {
      // ignore
    }
  }, [packages, appointments, supplies, anamnese, sentReturns, threads, notifications]);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  function pushNotification(targetRole: 'client' | 'admin', title: string, body: string, actionTab?: string) {
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [
      { id: `es-${Date.now()}-${Math.random()}`, targetRole, title, body, time, read: false, actionTab },
      ...prev,
    ]);
  }

  function handleQuickRole(view: QuickRoleView) {
    if (view === 'public') {
      setActiveView('public');
      return;
    }
    setSession({
      role: view,
      name: view === 'admin' ? `Gestão · ${client.nome}` : 'Mariana Alencar (Cliente)',
      email: view === 'admin' ? 'gestao@estetica.demo' : 'mariana@estetica.demo',
    });
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetDemo() {
    window.localStorage.removeItem(STORAGE_KEY);
    setPackages(INITIAL_PACKAGES);
    setAppointments(INITIAL_APPOINTMENTS);
    setSupplies(INITIAL_SUPPLIES);
    setAnamnese({ skinType: 'Mista / Fototipo III', allergies: 'Nenhuma alergia relatada', pregnant: 'Não', termSigned: false });
    setSentReturns([]);
    setThreads(INITIAL_THREADS);
    setNotifications([]);
    notify('Demonstração da clínica restaurada.');
  }

  function confirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingModal) return;
    if (bookingMode === 'pacote') {
      const newPkgId = `pkg-${Date.now()}`;
      setPackages((prev) => [
        {
          id: newPkgId,
          name: `Pacote ${bookingModal.name} (${bookingModal.packageSessions} sessões)`,
          totalSessions: bookingModal.packageSessions,
          usedSessions: 0,
          expiresAt: '31/12/2027',
        },
        ...prev,
      ]);
      setAppointments((prev) => [
        {
          id: `ap-${Date.now()}`,
          clientName: 'Mariana Alencar',
          treatment: `${bookingModal.name} (Sessão 1/${bookingModal.packageSessions})`,
          professional: bookingModal.professional,
          room: bookingModal.room,
          date: 'Amanhã',
          time: bookingTime,
          price: bookingModal.packagePrice,
          packageId: newPkgId,
          status: 'agendada',
        },
        ...prev,
      ]);
      pushNotification('admin', `Novo pacote fechado · ${bookingModal.name}`, `R$ ${bookingModal.packagePrice} · ${bookingModal.room}`, 'agenda');
      notify('Pacote contratado e 1ª sessão agendada no seu portal!');
    } else {
      setAppointments((prev) => [
        {
          id: `ap-${Date.now()}`,
          clientName: 'Mariana Alencar',
          treatment: bookingModal.name,
          professional: bookingModal.professional,
          room: bookingModal.room,
          date: 'Amanhã',
          time: bookingTime,
          price: bookingModal.singlePrice,
          status: 'agendada',
        },
        ...prev,
      ]);
      pushNotification('admin', `Novo agendamento · ${bookingModal.name}`, `Amanhã às ${bookingTime} (${bookingModal.room})`, 'agenda');
      notify(`Sessão agendada para amanhã às ${bookingTime}!`);
    }
    setBookingModal(null);
    handleQuickRole('client');
    setClientTab(bookingMode === 'pacote' ? 'pacotes' : 'agenda');
  }

  function scheduleFromPackage(pkg: ClientPackage) {
    if (pkg.usedSessions >= pkg.totalSessions) {
      notify('Todas as sessões deste pacote já foram utilizadas.');
      return;
    }
    setAppointments((prev) => [
      {
        id: `ap-${Date.now()}`,
        clientName: 'Mariana Alencar',
        treatment: `${pkg.name.replace(/\s*\(.+\)/, '')} (Sessão ${pkg.usedSessions + 1}/${pkg.totalSessions})`,
        professional: 'Dra. Larissa Monteiro',
        room: 'Sala Laser 01',
        date: 'Próx. Quinta',
        time: '11:00',
        price: 0,
        packageId: pkg.id,
        status: 'agendada',
      },
      ...prev,
    ]);
    pushNotification('admin', `Sessão de pacote agendada`, `Mariana Alencar · ${pkg.name}`, 'agenda');
    notify('Próxima sessão agendada! O saldo será abatido na conclusão.');
    setClientTab('agenda');
  }

  function updateApptStatus(id: string, status: SessionStatus) {
    const target = appointments.find((a) => a.id === id);
    if (!target) return;
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    if (status === 'concluida' && target.status !== 'concluida' && target.packageId) {
      setPackages((prev) =>
        prev.map((p) =>
          p.id === target.packageId
            ? { ...p, usedSessions: Math.min(p.totalSessions, p.usedSessions + 1) }
            : p,
        ),
      );
      pushNotification('client', 'Sessão concluída · Saldo atualizado', `${target.treatment} registrada no seu pacote.`, 'pacotes');
      notify('Sessão concluída e abatida automaticamente do pacote da cliente!');
      return;
    }
    notify(`Status atualizado para "${status}".`);
  }

  function restockSupply(id: string) {
    setSupplies((prev) => prev.map((s) => (s.id === id ? { ...s, qty: s.qty + 5 } : s)));
    notify('Entrada de +5 unidades registrada no estoque!');
  }

  function sendReturnReminder(ret: (typeof RETURN_ALERTS)[number]) {
    if (sentReturns.includes(ret.id)) return;
    setSentReturns((prev) => [...prev, ret.id]);
    pushNotification('client', `Lembrete de manutenção · ${ret.procedure}`, `${ret.suggestion}. Agende pelo seu portal!`, 'agenda');
    notify(`Lembrete de retorno enviado para ${ret.client}!`);
  }

  function selectThread(threadId: string) {
    setActiveThreadId(threadId);
    const role = session?.role === 'admin' ? 'admin' : 'client';
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadByClient: role === 'client' ? 0 : t.unreadByClient,
              unreadByAdmin: role === 'admin' ? 0 : t.unreadByAdmin,
            }
          : t,
      ),
    );
  }

  function sendChatMessage(threadId: string, text: string) {
    const role = session?.role === 'admin' ? 'admin' : 'client';
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadByClient: role === 'admin' ? t.unreadByClient + 1 : 0,
              unreadByAdmin: role === 'client' ? t.unreadByAdmin + 1 : 0,
              messages: [
                ...t.messages,
                {
                  id: `ecm-${Date.now()}`,
                  sender: role,
                  author: role === 'admin' ? t.contactName : 'Mariana Alencar',
                  text,
                  time,
                },
              ],
            }
          : t,
      ),
    );
    pushNotification(role === 'admin' ? 'client' : 'admin', 'Nova mensagem da clínica', text, 'chat');
    notify('Mensagem enviada.');
  }

  const visibleTreatments =
    catFilter === 'Todos' ? TREATMENTS : TREATMENTS.filter((t) => t.category === catFilter);
  const currentQuickView: QuickRoleView =
    activeView === 'public' ? 'public' : session?.role === 'admin' ? 'admin' : 'client';

  const editorialSerif = { fontFamily: '"Cormorant Garamond", Georgia, serif' };

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#1C1B1A]">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      <DemoRoleBar
        currentView={currentQuickView}
        onSelectView={handleQuickRole}
        publicLabel="Site & Protocolos"
        clientLabel="Área da Cliente"
        adminLabel="Gestão Clínica"
        onReset={resetDemo}
        notifications={notifications}
        onNotificationClick={(n) => {
          setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
          handleQuickRole(n.targetRole);
          if (n.targetRole === 'client' && n.actionTab) setClientTab(n.actionTab as typeof clientTab);
          if (n.targetRole === 'admin' && n.actionTab) setAdminTab(n.actionTab as typeof adminTab);
        }}
        onMarkAllRead={() => setNotifications((prev) => prev.map((x) => ({ ...x, read: true })))}
      />

      <DemoToast message={toast} />

      <DemoAuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLogin={(s) => {
          setSession(s);
          setActiveView('portal');
          setAuthOpen(false);
        }}
        businessName={client.nome}
        clientLabel="Cliente / Paciente"
        adminLabel="Gestão / Biomédica"
        theme="orange"
      />

      {/* TOP ANNOUNCEMENT BAR (Laser & Co style) */}
      {activeView === 'public' && (
        <div className="bg-[#3A1219] px-4 py-2 text-center text-[11px] font-medium tracking-wider text-[#F5E6E8]">
          ✦ Protocolos a Laser, Facial &amp; Harmonização em até <strong>12x sem juros</strong> · Avaliação personalizada em {client.bairro}
        </div>
      )}

      {/* HEADER (Clean Ivory + Burgundy/Gold Accent) */}
      <header className="sticky top-0 z-30 border-b border-[#EAE3DC] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-8">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex min-w-0 flex-1 items-center gap-2 text-left sm:flex-initial sm:gap-2.5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4A1C28] text-[#E3C798]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div style={editorialSerif} className="truncate text-base font-semibold tracking-tight text-[#231418] sm:text-xl">
                {client.nome}
              </div>
            </div>
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-6 text-xs font-semibold text-zinc-600 md:flex">
              <button type="button" onClick={() => scrollToSection('categorias')} className="transition hover:text-[#6B2A3A]">
                Tratamentos
              </button>
              <button type="button" onClick={() => scrollToSection('queridinhos')} className="transition hover:text-[#6B2A3A]">
                Mais Procurados
              </button>
              <button type="button" onClick={() => scrollToSection('tecnologias')} className="transition hover:text-[#6B2A3A]">
                Tecnologias
              </button>
              <button type="button" onClick={() => scrollToSection('jornada')} className="transition hover:text-[#6B2A3A]">
                Como Funciona
              </button>
              <button type="button" onClick={() => scrollToSection('especialistas')} className="transition hover:text-[#6B2A3A]">
                Especialistas
              </button>
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#E2D4D8] bg-[#FAF4F6] px-2.5 py-1.5 text-[11px] font-bold text-[#4A1C28] hover:bg-[#F3E6EA] sm:gap-1.5 sm:px-3.5 sm:text-xs"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">{activeView === 'portal' ? 'Site' : 'Portal'}</span>
                  <span className="hidden sm:inline">{activeView === 'portal' ? 'Ver Site' : 'Meu Portal'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="shrink-0 rounded-full border border-zinc-200 p-1.5 text-zinc-500 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-zinc-200 px-2.5 py-1.5 text-[11px] font-bold text-zinc-800 hover:border-[#6B2A3A] hover:text-[#6B2A3A] sm:gap-1.5 sm:px-3.5 sm:text-xs"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Entrar</span>
                <span className="hidden sm:inline">Área da Cliente</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setBookingModal(TREATMENTS[0])}
                className="whitespace-nowrap rounded-full bg-[#4A1C28] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#6B2A3A] sm:px-4 sm:py-2 sm:text-xs"
              >
                <span className="sm:hidden">Agendar</span>
                <span className="hidden sm:inline">Agendar Online</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== PORTALS ==================== */}
      {session && activeView === 'portal' ? (
        session.role === 'admin' ? (
          <DemoPortalLayout
            variant="burgundy"
            badge="Gestão Clínica · Painel Executivo"
            title={client.nome}
            subtitle="Agenda inteligente por sala e equipamento, baixa automática de pacotes, comissões, CRM de retorno e controle de insumos."
            activeId={adminTab}
            onSelect={(id) => setAdminTab(id as typeof adminTab)}
            onBackToSite={() => setActiveView('public')}
            backLabel="Voltar ao Site da Clínica"
            items={[
              {
                id: 'agenda',
                label: 'Agenda & Salas',
                icon: Calendar,
                badge: appointments.filter((a) => a.status !== 'concluida' && a.status !== 'cancelada').length,
              },
              { id: 'comissoes', label: 'Comissões & Retorno', icon: Bell, badge: RETURN_ALERTS.length - sentReturns.length },
              {
                id: 'estoque',
                label: 'Faturamento & Insumos',
                icon: Package,
                badge: supplies.filter((s) => s.qty <= s.minQty).length,
              },
              {
                id: 'chat',
                label: 'Chat Recepção',
                icon: MessageSquare,
                badge: threads.reduce((s, t) => s + t.unreadByAdmin, 0),
              },
            ]}
          >
            {adminTab === 'agenda' && (() => {
              const activeAppts = appointments.filter((a) => a.status !== 'cancelada');
              const expectedRevenue = activeAppts.reduce((sum, a) => sum + a.price, 0);
              const filteredAppts =
                adminStatusFilter === 'todos'
                  ? appointments
                  : appointments.filter((a) => a.status === adminStatusFilter);
              const roomsMeta = [
                { name: 'Sala Laser 01', equip: 'Soprano Ice Titanium', cap: 6 },
                { name: 'Cabine Facial 02', equip: 'LED Terapia & Peeling Diamante', cap: 6 },
                { name: 'Consultório Biomédico', equip: 'Injetáveis & Harmonização', cap: 5 },
              ];
              return (
                <div className="space-y-6">
                  {/* Executive KPI Strip */}
                  <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl bg-gradient-to-br from-[#231217] via-[#3A1620] to-[#4A1C28] p-4 text-white shadow-sm">
                      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E3C798]">
                        Receita Prevista
                      </div>
                      <div style={editorialSerif} className="mt-1.5 text-3xl font-semibold text-white">
                        R$ {expectedRevenue.toLocaleString('pt-BR')}
                      </div>
                      <div className="mt-1 text-[11px] text-[#D8C7CC]">
                        {activeAppts.length} procedimento(s) ativo(s)
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#ECE1E4] bg-white p-4">
                      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E4352]">
                        Sessões Pendentes
                      </div>
                      <div style={editorialSerif} className="mt-1.5 text-3xl font-semibold text-[#231217]">
                        {appointments.filter((a) => a.status === 'agendada' || a.status === 'confirmada').length}
                      </div>
                      <div className="mt-1 text-[11px] text-[#7A686E]">Aguardando atendimento</div>
                    </div>
                    <div className="rounded-2xl border border-[#ECE1E4] bg-white p-4">
                      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E4352]">
                        Sessões Concluídas
                      </div>
                      <div style={editorialSerif} className="mt-1.5 text-3xl font-semibold text-emerald-700">
                        {appointments.filter((a) => a.status === 'concluida').length}
                      </div>
                      <div className="mt-1 text-[11px] text-[#7A686E]">Baixa automática nos pacotes</div>
                    </div>
                    <div className="rounded-2xl border border-[#ECE1E4] bg-white p-4">
                      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E4352]">
                        Pacotes Ativos
                      </div>
                      <div style={editorialSerif} className="mt-1.5 text-3xl font-semibold text-[#231217]">
                        {packages.length}
                      </div>
                      <div className="mt-1 text-[11px] text-[#7A686E]">
                        {packages.reduce((s, p) => s + (p.totalSessions - p.usedSessions), 0)} sessões de saldo
                      </div>
                    </div>
                  </div>

                  {/* Rooms & Equipment Occupancy */}
                  <div className="grid gap-4 sm:grid-cols-3">
                    {roomsMeta.map((room) => {
                      const count = appointments.filter((a) => a.room === room.name && a.status !== 'cancelada').length;
                      const pct = Math.min(100, Math.round((count / room.cap) * 100));
                      return (
                        <div key={room.name} className="rounded-2xl border border-[#ECE1E4] bg-white p-4 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#8E4352]">
                                {room.name}
                              </div>
                              <div className="mt-0.5 text-xs font-semibold text-[#231217]">{room.equip}</div>
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Livre conflitos
                            </span>
                          </div>
                          <div className="mt-3 flex items-end justify-between">
                            <div className="text-xl font-extrabold text-[#231217]">{count} sessão(ões)</div>
                            <div className="text-[11px] font-semibold text-[#7A686E]">{pct}% ocupação</div>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F4EAED]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#4A1C28] to-[#D4B483] transition-all"
                              style={{ width: `${Math.max(12, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Main Schedule Card */}
                  <div className="rounded-2xl border border-[#ECE1E4] bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E6E9] pb-4">
                      <div>
                        <h2 style={editorialSerif} className="text-xl font-semibold text-[#231217]">
                          Agenda de Procedimentos
                        </h2>
                        <p className="text-xs text-[#7A686E]">
                          Ao clicar em &ldquo;Concluir Sessão&rdquo; em um pacote, o saldo da cliente é abatido na hora.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBookingModal(TREATMENTS[0])}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1C28] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#6B2A3A]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Novo Encaixe</span>
                      </button>
                    </div>

                    {/* Status Filter Pills */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'todos', label: 'Todas' },
                          { id: 'agendada', label: 'Agendadas' },
                          { id: 'confirmada', label: 'Confirmadas' },
                          { id: 'concluida', label: 'Concluídas' },
                          { id: 'cancelada', label: 'Canceladas' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setAdminStatusFilter(f.id)}
                          className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${
                            adminStatusFilter === f.id
                              ? 'bg-[#4A1C28] text-[#E3C798]'
                              : 'bg-[#FAF4F6] text-[#6B5B60] hover:bg-[#F3E6EA]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {filteredAppts.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#E6D6DA] bg-[#FAF6F7] p-8 text-center text-xs text-[#7A686E]">
                          Nenhuma sessão encontrada com o filtro selecionado.
                        </div>
                      ) : (
                        filteredAppts.map((a) => {
                          const statusStyle =
                            a.status === 'concluida'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : a.status === 'confirmada'
                                ? 'bg-sky-50 text-sky-700 border-sky-200'
                                : a.status === 'cancelada'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200';
                          return (
                            <div
                              key={a.id}
                              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F1E6E9] bg-[#FDFBFC] p-3.5 text-xs transition hover:border-[#DEC9CF]"
                            >
                              <div className="flex items-center gap-3.5">
                                <div className="flex h-12 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[#4A1C28] text-white">
                                  <span className="font-mono-tech text-[10px] font-semibold text-[#E3C798]">{a.date}</span>
                                  <span className="font-mono-tech text-xs font-extrabold">{a.time}</span>
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-bold text-[#231217]">{a.clientName}</span>
                                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusStyle}`}>
                                      {a.status}
                                    </span>
                                    <span className="font-mono-tech text-[11px] font-bold text-[#8E4352]">
                                      R$ {a.price}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 font-medium text-[#4A3B40]">{a.treatment}</div>
                                  <div className="mt-0.5 text-[11px] text-[#7A686E]">
                                    {a.professional} · <span className="font-semibold text-[#6B2A3A]">{a.room}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {a.status === 'agendada' && (
                                  <button
                                    type="button"
                                    onClick={() => updateApptStatus(a.id, 'confirmada')}
                                    className="rounded-full border border-[#DEC9CF] bg-white px-3.5 py-1.5 font-bold text-[#4A1C28] transition hover:bg-[#FAF4F6]"
                                  >
                                    Confirmar
                                  </button>
                                )}
                                {a.status !== 'concluida' && a.status !== 'cancelada' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => updateApptStatus(a.id, 'concluida')}
                                      className="rounded-full bg-[#4A1C28] px-4 py-1.5 font-bold text-[#FAF6F0] transition hover:bg-[#6B2A3A]"
                                    >
                                      Concluir Sessão
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => updateApptStatus(a.id, 'cancelada')}
                                      className="rounded-full px-2.5 py-1.5 font-semibold text-rose-600 hover:bg-rose-50"
                                    >
                                      Cancelar
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {adminTab === 'comissoes' && (() => {
              const profs = [
                { name: 'Dra. Larissa Monteiro', role: 'Biomédica Esteta · Laser & Toxina', initials: 'LM' },
                { name: 'Est. Camila Duarte', role: 'Especialista Facial & LED', initials: 'CD' },
                { name: 'Est. Juliana Paiva', role: 'Corporal & Método Renata França', initials: 'JP' },
              ];
              const totalRepasse = profs.reduce((acc, prof) => {
                const gross = appointments
                  .filter((a) => a.professional === prof.name && a.status !== 'cancelada')
                  .reduce((s, a) => s + a.price, 0);
                return acc + Math.round(gross * 0.4);
              }, 0);

              return (
                <div className="space-y-6">
                  {/* Dark Executive Banner */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#231217] via-[#3E1823] to-[#5A2231] p-6 text-white shadow-sm">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E3C798]">
                        Repasses &amp; Retenção CRM
                      </div>
                      <h2 style={editorialSerif} className="mt-1 text-2xl font-semibold text-white">
                        Comissões da Equipe &amp; Reativação de Clientes
                      </h2>
                      <p className="mt-1 text-xs text-[#D8C7CC]">
                        Cálculo automático de 40% sobre sessões ativas e lembretes de manutenção preventiva.
                      </p>
                    </div>
                    <div className="flex gap-4">
                      <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-right backdrop-blur-sm">
                        <div className="text-[10px] uppercase tracking-wider text-[#E3C798]">Repasse Previsto</div>
                        <div className="font-mono-tech text-lg font-extrabold text-white">
                          R$ {totalRepasse.toLocaleString('pt-BR')}
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-right backdrop-blur-sm">
                        <div className="text-[10px] uppercase tracking-wider text-[#E3C798]">Retornos Pendentes</div>
                        <div className="font-mono-tech text-lg font-extrabold text-white">
                          {RETURN_ALERTS.length - sentReturns.length}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Specialists Commission Cards */}
                  <div className="rounded-2xl border border-[#ECE1E4] bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#F1E6E9] pb-3">
                      <div>
                        <h3 style={editorialSerif} className="text-lg font-semibold text-[#231217]">
                          Comissões por Profissional (40%)
                        </h3>
                        <p className="text-xs text-[#7A686E]">Baseado nos atendimentos confirmados e concluídos.</p>
                      </div>
                      <Users className="h-5 w-5 text-[#8E4352]" />
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      {profs.map((prof) => {
                        const list = appointments.filter((a) => a.professional === prof.name && a.status !== 'cancelada');
                        const gross = list.reduce((s, a) => s + a.price, 0);
                        const repasse = Math.round(gross * 0.4);
                        return (
                          <div key={prof.name} className="rounded-2xl border border-[#ECE1E4] bg-[#FDFBFC] p-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4A1C28] to-[#7A3244] text-xs font-extrabold text-[#E3C798]">
                                {prof.initials}
                              </div>
                              <div>
                                <div className="text-xs font-bold text-[#231217]">{prof.name}</div>
                                <div className="text-[10px] text-[#7A686E]">{prof.role}</div>
                              </div>
                            </div>
                            <div className="mt-4 space-y-1.5 border-t border-[#F1E6E9] pt-3 text-xs">
                              <div className="flex justify-between text-[#7A686E]">
                                <span>Sessões</span>
                                <span className="font-bold text-[#231217]">{list.length}</span>
                              </div>
                              <div className="flex justify-between text-[#7A686E]">
                                <span>Produção Bruta</span>
                                <span className="font-mono-tech font-semibold text-[#231217]">R$ {gross}</span>
                              </div>
                              <div className="flex justify-between pt-1 text-emerald-700">
                                <span className="font-semibold">Repasse (40%)</span>
                                <span className="font-mono-tech text-sm font-extrabold">R$ {repasse}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* CRM Return Alerts */}
                  <div className="rounded-2xl border border-[#ECE1E4] bg-white p-5 shadow-sm">
                    <div className="border-b border-[#F1E6E9] pb-3">
                      <h3 style={editorialSerif} className="text-lg font-semibold text-[#231217]">
                        CRM — Alertas de Retorno e Manutenção
                      </h3>
                      <p className="text-xs text-[#7A686E]">
                        Reative clientes na janela clínica ideal (Botox 4–6 meses, Limpeza 30 dias) com 1 clique.
                      </p>
                    </div>
                    <div className="mt-4 space-y-2.5">
                      {RETURN_ALERTS.map((r) => {
                        const sent = sentReturns.includes(r.id);
                        return (
                          <div
                            key={r.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F1E6E9] bg-[#FDFBFC] p-3.5 text-xs"
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4EAED] text-[11px] font-extrabold text-[#4A1C28]">
                                {r.client.slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-[#231217]">{r.client}</span>
                                  <span className="rounded-full bg-[#FAF4F6] px-2.5 py-0.5 text-[10px] font-bold text-[#6B2A3A]">
                                    {r.procedure}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-[#7A686E]">
                                  {r.lastDate} — {r.suggestion}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => sendReturnReminder(r)}
                              disabled={sent}
                              className={`rounded-full px-4 py-2 font-bold transition ${
                                sent
                                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'bg-[#4A1C28] text-white hover:bg-[#6B2A3A]'
                              }`}
                            >
                              {sent ? 'Lembrete Enviado ✓' : 'Enviar Lembrete'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {adminTab === 'estoque' && (() => {
              const lowCount = supplies.filter((s) => s.qty <= s.minQty).length;
              return (
                <div className="space-y-6">
                  {/* Financial Summary Cards */}
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl bg-gradient-to-br from-[#231217] to-[#4A1C28] p-4 text-white shadow-sm">
                      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E3C798]">
                        Faturamento Semanal
                      </div>
                      <div style={editorialSerif} className="mt-1.5 text-3xl font-semibold">
                        R$ 23.900
                      </div>
                      <div className="mt-1 text-[11px] text-[#D8C7CC]">+14% em relação à semana anterior</div>
                    </div>
                    <div className="rounded-2xl border border-[#ECE1E4] bg-white p-4">
                      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E4352]">
                        Ticket Médio
                      </div>
                      <div style={editorialSerif} className="mt-1.5 text-3xl font-semibold text-[#231217]">
                        R$ 485
                      </div>
                      <div className="mt-1 text-[11px] text-[#7A686E]">Protocolos + pacotes 10x</div>
                    </div>
                    <div className="rounded-2xl border border-[#ECE1E4] bg-white p-4">
                      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E4352]">
                        Alertas de Insumos
                      </div>
                      <div
                        style={editorialSerif}
                        className={`mt-1.5 text-3xl font-semibold ${lowCount > 0 ? 'text-rose-600' : 'text-emerald-700'}`}
                      >
                        {lowCount} item(ns)
                      </div>
                      <div className="mt-1 text-[11px] text-[#7A686E]">
                        {lowCount > 0 ? 'Abaixo do estoque mínimo' : 'Todos os níveis saudáveis'}
                      </div>
                    </div>
                  </div>

                  <DemoMiniChart
                    title="Faturamento Semanal da Clínica"
                    subtitle="Protocolos avulsos + venda de pacotes de sessões (R$)"
                    accentBarClass="bg-gradient-to-t from-[#4A1C28] to-[#8E4352]"
                    data={[
                      { label: 'Seg', value: 2100, display: '2.1k' },
                      { label: 'Ter', value: 3450, display: '3.4k' },
                      { label: 'Qua', value: 2890, display: '2.9k' },
                      { label: 'Qui', value: 4620, display: '4.6k' },
                      { label: 'Sex', value: 5890, display: '5.9k' },
                      { label: 'Sáb', value: 4950, display: '4.9k' },
                    ]}
                  />

                  <div className="rounded-2xl border border-[#ECE1E4] bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#F1E6E9] pb-3">
                      <div>
                        <h2 style={editorialSerif} className="text-lg font-semibold text-[#231217]">
                          Estoque de Insumos Clínicos
                        </h2>
                        <p className="text-xs text-[#7A686E]">Monitoramento de dermocosméticos, toxinas e descartáveis.</p>
                      </div>
                      <DollarSign className="h-5 w-5 text-[#8E4352]" />
                    </div>
                    <div className="mt-4 space-y-3">
                      {supplies.map((s) => {
                        const low = s.qty <= s.minQty;
                        const pct = Math.min(100, Math.round((s.qty / (s.minQty * 3)) * 100));
                        return (
                          <div
                            key={s.id}
                            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F1E6E9] bg-[#FDFBFC] p-3.5 text-xs"
                          >
                            <div className="min-w-[200px] flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-[#231217]">{s.name}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    low ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'
                                  }`}
                                >
                                  {low ? 'Repor Urgente' : 'Adequado'}
                                </span>
                              </div>
                              <div className="mt-1.5 flex items-center gap-3">
                                <div className="h-1.5 w-36 overflow-hidden rounded-full bg-[#F1E6E9]">
                                  <div
                                    className={`h-full rounded-full transition-all ${low ? 'bg-rose-500' : 'bg-[#4A1C28]'}`}
                                    style={{ width: `${Math.max(10, pct)}%` }}
                                  />
                                </div>
                                <span className={`text-[11px] font-semibold ${low ? 'text-rose-600' : 'text-[#7A686E]'}`}>
                                  {s.qty} {s.unit} (mín. {s.minQty})
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => restockSupply(s.id)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#DEC9CF] bg-white px-4 py-1.5 font-bold text-[#4A1C28] transition hover:bg-[#4A1C28] hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Repor +5</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {adminTab === 'chat' && (
              <DemoChatPanel
                role="admin"
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={selectThread}
                onSendToThread={sendChatMessage}
                title="Atendimento Recepção & Biomédica"
                subtitle="Sincronizado em tempo real com a Área da Cliente"
                quickReplies={[
                  'Sua sessão está confirmada na Sala Laser 01!',
                  'Recomendamos uso de protetor solar FPS 50+ nas próximas 48h.',
                  'Temos horário disponível amanhã às 10h30 ou 15h.',
                ]}
                accentBg="bg-[#4A1C28]"
                surfaceBg="bg-[#FAF6F7]"
              />
            )}
          </DemoPortalLayout>
        ) : (
          <DemoPortalLayout
            variant="burgundy"
            badge="Área da Cliente · Lumière Club"
            title="Mariana Alencar"
            subtitle={`Acompanhe o saldo dos seus pacotes, próximas sessões, ficha de anamnese digital e concierge ${client.nome}.`}
            activeId={clientTab}
            onSelect={(id) => setClientTab(id as typeof clientTab)}
            onBackToSite={() => setBookingModal(TREATMENTS[0])}
            backLabel="+ Nova Sessão / Pacote"
            items={[
              { id: 'pacotes', label: 'Meus Pacotes (Saldo)', icon: Sparkles, badge: packages.length },
              {
                id: 'agenda',
                label: 'Minha Agenda',
                icon: Calendar,
                badge: appointments.filter((a) => a.clientName === 'Mariana Alencar' && a.status !== 'cancelada').length,
              },
              { id: 'anamnese', label: 'Anamnese & Termo', icon: ClipboardCheck },
              {
                id: 'chat',
                label: 'Chat com a Clínica',
                icon: MessageSquare,
                badge: threads.reduce((s, t) => s + t.unreadByClient, 0),
              },
            ]}
          >
            {clientTab === 'pacotes' && (() => {
              const totalRemaining = packages.reduce((s, p) => s + (p.totalSessions - p.usedSessions), 0);
              const nextAppt = appointments.find(
                (a) => a.clientName === 'Mariana Alencar' && (a.status === 'agendada' || a.status === 'confirmada'),
              );
              return (
                <div className="space-y-6">
                  {/* Luxury Client Welcome Banner */}
                  <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#231217] via-[#3E1823] to-[#5E2434] p-6 text-white shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4B483]/40 bg-[#D4B483]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#E3C798]">
                          <Sparkles className="h-3 w-3" />
                          Lumière Club · Membro VIP
                        </span>
                        <h2 style={editorialSerif} className="mt-3 text-3xl font-semibold text-[#FAF6F0]">
                          Olá, Mariana Alencar
                        </h2>
                        <p className="mt-1 text-xs text-[#DDD0D4]">
                          Seus pacotes ativos e o histórico de sessões estão sincronizados com a recepção.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBookingModal(TREATMENTS[0])}
                        className="rounded-full bg-[#D4B483] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.1em] text-[#231217] shadow-sm transition hover:bg-[#E5CBA0]"
                      >
                        + Agendar Sessão
                      </button>
                    </div>

                    <div className="mt-6 grid gap-3 border-t border-white/15 pt-5 sm:grid-cols-3">
                      <div className="rounded-2xl bg-white/[0.07] p-3.5 backdrop-blur-sm">
                        <div className="text-[10px] uppercase tracking-wider text-[#E3C798]">Saldo Disponível</div>
                        <div className="mt-1 text-lg font-extrabold text-white">{totalRemaining} sessões</div>
                      </div>
                      <div className="rounded-2xl bg-white/[0.07] p-3.5 backdrop-blur-sm">
                        <div className="text-[10px] uppercase tracking-wider text-[#E3C798]">Próximo Horário</div>
                        <div className="mt-1 truncate text-sm font-bold text-white">
                          {nextAppt ? `${nextAppt.date} às ${nextAppt.time}` : 'Nenhum agendado'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setClientTab('anamnese')}
                        className="rounded-2xl bg-white/[0.07] p-3.5 text-left backdrop-blur-sm transition hover:bg-white/[0.12]"
                      >
                        <div className="text-[10px] uppercase tracking-wider text-[#E3C798]">Ficha de Anamnese</div>
                        <div className="mt-1 text-sm font-bold text-white">
                          {anamnese.termSigned ? 'Assinada ✓' : 'Pendente · Assinar →'}
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Active Packages Grid */}
                  <div className="grid gap-5 md:grid-cols-2">
                    {packages.map((pkg) => {
                      const remaining = pkg.totalSessions - pkg.usedSessions;
                      const pct = Math.round((pkg.usedSessions / pkg.totalSessions) * 100);
                      return (
                        <div
                          key={pkg.id}
                          className="flex flex-col justify-between rounded-2xl border border-[#ECE1E4] bg-white p-5 shadow-sm transition hover:border-[#D4B483]"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E4352]">
                                  Pacote Ativo · Validade {pkg.expiresAt}
                                </div>
                                <h3 style={editorialSerif} className="mt-1 text-xl font-semibold text-[#231217]">
                                  {pkg.name}
                                </h3>
                              </div>
                              <span className="rounded-full bg-[#FAF4F6] px-3 py-1 font-mono-tech text-xs font-extrabold text-[#4A1C28]">
                                {pkg.usedSessions}/{pkg.totalSessions}
                              </span>
                            </div>

                            {/* Visual Progress Bar */}
                            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#F4EAED]">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#4A1C28] via-[#8E4352] to-[#D4B483] transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>

                            {/* Session Tracker Dots */}
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {Array.from({ length: pkg.totalSessions }).map((_, i) => (
                                <span
                                  key={i}
                                  title={i < pkg.usedSessions ? `Sessão ${i + 1} concluída` : `Sessão ${i + 1} disponível`}
                                  className={`h-2.5 w-2.5 rounded-full ${
                                    i < pkg.usedSessions ? 'bg-[#4A1C28]' : 'border border-[#D5BFC5] bg-[#FAF6F7]'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-[#F1E6E9] pt-4 text-xs">
                            <span className="text-[#7A686E]">
                              Restam <strong className="text-[#231217]">{remaining} sessão(ões)</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => scheduleFromPackage(pkg)}
                              disabled={remaining <= 0}
                              className="rounded-full bg-[#4A1C28] px-4 py-2 font-bold text-white transition hover:bg-[#6B2A3A] disabled:opacity-50"
                            >
                              Agendar Próxima
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {clientTab === 'agenda' && (() => {
              const myAppts = appointments.filter((a) => a.clientName === 'Mariana Alencar');
              const shown = myAppts.filter((a) =>
                clientAgendaFilter === 'proximas'
                  ? a.status === 'agendada' || a.status === 'confirmada'
                  : a.status === 'concluida' || a.status === 'cancelada',
              );
              return (
                <div className="rounded-2xl border border-[#ECE1E4] bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E6E9] pb-4">
                    <div>
                      <h2 style={editorialSerif} className="text-xl font-semibold text-[#231217]">
                        Minhas Sessões Agendadas
                      </h2>
                      <p className="text-xs text-[#7A686E]">
                        Confirme presença ou gerencie seus horários sem precisar ligar na recepção.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setClientAgendaFilter('proximas')}
                        className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${
                          clientAgendaFilter === 'proximas'
                            ? 'bg-[#4A1C28] text-[#E3C798]'
                            : 'bg-[#FAF4F6] text-[#6B5B60]'
                        }`}
                      >
                        Próximas
                      </button>
                      <button
                        type="button"
                        onClick={() => setClientAgendaFilter('historico')}
                        className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${
                          clientAgendaFilter === 'historico'
                            ? 'bg-[#4A1C28] text-[#E3C798]'
                            : 'bg-[#FAF4F6] text-[#6B5B60]'
                        }`}
                      >
                        Histórico
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {shown.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#E6D6DA] bg-[#FAF6F7] p-8 text-center">
                        <p className="text-xs text-[#7A686E]">Nenhuma sessão nesta aba no momento.</p>
                        <button
                          type="button"
                          onClick={() => setBookingModal(TREATMENTS[0])}
                          className="mt-3 rounded-full bg-[#4A1C28] px-4 py-2 text-xs font-bold text-white hover:bg-[#6B2A3A]"
                        >
                          Agendar Nova Sessão
                        </button>
                      </div>
                    ) : (
                      shown.map((a) => (
                        <div
                          key={a.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F1E6E9] bg-[#FDFBFC] p-4 text-xs"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="flex h-12 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[#4A1C28] text-white">
                              <span className="font-mono-tech text-[10px] text-[#E3C798]">{a.date}</span>
                              <span className="font-mono-tech text-xs font-extrabold">{a.time}</span>
                            </div>
                            <div>
                              <div className="text-sm font-bold text-[#231217]">{a.treatment}</div>
                              <div className="mt-0.5 text-[#7A686E]">
                                {a.professional} · <span className="font-semibold text-[#6B2A3A]">{a.room}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                                a.status === 'confirmada'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : a.status === 'cancelada'
                                    ? 'bg-rose-50 text-rose-600'
                                    : 'bg-[#FAF4F6] text-[#6B2A3A]'
                              }`}
                            >
                              {a.status}
                            </span>
                            {a.status === 'agendada' && (
                              <button
                                type="button"
                                onClick={() => updateApptStatus(a.id, 'confirmada')}
                                className="rounded-full bg-[#4A1C28] px-3.5 py-1.5 font-bold text-white hover:bg-[#6B2A3A]"
                              >
                                Confirmar
                              </button>
                            )}
                            {a.status !== 'concluida' && a.status !== 'cancelada' && (
                              <button
                                type="button"
                                onClick={() => updateApptStatus(a.id, 'cancelada')}
                                className="rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                              >
                                Cancelar
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })()}

            {clientTab === 'anamnese' && (
              <div className="rounded-2xl border border-[#ECE1E4] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E6E9] pb-4">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E4352]">
                      Prontuário &amp; Segurança Clínica
                    </div>
                    <h2 style={editorialSerif} className="mt-0.5 text-xl font-semibold text-[#231217]">
                      Ficha de Anamnese Digital &amp; Termo de Consentimento
                    </h2>
                    <p className="text-xs text-[#7A686E]">
                      Preenchida uma única vez e acessível exclusivamente para sua biomédica.
                    </p>
                  </div>
                  {anamnese.termSigned ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Termo Assinado</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-800">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Assinatura Pendente</span>
                    </span>
                  )}
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B2A3A]">
                      Tipo de Pele / Fototipo
                    </label>
                    <input
                      type="text"
                      value={anamnese.skinType}
                      onChange={(e) => setAnamnese((p) => ({ ...p, skinType: e.target.value }))}
                      className="mt-1.5 w-full rounded-xl border border-[#E6D6DA] bg-[#FDFBFC] px-3.5 py-2.5 text-xs text-[#231217] outline-none focus:border-[#6B2A3A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B2A3A]">
                      Gestante ou Lactante?
                    </label>
                    <select
                      value={anamnese.pregnant}
                      onChange={(e) => setAnamnese((p) => ({ ...p, pregnant: e.target.value }))}
                      className="mt-1.5 w-full rounded-xl border border-[#E6D6DA] bg-[#FDFBFC] px-3.5 py-2.5 text-xs text-[#231217] outline-none focus:border-[#6B2A3A]"
                    >
                      <option value="Não">Não</option>
                      <option value="Sim">Sim</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B2A3A]">
                      Alergias, Sensibilidades ou Medicações em Uso
                    </label>
                    <textarea
                      rows={3}
                      value={anamnese.allergies}
                      onChange={(e) => setAnamnese((p) => ({ ...p, allergies: e.target.value }))}
                      className="mt-1.5 w-full rounded-xl border border-[#E6D6DA] bg-[#FDFBFC] px-3.5 py-2.5 text-xs text-[#231217] outline-none focus:border-[#6B2A3A]"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ECE1E4] bg-[#FAF6F7] p-4">
                  <div className="max-w-xl text-xs leading-relaxed text-[#5C4C51]">
                    Declaro que as informações clínicas acima são verdadeiras e autorizo o acompanhamento fotográfico
                    sigiloso para registro de evolução dos meus protocolos.
                    {anamnese.termSigned && (
                      <div style={editorialSerif} className="mt-2 text-lg italic text-[#4A1C28]">
                        Mariana Alencar <span className="font-sans text-[10px] not-italic text-[#7A686E]">· Assinado eletronicamente</span>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAnamnese((p) => ({ ...p, termSigned: true }));
                      pushNotification('admin', 'Anamnese e termo assinados', 'Mariana Alencar assinou eletronicamente.', 'agenda');
                      notify('Ficha salva e termo assinado eletronicamente!');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1C28] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#6B2A3A]"
                  >
                    <FileSignature className="h-4 w-4 text-[#E3C798]" />
                    <span>{anamnese.termSigned ? 'Atualizar Assinatura' : 'Assinar Termo Digital'}</span>
                  </button>
                </div>
              </div>
            )}

            {clientTab === 'chat' && (
              <DemoChatPanel
                role="client"
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={selectThread}
                onSendToThread={sendChatMessage}
                title={`Concierge — ${client.nome}`}
                subtitle="Fale diretamente com a recepção ou com sua biomédica"
                quickReplies={[
                  'Posso remarcar minha sessão de hoje?',
                  'Quais cuidados devo ter após o Laser?',
                  'Quero renovar meu pacote de drenagem.',
                ]}
                accentBg="bg-[#4A1C28]"
                surfaceBg="bg-[#FAF6F7]"
              />
            )}
          </DemoPortalLayout>
        )
      ) : (
        /* ==================== HIGH-CONTRAST LUXURY CLINIC (LASER&CO + ONODERA + VITTA + DIAZER) ==================== */
        <>
          {/* 1. DRAMATIC 50/50 SPLIT HERO (Onodera + Vitta + Diazer inspired) */}
          <section className="relative overflow-hidden bg-[#231217] text-white">
            <div className="mx-auto grid max-w-7xl lg:grid-cols-12">
              {/* Left Full-Bleed Editorial Photo */}
              <div className="relative min-h-[340px] lg:col-span-6 lg:min-h-[540px]">
                <img
                  src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1100&q=85"
                  alt="Estética avançada e cuidado facial"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#231217] via-transparent to-black/20 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#231217]" />
              </div>

              {/* Right Deep Espresso-Burgundy Panel with Champagne Gold Details */}
              <div className="relative flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:py-20">
                <div className="inline-flex w-fit items-center gap-2 border-b border-[#D4B483]/50 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E3C798]">
                  <span>{client.bairro} · Estética Avançada &amp; Laser</span>
                </div>

                <h1
                  style={editorialSerif}
                  className="mt-6 text-4xl font-medium leading-[1.06] tracking-tight text-[#FAF6F0] sm:text-5xl lg:text-[56px]"
                >
                  Estética avançada com{' '}
                  <em className="font-normal italic text-[#E3C798]">tecnologia</em> e cuidado individual.
                </h1>

                <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#DDD2D5] sm:text-base">
                  Protocolos faciais, corporais e depilação a laser Soprano Ice com biomédicas
                  especialistas, agendamento online 24h e controle de sessões direto no Portal da Cliente.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setBookingModal(TREATMENTS[0])}
                    className="rounded-full bg-[#D4B483] px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.12em] text-[#231217] shadow-lg shadow-black/25 transition hover:bg-[#E5CBA0]"
                  >
                    Agendar Avaliação
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('queridinhos')}
                    className="rounded-full border border-white/25 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:border-[#D4B483] hover:text-[#E3C798]"
                  >
                    Ver Procedimentos
                  </button>
                </div>

                {/* Heritage / Credibility Bar (Onodera + Laser & Co style) */}
                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
                  <div>
                    <div style={editorialSerif} className="text-2xl font-semibold text-[#E3C798] sm:text-3xl">
                      +3.500
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#C8B9BD]">Protocolos realizados</div>
                  </div>
                  <div>
                    <div style={editorialSerif} className="text-2xl font-semibold text-white sm:text-3xl">
                      12x
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#C8B9BD]">Sem juros nos pacotes</div>
                  </div>
                  <div>
                    <div style={editorialSerif} className="text-2xl font-semibold text-[#E3C798] sm:text-3xl">
                      ANVISA
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#C8B9BD]">Tecnologias originais</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. 3-COLUMN PHOTOGRAPHIC CATEGORY TILES (Laser & Company signature) */}
          <section id="categorias" className="bg-white py-16">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8E4352]">
                    Nossas Especialidades
                  </span>
                  <h2 style={editorialSerif} className="mt-1 text-3xl font-semibold text-[#231217] sm:text-4xl">
                    Escolha a área que você deseja cuidar
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleQuickRole('client')}
                  className="text-xs font-bold text-[#6B2A3A] hover:underline"
                >
                  Já é cliente? Ver saldo dos pacotes →
                </button>
              </div>

              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {[
                  {
                    cat: 'Laser' as TreatmentCategory,
                    title: 'Depilação a Laser',
                    sub: '+40 ÁREAS · SOPRANO ICE',
                    img: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=800&q=80',
                  },
                  {
                    cat: 'Faciais' as TreatmentCategory,
                    title: 'Estética Facial & LED',
                    sub: 'MELASMA · PEELING · HARMONIZAÇÃO',
                    img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
                  },
                  {
                    cat: 'Corporais' as TreatmentCategory,
                    title: 'Corporal & Drenagem',
                    sub: 'CONTORNO · MÉTODO RENATA FRANÇA',
                    img: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80',
                  },
                ].map((tile) => (
                  <button
                    key={tile.title}
                    type="button"
                    onClick={() => {
                      setCatFilter(tile.cat);
                      scrollToSection('queridinhos');
                    }}
                    className="group relative h-80 overflow-hidden rounded-3xl text-left shadow-md"
                  >
                    <img
                      src={tile.img}
                      alt={tile.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#231217]/90 via-[#231217]/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                      <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E3C798]">
                        {tile.sub}
                      </div>
                      <div style={editorialSerif} className="mt-1 text-3xl font-medium">
                        {tile.title}
                      </div>
                      <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 group-hover:text-[#E3C798]">
                        <span>Ver protocolos</span>
                        <span>→</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 3. INTERACTIVE TREATMENT FINDER BAR (Onodera signature) */}
          <section className="border-y border-[#F0E2E6] bg-[#FDF5F7] py-10">
            <div className="mx-auto max-w-5xl px-5 sm:px-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8E4352]">
                    Buscador Inteligente
                  </div>
                  <h3 className="mt-0.5 text-lg font-extrabold text-[#231217]">
                    Encontre o protocolo ideal para o seu objetivo
                  </h3>
                </div>
                <div className="grid flex-1 gap-2.5 sm:grid-cols-3 md:max-w-2xl">
                  <select
                    value={finderRegion}
                    onChange={(e) => {
                      const val = e.target.value as typeof finderRegion;
                      setFinderRegion(val);
                      if (val === 'Rosto') setCatFilter('Faciais');
                      else if (val === 'Corpo') setCatFilter('Corporais');
                      else if (val === 'Pelos') setCatFilter('Laser');
                      else setCatFilter('Todos');
                    }}
                    className="rounded-full border border-[#E5D3D8] bg-white px-4 py-2.5 text-xs font-semibold text-[#231217] outline-none focus:border-[#6B2A3A]"
                  >
                    <option value="Todas">Região: Todas</option>
                    <option value="Rosto">Região: Rosto</option>
                    <option value="Corpo">Região: Corpo</option>
                    <option value="Pelos">Região: Pelos / Laser</option>
                  </select>

                  <select
                    value={finderGoal}
                    onChange={(e) => {
                      const val = e.target.value as typeof finderGoal;
                      setFinderGoal(val);
                      if (val === 'Rejuvenescimento') setCatFilter('Harmonização');
                      else if (val === 'Depilação') setCatFilter('Laser');
                      else if (val === 'Contorno') setCatFilter('Corporais');
                      else setCatFilter('Todos');
                    }}
                    className="rounded-full border border-[#E5D3D8] bg-white px-4 py-2.5 text-xs font-semibold text-[#231217] outline-none focus:border-[#6B2A3A]"
                  >
                    <option value="Todos">Objetivo: Todos</option>
                    <option value="Rejuvenescimento">Rejuvenescimento &amp; Botox</option>
                    <option value="Depilação">Depilação Definitiva</option>
                    <option value="Contorno">Contorno &amp; Drenagem</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => scrollToSection('queridinhos')}
                    className="rounded-full bg-[#6B2A3A] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#4A1C28]"
                  >
                    Ver Recomendados
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 4. "OS QUERIDINHOS" — ROSE-BURGUNDY GRADIENT BAND WITH FROSTED GLASS CARDS (Laser & Co + Onodera pricing) */}
          <section
            id="queridinhos"
            className="bg-gradient-to-br from-[#4A1C28] via-[#6B2A3A] to-[#8E4352] py-20 text-white"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E3C798]">
                    Os Queridinhos da Clínica
                  </span>
                  <h2 style={editorialSerif} className="mt-1 text-3xl font-medium sm:text-5xl">
                    Procedimentos mais procurados
                  </h2>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['Todos', 'Faciais', 'Corporais', 'Laser', 'Harmonização'] as TreatmentCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                        catFilter === cat
                          ? 'bg-white text-[#4A1C28]'
                          : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-10 grid gap-6 md:grid-cols-2">
                {visibleTreatments.map((t) => {
                  const installment = Math.round(t.packagePrice / 10);
                  return (
                    <article
                      key={t.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-white/10 backdrop-blur-md transition hover:-translate-y-1 hover:bg-white/15"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={t.imageUrl}
                          alt={t.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#3A1219]/85 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 rounded-full bg-[#231217]/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E3C798] backdrop-blur-xs">
                          {t.category}
                        </div>
                        <div className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                          <Clock className="h-3 w-3 text-[#E3C798]" />
                          <span>{t.duration}</span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="text-[11px] font-medium text-[#F1D5DA]">
                            {t.professional} · {t.room}
                          </div>
                          <h3 style={editorialSerif} className="mt-1 text-2xl font-medium text-white">
                            {t.name}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-white/80">{t.desc}</p>
                        </div>

                        <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-4">
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#E3C798]">
                              Pacote {t.packageSessions} sessões
                            </div>
                            <div className="font-mono-tech text-lg font-extrabold text-white">
                              10x de R$ {installment}{' '}
                              <span className="text-[11px] font-normal text-white/75">sem juros</span>
                            </div>
                            <div className="text-[11px] text-white/70">
                              ou sessão avulsa R$ {t.singlePrice}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setBookingModal(t);
                              setBookingMode('pacote');
                            }}
                            className="rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-[#4A1C28] transition hover:bg-[#E3C798]"
                          >
                            Agendar Avaliação →
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 5. DARK CLINICAL TECHNOLOGY SPOTLIGHT (Diazer + Laser & Co signature) */}
          <section id="tecnologias" className="bg-[#141312] py-20 text-white">
            <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-3xl border border-[#D4B483]/30">
                  <img
                    src="https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=900&q=85"
                    alt="Tecnologia clínica de última geração"
                    loading="lazy"
                    className="h-80 w-full object-cover sm:h-96"
                  />
                </div>
              </div>

              <div className="lg:col-span-7">
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D4B483]">
                  Tecnologia de Ponta
                </span>
                <h2 style={editorialSerif} className="mt-2 text-3xl font-medium leading-tight sm:text-5xl">
                  Beleza natural, equipamentos de alta precisão e <em className="italic text-[#D4B483]">segurança clínica</em>.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                  Trabalhamos exclusivamente com plataformas certificadas pela ANVISA — como{' '}
                  <strong className="text-white">Soprano Ice Titanium</strong>,{' '}
                  <strong className="text-white">Ultrassom Microfocado</strong> e{' '}
                  <strong className="text-white">Fotobiomodulação LED</strong> — operadas por
                  biomédicas habilitadas em cabines individuais.
                </p>

                <div className="mt-6 grid grid-cols-3 gap-4 border-y border-white/10 py-5">
                  <div>
                    <div className="font-mono-tech text-2xl font-extrabold text-[#D4B483]">3</div>
                    <div className="text-[11px] text-zinc-400">Salas equipadas</div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-2xl font-extrabold text-white">100%</div>
                    <div className="text-[11px] text-zinc-400">Insumos rastreados</div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-2xl font-extrabold text-[#2A9D8F]">24h</div>
                    <div className="text-[11px] text-zinc-400">Agendamento online</div>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setBookingModal(TREATMENTS[0])}
                    className="rounded-full bg-[#2A8B82] px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#23756D]"
                  >
                    Agendar Avaliação Gratuita
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRole('client')}
                    className="rounded-full border border-white/25 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:border-[#D4B483] hover:text-[#D4B483]"
                  >
                    Testar Área da Cliente
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 6. 4-STEP CONSULTATION JOURNEY (Vitta Estética signature) */}
          <section id="jornada" className="border-b border-zinc-200 bg-white py-20">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="text-center">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8E4352]">
                  Atendimento Personalizado
                </span>
                <h2 style={editorialSerif} className="mt-1 text-3xl font-semibold text-[#231217] sm:text-4xl">
                  Como funciona a sua jornada na {client.nome}
                </h2>
              </div>

              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { step: '01', title: 'Agendamento Online', desc: 'Escolha o procedimento e o melhor horário sem precisar esperar retorno.' },
                  { step: '02', title: 'Avaliação & Anamnese', desc: 'Mapeamento facial/corporal e ficha digital sigilosa antes do início.' },
                  { step: '03', title: 'Protocolo sob Medida', desc: 'Sessões em cabines privativas com abate automático do seu pacote.' },
                  { step: '04', title: 'Acompanhamento', desc: 'Pós-procedimento pelo chat da clínica e lembrete na janela de manutenção.' },
                ].map((s) => (
                  <div key={s.step} className="rounded-3xl border border-[#EAE0E3] bg-[#FDF9FA] p-6">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#4A1C28] font-mono-tech text-xs font-bold text-[#E3C798]">
                      {s.step}
                    </div>
                    <h3 className="mt-4 text-sm font-extrabold text-[#231217]">{s.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 7. BEFORE & AFTER + SPECIALISTS + PATIENT REVIEWS */}
          <section id="especialistas" className="bg-[#FAF7F5] py-20">
            <div className="mx-auto max-w-6xl space-y-16 px-5 sm:px-8">
              {/* Specialists */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8E4352]">
                  Corpo Clínico
                </span>
                <h2 style={editorialSerif} className="mt-1 text-3xl font-semibold text-[#231217] sm:text-4xl">
                  Especialistas habilitadas em estética avançada
                </h2>
                <div className="mt-7 grid gap-5 md:grid-cols-3">
                  {[
                    { name: 'Dra. Larissa Monteiro', reg: 'CRBM-2 4812 · Biomédica Esteta', bio: 'Harmonização facial natural, toxina preventiva e protocolos a laser Soprano Ice.', initials: 'LM' },
                    { name: 'Est. Camila Duarte', reg: 'Esteticista & Cosmetóloga', bio: 'Tratamento de melasma, revitalização cutânea e limpeza de pele com LED.', initials: 'CD' },
                    { name: 'Est. Juliana Paiva', reg: 'Especialista Corporal', bio: 'Método Renata França, pós-operatório e protocolos de contorno corporal.', initials: 'JP' },
                  ].map((sp) => (
                    <div key={sp.name} className="rounded-3xl border border-[#EAE3DC] bg-white p-6 shadow-xs">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4A1C28] text-sm font-bold text-[#E3C798]">
                        {sp.initials}
                      </div>
                      <div style={editorialSerif} className="mt-4 text-2xl font-semibold text-[#231217]">
                        {sp.name}
                      </div>
                      <div className="text-[11px] font-bold text-[#8E4352]">{sp.reg}</div>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-600">{sp.bio}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Before/After Comparator */}
              <div className="rounded-3xl border border-[#EAE3DC] bg-white p-6 shadow-xs sm:p-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8E4352]">
                      Evolução Clínica
                    </span>
                    <h3 style={editorialSerif} className="mt-1 text-2xl font-semibold text-[#231217] sm:text-3xl">
                      Comparador de Protocolo (Antes &amp; Depois)
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-[#6B2A3A]">Arraste o controle abaixo</span>
                </div>

                <div className="relative mt-5 h-44 overflow-hidden rounded-2xl border border-[#E5D3D8]">
                  <div className="absolute inset-0 flex items-center justify-end bg-gradient-to-r from-[#F6E6EA] to-[#E8C5CE] px-6 text-right">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B2A3A]">
                        Após 4 Sessões · Protocolo Melasma &amp; LED
                      </div>
                      <div style={editorialSerif} className="mt-1 text-2xl font-semibold text-[#231217]">
                        Uniformização &amp; Luminosidade
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute inset-y-0 left-0 flex items-center overflow-hidden bg-gradient-to-r from-[#231217] to-[#4A1C28] px-6 text-white"
                    style={{ width: `${beforeAfterPct}%` }}
                  >
                    <div className="min-w-[200px]">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#E3C798]">
                        Avaliação Inicial · Dia 01
                      </div>
                      <div style={editorialSerif} className="mt-1 text-2xl font-medium">
                        Mapeamento Facial Digital
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="text-[11px] font-bold text-zinc-500">Antes</span>
                  <input
                    type="range"
                    min={15}
                    max={85}
                    value={beforeAfterPct}
                    onChange={(e) => setBeforeAfterPct(Number(e.target.value))}
                    className="flex-1 accent-[#6B2A3A]"
                  />
                  <span className="text-[11px] font-bold text-[#6B2A3A]">Depois ({beforeAfterPct}%)</span>
                </div>
              </div>

              {/* Reviews */}
              <div className="grid gap-5 md:grid-cols-3">
                {[
                  {
                    quote: 'Ambiente impecável e atendimento super humano. Acompanho o saldo do meu pacote de laser e remarco pelo portal sem burocracia.',
                    author: 'Mariana Alencar',
                    proc: 'Pacote Soprano Ice',
                  },
                  {
                    quote: 'Fiz toxina preventiva com a Dra. Larissa e o resultado ficou extremamente natural. O cuidado no pós-procedimento faz toda diferença.',
                    author: 'Fernanda Nóbrega',
                    proc: 'Harmonização Preventiva',
                  },
                  {
                    quote: 'A limpeza de pele com LED transformou minha pele. Ficha de anamnese digital pronta antes da chegada e zero espera.',
                    author: 'Carolina Medeiros',
                    proc: 'Protocolo Facial LED',
                  },
                ].map((dep) => (
                  <div key={dep.author} className="rounded-3xl border border-[#EAE3DC] bg-white p-6">
                    <div className="flex gap-0.5 text-[#D4B483]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-3.5 w-3.5 fill-[#D4B483]" />
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-zinc-600">&ldquo;{dep.quote}&rdquo;</p>
                    <div className="mt-4 border-t border-zinc-100 pt-3">
                      <div className="text-xs font-extrabold text-[#231217]">{dep.author}</div>
                      <div className="text-[11px] font-semibold text-[#8E4352]">{dep.proc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 8. STRUCTURED DARK FOOTER */}
          <footer className="bg-[#141312] py-14 text-zinc-300">
            <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-8 md:grid-cols-4">
              <div className="md:col-span-2">
                <div style={editorialSerif} className="text-2xl font-semibold text-white">
                  {client.nome}
                </div>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-zinc-400">
                  Clínica de estética avançada, depilação a laser e harmonização facial com
                  agendamento online, saldo de pacotes e gestão clínica integrada.
                </p>
              </div>
              <div className="text-xs">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4B483]">
                  Atendimento
                </div>
                <div className="mt-3 space-y-1.5 text-zinc-400">
                  <div>Seg a Sex · 09h às 19h</div>
                  <div>Sábado · 09h às 14h</div>
                  <div>WhatsApp: {client.telFormatted}</div>
                </div>
              </div>
              <div className="text-xs">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4B483]">
                  Localização
                </div>
                <div className="mt-3 space-y-1.5 text-zinc-400">
                  <div>{client.endereco}</div>
                  <button
                    type="button"
                    onClick={() => handleQuickRole('admin')}
                    className="mt-2 inline-block font-semibold text-[#E3C798] hover:underline"
                  >
                    Acesso Gestão Clínica →
                  </button>
                </div>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* BOOKING / PACKAGE MODAL */}
      {bookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-[#ECE1E4] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E4352]">
                  Agendamento Online · {bookingModal.room}
                </span>
                <h3 style={editorialSerif} className="mt-1 text-2xl font-semibold text-[#231217]">
                  {bookingModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingModal(null)}
                className="rounded-full p-1.5 text-[#7A686E] hover:bg-[#FAF4F6] hover:text-[#231217]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={confirmBooking} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setBookingMode('avulso')}
                  className={`rounded-2xl border p-3.5 text-left text-xs transition ${
                    bookingMode === 'avulso'
                      ? 'border-[#4A1C28] bg-[#FAF4F6] font-bold text-[#231217]'
                      : 'border-[#ECE1E4] text-[#7A686E] hover:border-[#D5BFC5]'
                  }`}
                >
                  <div>Sessão Avulsa</div>
                  <div className="mt-1 font-mono-tech text-sm font-extrabold text-[#4A1C28]">
                    R$ {bookingModal.singlePrice}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingMode('pacote')}
                  className={`rounded-2xl border p-3.5 text-left text-xs transition ${
                    bookingMode === 'pacote'
                      ? 'border-[#4A1C28] bg-[#FAF4F6] font-bold text-[#231217]'
                      : 'border-[#ECE1E4] text-[#7A686E] hover:border-[#D5BFC5]'
                  }`}
                >
                  <div>Pacote {bookingModal.packageSessions} sessões</div>
                  <div className="mt-1 font-mono-tech text-sm font-extrabold text-[#4A1C28]">
                    R$ {bookingModal.packagePrice}
                  </div>
                </button>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B2A3A]">
                  Horário disponível (Amanhã)
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {['09:30', '11:00', '14:00', '16:30'].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setBookingTime(h)}
                      className={`rounded-xl border py-2 font-mono-tech text-xs font-bold transition ${
                        bookingTime === h
                          ? 'border-[#4A1C28] bg-[#4A1C28] text-[#E3C798]'
                          : 'border-[#ECE1E4] text-[#231217] hover:border-[#8E4352]'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-[#4A1C28] py-3.5 text-xs font-extrabold uppercase tracking-[0.1em] text-[#FAF6F0] shadow-md transition hover:bg-[#6B2A3A]"
              >
                {bookingMode === 'pacote'
                  ? `Fechar Pacote (R$ ${bookingModal.packagePrice}) & Agendar 1ª Sessão`
                  : `Confirmar Sessão às ${bookingTime}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
