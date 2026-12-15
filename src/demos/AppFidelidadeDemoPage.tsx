import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Gift,
  Home,
  MessageCircle,
  QrCode,
  Scissors,
  Send,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { getDemoClient } from './demoUtils';
import { MobileAppShell, type PushToast } from './MobileAppShell';

interface AppFidelidadeDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type TabKey = 'home' | 'book' | 'loyalty' | 'chat' | 'profile';

interface Appointment {
  id: string;
  service: string;
  pro: string;
  date: string;
  time: string;
  price: number;
}

interface ChatMsg {
  id: number;
  sender: 'client' | 'shop';
  text: string;
  time: string;
}

const SERVICES = [
  { id: 'corte', name: 'Corte Degradê + Finalização', duration: '40 min', price: 55 },
  { id: 'barba', name: 'Barba Terapia + Toalha Quente', duration: '30 min', price: 45 },
  { id: 'combo', name: 'Combo Corte + Barba + Sobrancelha', duration: '65 min', price: 90 },
  { id: 'limpeza', name: 'Limpeza de Pele Express', duration: '35 min', price: 65 },
];

const PROS = [
  { id: 'rafael', name: 'Rafael Costa', role: 'Master Barber', rating: '5.0' },
  { id: 'diego', name: 'Diego Lima', role: 'Especialista Degradê', rating: '4.9' },
  { id: 'bruno', name: 'Bruno Alves', role: 'Visagismo & Barba', rating: '4.9' },
];

const DATES = ['Hoje', 'Amanhã', 'Qui, 17/12', 'Sex, 18/12'];
const TIMES = ['09:00', '10:30', '14:00', '15:30', '17:00', '18:30'];

const BOOKINGS_KEY = 'demo-app-fidelidade-bookings-v1';
const STAMPS_KEY = 'demo-app-fidelidade-stamps-v1';

