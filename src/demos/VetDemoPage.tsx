import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  PawPrint,
  Phone,
  Scissors,
  ShieldCheck,
  Star,
  Stethoscope,
  Syringe,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoAuthModal, type DemoSession } from './DemoAuthModal';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface VetDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const QUICK_TILES = [
  { id: 'consulta', label: 'Consulta Clínica', sub: 'Avaliação completa', icon: Stethoscope, tone: 'bg-orange-100 text-orange-700' },
  { id: 'vacina', label: 'Vacinação', sub: 'Doses importadas', icon: Syringe, tone: 'bg-emerald-100 text-emerald-700' },
  { id: 'banho', label: 'Banho & Tosa', sub: 'Estética monitorada', icon: Scissors, tone: 'bg-amber-100 text-amber-800' },
  { id: 'exames', label: 'Exames & Ultrassom', sub: 'Diagnóstico rápido', icon: Activity, tone: 'bg-sky-100 text-sky-700' },
];

const VACCINE_TIMELINE: Record<
  'filhote' | 'adulto' | 'senior',
  { badge: string; title: string; items: { name: string; timing: string }[] }
> = {
  filhote: {
    badge: '45 dias a 6 meses',
    title: 'Proteção inicial antes dos passeios',
    items: [
      { name: 'Polivalente V8 / V10 ou V4/V5', timing: '3 doses (intervalo de 21 a 30 dias)' },
      { name: 'Antirrábica', timing: 'Dose única a partir de 4 meses' },
      { name: 'Vermifugação & Antipulgas', timing: 'Ajustado por peso na consulta' },
      { name: 'Gripe Canina & Giárdia', timing: 'Recomendado para pets sociáveis' },
    ],
  },
  adulto: {
    badge: '1 a 7 anos',
    title: 'Imunidade em dia e check-up anual',
    items: [
      { name: 'Reforço Polivalente Anual', timing: '1 dose por ano' },
      { name: 'Reforço Antirrábica', timing: '1 dose por ano' },
      { name: 'Hemograma & Bioquímico', timing: 'Check-up preventivo anual' },
      { name: 'Avaliação Odontológica', timing: 'Prevenção de tártaro' },
    ],
  },
  senior: {
    badge: '7+ anos',
    title: 'Cuidado redobrado para longevidade',
    items: [
      { name: 'Check-up Geriátrico', timing: 'A cada 6 meses' },
      { name: 'Painel Renal, Hepático e Cardíaco', timing: 'Acompanhamento de rotina' },
      { name: 'Reforço Vacinal Personalizado', timing: 'Avaliado pelo veterinário' },
      { name: 'Suporte Articular & Dieta', timing: 'Mais conforto no dia a dia' },
    ],
  },
};

const TIME_SLOTS = ['08:30', '10:00', '11:30', '14:00', '15:30', '17:00'];

type PetBookingStatus = 'pendente' | 'confirmado' | 'em_atendimento' | 'finalizado';

interface PetBooking {
  id: string;
  tutor: string;
  petName: string;
  species: string;
  size: string;
  service: string;
  slot: string;
  status: PetBookingStatus;
}

const SEED_PET_BOOKINGS: PetBooking[] = [
  {
    id: 'vet-1',
    tutor: 'Lucas Andrade',
    petName: 'Thor',
    species: 'Cão',
    size: 'Médio',
    service: 'Vacinação',
    slot: '10:00',
    status: 'confirmado',
  },
  {
    id: 'vet-2',
    tutor: 'Fernanda Lima',
    petName: 'Luna',
    species: 'Gato',
    size: 'Pequeno',
    service: 'Consulta Clínica',
    slot: '11:30',
    status: 'pendente',
  },
  {
    id: 'vet-3',
    tutor: 'Roberto Silva',
    petName: 'Mel',
    species: 'Cão',
    size: 'Pequeno',
    service: 'Banho & Tosa',
    slot: '14:00',
    status: 'em_atendimento',
  },
];

const VET_STORAGE_KEY = 'demo-vet-bookings-v1';

