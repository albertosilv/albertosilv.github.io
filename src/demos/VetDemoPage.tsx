import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  MessageSquare,
  PawPrint,
  Phone,
  Plus,
  Scissors,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoAuthModal, type DemoSession } from './DemoAuthModal';
import { DemoChatPanel, type ChatMessage } from './DemoChatPanel';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface VetDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type Species = 'Cão' | 'Gato' | 'Exótico';
type GroomingStage = 'checkin' | 'banho' | 'secagem' | 'pronto';
type ApptStatus = 'agendado' | 'triagem' | 'em_consulta' | 'finalizado' | 'cancelado';

interface PetProfile {
  id: string;
  name: string;
  species: Species;
  breed: string;
  weight: string;
  age: string;
  vaccines: { name: string; status: 'em_dia' | 'pendente'; nextDue: string }[];
}

interface VetAppt {
  id: string;
  protocol: string;
  tutor: string;
  petName: string;
  species: Species;
  service: string;
  time: string;
  status: ApptStatus;
}

interface GroomingCard {
  id: string;
  petName: string;
  tutor: string;
  service: string;
  stage: GroomingStage;
}

const SPECIES_INFO: Record<Species, { title: string; items: string[] }> = {
  Cão: {
    title: 'Cuidados completos para Cães',
    items: ['Consultas clínicas & geriátricas', 'Vacinação V10, Raiva, Gripe e Giárdia', 'Banho terapêutico & tosa higiênica', 'Ultrassom, raio-x e cirurgia'],
  },
  Gato: {
    title: 'Atendimento Cat-Friendly (sem estresse)',
    items: ['Consultório exclusivo para felinos', 'Vacinação V4/V5 e testes FIV/FeLV', 'Controle renal e urinário preventivo', 'Manejo gentil para exames'],
  },
  Exótico: {
    title: 'Aves, Roedores & Pets Não Convencionais',
    items: ['Avaliação nutricional e manejo', 'Exames laboratoriais especializados', 'Acompanhamento de penas e bicos', 'Internação aquecida dedicada'],
  },
};

const VET_SERVICES = [
  { id: 'consulta', label: 'Consulta Clínica Geral', price: 140, duration: '40 min' },
  { id: 'vacina', label: 'Vacinação Importada', price: 110, duration: '20 min' },
  { id: 'exames', label: 'Check-up + Hemograma', price: 220, duration: '30 min' },
  { id: 'banho', label: 'Banho & Tosa Monitorado', price: 85, duration: '90 min' },
];

const TIME_SLOTS = ['08:30', '09:30', '10:30', '11:30', '14:00', '15:30', '17:00'];

const GROOMING_STAGES: { id: GroomingStage; label: string }[] = [
  { id: 'checkin', label: 'Check-in' },
  { id: 'banho', label: 'No Banho' },
  { id: 'secagem', label: 'Secagem / Tosa' },
  { id: 'pronto', label: 'Pronto p/ Retirada' },
];

const INITIAL_PETS: PetProfile[] = [
  {
    id: 'p1',
    name: 'Thor',
    species: 'Cão',
    breed: 'Golden Retriever',
    weight: '28,4 kg',
    age: '3 anos',
    vaccines: [
      { name: 'Polivalente V10 Importada', status: 'em_dia', nextDue: 'Out/2027' },
      { name: 'Antirrábica', status: 'em_dia', nextDue: 'Out/2027' },
      { name: 'Gripe Canina (Tosse)', status: 'pendente', nextDue: 'Vence em 10 dias' },
    ],
  },
  {
    id: 'p2',
    name: 'Mia',
    species: 'Gato',
    breed: 'Siamês',
    weight: '4,1 kg',
    age: '2 anos',
    vaccines: [
      { name: 'Quíntupla Felina (V5)', status: 'em_dia', nextDue: 'Nov/2027' },
      { name: 'Antirrábica', status: 'em_dia', nextDue: 'Nov/2027' },
      { name: 'Vermífugo Trimestral', status: 'pendente', nextDue: 'Pendente' },
    ],
  },
];

