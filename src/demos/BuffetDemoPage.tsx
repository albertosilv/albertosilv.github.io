import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  FileSignature,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  QrCode,
  Users,
  X,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoAuthModal, type DemoSession } from './DemoAuthModal';
import { DemoPortalLayout } from './DemoPortalLayout';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import {
  type DemoNotification,
  DemoRoleBar,
  DemoToast,
  type QuickRoleView,
} from './DemoRoleBar';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface BuffetDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const EVENT_TYPES = [
  { id: 'casamento', label: 'Casamento', basePerGuest: 145 },
  { id: '15anos', label: 'Debutante / 15 Anos', basePerGuest: 130 },
  { id: 'formatura', label: 'Formatura', basePerGuest: 120 },
  { id: 'corporativo', label: 'Corporativo', basePerGuest: 95 },
  { id: 'aniversario', label: 'Bodas & Aniversário', basePerGuest: 110 },
];

const ADDONS = [
  { id: 'buffet', label: 'Gastronomia & Jantar Completo', price: 0, perGuest: 45, defaultOn: true },
  { id: 'openbar', label: 'Open Bar de Drinks Autorais', price: 0, perGuest: 32, defaultOn: false },
  { id: 'decoracao', label: 'Projeto de Decoração Floral', price: 3200, perGuest: 0, defaultOn: true },
  { id: 'som', label: 'DJ, Som e Iluminação Cênica', price: 1800, perGuest: 0, defaultOn: false },
  { id: 'cerimonial', label: 'Assessoria e Cerimonial', price: 1600, perGuest: 0, defaultOn: false },
  { id: 'doces', label: 'Mesa de Doces Finos e Bolo', price: 0, perGuest: 18, defaultOn: false },
];

const GALLERY_ITEMS = [
  {
    id: 'g1',
    category: 'Salão Principal',
    title: 'Salão Climatizado para até 500 convidados',
    img: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=80',
    featured: true,
  },
  {
    id: 'g2',
    category: 'Decoração',
    title: 'Mesa posta e arranjos florais sob medida',
    img: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=80',
    featured: false,
  },
  {
    id: 'g3',
    category: 'Gastronomia',
    title: 'Cardápio autoral com entradas, jantar e sobremesas',
    img: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80',
    featured: false,
  },
  {
    id: 'g4',
    category: 'Área Externa',
    title: 'Jardim iluminado para cerimônia ao pôr do sol',
    img: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80',
    featured: false,
  },
  {
    id: 'g5',
    category: 'Gastronomia',
    title: 'Estação de drinks autorais e open bar completo',
    img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80',
    featured: false,
  },
];

const PACKAGES = [
  {
    roman: 'I',
    name: 'Essencial',
    tag: 'Aniversários e eventos corporativos',
    addonIds: ['buffet'],
    features: [
      'Locação do salão climatizado por 5 horas',
      'Buffet completo com entradas e prato principal',
      'Equipe de garçons, copeiros e segurança',
      'Estacionamento privativo para convidados',
    ],
  },
  {
    roman: 'II',
    name: 'Atelier Premium',
    tag: 'Mais escolhido para casamentos e 15 anos',
    addonIds: ['buffet', 'decoracao', 'som', 'doces'],
    features: [
      'Exclusividade do salão + jardim por 6 horas',
      'Gastronomia completa + mesa de doces finos',
      'Decoração floral personalizada em projeto 3D',
      'DJ, som profissional e gerador próprio',
      'Degustação guiada para até 4 pessoas',
    ],
  },
  {
    roman: 'III',
    name: 'Grand All-Inclusive',
    tag: 'Experiência completa sem preocupações',
    addonIds: ['buffet', 'openbar', 'decoracao', 'som', 'cerimonial', 'doces'],
    features: [
      'Tudo do Atelier Premium incluso',
      'Open Bar completo com bartenders exclusivos',
      'Equipe de cerimonial do início ao pós-festa',
      'Suíte climatizada para noivos ou debutante',
    ],
  },
];

