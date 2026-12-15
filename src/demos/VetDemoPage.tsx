import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  HeartPulse,
  Lock,
  LogIn,
  LogOut,
  MapPin,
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
import { DemoRoleBar, type QuickRoleView } from './DemoRoleBar';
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

const VET_SERVICES = [
  { id: 'consulta', label: 'Consulta Clínica', price: 140, duration: '40 min', desc: 'Avaliação completa, diagnóstico e orientação preventiva.' },
  { id: 'vacina', label: 'Vacinação Importada', price: 110, duration: '20 min', desc: 'V10, Antirrábica e V5 registradas na carteirinha digital.' },
  { id: 'exames', label: 'Exames & Ultrassom', price: 220, duration: '30 min', desc: 'Hemograma, bioquímico e diagnóstico por imagem no local.' },
  { id: 'banho', label: 'Banho & Tosa', price: 85, duration: '90 min', desc: 'Estética monitorada com rastreador de etapas ao vivo.' },
];

const PET_PLANS = [
  {
    name: 'Plano Essencial',
    price: 89,
    featured: false,
    perks: ['Consultas ilimitadas em horário comercial', 'Vacina anual V10 ou V5 + Raiva', 'Carteirinha digital e chat com a clínica'],
  },
  {
    name: 'Plano Completo + Banho',
    price: 169,
    featured: true,
    perks: ['Tudo do Plano Essencial', '2 Banhos por mês com rastreador ao vivo', 'Hemograma anual + 20% off em exames'],
  },
  {
    name: 'Plano Sênior (7+ anos)',
    price: 199,
    featured: false,
    perks: ['Check-up geriátrico semestral', 'Painel renal, hepático e cardíaco', 'Prioridade em internação e exames'],
  },
];

const VET_STRUCTURE = [
  { title: 'Consultório Cat-Friendly', desc: 'Sala separada, silenciosa e sem cheiro de cães para reduzir o estresse dos felinos.' },
  { title: 'Laboratório Próprio', desc: 'Hemograma e bioquímico com resultado em minutos para decisões rápidas na consulta.' },
  { title: 'Cirurgia & Anestesia Inalatória', desc: 'Centro cirúrgico com monitor multiparamétrico e acompanhamento pós-anestésico.' },
  { title: 'Ultrassom & Raio-X Digital', desc: 'Diagnóstico por imagem de alta definição sem precisar deslocar o pet para fora.' },
  { title: 'Internação 24h Monitorada', desc: 'Enfermaria separada para cães e gatos com boletins frequentes no Portal do Tutor.' },
  { title: 'Banho & Tosa com Rastreador', desc: 'Acompanhe pelo celular em tempo real: Check-in → No Banho → Secagem → Pronto!' },
];

const VET_TEAM = [
  { initials: 'PM', name: 'Dra. Patrícia Moura', crmv: 'CRMV-PB 1420', role: 'Clínica Médica & Felinos', bio: 'Especialista em medicina felina e prevenção geriátrica com foco em manejo sem estresse.' },
  { initials: 'DR', name: 'Dr. Diego Ramos', crmv: 'CRMV-PB 1894', role: 'Cirurgia & Ortopedia', bio: 'Atuação em cirurgias de tecidos moles, ortopedia e atendimento de emergências.' },
  { initials: 'LS', name: 'Dra. Larissa Souza', crmv: 'CRMV-PB 2105', role: 'Dermatologia & Vacinação', bio: 'Foco em alergias, dermatologia pet e protocolos personalizados de imunização.' },
];

const VET_REVIEWS = [
  { name: 'Juliana Freitas', pet: 'Tutora do Thor (Golden)', text: 'Amo acompanhar o Banho & Tosa ao vivo pelo portal! Quando muda para "Pronto" eu já saio de casa pra buscar ele.' },
  { name: 'Eduardo Cavalcanti', pet: 'Tutor da Luna (Gata)', text: 'Minha gata sempre ficava nervosa em outras clínicas, mas aqui o consultório Cat-Friendly fez toda diferença.' },
  { name: 'Camila Andrade', pet: 'Tutora da Mel (Shih-tzu)', text: 'Ter a carteirinha de vacinas digital e poder mandar mensagem no chat interno para a veterinária dá muita paz.' },
];