const SEED_APPTS: VetAppt[] = [
  { id: 'v1', protocol: '#VET-5102', tutor: 'Lucas Andrade', petName: 'Thor', species: 'Cão', service: 'Vacinação Importada', time: '09:30', status: 'agendado' },
  { id: 'v2', protocol: '#VET-5103', tutor: 'Fernanda Lima', petName: 'Luna', species: 'Gato', service: 'Consulta Clínica Geral', time: '10:30', status: 'em_consulta' },
  { id: 'v3', protocol: '#VET-5104', tutor: 'Roberto Silva', petName: 'Mel', species: 'Cão', service: 'Check-up + Hemograma', time: '14:00', status: 'triagem' },
];

const SEED_GROOMING: GroomingCard[] = [
  { id: 'g1', petName: 'Thor', tutor: 'Lucas Andrade', service: 'Banho + Tosa Higiênica', stage: 'banho' },
  { id: 'g2', petName: 'Mel', tutor: 'Roberto Silva', service: 'Banho Terapêutico', stage: 'secagem' },
  { id: 'g3', petName: 'Bob', tutor: 'Carla Dias', service: 'Banho & Hidratação', stage: 'pronto' },
];

const STORAGE_KEY = 'demo-vet-saas-v3';
const VET_CHAT_STORAGE_KEY = 'demo-vet-chat-v1';

const SEED_VET_CHAT: ChatMessage[] = [
  {
    id: 'vc-1',
    sender: 'admin',
    author: 'Equipe Clínica & Banho',
    text: 'Olá, Lucas! O Thor já está no banho super tranquilo. Assim que terminar a secagem avisamos por aqui!',
    time: '10:05',
  },
  {
    id: 'vc-2',
    sender: 'client',
    author: 'Lucas Andrade (Tutor)',
    text: 'Que ótimo! Podem aproveitar e conferir se já está na hora da vacina da gripe?',
    time: '10:09',
  },
];

const STATUS_BADGE: Record<ApptStatus, { label: string; cls: string }> = {
  agendado: { label: 'Agendado', cls: 'bg-sky-100 text-sky-900' },
  triagem: { label: 'Triagem', cls: 'bg-amber-100 text-amber-900' },
  em_consulta: { label: 'Em Consulta', cls: 'bg-violet-100 text-violet-900' },
  finalizado: { label: 'Finalizado', cls: 'bg-emerald-100 text-emerald-900' },
  cancelado: { label: 'Cancelado', cls: 'bg-rose-100 text-rose-900' },
};

