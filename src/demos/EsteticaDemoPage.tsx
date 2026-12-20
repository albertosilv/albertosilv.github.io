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

  const [catFilter, setCatFilter] = useState<TreatmentCategory>('Todos');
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

  const serif = { fontFamily: 'Georgia, "Times New Roman", serif' };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2B211E]">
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

      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-[#EAE2D6] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#B5836D] to-[#8C5B47] text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div style={serif} className="text-base font-bold tracking-tight text-[#2B211E]">
                {client.nome}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9E6B55]">
                Estética Avançada &amp; Harmonização
              </div>
            </div>
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-5 text-xs font-semibold text-[#6B5A53] md:flex">
              <button type="button" onClick={() => scrollToSection('clinica')} className="hover:text-[#9E6B55]">
                A Clínica
              </button>
              <button type="button" onClick={() => scrollToSection('protocolos')} className="hover:text-[#9E6B55]">
                Protocolos
              </button>
              <button type="button" onClick={() => scrollToSection('especialistas')} className="hover:text-[#9E6B55]">
                Especialistas
              </button>
              <button type="button" onClick={() => scrollToSection('resultados')} className="hover:text-[#9E6B55]">
                Resultados
              </button>
              <button type="button" onClick={() => scrollToSection('depoimentos-est')} className="hover:text-[#9E6B55]">
                Depoimentos
              </button>
            </nav>
          )}

          <div className="flex items-center gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE6DC] px-3.5 py-1.5 text-xs font-bold text-[#6E4534] hover:bg-[#E6D9CA]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>{activeView === 'portal' ? 'Ver Site' : 'Meu Portal'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="rounded-full border border-[#E2D6C8] p-1.5 text-[#6B5A53] hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD2C3] px-3.5 py-1.5 text-xs font-bold text-[#2B211E] hover:border-[#9E6B55]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setBookingModal(TREATMENTS[0])}
                className="rounded-full bg-[#2B211E] px-4 py-2 text-xs font-bold text-[#FAF8F5] transition hover:bg-[#8C5B47]"
              >
                Agendar Sessão
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== PORTALS ==================== */}
      {session && activeView === 'portal' ? (
        session.role === 'admin' ? (
          <DemoPortalLayout
            variant="warm"
            badge="Gestão Clínica · Belle/Trinks"
            title={client.nome}
            subtitle="Agenda por sala e equipamento, baixa automática de pacotes, comissões, alertas de retorno e estoque."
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
            {adminTab === 'agenda' && (
              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  {['Sala Laser 01', 'Cabine Facial 02', 'Consultório Biomédico'].map((room) => {
                    const count = appointments.filter((a) => a.room === room && a.status !== 'cancelada').length;
                    return (
                      <div key={room} className="rounded-2xl border border-[#E4DFD3] bg-white p-4">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A7432]">{room}</div>
                        <div className="mt-1 text-xl font-extrabold text-[#0F1E36]">{count} sessão(ões)</div>
                        <div className="text-[11px] text-slate-500">Equipamento reservado sem conflito</div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-[#E4DFD3] bg-white p-5">
                  <div className="flex items-center justify-between border-b border-[#EAE5DA] pb-3">
                    <div>
                      <h2 className="text-sm font-bold text-[#0F1E36]">Agenda de Procedimentos</h2>
                      <p className="text-xs text-slate-500">
                        Ao clicar em &ldquo;Concluir&rdquo; em uma sessão de pacote, o saldo da cliente é abatido na hora.
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 divide-y divide-[#F0ECE3]">
                    {appointments.map((a) => (
                      <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-tech font-bold text-[#9A7432]">{a.date} · {a.time}</span>
                            <span className="font-bold text-[#0F1E36]">{a.clientName}</span>
                            <span className="rounded-full bg-[#F7F5F0] px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                              {a.status}
                            </span>
                          </div>
                          <div className="mt-0.5 text-slate-600">{a.treatment}</div>
                          <div className="text-[11px] text-slate-500">{a.professional} · {a.room}</div>
                        </div>
                        <div className="flex gap-1.5">
                          {a.status === 'agendada' && (
                            <button
                              type="button"
                              onClick={() => updateApptStatus(a.id, 'confirmada')}
                              className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 font-bold text-sky-700 hover:bg-sky-100"
                            >
                              Confirmar
                            </button>
                          )}
                          {a.status !== 'concluida' && a.status !== 'cancelada' && (
                            <button
                              type="button"
                              onClick={() => updateApptStatus(a.id, 'concluida')}
                              className="rounded-xl bg-[#0F1E36] px-3 py-1.5 font-bold text-white hover:bg-[#1E3559]"
                            >
                              Concluir Sessão
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'comissoes' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#E4DFD3] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#0F1E36]">Comissões por Profissional (40%)</h2>
                    <Users className="h-4 w-4 text-[#9A7432]" />
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {['Dra. Larissa Monteiro', 'Est. Camila Duarte', 'Est. Juliana Paiva'].map((prof) => {
                      const list = appointments.filter((a) => a.professional === prof && a.status !== 'cancelada');
                      const gross = list.reduce((s, a) => s + a.price, 0);
                      return (
                        <div key={prof} className="rounded-xl border border-[#EAE5DA] bg-[#FAF8F4] p-4 text-xs">
                          <div className="font-bold text-[#0F1E36]">{prof}</div>
                          <div className="mt-2 flex justify-between text-slate-500">
                            <span>Sessões:</span>
                            <span className="font-bold text-slate-900">{list.length}</span>
                          </div>
                          <div className="mt-1 flex justify-between text-emerald-700">
                            <span>Repasse (40%):</span>
                            <span className="font-mono-tech font-bold">R$ {Math.round(gross * 0.4)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E4DFD3] bg-white p-5">
                  <h2 className="text-sm font-bold text-[#0F1E36]">CRM — Alertas de Retorno e Manutenção</h2>
                  <p className="text-xs text-slate-500">
                    Reative clientes na janela ideal (Botox 4–6 meses, Limpeza 30 dias) com 1 clique.
                  </p>
                  <div className="mt-4 divide-y divide-[#F0ECE3]">
                    {RETURN_ALERTS.map((r) => {
                      const sent = sentReturns.includes(r.id);
                      return (
                        <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                          <div>
                            <div className="font-bold text-[#0F1E36]">
                              {r.client} · <span className="text-[#9A7432]">{r.procedure}</span>
                            </div>
                            <div className="text-slate-500">{r.lastDate} — {r.suggestion}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => sendReturnReminder(r)}
                            disabled={sent}
                            className={`rounded-xl px-3.5 py-1.5 font-bold transition ${
                              sent
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-[#0F1E36] text-white hover:bg-[#1E3559]'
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
            )}

            {adminTab === 'estoque' && (
              <div className="space-y-5">
                <DemoMiniChart
                  title="Faturamento Semanal da Clínica"
                  subtitle="Protocolos avulsos + venda de pacotes de sessões (R$)"
                  accentBarClass="bg-[#B5836D]"
                  data={[
                    { label: 'Seg', value: 2100, display: '2.1k' },
                    { label: 'Ter', value: 3450, display: '3.4k' },
                    { label: 'Qua', value: 2890, display: '2.9k' },
                    { label: 'Qui', value: 4620, display: '4.6k' },
                    { label: 'Sex', value: 5890, display: '5.9k' },
                    { label: 'Sáb', value: 4950, display: '4.9k' },
                  ]}
                />

                <div className="rounded-2xl border border-[#E4DFD3] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#0F1E36]">Estoque de Insumos Clínicos</h2>
                    <DollarSign className="h-4 w-4 text-[#9A7432]" />
                  </div>
                  <div className="mt-4 divide-y divide-[#F0ECE3]">
                    {supplies.map((s) => {
                      const low = s.qty <= s.minQty;
                      return (
                        <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                          <div>
                            <div className="font-bold text-[#0F1E36]">{s.name}</div>
                            <div className={`text-[11px] font-semibold ${low ? 'text-rose-600' : 'text-slate-500'}`}>
                              {s.qty} {s.unit} em estoque {low ? '· Abaixo do mínimo!' : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => restockSupply(s.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#E4DFD3] bg-[#FAF8F4] px-3 py-1.5 font-bold text-[#0F1E36] hover:bg-[#F0ECE3]"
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
            )}

            {adminTab === 'chat' && (
              <DemoChatPanel
                role="admin"
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={selectThread}
                onSendToThread={sendChatMessage}
                title="Atendimento Recepção & Biomédica"
                subtitle="Sincronizado com a Área da Cliente"
                quickReplies={[
                  'Sua sessão está confirmada na Sala Laser 01!',
                  'Recomendamos uso de protetor solar FPS 50+ nas próximas 48h.',
                  'Temos horário disponível amanhã às 10h30 ou 15h.',
                ]}
                accentBg="bg-[#0F1E36]"
                surfaceBg="bg-[#FAF8F5]"
              />
            )}
          </DemoPortalLayout>
        ) : (
          <DemoPortalLayout
            variant="warm"
            badge="Área da Cliente"
            title="Mariana Alencar"
            subtitle={`Controle de saldo dos seus pacotes, agenda de sessões, ficha de anamnese e chat com ${client.nome}.`}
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
            {clientTab === 'pacotes' && (
              <div className="grid gap-4 md:grid-cols-2">
                {packages.map((pkg) => {
                  const remaining = pkg.totalSessions - pkg.usedSessions;
                  const pct = Math.round((pkg.usedSessions / pkg.totalSessions) * 100);
                  return (
                    <div key={pkg.id} className="rounded-2xl border border-[#E4DFD3] bg-white p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#9A7432]">
                            Pacote Ativo · Validade {pkg.expiresAt}
                          </div>
                          <h3 className="mt-1 text-sm font-bold text-[#0F1E36]">{pkg.name}</h3>
                        </div>
                        <span className="rounded-full bg-[#F7F5F0] px-2.5 py-1 font-mono-tech text-xs font-bold text-[#0F1E36]">
                          {pkg.usedSessions}/{pkg.totalSessions}
                        </span>
                      </div>
                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F0ECE3]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#B5836D] to-[#0F1E36] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          Restam <strong className="text-[#0F1E36]">{remaining} sessão(ões)</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => scheduleFromPackage(pkg)}
                          className="rounded-xl bg-[#0F1E36] px-3 py-1.5 font-bold text-white hover:bg-[#1E3559]"
                        >
                          Agendar Próxima
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {clientTab === 'agenda' && (
              <div className="rounded-2xl border border-[#E4DFD3] bg-white p-5">
                <h2 className="text-sm font-bold text-[#0F1E36]">Minhas Sessões Agendadas</h2>
                <div className="mt-3 divide-y divide-[#F0ECE3]">
                  {appointments
                    .filter((a) => a.clientName === 'Mariana Alencar')
                    .map((a) => (
                      <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                        <div>
                          <div className="font-bold text-[#0F1E36]">{a.treatment}</div>
                          <div className="mt-0.5 text-slate-500">
                            {a.date} às {a.time} · {a.professional} · {a.room}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#F7F5F0] px-2.5 py-1 text-[10px] font-bold uppercase text-[#9A7432]">
                            {a.status}
                          </span>
                          {a.status !== 'concluida' && a.status !== 'cancelada' && (
                            <button
                              type="button"
                              onClick={() => updateApptStatus(a.id, 'cancelada')}
                              className="text-[11px] font-semibold text-rose-600 hover:underline"
                            >
                              Cancelar
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {clientTab === 'anamnese' && (
              <div className="rounded-2xl border border-[#E4DFD3] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE5DA] pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#0F1E36]">Ficha de Anamnese Digital &amp; Consentimento</h2>
                    <p className="text-xs text-slate-500">Preenchida uma única vez e acessível para sua biomédica.</p>
                  </div>
                  {anamnese.termSigned && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Termo Assinado</span>
                    </span>
                  )}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600">Tipo de Pele / Fototipo</label>
                    <input
                      type="text"
                      value={anamnese.skinType}
                      onChange={(e) => setAnamnese((p) => ({ ...p, skinType: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#E4DFD3] px-3 py-2 text-xs outline-none focus:border-[#0F1E36]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600">Gestante ou Lactante?</label>
                    <select
                      value={anamnese.pregnant}
                      onChange={(e) => setAnamnese((p) => ({ ...p, pregnant: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#E4DFD3] px-3 py-2 text-xs outline-none focus:border-[#0F1E36]"
                    >
                      <option value="Não">Não</option>
                      <option value="Sim">Sim</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-600">Alergias / Medicações em uso</label>
                    <textarea
                      rows={2}
                      value={anamnese.allergies}
                      onChange={(e) => setAnamnese((p) => ({ ...p, allergies: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#E4DFD3] px-3 py-2 text-xs outline-none focus:border-[#0F1E36]"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF8F4] p-4">
                  <div className="text-xs text-slate-600">
                    Declaro que as informações acima são verdadeiras e autorizo o acompanhamento fotográfico clínico sigiloso.
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAnamnese((p) => ({ ...p, termSigned: true }));
                      pushNotification('admin', 'Anamnese e termo assinados', 'Mariana Alencar assinou eletronicamente.', 'agenda');
                      notify('Ficha salva e termo assinado eletronicamente!');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F1E36] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E3559]"
                  >
                    <FileSignature className="h-3.5 w-3.5" />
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
                subtitle="Fale com a recepção ou com sua biomédica"
                quickReplies={[
                  'Posso remarcar minha sessão de hoje?',
                  'Quais cuidados devo ter após o Laser?',
                  'Quero renovar meu pacote de drenagem.',
                ]}
                accentBg="bg-[#0F1E36]"
                surfaceBg="bg-[#FAF8F5]"
              />
            )}
          </DemoPortalLayout>
        )
      ) : (
        /* ==================== INSTITUTIONAL AESTHETIC CLINIC SITE ==================== */
        <>
          <section className="border-b border-[#EAE2D6] py-14 sm:py-20">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E2D6C8] bg-white px-3.5 py-1 text-xs font-semibold text-[#8C5B47]">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>
                    {client.nota} no Google ({client.aval} avaliações) · {client.bairro}
                  </span>
                </div>
                <h1 style={serif} className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-[#2B211E] sm:text-5xl">
                  Estética baseada em ciência, <span className="italic text-[#9E6B55]">naturalidade</span> e cuidado.
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#6B5A53] sm:text-base">
                  Um espaço pensado para o seu bem-estar, unindo biomedicina estética de precisão,
                  tecnologia de ponta e a praticidade de agendar sessões e acompanhar seus pacotes online
                  em <strong>{client.nome}</strong>.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('protocolos')}
                    className="rounded-full bg-[#2B211E] px-6 py-3 text-xs font-bold text-[#FAF8F5] transition hover:bg-[#8C5B47]"
                  >
                    Conhecer Protocolos &amp; Pacotes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRole('client')}
                    className="rounded-full border border-[#D8C8B8] bg-white px-6 py-3 text-xs font-bold text-[#2B211E] transition hover:border-[#9E6B55]"
                  >
                    Acessar Área da Cliente
                  </button>
                </div>

                <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#EAE2D6] pt-5">
                  <div>
                    <div style={serif} className="text-2xl font-bold text-[#2B211E]">+3.500</div>
                    <div className="text-[11px] text-[#6B5A53]">Protocolos realizados</div>
                  </div>
                  <div>
                    <div style={serif} className="text-2xl font-bold text-[#9E6B55]">ANVISA</div>
                    <div className="text-[11px] text-[#6B5A53]">Tecnologias certificadas</div>
                  </div>
                  <div>
                    <div style={serif} className="text-2xl font-bold text-[#2B211E]">8 anos</div>
                    <div className="text-[11px] text-[#6B5A53]">Cuidando da autoestima</div>
                  </div>
                </div>
              </div>

              <div className="relative lg:col-span-6">
                <div className="overflow-hidden rounded-[2.2rem] border border-[#E6DACB] shadow-xl shadow-[#8C5B47]/10">
                  <img
                    src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=80"
                    alt="Cuidado facial em clínica de estética"
                    loading="lazy"
                    className="h-[340px] w-full object-cover sm:h-[430px]"
                  />
                </div>
                <div className="mt-3 rounded-2xl border border-[#E6DACB] bg-white/95 p-4 shadow-lg backdrop-blur-md sm:absolute sm:right-5 sm:-bottom-5 sm:left-5 sm:mt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-[#2B211E]">Agendamento 24h &amp; Saldo de Pacotes</div>
                      <div className="text-[11px] text-[#6B5A53]">
                        Controle suas sessões de Laser, Drenagem e Harmonização direto pelo celular.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBookingModal(TREATMENTS[0])}
                      className="rounded-full bg-[#8C5B47] px-4 py-1.5 text-[11px] font-bold text-white hover:bg-[#2B211E]"
                    >
                      Agendar Avaliação
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ABOUT CLINIC & TECHNOLOGIES */}
          <section id="clinica" className="border-b border-[#EAE2D6] bg-white py-16">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-3xl border border-[#EAE2D6]">
                  <img
                    src="https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=900&q=80"
                    alt="Ambiente acolhedor da clínica de estética"
                    loading="lazy"
                    className="h-72 w-full object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-7">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9E6B55]">
                  Sobre a {client.nome}
                </span>
                <h2 style={serif} className="mt-1 text-2xl font-bold text-[#2B211E] sm:text-3xl">
                  Acolhimento de spa com rigor científico e protocolos individualizados
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#6B5A53]">
                  Cada pele tem uma história. Antes de qualquer procedimento, realizamos uma
                  avaliação completa com ficha de anamnese digital e mapeamento facial para indicar
                  exatamente o que traz resultado natural, seguro e duradouro.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[
                    { title: 'Cabines Privativas & Laser', desc: 'Salas equipadas com Soprano Ice, fotobiomodulação LED e climatização.' },
                    { title: 'Biossegurança Rigorosa', desc: 'Insumos originais rastreados por lote e protocolos certificados ANVISA.' },
                    { title: 'Acompanhamento Pós-Sessão', desc: 'Chat direto com sua biomédica e lembretes de manutenção preventiva.' },
                    { title: 'Transparência nos Pacotes', desc: 'Veja seu saldo de sessões usadas e restantes em tempo real no portal.' },
                  ].map((item) => (
                    <div key={item.title} className="rounded-2xl border border-[#EAE2D6] bg-[#FAF8F5] p-4">
                      <div className="text-xs font-bold text-[#2B211E]">{item.title}</div>
                      <div className="mt-1 text-[11px] leading-relaxed text-[#6B5A53]">{item.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* PROTOCOLS & PACKAGES */}
          <section id="protocolos" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9E6B55]">
                  Menu de Tratamentos
                </span>
                <h2 style={serif} className="mt-1 text-2xl font-bold text-[#2B211E] sm:text-3xl">
                  Sessões avulsas e pacotes promocionais
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['Todos', 'Faciais', 'Corporais', 'Laser', 'Harmonização'] as TreatmentCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      catFilter === cat
                        ? 'bg-[#2B211E] text-white'
                        : 'border border-[#E2D6C8] bg-white text-[#6B5A53] hover:border-[#9E6B55]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {visibleTreatments.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#EAE2D6] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#C7A693]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#F5EDE4] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8C5B47]">
                        {t.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#6B5A53]">
                        <Clock className="h-3.5 w-3.5 text-[#9E6B55]" />
                        {t.duration}
                      </span>
                    </div>
                    <h3 style={serif} className="mt-3 text-xl font-bold text-[#2B211E]">
                      {t.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6B5A53]">{t.desc}</p>
                    <div className="mt-2 text-[11px] font-medium text-[#9E6B55]">
                      {t.professional} · {t.room}
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[#F2EAE0] pt-4">
                    <div className="rounded-2xl bg-[#FAF8F5] p-3">
                      <div className="text-[10px] font-semibold uppercase text-[#6B5A53]">Sessão Avulsa</div>
                      <div className="font-mono-tech text-base font-bold text-[#2B211E]">R$ {t.singlePrice}</div>
                    </div>
                    <div className="rounded-2xl bg-[#F5EDE4] p-3">
                      <div className="text-[10px] font-bold uppercase text-[#8C5B47]">
                        Pacote {t.packageSessions}x
                      </div>
                      <div className="font-mono-tech text-base font-bold text-[#2B211E]">R$ {t.packagePrice}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setBookingModal(t);
                      setBookingMode('pacote');
                    }}
                    className="mt-4 w-full rounded-full bg-[#2B211E] py-2.5 text-xs font-bold text-white transition hover:bg-[#8C5B47]"
                  >
                    Agendar ou Contratar Pacote
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* SPECIALISTS TEAM */}
          <section id="especialistas" className="border-t border-[#EAE2D6] bg-white py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9E6B55]">
                Corpo Clínico
              </span>
              <h2 style={serif} className="mt-1 text-2xl font-bold text-[#2B211E] sm:text-3xl">
                Especialistas dedicadas à sua segurança e naturalidade
              </h2>
              <div className="mt-7 grid gap-5 md:grid-cols-3">
                {[
                  { name: 'Dra. Larissa Monteiro', reg: 'CRBM-2 4812 · Biomédica Esteta', bio: 'Especialista em harmonização facial natural, toxina preventiva e protocolos a laser.', initials: 'LM' },
                  { name: 'Est. Camila Duarte', reg: 'Esteticista & Cosmetóloga', bio: 'Foco em tratamento de melasma, revitalização cutânea e limpeza de pele com LED.', initials: 'CD' },
                  { name: 'Est. Juliana Paiva', reg: 'Especialista Corporal', bio: 'Habilitada no método Renata França, pós-operatório e modelagem corporal segura.', initials: 'JP' },
                ].map((sp) => (
                  <div key={sp.name} className="rounded-3xl border border-[#EAE2D6] bg-[#FAF8F5] p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#8C5B47] text-sm font-bold text-white">
                      {sp.initials}
                    </div>
                    <div style={serif} className="mt-3 text-base font-bold text-[#2B211E]">{sp.name}</div>
                    <div className="text-[11px] font-bold text-[#9E6B55]">{sp.reg}</div>
                    <p className="mt-2 text-xs leading-relaxed text-[#6B5A53]">{sp.bio}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* INTERACTIVE BEFORE & AFTER PROTOCOL COMPARATOR */}
          <section id="resultados" className="border-t border-[#EAE2D6] bg-[#FAF8F5] py-16">
            <div className="mx-auto max-w-4xl px-4 sm:px-6">
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9E6B55]">
                  Evolução Clínica
                </span>
                <h2 style={serif} className="mt-1 text-2xl font-bold text-[#2B211E] sm:text-3xl">
                  Comparador Interativo de Protocolo (Antes &amp; Depois)
                </h2>
                <p className="mt-1 text-xs text-[#6B5A53]">
                  Arraste o controle para visualizar o acompanhamento de evolução registrado no prontuário.
                </p>
              </div>

              <div className="mt-6 rounded-3xl border border-[#EAE2D6] bg-white p-6">
                <div className="relative h-44 overflow-hidden rounded-2xl border border-[#E2D6C8]">
                  <div className="absolute inset-0 flex items-center justify-end bg-gradient-to-r from-[#EBDCD0] to-[#D9B8A3] px-6 text-right">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#6E4534]">
                        Após 4 Sessões · Protocolo Melasma &amp; LED
                      </div>
                      <div style={serif} className="mt-1 text-lg font-bold text-[#2B211E]">
                        Uniformização + Luminosidade
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute inset-y-0 left-0 flex items-center overflow-hidden bg-gradient-to-r from-[#574942] to-[#7D685E] px-6 text-white"
                    style={{ width: `${beforeAfterPct}%` }}
                  >
                    <div className="min-w-[200px]">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#E6D5C3]">
                        Avaliação Inicial · Dia 01
                      </div>
                      <div style={serif} className="mt-1 text-lg font-bold">
                        Mapeamento Facial Digital
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="text-[11px] font-bold text-[#6B5A53]">Antes</span>
                  <input
                    type="range"
                    min={15}
                    max={85}
                    value={beforeAfterPct}
                    onChange={(e) => setBeforeAfterPct(Number(e.target.value))}
                    className="flex-1 accent-[#8C5B47]"
                  />
                  <span className="text-[11px] font-bold text-[#8C5B47]">Depois ({beforeAfterPct}%)</span>
                </div>
                <p className="mt-3 text-center text-[10px] text-[#6B5A53]">
                  Aviso ético: os resultados variam conforme biotipo, fototipo e adesão ao protocolo prescrito em avaliação clínica.
                </p>
              </div>
            </div>
          </section>

          {/* TESTIMONIALS */}
          <section id="depoimentos-est" className="border-t border-[#EAE2D6] bg-white py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9E6B55]">
                  Avaliações Reais
                </span>
                <h2 style={serif} className="mt-1 text-2xl font-bold text-[#2B211E] sm:text-3xl">
                  O que dizem nossas pacientes
                </h2>
              </div>
              <div className="mt-7 grid gap-5 md:grid-cols-3">
                {[
                  {
                    quote: 'Ambiente impecável e atendimento super humano. Amo poder acompanhar quantas sessões faltam no meu pacote de laser e remarcar pelo portal sem burocracia.',
                    author: 'Mariana Alencar',
                    proc: 'Pacote Depilação a Laser',
                  },
                  {
                    quote: 'Fiz toxina preventiva com a Dra. Larissa e o resultado ficou extremamente natural. O lembrete de retorno e o pós-procedimento pelo chat fazem toda a diferença.',
                    author: 'Fernanda Nóbrega',
                    proc: 'Harmonização Preventiva',
                  },
                  {
                    quote: 'A limpeza de pele com LED transformou a textura do meu rosto. A ficha de anamnese digital já estava preenchida quando cheguei — atendimento pontualíssimo.',
                    author: 'Carolina Medeiros',
                    proc: 'Protocolo Facial LED',
                  },
                ].map((dep) => (
                  <div key={dep.author} className="rounded-3xl border border-[#EAE2D6] bg-[#FAF8F5] p-6">
                    <div className="flex gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-3.5 w-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#6B5A53]">&ldquo;{dep.quote}&rdquo;</p>
                    <div className="mt-4 border-t border-[#EAE2D6] pt-3">
                      <div className="text-xs font-bold text-[#2B211E]">{dep.author}</div>
                      <div className="text-[11px] text-[#9E6B55]">{dep.proc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* INSTITUTIONAL FOOTER */}
          <footer className="border-t border-[#3E302B] bg-[#2B211E] py-12 text-[#D5C7BC]">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-4">
              <div className="md:col-span-2">
                <div style={serif} className="text-lg font-bold text-white">{client.nome}</div>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#BFAEA2]">
                  Clínica de estética avançada, harmonização natural e protocolos corporais com
                  agendamento online e acompanhamento digital personalizado.
                </p>
              </div>
              <div className="text-xs">
                <div className="font-bold text-white">Horários</div>
                <div className="mt-2 space-y-1 text-[#BFAEA2]">
                  <div>Seg a Sex · 09h às 19h</div>
                  <div>Sábado · 09h às 14h</div>
                  <div>WhatsApp: {client.telFormatted}</div>
                </div>
              </div>
              <div className="text-xs">
                <div className="font-bold text-white">Endereço</div>
                <div className="mt-2 space-y-1 text-[#BFAEA2]">
                  <div>{client.endereco}</div>
                  <button
                    type="button"
                    onClick={() => handleQuickRole('admin')}
                    className="mt-2 inline-block font-semibold text-[#E5C1A8] hover:underline"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E6B55]">
                  Agendamento Online · {bookingModal.room}
                </span>
                <h3 style={serif} className="mt-0.5 text-lg font-bold text-[#2B211E]">
                  {bookingModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={confirmBooking} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setBookingMode('avulso')}
                  className={`rounded-2xl border p-3 text-left text-xs ${
                    bookingMode === 'avulso'
                      ? 'border-[#2B211E] bg-[#FAF8F5] font-bold text-[#2B211E]'
                      : 'border-[#E6DACB] text-[#6B5A53]'
                  }`}
                >
                  <div>Sessão Avulsa</div>
                  <div className="mt-0.5 font-mono-tech">R$ {bookingModal.singlePrice}</div>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingMode('pacote')}
                  className={`rounded-2xl border p-3 text-left text-xs ${
                    bookingMode === 'pacote'
                      ? 'border-[#8C5B47] bg-[#F5EDE4] font-bold text-[#2B211E]'
                      : 'border-[#E6DACB] text-[#6B5A53]'
                  }`}
                >
                  <div>Pacote {bookingModal.packageSessions} sessões</div>
                  <div className="mt-0.5 font-mono-tech">R$ {bookingModal.packagePrice}</div>
                </button>
              </div>

              <div>
                <div className="text-[11px] font-bold text-[#6B5A53]">Horário disponível (Amanhã)</div>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {['09:30', '11:00', '14:00', '16:30'].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setBookingTime(h)}
                      className={`rounded-xl border py-2 font-mono-tech text-xs font-bold ${
                        bookingTime === h
                          ? 'border-[#2B211E] bg-[#2B211E] text-white'
                          : 'border-[#E6DACB] text-[#2B211E]'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-[#2B211E] py-3 text-xs font-bold text-white hover:bg-[#8C5B47]"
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
