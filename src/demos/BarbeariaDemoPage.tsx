import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Crown,
  MapPin,
  MessageCircle,
  Phone,
  Scissors,
  ShoppingBag,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface BarbeariaDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const SERVICES = [
  { id: 'corte', name: 'Corte Degradê / Social', duration: 35, price: 45, tag: 'Mais pedido' },
  { id: 'barba', name: 'Barba Terapia (Toalha Quente)', duration: 25, price: 35, tag: 'Relax' },
  { id: 'combo', name: 'Combo Corte + Barba', duration: 55, price: 70, tag: 'Economize R$ 10' },
  { id: 'sobrancelha', name: 'Sobrancelha na Navalha', duration: 10, price: 15, tag: '' },
  { id: 'pigmentacao', name: 'Pigmentação / Disfarce', duration: 20, price: 30, tag: '' },
  { id: 'acabamento', name: 'Pezinho & Acabamento', duration: 15, price: 20, tag: '' },
];

const BARBERS = [
  { id: 'any', name: 'Qualquer disponível', role: 'Atendimento mais rápido' },
  { id: 'lucas', name: 'Lucas Ferreira', role: 'Especialista em Degradê & Visagismo' },
  { id: 'matheus', name: 'Matheus Rocha', role: 'Mestre em Barba Terapia' },
  { id: 'rafael', name: 'Rafael Lima', role: 'Cortes Clássicos e Tesoura' },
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
    name: 'Clube Corte',
    price: 99,
    highlight: false,
    perks: [
      'Cortes ilimitados durante o mês',
      'Agendamento prioritário pelo site',
      '10% off em produtos da barbearia',
      'Cancele quando quiser, sem fidelidade',
    ],
  },
  {
    name: 'Clube Corte + Barba',
    price: 159,
    highlight: true,
    perks: [
      'Corte e Barba Terapia ilimitados no mês',
      'Sobrancelha na navalha inclusa',
      '1ª bebida cortesia em toda visita',
      '15% off em pomadas, óleos e balms',
    ],
  },
  {
    name: 'Clube VIP Black',
    price: 219,
    highlight: false,
    perks: [
      'Tudo do Clube Corte + Barba',
      'Pigmentação e hidratação inclusas',
      '1 convidado com 50% off por mês',
      'Atendimento garantido nos fins de semana',
    ],
  },
];

const PRODUCTS = [
  { name: 'Pomada Modeladora Efeito Matte', price: 48, desc: 'Fixação alta sem brilho, fácil remoção.' },
  { name: 'Óleo Hidratante para Barba', price: 42, desc: 'Maciez imediata com aroma amadeirado.' },
  { name: 'Balm Pós-Barba Refrescante', price: 45, desc: 'Acalma a pele e evita irritações.' },
];

interface SavedBooking {
  id: string;
  services: string;
  barber: string;
  day: string;
  time: string;
  total: number;
  duration: number;
  customer: string;
}

const STORAGE_KEY = 'demo-barbearia-bookings';