const PET_STATUS_STYLE: Record<PetBookingStatus, { label: string; cls: string }> = {
  pendente: { label: 'Pendente', cls: 'bg-amber-100 text-amber-800' },
  confirmado: { label: 'Confirmado', cls: 'bg-sky-100 text-sky-800' },
  em_atendimento: { label: 'Em atendimento', cls: 'bg-orange-100 text-orange-800' },
  finalizado: { label: 'Finalizado', cls: 'bg-emerald-100 text-emerald-800' },
};

export function VetDemoPage({ params, onNavigate }: VetDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Centro Veterinário Cuidar CG',
    bairro: 'Prata',
    nota: '4.6',
    aval: '844',
    tel: '8333222607',
    endereco: 'Prata, Campina Grande - PB',
  });

  const [serviceId, setServiceId] = useState('consulta');
  const [species, setSpecies] = useState<'Cão' | 'Gato' | 'Exótico'>('Cão');
  const [petSize, setPetSize] = useState<'Pequeno' | 'Médio' | 'Grande'>('Médio');
  const [petName, setPetName] = useState('');
  const [tutorName, setTutorName] = useState('');
  const [slot, setSlot] = useState('10:00');
  const [vaccineTab, setVaccineTab] = useState<'filhote' | 'adulto' | 'senior'>('filhote');
  const [sentCard, setSentCard] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [session, setSession] = useState<DemoSession | null>(null);
  const [activeView, setActiveView] = useState<'public' | 'portal'>('public');

  const [petBookings, setPetBookings] = useState<PetBooking[]>(() => {
    try {
      const raw = window.localStorage.getItem(VET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PetBooking[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return SEED_PET_BOOKINGS;
    } catch {
      return SEED_PET_BOOKINGS;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(VET_STORAGE_KEY, JSON.stringify(petBookings));
    } catch {
      // ignore
    }
  }, [petBookings]);

  const selectedServiceLabel =
    QUICK_TILES.find((t) => t.id === serviceId)?.label ?? 'Atendimento Veterinário';

  const bookingMessage = `Olá, equipe da ${client.nome}! Preenchi a Carteirinha do Pet no site:\n\n• Tutor(a): ${tutorName || session?.name || 'Não informado'}\n• Pet: ${petName || 'Sem nome'} (${species} · Porte ${petSize})\n• Serviço: ${selectedServiceLabel}\n• Horário preferido: ${slot}\n\nPodemos confirmar o horário?`;

  const emergencyUrl = buildWhatsAppUrl(
    client.telDigits,
    `EMERGÊNCIA VETERINÁRIA! Olá ${client.nome}, estou com um pet (${species}) precisando de atendimento urgente agora.`,
  );

  function savePetBooking() {
    const entry: PetBooking = {
      id: `${Date.now()}`,
      tutor: tutorName.trim() || 'Tutor Site',
      petName: petName.trim() || 'Pet',
      species,
      size: petSize,
      service: selectedServiceLabel,
      slot,
      status: 'pendente',
    };
    setPetBookings((prev) => [entry, ...prev]);
    setSentCard(true);
  }

  function updatePetStatus(id: string, status: PetBookingStatus) {
    setPetBookings((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  }

  function pickServiceAndJump(id: string) {
    setServiceId(id);
    setSentCard(false);
    setActiveView('public');
    setTimeout(() => scrollToSection('carteirinha'), 50);
  }

  const vetStats = useMemo(
    () => ({
      total: petBookings.length,
      banho: petBookings.filter((p) => p.service.includes('Banho')).length,
      vacina: petBookings.filter((p) => p.service.includes('Vacina')).length,
      emAtendimento: petBookings.filter((p) => p.status === 'em_atendimento').length,
    }),
    [petBookings],
  );

  const activeGuide = VACCINE_TIMELINE[vaccineTab];

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-stone-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* TWO-TIER WARM NEIGHBORHOOD HEADER */}
      <div className="bg-orange-600 px-4 py-2 text-xs text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <span className="h-2 w-2 animate-pulse rounded-full bg-lime-300" />
            <span>Aberto para consultas, exames e banho &amp; tosa · {client.bairro}</span>
          </div>
          <a
            href={emergencyUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-0.5 font-bold text-white transition hover:bg-white/30"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Emergência Pet 24h</span>
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <PawPrint className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-stone-900 sm:text-base">{client.nome}</div>
              <div className="text-[11px] text-stone-500">{client.endereco}</div>
            </div>
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-2 md:flex">
              {[
                ['carteirinha', 'Agendar Pet'],
                ['vacinas', 'Guia de Vacinas'],
                ['estrutura', 'Estrutura'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollToSection(id)}
                  className="rounded-2xl px-4 py-2 text-xs font-bold text-stone-600 transition hover:bg-orange-50 hover:text-orange-700"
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
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-orange-100 px-3.5 py-2 text-xs font-extrabold text-orange-800 hover:bg-orange-200"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>
                    {activeView === 'portal'
                      ? 'Ver Site'
                      : session.role === 'admin'
                        ? 'Painel Vet'
                        : 'Portal Tutor'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="rounded-2xl border border-stone-200 p-2 text-stone-500 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-stone-200 px-3.5 py-2 text-xs font-extrabold text-stone-700 hover:border-orange-400 hover:text-orange-700"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => scrollToSection('carteirinha')}
                className="hidden items-center gap-1.5 rounded-2xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 sm:inline-flex"
              >
                <Heart className="h-3.5 w-3.5" />
                <span>Agendar Agora</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* AUTHENTICATED PORTAL VIEW (VET ADMIN OR TUTOR) */}
      {session && activeView === 'portal' ? (
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          {session.role === 'admin' ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-orange-200 pb-5">
                <div>
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-[11px] font-extrabold text-orange-800">
                    PAINEL VETERINÁRIO &amp; RECEPÇÃO · {session.email}
                  </span>
                  <h1 className="mt-2 text-2xl font-extrabold text-stone-900">
                    Fluxo de Pets — {client.nome}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('public')}
                  className="rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-stone-700 hover:border-orange-500"
                >
                  ← Voltar ao Site
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: 'Pets na Agenda', val: vetStats.total, cls: 'text-stone-900' },
                  { label: 'Em Atendimento', val: vetStats.emAtendimento, cls: 'text-orange-600' },
                  { label: 'Vacinações', val: vetStats.vacina, cls: 'text-emerald-700' },
                  { label: 'Banho & Tosa', val: vetStats.banho, cls: 'text-amber-700' },
                ].map((k) => (
                  <div key={k.label} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
                    <div className="text-xs font-semibold text-stone-500">{k.label}</div>
                    <div className={`mt-2 text-3xl font-extrabold ${k.cls}`}>{k.val}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-orange-100">
                <h2 className="text-sm font-extrabold text-stone-900">
                  Carteirinhas Recebidas ({petBookings.length})
                </h2>
                <div className="mt-4 divide-y divide-stone-100">
                  {petBookings.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-stone-900">
                            {p.petName} ({p.species} · {p.size})
                          </span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${PET_STATUS_STYLE[p.status].cls}`}>
                            {PET_STATUS_STYLE[p.status].label}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-stone-600">
                          Tutor: {p.tutor} · {p.service} · {p.slot}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => updatePetStatus(p.id, 'confirmado')}
                          className="rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-sky-600 hover:text-white"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePetStatus(p.id, 'em_atendimento')}
                          className="rounded-full bg-orange-50 px-3 py-1.5 text-[11px] font-bold text-orange-700 hover:bg-orange-600 hover:text-white"
                        >
                          Atender
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePetStatus(p.id, 'finalizado')}
                          className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white"
                        >
                          Finalizar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-orange-200 pb-5">
                <div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold text-emerald-800">
                    ÁREA DO TUTOR · {session.email}
                  </span>
                  <h1 className="mt-2 text-2xl font-extrabold text-stone-900">
                    Carteirinha Digital — Thor (Cão · Médio)
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => pickServiceAndJump('consulta')}
                  className="rounded-full bg-orange-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-orange-700"
                >
                  + Novo Agendamento
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { name: 'Vacina V10 Importada', status: 'Em dia · Reforço Out/2027', ok: true },
                  { name: 'Antirrábica', status: 'Em dia · Reforço Out/2027', ok: true },
                  { name: 'Vermífugo Trimestral', status: 'Próxima dose em 12 dias', ok: false },
                ].map((v) => (
                  <div key={v.name} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
                    <div className="text-sm font-extrabold text-stone-900">{v.name}</div>
                    <div className={`mt-1.5 text-xs font-bold ${v.ok ? 'text-emerald-700' : 'text-orange-600'}`}>
                      {v.ok ? '✓ ' : '• '}
                      {v.status}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-orange-100">
                <h2 className="text-sm font-extrabold text-stone-900">Meus Agendamentos</h2>
                <div className="mt-3 divide-y divide-stone-100">
                  {petBookings.map((p) => (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-stone-900">
                            {p.petName} — {p.service}
                          </span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${PET_STATUS_STYLE[p.status].cls}`}>
                            {PET_STATUS_STYLE[p.status].label}
                          </span>
                        </div>
                        <div className="mt-0.5 text-stone-500">Horário: {p.slot}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      ) : (
        <>
          {/* WARM BENTO-STYLE HERO */}
          <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-orange-100 sm:p-9 lg:col-span-7">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1.5 text-xs font-bold text-orange-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>
                      {client.nota} no Google ({client.aval} tutores recomendam)
                    </span>
                  </div>

                  <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-5xl sm:leading-[1.08]">
                    Carinho de família com estrutura de hospital veterinário.
                  </h1>
                  <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
                    Escolha o que seu pet precisa abaixo ou clique em <strong>Entrar</strong> para
                    ver a <strong>Carteirinha Digital do Tutor</strong> e o{' '}
                    <strong>Painel Admin da Clínica</strong>.
                  </p>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-3">
                  {QUICK_TILES.map((tile) => (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => pickServiceAndJump(tile.id)}
                      className="group flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-[#FFFBF7] p-3.5 text-left transition hover:border-orange-400 hover:bg-white hover:shadow-md"
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tile.tone}`}
                      >
                        <tile.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-stone-900 sm:text-sm">
                          {tile.label}
                        </div>
                        <div className="text-[11px] text-stone-500">{tile.sub}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="relative flex-1 overflow-hidden rounded-[2rem] bg-orange-100 shadow-sm">
                  <img
                    src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80"
                    alt="Cachorro feliz na clínica veterinária"
                    className="h-72 w-full object-cover lg:h-full"
                  />
                </div>
                <a
                  href={emergencyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-4 rounded-[1.5rem] bg-orange-600 p-5 text-white shadow-md transition hover:bg-orange-700"
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-orange-100">
                      Urgência Veterinária
                    </div>
                    <div className="mt-0.5 text-base font-extrabold">
                      Seu pet não está bem agora?
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-orange-700">
                    Chamar →
                  </span>
                </a>
              </div>
            </div>
          </section>

          {/* CENTERED "CARTEIRINHA DO PET" BOOKING BOOKLET */}
          <section id="carteirinha" className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="overflow-hidden rounded-[2rem] border-2 border-emerald-700/20 bg-white shadow-xl shadow-orange-950/5">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-800 px-6 py-5 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
                    <PawPrint className="h-5 w-5 text-lime-300" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-200">
                      Pré-Agendamento Rápido
                    </div>
                    <h2 className="text-lg font-extrabold">Carteirinha do Pet</h2>
                  </div>
                </div>
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  {selectedServiceLabel}
                </span>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                    O que vamos agendar?
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {QUICK_TILES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setServiceId(t.id)}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                          serviceId === t.id
                            ? 'bg-orange-600 text-white shadow-sm'
                            : 'bg-stone-100 text-stone-700 hover:bg-orange-50'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                      Espécie
                    </label>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['Cão', 'Gato', 'Exótico'] as const).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setSpecies(sp)}
                          className={`rounded-2xl py-2.5 text-xs font-bold transition ${
                            species === sp
                              ? 'bg-emerald-700 text-white'
                              : 'border border-stone-200 bg-[#FFF9F2] text-stone-700'
                          }`}
                        >
                          {sp}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                      Porte
                    </label>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['Pequeno', 'Médio', 'Grande'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setPetSize(sz)}
                          className={`rounded-2xl py-2.5 text-xs font-bold transition ${
                            petSize === sz
                              ? 'bg-emerald-700 text-white'
                              : 'border border-stone-200 bg-[#FFF9F2] text-stone-700'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    placeholder="Nome do Pet (ex: Thor, Mel...)"
                    className="w-full rounded-2xl border border-stone-200 bg-[#FFF9F2] px-4 py-3 text-sm outline-none focus:border-orange-500"
                  />
                  <input
                    type="text"
                    value={tutorName}
                    onChange={(e) => setTutorName(e.target.value)}
                    placeholder="Nome do Tutor"
                    className="w-full rounded-2xl border border-stone-200 bg-[#FFF9F2] px-4 py-3 text-sm outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                    Melhor Horário
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TIME_SLOTS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSlot(t)}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                          slot === t
                            ? 'bg-stone-900 text-white'
                            : 'border border-stone-200 bg-white text-stone-700 hover:border-orange-400'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {sentCard && (
                  <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>Carteirinha registrada na fila da clínica! Confira no Painel Admin ou no WhatsApp.</span>
                  </div>
                )}

                <a
                  href={buildWhatsAppUrl(client.telDigits, bookingMessage)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={savePetBooking}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-600 px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-600/20 transition hover:bg-orange-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enviar Carteirinha no WhatsApp</span>
                </a>
              </div>
            </div>
          </section>

          {/* VACCINE TIMELINE */}
          <section id="vacinas" className="border-y border-orange-100 bg-white py-16">
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
              <div className="text-center">
                <span className="text-xs font-extrabold uppercase tracking-widest text-orange-600">
                  Calendário Preventivo
                </span>
                <h2 className="mt-1.5 text-2xl font-extrabold text-stone-900 sm:text-3xl">
                  Guia de Vacinas por Fase da Vida
                </h2>
              </div>

              <div className="mx-auto mt-8 grid max-w-xl grid-cols-3 gap-2 rounded-full bg-orange-50 p-1.5">
                {(
                  [
                    ['filhote', 'Filhote'],
                    ['adulto', 'Adulto'],
                    ['senior', 'Sênior (7+)'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setVaccineTab(key)}
                    className={`rounded-full py-2.5 text-xs font-extrabold transition ${
                      vaccineTab === key
                        ? 'bg-orange-600 text-white shadow-sm'
                        : 'text-stone-600 hover:text-orange-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-8 rounded-[2rem] border border-orange-100 bg-[#FFF9F2] p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                      {activeGuide.badge}
                    </span>
                    <h3 className="mt-2 text-xl font-extrabold text-stone-900">{activeGuide.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => pickServiceAndJump('vacina')}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <Syringe className="h-4 w-4" />
                    <span>Agendar Vacina</span>
                  </button>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {activeGuide.items.map((item) => (
                    <div key={item.name} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                      <div>
                        <div className="text-sm font-bold text-stone-900">{item.name}</div>
                        <div className="mt-0.5 text-xs text-stone-600">{item.timing}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* STRUCTURE */}
          <section id="estrutura" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { title: 'Laboratório & Exames', desc: 'Resultados rápidos para iniciar o tratamento sem perder tempo.' },
                { title: 'Internação Monitorada', desc: 'Boletins frequentes no WhatsApp para tranquilidade da família.' },
                { title: 'Banho & Tosa com Carinho', desc: 'Ambiente tranquilo, água morna e supervisão veterinária.' },
              ].map((c) => (
                <div key={c.title} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-orange-100">
                  <div className="text-base font-extrabold text-stone-900">{c.title}</div>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">{c.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-emerald-950 py-10 text-emerald-100">
            <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
              <div>
                <div className="text-base font-extrabold text-white">{client.nome}</div>
                <div className="mt-1 flex items-center gap-3 text-xs text-emerald-200/80">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-orange-400" />
                    {client.endereco}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-orange-400" />
                    {client.telFormatted}
                  </span>
                </div>
              </div>

              <a
                href={buildWhatsAppUrl(
                  client.telDigits,
                  `Olá, equipe da ${client.nome}! Gostaria de agendar atendimento para meu pet.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-orange-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-orange-500"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Falar no WhatsApp</span>
              </a>
            </div>
          </footer>
        </>
      )}

      <DemoAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLogin={(s) => {
          setSession(s);
          setActiveView('portal');
        }}
        businessName={client.nome}
        clientLabel="Tutor"
        adminLabel="Admin Vet"
        theme="orange"
      />
    </div>
  );
}