const FAQS = [
  {
    q: 'É possível agendar uma visita e degustação antes de fechar?',
    a: 'Sim. Recebemos visitas presenciais de terça a sábado com horário agendado para apresentar cada ambiente e oferecer degustação guiada.',
  },
  {
    q: 'O espaço possui gerador de energia e estacionamento?',
    a: 'Sim, contamos com gerador próprio de acionamento automático, climatização integral e estacionamento amplo.',
  },
  {
    q: 'Como funciona a reserva da data e o pagamento?',
    a: 'A data é reservada com sinal de 20% em contrato e o restante pode ser parcelado até 15 dias antes do evento.',
  },
];

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

export function BuffetDemoPage({ params, onNavigate }: BuffetDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Maison Campina Buffet & Eventos',
    bairro: 'Alto Branco',
    nota: '4.8',
    aval: '407',
    tel: '83987108207',
    endereco: 'Alto Branco, Campina Grande - PB',
  });

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [eventType, setEventType] = useState(EVENT_TYPES[0].id);
  const [guests, setGuests] = useState(150);
  const [eventDate, setEventDate] = useState('');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(
    ADDONS.filter((a) => a.defaultOn).map((a) => a.id),
  );
  const [hostName, setHostName] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [lightboxImg, setLightboxImg] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // MeEventos-style Portal (RSVP, Digital Contract, Date Availability, Admin Approval) — Persisted
  const BUFFET_STORAGE_KEY = 'demo-buffet-meeventos-v1';
  const INITIAL_BOOKED_DATES = ['20/12/2026', '27/12/2026', '10/01/2027'];
  const INITIAL_GUESTS = [
    { id: 'g1', name: 'Fernanda & Marcelo Alves', confirmed: true },
    { id: 'g2', name: 'Patrícia Medeiros (Família - 3)', confirmed: true },
    { id: 'g3', name: 'Dr. Roberto Nóbrega', confirmed: false },
  ];
  const INITIAL_QUOTES = [
    { id: 'ORC-201', host: 'Juliana & Mateus', event: 'Casamento', date: '17/01/2027', guests: 180, total: 'R$ 34.200', status: 'Pendente' as 'Pendente' | 'Aprovado' },
    { id: 'ORC-202', host: 'Família Cavalcante', event: 'Debutante / 15 Anos', date: '24/01/2027', guests: 140, total: 'R$ 26.800', status: 'Pendente' as 'Pendente' | 'Aprovado' },
  ];

  const savedBuffet = (() => {
    try {
      const raw = window.localStorage.getItem(BUFFET_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  })();

  const [session, setSession] = useState<DemoSession | null>(null);
  const [activeView, setActiveView] = useState<'public' | 'portal'>('public');
  const [adminTab, setAdminTab] = useState<'orcamentos' | 'agenda'>('orcamentos');
  const [clientTab, setClientTab] = useState<'rsvp' | 'contrato'>('rsvp');
  const [newManualDate, setNewManualDate] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [bookedDates, setBookedDates] = useState<string[]>(
    () => (savedBuffet?.bookedDates as string[] | undefined) ?? INITIAL_BOOKED_DATES,
  );
  const [contractSigned, setContractSigned] = useState<boolean>(
    () => (savedBuffet?.contractSigned as boolean | undefined) ?? false,
  );
  const [guestList, setGuestList] = useState(
    () => (savedBuffet?.guestList as typeof INITIAL_GUESTS | undefined) ?? INITIAL_GUESTS,
  );
  const [newGuestName, setNewGuestName] = useState('');
  const [pendingQuotes, setPendingQuotes] = useState(
    () => (savedBuffet?.pendingQuotes as typeof INITIAL_QUOTES | undefined) ?? INITIAL_QUOTES,
  );
  const [notifications, setNotifications] = useState<DemoNotification[]>(
    () => (savedBuffet?.notifications as DemoNotification[] | undefined) ?? [],
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        BUFFET_STORAGE_KEY,
        JSON.stringify({ bookedDates, contractSigned, guestList, pendingQuotes, notifications }),
      );
    } catch {
      // ignore
    }
  }, [bookedDates, contractSigned, guestList, pendingQuotes, notifications]);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  }

  function pushNotification(targetRole: 'client' | 'admin', title: string, body: string) {
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [
      { id: `bn-${Date.now()}-${Math.random()}`, targetRole, title, body, time, read: false },
      ...prev,
    ]);
  }

  function resetDemo() {
    window.localStorage.removeItem(BUFFET_STORAGE_KEY);
    setBookedDates(INITIAL_BOOKED_DATES);
    setContractSigned(false);
    setGuestList(INITIAL_GUESTS);
    setPendingQuotes(INITIAL_QUOTES);
    setNotifications([]);
    notify('Dados do Buffet restaurados para o estado inicial.');
  }

  function handleQuickRole(view: QuickRoleView) {
    if (view === 'public') {
      setActiveView('public');
      return;
    }
    setSession({
      role: view,
      name: view === 'admin' ? `Gestão · ${client.nome}` : 'Anfitrião · Casamento 2027',
      email: view === 'admin' ? 'gestao@demo.com' : 'anfitriao@demo.com',
    });
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function addGuest(e: React.FormEvent) {
    e.preventDefault();
    if (!newGuestName.trim()) return;
    setGuestList((prev) => [{ id: `g-${Date.now()}`, name: newGuestName.trim(), confirmed: true }, ...prev]);
    setNewGuestName('');
    notify('Convidado adicionado à lista RSVP!');
  }

  function removeGuest(id: string) {
    if (!window.confirm('Remover este convidado da lista RSVP?')) return;
    setGuestList((prev) => prev.filter((g) => g.id !== id));
    notify('Convidado removido da lista.');
  }

  function approveQuote(id: string, date: string) {
    setPendingQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status: 'Aprovado' } : q)));
    if (!bookedDates.includes(date)) {
      setBookedDates((prev) => [...prev, date]);
    }
    pushNotification('client', `Orçamento ${id} aprovado!`, `Sua data ${date} foi reservada na agenda do salão.`);
    notify(`Orçamento ${id} aprovado e data ${date} travada no calendário!`);
  }

  function submitSimulatedQuoteToSystem() {
    if (bookedDates.includes(formattedDate)) {
      notify(`Atenção: a data ${formattedDate} já está reservada! Escolha outra data.`);
      return;
    }
    const id = `ORC-${Math.floor(210 + Math.random() * 780)}`;
    setPendingQuotes((prev) => [
      {
        id,
        host: hostName.trim() || 'Novo Anfitrião (Site)',
        event: selectedEventObj.label,
        date: formattedDate,
        guests,
        total: formatBRL(estimate.min),
        status: 'Pendente',
      },
      ...prev,
    ]);
    pushNotification('admin', `Novo orçamento ${id}`, `${hostName.trim() || 'Visitante'} · ${selectedEventObj.label} (${guests} conv.)`);
    notify(`Orçamento ${id} enviado para a fila do Painel Gestão do Buffet!`);
  }

  const selectedEventObj = EVENT_TYPES.find((e) => e.id === eventType) ?? EVENT_TYPES[0];

  const estimate = useMemo(() => {
    let total = selectedEventObj.basePerGuest * guests;
    for (const addon of ADDONS) {
      if (selectedAddons.includes(addon.id)) {
        total += addon.price + addon.perGuest * guests;
      }
    }
    const min = Math.round((total * 0.92) / 100) * 100;
    const max = Math.round((total * 1.08) / 100) * 100;
    return { total, min, max, perGuest: Math.round(total / guests) };
  }, [selectedEventObj, guests, selectedAddons]);

  function toggleAddon(id: string) {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function applyPackage(addonIds: string[]) {
    setSelectedAddons(addonIds);
    setStep(3);
    scrollToSection('simulador');
  }

  const addonNames = ADDONS.filter((a) => selectedAddons.includes(a.id))
    .map((a) => a.label)
    .join(', ');

  const formattedDate = eventDate ? eventDate.split('-').reverse().join('/') : 'A definir';

  const whatsappProposalMessage = `Olá, equipe da ${client.nome}! Tudo bem?\n\nSimulei um orçamento pelo site:\n• Anfitrião: ${hostName || 'Interessado(a)'}\n• Evento: ${selectedEventObj.label}\n• Convidados: ${guests} pessoas\n• Data prevista: ${formattedDate}\n• Itens selecionados: ${addonNames || 'Locação do espaço'}\n• Faixa estimada: ${formatBRL(estimate.min)} a ${formatBRL(estimate.max)}\n\nGostaria de verificar a disponibilidade dessa data e agendar uma visita!`;

  const whatsappDirectUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá, equipe da ${client.nome}! Vi o site de vocês e gostaria de agendar uma visita para conhecer o espaço.`,
  );

  const categories = ['Todos', 'Salão Principal', 'Decoração', 'Gastronomia', 'Área Externa'];
  const filteredGallery =
    activeCategory === 'Todos'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const serifStyle = { fontFamily: '"Playfair Display", Georgia, serif' };

  return (
    <div className="min-h-screen bg-[#F9F6F0] text-[#1C1917]">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      <DemoRoleBar
        currentView={activeView === 'portal' && session ? (session.role === 'admin' ? 'admin' : 'client') : 'public'}
        onSelectView={handleQuickRole}
        publicLabel="Site Público"
        clientLabel="Portal Anfitrião"
        adminLabel="Gestão Buffet"
        onReset={resetDemo}
        notifications={notifications}
        onNotificationClick={(n) => {
          setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
          handleQuickRole(n.targetRole);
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
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        businessName={client.nome}
        clientLabel="Anfitrião / Evento"
        adminLabel="Gestão do Buffet"
        theme="orange"
      />

      {/* LUXURY CENTERED SPLIT HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#E5DEC9] bg-[#F9F6F0]/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 md:grid md:h-20 md:grid-cols-3">
          {/* Left Nav */}
          <nav className="hidden items-center gap-7 text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-600 md:flex">
            <button type="button" onClick={() => scrollToSection('espacos')} className="transition hover:text-amber-800">
              O Espaço
            </button>
            <button type="button" onClick={() => scrollToSection('pacotes')} className="transition hover:text-amber-800">
              Pacotes
            </button>
          </nav>

          {/* Centered Brand Monogram (left-aligned & truncated cleanly on mobile) */}
          <div className="min-w-0 flex-1 text-left md:text-center">
            <div style={serifStyle} className="truncate text-base font-semibold tracking-wide text-stone-900 sm:text-xl">
              {client.nome}
            </div>
            <div className="hidden truncate text-[10px] uppercase tracking-[0.25em] text-amber-800 sm:block">
              {client.bairro} · {client.cidade}
            </div>
          </div>

          {/* Right Nav + CTA */}
          <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-5">
            <nav className="hidden items-center gap-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-600 md:flex">
              <button type="button" onClick={() => scrollToSection('simulador')} className="transition hover:text-amber-800">
                Orçamento
              </button>
              <button type="button" onClick={() => scrollToSection('duvidas')} className="transition hover:text-amber-800">
                Dúvidas
              </button>
            </nav>
            {session ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="whitespace-nowrap border border-amber-800 bg-amber-900 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white sm:px-3 sm:py-2"
                >
                  <span className="sm:hidden">
                    {activeView === 'portal' ? '← Site' : session.role === 'admin' ? 'Gestão' : 'Evento'}
                  </span>
                  <span className="hidden sm:inline">
                    {activeView === 'portal' ? '← Ver Site' : session.role === 'admin' ? 'Gestão' : 'Meu Evento'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="inline-flex shrink-0 items-center gap-1 border border-stone-400 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-800 sm:px-2.5 sm:py-2"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1 whitespace-nowrap border border-amber-800 bg-amber-900 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-amber-800 sm:px-3 sm:py-2"
              >
                <LogIn className="h-3 w-3 shrink-0" />
                <span>Portal</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Dedicated MeEventos Portal Screens with Sidebar Menu */}
      {session && activeView === 'portal' ? (
        session.role === 'admin' ? (
          <DemoPortalLayout
            badge="Gestão do Buffet (MeEventos)"
            title={session.name}
            subtitle="Funil de orçamentos e agenda de datas do salão"
            variant="warm"
            activeId={adminTab}
            onSelect={(id) => setAdminTab(id as typeof adminTab)}
            onBackToSite={() => setActiveView('public')}
            backLabel="← Ver Site Público"
            items={[
              { id: 'orcamentos', label: 'Orçamentos', icon: FileSignature, badge: pendingQuotes.length },
              { id: 'agenda', label: 'Agenda de Datas', icon: Calendar, badge: bookedDates.length },
            ]}
          >
            {adminTab === 'orcamentos' && (
              <div className="space-y-4">
                <div>
                  <h3 style={serifStyle} className="text-xl font-semibold text-stone-900">
                    Orçamentos Recebidos ({pendingQuotes.length})
                  </h3>
                  <p className="text-xs text-stone-500">
                    Ao aprovar um orçamento, a data é travada automaticamente na agenda do salão.
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {pendingQuotes.map((q) => (
                    <div key={q.id} className="rounded-xl border border-[#E5DEC9] bg-white p-5 shadow-xs">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-amber-800">{q.id} · {q.date}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            q.status === 'Aprovado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {q.status}
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-bold text-stone-900">
                        {q.host} — {q.event} ({q.guests} conv.)
                      </div>
                      <div className="mt-1 text-xs font-semibold text-stone-600">Valor estimado: {q.total}</div>
                      {q.status === 'Pendente' && (
                        <button
                          type="button"
                          onClick={() => approveQuote(q.id, q.date)}
                          className="mt-4 w-full rounded-sm bg-amber-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-800"
                        >
                          Aprovar Orçamento &amp; Travar Data no Calendário
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'agenda' && (
              <div className="space-y-4 rounded-xl border border-[#E5DEC9] bg-white p-5">
                <div>
                  <h3 style={serifStyle} className="text-xl font-semibold text-stone-900">
                    Agenda de Datas Reservadas ({bookedDates.length})
                  </h3>
                  <p className="text-xs text-stone-500">
                    Datas listadas aqui ficam bloqueadas contra novos orçamentos duplicados no simulador.
                  </p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const d = newManualDate.trim();
                    if (!d || bookedDates.includes(d)) return;
                    setBookedDates((prev) => [...prev, d]);
                    setNewManualDate('');
                    notify(`Data ${d} bloqueada na agenda!`);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={newManualDate}
                    onChange={(e) => setNewManualDate(e.target.value)}
                    placeholder="Bloquear nova data (ex: 31/01/2027)"
                    className="flex-1 rounded-sm border border-[#E5DEC9] px-3 py-2 text-xs outline-none focus:border-amber-800"
                  />
                  <button
                    type="submit"
                    className="rounded-sm bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
                  >
                    Bloquear Data
                  </button>
                </form>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {bookedDates.map((d) => (
                    <div
                      key={d}
                      className="flex items-center justify-between rounded-sm border border-[#E5DEC9] bg-[#F9F6F0] px-4 py-3 text-xs"
                    >
                      <span className="font-mono font-bold text-stone-900">{d}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setBookedDates((prev) => prev.filter((x) => x !== d));
                          notify(`Data ${d} liberada na agenda.`);
                        }}
                        className="text-[11px] font-semibold text-rose-700 hover:underline"
                      >
                        Liberar data
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </DemoPortalLayout>
        ) : (
          <DemoPortalLayout
            badge="Portal do Anfitrião"
            title={session.name}
            subtitle="Gerencie convidados (RSVP), contrato e parcelas"
            variant="warm"
            activeId={clientTab}
            onSelect={(id) => setClientTab(id as typeof clientTab)}
            onBackToSite={() => setActiveView('public')}
            backLabel="← Ver Site Público"
            items={[
              { id: 'rsvp', label: 'Lista de Convidados', icon: Users, badge: guestList.length },
              {
                id: 'contrato',
                label: 'Contrato & Parcelas',
                icon: FileSignature,
                badge: contractSigned ? '✓' : '!',
              },
            ]}
          >
            {clientTab === 'rsvp' && (
              <div className="rounded-xl border border-[#E5DEC9] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 style={serifStyle} className="text-xl font-semibold text-stone-900">
                      Lista de Convidados (RSVP)
                    </h3>
                    <p className="text-xs text-stone-500">
                      {guestList.filter((g) => g.confirmed).length} de {guestList.length} confirmados · Limite do pacote: 150
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800">
                    <QrCode className="h-3.5 w-3.5" /> Check-in QR ativo
                  </span>
                </div>

                <form onSubmit={addGuest} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    placeholder="Adicionar convidado ou família..."
                    className="flex-1 rounded-sm border border-[#E5DEC9] px-3 py-2.5 text-xs outline-none focus:border-amber-800"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-sm bg-amber-900 px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Adicionar
                  </button>
                </form>

                <div className="mt-4 space-y-2">
                  {guestList.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between gap-2 rounded-sm bg-[#F9F6F0] px-3.5 py-2.5 text-xs"
                    >
                      <span className="truncate font-medium text-stone-800">{g.name}</span>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setGuestList((prev) =>
                              prev.map((x) => (x.id === g.id ? { ...x, confirmed: !x.confirmed } : x)),
                            )
                          }
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            g.confirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {g.confirmed ? 'Confirmado ✓' : 'Aguardando'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeGuest(g.id)}
                          className="text-xs text-stone-400 hover:text-rose-600"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {clientTab === 'contrato' && (
              <div className="space-y-4 rounded-xl border border-[#E5DEC9] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 style={serifStyle} className="text-xl font-semibold text-stone-900">
                      Contrato #2026-088 &amp; Parcelas
                    </h3>
                    <p className="text-xs text-stone-500">Pacote Atelier Premium · 150 convidados · Salão Principal</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-sm border border-[#E5DEC9] px-3 py-1.5 text-xs font-semibold text-stone-700 hover:border-stone-900"
                  >
                    Imprimir Contrato
                  </button>
                </div>

                <div className="divide-y divide-[#EFE8D8] rounded-sm border border-[#E5DEC9] bg-[#F9F6F0] px-4 text-xs">
                  <div className="flex justify-between py-3">
                    <span>Sinal de Reserva (20%)</span>
                    <span className="font-bold text-emerald-700">R$ 6.840 · Pago ✓</span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span>Parcela 1/2 (15/01/2027)</span>
                    <span className="font-semibold text-stone-800">R$ 13.680 · A vencer</span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span>Parcela 2/2 (15 dias antes do evento)</span>
                    <span className="font-semibold text-stone-800">R$ 13.680 · Programada</span>
                  </div>
                </div>

                {contractSigned ? (
                  <div className="flex items-center gap-2 rounded-sm bg-emerald-50 p-3.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Contrato assinado digitalmente com validade jurídica ✓</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setContractSigned(true);
                      pushNotification('admin', 'Contrato assinado!', 'O anfitrião assinou eletronicamente o Contrato #2026-088.');
                      notify('Contrato assinado digitalmente com sucesso!');
                    }}
                    className="w-full rounded-sm bg-amber-900 py-3 text-xs font-semibold text-white hover:bg-amber-800"
                  >
                    Assinar Contrato Eletronicamente
                  </button>
                )}
              </div>
            )}
          </DemoPortalLayout>
        )
      ) : (
        <>
          {/* FULL-BLEED CINEMA FRAMED HERO */}
      <section className="relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-[#181411] px-4 py-20 text-center text-white">
        <img
          src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=80"
          alt="Salão de recepções iluminado"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-[#181411]" />

        {/* Gold editorial inner frame */}
        <div className="pointer-events-none absolute inset-4 border border-amber-200/20 sm:inset-8" />

        <div className="relative mx-auto max-w-3xl">
          <div className="inline-flex items-center gap-2 border-y border-amber-300/40 px-5 py-1.5 text-[11px] uppercase tracking-[0.25em] text-amber-200">
            <span>
              CASA DE RECEPÇÕES &amp; ALTA GASTRONOMIA · {client.bairro}
            </span>
          </div>

          <h1
            style={serifStyle}
            className="mt-7 text-4xl font-medium leading-[1.12] tracking-tight text-white sm:text-6xl"
          >
            Celebrações <em className="font-normal text-amber-200">inesquecíveis</em> em cada
            detalhe.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
            Arquitetura acolhedora, alta gastronomia própria e serviço impecável para casamentos,
            15 anos e formaturas em {client.cidade}.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('simulador')}
              className="inline-flex items-center gap-2.5 bg-amber-700 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-amber-600"
            >
              <Calendar className="h-4 w-4" />
              <span>Simular Meu Evento</span>
            </button>
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-white/35 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-white/10"
            >
              <span>Agendar Degustação</span>
            </a>
          </div>
        </div>
      </section>

      {/* HORIZONTAL 3-STEP CONCIERGE WIZARD (Completely distinct from other templates) */}
      <section id="simulador" className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-800">
            Atelier de Orçamentos
          </div>
          <h2 style={serifStyle} className="mt-2 text-3xl font-semibold text-stone-900 sm:text-4xl">
            Personalize sua celebração em 3 passos
          </h2>
        </div>

        {/* Stepper Tabs */}
        <div className="mt-10 grid grid-cols-3 border-b border-[#DFD6C3]">
          {[
            { num: 1 as const, title: '01 · Ocasião & Data' },
            { num: 2 as const, title: '02 · Serviços & Menu' },
            { num: 3 as const, title: '03 · Proposta Estimada' },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`border-b-2 pb-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.15em] transition sm:text-xs ${
                step === s.num
                  ? 'border-amber-800 text-amber-900'
                  : 'border-transparent text-stone-400 hover:text-stone-700'
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>

        <div className="mt-8 border border-[#E5DEC9] bg-white p-6 shadow-sm sm:p-10">
          {step === 1 && (
            <div className="space-y-8">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                  Qual ocasião vamos celebrar?
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {EVENT_TYPES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setEventType(t.id)}
                      className={`border px-5 py-2.5 text-xs font-medium tracking-wide transition ${
                        eventType === t.id
                          ? 'border-amber-800 bg-amber-900 text-white'
                          : 'border-stone-200 bg-[#F9F6F0] text-stone-700 hover:border-amber-700'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-8 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                      Número de Convidados
                    </span>
                    <span style={serifStyle} className="text-xl font-semibold text-amber-900">
                      {guests} pessoas
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={500}
                    step={10}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="mt-4 w-full accent-amber-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                    Data Prevista (Opcional)
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-3 w-full border border-stone-200 bg-[#F9F6F0] px-4 py-2.5 text-sm outline-none focus:border-amber-800"
                  />
                </div>
              </div>

              <div className="flex justify-end border-t border-stone-100 pt-6">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 bg-stone-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-amber-900"
                >
                  <span>Escolher Serviços</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                Selecione o que deseja incluir na sua festa
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {ADDONS.map((addon) => {
                  const active = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex items-start justify-between gap-3 border p-4 text-left transition ${
                        active
                          ? 'border-amber-800 bg-[#FAF5EB]'
                          : 'border-stone-200 bg-white hover:border-stone-400'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-medium text-stone-900">{addon.label}</div>
                        <div className="mt-1 text-xs text-stone-500">
                          {addon.perGuest > 0
                            ? `+ R$ ${addon.perGuest} por convidado`
                            : `+ ${formatBRL(addon.price)}`}
                        </div>
                      </div>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border ${
                          active
                            ? 'border-amber-800 bg-amber-800 text-white'
                            : 'border-stone-300'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                  Nome dos Noivos / Anfitrião
                </label>
                <input
                  type="text"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  placeholder="Ex: Clara & Henrique"
                  className="mt-2 w-full border border-stone-200 bg-[#F9F6F0] px-4 py-2.5 text-sm outline-none focus:border-amber-800"
                />
              </div>

              <div className="flex items-center justify-between border-t border-stone-100 pt-6">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold uppercase tracking-[0.15em] text-stone-500 hover:text-stone-900"
                >
                  ← Voltar
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 bg-amber-800 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-amber-900"
                >
                  <span>Ver Estimativa</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="border border-amber-200/80 bg-[#FAF6EE] p-6 text-center">
                <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-800">
                  Investimento Estimado para {selectedEventObj.label}
                </div>
                <div style={serifStyle} className="mt-2 text-3xl font-semibold text-stone-900 sm:text-4xl">
                  {formatBRL(estimate.min)} — {formatBRL(estimate.max)}
                </div>
                <div className="mt-1.5 text-xs text-stone-600">
                  {guests} convidados · Média de R$ {estimate.perGuest}/pessoa · Data: {formattedDate}
                </div>
              </div>

              <div className="text-xs leading-relaxed text-stone-600">
                <strong className="text-stone-900">Itens selecionados:</strong>{' '}
                {addonNames || 'Locação exclusiva do espaço'}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={submitSimulatedQuoteToSystem}
                  className="inline-flex flex-1 items-center justify-center gap-2 bg-amber-900 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-amber-800"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Protocolar no Sistema</span>
                </button>
                <a
                  href={buildWhatsAppUrl(client.telDigits, whatsappProposalMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 bg-emerald-700 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-emerald-800"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enviar no WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(whatsappProposalMessage);
                    setCopiedSummary(true);
                    setTimeout(() => setCopiedSummary(false), 2000);
                  }}
                  className="border border-stone-300 px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-stone-700 hover:border-stone-900"
                >
                  {copiedSummary ? 'Copiado!' : 'Copiar'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="block w-full text-center text-xs text-stone-500 underline underline-offset-4 hover:text-stone-900"
              >
                Alterar dados da simulação
              </button>
            </div>
          )}
        </div>
      </section>

      {/* EDITORIAL BENTO GALLERY */}
      <section id="espacos" className="border-y border-[#E5DEC9] bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-800">
                Galeria Editorial
              </div>
              <h2 style={serifStyle} className="mt-1 text-3xl font-semibold text-stone-900">
                Nossos Ambientes
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`border px-3.5 py-1.5 text-[11px] uppercase tracking-[0.15em] transition ${
                    activeCategory === cat
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-200 text-stone-600 hover:border-stone-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxImg(item)}
                className={`group relative overflow-hidden bg-stone-100 text-left ${
                  activeCategory === 'Todos' && idx === 0 ? 'sm:col-span-2 lg:row-span-2' : ''
                }`}
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className={`w-full object-cover transition duration-700 group-hover:scale-105 ${
                    activeCategory === 'Todos' && idx === 0 ? 'h-72 sm:h-full' : 'h-60'
                  }`}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-amber-300">
                    {item.category}
                  </div>
                  <div style={serifStyle} className="mt-1 text-lg font-medium">
                    {item.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PACKAGES WITH ROMAN NUMERALS */}
      <section id="pacotes" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-800">
            Coleções
          </div>
          <h2 style={serifStyle} className="mt-2 text-3xl font-semibold text-stone-900">
            Formatos de Recepção
          </h2>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.name}
              className="flex flex-col justify-between border border-[#DFD6C3] bg-white p-7"
            >
              <div>
                <div style={serifStyle} className="text-2xl italic text-amber-800">
                  {pkg.roman}
                </div>
                <h3 style={serifStyle} className="mt-2 text-2xl font-semibold text-stone-900">
                  {pkg.name}
                </h3>
                <p className="mt-1 text-xs text-stone-500">{pkg.tag}</p>

                <ul className="mt-6 space-y-3 border-t border-stone-100 pt-6 text-sm text-stone-700">
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => applyPackage(pkg.addonIds)}
                className="mt-8 w-full border border-stone-900 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-900 transition hover:bg-stone-900 hover:text-white"
              >
                Simular {pkg.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="duvidas" className="border-t border-[#E5DEC9] bg-white py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 style={serifStyle} className="text-center text-3xl font-semibold text-stone-900">
            Dúvidas Frequentes
          </h2>
          <div className="mt-8 divide-y divide-stone-200 border-y border-stone-200">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-medium text-stone-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-amber-800 transition ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="pb-5 text-sm leading-relaxed text-stone-600">{item.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#181411] py-12 text-stone-300">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <div style={serifStyle} className="text-xl font-semibold text-white">
              {client.nome}
            </div>
            <div className="mt-1.5 flex items-center justify-center gap-4 text-xs text-stone-400 sm:justify-start">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-amber-400" />
                {client.endereco}
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-amber-400" />
                {client.telFormatted}
              </span>
            </div>
          </div>

          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noreferrer"
            className="border border-amber-400/60 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200 transition hover:bg-amber-700 hover:text-white"
          >
            Agendar Visita Privada
          </a>
        </div>
      </footer>
        </>
      )}

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-w-3xl overflow-hidden bg-stone-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              className="absolute top-3 right-3 bg-black/60 p-2 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <img src={lightboxImg.img} alt={lightboxImg.title} className="max-h-[75vh] w-full object-cover" />
            <div className="p-5 text-white">
              <div className="text-[10px] uppercase tracking-[0.2em] text-amber-400">
                {lightboxImg.category}
              </div>
              <div style={serifStyle} className="mt-1 text-lg">
                {lightboxImg.title}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
