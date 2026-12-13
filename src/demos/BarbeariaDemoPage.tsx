import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  Clock,
  Crown,
  DollarSign,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Scissors,
  ShoppingBag,
  Star,
  User,
  Users,
  X,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoAuthModal, type DemoSession } from './DemoAuthModal';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface BarbeariaDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

interface BarberService {
  id: string;
  name: string;
  duration: number;
  price: number;
  tag: string;
}

const DEFAULT_SERVICES: BarberService[] = [
  { id: 'corte', name: 'Corte Degradê / Social', duration: 35, price: 45, tag: 'TOP' },
  { id: 'barba', name: 'Barba Terapia (Toalha Quente)', duration: 25, price: 35, tag: '' },
  { id: 'combo', name: 'Combo Corte + Barba', duration: 55, price: 70, tag: '-R$ 10' },
  { id: 'sobrancelha', name: 'Sobrancelha na Navalha', duration: 10, price: 15, tag: '' },
  { id: 'pigmentacao', name: 'Pigmentação / Disfarce', duration: 20, price: 30, tag: '' },
  { id: 'acabamento', name: 'Pezinho & Acabamento', duration: 15, price: 20, tag: '' },
];

const BARBERS = [
  { id: 'any', name: 'Qualquer disponível', role: 'Mais rápido' },
  { id: 'lucas', name: 'Lucas Ferreira', role: 'Degradê & Visagismo' },
  { id: 'matheus', name: 'Matheus Rocha', role: 'Barba Terapia' },
  { id: 'rafael', name: 'Rafael Lima', role: 'Clássico & Tesoura' },
];

const TIME_SLOTS = [
  { time: '09:00', busy: false },
  { time: '09:45', busy: true },
  { time: '10:30', busy: false },
  { time: '11:15', busy: false },
  { time: '14:00', busy: false },
  { time: '15:00', busy: true },
  { time: '16:00', busy: false },
  { time: '17:00', busy: false },
  { time: '18:00', busy: false },
  { time: '19:00', busy: false },
];

const PLANS = [
  {
    code: 'TIER 01',
    name: 'CLUBE CORTE',
    price: 99,
    featured: false,
    perks: ['Cortes ilimitados no mês', 'Prioridade na agenda', '10% off em produtos'],
  },
  {
    code: 'TIER 02 · MAIS ASSINADO',
    name: 'CLUBE CORTE + BARBA',
    price: 159,
    featured: true,
    perks: ['Corte e Barba ilimitados', 'Sobrancelha inclusa', '1ª bebida cortesia · 15% off produtos'],
  },
  {
    code: 'TIER 03 · BLACK',
    name: 'CLUBE VIP BLACK',
    price: 219,
    featured: false,
    perks: ['Tudo do Corte + Barba', 'Pigmentação e hidratação', '1 convidado com 50% off/mês'],
  },
];

const PRODUCTS = [
  { name: 'Pomada Efeito Matte', price: 48, desc: 'Fixação alta sem brilho.' },
  { name: 'Óleo para Barba', price: 42, desc: 'Hidratação e aroma amadeirado.' },
  { name: 'Balm Pós-Barba', price: 45, desc: 'Refrescância e proteção da pele.' },
];

type BookingStatus = 'pendente' | 'confirmado' | 'concluido' | 'cancelado';

interface SavedBooking {
  id: string;
  customer: string;
  services: string;
  barber: string;
  day: string;
  time: string;
  total: number;
  duration: number;
  status: BookingStatus;
}

const SEED_BOOKINGS: SavedBooking[] = [
  {
    id: 'seed-1',
    customer: 'Lucas Andrade',
    services: 'Combo Corte + Barba',
    barber: 'Lucas Ferreira',
    day: 'Hoje',
    time: '14:00',
    total: 70,
    duration: 55,
    status: 'confirmado',
  },
  {
    id: 'seed-2',
    customer: 'Pedro Henrique',
    services: 'Corte Degradê / Social',
    barber: 'Matheus Rocha',
    day: 'Hoje',
    time: '16:00',
    total: 45,
    duration: 35,
    status: 'pendente',
  },
  {
    id: 'seed-3',
    customer: 'Gabriel Costa',
    services: 'Barba Terapia (Toalha Quente) + Sobrancelha',
    barber: 'Rafael Lima',
    day: 'Hoje',
    time: '17:00',
    total: 50,
    duration: 35,
    status: 'concluido',
  },
];