const VET_FAQS = [
  { q: 'Como funciona o rastreador ao vivo do Banho & Tosa?', a: 'Assim que seu pet faz check-in, nossa equipe atualiza cada etapa no sistema (Check-in, No Banho, Secagem e Pronto) e você acompanha em tempo real no Portal do Tutor.' },
  { q: 'Preciso fazer login em caso de emergência 24h?', a: 'Não! O botão laranja de Emergência 24h chama nossa equipe imediatamente sem precisar de cadastro ou login.' },
  { q: 'Vocês atendem gatos em sala separada?', a: 'Sim! Temos sala de espera e consultório exclusivo para felinos, minimizando barulho e estresse.' },
  { q: 'A carteirinha digital substitui o cartão de papel?', a: 'Todas as doses aplicadas na clínica ficam registradas com data e próximo reforço no seu Portal do Tutor, sempre à mão no celular.' },
];

const TIME_SLOTS = ['08:30', '09:30', '10:30', '11:30', '14:00', '15:30', '17:00'];

const GROOMING_STAGES: { id: GroomingStage; label: string }[] = [
  { id: 'checkin', label: 'Check-in' },
  { id: 'banho', label: 'No Banho' },
  { id: 'secagem', label: 'Secagem' },
  { id: 'pronto', label: 'Pronto' },
];

const INITIAL_PETS: PetProfile[] = [
  {
    id: 'p1',
    name: 'Thor',
    species: 'Cão',
    breed: 'Golden Retriever',
    weight: '28,4 kg',
    vaccines: [
      { name: 'Polivalente V10', status: 'em_dia', nextDue: 'Out/2027' },
      { name: 'Antirrábica', status: 'em_dia', nextDue: 'Out/2027' },
      { name: 'Gripe Canina', status: 'pendente', nextDue: 'Vence em 10 dias' },
    ],
  },
  {
    id: 'p2',
    name: 'Mia',
    species: 'Gato',
    breed: 'Siamês',
    weight: '4,1 kg',
    vaccines: [
      { name: 'Quíntupla Felina (V5)', status: 'em_dia', nextDue: 'Nov/2027' },
      { name: 'Antirrábica', status: 'em_dia', nextDue: 'Nov/2027' },
      { name: 'Vermífugo', status: 'pendente', nextDue: 'Pendente' },
    ],
  },
];

const SEED_APPTS: VetAppt[] = [
  { id: 'v1', protocol: '#VET-5102', tutor: 'Lucas Andrade', petName: 'Thor', species: 'Cão', service: 'Vacinação Importada', time: '09:30', status: 'agendado' },
  { id: 'v2', protocol: '#VET-5103', tutor: 'Fernanda Lima', petName: 'Luna', species: 'Gato', service: 'Consulta Clínica', time: '10:30', status: 'em_consulta' },
];

const SEED_GROOMING: GroomingCard[] = [
  { id: 'g1', petName: 'Thor', tutor: 'Lucas Andrade', service: 'Banho + Tosa Higiênica', stage: 'banho' },
  { id: 'g2', petName: 'Mel', tutor: 'Roberto Silva', service: 'Banho Terapêutico', stage: 'secagem' },
  { id: 'g3', petName: 'Bob', tutor: 'Carla Dias', service: 'Banho & Hidratação', stage: 'pronto' },
];

const SEED_CHAT: ChatMessage[] = [
  { id: 'vc-1', sender: 'admin', author: 'Equipe Clínica', text: 'Olá, Lucas! O Thor já está no banho super tranquilo. Avisamos assim que ficar pronto!', time: '10:05' },
  { id: 'vc-2', sender: 'client', author: 'Lucas Andrade', text: 'Perfeito! Podem conferir se já dá pra aplicar a vacina da gripe hoje?', time: '10:09' },
];

const STATUS_BADGE: Record<ApptStatus, { label: string; cls: string }> = {
  agendado: { label: 'Agendado', cls: 'bg-indigo-100 text-indigo-800' },
  triagem: { label: 'Triagem', cls: 'bg-amber-100 text-amber-800' },
  em_consulta: { label: 'Em Consulta', cls: 'bg-violet-100 text-violet-800' },
  finalizado: { label: 'Finalizado', cls: 'bg-emerald-100 text-emerald-800' },
  cancelado: { label: 'Cancelado', cls: 'bg-rose-100 text-rose-800' },
};

const STORAGE_KEY = 'demo-vet-saas-v5';
const CHAT_KEY = 'demo-vet-chat-v3';

