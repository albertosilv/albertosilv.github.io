import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bath,
  BedDouble,
  Building,
  Calculator,
  Calendar,
  Car,
  CheckCircle2,
  Compass,
  FileSignature,
  GripVertical,
  Heart,
  Kanban,
  LogIn,
  LogOut,
  MapPin,
  Maximize2,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Trash2,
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
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface ImobiliariaDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type Purpose = 'Todos' | 'Comprar' | 'Lançamento' | 'Alugar';
type CrmStage = 'Novo Lead' | 'Visita Agendada' | 'Proposta' | 'Fechado';

interface PropertyItem {
  id: string;
  title: string;
  neighborhood: string;
  purpose: Exclude<Purpose, 'Todos'>;
  type: 'Apartamento' | 'Casa' | 'Cobertura' | 'Comercial';
  price: number;
  priceLabel: string;
  area: number;
  beds: number;
  baths: number;
  parking: number;
  tag: string;
  image: string;
  description: string;
  highlights: string[];
}

interface CrmDeal {
  id: string;
  clientName: string;
  propertyTitle: string;
  stage: CrmStage;
  detail: string;
  dateTime?: string;
}

const INITIAL_PROPERTIES: PropertyItem[] = [
  {
    id: 'reserva-mirante',
    title: 'Residencial Reserva do Mirante',
    neighborhood: 'Mirante',
    purpose: 'Lançamento',
    type: 'Apartamento',
    price: 680000,
    priceLabel: 'R$ 680.000',
    area: 112,
    beds: 3,
    baths: 3,
    parking: 2,
    tag: 'Obras 75%',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80',
    description:
      'Plantas amplas com varanda gourmet integrada, posição nascente e lazer completo no rooftop com vista panorâmica.',
    highlights: ['3 suítes', 'Piscina borda infinita', 'Coworking & Academia', 'Entrega Dez/2027'],
  },
  {
    id: 'casa-alto-branco',
    title: 'Casa Contemporânea em Condomínio',
    neighborhood: 'Alto Branco',
    purpose: 'Comprar',
    type: 'Casa',
    price: 1150000,
    priceLabel: 'R$ 1.150.000',
    area: 245,
    beds: 4,
    baths: 4,
    parking: 4,
    tag: 'Pronta para morar',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
    description:
      'Pé-direito duplo, área gourmet com piscina privativa aquecida, energia solar instalada e automação de iluminação.',
    highlights: ['4 suítes (1 master)', 'Energia solar 900kWh', 'Área gourmet completa', 'Segurança 24h'],
  },
  {
    id: 'studio-catole',
    title: 'Loft Moderno Mobiliado',
    neighborhood: 'Catolé',
    purpose: 'Alugar',
    type: 'Apartamento',
    price: 3400,
    priceLabel: 'R$ 3.400/mês',
    area: 58,
    beds: 2,
    baths: 2,
    parking: 1,
    tag: 'Mobiliado',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
    description:
      'A 3 minutos do shopping, móveis planejados de alto padrão, ar-condicionado nos quartos e fechadura eletrônica.',
    highlights: ['100% mobiliado', 'Condomínio incluso', 'Lavanderia compartilhada', 'Portaria remota'],
  },
  {
    id: 'prime-tower',
    title: 'Horizonte Prime Business',
    neighborhood: 'Centro / Prata',
    purpose: 'Lançamento',
    type: 'Comercial',
    price: 395000,
    priceLabel: 'R$ 395.000',
    area: 48,
    beds: 0,
    baths: 1,
    parking: 1,
    tag: 'Alta rentabilidade',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
    description:
      'Salas corporativas preparadas para clínicas e escritórios com auditório compartilhado, recepção e valet.',
    highlights: ['Auditório 80 lugares', 'Gerador full', 'Estacionamento rotativo', 'Tabela construtora'],
  },
];

const INITIAL_DEALS: CrmDeal[] = [
  { id: 'd0', clientName: 'Fernanda Lins', propertyTitle: 'Horizonte Prime Business', stage: 'Novo Lead', detail: 'Solicitou tabela de salas comerciais' },
  { id: 'd1', clientName: 'Mariana Costa', propertyTitle: 'Residencial Reserva do Mirante', stage: 'Visita Agendada', detail: 'Visita Amanhã às 10:00', dateTime: 'Amanhã 10:00' },
  { id: 'd2', clientName: 'Carlos Henrique', propertyTitle: 'Casa Contemporânea em Condomínio', stage: 'Proposta', detail: 'Proposta R$ 1.090.000 (Financiamento + FGTS)' },
  { id: 'd3', clientName: 'Rafael & Camila', propertyTitle: 'Loft Moderno Mobiliado', stage: 'Proposta', detail: 'Locação anual · Análise cadastral' },
  { id: 'd4', clientName: 'Dr. Bruno Medeiros', propertyTitle: 'Residencial Reserva do Mirante', stage: 'Fechado', detail: 'Unidade 1402 · Contrato assinado' },
];