const STORAGE_KEY = 'demo-barbearia-bookings-v2';

function getNextDays(): string[] {
  const fmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  const now = new Date();
  return Array.from({ length: 5 }, (_, idx) => {
    const d = new Date(now);
    d.setDate(now.getDate() + idx);
    return idx === 0 ? `Hoje (${fmt.format(d)})` : fmt.format(d);
  });
}

const STATUS_BADGE: Record<BookingStatus, string> = {
  pendente: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  confirmado: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  concluido: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  cancelado: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
};

export function BarbeariaDemoPage({ params, onNavigate }: BarbeariaDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Barber Club Catolé',
    bairro: 'Catolé',
    nota: '4.9',
    aval: '618',
    tel: '83991399084',
    endereco: 'Catolé, Campina Grande - PB',
  });

  const days = useMemo(getNextDays, []);
  const [services, setServices] = useState<BarberService[]>(DEFAULT_SERVICES);
  const [selectedServices, setSelectedServices] = useState<string[]>(['combo']);
  const [barberId, setBarberId] = useState('any');
  const [selectedDay, setSelectedDay] = useState(days[0]);
  const [selectedTime, setSelectedTime] = useState('10:30');
  const [customerName, setCustomerName] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [session, setSession] = useState<DemoSession | null>(null);
  const [activeView, setActiveView] = useState<'public' | 'portal'>('public');

  const [bookings, setBookings] = useState<SavedBooking[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedBooking[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return SEED_BOOKINGS;
    } catch {
      return SEED_BOOKINGS;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  function toggleService(id: string) {
    setSelectedServices((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  }

  const totals = useMemo(() => {
    const chosen = services.filter((s) => selectedServices.includes(s.id));
    return {
      count: chosen.length,
      names: chosen.map((s) => s.name).join(' + '),
      price: chosen.reduce((acc, s) => acc + s.price, 0),
      duration: chosen.reduce((acc, s) => acc + s.duration, 0),
    };
  }, [services, selectedServices]);

  const barberObj = BARBERS.find((b) => b.id === barberId) ?? BARBERS[0];

  const bookingMessage = `Fala, equipe da ${client.nome}! Agendei pelo site:\n\n• Cliente: ${customerName || session?.name || 'Não informado'}\n• Serviços: ${totals.names}\n• Barbeiro: ${barberObj.name}\n• Data/Hora: ${selectedDay} às ${selectedTime}\n• Total: R$ ${totals.price} (${totals.duration} min)\n\nPode confirmar?`;

  function handleSaveBooking() {
    const entry: SavedBooking = {
      id: `${Date.now()}`,
      customer: customerName.trim() || (session?.role === 'client' ? 'Lucas Andrade' : 'Cliente Site'),
      services: totals.names,
      barber: barberObj.name,
      day: selectedDay,
      time: selectedTime,
      total: totals.price,
      duration: totals.duration,
      status: 'pendente',
    };
    setBookings((prev) => [entry, ...prev]);
  }

  function updateBookingStatus(id: string, status: BookingStatus) {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  }

  function updateServicePrice(id: string, nextPrice: number) {
    if (Number.isNaN(nextPrice) || nextPrice < 0) return;
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, price: nextPrice } : s)));
  }

  function handleLogin(next: DemoSession) {
    setSession(next);
    setActiveView('portal');
  }

  function handleLogout() {
    setSession(null);
    setActiveView('public');
  }

  const adminStats = useMemo(() => {
    const active = bookings.filter((b) => b.status !== 'cancelado');
    return {
      total: bookings.length,
      revenue: active.reduce((acc, b) => acc + b.total, 0),
      confirmed: bookings.filter((b) => b.status === 'confirmado' || b.status === 'concluido').length,
      pending: bookings.filter((b) => b.status === 'pendente').length,
    };
  }, [bookings]);

  const displayFont = { fontFamily: '"Oswald", "Inter", sans-serif' };

  return (
    <div className="min-h-screen bg-[#09090B] pb-24 text-zinc-100">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* ARCHITECTURAL INDUSTRIAL TOP BAR */}
      <header className="sticky top-0 z-40 border-b border-zinc-800 bg-[#09090B]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center bg-yellow-500 text-zinc-950">
              <Scissors className="h-4 w-4" />
            </span>
            <button
              type="button"
              onClick={() => setActiveView('public')}
              style={displayFont}
              className="text-lg font-bold uppercase tracking-wider text-white"
            >
              {client.nome}
            </button>
          </div>

          {activeView === 'public' && (
            <div className="hidden items-center gap-6 font-mono-tech text-[11px] uppercase tracking-widest text-zinc-400 md:flex">
              <button type="button" onClick={() => scrollToSection('cardapio')} className="hover:text-yellow-400">
                01. Serviços
              </button>
              <button type="button" onClick={() => scrollToSection('clube')} className="hover:text-yellow-400">
                02. Clube Black
              </button>
              <button type="button" onClick={() => scrollToSection('produtos')} className="hover:text-yellow-400">
                03. Produtos
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="inline-flex items-center gap-1.5 border border-yellow-500/60 bg-yellow-500/10 px-3 py-1.5 font-mono-tech text-[11px] font-bold uppercase text-yellow-300 transition hover:bg-yellow-500 hover:text-zinc-950"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>
                    {activeView === 'portal'
                      ? 'Ver Site'
                      : session.role === 'admin'
                        ? 'Painel Admin'
                        : 'Minha Conta'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sair"
                  className="border border-zinc-700 p-1.5 text-zinc-400 hover:border-rose-500 hover:text-rose-400"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 border border-zinc-700 px-3 py-1.5 font-mono-tech text-[11px] font-bold uppercase text-zinc-200 transition hover:border-yellow-400 hover:text-yellow-400"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="bg-yellow-500 px-3.5 py-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-zinc-950 transition hover:bg-yellow-400"
              >
                Agendar ({totals.count})
              </button>
            )}
          </div>
        </div>
      </header>

      {/* AUTHENTICATED PORTAL VIEW (ADMIN OR CLIENT) */}
      {session && activeView === 'portal' ? (
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          {session.role === 'admin' ? (
            /* ================= ADMIN DASHBOARD ================= */
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
                <div>
                  <div className="font-mono-tech text-[11px] uppercase tracking-widest text-yellow-400">
                    PAINEL DO ADMINISTRADOR · {session.email}
                  </div>
                  <h1 style={displayFont} className="mt-1 text-3xl font-bold uppercase text-white">
                    Gestão {client.nome}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('public')}
                  className="border border-zinc-700 px-4 py-2 font-mono-tech text-xs uppercase text-zinc-300 hover:border-yellow-400"
                >
                  ← Voltar ao Site Público
                </button>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { icon: Calendar, label: 'Agendamentos', value: String(adminStats.total), sub: `${adminStats.pending} pendente(s)` },
                  { icon: DollarSign, label: 'Faturamento Previsto', value: `R$ ${adminStats.revenue}`, sub: 'Serviços ativos' },
                  { icon: BarChart3, label: 'Confirmados / Concluídos', value: String(adminStats.confirmed), sub: 'Taxa de comparecimento' },
                  { icon: Users, label: 'Assinantes Clube', value: '38', sub: 'Receita recorrente ativa' },
                ].map((k) => (
                  <div key={k.label} className="border border-zinc-800 bg-zinc-950 p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-zinc-400">
                        {k.label}
                      </span>
                      <k.icon className="h-4 w-4 text-yellow-400" />
                    </div>
                    <div className="mt-2 font-mono-tech text-2xl font-bold text-white">{k.value}</div>
                    <div className="mt-0.5 text-[11px] text-zinc-500">{k.sub}</div>
                  </div>
                ))}
              </div>

              {/* Live Bookings Management */}
              <div className="border border-zinc-800 bg-zinc-950 p-5">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <span className="font-mono-tech text-xs uppercase tracking-widest text-yellow-400">
                    Agenda ao Vivo ({bookings.length})
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    Novas reservas do site aparecem aqui na hora
                  </span>
                </div>

                <div className="mt-4 divide-y divide-zinc-800">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white">{b.customer}</span>
                          <span
                            className={`border px-2 py-0.5 font-mono-tech text-[10px] uppercase ${STATUS_BADGE[b.status]}`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-zinc-300">{b.services}</div>
                        <div className="mt-0.5 font-mono-tech text-[11px] text-zinc-500">
                          {b.day} · {b.time} · {b.barber} · R$ {b.total}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'confirmado')}
                          className="border border-sky-500/40 bg-sky-500/10 px-2.5 py-1.5 font-mono-tech text-[10px] font-bold uppercase text-sky-300 hover:bg-sky-500 hover:text-zinc-950"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'concluido')}
                          className="border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 font-mono-tech text-[10px] font-bold uppercase text-emerald-300 hover:bg-emerald-500 hover:text-zinc-950"
                        >
                          Concluir
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'cancelado')}
                          className="border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 font-mono-tech text-[10px] font-bold uppercase text-rose-300 hover:bg-rose-500 hover:text-white"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Price Editor */}
              <div className="border border-zinc-800 bg-zinc-950 p-5">
                <div className="font-mono-tech text-xs uppercase tracking-widest text-yellow-400">
                  Editor Rápido de Preços (reflete na hora no site)
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {services.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 border border-zinc-800 bg-black p-3"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-white">{s.name}</div>
                        <div className="font-mono-tech text-[10px] text-zinc-500">{s.duration} min</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-mono-tech text-xs text-zinc-500">R$</span>
                        <input
                          type="number"
                          value={s.price}
                          onChange={(e) => updateServicePrice(s.id, Number(e.target.value))}
                          className="w-16 border border-zinc-700 bg-zinc-900 px-2 py-1 text-right font-mono-tech text-xs font-bold text-yellow-400 outline-none focus:border-yellow-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* ================= CLIENT PORTAL ================= */
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
                <div>
                  <div className="font-mono-tech text-[11px] uppercase tracking-widest text-yellow-400">
                    ÁREA DO CLIENTE · {session.email}
                  </div>
                  <h1 style={displayFont} className="mt-1 text-3xl font-bold uppercase text-white">
                    Olá, Lucas Andrade
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('public');
                    setDrawerOpen(true);
                  }}
                  className="bg-yellow-500 px-5 py-2.5 font-mono-tech text-xs font-bold uppercase text-zinc-950 hover:bg-yellow-400"
                >
                  + Novo Agendamento
                </button>
              </div>

              {/* Loyalty + Club Status */}
              <div className="grid gap-5 md:grid-cols-2">
                <div className="border border-yellow-500/40 bg-gradient-to-br from-zinc-900 to-black p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] uppercase tracking-widest text-yellow-400">
                      ASSINATURA ATIVA
                    </span>
                    <Crown className="h-4 w-4 text-yellow-400" />
                  </div>
                  <div style={displayFont} className="mt-2 text-2xl font-bold uppercase text-white">
                    CLUBE CORTE + BARBA
                  </div>
                  <div className="mt-2 font-mono-tech text-xs text-zinc-400">
                    Próxima renovação: 05/01/2027 · Cortes ilimitados liberados
                  </div>
                </div>

                <div className="border border-zinc-800 bg-zinc-950 p-6">
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-zinc-400">
                    CARTÃO FIDELIDADE (7/10)
                  </div>
                  <div className="mt-3 grid grid-cols-10 gap-1.5">
                    {Array.from({ length: 10 }, (_, idx) => (
                      <div
                        key={idx}
                        className={`flex h-7 items-center justify-center border font-mono-tech text-[10px] font-bold ${
                          idx < 7
                            ? 'border-yellow-500 bg-yellow-500 text-zinc-950'
                            : 'border-zinc-800 text-zinc-600'
                        }`}
                      >
                        {idx < 7 ? '✓' : idx + 1}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 text-xs text-zinc-400">
                    Faltam apenas <strong className="text-yellow-400">3 visitas</strong> para ganhar
                    1 tratamento VIP cortesia.
                  </div>
                </div>
              </div>

              {/* Client Bookings */}
              <div className="border border-zinc-800 bg-zinc-950 p-5">
                <div className="font-mono-tech text-xs uppercase tracking-widest text-yellow-400">
                  Meus Agendamentos ({bookings.length})
                </div>
                <div className="mt-4 divide-y divide-zinc-800">
                  {bookings.map((b) => (
                    <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{b.services}</span>
                          <span
                            className={`border px-2 py-0.5 font-mono-tech text-[10px] uppercase ${STATUS_BADGE[b.status]}`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <div className="mt-1 font-mono-tech text-zinc-400">
                          {b.day} · {b.time} · {b.barber} · R$ {b.total}
                        </div>
                      </div>
                      {b.status !== 'cancelado' && b.status !== 'concluido' && (
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'cancelado')}
                          className="border border-zinc-700 px-3 py-1 font-mono-tech text-[10px] uppercase text-zinc-400 hover:border-rose-500 hover:text-rose-400"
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
        /* ================= PUBLIC STOREFRONT VIEW ================= */
        <>
          {/* BOLD MAGAZINE SPLIT HERO */}
          <section className="border-b border-zinc-800">
            <div className="mx-auto grid max-w-6xl lg:grid-cols-12">
              <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7 lg:border-r lg:border-zinc-800 lg:py-16">
                <div>
                  <div className="inline-flex items-center gap-2 border border-yellow-500/40 bg-yellow-500/10 px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-yellow-400">
                    <Star className="h-3 w-3 fill-yellow-400" />
                    <span>
                      {client.nota} GOOGLE ({client.aval} AVALIAÇÕES) · {client.bairro}
                    </span>
                  </div>

                  <h1
                    style={displayFont}
                    className="mt-6 text-5xl font-bold uppercase leading-[0.95] tracking-tight text-white sm:text-7xl"
                  >
                    ESTILO.
                    <br />
                    PRECISÃO.
                    <br />
                    <span className="text-yellow-400">ZERO FILA.</span>
                  </h1>

                  <p className="mt-6 max-w-md text-sm leading-relaxed text-zinc-400">
                    Monte seu atendimento direto no cardápio abaixo, acompanhe seus pontos na Área
                    do Cliente ou teste o Painel Admin no botão <strong>Entrar</strong>.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('cardapio')}
                    className="bg-white px-6 py-3.5 font-mono-tech text-xs font-bold uppercase tracking-wider text-zinc-950 transition hover:bg-yellow-400"
                  >
                    Escolher Serviços ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="border border-yellow-500/60 px-6 py-3.5 font-mono-tech text-xs font-bold uppercase tracking-wider text-yellow-300 transition hover:bg-yellow-500 hover:text-zinc-950"
                  >
                    Área Cliente / Admin
                  </button>
                </div>
              </div>

              <div className="relative min-h-[280px] overflow-hidden bg-zinc-900 lg:col-span-5">
                <img
                  src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1000&q=80"
                  alt="Barbearia moderna"
                  className="h-full w-full object-cover grayscale contrast-125"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#09090B]/40" />
                <div className="absolute right-4 bottom-4 left-4 border border-yellow-500/40 bg-black/80 p-4 backdrop-blur-sm">
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-yellow-400">
                    ENDEREÇO
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-white">{client.endereco}</div>
                  <div className="mt-0.5 font-mono-tech text-xs text-zinc-400">{client.telFormatted}</div>
                </div>
              </div>
            </div>
          </section>

          {/* CLASSIC DOTTED-LINE BARBER MENU */}
          <section id="cardapio" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800 pb-5">
              <div>
                <div className="font-mono-tech text-xs uppercase tracking-widest text-yellow-400">
                  01 // CARDÁPIO INTERATIVO
                </div>
                <h2 style={displayFont} className="mt-1 text-3xl font-bold uppercase text-white sm:text-4xl">
                  Toque nos serviços para montar seu horário
                </h2>
              </div>
              <span className="font-mono-tech text-xs text-zinc-400">
                {totals.count} selecionado(s) · {totals.duration} min
              </span>
            </div>

            <div className="mt-4 divide-y divide-zinc-800/80 border-b border-zinc-800">
              {services.map((svc) => {
                const active = selectedServices.includes(svc.id);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => toggleService(svc.id)}
                    className={`group flex w-full items-center justify-between gap-4 px-3 py-5 text-left transition ${
                      active ? 'bg-yellow-500/10' : 'hover:bg-zinc-900/70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center border transition ${
                          active
                            ? 'border-yellow-400 bg-yellow-400 text-zinc-950'
                            : 'border-zinc-700 text-zinc-500 group-hover:border-zinc-400'
                        }`}
                      >
                        {active ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold uppercase tracking-wide text-white sm:text-base">
                            {svc.name}
                          </span>
                          {svc.tag && (
                            <span className="bg-yellow-500/20 px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-yellow-300">
                              {svc.tag}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 font-mono-tech text-[11px] text-zinc-500">
                          Duração: {svc.duration} min
                        </div>
                      </div>
                    </div>

                    <div className="hidden flex-1 border-b border-dotted border-zinc-800 sm:block" />

                    <div className="font-mono-tech text-base font-bold text-yellow-400 sm:text-lg">
                      R$ {svc.price}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* BLACK CARD MEMBERSHIP CLUB */}
          <section id="clube" className="border-y border-zinc-800 bg-black py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="font-mono-tech text-xs uppercase tracking-widest text-yellow-400">
                02 // ASSINATURA RECORRENTE
              </div>
              <h2 style={displayFont} className="mt-1 text-3xl font-bold uppercase text-white sm:text-4xl">
                Black Card {client.nome}
              </h2>

              <div className="mt-8 grid gap-5 lg:grid-cols-3">
                {PLANS.map((plan) => (
                  <div
                    key={plan.name}
                    className={`flex flex-col justify-between border p-6 ${
                      plan.featured
                        ? 'border-yellow-500 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black'
                        : 'border-zinc-800 bg-zinc-950'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-[10px] uppercase tracking-widest text-yellow-400">
                          {plan.code}
                        </span>
                        <Crown className="h-4 w-4 text-yellow-400" />
                      </div>
                      <h3 style={displayFont} className="mt-3 text-2xl font-bold uppercase text-white">
                        {plan.name}
                      </h3>
                      <div className="mt-4 flex items-baseline gap-1 font-mono-tech">
                        <span className="text-3xl font-bold text-white">R$ {plan.price}</span>
                        <span className="text-xs text-zinc-500">/MÊS</span>
                      </div>
                      <ul className="mt-5 space-y-2 border-t border-zinc-800 pt-5 text-xs text-zinc-300">
                        {plan.perks.map((p) => (
                          <li key={p} className="flex items-center gap-2">
                            <Check className="h-3.5 w-3.5 text-yellow-400" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href={buildWhatsAppUrl(
                        client.telDigits,
                        `Fala ${client.nome}! Quero assinar o plano ${plan.name} (R$ ${plan.price}/mês).`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className={`mt-6 block py-3 text-center font-mono-tech text-xs font-bold uppercase tracking-wider transition ${
                        plan.featured
                          ? 'bg-yellow-500 text-zinc-950 hover:bg-yellow-400'
                          : 'border border-zinc-700 text-white hover:border-yellow-400 hover:text-yellow-400'
                      }`}
                    >
                      Assinar Agora
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* PRODUCTS */}
          <section id="produtos" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-yellow-400">
              <ShoppingBag className="h-4 w-4" />
              <span>03 // LOJA DA BARBEARIA</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {PRODUCTS.map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between gap-3 border border-zinc-800 bg-zinc-950 p-4"
                >
                  <div>
                    <div className="text-sm font-bold uppercase text-white">{p.name}</div>
                    <div className="text-xs text-zinc-500">{p.desc}</div>
                  </div>
                  <a
                    href={buildWhatsAppUrl(
                      client.telDigits,
                      `Olá ${client.nome}! Quero reservar ${p.name} (R$ ${p.price}).`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 border border-yellow-500/50 px-3 py-2 font-mono-tech text-xs font-bold text-yellow-400 hover:bg-yellow-500 hover:text-zinc-950"
                  >
                    R$ {p.price}
                  </a>
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-zinc-800 py-8 text-zinc-500">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 font-mono-tech text-xs sm:px-6">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-yellow-400" />
                {client.endereco}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-yellow-400" />
                {client.telFormatted}
              </span>
            </div>
          </footer>

          {/* STICKY BOTTOM APP DOCK */}
          <div className="fixed right-0 bottom-0 left-0 z-50 border-t border-yellow-500/40 bg-[#09090B]/95 px-4 py-3 backdrop-blur-md">
            <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="truncate text-xs font-bold uppercase text-white sm:text-sm">
                  {totals.names}
                </div>
                <div className="flex items-center gap-2 font-mono-tech text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-yellow-400" />
                    {totals.duration} min
                  </span>
                  <span>·</span>
                  <span className="font-bold text-yellow-400">R$ {totals.price}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex shrink-0 items-center gap-2 bg-yellow-500 px-5 py-2.5 font-mono-tech text-xs font-bold uppercase tracking-wider text-zinc-950 transition hover:bg-yellow-400"
              >
                <Calendar className="h-4 w-4" />
                <span>Escolher Horário →</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* SLIDE-OVER BOOKING DRAWER */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[70] flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-zinc-800 bg-[#0D0D10] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-yellow-400">
                    FINALIZAR RESERVA
                  </div>
                  <div style={displayFont} className="text-2xl font-bold uppercase text-white">
                    {client.nome}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="border border-zinc-700 p-2 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <label className="font-mono-tech text-[11px] uppercase tracking-wider text-zinc-400">
                  Barbeiro
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {BARBERS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBarberId(b.id)}
                      className={`flex items-center gap-2 border p-2.5 text-left text-xs ${
                        barberId === b.id
                          ? 'border-yellow-500 bg-yellow-500/10 text-white'
                          : 'border-zinc-800 text-zinc-400'
                      }`}
                    >
                      <User className="h-3.5 w-3.5 shrink-0 text-yellow-400" />
                      <span className="truncate font-semibold">{b.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-mono-tech text-[11px] uppercase tracking-wider text-zinc-400">
                  Dia
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {days.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDay(d)}
                      className={`px-3 py-1.5 font-mono-tech text-[11px] font-bold ${
                        selectedDay === d
                          ? 'bg-yellow-500 text-zinc-950'
                          : 'border border-zinc-800 text-zinc-300'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-mono-tech text-[11px] uppercase tracking-wider text-zinc-400">
                  Horário
                </label>
                <div className="mt-2 grid grid-cols-5 gap-1.5">
                  {TIME_SLOTS.map((s) => (
                    <button
                      key={s.time}
                      type="button"
                      disabled={s.busy}
                      onClick={() => setSelectedTime(s.time)}
                      className={`py-2 font-mono-tech text-xs font-bold ${
                        s.busy
                          ? 'cursor-not-allowed border border-zinc-900 text-zinc-700 line-through'
                          : selectedTime === s.time
                            ? 'bg-yellow-500 text-zinc-950'
                            : 'border border-zinc-800 text-zinc-200 hover:border-yellow-500/60'
                      }`}
                    >
                      {s.time}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-mono-tech text-[11px] uppercase tracking-wider text-zinc-400">
                  Seu Nome
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex: Lucas Andrade"
                  className="mt-2 w-full border border-zinc-800 bg-black px-3.5 py-2.5 text-sm text-white outline-none focus:border-yellow-500"
                />
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-zinc-800 pt-5">
              <div className="flex items-baseline justify-between font-mono-tech">
                <span className="text-xs text-zinc-400">TOTAL ({totals.duration} MIN)</span>
                <span className="text-2xl font-bold text-yellow-400">R$ {totals.price}</span>
              </div>
              <a
                href={buildWhatsAppUrl(client.telDigits, bookingMessage)}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  handleSaveBooking();
                  setDrawerOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 bg-yellow-500 py-3.5 font-mono-tech text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-yellow-400"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Confirmar no WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  handleSaveBooking();
                  setDrawerOpen(false);
                }}
                className="w-full border border-zinc-700 py-2.5 font-mono-tech text-[11px] uppercase text-zinc-300 hover:border-yellow-500"
              >
                Apenas registrar na agenda
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AUTH MODAL (Cliente / Admin) */}
      <DemoAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLogin={handleLogin}
        businessName={client.nome}
        clientLabel="Cliente"
        adminLabel="Admin (Dono)"
        theme="dark"
      />
    </div>
  );
}