export function VetDemoPage({ params, onNavigate }: VetDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Hospital Veterinário Cuidar',
    bairro: 'Prata',
    nota: '4.6',
    aval: '844',
    tel: '8333222607',
    endereco: 'Prata, Campina Grande - PB',
  });

  const [session, setSession] = useState<DemoSession | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeView, setActiveView] = useState<'public' | 'portal'>('public');
  const [adminTab, setAdminTab] = useState<'agenda' | 'banho' | 'pve' | 'chat' | 'internacao'>('agenda');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [pendingBook, setPendingBook] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [unreadAdmin, setUnreadAdmin] = useState(1);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = window.localStorage.getItem(VET_CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return SEED_VET_CHAT;
    } catch {
      return SEED_VET_CHAT;
    }
  });

  const [heroSpecies, setHeroSpecies] = useState<Species>('Cão');
  const [pets, setPets] = useState<PetProfile[]>(INITIAL_PETS);
  const [activePetId, setActivePetId] = useState<string>('p1');
  const [newPetName, setNewPetName] = useState('');
  const [newPetSpecies, setNewPetSpecies] = useState<Species>('Cão');

  const [selServiceId, setSelServiceId] = useState('consulta');
  const [selTime, setSelTime] = useState('11:30');

  const [grooming, setGrooming] = useState<GroomingCard[]>(SEED_GROOMING);
  const [pveNotes, setPveNotes] = useState([
    { date: '10/12/2026', vet: 'Dra. Patrícia Moura (CRMV-PB 1420)', text: 'Thor avaliado em excelente estado geral. Temperatura 38,5°C, mucosas normocoradas, peso 28,4 kg.' },
  ]);
  const [newPveNote, setNewPveNote] = useState('');
  const [internados, setInternados] = useState([
    { id: 'in1', pet: 'Max (Labrador)', reason: 'Pós-operatório ortopédico', temp: '38.4°C', med: 'Meloxicam 0,1mg/kg', medDone: true },
    { id: 'in2', pet: 'Nina (SRD Gata)', reason: 'Fluidoterapia renal', temp: '38.7°C', med: 'Ondansetrona IV', medDone: false },
  ]);

  const [appts, setAppts] = useState<VetAppt[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as VetAppt[];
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
      window.localStorage.setItem(VET_CHAT_STORAGE_KEY, JSON.stringify(chatMessages));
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
        id: `vc-${Date.now()}`,
        sender,
        author: sender === 'admin' ? 'Equipe Veterinária' : `Lucas Andrade (${activePet.name})`,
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

  const activePet = pets.find((p) => p.id === activePetId) ?? pets[0];
  const serviceObj = VET_SERVICES.find((s) => s.id === selServiceId) ?? VET_SERVICES[0];

  const busySlots = useMemo(() => {
    const taken = new Set<string>();
    for (const a of appts) {
      if (a.status !== 'cancelado') taken.add(a.time);
    }
    return taken;
  }, [appts]);

  const emergencyUrl = buildWhatsAppUrl(
    client.telDigits,
    `EMERGÊNCIA VETERINÁRIA! Olá ${client.nome}, preciso de atendimento urgente para meu pet agora.`,
  );

  function executeBooking(userSession: DemoSession) {
    if (busySlots.has(selTime)) {
      notify('Este horário já está reservado. Escolha outro horário livre.');
      return;
    }
    const protocol = `#VET-${Math.floor(5200 + Math.random() * 4500)}`;
    const entry: VetAppt = {
      id: `${Date.now()}`,
      protocol,
      tutor: userSession.role === 'client' ? 'Lucas Andrade' : userSession.name,
      petName: activePet.name,
      species: activePet.species,
      service: serviceObj.label,
      time: selTime,
      status: 'agendado',
    };
    setAppts((prev) => [entry, ...prev]);
    if (serviceObj.id === 'banho') {
      setGrooming((prev) => [
        { id: `g-${Date.now()}`, petName: activePet.name, tutor: entry.tutor, service: serviceObj.label, stage: 'checkin' },
        ...prev,
      ]);
    }
    setBookingModalOpen(false);
    setActiveView('portal');
    notify(`Agendamento ${protocol} confirmado para ${activePet.name} às ${selTime}!`);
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

  function advanceGrooming(id: string) {
    const order: GroomingStage[] = ['checkin', 'banho', 'secagem', 'pronto'];
    setGrooming((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const idx = order.indexOf(g.stage);
        const nextStage = order[Math.min(idx + 1, order.length - 1)];
        return { ...g, stage: nextStage };
      }),
    );
  }

  function applyVaccineToday(petId: string, vacName: string) {
    setPets((prev) =>
      prev.map((p) =>
        p.id !== petId
          ? p
          : {
              ...p,
              vaccines: p.vaccines.map((v) =>
                v.name === vacName ? { ...v, status: 'em_dia', nextDue: 'Dez/2027 (Aplicada hoje)' } : v,
              ),
            },
      ),
    );
    notify(`Vacina "${vacName}" registrada na carteirinha digital!`);
  }

  function addPet(e: React.FormEvent) {
    e.preventDefault();
    if (!newPetName.trim()) return;
    const created: PetProfile = {
      id: `p-${Date.now()}`,
      name: newPetName.trim(),
      species: newPetSpecies,
      breed: 'SRD',
      weight: 'A pesar',
      age: '1 ano',
      vaccines: [
        { name: 'Polivalente', status: 'pendente', nextDue: 'Agendar 1ª dose' },
        { name: 'Antirrábica', status: 'pendente', nextDue: 'Agendar dose' },
      ],
    };
    setPets((prev) => [...prev, created]);
    setActivePetId(created.id);
    setNewPetName('');
    notify(`Pet "${created.name}" adicionado à sua conta!`);
  }

  const activePetGrooming = grooming.find((g) => g.petName === activePet.name);

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#1B2A41]">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {toast && (
        <div className="fixed top-20 right-4 z-[90] flex max-w-sm items-center gap-2.5 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-xs font-bold text-emerald-900 shadow-2xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* TOP UTILITY STRIP */}
      <div className="bg-[#1B2A41] px-4 py-2 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Aberto agora · {client.bairro}
            </span>
            <span className="hidden text-slate-400 sm:inline">{client.telFormatted}</span>
          </div>
          <a
            href={emergencyUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-0.5 text-[11px] font-extrabold text-slate-950 hover:bg-amber-400"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Emergência 24h (direto sem login)</span>
          </a>
        </div>
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#E5DFD3] bg-[#F8F5F0]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2D6A4F] text-white">
              <PawPrint className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-extrabold text-[#1B2A41] sm:text-base">{client.nome}</div>
              <div className="text-[11px] text-slate-500">{client.endereco}</div>
            </div>
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-7 text-xs font-bold text-slate-600 md:flex">
              <button type="button" onClick={() => scrollToSection('especies')} className="hover:text-[#2D6A4F]">
                Por Espécie
              </button>
              <button type="button" onClick={() => scrollToSection('servicos-vet')} className="hover:text-[#2D6A4F]">
                Serviços &amp; Valores
              </button>
            </nav>
          )}

          <div className="flex items-center gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2D6A4F]/15 px-3.5 py-2 text-xs font-bold text-[#2D6A4F] hover:bg-[#2D6A4F]/25"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>
                    {activeView === 'portal'
                      ? 'Ver Site'
                      : session.role === 'admin'
                        ? 'Sistema Hospitalar'
                        : 'Portal do Tutor'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="rounded-xl border border-stone-300 p-2 text-slate-500 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4CCBD] bg-white px-3.5 py-2 text-xs font-bold text-[#1B2A41] hover:border-[#1B2A41]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-xl bg-[#2D6A4F] px-4 py-2 text-xs font-bold text-white hover:bg-[#22543D]"
              >
                Agendar Pet
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== AUTHENTICATED VET SAAS PORTAL ==================== */}
      {session && activeView === 'portal' ? (
        session.role === 'admin' ? (
          /* SIMPLESVET / VETSOFT STYLE HOSPITAL ADMIN WITH SIDEBAR */
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
            <aside className="space-y-2 lg:col-span-3">
              <div className="rounded-2xl bg-[#1B2A41] p-4 text-white">
                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                  Sistema Veterinário
                </div>
                <div className="mt-1 text-sm font-bold">{client.nome}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{session.email}</div>
              </div>

              <div className="rounded-2xl border border-[#E5DFD3] bg-white p-2">
                {(
                  [
                    ['agenda', 'Agenda Clínica', Calendar],
                    ['banho', 'Kanban Banho & Tosa', Scissors],
                    ['pve', 'Prontuário (PVE) & Vacinas', ClipboardList],
                    ['chat', 'Mensagens / Chat', MessageSquare],
                    ['internacao', 'Internação & Medicações', HeartPulse],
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
                        ? 'bg-[#2D6A4F] text-white'
                        : 'text-slate-600 hover:bg-stone-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {id === 'chat' && unreadAdmin > 0 && (
                      <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                        {unreadAdmin}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </aside>

            <main className="space-y-6 lg:col-span-9">
              {adminTab === 'agenda' && (
                <div className="rounded-2xl border border-[#E5DFD3] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                    <div>
                      <h1 className="text-lg font-extrabold text-[#1B2A41]">Agenda Clínica do Dia ({appts.length})</h1>
                      <p className="text-xs text-slate-500">Agendamentos feitos por tutores logados entram aqui em tempo real.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBookingModalOpen(true)}
                      className="rounded-xl bg-[#2D6A4F] px-4 py-2 text-xs font-bold text-white"
                    >
                      + Novo Agendamento
                    </button>
                  </div>

                  <div className="mt-4 divide-y divide-stone-100">
                    {appts.map((a) => (
                      <div key={a.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-tech text-xs font-bold text-[#2D6A4F]">{a.protocol}</span>
                            <span className="text-sm font-extrabold text-[#1B2A41]">
                              {a.petName} ({a.species})
                            </span>
                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[a.status].cls}`}>
                              {STATUS_BADGE[a.status].label}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-slate-600">
                            Tutor: {a.tutor} · {a.service} · {a.time}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAppts((prev) => prev.map((x) => (x.id === a.id ? { ...x, status: 'triagem' } : x)))}
                            className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900"
                          >
                            Triagem
                          </button>
                          <button
                            type="button"
                            onClick={() => setAppts((prev) => prev.map((x) => (x.id === a.id ? { ...x, status: 'em_consulta' } : x)))}
                            className="rounded-lg bg-violet-100 px-2.5 py-1 text-[11px] font-bold text-violet-900"
                          >
                            Em Consulta
                          </button>
                          <button
                            type="button"
                            onClick={() => setAppts((prev) => prev.map((x) => (x.id === a.id ? { ...x, status: 'finalizado' } : x)))}
                            className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900"
                          >
                            Finalizar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'banho' && (
                <div className="space-y-4">
                  <div>
                    <h1 className="text-lg font-extrabold text-[#1B2A41]">Kanban ao Vivo — Estética (Banho &amp; Tosa)</h1>
                    <p className="text-xs text-slate-500">
                      Ao avançar um pet aqui, o Tutor vê a atualização em tempo real na barra de progresso do Portal dele!
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {GROOMING_STAGES.map((col) => {
                      const items = grooming.filter((g) => g.stage === col.id);
                      return (
                        <div key={col.id} className="rounded-2xl border border-[#E5DFD3] bg-white p-3.5">
                          <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                            <span className="text-xs font-extrabold text-[#1B2A41]">{col.label}</span>
                            <span className="rounded-full bg-[#F8F5F0] px-2 py-0.5 text-[10px] font-bold text-slate-600">
                              {items.length}
                            </span>
                          </div>
                          <div className="mt-3 space-y-2.5">
                            {items.map((g) => (
                              <div key={g.id} className="rounded-xl bg-[#F8F5F0] p-3 text-xs">
                                <div className="font-extrabold text-[#1B2A41]">{g.petName}</div>
                                <div className="text-[11px] text-slate-600">{g.service}</div>
                                <div className="mt-0.5 text-[10px] text-slate-400">Tutor: {g.tutor}</div>
                                {col.id !== 'pronto' && (
                                  <button
                                    type="button"
                                    onClick={() => advanceGrooming(g.id)}
                                    className="mt-2.5 w-full rounded-lg bg-[#2D6A4F] py-1.5 text-[10px] font-bold text-white hover:bg-[#22543D]"
                                  >
                                    Avançar Etapa →
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {adminTab === 'pve' && (
                <div className="space-y-5 rounded-2xl border border-[#E5DFD3] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                    <div>
                      <h1 className="text-lg font-extrabold text-[#1B2A41]">
                        Prontuário Veterinário (PVE) — {activePet.name}
                      </h1>
                      <p className="text-xs text-slate-500">
                        {activePet.species} · {activePet.breed} · Peso: {activePet.weight} · Idade: {activePet.age}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      {pets.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setActivePetId(p.id)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                            activePetId === p.id ? 'bg-[#1B2A41] text-white' : 'bg-[#F8F5F0] text-slate-700'
                          }`}
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Vaccine Control */}
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Controle de Vacinas (clique para aplicar dose hoje)
                    </div>
                    <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                      {activePet.vaccines.map((v) => (
                        <div key={v.name} className="rounded-xl border border-stone-200 bg-[#F8F5F0] p-3.5 text-xs">
                          <div className="font-bold text-[#1B2A41]">{v.name}</div>
                          <div className={`mt-1 text-[11px] font-semibold ${v.status === 'em_dia' ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {v.status === 'em_dia' ? `✓ ${v.nextDue}` : `• ${v.nextDue}`}
                          </div>
                          {v.status === 'pendente' && (
                            <button
                              type="button"
                              onClick={() => applyVaccineToday(activePet.id, v.name)}
                              className="mt-2.5 w-full rounded-lg bg-[#2D6A4F] py-1.5 text-[10px] font-bold text-white"
                            >
                              Aplicar Dose Hoje
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Clinical Evolution */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newPveNote.trim()) return;
                      setPveNotes((prev) => [
                        { date: 'Hoje', vet: 'Dra. Patrícia Moura', text: newPveNote.trim() },
                        ...prev,
                      ]);
                      setNewPveNote('');
                      notify('Evolução salva no Prontuário Veterinário.');
                    }}
                    className="space-y-2 border-t border-stone-100 pt-4"
                  >
                    <label className="text-xs font-bold text-slate-600">Nova Evolução / Prescrição</label>
                    <textarea
                      rows={2}
                      value={newPveNote}
                      onChange={(e) => setNewPveNote(e.target.value)}
                      placeholder="Ex: Peso atualizado, temperatura, exame físico e prescrição..."
                      className="w-full rounded-xl border border-stone-200 bg-[#F8F5F0] p-3 text-xs outline-none focus:border-[#2D6A4F]"
                    />
                    <button type="submit" className="rounded-xl bg-[#1B2A41] px-4 py-2 text-xs font-bold text-white">
                      Registrar no PVE
                    </button>
                  </form>

                  <div className="space-y-2">
                    {pveNotes.map((n, i) => (
                      <div key={i} className="rounded-xl bg-[#F8F5F0] p-3.5 text-xs">
                        <div className="flex justify-between font-bold text-[#1B2A41]">
                          <span>{n.vet}</span>
                          <span className="text-slate-400">{n.date}</span>
                        </div>
                        <p className="mt-1 text-slate-700">{n.text}</p>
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
                  title="Chat com o Tutor — Lucas Andrade (Thor)"
                  subtitle="Sincronizado com o Portal do Tutor"
                  quickReplies={[
                    'Seu pet já está cheiroso e pronto para retirada!',
                    'Sim, conferimos a carteirinha e podemos aplicar hoje.',
                    'Tudo certo com a evolução clínica de hoje.',
                  ]}
                  accentBg="bg-[#2D6A4F]"
                  surfaceBg="bg-[#F8F5F0]"
                />
              )}

              {adminTab === 'internacao' && (
                <div className="rounded-2xl border border-[#E5DFD3] bg-white p-6">
                  <h1 className="text-lg font-extrabold text-[#1B2A41]">Painel de Internação &amp; Medicações</h1>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {internados.map((item) => (
                      <div key={item.id} className="rounded-2xl border border-stone-200 bg-[#F8F5F0] p-4 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-extrabold text-[#1B2A41]">{item.pet}</span>
                          <span className="rounded-full bg-white px-2.5 py-0.5 font-mono-tech font-bold text-[#2D6A4F]">
                            {item.temp}
                          </span>
                        </div>
                        <div className="mt-1 text-slate-600">{item.reason}</div>
                        <div className="mt-3 flex items-center justify-between border-t border-stone-200 pt-3">
                          <span className="font-semibold text-slate-800">{item.med}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setInternados((prev) =>
                                prev.map((x) => (x.id === item.id ? { ...x, medDone: !x.medDone } : x)),
                              )
                            }
                            className={`rounded-lg px-3 py-1 text-[10px] font-bold ${
                              item.medDone ? 'bg-emerald-600 text-white' : 'bg-amber-200 text-amber-950'
                            }`}
                          >
                            {item.medDone ? 'Aplicada ✓' : 'Marcar Aplicada'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </main>
          </div>
        ) : (
          /* TUTOR PORTAL WITH MULTI-PET SWITCHER + LIVE GROOMING TRACKER */
          <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
            {/* Multi-Pet Avatar Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DFD3] pb-5">
              <div className="flex flex-wrap items-center gap-2">
                {pets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePetId(p.id)}
                    className={`flex items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-extrabold transition ${
                      activePetId === p.id
                        ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white shadow-sm'
                        : 'border-[#E5DFD3] bg-white text-[#1B2A41] hover:border-[#2D6A4F]'
                    }`}
                  >
                    <PawPrint className="h-3.5 w-3.5" />
                    <span>
                      {p.name} ({p.species})
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-xl bg-[#1B2A41] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#2D6A4F]"
              >
                + Agendar para {activePet.name}
              </button>
            </div>

            {/* Live Banho & Tosa Tracker synced with Admin Kanban */}
            {activePetGrooming && (
              <div className="rounded-2xl border border-emerald-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#2D6A4F]">
                    Rastreador ao Vivo — {activePetGrooming.service} ({activePet.name})
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    Sincronizado com o Banho &amp; Tosa
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {GROOMING_STAGES.map((st, idx) => {
                    const currentIdx = GROOMING_STAGES.findIndex((x) => x.id === activePetGrooming.stage);
                    const reached = idx <= currentIdx;
                    return (
                      <div key={st.id} className="text-center">
                        <div className={`h-2 rounded-full ${reached ? 'bg-[#2D6A4F]' : 'bg-stone-200'}`} />
                        <div className={`mt-1.5 text-[11px] font-bold ${reached ? 'text-[#1B2A41]' : 'text-slate-400'}`}>
                          {st.label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Digital Vaccine Booklet */}
            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-[#E5DFD3] bg-white p-5 md:col-span-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Carteirinha Digital — {activePet.name} ({activePet.breed} · {activePet.weight})
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {activePet.vaccines.map((v) => (
                    <div key={v.name} className="rounded-xl bg-[#F8F5F0] p-3.5 text-xs">
                      <div className="font-bold text-[#1B2A41]">{v.name}</div>
                      <div className={`mt-1.5 font-semibold ${v.status === 'em_dia' ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {v.status === 'em_dia' ? `✓ ${v.nextDue}` : `• ${v.nextDue}`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={addPet} className="rounded-2xl border border-[#E5DFD3] bg-white p-5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Adicionar Novo Pet
                </div>
                <input
                  type="text"
                  value={newPetName}
                  onChange={(e) => setNewPetName(e.target.value)}
                  placeholder="Nome do pet..."
                  className="mt-3 w-full rounded-xl border border-stone-200 bg-[#F8F5F0] px-3 py-2 text-xs outline-none"
                />
                <select
                  value={newPetSpecies}
                  onChange={(e) => setNewPetSpecies(e.target.value as Species)}
                  className="mt-2 w-full rounded-xl border border-stone-200 bg-[#F8F5F0] px-3 py-2 text-xs"
                >
                  <option value="Cão">Cão</option>
                  <option value="Gato">Gato</option>
                  <option value="Exótico">Exótico</option>
                </select>
                <button
                  type="submit"
                  className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-[#2D6A4F] py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Cadastrar Pet</span>
                </button>
              </form>
            </div>

            {/* Appointments */}
            <div className="rounded-2xl border border-[#E5DFD3] bg-white p-5">
              <h2 className="text-sm font-extrabold text-[#1B2A41]">Meus Agendamentos</h2>
              <div className="mt-3 divide-y divide-stone-100">
                {appts.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                    <div>
                      <span className="font-mono-tech font-bold text-[#2D6A4F]">{a.protocol}</span>
                      <span className="ml-2 font-extrabold text-[#1B2A41]">
                        {a.petName} — {a.service}
                      </span>
                      <span className={`ml-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[a.status].cls}`}>
                        {STATUS_BADGE[a.status].label}
                      </span>
                      <div className="mt-0.5 text-slate-500">Horário: {a.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tutor Direct Chat with Vet Clinic */}
            <DemoChatPanel
              role="client"
              messages={chatMessages}
              onSend={(text) => handleSendChat('client', text)}
              title={`Chat com a Clínica — ${client.nome}`}
              subtitle={`Atendimento para ${activePet.name} direto pelo sistema`}
              quickReplies={[
                `Como está o ${activePet.name} no Banho & Tosa?`,
                'Posso adiantar a vacina pendente?',
                'Dúvida sobre medicação prescrita',
              ]}
              accentBg="bg-[#2D6A4F]"
              surfaceBg="bg-[#F8F5F0]"
            />
          </main>
        )
      ) : (
        /* ==================== PUBLIC MODERN PET HOSPITAL WEBSITE ==================== */
        <>
          <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD8CA] bg-white px-3.5 py-1.5 text-xs font-bold text-[#2D6A4F]">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>
                  {client.nota} no Google ({client.aval} tutores recomendam) · {client.bairro}
                </span>
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#1B2A41] sm:text-5xl sm:leading-[1.08]">
                Medicina veterinária moderna e acompanhamento em tempo real do seu pet.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Agende consultas, acompanhe a carteirinha digital de vacinas e veja em tempo real o
                status do Banho &amp; Tosa no Portal do Tutor da <strong>{client.nome}</strong>.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2D6A4F] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#2D6A4F]/20 hover:bg-[#22543D]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Agendar no Sistema</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#1B2A41] bg-white px-5 py-3.5 text-xs font-bold text-[#1B2A41] hover:bg-[#1B2A41] hover:text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Testar Portal Tutor / Admin</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-[#E5DFD3] bg-white p-3 shadow-2xl shadow-stone-900/5">
                <img
                  src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1000&q=80"
                  alt="Pet feliz em clínica veterinária moderna"
                  className="h-80 w-full rounded-2xl object-cover sm:h-[400px]"
                />
              </div>
            </div>
          </section>

          {/* SPECIES-CENTRIC ARCHITECTURE (2026 Vet UX Best Practice) */}
          <section id="especies" className="border-y border-[#E5DFD3] bg-white py-16">
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
              <div className="text-center">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#2D6A4F]">
                  Atendimento Especializado
                </span>
                <h2 className="mt-1.5 text-2xl font-extrabold text-[#1B2A41] sm:text-3xl">
                  Selecione o perfil do seu pet
                </h2>
              </div>

              <div className="mx-auto mt-7 grid max-w-md grid-cols-3 gap-2 rounded-2xl bg-[#F8F5F0] p-1.5">
                {(['Cão', 'Gato', 'Exótico'] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setHeroSpecies(sp)}
                    className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
                      heroSpecies === sp ? 'bg-[#1B2A41] text-white' : 'text-slate-600 hover:text-[#1B2A41]'
                    }`}
                  >
                    {sp === 'Cão' ? 'Cães' : sp === 'Gato' ? 'Gatos' : 'Exóticos'}
                  </button>
                ))}
              </div>

              <div className="mt-6 rounded-3xl border border-[#E5DFD3] bg-[#F8F5F0] p-6 sm:p-8">
                <h3 className="text-lg font-extrabold text-[#1B2A41]">{SPECIES_INFO[heroSpecies].title}</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {SPECIES_INFO[heroSpecies].items.map((item) => (
                    <div key={item} className="flex items-center gap-2.5 rounded-xl bg-white p-3.5 text-xs font-semibold text-slate-700">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#2D6A4F]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SERVICES WITH TRANSPARENT PRICING */}
          <section id="servicos-vet" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-extrabold text-[#1B2A41]">Serviços &amp; Valores</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {VET_SERVICES.map((s) => (
                <div key={s.id} className="flex flex-col justify-between rounded-2xl border border-[#E5DFD3] bg-white p-5">
                  <div>
                    <span className="text-[11px] font-bold text-[#2D6A4F]">{s.duration}</span>
                    <h3 className="mt-2 text-base font-extrabold text-[#1B2A41]">{s.label}</h3>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                    <span className="text-base font-extrabold text-[#1B2A41]">R$ {s.price}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelServiceId(s.id);
                        setBookingModalOpen(true);
                      }}
                      className="rounded-xl bg-[#2D6A4F] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#22543D]"
                    >
                      Agendar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-[#1B2A41] py-10 text-slate-300">
            <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
              <div>
                <div className="text-base font-extrabold text-white">{client.nome}</div>
                <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" /> {client.endereco}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-emerald-400" /> {client.telFormatted}
                  </span>
                </div>
              </div>
              <a
                href={buildWhatsAppUrl(client.telDigits, `Olá ${client.nome}, tenho uma dúvida.`)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                <span>Dúvidas? Falar no WhatsApp</span>
              </a>
            </div>
          </footer>
        </>
      )}

      {/* IN-SYSTEM BOOKING MODAL */}
      {bookingModalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setBookingModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[#E5DFD3] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#2D6A4F]">
                  Agendamento no Sistema
                </div>
                <div className="text-lg font-extrabold text-[#1B2A41]">Reservar Atendimento Pet</div>
              </div>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-stone-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600">Serviço</label>
                <select
                  value={selServiceId}
                  onChange={(e) => setSelServiceId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-[#F8F5F0] px-3 py-2.5 text-sm"
                >
                  {VET_SERVICES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} — R$ {s.price}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">Pet</label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {pets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePetId(p.id)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                        activePetId === p.id ? 'bg-[#2D6A4F] text-white' : 'border border-stone-200 text-slate-700'
                      }`}
                    >
                      {p.name} ({p.species})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">Horários Livres (Hoje)</label>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const busy = busySlots.has(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={busy}
                        onClick={() => setSelTime(slot)}
                        className={`rounded-xl py-2 text-xs font-bold ${
                          busy
                            ? 'cursor-not-allowed bg-stone-100 text-slate-400 line-through'
                            : selTime === slot
                              ? 'bg-[#1B2A41] text-white'
                              : 'border border-stone-200 text-slate-700 hover:border-[#2D6A4F]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!session && (
                <div className="flex items-start gap-2 rounded-xl bg-[#F8F5F0] p-3 text-[11px] text-slate-600">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2D6A4F]" />
                  <span>
                    O agendamento exige login de Tutor (1 clique no modo demo) para atualizar a
                    carteirinha digital e o rastreador do Banho &amp; Tosa.
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmBooking}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2D6A4F] py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#22543D]"
              >
                {!session ? <Lock className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                <span>{session ? 'Confirmar no Sistema' : 'Entrar e Confirmar'}</span>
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
        clientLabel="Tutor"
        adminLabel="Admin Vet"
        theme="orange"
      />
    </div>
  );
}