const CRM_STAGES: CrmStage[] = ['Novo Lead', 'Visita Agendada', 'Proposta', 'Fechado'];
const VISIT_SLOTS = ['Amanhã 09:00', 'Amanhã 10:00', 'Amanhã 14:30', 'Qui 10:00', 'Qui 16:00', 'Sex 11:00'];
const INITIAL_WORK_STAGES = [
  { label: 'Fundações & Terraplanagem', pct: 100 },
  { label: 'Estrutura & Alvenaria', pct: 85 },
  { label: 'Acabamentos & Fachada', pct: 45 },
];
const INITIAL_IMOB_THREADS: ChatThread[] = [
  {
    id: 'it-1',
    contactName: 'André Vasconcelos',
    contactRole: 'Corretor · Vendas & Visitas',
    unreadByClient: 1,
    unreadByAdmin: 0,
    messages: [
      { id: 'im-1', sender: 'admin', author: 'André Vasconcelos', text: 'Olá! Posso enviar a simulação de financiamento ou agendar sua visita no decorado?', time: '10:05' },
    ],
  },
  {
    id: 'it-2',
    contactName: 'Engenharia · Obra Mirante',
    contactRole: 'Acompanhamento de Obra',
    unreadByClient: 0,
    unreadByAdmin: 0,
    messages: [
      { id: 'im-2', sender: 'admin', author: 'Engenharia', text: 'Relatório fotográfico de dezembro atualizado com 85% de estrutura concluída.', time: 'Ontem' },
    ],
  },
];
const STORAGE_KEY = 'demo-imobiliaria-crm-v2';

function formatBRL(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
}

