import { useEffect, useState } from 'react';
import {
  Award,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Gavel,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Receipt,
  Scale,
  ShieldCheck,
  Upload,
  Users,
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

interface JuridicoDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

interface CaseUpdate {
  date: string;
  text: string;
}

interface LegalCase {
  id: string;
  code: string;
  title: string;
  area: string;
  phase: 'Triagem' | 'Análise Documental' | 'Em Andamento' | 'Concluído';
  nextDeadline: string;
  responsible: string;
  updates: CaseUpdate[];
}

interface ClientDoc {
  id: string;
  name: string;
  category: 'Guia Fiscal' | 'Contrato' | 'Processo' | 'Solicitado';
  dueDate?: string;
  status: 'Disponível' | 'A vencer' | 'Pago' | 'Pendente de envio' | 'Enviado';
}

interface FeeItem {
  id: string;
  description: string;
  dueDate: string;
  amount: number;
  status: 'Pago' | 'Em aberto';
}

interface TriageEntry {
  protocol: string;
  profile: string;
  area: string;
  urgency: string;
  name: string;
  phone: string;
  summary: string;
  converted?: boolean;
}

const PRACTICE_AREAS = [
  {
    id: 'empresarial',
    title: 'Direito Empresarial & Contratos',
    tag: 'Jurídico',
    icon: Building2,
    summary:
      'Estruturação societária, revisão de contratos comerciais, proteção patrimonial e prevenção de litígios para empresas.',
    deliverables: [
      'Elaboração e revisão de contratos B2B e SLA',
      'Acordo de sócios, holding e governança',
      'Cobrança judicial e extrajudicial estratégica',
    ],
  },
  {
    id: 'tributario',
    title: 'Planejamento Tributário & Fiscal',
    tag: 'Contábil & Fiscal',
    icon: Calculator,
    summary:
      'Diagnóstico de regime tributário (Simples, Lucro Presumido ou Real), recuperação de créditos e conformidade fiscal contínua.',
    deliverables: [
      'Revisão fiscal e redução legal de carga tributária',
      'Regularização de pendências na Receita e PGFN',
      'Contabilidade consultiva com DRE mensal gerencial',
    ],
  },
  {
    id: 'trabalhista',
    title: 'Trabalhista Preventivo & Contencioso',
    tag: 'Jurídico',
    icon: Gavel,
    summary:
      'Auditoria de rotinas trabalhistas, defesas técnicas e compliance para reduzir passivos em empresas e escritórios.',
    deliverables: [
      'Auditoria de folha, ponto e contratos PJ/CLT',
      'Defesa em reclamações trabalhistas e acordos',
      'Políticas internas e treinamento de lideranças',
    ],
  },
  {
    id: 'imobiliario',
    title: 'Direito Imobiliário & Sucessório',
    tag: 'Patrimonial',
    icon: Scale,
    summary:
      'Segurança jurídica em compra e venda de imóveis, regularização registral, inventários e planejamento sucessório.',
    deliverables: [
      'Due diligence imobiliária completa antes da compra',
      'Inventário extrajudicial ágil em cartório',
      'Contratos de locação comercial e built-to-suit',
    ],
  },
];

const PARTNERS = [
  {
    name: 'Dr. Henrique Mendes',
    role: 'Sócio-Fundador · Direito Empresarial e Tributário',
    reg: 'OAB/PB 18.420',
    bio: 'Especialista em Direito Tributário pela FGV, com 14 anos assessorando empresas de médio porte e grupos familiares.',
  },
  {
    name: 'Dra. Camila Farias',
    role: 'Sócia · Contabilidade Consultiva e Controladoria',
    reg: 'CRC/PB 014.892/O',
    bio: 'Contadora e consultora fiscal focada em reestruturação societária, BPO financeiro e planejamento tributário.',
  },
  {
    name: 'Dr. Eduardo Nóbrega',
    role: 'Sócio · Trabalhista Preventivo e Imobiliário',
    reg: 'OAB/PB 21.905',
    bio: 'Atuação em auditoria preventiva, negociações sindicais e segurança jurídica em operações imobiliárias.',
  },
];

const FAQS = [
  {
    q: 'Como funciona a primeira triagem do caso ou da empresa?',
    a: 'Você preenche o formulário rápido abaixo com o perfil (PF ou PJ), área e um breve resumo. A demanda cai direto na fila dos sócios e retorna em até 2 horas úteis.',
  },
  {
    q: 'Como acompanho meus processos e guias fiscais?',
    a: 'Clientes cadastrados acessam o Portal do Cliente (botão Entrar no topo) com linha do tempo de movimentações, cofre de documentos/guias DAS e extrato de honorários.',
  },
  {
    q: 'Posso contratar apenas a assessoria jurídica ou apenas a contabilidade?',
    a: 'Sim. Os núcleos jurídico e contábil atuam de forma independente ou integrada, conforme a necessidade do cliente.',
  },
];

const INITIAL_CASES: LegalCase[] = [
  {
    id: 'case-1',
    code: '0804192-44.2026.8.15.0001',
    title: 'Revisão Contratual & Proteção Societária',
    area: 'Direito Empresarial & Contratos',
    phase: 'Em Andamento',
    nextDeadline: '22/12/2026 · Reunião de validação final',
    responsible: 'Dr. Henrique Mendes',
    updates: [
      { date: '14/12/2026', text: 'Minuta revisada com cláusulas de proteção patrimonial anexada ao cofre.' },
      { date: '08/12/2026', text: 'Análise do contrato social atual e levantamento de riscos concluídos.' },
    ],
  },
  {
    id: 'case-2',
    code: 'FISC-2026/12',
    title: 'Apuração Mensal & Planejamento Tributário (Simples/Presumido)',
    area: 'Planejamento Tributário & Fiscal',
    phase: 'Análise Documental',
    nextDeadline: '20/12/2026 · Vencimento DAS Competência 11/2026',
    responsible: 'Dra. Camila Farias',
    updates: [
      { date: '15/12/2026', text: 'Guia DAS disponibilizada no Cofre de Documentos para pagamento.' },
    ],
  },
];

const INITIAL_DOCS: ClientDoc[] = [
  { id: 'doc-1', name: 'Guia DAS — Competência 11/2026.pdf', category: 'Guia Fiscal', dueDate: '20/12/2026', status: 'A vencer' },
  { id: 'doc-2', name: 'Minuta Contrato Social Consolidado v2.pdf', category: 'Contrato', status: 'Disponível' },
  { id: 'doc-3', name: 'Procuração Ad Judicia Assinada.pdf', category: 'Processo', status: 'Disponível' },
  { id: 'doc-4', name: 'Notas Fiscais de Entrada (Novembro)', category: 'Solicitado', dueDate: '18/12/2026', status: 'Pendente de envio' },
];

const INITIAL_FEES: FeeItem[] = [
  { id: 'fee-1', description: 'Assessoria Contábil + Jurídica — Dezembro/2026', dueDate: '20/12/2026', amount: 1450, status: 'Em aberto' },
  { id: 'fee-2', description: 'Assessoria Contábil + Jurídica — Novembro/2026', dueDate: '20/11/2026', amount: 1450, status: 'Pago' },
];

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'jt-1',
    contactName: 'Dr. Henrique Mendes',
    contactRole: 'Empresarial & Contratos',
    unreadByClient: 1,
    unreadByAdmin: 0,
    messages: [
      { id: 'j-m1', sender: 'admin', author: 'Dr. Henrique Mendes', text: 'Olá! A minuta revisada do contrato social já está disponível no Cofre de Documentos.', time: '09:15' },
    ],
  },
  {
    id: 'jt-2',
    contactName: 'Dra. Camila Farias',
    contactRole: 'Contabilidade & Fiscal',
    unreadByClient: 0,
    unreadByAdmin: 0,
    messages: [
      { id: 'j-m2', sender: 'admin', author: 'Dra. Camila Farias', text: 'Guia DAS de novembro publicada no Cofre. Precisa de apoio no fechamento?', time: 'Ontem' },
    ],
  },
];