export function AppFidelidadeDemoPage({ params, onNavigate }: AppFidelidadeDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Studio Prime Club',
    bairro: 'Mirante',
    cidade: 'Campina Grande - PB',
    nota: '5.0',
    aval: '410',
    tel: '83999957453',
    endereco: 'Mirante, Campina Grande - PB',
  });

  const [tab, setTab] = useState<TabKey>('home');
  const [pushToast, setPushToast] = useState<PushToast | null>(null);

  // Booking stepper
  const [selectedService, setSelectedService] = useState(SERVICES[0].id);
  const [selectedPro, setSelectedPro] = useState(PROS[0].id);
  const [selectedDate, setSelectedDate] = useState(DATES[0]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    try {
      const raw = window.localStorage.getItem(BOOKINGS_KEY);
      return raw ? (JSON.parse(raw) as Appointment[]) : [];
    } catch {
      return [];
    }
  });

  const [stamps, setStamps] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(STAMPS_KEY);
      return raw ? Number(raw) : 7;
    } catch {
      return 7;
    }
  });

  const EXTRA_FID_KEY = 'demo-app-fidelidade-extra-v1';
  const INITIAL_FID_CHAT: ChatMsg[] = [
    {
      id: 1,
      sender: 'shop',
      text: `Olá! Bem-vindo ao app da ${client.nome}. Precisa reagendar ou tirar alguma dúvida?`,
      time: '09:30',
    },
  ];
  const savedFidExtra = (() => {
    try {
      const raw = window.localStorage.getItem(EXTRA_FID_KEY);
      return raw ? (JSON.parse(raw) as { messages?: ChatMsg[]; ratingScore?: number }) : null;
    } catch {
      return null;
    }
  })();

  const [messages, setMessages] = useState<ChatMsg[]>(() => savedFidExtra?.messages ?? INITIAL_FID_CHAT);
  const [chatInput, setChatInput] = useState('');
  const [ratingScore, setRatingScore] = useState<number>(() => savedFidExtra?.ratingScore ?? 0);

  useEffect(() => {
    try {
      window.localStorage.setItem(EXTRA_FID_KEY, JSON.stringify({ messages, ratingScore }));
    } catch {
      // ignore
    }
  }, [messages, ratingScore]);

  function cancelAppointment(id: string) {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    triggerPush('Horário cancelado', 'A vaga foi liberada na agenda da equipe.');
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKINGS_KEY, JSON.stringify(appointments));
    } catch {
      // ignore
    }
  }, [appointments]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STAMPS_KEY, String(stamps));
    } catch {
      // ignore
    }
  }, [stamps]);

  function triggerPush(title: string, body: string) {
    setPushToast({ id: Date.now(), title, body, time: 'agora' });
  }

  useEffect(() => {
    if (!pushToast) return;
    const t = window.setTimeout(() => setPushToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [pushToast]);

  const bookedSlotsForSelection = new Set(
    appointments
      .filter((a) => a.date === selectedDate && a.pro === PROS.find((p) => p.id === selectedPro)?.name)
      .map((a) => a.time),
  );

  function confirmBooking() {
    if (!selectedTime) return;
    const srv = SERVICES.find((s) => s.id === selectedService)!;
    const pro = PROS.find((p) => p.id === selectedPro)!;
    const newAppt: Appointment = {
      id: `AG-${Math.floor(1000 + Math.random() * 9000)}`,
      service: srv.name,
      pro: pro.name,
      date: selectedDate,
      time: selectedTime,
      price: srv.price,
    };
    setAppointments((prev) => [newAppt, ...prev]);
    setSelectedTime(null);
    setTab('home');
    triggerPush(
      `Agendamento confirmado ✓`,
      `${srv.name} com ${pro.name} · ${selectedDate} às ${newAppt.time}.`,
    );
  }

  function simulateCheckIn() {
    if (stamps >= 10) {
      setStamps(0);
      triggerPush('Recompensa resgatada! 🎁', 'Seu corte cortesia foi liberado no caixa!');
      return;
    }
    const next = stamps + 1;
    setStamps(next);
    if (next === 10) {
      triggerPush('Cartão completo! 🏆', 'Você completou 10 selos e ganhou 1 serviço grátis!');
    } else {
      triggerPush('+1 Selo de Fidelidade ✨', `Agora você tem ${next}/10 selos na ${client.nome}.`);
    }
  }

  function sendChat() {
    const text = chatInput.trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { id: Date.now(), sender: 'client', text, time: now }]);
    setChatInput('');
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'shop',
          text: 'Recebido! Nossa recepção já visualizou sua mensagem e vai responder em instantes.',
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 800);
  }

  const nextAppt = appointments[0];

  return (
    <MobileAppShell
      appName={client.nome}
      subtitle="App do cliente com agendamento em 3 toques, bloqueio automático de horários, cartão fidelidade com QR Code, chat interno e notificações push."
      badge="App Mobile · Fidelidade & Agenda"
      accentClass="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
      statusBarTheme="dark"
      highlights={[
        'Agendamento em 3 toques com bloqueio real de horários ocupados',
        'Cartão fidelidade interativo (simule check-in QR Code até liberar prêmio)',
        'Notificações push nativas de lembrete de horário e pontos',
        'Chat integrado com a recepção direto dentro do aplicativo',
      ]}
      pushToast={pushToast}
      onDismissPush={() => setPushToast(null)}
      onTriggerDemoPush={() =>
        triggerPush(
          `${client.nome} · Lembrete`,
          'Faltam 2 horas para o seu atendimento! Toque para confirmar presença.',
        )
      }
      onNavigate={onNavigate}
    >
      <div className="flex h-full flex-col bg-[#0B0D10] text-zinc-100">
        <div className="flex-1 overflow-y-auto pb-6">
          {tab === 'home' && (
            <div className="space-y-4 p-4">
              {/* Top bar */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-zinc-400">Olá, Cliente VIP</p>
                  <h2 className="text-base font-bold text-white">{client.nome}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerPush(
                        'Horário promocional 🔥',
                        'Hoje das 14h às 16h: Combo Corte + Barba com 15% OFF!',
                      )
                    }
                    className="relative rounded-full border border-zinc-800 bg-zinc-900 p-2 text-zinc-300"
                    aria-label="Notificações"
                  >
                    <Bell className="h-4 w-4" />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/servicos')}
                    className="rounded-full border border-zinc-800 bg-zinc-900 p-2 text-zinc-300 md:hidden"
                    aria-label="Voltar ao portfólio"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Member Card */}
              <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950 via-zinc-900 to-zinc-950 p-4 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <Crown className="h-3 w-3" />
                    Membro Fidelidade
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-300">
                    {stamps}/10 selos
                  </span>
                </div>
                <div className="mt-3 text-lg font-extrabold text-white">
                  {stamps >= 10 ? '1 Serviço Grátis Liberado!' : `Faltam ${10 - stamps} selos`}
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${(stamps / 10) * 100}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setTab('loyalty')}
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>Abrir cartão & QR Code →</span>
                </button>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTab('book')}
                  className="flex flex-col items-start gap-2 rounded-2xl bg-emerald-500 p-3.5 text-left text-zinc-950 shadow-md transition active:scale-95"
                >
                  <Calendar className="h-5 w-5" />
                  <div>
                    <div className="text-xs font-extrabold">Agendar Agora</div>
                    <div className="text-[10px] font-medium opacity-80">Em 3 toques</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('chat')}
                  className="flex flex-col items-start gap-2 rounded-2xl border border-zinc-800 bg-zinc-900 p-3.5 text-left text-white transition active:scale-95"
                >
                  <MessageCircle className="h-5 w-5 text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold">Falar no Chat</div>
                    <div className="text-[10px] text-zinc-400">Recepção online</div>
                  </div>
                </button>
              </div>

              {/* Next Appointment */}
              <div>
                <h3 className="text-xs font-bold tracking-wider text-zinc-400 uppercase">
                  Próximo Horário
                </h3>
                {nextAppt ? (
                  <div className="mt-2 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                        {nextAppt.id}
                      </span>
                      <span className="text-xs font-bold text-white">R$ {nextAppt.price}</span>
                    </div>
                    <div className="mt-2 text-sm font-bold text-white">{nextAppt.service}</div>
                    <div className="mt-1 flex items-center gap-3 text-[11px] text-zinc-400">
                      <span>{nextAppt.pro}</span>
                      <span>·</span>
                      <span>
                        {nextAppt.date} às {nextAppt.time}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-4 text-center">
                    <p className="text-xs text-zinc-400">Nenhum horário marcado ainda.</p>
                    <button
                      type="button"
                      onClick={() => setTab('book')}
                      className="mt-2 text-xs font-bold text-emerald-400"
                    >
                      Escolher horário disponível →
                    </button>
                  </div>
                )}
              </div>

              {/* Popular Services Preview */}
              <div>
                <h3 className="text-xs font-bold tracking-wider text-zinc-400 uppercase">
                  Serviços em Destaque
                </h3>
                <div className="mt-2 space-y-2">
                  {SERVICES.slice(0, 3).map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => {
                        setSelectedService(srv.id);
                        setTab('book');
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3 text-left transition hover:border-emerald-500/40"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{srv.name}</div>
                        <div className="mt-0.5 flex items-center gap-1 text-[10px] text-zinc-400">
                          <Clock className="h-3 w-3" />
                          <span>{srv.duration}</span>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-emerald-400">
                        R$ {srv.price}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'book' && (
            <div className="space-y-4 p-4">
              <div>
                <h2 className="text-base font-bold text-white">Agendamento em 3 toques</h2>
                <p className="text-xs text-zinc-400">Horários sincronizados em tempo real</p>
              </div>

              {/* Step 1: Service */}
              <div>
                <div className="text-[11px] font-bold text-emerald-400 uppercase">
                  1. Escolha o serviço
                </div>
                <div className="mt-2 space-y-2">
                  {SERVICES.map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => setSelectedService(srv.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs transition ${
                        selectedService === srv.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-white'
                          : 'border-zinc-800 bg-zinc-900/60 text-zinc-300'
                      }`}
                    >
                      <div>
                        <div className="font-bold">{srv.name}</div>
                        <div className="text-[10px] text-zinc-400">{srv.duration}</div>
                      </div>
                      <span className="font-extrabold text-emerald-400">R$ {srv.price}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Pro */}
              <div>
                <div className="text-[11px] font-bold text-emerald-400 uppercase">
                  2. Profissional
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {PROS.map((pro) => (
                    <button
                      key={pro.id}
                      type="button"
                      onClick={() => {
                        setSelectedPro(pro.id);
                        setSelectedTime(null);
                      }}
                      className={`rounded-xl border p-2.5 text-center transition ${
                        selectedPro === pro.id
                          ? 'border-emerald-500 bg-emerald-500/15 text-white'
                          : 'border-zinc-800 bg-zinc-900/60 text-zinc-300'
                      }`}
                    >
                      <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-emerald-400">
                        {pro.name.slice(0, 2)}
                      </div>
                      <div className="mt-1.5 truncate text-[11px] font-bold">
                        {pro.name.split(' ')[0]}
                      </div>
                      <div className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] text-amber-400">
                        <Star className="h-2.5 w-2.5 fill-amber-400" />
                        {pro.rating}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3: Date & Time */}
              <div>
                <div className="text-[11px] font-bold text-emerald-400 uppercase">
                  3. Data e horário
                </div>
                <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                  {DATES.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setSelectedDate(d);
                        setSelectedTime(null);
                      }}
                      className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        selectedDate === d
                          ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-300'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {TIMES.map((time) => {
                    const taken = bookedSlotsForSelection.has(time);
                    const active = selectedTime === time;
                    return (
                      <button
                        key={time}
                        type="button"
                        disabled={taken}
                        onClick={() => setSelectedTime(time)}
                        className={`rounded-xl border py-2 text-xs font-bold transition ${
                          taken
                            ? 'cursor-not-allowed border-zinc-800/50 bg-zinc-950 text-zinc-600 line-through'
                            : active
                              ? 'border-emerald-400 bg-emerald-500 text-zinc-950'
                              : 'border-zinc-800 bg-zinc-900 text-zinc-200 hover:border-zinc-600'
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={!selectedTime}
                onClick={confirmBooking}
                className="w-full rounded-xl bg-emerald-500 py-3.5 text-xs font-extrabold text-zinc-950 shadow-lg transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                {selectedTime
                  ? `Confirmar ${selectedDate} às ${selectedTime}`
                  : 'Selecione um horário acima'}
              </button>
            </div>
          )}

          {tab === 'loyalty' && (
            <div className="space-y-4 p-4">
              <div>
                <h2 className="text-base font-bold text-white">Cartão Fidelidade</h2>
                <p className="text-xs text-zinc-400">
                  Complete 10 check-ins e ganhe 1 serviço grátis
                </p>
              </div>

              {/* 10 Stamps Grid */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
                <div className="grid grid-cols-5 gap-2.5">
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const filled = idx < stamps;
                    return (
                      <div
                        key={idx}
                        className={`flex aspect-square items-center justify-center rounded-xl border text-xs font-bold transition ${
                          filled
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                            : 'border-zinc-800 bg-zinc-950 text-zinc-600'
                        }`}
                      >
                        {filled ? <Check className="h-4 w-4" /> : idx + 1}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-zinc-950 p-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Gift className="h-4 w-4 text-emerald-400" />
                    <span className="text-zinc-300">Prêmio: Corte ou Barba Grátis</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400">{stamps}/10</span>
                </div>
              </div>

              {/* QR Code Check-in Box */}
              <div className="rounded-2xl border border-emerald-500/30 bg-zinc-900 p-4 text-center">
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-2xl bg-white p-3 text-zinc-950">
                  <QrCode className="h-20 w-20" />
                </div>
                <div className="mt-3 text-xs font-bold text-white">QR Code do Cliente</div>
                <p className="mt-0.5 text-[11px] text-zinc-400">
                  Apresente na recepção para pontuar automaticamente
                </p>
                <button
                  type="button"
                  onClick={simulateCheckIn}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-3 text-xs font-extrabold text-zinc-950 active:scale-95"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {stamps >= 10
                      ? 'Resgatar Serviço Grátis 🎁'
                      : 'Simular Check-in (+1 Selo)'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {tab === 'chat' && (
            <div className="flex h-full flex-col p-4">
              <div className="border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <h2 className="text-sm font-bold text-white">Recepção · {client.nome}</h2>
                </div>
                <p className="text-[11px] text-zinc-400">Atendimento direto dentro do aplicativo</p>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto py-3">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.sender === 'client' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                        m.sender === 'client'
                          ? 'bg-emerald-500 font-medium text-zinc-950'
                          : 'border border-zinc-800 bg-zinc-900 text-zinc-100'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="mt-0.5 text-[10px] text-zinc-500">{m.time}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendChat()}
                  placeholder="Escreva sua mensagem..."
                  className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={sendChat}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <div className="space-y-4 p-4">
              <div className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-extrabold text-emerald-300">
                  VIP
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Cliente VIP</div>
                  <div className="text-xs text-zinc-400">{client.endereco}</div>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
                <div className="text-xs font-bold text-white">
                  Histórico de Agendamentos ({appointments.length})
                </div>
                {appointments.length === 0 ? (
                  <p className="mt-2 text-xs text-zinc-500">Nenhum agendamento realizado ainda.</p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {appointments.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between rounded-xl bg-zinc-950 p-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-white">{a.service}</div>
                          <div className="text-[10px] text-zinc-400">
                            {a.date} · {a.time} · {a.pro}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => cancelAppointment(a.id)}
                            className="rounded-lg border border-rose-500/40 px-2 py-1 text-[10px] font-semibold text-rose-400 hover:bg-rose-500/10"
                          >
                            Cancelar
                          </button>
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Post-service 5-star quick rating */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
                <div className="text-xs font-bold text-white">Avalie seu último atendimento</div>
                <div className="mt-2.5 flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setRatingScore(n);
                        triggerPush('Obrigado pela avaliação! ⭐', `Você avaliou a ${client.nome} com ${n}/5 estrelas.`);
                      }}
                      className="p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          n <= ratingScore ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
                        }`}
                      />
                    </button>
                  ))}
                  {ratingScore > 0 && (
                    <span className="ml-1 text-[11px] font-semibold text-emerald-400">
                      {ratingScore}/5 enviado ✓
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  window.localStorage.removeItem(BOOKINGS_KEY);
                  window.localStorage.removeItem(STAMPS_KEY);
                  window.localStorage.removeItem(EXTRA_FID_KEY);
                  setAppointments([]);
                  setStamps(7);
                  setMessages(INITIAL_FID_CHAT);
                  setRatingScore(0);
                  triggerPush('App restaurado', 'Agendamentos, selos e chat voltaram ao padrão inicial.');
                }}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 text-xs font-semibold text-zinc-400 hover:border-zinc-600 hover:text-white"
              >
                Resetar dados da demonstração
              </button>
            </div>
          )}
        </div>

        {/* Native Dark Bottom Tab Bar */}
        <nav className="z-20 grid shrink-0 grid-cols-5 border-t border-zinc-800 bg-zinc-950 px-1 py-2">
          {(
            [
              { key: 'home', label: 'Início', icon: Home },
              { key: 'book', label: 'Agendar', icon: Scissors },
              { key: 'loyalty', label: 'Fidelidade', icon: Award },
              { key: 'chat', label: 'Chat', icon: MessageCircle },
              { key: 'profile', label: 'Perfil', icon: User },
            ] as const
          ).map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold transition ${
                  active ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </MobileAppShell>
  );
}