export function ImobiliariaDemoPage({ params, onNavigate }: ImobiliariaDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Horizonte Imóveis',
    bairro: 'Mirante',
    cidade: 'Campina Grande - PB',
    nota: '4.9',
    aval: '310',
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
  const [adminTab, setAdminTab] = useState<'kanban' | 'imoveis' | 'obra' | 'chat'>('kanban');
  const [clientTab, setClientTab] = useState<'negociacoes' | 'chat'>('negociacoes');
  const [draggingDealId, setDraggingDealId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<CrmStage | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [threads, setThreads] = useState<ChatThread[]>(
    () => (saved?.threads as ChatThread[] | undefined) ?? INITIAL_IMOB_THREADS,
  );
  const [activeThreadId, setActiveThreadId] = useState(INITIAL_IMOB_THREADS[0].id);
  const [notifications, setNotifications] = useState<DemoNotification[]>(
    () => (saved?.notifications as DemoNotification[] | undefined) ?? [],
  );

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  }

  function pushNotification(targetRole: 'client' | 'admin', title: string, body: string) {
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [
      { id: `in-${Date.now()}-${Math.random()}`, targetRole, title, body, time, read: false },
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
      name: view === 'admin' ? `Gestor CRM · ${client.nome}` : 'Lucas Andrade (Comprador)',
      email: view === 'admin' ? 'crm@demo.com' : 'cliente@demo.com',
    });
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetDemo() {
    window.localStorage.removeItem(STORAGE_KEY);
    setProperties(INITIAL_PROPERTIES);
    setDeals(INITIAL_DEALS);
    setWorkStages(INITIAL_WORK_STAGES);
    setFavorites(['reserva-mirante', 'casa-alto-branco']);
    setThreads(INITIAL_IMOB_THREADS);
    setNotifications([]);
    notify('CRM, obras e vitrine restaurados para o estado inicial.');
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
    const target = threads.find((t) => t.id === threadId);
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
                  id: `im-${Date.now()}`,
                  sender: role,
                  author: role === 'admin' ? t.contactName : 'Lucas Andrade',
                  text,
                  time,
                },
              ],
            }
          : t,
      ),
    );
    pushNotification(
      role === 'admin' ? 'client' : 'admin',
      `Nova mensagem · ${target?.contactName ?? 'Chat'}`,
      text,
    );
    notify('Mensagem enviada no chat.');
  }

  function createChatThread(contactName: string, contactRole: string) {
    const existing = threads.find((t) => t.contactName === contactName);
    if (existing) {
      selectThread(existing.id);
      return;
    }
    const id = `it-${Date.now()}`;
    setThreads((prev) => [
      { id, contactName, contactRole, unreadByClient: 0, unreadByAdmin: 0, messages: [] },
      ...prev,
    ]);
    setActiveThreadId(id);
    notify(`Conversa iniciada com ${contactName}.`);
  }

  const [properties, setProperties] = useState<PropertyItem[]>(
    () => (saved?.properties as PropertyItem[] | undefined) ?? INITIAL_PROPERTIES,
  );
  const [deals, setDeals] = useState<CrmDeal[]>(
    () => (saved?.deals as CrmDeal[] | undefined) ?? INITIAL_DEALS,
  );
  const [workStages, setWorkStages] = useState(
    () => (saved?.workStages as typeof INITIAL_WORK_STAGES | undefined) ?? INITIAL_WORK_STAGES,
  );
  const [favorites, setFavorites] = useState<string[]>(
    () => (saved?.favorites as string[] | undefined) ?? ['reserva-mirante', 'casa-alto-branco'],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ properties, deals, workStages, favorites, threads, notifications }),
      );
    } catch {
      // ignore
    }
  }, [properties, deals, workStages, favorites, threads, notifications]);

  // Showcase filters
  const [purpose, setPurpose] = useState<Purpose>('Todos');
  const [minBeds, setMinBeds] = useState<number>(0);
  const [query, setQuery] = useState('');
  const [compareOpen, setCompareOpen] = useState(false);

  // Property modal + financing + visit/proposal
  const [selectedProperty, setSelectedProperty] = useState<PropertyItem | null>(null);
  const [modalTab, setModalTab] = useState<'detalhes' | 'visita' | 'proposta'>('detalhes');
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [years, setYears] = useState(30);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [proposalValue, setProposalValue] = useState('');
  const [proposalMode, setProposalMode] = useState<'Financiamento + FGTS' | 'À vista' | 'Direto Construtora'>('Financiamento + FGTS');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Admin new property quick form
  const [newPropTitle, setNewPropTitle] = useState('');
  const [newPropNeighborhood, setNewPropNeighborhood] = useState('Catolé');
  const [newPropPrice, setNewPropPrice] = useState('520000');

  // Public lead capture
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadSent, setLeadSent] = useState(false);

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      const purposeOk = purpose === 'Todos' || p.purpose === purpose;
      const bedsOk = minBeds === 0 || p.beds >= minBeds;
      const q = query.trim().toLowerCase();
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.neighborhood.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q);
      return purposeOk && bedsOk && qOk;
    });
  }, [properties, purpose, minBeds, query]);

  const bookedSlots = new Set(deals.map((d) => d.dateTime).filter(Boolean));
  const favoriteProps = properties.filter((p) => favorites.includes(p.id));

  function toggleFavorite(id: string) {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev,
    );
  }

  function calcMonthlyInstallment(price: number): number {
    const principal = price * (1 - downPaymentPct / 100);
    const monthlyRate = 0.0085;
    const n = years * 12;
    return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n));
  }

  function handleScheduleVisit() {
    if (!selectedProperty || !selectedSlot) return;
    if (!session) {
      setAuthOpen(true);
      return;
    }
    setDeals((prev) => [
      {
        id: `d-${Date.now()}`,
        clientName: session.name,
        propertyTitle: selectedProperty.title,
        stage: 'Visita Agendada',
        detail: `Visita confirmada: ${selectedSlot}`,
        dateTime: selectedSlot,
      },
      ...prev,
    ]);
    setActionMsg(`Visita confirmada para ${selectedSlot}! Já aparece no seu Portal e no CRM do corretor.`);
    setSelectedSlot(null);
  }

  function handleSendProposal(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProperty || !proposalValue.trim()) return;
    if (!session) {
      setAuthOpen(true);
      return;
    }
    setDeals((prev) => [
      {
        id: `d-${Date.now()}`,
        clientName: session.name,
        propertyTitle: selectedProperty.title,
        stage: 'Proposta',
        detail: `Proposta ${proposalValue} (${proposalMode})`,
      },
      ...prev,
    ]);
    setActionMsg(`Proposta enviada para análise da incorporadora/corretor!`);
    setProposalValue('');
  }

  function moveDealToStage(id: string, targetStage: CrmStage) {
    const existing = deals.find((d) => d.id === id);
    if (!existing || existing.stage === targetStage) return;
    setDeals((prev) =>
      prev.map((d) => (d.id === id ? { ...d, stage: targetStage } : d)),
    );
    pushNotification(
      'client',
      `Status atualizado · ${existing.propertyTitle}`,
      `Sua negociação foi movida para: ${targetStage}`,
    );
    notify(`Lead movido para "${targetStage}"!`);
  }

  function moveDealStage(id: string, delta: -1 | 1) {
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const idx = CRM_STAGES.indexOf(d.stage);
        const next = CRM_STAGES[Math.max(0, Math.min(CRM_STAGES.length - 1, idx + delta))];
        pushNotification('client', `Status atualizado · ${d.propertyTitle}`, `Sua negociação avançou para: ${next}`);
        return { ...d, stage: next };
      }),
    );
    notify(delta === 1 ? 'Lead avançado no funil!' : 'Lead retornado para etapa anterior.');
  }

  function deleteDeal(id: string) {
    if (!window.confirm('Remover este lead do funil CRM?')) return;
    setDeals((prev) => prev.filter((d) => d.id !== id));
    notify('Lead removido do CRM.');
  }

  function handleAddProperty(e: React.FormEvent) {
    e.preventDefault();
    if (!newPropTitle.trim()) return;
    const numPrice = Number(newPropPrice) || 500000;
    setProperties((prev) => [
      {
        id: `prop-${Date.now()}`,
        title: newPropTitle.trim(),
        neighborhood: newPropNeighborhood.trim() || client.bairro,
        purpose: 'Lançamento',
        type: 'Apartamento',
        price: numPrice,
        priceLabel: formatBRL(numPrice),
        area: 96,
        beds: 3,
        baths: 2,
        parking: 2,
        tag: 'Novo na vitrine',
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
        description: 'Imóvel recém-cadastrado diretamente pelo Painel do Corretor/Construtora.',
        highlights: ['3 quartos (1 suíte)', 'Varanda gourmet', 'Pronto para financiar'],
      },
      ...prev,
    ]);
    setNewPropTitle('');
    notify('Novo empreendimento publicado na vitrine ao vivo!');
  }

  function deleteProperty(id: string) {
    if (!window.confirm('Remover este imóvel da vitrine pública?')) return;
    setProperties((prev) => prev.filter((p) => p.id !== id));
    notify('Imóvel removido da vitrine.');
  }

  function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim()) return;
    setDeals((prev) => [
      {
        id: `d-${Date.now()}`,
        clientName: leadName.trim(),
        propertyTitle: 'Tabela Reserva do Mirante',
        stage: 'Novo Lead',
        detail: `WhatsApp: ${leadPhone.trim()}`,
      },
      ...prev,
    ]);
    setLeadSent(true);
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      <DemoRoleBar
        currentView={activeView === 'portal' && session ? (session.role === 'admin' ? 'admin' : 'client') : 'public'}
        onSelectView={handleQuickRole}
        publicLabel="Vitrine Pública"
        clientLabel="Portal Comprador"
        adminLabel="CRM Corretor"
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
        clientLabel="Comprador / Cliente"
        adminLabel="Corretor / Construtora"
        theme="orange"
      />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-initial sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C2593F] text-white sm:h-9 sm:w-9">
              <Building className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight text-zinc-950">{client.nome}</div>
              <div className="hidden truncate text-[10px] font-medium tracking-widest text-zinc-500 uppercase sm:block">
                Imobiliária &amp; Incorporadora
              </div>
            </div>
          </div>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-600 md:flex">
              <button type="button" onClick={() => scrollToSection('imob-vitrine')} className="hover:text-zinc-950">
                Imóveis
              </button>
              <button type="button" onClick={() => scrollToSection('imob-lancamento')} className="hover:text-zinc-950">
                Obra &amp; Tabela
              </button>
              <button type="button" onClick={() => setCompareOpen(true)} className="hover:text-[#C2593F]">
                Comparador ({favorites.length})
              </button>
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-zinc-200 px-2 py-1.5 text-[11px] font-semibold text-zinc-700 hover:border-[#C2593F] sm:px-2.5 sm:py-2 sm:text-xs"
              >
                <Heart className="h-3.5 w-3.5 shrink-0 fill-[#C2593F] text-[#C2593F]" />
                <span>{favorites.length}</span>
              </button>
            )}
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="whitespace-nowrap rounded-lg bg-zinc-950 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-zinc-800 sm:px-3 sm:py-2 sm:text-xs"
                >
                  <span className="sm:hidden">
                    {activeView === 'portal' ? '← Vitrine' : session.role === 'admin' ? 'CRM' : 'Portal'}
                  </span>
                  <span className="hidden sm:inline">
                    {activeView === 'portal'
                      ? '← Ver Vitrine Pública'
                      : session.role === 'admin'
                        ? 'Abrir CRM'
                        : 'Meu Portal'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-semibold text-zinc-700 sm:px-2.5 sm:py-2"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-zinc-950 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-zinc-800 sm:px-3.5 sm:py-2 sm:text-xs"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Entrar</span>
                <span className="hidden sm:inline">Entrar (Portal / CRM)</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Dedicated CRM / Portal Screen with Sidebar Menu */}
      {session && activeView === 'portal' ? (
        session.role === 'admin' ? (
          <DemoPortalLayout
            badge="CRM Imobiliário"
            title={session.name}
            subtitle="Gestão de leads, vitrine, obras e atendimento"
            variant="light"
            activeId={adminTab}
            onSelect={(id) => setAdminTab(id as typeof adminTab)}
            onBackToSite={() => setActiveView('public')}
            backLabel="← Ver Vitrine Pública"
            items={[
              { id: 'kanban', label: 'Funil Kanban', icon: Kanban, badge: deals.length },
              { id: 'imoveis', label: 'Imóveis da Vitrine', icon: Building, badge: properties.length },
              { id: 'obra', label: 'Obra & VGV', icon: BarChart3 },
              {
                id: 'chat',
                label: 'Chat Corretor',
                icon: MessageCircle,
                badge: threads.reduce((s, t) => s + t.unreadByAdmin, 0) || undefined,
              },
            ]}
          >
            {adminTab === 'kanban' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-950">Funil de Vendas (CRM Kanban)</h3>
                    <p className="text-xs text-zinc-500">
                      Arraste os cards entre as colunas para atualizar a etapa (ou use os botões no mobile).
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600">
                    <GripVertical className="h-3.5 w-3.5 text-[#C2593F]" />
                    <span>Drag &amp; Drop ativo</span>
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {CRM_STAGES.map((stage) => {
                    const stageDeals = deals.filter((d) => d.stage === stage);
                    const isOver = dragOverStage === stage;
                    const stageDot =
                      stage === 'Novo Lead'
                        ? 'bg-sky-500'
                        : stage === 'Visita Agendada'
                          ? 'bg-amber-500'
                          : stage === 'Proposta'
                            ? 'bg-violet-500'
                            : 'bg-emerald-500';
                    return (
                      <div
                        key={stage}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragOverStage !== stage) setDragOverStage(stage);
                        }}
                        onDragLeave={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                            setDragOverStage(null);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const droppedId = e.dataTransfer.getData('text/plain') || draggingDealId;
                          if (droppedId) moveDealToStage(droppedId, stage);
                          setDraggingDealId(null);
                          setDragOverStage(null);
                        }}
                        className={`flex min-h-[260px] flex-col rounded-2xl border p-3 transition-all ${
                          isOver
                            ? 'border-[#C2593F]/60 bg-[#C2593F]/[0.04] ring-2 ring-[#C2593F]/25'
                            : 'border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-zinc-900">
                          <span className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${stageDot}`} />
                            <span>{stage}</span>
                          </span>
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] tabular-nums text-zinc-600">
                            {stageDeals.length}
                          </span>
                        </div>
                        <div className="mt-3 flex-1 space-y-2.5">
                          {stageDeals.map((d) => {
                            const isDragging = draggingDealId === d.id;
                            return (
                              <div
                                key={d.id}
                                draggable
                                onDragStart={(e) => {
                                  setDraggingDealId(d.id);
                                  e.dataTransfer.setData('text/plain', d.id);
                                  e.dataTransfer.effectAllowed = 'move';
                                }}
                                onDragEnd={() => {
                                  setDraggingDealId(null);
                                  setDragOverStage(null);
                                }}
                                className={`group cursor-grab rounded-xl border bg-zinc-50/90 p-3 text-xs transition active:cursor-grabbing ${
                                  isDragging
                                    ? 'scale-[0.98] border-[#C2593F]/50 opacity-45 shadow-none'
                                    : 'border-zinc-200/80 hover:border-zinc-300 hover:bg-white hover:shadow-sm'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="truncate font-bold text-zinc-900">{d.clientName}</div>
                                    <div className="truncate text-[11px] font-medium text-[#C2593F]">
                                      {d.propertyTitle}
                                    </div>
                                  </div>
                                  <GripVertical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400 transition group-hover:text-zinc-600" />
                                </div>
                                <div className="mt-1.5 text-[11px] text-zinc-500">{d.detail}</div>
                                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t border-zinc-200/70 pt-2">
                                  <div className="flex items-center gap-2">
                                    {stage !== 'Novo Lead' && (
                                      <button
                                        type="button"
                                        onClick={() => moveDealStage(d.id, -1)}
                                        className="text-[10px] font-semibold text-zinc-500 hover:text-zinc-900"
                                      >
                                        ← Voltar
                                      </button>
                                    )}
                                    {stage !== 'Fechado' && (
                                      <button
                                        type="button"
                                        onClick={() => moveDealStage(d.id, 1)}
                                        className="inline-flex items-center gap-0.5 text-[10px] font-bold text-zinc-900 hover:text-[#C2593F]"
                                      >
                                        <span>Avançar</span>
                                        <ArrowRight className="h-3 w-3" />
                                      </button>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => deleteDeal(d.id)}
                                    className="text-[10px] text-zinc-400 hover:text-rose-600"
                                  >
                                    Excluir
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                          {isOver && (
                            <div className="rounded-xl border border-dashed border-[#C2593F]/60 bg-[#C2593F]/[0.06] py-3 text-center text-[11px] font-semibold text-[#C2593F]">
                              Soltar aqui
                            </div>
                          )}
                          {stageDeals.length === 0 && !isOver && (
                            <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-zinc-200 text-[11px] text-zinc-400">
                              Arraste um lead para cá
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {adminTab === 'imoveis' && (
              <div className="space-y-5">
                <form onSubmit={handleAddProperty} className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-zinc-950">Cadastrar novo imóvel na vitrine</h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Ao publicar, o empreendimento já aparece imediatamente na Vitrine Pública.
                  </p>
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={newPropTitle}
                      onChange={(e) => setNewPropTitle(e.target.value)}
                      placeholder="Nome do empreendimento"
                      className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs sm:col-span-2"
                    />
                    <input
                      type="number"
                      value={newPropPrice}
                      onChange={(e) => setNewPropPrice(e.target.value)}
                      placeholder="Valor R$"
                      className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div className="mt-2.5 flex gap-2">
                    <input
                      type="text"
                      value={newPropNeighborhood}
                      onChange={(e) => setNewPropNeighborhood(e.target.value)}
                      placeholder="Bairro"
                      className="flex-1 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#C2593F] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#A94A33]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Publicar</span>
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <div className="text-xs font-bold text-zinc-900 uppercase">
                    Imóveis Ativos na Vitrine ({properties.length})
                  </div>
                  <div className="mt-3 divide-y divide-zinc-100">
                    {properties.map((p) => (
                      <div key={p.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                        <div>
                          <div className="font-bold text-zinc-950">{p.title}</div>
                          <div className="text-[11px] text-zinc-500">
                            {p.purpose} · {p.neighborhood} · {p.area}m² ·{' '}
                            <strong className="text-[#C2593F]">{p.priceLabel}</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteProperty(p.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-500 hover:border-rose-300 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remover</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'obra' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-zinc-950">Atualizar % da Obra (Reserva do Mirante)</h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    As alterações refletem em tempo real no site público e no Portal do Comprador.
                  </p>
                  <div className="mt-4 space-y-4">
                    {workStages.map((st, idx) => (
                      <div key={st.label}>
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{st.label}</span>
                          <span className="text-[#C2593F]">{st.pct}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={st.pct}
                          onChange={(e) =>
                            setWorkStages((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, pct: Number(e.target.value) } : item)),
                            )
                          }
                          className="mt-1 w-full accent-[#C2593F]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <DemoMiniChart
                  title="VGV Negociado por Mês (R$ milhões)"
                  subtitle="Volume geral de vendas & propostas no CRM"
                  accentBarClass="bg-[#C2593F]"
                  data={[
                    { label: 'Jul', value: 18, display: '1.8M' },
                    { label: 'Ago', value: 24, display: '2.4M' },
                    { label: 'Set', value: 21, display: '2.1M' },
                    { label: 'Out', value: 29, display: '2.9M' },
                    { label: 'Nov', value: 34, display: '3.4M' },
                    { label: 'Dez', value: 41, display: '4.1M' },
                  ]}
                />
              </div>
            )}

            {adminTab === 'chat' && (
              <DemoChatPanel
                role="admin"
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={selectThread}
                onSendToThread={sendChatMessage}
                onCreateThread={createChatThread}
                availableContacts={[{ name: 'Financeiro / FGTS', role: 'Simulação & Crédito' }]}
                title="Chat Direto · Comprador"
                subtitle="Atendimento integrado ao CRM"
                quickReplies={['Tabela atualizada enviada!', 'Visita confirmada no decorado.', 'Aceitamos FGTS na entrada.']}
                accentBg="bg-[#C2593F]"
                surfaceBg="bg-white"
              />
            )}
          </DemoPortalLayout>
        ) : (
          <DemoPortalLayout
            badge="Portal do Comprador"
            title={session.name}
            subtitle="Acompanhe visitas, propostas e fale com o corretor"
            variant="light"
            activeId={clientTab}
            onSelect={(id) => setClientTab(id as typeof clientTab)}
            onBackToSite={() => setActiveView('public')}
            backLabel="← Ver Vitrine Pública"
            items={[
              { id: 'negociacoes', label: 'Visitas & Propostas', icon: FileSignature, badge: deals.length },
              {
                id: 'chat',
                label: 'Chat com Corretor',
                icon: MessageCircle,
                badge: threads.reduce((s, t) => s + t.unreadByClient, 0) || undefined,
              },
            ]}
          >
            {clientTab === 'negociacoes' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-zinc-950">Minhas Visitas &amp; Propostas</h3>
                  <div className="mt-3 space-y-2.5">
                    {deals.map((d) => (
                      <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-zinc-50 p-3.5 text-xs">
                        <div>
                          <div className="font-bold text-zinc-950">{d.propertyTitle}</div>
                          <div className="text-[11px] text-zinc-500">{d.detail}</div>
                        </div>
                        <span className="rounded-full bg-[#C2593F]/10 px-3 py-1 text-[10px] font-bold text-[#C2593F]">
                          {d.stage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-zinc-950">Evolução da Obra — Reserva do Mirante</h3>
                  <div className="mt-3 space-y-2.5">
                    {workStages.map((st) => (
                      <div key={st.label}>
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{st.label}</span>
                          <span>{st.pct}%</span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-200">
                          <div className="h-full rounded-full bg-[#C2593F]" style={{ width: `${st.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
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
                onCreateThread={createChatThread}
                availableContacts={[{ name: 'Financeiro / FGTS', role: 'Simulação & Crédito' }]}
                title={`Falar com Corretor · ${client.nome}`}
                subtitle="Tire dúvidas sobre plantas, FGTS e visitas"
                quickReplies={['Qual o valor do condomínio?', 'Aceita FGTS na entrada?', 'Posso visitar amanhã?']}
                accentBg="bg-[#C2593F]"
                surfaceBg="bg-white"
              />
            )}
          </DemoPortalLayout>
        )
      ) : (
        <>
          {/* Hero + Instant Search Bar */}
      <section className="relative overflow-hidden bg-zinc-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80"
          alt="Empreendimento contemporâneo"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C2593F]/90 px-3 py-1 text-[11px] font-semibold">
            <Compass className="h-3.5 w-3.5" />
            Curadoria em {client.cidade}
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
            Encontre seu próximo imóvel ou investimento com transparência.
          </h1>
          <p className="mt-3 max-w-xl text-sm text-zinc-200 sm:text-base">
            Compare imóveis lado a lado, simule financiamento, agende visitas online e acompanhe o
            andamento da obra direto pelo portal.
          </p>

          <div className="mt-8 rounded-2xl bg-white p-3 text-zinc-900 shadow-2xl sm:p-4">
            <div className="grid gap-2.5 sm:grid-cols-12">
              <div className="relative sm:col-span-5">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Bairro, empreendimento ou tipo..."
                  className="w-full rounded-xl border border-zinc-200 py-2.5 pr-3 pl-9 text-xs outline-none focus:border-[#C2593F]"
                />
              </div>

              <div className="sm:col-span-3">
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value as Purpose)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium outline-none focus:border-[#C2593F]"
                >
                  <option value="Todos">Todas finalidades</option>
                  <option value="Lançamento">Lançamentos</option>
                  <option value="Comprar">Comprar</option>
                  <option value="Alugar">Alugar</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <select
                  value={minBeds}
                  onChange={(e) => setMinBeds(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium outline-none focus:border-[#C2593F]"
                >
                  <option value={0}>Quartos: Todos</option>
                  <option value={2}>2+ quartos</option>
                  <option value={3}>3+ quartos</option>
                  <option value={4}>4+ quartos</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => scrollToSection('imob-vitrine')}
                className="rounded-xl bg-[#C2593F] py-2.5 text-xs font-bold text-white transition hover:bg-[#A94A33] sm:col-span-2"
              >
                Buscar ({filteredProperties.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Organized Property Showcase */}
      <section id="imob-vitrine" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-bold tracking-widest text-[#C2593F] uppercase">
              Vitrine de Imóveis
            </div>
            <h2 className="mt-1 text-2xl font-bold text-zinc-950 sm:text-3xl">
              Oportunidades selecionadas
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['Todos', 'Lançamento', 'Comprar', 'Alugar'] as Purpose[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPurpose(p)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  purpose === p
                    ? 'bg-zinc-950 text-white'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {filteredProperties.map((prop) => {
            const isFav = favorites.includes(prop.id);
            return (
              <div
                key={prop.id}
                className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-lg"
              >
                <div className="relative h-56 overflow-hidden bg-zinc-100">
                  <img
                    src={prop.image}
                    alt={prop.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="rounded-full bg-zinc-950/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {prop.purpose}
                    </span>
                    <span className="rounded-full bg-[#C2593F] px-3 py-1 text-[11px] font-semibold text-white">
                      {prop.tag}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(prop.id)}
                    aria-label="Favoritar para comparar"
                    className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-md backdrop-blur-sm transition hover:scale-105"
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-[#C2593F] text-[#C2593F]' : ''}`} />
                  </button>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-1 text-xs text-zinc-500">
                    <MapPin className="h-3.5 w-3.5 text-[#C2593F]" />
                    <span>
                      {prop.neighborhood} · {client.cidade}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-zinc-950">{prop.title}</h3>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-xl font-extrabold text-[#C2593F]">{prop.priceLabel}</span>
                    {prop.purpose !== 'Alugar' && (
                      <span className="text-[11px] text-zinc-400">
                        {formatBRL(Math.round(prop.price / prop.area))}/m²
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-4 border-y border-zinc-100 py-3 text-xs text-zinc-600">
                    <span className="inline-flex items-center gap-1">
                      <Maximize2 className="h-3.5 w-3.5" />
                      {prop.area} m²
                    </span>
                    {prop.beds > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <BedDouble className="h-3.5 w-3.5" />
                        {prop.beds} quartos
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Bath className="h-3.5 w-3.5" />
                      {prop.baths} banh.
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Car className="h-3.5 w-3.5" />
                      {prop.parking} vagas
                    </span>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProperty(prop);
                        setModalTab('detalhes');
                        setActionMsg(null);
                      }}
                      className="flex-1 rounded-xl bg-zinc-950 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
                    >
                      Detalhes, Visita &amp; Proposta
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Launch & Construction Progress */}
      <section id="imob-lancamento" className="border-y border-zinc-200 bg-zinc-50 py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C2593F]/10 px-3 py-1 text-xs font-bold text-[#C2593F]">
              <Sparkles className="h-3.5 w-3.5" />
              Empreendimento em Destaque
            </span>
            <h2 className="mt-3 text-2xl font-bold text-zinc-950 sm:text-3xl">
              Reserva do Mirante — Acompanhamento da Obra
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Transparência total para compradores e investidores acompanharem o cronograma de
              construção (editável em tempo real no Painel da Construtora).
            </p>

            <div className="mt-6 space-y-3">
              {workStages.map((stage) => (
                <div key={stage.label}>
                  <div className="flex justify-between text-xs font-semibold text-zinc-800">
                    <span>{stage.label}</span>
                    <span>{stage.pct}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                    <div
                      className="h-full rounded-full bg-[#C2593F] transition-all"
                      style={{ width: `${stage.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div id="imob-captura" className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-zinc-950">
                Receba a tabela de preços e book digital
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Seu contato entra automaticamente na coluna Novo Lead do CRM dos corretores.
              </p>

              {leadSent ? (
                <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                  <div className="mt-2 text-sm font-bold text-emerald-900">
                    Interesse registrado no CRM!
                  </div>
                  <a
                    href={buildWhatsAppUrl(
                      client.telDigits,
                      `Olá ${client.nome}! Meu nome é ${leadName} (${leadPhone}) e gostaria de receber a tabela de empreendimentos disponíveis.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Falar no WhatsApp</span>
                  </a>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} className="mt-5 space-y-3">
                  <input
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#C2593F]"
                  />
                  <input
                    type="tel"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder="Seu WhatsApp (ex: 83 99999-9999)"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#C2593F]"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#C2593F] py-3 text-xs font-bold text-white transition hover:bg-[#A94A33]"
                  >
                    Receber tabela e falar com corretor
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Side-by-Side Property Comparator Modal */}
      {compareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setCompareOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-zinc-950">Comparador de Imóveis ({favoriteProps.length}/3)</h3>
              <button type="button" onClick={() => setCompareOpen(false)} className="rounded-full bg-zinc-100 p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>

            {favoriteProps.length === 0 ? (
              <p className="py-10 text-center text-xs text-zinc-500">
                Clique no coração ❤️ de até 3 imóveis na vitrine para compará-los lado a lado.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="py-2 pr-4 text-zinc-400">Critério</th>
                      {favoriteProps.map((p) => (
                        <th key={p.id} className="py-2 pr-4 font-bold text-zinc-950">{p.title}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-zinc-500">Valor</td>
                      {favoriteProps.map((p) => (
                        <td key={p.id} className="py-2.5 pr-4 font-extrabold text-[#C2593F]">{p.priceLabel}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-zinc-500">Área / Preço m²</td>
                      {favoriteProps.map((p) => (
                        <td key={p.id} className="py-2.5 pr-4">
                          {p.area} m² {p.purpose !== 'Alugar' ? `(${formatBRL(Math.round(p.price / p.area))}/m²)` : ''}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-zinc-500">Quartos / Vagas</td>
                      {favoriteProps.map((p) => (
                        <td key={p.id} className="py-2.5 pr-4">{p.beds} qtos · {p.parking} vagas</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-zinc-500">Bairro</td>
                      {favoriteProps.map((p) => (
                        <td key={p.id} className="py-2.5 pr-4">{p.neighborhood}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Property Details + Financing + Visit Scheduler + Proposal Modal */}
      {selectedProperty && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProperty(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[#C2593F] uppercase">
                  {selectedProperty.purpose} · {selectedProperty.neighborhood}
                </span>
                <h3 className="mt-0.5 text-xl font-bold text-zinc-950">{selectedProperty.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="rounded-full bg-zinc-100 p-1.5 text-zinc-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Action Tabs */}
            <div className="mt-4 flex gap-2 border-b border-zinc-200 pb-3">
              {(
                [
                  ['detalhes', 'Detalhes & Simulador'],
                  ['visita', 'Agendar Visita'],
                  ['proposta', 'Enviar Proposta'],
                ] as const
              ).map(([t, label]) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setModalTab(t);
                    setActionMsg(null);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    modalTab === t ? 'bg-[#C2593F] text-white' : 'bg-zinc-100 text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {actionMsg && (
              <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                ✓ {actionMsg}
              </div>
            )}

            {modalTab === 'detalhes' && (
              <div>
                <img
                  src={selectedProperty.image}
                  alt={selectedProperty.title}
                  className="mt-4 h-48 w-full rounded-xl object-cover"
                />
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">{selectedProperty.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedProperty.highlights.map((h) => (
                    <span key={h} className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
                      ✓ {h}
                    </span>
                  ))}
                </div>

                {selectedProperty.purpose !== 'Alugar' && (
                  <div className="mt-5 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-900">
                      <Calculator className="h-4 w-4 text-[#C2593F]" />
                      <span>Simulador rápido de financiamento</span>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="flex justify-between text-[11px] font-medium text-zinc-600">
                          <span>Entrada</span>
                          <strong>
                            {downPaymentPct}% ({formatBRL((selectedProperty.price * downPaymentPct) / 100)})
                          </strong>
                        </label>
                        <input
                          type="range"
                          min={10}
                          max={50}
                          step={5}
                          value={downPaymentPct}
                          onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                          className="mt-1 w-full accent-[#C2593F]"
                        />
                      </div>
                      <div>
                        <label className="flex justify-between text-[11px] font-medium text-zinc-600">
                          <span>Prazo</span>
                          <strong>{years} anos</strong>
                        </label>
                        <input
                          type="range"
                          min={10}
                          max={35}
                          step={5}
                          value={years}
                          onChange={(e) => setYears(Number(e.target.value))}
                          className="mt-1 w-full accent-[#C2593F]"
                        />
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-zinc-200 pt-3">
                      <span className="text-xs text-zinc-600">Parcela estimada:</span>
                      <span className="text-lg font-extrabold text-[#C2593F]">
                        {formatBRL(calcMonthlyInstallment(selectedProperty.price))}/mês
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {modalTab === 'visita' && (
              <div className="mt-4 space-y-4">
                <p className="text-xs text-zinc-600">
                  Escolha um horário disponível na agenda do corretor (horários riscados já estão reservados no sistema):
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {VISIT_SLOTS.map((slot) => {
                    const taken = bookedSlots.has(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={taken}
                        onClick={() => setSelectedSlot(slot)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                          taken
                            ? 'cursor-not-allowed border-zinc-100 bg-zinc-50 text-zinc-300 line-through'
                            : selectedSlot === slot
                              ? 'border-[#C2593F] bg-[#C2593F] text-white'
                              : 'border-zinc-200 bg-white text-zinc-800 hover:border-[#C2593F]'
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{slot}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={!selectedSlot}
                  onClick={handleScheduleVisit}
                  className="w-full rounded-xl bg-zinc-950 py-3 text-xs font-bold text-white disabled:opacity-40"
                >
                  {session ? 'Confirmar Visita no Sistema' : 'Entrar para Confirmar Visita'}
                </button>
              </div>
            )}

            {modalTab === 'proposta' && (
              <form onSubmit={handleSendProposal} className="mt-4 space-y-3">
                <p className="text-xs text-zinc-600">
                  Envie uma proposta formal diretamente para o CRM da imobiliária (valor pedido: <strong>{selectedProperty.priceLabel}</strong>):
                </p>
                <input
                  type="text"
                  required
                  value={proposalValue}
                  onChange={(e) => setProposalValue(e.target.value)}
                  placeholder="Valor proposto (ex: R$ 650.000)"
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs outline-none focus:border-[#C2593F]"
                />
                <div className="grid grid-cols-3 gap-2">
                  {(['Financiamento + FGTS', 'À vista', 'Direto Construtora'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setProposalMode(m)}
                      className={`rounded-xl border py-2 text-[11px] font-bold ${
                        proposalMode === m ? 'border-[#C2593F] bg-[#C2593F] text-white' : 'border-zinc-200 text-zinc-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#C2593F] py-3 text-xs font-bold text-white"
                >
                  <FileSignature className="h-4 w-4" />
                  <span>{session ? 'Protocolar Proposta no CRM' : 'Entrar para Enviar Proposta'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <footer className="bg-zinc-950 py-8 text-center text-xs text-zinc-400">
        {client.nome} · CRECI-J 0842-PB · {client.endereco}
      </footer>
        </>
      )}
    </div>
  );
}