const CASE_PHASES: LegalCase['phase'][] = ['Triagem', 'Análise Documental', 'Em Andamento', 'Concluído'];
const STORAGE_KEY = 'demo-juridico-portal-v2';

export function JuridicoDemoPage({ params, onNavigate }: JuridicoDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Mendes & Farias',
    bairro: 'Prata',
    cidade: 'Campina Grande - PB',
    nota: '4.9',
    aval: '185',
    tel: '83999957453',
    endereco: 'Av. Floriano Peixoto, 1420 — Prata, Campina Grande - PB',
  });

  const [session, setSession] = useState<DemoSession | null>(null);
  const [activeView, setActiveView] = useState<'public' | 'portal'>('public');
  const [authOpen, setAuthOpen] = useState(false);
  const [portalTab, setPortalTab] = useState<'processos' | 'documentos' | 'financeiro' | 'chat' | 'triagens'>('processos');
  const [toast, setToast] = useState<string | null>(null);

  const savedData = (() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  })();

  const [threads, setThreads] = useState<ChatThread[]>(
    () => (savedData?.threads as ChatThread[] | undefined) ?? INITIAL_THREADS,
  );
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_THREADS[0].id);
  const [notifications, setNotifications] = useState<DemoNotification[]>(
    () => (savedData?.notifications as DemoNotification[] | undefined) ?? [],
  );

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  }

  function pushNotification(targetRole: 'client' | 'admin', title: string, body: string, actionTab?: string) {
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [
      { id: `jn-${Date.now()}-${Math.random()}`, targetRole, title, body, time, read: false, actionTab },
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
      name: view === 'admin' ? `Dr. Henrique Mendes (${client.nome})` : 'Lucas Andrade (Cliente)',
      email: view === 'admin' ? 'socio@demo.com' : 'cliente@demo.com',
    });
    setActiveView('portal');
    setPortalTab(view === 'admin' && triages.length > 0 ? 'triagens' : 'processos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetDemo() {
    window.localStorage.removeItem(STORAGE_KEY);
    setCases(INITIAL_CASES);
    setDocs(INITIAL_DOCS);
    setFees(INITIAL_FEES);
    setTriages([]);
    setThreads(INITIAL_THREADS);
    setNotifications([]);
    notify('Dados da demonstração restaurados.');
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
    const targetThread = threads.find((t) => t.id === threadId);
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
                  id: `jm-${Date.now()}`,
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
      `Nova mensagem · ${targetThread?.contactName ?? 'Chat'}`,
      text,
      'chat',
    );
    notify('Mensagem enviada no chat sigiloso.');
  }

  function createChatThread(contactName: string, contactRole: string) {
    const existing = threads.find((t) => t.contactName === contactName);
    if (existing) {
      selectThread(existing.id);
      return;
    }
    const id = `jt-${Date.now()}`;
    setThreads((prev) => [
      { id, contactName, contactRole, unreadByClient: 0, unreadByAdmin: 0, messages: [] },
      ...prev,
    ]);
    setActiveThreadId(id);
    notify(`Conversa iniciada com ${contactName}.`);
  }

  const [cases, setCases] = useState<LegalCase[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { cases?: LegalCase[] };
        if (parsed.cases?.length) return parsed.cases;
      }
    } catch {
      // ignore
    }
    return INITIAL_CASES;
  });

  const [docs, setDocs] = useState<ClientDoc[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { docs?: ClientDoc[] };
        if (parsed.docs?.length) return parsed.docs;
      }
    } catch {
      // ignore
    }
    return INITIAL_DOCS;
  });

  const [fees, setFees] = useState<FeeItem[]>(
    () => (savedData?.fees as FeeItem[] | undefined) ?? INITIAL_FEES,
  );
  const [triages, setTriages] = useState<TriageEntry[]>(
    () => (savedData?.triages as TriageEntry[] | undefined) ?? [],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cases, docs, fees, triages, threads, notifications }),
      );
    } catch {
      // ignore
    }
  }, [cases, docs, fees, triages, threads, notifications]);

  // Admin quick inputs
  const [updateTargetId, setUpdateTargetId] = useState(INITIAL_CASES[0].id);
  const [updateText, setUpdateText] = useState('');
  const [newDocName, setNewDocName] = useState('');
  const [copiedFeeId, setCopiedFeeId] = useState<string | null>(null);

  // Public site states
  const [activeArea, setActiveArea] = useState(PRACTICE_AREAS[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [profileType, setProfileType] = useState<'Empresa (PJ)' | 'Pessoa Física (PF)'>('Empresa (PJ)');
  const [triageArea, setTriageArea] = useState(PRACTICE_AREAS[0].title);
  const [urgency, setUrgency] = useState<'Normal' | 'Urgente (prazo em andamento)'>('Normal');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [summary, setSummary] = useState('');
  const [protocol, setProtocol] = useState<string | null>(null);

  const currentArea = PRACTICE_AREAS.find((a) => a.id === activeArea) ?? PRACTICE_AREAS[0];

  function handleTriageSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim()) return;
    const code = `TRI-${Math.floor(10000 + Math.random() * 90000)}`;
    setTriages((prev) => [
      {
        protocol: code,
        profile: profileType,
        area: triageArea,
        urgency,
        name: clientName.trim(),
        phone: clientPhone.trim(),
        summary: summary.trim() || 'Solicitação de avaliação inicial.',
      },
      ...prev,
    ]);
    setProtocol(code);
    pushNotification('admin', `Nova triagem ${code}`, `${clientName.trim()} — ${triageArea}`, 'triagens');
    notify(`Triagem ${code} registrada na fila do escritório!`);
  }

  function advanceCasePhase(id: string) {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const idx = CASE_PHASES.indexOf(c.phase);
        const nextPhase = CASE_PHASES[(idx + 1) % CASE_PHASES.length];
        pushNotification('client', `Fase atualizada · ${c.code}`, `Status alterado para ${nextPhase}`, 'processos');
        return { ...c, phase: nextPhase };
      }),
    );
    notify('Fase do processo atualizada.');
  }

  function addCaseUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!updateText.trim()) return;
    const today = new Date().toLocaleDateString('pt-BR');
    setCases((prev) =>
      prev.map((c) =>
        c.id === updateTargetId
          ? { ...c, updates: [{ date: today, text: updateText.trim() }, ...c.updates] }
          : c,
      ),
    );
    setUpdateText('');
    notify('Andamento publicado na linha do tempo do cliente!');
  }

  function convertTriageToCase(t: TriageEntry) {
    const newCase: LegalCase = {
      id: `case-${Date.now()}`,
      code: t.protocol,
      title: `${t.name} — ${t.area}`,
      area: t.area,
      phase: 'Análise Documental',
      nextDeadline: 'Em definição com o sócio responsável',
      responsible: 'Dr. Henrique Mendes',
      updates: [{ date: new Date().toLocaleDateString('pt-BR'), text: `Caso aberto a partir da triagem: ${t.summary}` }],
    };
    setCases((prev) => [newCase, ...prev]);
    setTriages((prev) => prev.map((item) => (item.protocol === t.protocol ? { ...item, converted: true } : item)));
    setPortalTab('processos');
    notify(`Triagem ${t.protocol} convertida em caso ativo!`);
  }

  function publishDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!newDocName.trim()) return;
    setDocs((prev) => [
      {
        id: `doc-${Date.now()}`,
        name: newDocName.trim(),
        category: 'Guia Fiscal',
        dueDate: '25/12/2026',
        status: 'A vencer',
      },
      ...prev,
    ]);
    setNewDocName('');
    notify('Documento/guia disponibilizado no Cofre do Cliente!');
  }

  function markDocSent(id: string) {
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'Enviado' } : d)));
    notify('Documento enviado ao escritório com sucesso!');
  }

  function markFeePaid(id: string) {
    setFees((prev) => prev.map((f) => (f.id === id ? { ...f, status: 'Pago' } : f)));
    notify('Baixa de pagamento registrada.');
  }

  const triageWhatsAppUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá, equipe da ${client.nome}! Realizei uma triagem pelo site${protocol ? ` (Protocolo ${protocol})` : ''}:\n- Perfil: ${profileType}\n- Área: ${triageArea}\n- Urgência: ${urgency}\n- Nome: ${clientName || 'Não informado'}\n- Resumo: ${summary || 'Gostaria de agendar uma avaliação inicial.'}`,
  );

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#14213D]">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      <DemoRoleBar
        currentView={activeView === 'portal' && session ? (session.role === 'admin' ? 'admin' : 'client') : 'public'}
        onSelectView={handleQuickRole}
        publicLabel="Site Público"
        clientLabel="Área do Cliente"
        adminLabel="Painel Sócio"
        onReset={resetDemo}
        notifications={notifications}
        onNotificationClick={(n) => {
          setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
          handleQuickRole(n.targetRole);
          if (n.actionTab) {
            setPortalTab(n.actionTab as typeof portalTab);
          }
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
          setPortalTab(s.role === 'admin' && triages.length > 0 ? 'triagens' : 'processos');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        businessName={client.nome}
        clientLabel="Cliente"
        adminLabel="Sócio / Contador"
        theme="sky"
      />

      {/* Editorial Sober Header */}
      <header className="sticky top-0 z-40 border-b border-[#E5E0D5] bg-[#F8F7F4]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-initial sm:gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#0F1E36] text-[#D4AF6A] sm:h-10 sm:w-10">
              <Scale className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate font-serif text-sm font-semibold leading-none tracking-tight text-[#0F1E36] sm:text-lg">
                {client.nome}
              </div>
              <div className="mt-1 hidden truncate text-[10px] font-medium tracking-[0.16em] text-[#7A6B4F] uppercase sm:block">
                Advocacia &amp; Contabilidade
              </div>
            </div>
          </div>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-6 text-xs font-medium tracking-wide text-[#475569] md:flex">
              <button type="button" onClick={() => scrollToSection('jur-areas')} className="hover:text-[#0F1E36]">
                Áreas
              </button>
              <button type="button" onClick={() => scrollToSection('jur-socios')} className="hover:text-[#0F1E36]">
                Sócios
              </button>
              <button type="button" onClick={() => scrollToSection('jur-triagem')} className="hover:text-[#0F1E36]">
                Triagem
              </button>
              <button type="button" onClick={() => scrollToSection('jur-faq')} className="hover:text-[#0F1E36]">
                Dúvidas
              </button>
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="whitespace-nowrap rounded-sm bg-[#0F1E36] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#1B3156] sm:px-3 sm:py-2 sm:text-xs"
                >
                  <span className="sm:hidden">
                    {activeView === 'portal' ? '← Site' : session.role === 'admin' ? 'Painel' : 'Portal'}
                  </span>
                  <span className="hidden sm:inline">
                    {activeView === 'portal'
                      ? '← Ver Site Público'
                      : session.role === 'admin'
                        ? 'Painel Sócio'
                        : 'Área do Cliente'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#0F1E36]/20 bg-white px-2 py-1.5 text-xs font-semibold text-[#0F1E36] hover:bg-slate-50 sm:px-2.5 sm:py-2"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-sm border border-[#0F1E36]/30 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0F1E36] transition hover:border-[#0F1E36] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-xs"
                >
                  <LogIn className="h-3.5 w-3.5 shrink-0" />
                  <span>Portal</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('jur-triagem')}
                  className="whitespace-nowrap rounded-sm bg-[#0F1E36] px-2.5 py-1.5 text-[11px] font-semibold text-[#F8F7F4] transition hover:bg-[#1B3156] sm:px-3.5 sm:py-2 sm:text-xs"
                >
                  Triagem
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Dedicated Authenticated Screen with Sidebar Menu */}
      {session && activeView === 'portal' ? (
        <DemoPortalLayout
          badge={session.role === 'admin' ? 'Painel Sócio / Contador' : 'Área do Cliente · Sigilo'}
          title={session.name}
          subtitle="Processos, cofre de guias, honorários e chat sigiloso"
          variant="warm"
          activeId={portalTab}
          onSelect={(id) => setPortalTab(id as typeof portalTab)}
          onBackToSite={() => setActiveView('public')}
          backLabel="← Ver Site Público"
          items={[
            { id: 'processos', label: 'Processos', icon: Scale, badge: cases.length },
            { id: 'documentos', label: 'Cofre & Guias', icon: FolderOpen, badge: docs.length },
            { id: 'financeiro', label: 'Honorários', icon: Receipt },
            {
              id: 'chat',
              label: 'Chat Sigiloso',
              icon: MessageCircle,
              badge:
                threads.reduce(
                  (s, t) => s + (session.role === 'admin' ? t.unreadByAdmin : t.unreadByClient),
                  0,
                ) || undefined,
            },
            ...(session.role === 'admin'
              ? [{ id: 'triagens', label: 'Fila de Triagens', icon: FileText, badge: triages.length }]
              : []),
          ]}
        >

            {portalTab === 'processos' && (
              <div className="mt-6 grid gap-5 lg:grid-cols-12">
                <div className={`space-y-4 ${session.role === 'admin' ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
                  {cases.map((c) => (
                    <div key={c.id} className="rounded-sm border border-[#DDD6C7] bg-white p-5 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#9A7738]">{c.code}</span>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-[#0F1E36]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0F1E36]">
                            {c.phase}
                          </span>
                          {session.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => advanceCasePhase(c.id)}
                              className="rounded-sm border border-[#0F1E36]/30 px-2 py-0.5 text-[10px] font-semibold text-[#0F1E36] hover:bg-[#0F1E36] hover:text-white"
                            >
                              Avançar fase
                            </button>
                          )}
                        </div>
                      </div>
                      <h3 className="mt-1.5 font-serif text-lg font-semibold text-[#0F1E36]">{c.title}</h3>
                      <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-500">
                        <span>Responsável: <strong className="text-slate-700">{c.responsible}</strong></span>
                        <span>Próximo prazo: <strong className="text-[#9A7738]">{c.nextDeadline}</strong></span>
                      </div>

                      <div className="mt-4 space-y-2 border-t border-[#EEEAE0] pt-3">
                        <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                          Movimentações recentes
                        </div>
                        {c.updates.map((u, i) => (
                          <div key={i} className="flex gap-2.5 text-xs text-slate-700">
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-[#9A7738]">{u.date}</span>
                            <span>{u.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {session.role === 'admin' && (
                  <form onSubmit={addCaseUpdate} className="h-fit rounded-sm border border-[#DDD6C7] bg-white p-5 lg:col-span-4">
                    <div className="text-xs font-bold tracking-wider text-[#0F1E36] uppercase">
                      Lançar movimentação ao vivo
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Aparece imediatamente na linha do tempo do Portal do Cliente.
                    </p>
                    <select
                      value={updateTargetId}
                      onChange={(e) => setUpdateTargetId(e.target.value)}
                      className="mt-3 w-full rounded-sm border border-[#DDD6C7] bg-[#F8F7F4] px-3 py-2 text-xs"
                    >
                      {cases.map((c) => (
                        <option key={c.id} value={c.id}>{c.code} — {c.title}</option>
                      ))}
                    </select>
                    <textarea
                      rows={3}
                      required
                      value={updateText}
                      onChange={(e) => setUpdateText(e.target.value)}
                      placeholder="Ex: Petição protocolada no PJe / Guia DARF emitida..."
                      className="mt-2.5 w-full rounded-sm border border-[#DDD6C7] bg-[#F8F7F4] p-2.5 text-xs outline-none focus:border-[#0F1E36]"
                    />
                    <button
                      type="submit"
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-[#0F1E36] py-2.5 text-xs font-semibold text-white hover:bg-[#1B3156]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Publicar andamento</span>
                    </button>
                  </form>
                )}
              </div>
            )}

            {portalTab === 'documentos' && (
              <div className="mt-6 grid gap-5 lg:grid-cols-12">
                <div className={`space-y-2.5 ${session.role === 'admin' ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
                  {docs.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#DDD6C7] bg-white p-4"
                    >
                      <div className="flex items-center gap-3">
                        <FolderOpen className="h-5 w-5 text-[#9A7738]" />
                        <div>
                          <div className="text-xs font-bold text-[#0F1E36] sm:text-sm">{doc.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {doc.category}{doc.dueDate ? ` · Prazo: ${doc.dueDate}` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            doc.status === 'Pendente de envio' || doc.status === 'A vencer'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {doc.status}
                        </span>
                        {doc.status === 'Pendente de envio' ? (
                          <button
                            type="button"
                            onClick={() => markDocSent(doc.id)}
                            className="inline-flex items-center gap-1 rounded-sm bg-[#0F1E36] px-3 py-1.5 text-[11px] font-semibold text-white"
                          >
                            <Upload className="h-3 w-3" />
                            <span>Enviar arquivo</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1 rounded-sm border border-[#DDD6C7] px-3 py-1.5 text-[11px] font-semibold text-[#0F1E36] hover:bg-slate-50"
                          >
                            <Download className="h-3 w-3" />
                            <span>Baixar</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {session.role === 'admin' && (
                  <form onSubmit={publishDoc} className="h-fit rounded-sm border border-[#DDD6C7] bg-white p-5 lg:col-span-4">
                    <div className="text-xs font-bold tracking-wider text-[#0F1E36] uppercase">
                      Liberar guia ou documento
                    </div>
                    <input
                      type="text"
                      required
                      value={newDocName}
                      onChange={(e) => setNewDocName(e.target.value)}
                      placeholder="Ex: Guia DARF 12/2026.pdf"
                      className="mt-3 w-full rounded-sm border border-[#DDD6C7] bg-[#F8F7F4] px-3 py-2 text-xs outline-none focus:border-[#0F1E36]"
                    />
                    <button
                      type="submit"
                      className="mt-3 w-full rounded-sm bg-[#0F1E36] py-2.5 text-xs font-semibold text-white"
                    >
                      Enviar para o Cofre do Cliente
                    </button>
                  </form>
                )}
              </div>
            )}

            {portalTab === 'financeiro' && (
              <div className="mt-6 space-y-4">
                {session.role === 'admin' && (
                  <DemoMiniChart
                    title="Receita de Honorários & Contratos (6 meses)"
                    subtitle="Acompanhamento mensal do escritório (em R$ mil)"
                    accentBarClass="bg-[#0F1E36]"
                    data={[
                      { label: 'Jul', value: 28, display: '28k' },
                      { label: 'Ago', value: 31, display: '31k' },
                      { label: 'Set', value: 34, display: '34k' },
                      { label: 'Out', value: 39, display: '39k' },
                      { label: 'Nov', value: 42, display: '42k' },
                      { label: 'Dez', value: 48, display: '48k' },
                    ]}
                  />
                )}
                <div className="space-y-2.5">
                {fees.map((fee) => (
                  <div
                    key={fee.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#DDD6C7] bg-white p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Receipt className="h-5 w-5 text-[#9A7738]" />
                      <div>
                        <div className="text-xs font-bold text-[#0F1E36] sm:text-sm">{fee.description}</div>
                        <div className="text-[11px] text-slate-500">Vencimento: {fee.dueDate}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-[#0F1E36]">
                        R$ {fee.amount.toLocaleString('pt-BR')}
                      </span>
                      {fee.status === 'Pago' ? (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          Pago ✓
                        </span>
                      ) : (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setCopiedFeeId(fee.id);
                              window.setTimeout(() => setCopiedFeeId(null), 2000);
                            }}
                            className="inline-flex items-center gap-1 rounded-sm border border-[#0F1E36] px-2.5 py-1 text-[11px] font-semibold text-[#0F1E36]"
                          >
                            {copiedFeeId === fee.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            <span>{copiedFeeId === fee.id ? 'Pix copiado' : 'Copiar Pix'}</span>
                          </button>
                          {session.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => markFeePaid(fee.id)}
                              className="rounded-sm bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white"
                            >
                              Dar baixa
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                </div>
              </div>
            )}

            {portalTab === 'chat' && (
              <div className="mt-6">
                <DemoChatPanel
                  role={session.role === 'admin' ? 'admin' : 'client'}
                  threads={threads}
                  activeThreadId={activeThreadId}
                  onSelectThread={selectThread}
                  onSendToThread={sendChatMessage}
                  onCreateThread={createChatThread}
                  availableContacts={[
                    { name: 'Dr. Eduardo Nóbrega', role: 'Trabalhista & Imobiliário' },
                    { name: 'Financeiro do Escritório', role: 'Honorários & Notas Fiscais' },
                  ]}
                  title="Chat Sigiloso"
                  subtitle="Mensagens vinculadas aos processos e guias"
                  quickReplies={
                    session.role === 'admin'
                      ? ['Guia DAS enviada no Cofre.', 'Podemos alinhar amanhã às 10h.', 'Minuta atualizada para revisão.']
                      : ['Já enviei as notas fiscais.', 'Qual o prazo da próxima etapa?', 'Pode confirmar o recebimento?']
                  }
                  accentBg="bg-[#0F1E36]"
                  surfaceBg="bg-white"
                />
              </div>
            )}

            {portalTab === 'triagens' && session.role === 'admin' && (
              <div className="mt-6 space-y-3">
                {triages.length === 0 ? (
                  <p className="rounded-sm border border-dashed border-[#CFC7B7] bg-white p-6 text-center text-xs text-slate-500">
                    Nenhuma triagem nova ainda. Preencha o formulário de triagem abaixo para vê-la aparecer aqui em tempo real!
                  </p>
                ) : (
                  triages.map((t) => (
                    <div
                      key={t.protocol}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#DDD6C7] bg-white p-4"
                    >
                      <div>
                        <div className="font-mono text-[11px] font-bold text-[#9A7738]">
                          {t.protocol} · {t.profile} · {t.urgency}
                        </div>
                        <div className="mt-0.5 text-sm font-bold text-[#0F1E36]">
                          {t.name} ({t.phone}) — {t.area}
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{t.summary}</p>
                      </div>
                      {t.converted ? (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                          Convertido em Caso ✓
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => convertTriageToCase(t)}
                          className="rounded-sm bg-[#0F1E36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B3156]"
                        >
                          Converter em Caso Ativo
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
        </DemoPortalLayout>
      ) : (
        <>
          {/* Hero Section */}
      <section className="border-b border-[#E5E0D5] bg-[#0F1E36] text-[#F8F7F4]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-[#B8924A]/40 bg-[#B8924A]/10 px-3 py-1 text-[11px] font-medium tracking-widest text-[#E2C285] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Segurança Jurídica &amp; Inteligência Fiscal</span>
            </div>

            <h1 className="mt-6 font-serif text-3xl font-semibold leading-[1.15] text-white sm:text-5xl">
              Decisões empresariais e patrimoniais com clareza técnica e respaldo legal.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Atuamos de forma consultiva e contenciosa para empresas e famílias em{' '}
              <strong className="font-medium text-white">{client.cidade}</strong>, com Portal do
              Cliente integrado para acompanhamento de processos, guias fiscais e documentos.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('jur-triagem')}
                className="rounded-sm bg-[#B8924A] px-6 py-3 text-xs font-semibold tracking-wider text-[#0F1E36] uppercase transition hover:bg-[#C9A35B]"
              >
                Solicitar Análise Inicial
              </button>
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="rounded-sm border border-white/25 px-6 py-3 text-xs font-semibold tracking-wider text-white uppercase transition hover:border-white/50"
              >
                Testar Portal do Cliente / Sócio
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-sm border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <div className="grid grid-cols-2 gap-4">
                <div className="border-b border-white/10 pb-4">
                  <div className="font-serif text-3xl font-semibold text-[#E2C285]">14+</div>
                  <div className="mt-1 text-xs text-slate-300">Anos de atuação técnica</div>
                </div>
                <div className="border-b border-white/10 pb-4">
                  <div className="font-serif text-3xl font-semibold text-[#E2C285]">
                    +1.200
                  </div>
                  <div className="mt-1 text-xs text-slate-300">
                    Empresas e clientes assessorados
                  </div>
                </div>
                <div className="pt-1">
                  <div className="font-serif text-2xl font-semibold text-white">2h úteis</div>
                  <div className="mt-1 text-xs text-slate-300">Retorno médio da triagem</div>
                </div>
                <div className="pt-1">
                  <div className="font-serif text-2xl font-semibold text-white">100%</div>
                  <div className="mt-1 text-xs text-slate-300">Processos e guias online</div>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-slate-300">
                <MapPin className="h-4 w-4 shrink-0 text-[#E2C285]" />
                <span>{client.endereco}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Practice Areas */}
      <section id="jur-areas" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold tracking-[0.2em] text-[#9A7738] uppercase">
            Especialidades
          </div>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-[#0F1E36] sm:text-3xl">
            Áreas de atuação objetivas, sem juridiquês
          </h2>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            {PRACTICE_AREAS.map((area) => {
              const Icon = area.icon;
              const active = area.id === activeArea;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => setActiveArea(area.id)}
                  className={`flex w-full items-center gap-3.5 rounded-sm border p-4 text-left transition ${
                    active
                      ? 'border-[#0F1E36] bg-[#0F1E36] text-white shadow-sm'
                      : 'border-[#E5E0D5] bg-white text-[#0F1E36] hover:border-[#B8924A]'
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-[#E2C285]' : 'text-[#9A7738]'}`} />
                  <div>
                    <div className="text-sm font-semibold">{area.title}</div>
                    <div className={`text-[11px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                      {area.tag}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-sm border border-[#E5E0D5] bg-white p-6 sm:p-8 lg:col-span-7">
            <span className="inline-block bg-[#F3EFE6] px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#9A7738] uppercase">
              {currentArea.tag}
            </span>
            <h3 className="mt-3 font-serif text-2xl font-semibold text-[#0F1E36]">
              {currentArea.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{currentArea.summary}</p>

            <div className="mt-6 border-t border-[#E5E0D5] pt-5">
              <div className="text-xs font-semibold tracking-wider text-[#0F1E36] uppercase">
                O que entregamos nesta frente
              </div>
              <ul className="mt-3 space-y-2.5">
                {currentArea.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7738]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                setTriageArea(currentArea.title);
                scrollToSection('jur-triagem');
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#0F1E36] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#1B3156]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Triar caso nesta área</span>
            </button>
          </div>
        </div>
      </section>

      {/* Partners */}
      <section id="jur-socios" className="border-y border-[#E5E0D5] bg-white py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold tracking-[0.2em] text-[#9A7738] uppercase">
                Corpo Técnico
              </div>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#0F1E36] sm:text-3xl">
                Sócios responsáveis pelo atendimento
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-slate-500">
              <Users className="h-4 w-4 text-[#9A7738]" />
              <span>Atendimento direto com especialistas, sem repasse genérico</span>
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {PARTNERS.map((partner) => (
              <div key={partner.name} className="rounded-sm border border-[#E5E0D5] bg-[#F8F7F4] p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-[#0F1E36] font-serif text-base font-semibold text-[#E2C285]">
                    {partner.name
                      .replace(/^Dr[a]?\.\s*/, '')
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-sm bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#0F1E36] ring-1 ring-[#E5E0D5]">
                    <Award className="h-3 w-3 text-[#9A7738]" />
                    {partner.reg}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-[#0F1E36]">{partner.name}</h3>
                <div className="mt-0.5 text-xs font-medium text-[#9A7738]">{partner.role}</div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">{partner.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Simple Triage Channel */}
      <section id="jur-triagem" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="text-xs font-semibold tracking-[0.2em] text-[#9A7738] uppercase">
              Canal de Triagem
            </div>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#0F1E36] sm:text-3xl">
              Explique sua necessidade em menos de 1 minuto
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Sua triagem gera um protocolo e cai automaticamente na fila interna do Painel do Sócio
              (clique em <strong>Portal</strong> no topo para testar a visão do escritório).
            </p>

            <div className="mt-6 space-y-3 text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <Lock className="h-4 w-4 text-[#9A7738]" />
                <span>Informações protegidas por sigilo profissional (LGPD &amp; OAB)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#9A7738]" />
                <span>Retorno em até 2 horas úteis (Seg a Sex, 08h às 18h)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#9A7738]" />
                <span>{client.telFormatted}</span>
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-[#E5E0D5] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            {protocol ? (
              <div className="py-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <div className="mt-3 font-mono text-xs font-semibold text-[#9A7738]">
                  PROTOCOLO {protocol}
                </div>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#0F1E36]">
                  Triagem registrada na fila do escritório
                </h3>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-600">
                  Resumo enviado para a fila de <strong>{triageArea}</strong>. Você pode entrar como{' '}
                  <strong>Sócio</strong> no botão Portal para converter esta triagem em caso ativo,
                  ou enviar no WhatsApp.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a
                    href={triageWhatsAppUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-[#0F1E36] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#1B3156]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#E2C285]" />
                    <span>Enviar protocolo no WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setProtocol(null)}
                    className="rounded-sm border border-[#E5E0D5] px-4 py-3 text-xs font-medium text-slate-600 hover:text-[#0F1E36]"
                  >
                    Nova triagem
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleTriageSubmit} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#0F1E36] uppercase">
                      Você é
                    </label>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {(['Empresa (PJ)', 'Pessoa Física (PF)'] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setProfileType(p)}
                          className={`rounded-sm border py-2 text-xs font-medium transition ${
                            profileType === p
                              ? 'border-[#0F1E36] bg-[#0F1E36] text-white'
                              : 'border-[#E5E0D5] bg-[#F8F7F4] text-slate-700'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#0F1E36] uppercase">
                      Urgência
                    </label>
                    <select
                      value={urgency}
                      onChange={(e) =>
                        setUrgency(e.target.value as 'Normal' | 'Urgente (prazo em andamento)')
                      }
                      className="mt-1.5 w-full rounded-sm border border-[#E5E0D5] bg-[#F8F7F4] px-3 py-2 text-xs text-[#0F1E36] outline-none focus:border-[#0F1E36]"
                    >
                      <option value="Normal">Normal (consulta / planejamento)</option>
                      <option value="Urgente (prazo em andamento)">Urgente (prazo em andamento)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#0F1E36] uppercase">
                    Área relacionada
                  </label>
                  <select
                    value={triageArea}
                    onChange={(e) => setTriageArea(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-[#E5E0D5] bg-[#F8F7F4] px-3 py-2 text-xs text-[#0F1E36] outline-none focus:border-[#0F1E36]"
                  >
                    {PRACTICE_AREAS.map((a) => (
                      <option key={a.id} value={a.title}>
                        {a.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#0F1E36] uppercase">
                      Nome completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Seu nome"
                      className="mt-1.5 w-full rounded-sm border border-[#E5E0D5] bg-[#F8F7F4] px-3 py-2 text-xs text-[#0F1E36] outline-none focus:border-[#0F1E36]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#0F1E36] uppercase">
                      WhatsApp / Telefone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="(83) 99999-9999"
                      className="mt-1.5 w-full rounded-sm border border-[#E5E0D5] bg-[#F8F7F4] px-3 py-2 text-xs text-[#0F1E36] outline-none focus:border-[#0F1E36]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#0F1E36] uppercase">
                    Breve resumo da demanda
                  </label>
                  <textarea
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Ex: Precisamos revisar o regime tributário da empresa ou analisar um contrato..."
                    className="mt-1.5 w-full rounded-sm border border-[#E5E0D5] bg-[#F8F7F4] px-3 py-2 text-xs text-[#0F1E36] outline-none focus:border-[#0F1E36]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-sm bg-[#0F1E36] py-3 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-[#1B3156]"
                >
                  Gerar Protocolo de Triagem
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="jur-faq" className="border-t border-[#E5E0D5] bg-white py-14">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <h2 className="text-center font-serif text-2xl font-semibold text-[#0F1E36]">
            Perguntas frequentes
          </h2>
          <div className="mt-6 space-y-2.5">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="rounded-sm border border-[#E5E0D5] bg-[#F8F7F4]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-xs font-semibold text-[#0F1E36] sm:text-sm"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#9A7738] transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="border-t border-[#E5E0D5] px-5 py-3.5 text-xs leading-relaxed text-slate-600">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#0F1E36] py-8 text-center text-xs text-slate-400">
        {client.nome} · {client.endereco} · Atendimento consultivo presencial e online.
      </footer>
        </>
      )}
    </div>
  );
}