function getNextDays(): string[] {
  const fmt = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });
  const now = new Date();
  return Array.from({ length: 5 }, (_, idx) => {
    const d = new Date(now);
    d.setDate(now.getDate() + idx);
    return idx === 0 ? `Hoje (${fmt.format(d)})` : fmt.format(d);
  });
}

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
  const [selectedServices, setSelectedServices] = useState<string[]>(['combo']);
  const [barberId, setBarberId] = useState('any');
  const [selectedDay, setSelectedDay] = useState(days[0]);
  const [selectedTime, setSelectedTime] = useState('10:30');
  const [customerName, setCustomerName] = useState('');
  const [bookings, setBookings] = useState<SavedBooking[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedBooking[]) : [];
    } catch {
      return [];
    }
  });
  const [justBooked, setJustBooked] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore storage errors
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
    const chosen = SERVICES.filter((s) => selectedServices.includes(s.id));
    return {
      names: chosen.map((s) => s.name).join(' + '),
      price: chosen.reduce((acc, s) => acc + s.price, 0),
      duration: chosen.reduce((acc, s) => acc + s.duration, 0),
    };
  }, [selectedServices]);

  const barberObj = BARBERS.find((b) => b.id === barberId) ?? BARBERS[0];

  const bookingMessage = `Fala, equipe da ${client.nome}! Agendei pelo site:\n\n• Cliente: ${customerName || 'Não informado'}\n• Serviços: ${totals.names}\n• Barbeiro: ${barberObj.name}\n• Data/Hora: ${selectedDay} às ${selectedTime}\n• Estimativa: R$ ${totals.price} (${totals.duration} min)\n\nPode confirmar meu horário?`;

  function handleSaveBooking() {
    const entry: SavedBooking = {
      id: `${Date.now()}`,
      services: totals.names,
      barber: barberObj.name,
      day: selectedDay,
      time: selectedTime,
      total: totals.price,
      duration: totals.duration,
      customer: customerName || 'Cliente',
    };
    setBookings((prev) => [entry, ...prev].slice(0, 5));
    setJustBooked(true);
    setTimeout(() => setJustBooked(false), 3000);
  }

  function removeBooking(id: string) {
    setBookings((prev) => prev.filter((b) => b.id !== id));
  }

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-zinc-100">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/90 bg-[#0B0B0E]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-zinc-950">
              <Scissors className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white sm:text-base">
                {client.nome}
              </div>
              <div className="text-[11px] text-zinc-400">{client.endereco}</div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-400 md:flex">
            <button type="button" onClick={() => scrollToSection('agendar')} className="hover:text-amber-400">Agendar</button>
            <button type="button" onClick={() => scrollToSection('clube')} className="hover:text-amber-400">Clube Mensal</button>
            <button type="button" onClick={() => scrollToSection('produtos')} className="hover:text-amber-400">Produtos</button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('agendar')}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 sm:text-sm"
          >
            <Calendar className="h-4 w-4" />
            <span>Agendar Horário</span>
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-zinc-800/80">
        <img
          src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1600&q=80"
          alt="Interior de barbearia moderna"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0E] via-[#0B0B0E]/75 to-transparent" />

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-300">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>
                {client.nota} no Google ({client.aval} avaliações) · {client.bairro}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.1]">
              Corte de precisão, barba terapia e zero fila de espera.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
              Agende seu horário na <strong>{client.nome}</strong> direto pelo site, escolha seu
              barbeiro favorito ou faça parte do nosso Clube de Assinatura ilimitado.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('agendar')}
                className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
              >
                <Scissors className="h-4 w-4" />
                <span>Reservar Horário Agora</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('clube')}
                className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/80 px-6 py-3 text-sm font-semibold text-white transition hover:border-amber-500/50"
              >
                <Crown className="h-4 w-4 text-amber-400" />
                <span>Ver Clube Mensal</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Booking App */}
      <section id="agendar" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Agendamento Direto
          </span>
          <h2 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
            Monte seu atendimento em segundos
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Selecione um ou mais serviços — o valor total e o tempo são calculados automaticamente.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:p-7 lg:col-span-7">
            {/* Services */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                1. Escolha os Serviços
              </label>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {SERVICES.map((svc) => {
                  const active = selectedServices.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleService(svc.id)}
                      className={`flex items-start justify-between gap-2 rounded-xl border p-3.5 text-left transition ${
                        active
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{svc.name}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-400">
                          <span>{svc.duration} min</span>
                          {svc.tag && (
                            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                              {svc.tag}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-amber-400">R$ {svc.price}</div>
                        <div
                          className={`mt-1 ml-auto flex h-4 w-4 items-center justify-center rounded border ${
                            active
                              ? 'border-amber-500 bg-amber-500 text-zinc-950'
                              : 'border-zinc-700'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Barber */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                2. Profissional
              </label>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {BARBERS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBarberId(b.id)}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                      barberId === b.id
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-amber-400">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{b.name}</div>
                      <div className="text-[11px] text-zinc-400">{b.role}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Day & Time */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  3. Dia
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {days.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDay(d)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        selectedDay === d
                          ? 'bg-amber-500 text-zinc-950'
                          : 'border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  4. Seu Nome
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex: Lucas Andrade"
                  className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                5. Horários Disponíveis
              </label>
              <div className="mt-2.5 grid grid-cols-5 gap-2">
                {TIME_SLOTS.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    disabled={s.busy}
                    onClick={() => setSelectedTime(s.time)}
                    className={`rounded-lg py-2 text-xs font-bold transition ${
                      s.busy
                        ? 'cursor-not-allowed border border-zinc-800/50 bg-zinc-900/40 text-zinc-600 line-through'
                        : selectedTime === s.time
                          ? 'bg-amber-500 text-zinc-950'
                          : 'border border-zinc-800 bg-zinc-950 text-zinc-200 hover:border-amber-500/60'
                    }`}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Ticket & Saved Bookings */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-zinc-900 to-zinc-950 p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Resumo do Horário
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  {totals.duration} min
                </span>
              </div>

              <div className="mt-5 flex items-baseline justify-between">
                <span className="text-xs text-zinc-400">Total estimado</span>
                <span className="text-3xl font-extrabold text-white">R$ {totals.price}</span>
              </div>

              <dl className="mt-5 space-y-2.5 border-t border-zinc-800 pt-4 text-xs sm:text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-400">Serviços</dt>
                  <dd className="text-right font-medium text-white">{totals.names}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-400">Barbeiro</dt>
                  <dd className="font-medium text-white">{barberObj.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-400">Data e Hora</dt>
                  <dd className="font-medium text-amber-300">
                    {selectedDay} · {selectedTime}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 space-y-2.5">
                <a
                  href={buildWhatsAppUrl(client.telDigits, bookingMessage)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={handleSaveBooking}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-400"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Confirmar no WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleSaveBooking}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-500/50"
                >
                  {justBooked ? 'Salvo em Meus Agendamentos!' : 'Salvar comprovante aqui'}
                </button>
              </div>
            </div>

            {bookings.length > 0 && (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Meus Agendamentos Salvos ({bookings.length})
                </div>
                <div className="mt-3 space-y-2.5">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-start justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-white">{b.services}</div>
                        <div className="mt-0.5 text-zinc-400">
                          {b.day} às {b.time} · {b.barber}
                        </div>
                        <div className="mt-0.5 font-semibold text-amber-400">
                          R$ {b.total} ({b.duration} min)
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBooking(b.id)}
                        aria-label="Remover agendamento"
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Subscription Club */}
      <section id="clube" className="border-y border-zinc-800/80 bg-zinc-950 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Assinatura Mensal
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
              Clube {client.nome}: cabelo e barba sempre na régua
            </h2>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  plan.highlight
                    ? 'border-amber-500 bg-zinc-900 shadow-xl shadow-amber-500/10'
                    : 'border-zinc-800 bg-zinc-900/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                    {plan.highlight && (
                      <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                        Mais assinado
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white">R$ {plan.price}</span>
                    <span className="text-xs text-zinc-400">/mês</span>
                  </div>

                  <ul className="mt-5 space-y-2.5 border-t border-zinc-800 pt-5 text-xs text-zinc-300 sm:text-sm">
                    {plan.perks.map((p) => (
                      <li key={p} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={buildWhatsAppUrl(
                    client.telDigits,
                    `Olá ${client.nome}! Quero saber como assinar o plano "${plan.name}" (R$ ${plan.price}/mês).`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-6 block w-full rounded-xl py-3 text-center text-sm font-bold transition ${
                    plan.highlight
                      ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                      : 'border border-zinc-700 bg-zinc-950 text-white hover:border-amber-500/60'
                  }`}
                >
                  Quero Assinar
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="produtos" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-amber-400" />
          <h2 className="text-xl font-bold text-white sm:text-2xl">Linha Própria &amp; Cuidados</h2>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {PRODUCTS.map((prod) => (
            <div
              key={prod.name}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5"
            >
              <div>
                <h3 className="text-sm font-bold text-white">{prod.name}</h3>
                <p className="mt-1.5 text-xs text-zinc-400">{prod.desc}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3.5">
                <span className="text-base font-extrabold text-amber-400">R$ {prod.price}</span>
                <a
                  href={buildWhatsAppUrl(
                    client.telDigits,
                    `Olá ${client.nome}! Quero reservar o produto "${prod.name}" (R$ ${prod.price}) para retirar no meu corte.`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-amber-500 hover:text-amber-300"
                >
                  Reservar
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 bg-black py-10 text-zinc-400">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="text-base font-bold text-white">{client.nome}</div>
            <div className="mt-1 flex items-center gap-1.5 text-xs">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              <span>{client.endereco}</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs">
              <Phone className="h-3.5 w-3.5 text-amber-400" />
              <span>{client.telFormatted}</span>
            </div>
          </div>

          <a
            href={buildWhatsAppUrl(
              client.telDigits,
              `Fala, equipe da ${client.nome}! Quero agendar um horário.`,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-400"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chamar no WhatsApp</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