export function VetDemoPage({ params, onNavigate }: VetDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'PetCare+ Hospital Vet',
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
  const [tutorTab, setTutorTab] = useState<'pets' | 'agenda' | 'chat'>('pets');
  const [pricingMode, setPricingMode] = useState<'avulso' | 'planos'>('avulso');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [pendingBook, setPendingBook] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const EXTRA_KEY = 'demo-vet-extra-v1';
  const INITIAL_PVE = [
    { date: '10/12/2026', vet: 'Dra. Patrícia Moura', text: 'Thor avaliado em ótimo estado geral. Temperatura 38,5°C, peso 28,4 kg.' },
  ];
  const INITIAL_INTERNADOS = [
    { id: 'in1', pet: 'Max (Labrador)', reason: 'Pós-operatório ortopédico', temp: '38.4°C', med: 'Meloxicam', medDone: true },
    { id: 'in2', pet: 'Nina (Gata SRD)', reason: 'Fluidoterapia renal', temp: '38.7°C', med: 'Ondansetrona IV', medDone: false },
  ];
  const savedVetExtra = (() => {
    try {
      const raw = window.localStorage.getItem(EXTRA_KEY);
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  })();

  const [pets, setPets] = useState<PetProfile[]>(
    () => (savedVetExtra?.pets as PetProfile[] | undefined) ?? INITIAL_PETS,
  );
  const [activePetId, setActivePetId] = useState<string>('p1');
  const [newPetName, setNewPetName] = useState('');
  const [newPetSpecies, setNewPetSpecies] = useState<Species>('Cão');

  const [selServiceId, setSelServiceId] = useState('consulta');
  const [selTime, setSelTime] = useState('11:30');

  const [grooming, setGrooming] = useState<GroomingCard[]>(
    () => (savedVetExtra?.grooming as GroomingCard[] | undefined) ?? SEED_GROOMING,
  );
  const [pveNotes, setPveNotes] = useState(
    () => (savedVetExtra?.pveNotes as typeof INITIAL_PVE | undefined) ?? INITIAL_PVE,
  );
  const [newPveNote, setNewPveNote] = useState('');
  const [internados, setInternados] = useState(
    () => (savedVetExtra?.internados as typeof INITIAL_INTERNADOS | undefined) ?? INITIAL_INTERNADOS,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        EXTRA_KEY,
        JSON.stringify({ pets, grooming, pveNotes, internados }),
      );
    } catch {
      // ignore
    }
  }, [pets, grooming, pveNotes, internados]);

  function resetDemo() {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(CHAT_KEY);
    window.localStorage.removeItem(EXTRA_KEY);
    setAppts(SEED_APPTS);
    setChatMessages(SEED_CHAT);
    setPets(INITIAL_PETS);
    setGrooming(SEED_GROOMING);
    setPveNotes(INITIAL_PVE);
    setInternados(INITIAL_INTERNADOS);
    notify('Demonstração veterinária restaurada para o estado inicial.');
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
      window.localStorage.setItem(CHAT_KEY, JSON.stringify(chatMessages));
    } catch {
      // ignore
    }
  }, [chatMessages]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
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

  function handleSendChat(sender: 'client' | 'admin', text: string) {
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setChatMessages((prev) => [
      ...prev,
      { id: `vc-${Date.now()}`, sender, author: sender === 'admin' ? 'Equipe Veterinária' : `Lucas (${activePet.name})`, text, time },
    ]);
    if (sender === 'client') setUnreadAdmin((n) => n + 1);
  }

  function executeBooking(userSession: DemoSession) {
    if (busySlots.has(selTime)) {
      notify('Horário já reservado. Escolha outro.');
      return;
    }
    const protocol = `#VET-${Math.floor(5200 + Math.random() * 4500)}`;
    setAppts((prev) => [
      {
        id: `${Date.now()}`,
        protocol,
        tutor: userSession.role === 'client' ? 'Lucas Andrade' : userSession.name,
        petName: activePet.name,
        species: activePet.species,
        service: serviceObj.label,
        time: selTime,
        status: 'agendado',
      },
      ...prev,
    ]);
    if (serviceObj.id === 'banho') {
      setGrooming((prev) => [
        { id: `g-${Date.now()}`, petName: activePet.name, tutor: 'Lucas Andrade', service: serviceObj.label, stage: 'checkin' },
        ...prev,
      ]);
    }
    setBookingModalOpen(false);
    setActiveView('portal');
    setTutorTab('agenda');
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
        return { ...g, stage: order[Math.min(idx + 1, order.length - 1)] };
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
    notify(`Vacina "${vacName}" registrada na carteirinha!`);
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
      vaccines: [
        { name: 'Polivalente', status: 'pendente', nextDue: 'Agendar 1ª dose' },
        { name: 'Antirrábica', status: 'pendente', nextDue: 'Agendar dose' },
      ],
    };
    setPets((prev) => [...prev, created]);
    setActivePetId(created.id);
    setNewPetName('');
    notify(`Pet "${created.name}" adicionado!`);
  }

  const activePetGrooming = grooming.find((g) => g.petName === activePet.name);

  return (
    <div className="min-h-screen bg-white text-slate-900">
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
            name: v === 'admin' ? `Dra. Larissa Souza (${client.nome})` : 'Lucas Andrade (Tutor)',
            email: v === 'admin' ? 'vet@demo.com' : 'tutor@demo.com',
          });
          setActiveView('portal');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        publicLabel="Site Público"
        clientLabel="Portal Tutor"
        adminLabel="Painel Clínica & Kanban"
        onReset={resetDemo}
      />

      {toast && (
        <div className="fixed top-20 right-5 z-[90] flex max-w-sm items-center gap-2.5 rounded-2xl border border-indigo-200 bg-white px-4 py-3 text-sm font-medium text-indigo-950 shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* DETACHED FLOATING PILL NAVBAR (PetCare+ Framer style) */}
      <div className="sticky top-3 z-40 px-3 pt-3 sm:px-4">
        <header className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 rounded-full border border-indigo-100 bg-white/95 px-3 shadow-lg shadow-indigo-950/5 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
              <PawPrint className="h-4 w-4" />
            </span>
            <span className="truncate text-sm font-extrabold tracking-tight text-indigo-950">
              {client.nome}
            </span>
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-6 text-xs font-bold text-slate-600 md:flex">
              <button type="button" onClick={() => scrollToSection('planos-vet')} className="hover:text-indigo-600">
                Serviços &amp; Planos
              </button>
              <a href={emergencyUrl} target="_blank" rel="noreferrer" className="text-orange-600 hover:text-orange-700">
                Emergência 24h
              </a>
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 sm:px-3.5"
                >
                  {activeView === 'portal'
                    ? 'Site'
                    : session.role === 'admin'
                      ? 'Admin Vet'
                      : 'Portal Tutor'}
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
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-400 hover:text-indigo-700 sm:px-3.5"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-700 sm:px-4"
              >
                Agendar
              </button>
            )}
          </div>
        </header>
      </div>

      {/* ==================== AUTHENTICATED PORTALS ==================== */}
      {session && activeView === 'portal' ? (
        <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] py-8">
          {session.role === 'admin' ? (
            <div className="mx-auto grid max-w-6xl gap-6 px-5 sm:px-8 lg:grid-cols-12">
              <aside className="lg:col-span-3">
                <div className="rounded-3xl bg-white p-3 shadow-xs ring-1 ring-slate-200/80">
                  <div className="px-3 py-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                      Sistema Vet
                    </div>
                    <div className="mt-0.5 truncate text-sm font-extrabold text-indigo-950">{client.nome}</div>
                  </div>
                  <div className="mt-2 space-y-1">
                    {(
                      [
                        ['agenda', 'Agenda Clínica', Calendar],
                        ['banho', 'Banho & Tosa', Scissors],
                        ['pve', 'Prontuário (PVE)', ClipboardList],
                        ['chat', 'Mensagens', MessageSquare],
                        ['internacao', 'Internação', HeartPulse],
                      ] as const
                    ).map(([id, label, Icon]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setAdminTab(id);
                          if (id === 'chat') setUnreadAdmin(0);
                        }}
                        className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                          adminTab === id
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-900'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4" />
                          <span>{label}</span>
                        </span>
                        {id === 'chat' && unreadAdmin > 0 && (
                          <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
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
                  <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div>
                        <h1 className="text-lg font-extrabold text-indigo-950">Agenda de Hoje ({appts.length})</h1>
                        <p className="text-sm text-slate-500">Agendamentos enviados pelos tutores.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBookingModalOpen(true)}
                        className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        + Novo Horário
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-slate-100">
                      {appts.map((a) => (
                        <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono-tech text-sm font-bold text-indigo-600">{a.time}</span>
                              <span className="text-sm font-bold text-slate-900">
                                {a.petName} ({a.species})
                              </span>
                              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[a.status].cls}`}>
                                {STATUS_BADGE[a.status].label}
                              </span>
                            </div>
                            <div className="mt-1 text-xs text-slate-500">
                              {a.service} · Tutor: {a.tutor} ({a.protocol})
                            </div>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setAppts((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'em_consulta' } : x)))}
                              className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                            >
                              Atender
                            </button>
                            <button
                              type="button"
                              onClick={() => setAppts((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'finalizado' } : x)))}
                              className="rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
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
                      <h1 className="text-lg font-extrabold text-indigo-950">Kanban Banho &amp; Tosa</h1>
                      <p className="text-sm text-slate-500">
                        Ao avançar uma etapa aqui, o rastreador do Tutor atualiza automaticamente.
                      </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {GROOMING_STAGES.map((col) => {
                        const list = grooming.filter((g) => g.stage === col.id);
                        return (
                          <div key={col.id} className="rounded-3xl bg-white p-4 shadow-xs ring-1 ring-slate-200/80">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                              <span className="text-xs font-extrabold text-indigo-950">{col.label}</span>
                              <span className="text-xs font-bold text-indigo-500">{list.length}</span>
                            </div>
                            <div className="mt-3 space-y-3">
                              {list.map((g) => (
                                <div key={g.id} className="rounded-2xl bg-indigo-50/60 p-3 text-xs">
                                  <div className="font-bold text-indigo-950">{g.petName}</div>
                                  <div className="text-slate-600">{g.service}</div>
                                  {col.id !== 'pronto' && (
                                    <button
                                      type="button"
                                      onClick={() => advanceGrooming(g.id)}
                                      className="mt-2.5 w-full rounded-xl bg-indigo-600 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700"
                                    >
                                      Avançar →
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
                  <div className="space-y-6 rounded-3xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h1 className="text-lg font-extrabold text-indigo-950">
                          Prontuário — {activePet.name} ({activePet.breed})
                        </h1>
                        <p className="text-xs text-slate-500">Peso: {activePet.weight}</p>
                      </div>
                      <div className="flex gap-1.5">
                        {pets.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setActivePetId(p.id)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                              activePetId === p.id ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700'
                            }`}
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      {activePet.vaccines.map((v) => (
                        <div key={v.name} className="rounded-2xl bg-slate-50 p-4 text-xs">
                          <div className="font-bold text-slate-900">{v.name}</div>
                          <div className={`mt-1 font-semibold ${v.status === 'em_dia' ? 'text-emerald-700' : 'text-orange-600'}`}>
                            {v.nextDue}
                          </div>
                          {v.status === 'pendente' && (
                            <button
                              type="button"
                              onClick={() => applyVaccineToday(activePet.id, v.name)}
                              className="mt-3 w-full rounded-xl bg-indigo-600 py-1.5 font-bold text-white"
                            >
                              Aplicar Hoje
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newPveNote.trim()) return;
                        setPveNotes((prev) => [{ date: 'Hoje', vet: 'Dra. Patrícia Moura', text: newPveNote.trim() }, ...prev]);
                        setNewPveNote('');
                        notify('Evolução salva no PVE.');
                      }}
                      className="space-y-2.5"
                    >
                      <textarea
                        rows={2}
                        value={newPveNote}
                        onChange={(e) => setNewPveNote(e.target.value)}
                        placeholder="Registrar evolução clínica ou prescrição..."
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500"
                      />
                      <button type="submit" className="rounded-full bg-indigo-600 px-5 py-2 text-xs font-bold text-white">
                        Salvar no Prontuário
                      </button>
                    </form>

                    <div className="space-y-2.5">
                      {pveNotes.map((n, i) => (
                        <div key={i} className="rounded-2xl bg-slate-50 p-4 text-sm">
                          <div className="flex justify-between text-xs font-semibold text-slate-500">
                            <span>{n.vet}</span>
                            <span>{n.date}</span>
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
                    onSend={(t) => handleSendChat('admin', t)}
                    title="Mensagens — Lucas Andrade (Thor)"
                    subtitle="Sincronizado com o Portal do Tutor"
                    quickReplies={[
                      'Seu pet já está cheiroso e pronto para retirada!',
                      'Sim, podemos aplicar a vacina pendente hoje.',
                      'Tudo ótimo com a consulta de hoje!',
                    ]}
                    accentBg="bg-indigo-600"
                    surfaceBg="bg-slate-50"
                  />
                )}

                {adminTab === 'internacao' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {internados.map((item) => (
                      <div key={item.id} className="rounded-3xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
                        <div className="flex items-center justify-between">
                          <span className="text-base font-bold text-indigo-950">{item.pet}</span>
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-xs font-bold text-indigo-700">
                            {item.temp}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">{item.reason}</p>
                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <span className="text-xs font-semibold text-slate-700">{item.med}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setInternados((p) => p.map((x) => (x.id === item.id ? { ...x, medDone: !x.medDone } : x)))
                            }
                            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                              item.medDone ? 'bg-emerald-600 text-white' : 'bg-orange-100 text-orange-800'
                            }`}
                          >
                            {item.medDone ? 'Aplicada ✓' : 'Marcar Aplicada'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </main>
            </div>
          ) : (
            <div className="mx-auto max-w-4xl px-5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-indigo-950">Portal do Tutor</h1>
                  <p className="text-sm text-slate-500">{client.nome} · Lucas Andrade</p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(true)}
                  className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  + Agendar para {activePet.name}
                </button>
              </div>

              <div className="mt-6 flex gap-2 border-b border-slate-200">
                {(
                  [
                    ['pets', 'Meus Pets & Vacinas', PawPrint],
                    ['agenda', 'Meus Agendamentos', Calendar],
                    ['chat', 'Chat com a Clínica', MessageSquare],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTutorTab(id)}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${
                      tutorTab === id
                        ? 'border-indigo-600 text-indigo-700'
                        : 'border-transparent text-slate-500 hover:text-indigo-950'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6">
                {tutorTab === 'pets' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {pets.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setActivePetId(p.id)}
                          className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                            activePetId === p.id
                              ? 'bg-indigo-600 text-white'
                              : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50'
                          }`}
                        >
                          {p.name} ({p.species})
                        </button>
                      ))}
                    </div>

                    {activePetGrooming && (
                      <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                        <div className="text-sm font-extrabold text-indigo-950">
                          Acompanhamento ao vivo — {activePetGrooming.service} ({activePet.name})
                        </div>
                        <div className="mt-4 grid grid-cols-4 gap-3">
                          {GROOMING_STAGES.map((st, idx) => {
                            const cur = GROOMING_STAGES.findIndex((x) => x.id === activePetGrooming.stage);
                            const ok = idx <= cur;
                            return (
                              <div key={st.id} className="text-center">
                                <div className={`h-2 rounded-full ${ok ? 'bg-indigo-600' : 'bg-slate-200'}`} />
                                <div className={`mt-2 text-xs font-bold ${ok ? 'text-indigo-950' : 'text-slate-400'}`}>
                                  {st.label}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-extrabold text-indigo-950">
                          Carteirinha de Vacinas — {activePet.name} ({activePet.breed} · {activePet.weight})
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            notify(`Carteirinha de ${activePet.name} pronta para impressão/PDF.`);
                            window.print();
                          }}
                          className="rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                        >
                          Imprimir Carteirinha
                        </button>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        {activePet.vaccines.map((v) => (
                          <div key={v.name} className="rounded-2xl bg-indigo-50/50 p-4">
                            <div className="text-sm font-bold text-indigo-950">{v.name}</div>
                            <div className={`mt-1 text-xs font-semibold ${v.status === 'em_dia' ? 'text-emerald-700' : 'text-orange-600'}`}>
                              {v.status === 'em_dia' ? `✓ ${v.nextDue}` : `• ${v.nextDue}`}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <form onSubmit={addPet} className="flex flex-wrap gap-2 rounded-3xl bg-white p-4 shadow-xs ring-1 ring-slate-200/80">
                      <input
                        type="text"
                        value={newPetName}
                        onChange={(e) => setNewPetName(e.target.value)}
                        placeholder="Cadastrar outro pet (nome)..."
                        className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                      <select
                        value={newPetSpecies}
                        onChange={(e) => setNewPetSpecies(e.target.value as Species)}
                        className="rounded-full border border-slate-200 px-3.5 py-2 text-sm"
                      >
                        <option value="Cão">Cão</option>
                        <option value="Gato">Gato</option>
                        <option value="Exótico">Exótico</option>
                      </select>
                      <button type="submit" className="inline-flex items-center gap-1 rounded-full bg-indigo-950 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700">
                        <Plus className="h-4 w-4" />
                        <span>Adicionar</span>
                      </button>
                    </form>
                  </div>
                )}

                {tutorTab === 'agenda' && (
                  <div className="space-y-3">
                    {appts.map((a) => (
                      <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="text-base font-bold text-indigo-950">
                              {a.petName} — {a.service}
                            </span>
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[a.status].cls}`}>
                              {STATUS_BADGE[a.status].label}
                            </span>
                          </div>
                          <div className="mt-1 text-sm text-slate-500">
                            Hoje às {a.time} · Protocolo {a.protocol}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {tutorTab === 'chat' && (
                  <DemoChatPanel
                    role="client"
                    messages={chatMessages}
                    onSend={(t) => handleSendChat('client', t)}
                    title={`Chat — ${client.nome}`}
                    subtitle={`Atendimento para ${activePet.name}`}
                    quickReplies={[
                      `Como está o ${activePet.name} no Banho & Tosa?`,
                      'Posso adiantar a vacina pendente?',
                      'Dúvida sobre medicação',
                    ]}
                    accentBg="bg-indigo-600"
                    surfaceBg="bg-slate-50"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ==================== PETCARE+ MODERN BENTO PUBLIC SITE ==================== */
        <>
          {/* ASYMMETRIC MODERN BENTO HERO (Indigo Card + Vertical Photo + Coral 24h Tile) */}
          <section className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left Deep Indigo Hero Block */}
              <div className="flex flex-col justify-between rounded-[2rem] bg-[#1E1B4B] p-8 text-white shadow-xl shadow-indigo-950/15 sm:p-12 lg:col-span-7">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>
                      {client.nota} no Google ({client.aval} tutores) · {client.bairro}
                    </span>
                  </div>

                  <h1 className="mt-7 text-4xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.06]">
                    Saúde veterinária com tecnologia e carinho real.
                  </h1>
                  <p className="mt-5 max-w-md text-base leading-relaxed text-indigo-200">
                    Carteirinha digital de vacinas, rastreador ao vivo do Banho &amp; Tosa e chat
                    direto com a equipe da <strong>{client.nome}</strong>.
                  </p>
                </div>

                <div className="mt-10 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setBookingModalOpen(true)}
                    className="rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-indigo-950 transition hover:bg-indigo-100"
                  >
                    Agendar Atendimento
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="rounded-full border border-white/25 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                  >
                    Portal Tutor / Admin
                  </button>
                </div>
              </div>

              {/* Right Column: Vertical Photo + Coral Emergency Card */}
              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="flex-1 overflow-hidden rounded-[2rem]">
                  <img
                    src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1000&q=80"
                    alt="Pet feliz na clínica"
                    className="h-72 w-full object-cover lg:h-full"
                  />
                </div>
                <a
                  href={emergencyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-4 rounded-[1.75rem] bg-orange-500 p-6 text-white shadow-md transition hover:bg-orange-600"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-100">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Plantão 24 Horas</span>
                    </div>
                    <div className="mt-1 text-lg font-extrabold">Emergência com seu pet?</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-orange-600">
                    Chamar →
                  </span>
                </a>
              </div>
            </div>
          </section>

          {/* PETCARE+ TOGGLE: AVULSO VS PLANOS DE SAÚDE PET */}
          <section id="planos-vet" className="bg-[#EEF2FF]/50 py-20">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-indigo-950">
                    Cuidado sob medida para o seu pet
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Escolha entre atendimentos avulsos ou planos mensais de prevenção.
                  </p>
                </div>

                <div className="inline-flex rounded-full bg-white p-1 shadow-xs ring-1 ring-indigo-100">
                  <button
                    type="button"
                    onClick={() => setPricingMode('avulso')}
                    className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                      pricingMode === 'avulso' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    Serviços Avulsos
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingMode('planos')}
                    className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                      pricingMode === 'planos' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    Planos Pet
                  </button>
                </div>
              </div>

              {pricingMode === 'avulso' ? (
                <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {VET_SERVICES.map((s) => (
                    <div key={s.id} className="flex flex-col justify-between rounded-3xl bg-white p-6 shadow-xs ring-1 ring-indigo-100">
                      <div>
                        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                          {s.duration}
                        </span>
                        <h3 className="mt-4 text-lg font-extrabold text-indigo-950">{s.label}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
                      </div>
                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                        <span className="text-lg font-extrabold text-indigo-950">R$ {s.price}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelServiceId(s.id);
                            setBookingModalOpen(true);
                          }}
                          className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                        >
                          Agendar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-10 grid gap-6 lg:grid-cols-3">
                  {PET_PLANS.map((plan) => (
                    <div
                      key={plan.name}
                      className={`flex flex-col justify-between rounded-3xl p-7 ${
                        plan.featured
                          ? 'bg-[#1E1B4B] text-white shadow-xl'
                          : 'bg-white text-slate-900 shadow-xs ring-1 ring-indigo-100'
                      }`}
                    >
                      <div>
                        <h3 className="text-xl font-extrabold">{plan.name}</h3>
                        <div className="mt-4 flex items-baseline gap-1">
                          <span className="text-3xl font-extrabold">R$ {plan.price}</span>
                          <span className={`text-xs ${plan.featured ? 'text-indigo-200' : 'text-slate-500'}`}>/mês</span>
                        </div>
                        <ul className="mt-6 space-y-3 text-sm">
                          {plan.perks.map((perk) => (
                            <li key={perk} className="flex items-start gap-2.5">
                              <Check className={`mt-0.5 h-4 w-4 shrink-0 ${plan.featured ? 'text-indigo-300' : 'text-indigo-600'}`} />
                              <span className={plan.featured ? 'text-indigo-100' : 'text-slate-600'}>{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() => setBookingModalOpen(true)}
                        className={`mt-8 w-full rounded-full py-3 text-xs font-extrabold transition ${
                          plan.featured
                            ? 'bg-white text-indigo-950 hover:bg-indigo-100'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                      >
                        Contratar no Portal
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* HOSPITAL STRUCTURE BENTO (6 cards) */}
          <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <div className="max-w-2xl">
              <div className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
                Estrutura Completa
              </div>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-indigo-950">
                Tudo que seu pet precisa no mesmo endereço
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {VET_STRUCTURE.map((item) => (
                <div key={item.title} className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-xs">
                  <ShieldCheck className="h-5 w-5 text-indigo-600" />
                  <h3 className="mt-3 text-base font-extrabold text-indigo-950">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* VET TEAM */}
          <section className="border-y border-indigo-100 bg-slate-50 py-20">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
                Corpo Veterinário
              </div>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-indigo-950">
                Quem cuida do seu melhor amigo
              </h2>

              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {VET_TEAM.map((vet) => (
                  <div key={vet.crmv} className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-indigo-100">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-sm font-extrabold text-white">
                      {vet.initials}
                    </div>
                    <h3 className="mt-4 text-lg font-extrabold text-indigo-950">{vet.name}</h3>
                    <div className="text-xs font-bold text-indigo-600">{vet.crmv}</div>
                    <div className="mt-0.5 text-xs font-medium text-slate-500">{vet.role}</div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{vet.bio}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* TUTOR REVIEWS */}
          <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
                  Avaliações Reais
                </div>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-indigo-950">
                  Tutores que confiam na {client.nome}
                </h2>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-bold text-indigo-900">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{client.nota} no Google ({client.aval} avaliações)</span>
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {VET_REVIEWS.map((r) => (
                <div key={r.name} className="flex flex-col justify-between rounded-3xl bg-[#EEF2FF]/60 p-6">
                  <p className="text-sm leading-relaxed text-slate-700">“{r.text}”</p>
                  <div className="mt-5 border-t border-indigo-200/60 pt-4">
                    <div className="text-sm font-extrabold text-indigo-950">{r.name}</div>
                    <div className="text-xs font-semibold text-indigo-600">{r.pet}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ + HOURS */}
          <section className="border-t border-indigo-100 bg-slate-50 py-20">
            <div className="mx-auto max-w-4xl px-5 sm:px-8">
              <h2 className="text-center text-3xl font-extrabold text-indigo-950">
                Dúvidas Frequentes
              </h2>
              <div className="mt-8 space-y-3">
                {VET_FAQS.map((f, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={f.q} className="rounded-2xl bg-white ring-1 ring-indigo-100">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-indigo-950"
                      >
                        <span>{f.q}</span>
                        <ChevronDown className={`h-4 w-4 shrink-0 text-indigo-600 transition ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open && (
                        <div className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                          {f.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#1E1B4B] p-6 text-white">
                <div>
                  <div className="text-base font-extrabold">Horários de Atendimento</div>
                  <div className="mt-1 text-xs text-indigo-200">
                    Clínica &amp; Banho: Seg a Sáb das 08h às 19h · Internação e Emergência: 24 horas
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(true)}
                  className="rounded-full bg-white px-6 py-2.5 text-xs font-extrabold text-indigo-950 hover:bg-indigo-100"
                >
                  Agendar Pet
                </button>
              </div>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="bg-[#1E1B4B] py-10 text-indigo-200">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-sm sm:px-8">
              <div>
                <div className="font-extrabold text-white">{client.nome}</div>
                <div className="mt-1 flex flex-wrap gap-4 text-xs text-indigo-300">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {client.endereco}</span>
                  <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {client.telFormatted}</span>
                </div>
              </div>
              <a href={emergencyUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-300 hover:text-white">
                <AlertTriangle className="h-4 w-4" />
                <span>Emergência Pet 24h</span>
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
              <h3 className="text-lg font-extrabold text-indigo-950">Agendar Atendimento Pet</h3>
              <button type="button" onClick={() => setBookingModalOpen(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600">Serviço</label>
                <select value={selServiceId} onChange={(e) => setSelServiceId(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                  {VET_SERVICES.map((s) => <option key={s.id} value={s.id}>{s.label} — R$ {s.price}</option>)}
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
                      className={`rounded-full px-4 py-2 text-xs font-bold ${
                        activePetId === p.id ? 'bg-indigo-600 text-white' : 'border border-slate-200 text-slate-700'
                      }`}
                    >
                      {p.name} ({p.species})
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Horário (Hoje)</label>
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
                          busy ? 'cursor-not-allowed bg-slate-100 text-slate-400 line-through' : selTime === slot ? 'bg-indigo-600 text-white' : 'border border-slate-200 text-slate-700 hover:border-indigo-500'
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
                className="flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 py-3.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                {!session && <Lock className="h-4 w-4" />}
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
        theme="sky"
      />
    </div>
  );
}
