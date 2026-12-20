import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  DollarSign,
  FileText,
  GraduationCap,
  GripVertical,
  Kanban,
  LayoutDashboard,
  LogIn,
  LogOut,
  Megaphone,
  MessageSquare,
  PlayCircle,
  Plus,
  Printer,
  Search,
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

interface EscolaDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type CourseCategory = 'Todos' | 'Tecnologia' | 'Idiomas' | 'Vestibular' | 'Gestão';
type EnrollmentStage = 'Interessado' | 'Visita / Aula Teste' | 'Documentação' | 'Matriculado';

interface CourseItem {
  id: string;
  title: string;
  category: Exclude<CourseCategory, 'Todos'>;
  format: 'Ao Vivo + Gravado' | '100% Online' | 'Presencial + AVA';
  hours: string;
  priceMonthly: number;
  rating: string;
  students: number;
  instructor: string;
  desc: string;
  lessons: { id: string; title: string; duration: string }[];
}

interface EnrollmentLead {
  id: string;
  studentName: string;
  courseTitle: string;
  stage: EnrollmentStage;
  detail: string;
  valueMonthly: number;
}

interface TuitionInvoice {
  id: string;
  month: string;
  course: string;
  amount: number;
  dueDate: string;
  status: 'pago' | 'pendente';
}

interface GradeItem {
  subject: string;
  n1: number;
  n2: number;
  attendance: number;
}

const STORAGE_KEY = 'demo-escola-cursos-v1';

const STAGES: EnrollmentStage[] = [
  'Interessado',
  'Visita / Aula Teste',
  'Documentação',
  'Matriculado',
];

const INITIAL_COURSES: CourseItem[] = [
  {
    id: 'c-fullstack',
    title: 'Formação Full Stack TypeScript & IA',
    category: 'Tecnologia',
    format: 'Ao Vivo + Gravado',
    hours: '120h',
    priceMonthly: 249,
    rating: '4.9',
    students: 412,
    instructor: 'Prof. Ricardo Nóbrega',
    desc: 'Do React/Next.js ao back-end em Node.js, bancos SQL e integração com APIs de IA em projetos reais.',
    lessons: [
      { id: 'l1', title: '01. Arquitetura Web Moderna e TypeScript', duration: '28 min' },
      { id: 'l2', title: '02. Interfaces Responsivas com React & Tailwind', duration: '42 min' },
      { id: 'l3', title: '03. APIs REST, Autenticação JWT e PostgreSQL', duration: '50 min' },
      { id: 'l4', title: '04. Deploy em Produção e Observabilidade', duration: '35 min' },
    ],
  },
  {
    id: 'c-ingles',
    title: 'Inglês Técnico & Conversação para Carreira',
    category: 'Idiomas',
    format: 'Presencial + AVA',
    hours: '80h',
    priceMonthly: 189,
    rating: '4.9',
    students: 630,
    instructor: 'Profª. Amanda Cordeiro',
    desc: 'Aulas práticas focadas em entrevistas, apresentações, leitura técnica e fluência no dia a dia.',
    lessons: [
      { id: 'i1', title: '01. Apresentação Profissional e Entrevistas', duration: '25 min' },
      { id: 'i2', title: '02. Reuniões Diárias e Vocabulário Técnico', duration: '32 min' },
      { id: 'i3', title: '03. Escrita de E-mails e Documentação', duration: '28 min' },
    ],
  },
  {
    id: 'c-enem',
    title: 'Intensivo ENEM & Redação Nota 1000',
    category: 'Vestibular',
    format: 'Presencial + AVA',
    hours: '200h',
    priceMonthly: 299,
    rating: '5.0',
    students: 890,
    instructor: 'Prof. Marcelo Tavares',
    desc: 'Simulados TRI quinzenais, correção detalhada de redação em 48h e plantão diário de dúvidas.',
    lessons: [
      { id: 'e1', title: '01. Estrutura Dissertativa-Argumentativa', duration: '38 min' },
      { id: 'e2', title: '02. Matemática Aplicada e Estratégia TRI', duration: '45 min' },
      { id: 'e3', title: '03. Ciências da Natureza — Questões Recorrentes', duration: '40 min' },
    ],
  },
  {
    id: 'c-gestao',
    title: 'Gestão de Negócios, Tráfego & Finanças',
    category: 'Gestão',
    format: '100% Online',
    hours: '64h',
    priceMonthly: 169,
    rating: '4.8',
    students: 315,
    instructor: 'Profª. Camila Queiroz',
    desc: 'Fluxo de caixa, precificação, funil comercial e gestão de equipes para empreendedores e líderes.',
    lessons: [
      { id: 'g1', title: '01. Precificação e Margem de Contribuição', duration: '30 min' },
      { id: 'g2', title: '02. Funil de Vendas e CRM na Prática', duration: '34 min' },
      { id: 'g3', title: '03. Indicadores Financeiros e DRE Simplificada', duration: '29 min' },
    ],
  },
];

const INITIAL_LEADS: EnrollmentLead[] = [
  {
    id: 'ld-1',
    studentName: 'Lucas Andrade',
    courseTitle: 'Formação Full Stack TypeScript & IA',
    stage: 'Matriculado',
    detail: 'Matrícula online confirmada · Plano Mensal',
    valueMonthly: 249,
  },
  {
    id: 'ld-2',
    studentName: 'Beatriz Oliveira',
    courseTitle: 'Intensivo ENEM & Redação Nota 1000',
    stage: 'Visita / Aula Teste',
    detail: 'Aula experimental agendada para amanhã 18h',
    valueMonthly: 299,
  },
  {
    id: 'ld-3',
    studentName: 'Gabriel Moura',
    courseTitle: 'Inglês Técnico & Conversação para Carreira',
    stage: 'Interessado',
    detail: 'Solicitou grade curricular pelo site',
    valueMonthly: 189,
  },
  {
    id: 'ld-4',
    studentName: 'Mariana Costa',
    courseTitle: 'Gestão de Negócios, Tráfego & Finanças',
    stage: 'Documentação',
    detail: 'RG e comprovante enviados · aguardando Pix',
    valueMonthly: 169,
  },
];

const INITIAL_INVOICES: TuitionInvoice[] = [
  { id: 'inv-1', month: 'Novembro / 2026', course: 'Formação Full Stack TypeScript & IA', amount: 249, dueDate: '10/11/2026', status: 'pago' },
  { id: 'inv-2', month: 'Dezembro / 2026', course: 'Formação Full Stack TypeScript & IA', amount: 249, dueDate: '10/12/2026', status: 'pendente' },
  { id: 'inv-3', month: 'Janeiro / 2027', course: 'Formação Full Stack TypeScript & IA', amount: 249, dueDate: '10/01/2027', status: 'pendente' },
];

const INITIAL_GRADES: GradeItem[] = [
  { subject: 'Arquitetura Web & TypeScript', n1: 9.2, n2: 9.5, attendance: 96 },
  { subject: 'React, Next.js & UI Design', n1: 8.8, n2: 9.4, attendance: 92 },
  { subject: 'APIs Node.js & PostgreSQL', n1: 9.0, n2: 9.0, attendance: 100 },
  { subject: 'Projeto Integrador & Deploy', n1: 9.5, n2: 9.8, attendance: 95 },
];

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'th-sec',
    contactName: 'Secretaria Acadêmica',
    contactRole: 'Matrículas, declarações e financeiro',
    unreadByClient: 0,
    unreadByAdmin: 0,
    messages: [
      {
        id: 'm1',
        sender: 'admin',
        author: 'Secretaria Acadêmica',
        text: 'Olá, Lucas! Bem-vindo ao Portal do Aluno. Se precisar de declaração de matrícula ou 2ª via de boleto/Pix, é só chamar por aqui.',
        time: '09:15',
      },
    ],
  },
  {
    id: 'th-prof',
    contactName: 'Prof. Ricardo Nóbrega',
    contactRole: 'Coordenação Full Stack',
    unreadByClient: 1,
    unreadByAdmin: 0,
    messages: [
      {
        id: 'm2',
        sender: 'admin',
        author: 'Prof. Ricardo Nóbrega',
        text: 'Oi Lucas! A aula 04 de Deploy e Observabilidade já está liberada no seu AVA. Bom estudo!',
        time: '14:10',
      },
    ],
  },
];

export function EscolaDemoPage({ params, onNavigate }: EscolaDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Instituto Horizonte Educação',
    bairro: 'Alto Branco',
    nota: '4.9',
    aval: '520',
    tel: '83999957453',
    endereco: 'Alto Branco, Campina Grande - PB',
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

  const [studentTab, setStudentTab] = useState<'ava' | 'boletim' | 'financeiro' | 'chat'>('ava');
  const [adminTab, setAdminTab] = useState<'funil' | 'cursos' | 'financeiro' | 'comunicados'>('funil');

  const [category, setCategory] = useState<CourseCategory>('Todos');
  const [search, setSearch] = useState('');
  const [enrollModalCourse, setEnrollModalCourse] = useState<CourseItem | null>(null);
  const [enrollName, setEnrollName] = useState('Lucas Andrade');
  const [enrollPhone, setEnrollPhone] = useState('(83) 99995-7453');
  const [enrollPlan, setEnrollPlan] = useState<'mensal' | 'semestral'>('mensal');
  const [contractAccepted, setContractAccepted] = useState(true);

  const [courses, setCourses] = useState<CourseItem[]>(
    () => (saved?.courses as CourseItem[] | undefined) ?? INITIAL_COURSES,
  );
  const [leads, setLeads] = useState<EnrollmentLead[]>(
    () => (saved?.leads as EnrollmentLead[] | undefined) ?? INITIAL_LEADS,
  );
  const [completedLessons, setCompletedLessons] = useState<string[]>(
    () => (saved?.completedLessons as string[] | undefined) ?? ['l1', 'l2', 'l3'],
  );
  const [activeLessonId, setActiveLessonId] = useState<string>('l4');
  const [invoices, setInvoices] = useState<TuitionInvoice[]>(
    () => (saved?.invoices as TuitionInvoice[] | undefined) ?? INITIAL_INVOICES,
  );
  const [announcements, setAnnouncements] = useState<Array<{ id: string; title: string; body: string; date: string }>>(
    () =>
      (saved?.announcements as Array<{ id: string; title: string; body: string; date: string }> | undefined) ?? [
        {
          id: 'an-1',
          title: 'Calendário de Avaliações e Projetos Finais',
          body: 'As entregas do módulo de APIs e Deploy acontecem até sexta-feira às 23h59 pelo AVA.',
          date: 'Hoje · 08:30',
        },
      ],
  );
  const [threads, setThreads] = useState<ChatThread[]>(
    () => (saved?.threads as ChatThread[] | undefined) ?? INITIAL_THREADS,
  );
  const [activeThreadId, setActiveThreadId] = useState(INITIAL_THREADS[0].id);
  const [notifications, setNotifications] = useState<DemoNotification[]>(
    () => (saved?.notifications as DemoNotification[] | undefined) ?? [],
  );

  // Drag & Drop state for Admin Enrollment Funnel
  const [draggingLeadId, setDraggingLeadId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<EnrollmentStage | null>(null);

  // Admin new course form
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseCat, setNewCourseCat] = useState<Exclude<CourseCategory, 'Todos'>>('Tecnologia');
  const [newCoursePrice, setNewCoursePrice] = useState('219');

  // Admin broadcast announcement
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          courses,
          leads,
          completedLessons,
          invoices,
          announcements,
          threads,
          notifications,
        }),
      );
    } catch {
      // ignore storage errors
    }
  }, [courses, leads, completedLessons, invoices, announcements, threads, notifications]);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  function pushNotification(targetRole: 'client' | 'admin', title: string, body: string, actionTab?: string) {
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [
      { id: `en-${Date.now()}-${Math.random()}`, targetRole, title, body, time, read: false, actionTab },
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
      name: view === 'admin' ? `Coordenação · ${client.nome}` : 'Lucas Andrade (Aluno)',
      email: view === 'admin' ? 'secretaria@escola.demo' : 'aluno@escola.demo',
    });
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetDemo() {
    window.localStorage.removeItem(STORAGE_KEY);
    setCourses(INITIAL_COURSES);
    setLeads(INITIAL_LEADS);
    setCompletedLessons(['l1', 'l2', 'l3']);
    setInvoices(INITIAL_INVOICES);
    setAnnouncements([
      {
        id: 'an-1',
        title: 'Calendário de Avaliações e Projetos Finais',
        body: 'As entregas do módulo de APIs e Deploy acontecem até sexta-feira às 23h59 pelo AVA.',
        date: 'Hoje · 08:30',
      },
    ]);
    setThreads(INITIAL_THREADS);
    setNotifications([]);
    notify('Demonstração restaurada para os dados iniciais.');
  }

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const catOk = category === 'Todos' || c.category === category;
      const qOk = !q || c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [courses, category, search]);

  const primaryCourse = courses[0];
  const progressPct = Math.round(
    (primaryCourse.lessons.filter((l) => completedLessons.includes(l.id)).length /
      Math.max(1, primaryCourse.lessons.length)) *
      100,
  );
  const currentLesson =
    primaryCourse.lessons.find((l) => l.id === activeLessonId) ?? primaryCourse.lessons[0];

  function toggleLessonDone(id: string) {
    setCompletedLessons((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      notify(exists ? 'Aula desmarcada.' : 'Progresso salvo no seu AVA!');
      return next;
    });
  }

  function handleEnrollSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!enrollModalCourse || !enrollName.trim() || !contractAccepted) return;
    const finalPrice =
      enrollPlan === 'semestral'
        ? Math.round(enrollModalCourse.priceMonthly * 0.85)
        : enrollModalCourse.priceMonthly;
    setLeads((prev) => [
      {
        id: `ld-${Date.now()}`,
        studentName: enrollName.trim(),
        courseTitle: enrollModalCourse.title,
        stage: 'Matriculado',
        detail: `Matrícula online (${enrollPlan === 'semestral' ? 'Semestral -15%' : 'Mensal'}) · ${enrollPhone}`,
        valueMonthly: finalPrice,
      },
      ...prev,
    ]);
    setInvoices((prev) => [
      {
        id: `inv-${Date.now()}`,
        month: 'Matrícula Atual',
        course: enrollModalCourse.title,
        amount: finalPrice,
        dueDate: 'Hoje (Pix)',
        status: 'pago',
      },
      ...prev,
    ]);
    pushNotification(
      'admin',
      `Nova matrícula online · ${enrollName.trim()}`,
      `${enrollModalCourse.title} (${enrollPlan})`,
      'funil',
    );
    setEnrollModalCourse(null);
    notify('Matrícula confirmada! Seu acesso ao Portal do Aluno já está liberado.');
    handleQuickRole('client');
  }

  function payInvoice(id: string) {
    const target = invoices.find((i) => i.id === id);
    if (!target || target.status === 'pago') return;
    setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'pago' } : i)));
    pushNotification('admin', `Mensalidade paga via Pix · ${target.month}`, `R$ ${target.amount} compensado.`, 'financeiro');
    notify(`Pagamento Pix de R$ ${target.amount} confirmado!`);
  }

  function moveLeadToStage(id: string, targetStage: EnrollmentStage) {
    const existing = leads.find((l) => l.id === id);
    if (!existing || existing.stage === targetStage) return;
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage: targetStage } : l)));
    notify(`Aluno movido para "${targetStage}".`);
  }

  function moveLeadDelta(id: string, delta: -1 | 1) {
    const existing = leads.find((l) => l.id === id);
    if (!existing) return;
    const idx = STAGES.indexOf(existing.stage);
    const next = STAGES[Math.max(0, Math.min(STAGES.length - 1, idx + delta))];
    moveLeadToStage(id, next);
  }

  function handleAddCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;
    const price = Number(newCoursePrice) || 199;
    setCourses((prev) => [
      {
        id: `c-${Date.now()}`,
        title: newCourseTitle.trim(),
        category: newCourseCat,
        format: 'Ao Vivo + Gravado',
        hours: '60h',
        priceMonthly: price,
        rating: '5.0',
        students: 1,
        instructor: 'Coordenação Acadêmica',
        desc: 'Turma nova publicada diretamente pelo painel da secretaria com acesso imediato ao AVA.',
        lessons: [
          { id: `nl-${Date.now()}-1`, title: '01. Aula Inaugural e Trilha', duration: '25 min' },
          { id: `nl-${Date.now()}-2`, title: '02. Fundamentos Práticos', duration: '40 min' },
        ],
      },
      ...prev,
    ]);
    setNewCourseTitle('');
    notify('Novo curso publicado na vitrine do site!');
  }

  function handleSendAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    setAnnouncements((prev) => [
      { id: `an-${Date.now()}`, title: annTitle.trim(), body: annBody.trim(), date: 'Agora' },
      ...prev,
    ]);
    pushNotification('client', `Comunicado · ${annTitle.trim()}`, annBody.trim(), 'chat');
    setAnnTitle('');
    setAnnBody('');
    notify('Comunicado enviado para todos os alunos e responsáveis!');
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
                  id: `em-${Date.now()}`,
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
      `Nova mensagem · ${target?.contactName ?? 'Secretaria'}`,
      text,
      role === 'admin' ? 'chat' : 'comunicados',
    );
    notify('Mensagem enviada.');
  }

  const paidRevenue = invoices.filter((i) => i.status === 'pago').reduce((s, i) => s + i.amount, 0);
  const pendingRevenue = invoices.filter((i) => i.status === 'pendente').reduce((s, i) => s + i.amount, 0);
  const currentQuickView: QuickRoleView =
    activeView === 'public' ? 'public' : session?.role === 'admin' ? 'admin' : 'client';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      <DemoRoleBar
        currentView={currentQuickView}
        onSelectView={handleQuickRole}
        publicLabel="Site & Cursos"
        clientLabel="Portal do Aluno (AVA)"
        adminLabel="Secretaria & Gestão"
        onReset={resetDemo}
        notifications={notifications}
        onNotificationClick={(n) => {
          setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
          handleQuickRole(n.targetRole);
          if (n.targetRole === 'client' && n.actionTab) setStudentTab(n.actionTab as typeof studentTab);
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
        clientLabel="Aluno / Responsável"
        adminLabel="Secretaria / Coordenação"
        theme="sky"
      />

      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-slate-950">{client.nome}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                Ensino &amp; Plataforma AVA
              </div>
            </div>
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-6 text-xs font-semibold text-slate-600 md:flex">
              <button type="button" onClick={() => scrollToSection('cursos')} className="hover:text-indigo-600">
                Cursos &amp; Trilhas
              </button>
              <button type="button" onClick={() => scrollToSection('metodologia')} className="hover:text-indigo-600">
                Metodologia &amp; AVA
              </button>
              <button type="button" onClick={() => handleQuickRole('client')} className="hover:text-indigo-600">
                Área do Aluno
              </button>
            </nav>
          )}

          <div className="flex items-center gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>{activeView === 'portal' ? 'Ver Cursos' : 'Meu Portal'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:border-rose-300 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Portal AVA</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setEnrollModalCourse(courses[0])}
                className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Matrícula Online
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== AUTHENTICATED PORTALS ==================== */}
      {session && activeView === 'portal' ? (
        session.role === 'admin' ? (
          <DemoPortalLayout
            variant="indigo"
            badge="Secretaria & Gestão"
            title={client.nome}
            subtitle="Funil de matrículas arrastável, turmas, financeiro e comunicados para alunos e pais."
            activeId={adminTab}
            onSelect={(id) => setAdminTab(id as typeof adminTab)}
            onBackToSite={() => setActiveView('public')}
            backLabel="Voltar para Vitrine de Cursos"
            items={[
              { id: 'funil', label: 'Funil de Matrículas', icon: Kanban, badge: leads.length },
              { id: 'cursos', label: 'Cursos & Turmas', icon: BookOpen, badge: courses.length },
              {
                id: 'financeiro',
                label: 'Financeiro & Pix',
                icon: DollarSign,
                badge: invoices.filter((i) => i.status === 'pendente').length,
              },
              {
                id: 'comunicados',
                label: 'Comunicados & Chat',
                icon: Megaphone,
                badge: threads.reduce((s, t) => s + t.unreadByAdmin, 0),
              },
            ]}
          >
            {adminTab === 'funil' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-950">Funil Comercial de Matrículas</h2>
                    <p className="text-xs text-slate-500">
                      Arraste os cards entre colunas ou use os botões para atualizar a etapa de cada aluno.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    <GripVertical className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Drag &amp; Drop ativo</span>
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {STAGES.map((stage) => {
                    const stageLeads = leads.filter((l) => l.stage === stage);
                    const isOver = dragOverStage === stage;
                    return (
                      <div
                        key={stage}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverStage !== stage) setDragOverStage(stage);
                        }}
                        onDragLeave={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOverStage(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const droppedId = e.dataTransfer.getData('text/plain') || draggingLeadId;
                          if (droppedId) moveLeadToStage(droppedId, stage);
                          setDraggingLeadId(null);
                          setDragOverStage(null);
                        }}
                        className={`flex min-h-[250px] flex-col rounded-2xl border p-3 transition ${
                          isOver
                            ? 'border-indigo-400 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                            : 'border-slate-200/80 bg-white shadow-xs'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                          <span>{stage}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] tabular-nums text-slate-600">
                            {stageLeads.length}
                          </span>
                        </div>
                        <div className="mt-3 flex-1 space-y-2.5">
                          {stageLeads.map((l) => (
                            <div
                              key={l.id}
                              draggable
                              onDragStart={(e) => {
                                setDraggingLeadId(l.id);
                                e.dataTransfer.setData('text/plain', l.id);
                              }}
                              onDragEnd={() => {
                                setDraggingLeadId(null);
                                setDragOverStage(null);
                              }}
                              className="cursor-grab rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-xs transition hover:border-indigo-300 hover:bg-white active:cursor-grabbing"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="font-bold text-slate-900">{l.studentName}</div>
                                <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              </div>
                              <div className="mt-0.5 text-[11px] font-semibold text-indigo-600">{l.courseTitle}</div>
                              <div className="mt-1 text-[11px] text-slate-500">{l.detail}</div>
                              <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-2">
                                <span className="font-mono-tech text-[11px] font-bold text-emerald-700">
                                  R$ {l.valueMonthly}/mês
                                </span>
                                <div className="flex gap-1.5">
                                  {stage !== 'Interessado' && (
                                    <button
                                      type="button"
                                      onClick={() => moveLeadDelta(l.id, -1)}
                                      className="text-[10px] font-semibold text-slate-500 hover:text-slate-900"
                                    >
                                      ←
                                    </button>
                                  )}
                                  {stage !== 'Matriculado' && (
                                    <button
                                      type="button"
                                      onClick={() => moveLeadDelta(l.id, 1)}
                                      className="text-[10px] font-bold text-indigo-600 hover:underline"
                                    >
                                      Avançar →
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                          {stageLeads.length === 0 && (
                            <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-slate-200 text-[11px] text-slate-400">
                              Solte um aluno aqui
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {adminTab === 'cursos' && (
              <div className="space-y-5">
                <form onSubmit={handleAddCourse} className="rounded-2xl border border-slate-200/80 bg-white p-5">
                  <h3 className="text-sm font-bold text-slate-950">Publicar Novo Curso / Turma</h3>
                  <p className="text-xs text-slate-500">Aparece imediatamente na vitrine pública para matrícula online.</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      value={newCourseTitle}
                      onChange={(e) => setNewCourseTitle(e.target.value)}
                      placeholder="Nome do curso ou turma..."
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500 sm:col-span-2"
                    />
                    <select
                      value={newCourseCat}
                      onChange={(e) => setNewCourseCat(e.target.value as Exclude<CourseCategory, 'Todos'>)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    >
                      <option value="Tecnologia">Tecnologia</option>
                      <option value="Idiomas">Idiomas</option>
                      <option value="Vestibular">Vestibular</option>
                      <option value="Gestão">Gestão</option>
                    </select>
                    <input
                      type="number"
                      value={newCoursePrice}
                      onChange={(e) => setNewCoursePrice(e.target.value)}
                      placeholder="Mensalidade R$"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Publicar na Vitrine</span>
                  </button>
                </form>

                <div className="grid gap-3 sm:grid-cols-2">
                  {courses.map((c) => (
                    <div key={c.id} className="rounded-2xl border border-slate-200/80 bg-white p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                          {c.category}
                        </span>
                        <span className="font-mono-tech text-xs font-bold text-slate-900">
                          R$ {c.priceMonthly}/mês
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-bold text-slate-950">{c.title}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {c.instructor} · {c.hours} · {c.students} alunos ativos
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === 'financeiro' && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                    <div className="text-xs font-medium text-slate-500">Recebido (Pix / Cartão)</div>
                    <div className="mt-1 font-mono-tech text-2xl font-bold text-emerald-600">
                      R$ {paidRevenue.toLocaleString('pt-BR')}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                    <div className="text-xs font-medium text-slate-500">Em Aberto / A Vencer</div>
                    <div className="mt-1 font-mono-tech text-2xl font-bold text-amber-600">
                      R$ {pendingRevenue.toLocaleString('pt-BR')}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                    <div className="text-xs font-medium text-slate-500">Alunos Matriculados</div>
                    <div className="mt-1 font-mono-tech text-2xl font-bold text-indigo-600">
                      {leads.filter((l) => l.stage === 'Matriculado').length} ativos
                    </div>
                  </div>
                </div>

                <DemoMiniChart
                  title="Receita Mensal de Matrículas"
                  subtitle="Mensalidades recorrentes + novos cursos online (R$ mil)"
                  accentBarClass="bg-indigo-600"
                  data={[
                    { label: 'Jul', value: 28, display: '28k' },
                    { label: 'Ago', value: 34, display: '34k' },
                    { label: 'Set', value: 39, display: '39k' },
                    { label: 'Out', value: 42, display: '42k' },
                    { label: 'Nov', value: 48, display: '48k' },
                    { label: 'Dez', value: 56, display: '56k' },
                  ]}
                />

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                  <div className="text-sm font-bold text-slate-950">Controle de Mensalidades</div>
                  <div className="mt-3 divide-y divide-slate-100">
                    {invoices.map((inv) => (
                      <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                        <div>
                          <div className="font-bold text-slate-900">{inv.month} · {inv.course}</div>
                          <div className="text-slate-500">Vencimento: {inv.dueDate} · R$ {inv.amount}</div>
                        </div>
                        {inv.status === 'pago' ? (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">
                            Pago ✓
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => payInvoice(inv.id)}
                            className="rounded-xl bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700"
                          >
                            Dar Baixa Manual
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'comunicados' && (
              <div className="space-y-5">
                <form onSubmit={handleSendAnnouncement} className="rounded-2xl border border-slate-200/80 bg-white p-5">
                  <h3 className="text-sm font-bold text-slate-950">Enviar Comunicado para Alunos e Responsáveis</h3>
                  <div className="mt-3 grid gap-3">
                    <input
                      type="text"
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      placeholder="Título do comunicado (ex: Recesso de fim de ano)..."
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    />
                    <textarea
                      rows={2}
                      value={annBody}
                      onChange={(e) => setAnnBody(e.target.value)}
                      placeholder="Mensagem completa que será exibida no Portal do Aluno..."
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    Disparar Comunicado
                  </button>
                </form>

                <DemoChatPanel
                  role="admin"
                  threads={threads}
                  activeThreadId={activeThreadId}
                  onSelectThread={selectThread}
                  onSendToThread={sendChatMessage}
                  title="Atendimento Secretaria & Professores"
                  subtitle="Sincronizado com o Portal do Aluno"
                  quickReplies={[
                    'Declaração de matrícula liberada no seu portal!',
                    'Seu pagamento Pix já foi compensado com sucesso.',
                    'A gravação da aula ao vivo já está disponível no AVA.',
                  ]}
                  accentBg="bg-indigo-600"
                  surfaceBg="bg-slate-50"
                />
              </div>
            )}
          </DemoPortalLayout>
        ) : (
          <DemoPortalLayout
            variant="indigo"
            badge="Portal do Aluno (AVA)"
            title="Lucas Andrade"
            subtitle={`Acompanhe suas aulas, progresso de certificado, notas, mensalidades e chat com ${client.nome}.`}
            activeId={studentTab}
            onSelect={(id) => setStudentTab(id as typeof studentTab)}
            onBackToSite={() => setActiveView('public')}
            backLabel="Ver Catálogo de Cursos"
            items={[
              { id: 'ava', label: 'Minhas Aulas (AVA)', icon: PlayCircle, badge: `${progressPct}%` },
              { id: 'boletim', label: 'Boletim & Frequência', icon: FileText },
              {
                id: 'financeiro',
                label: 'Mensalidades & Pix',
                icon: CreditCard,
                badge: invoices.filter((i) => i.status === 'pendente').length,
              },
              {
                id: 'chat',
                label: 'Avisos & Secretaria',
                icon: MessageSquare,
                badge: threads.reduce((s, t) => s + t.unreadByClient, 0),
              },
            ]}
          >
            {studentTab === 'ava' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                        Curso em Andamento
                      </span>
                      <h2 className="mt-0.5 text-lg font-extrabold text-slate-950">{primaryCourse.title}</h2>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-tech text-lg font-extrabold text-indigo-600">{progressPct}%</div>
                      <div className="text-[11px] text-slate-500">Concluído</div>
                    </div>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-12">
                  {/* Simulated Video Player */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-7">
                    <div className="flex aspect-video flex-col items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-center text-white">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/20 ring-2 ring-indigo-400">
                        <PlayCircle className="h-8 w-8 text-indigo-300" />
                      </div>
                      <div className="mt-4 text-sm font-bold">{currentLesson.title}</div>
                      <div className="mt-1 text-xs text-slate-300">
                        {primaryCourse.instructor} · {currentLesson.duration} · Player HD sem anúncios
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleLessonDone(currentLesson.id)}
                        className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                          completedLessons.includes(currentLesson.id)
                            ? 'bg-emerald-500 text-white'
                            : 'bg-white text-slate-950 hover:bg-indigo-100'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          {completedLessons.includes(currentLesson.id)
                            ? 'Aula Concluída ✓'
                            : 'Marcar Aula como Concluída'}
                        </span>
                      </button>
                    </div>

                    {progressPct === 100 && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                        <div className="flex items-center gap-2.5">
                          <Award className="h-6 w-6 text-emerald-600" />
                          <div>
                            <div className="text-xs font-extrabold text-emerald-900">
                              Certificado Liberado ({primaryCourse.hours})!
                            </div>
                            <div className="text-[11px] text-emerald-700">
                              Todas as aulas foram concluídas. Emita agora com código de validação.
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>Imprimir Certificado</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Lesson Checklist */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-5">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Trilha de Aulas ({primaryCourse.lessons.length})
                    </div>
                    <div className="mt-3 space-y-2">
                      {primaryCourse.lessons.map((lesson) => {
                        const done = completedLessons.includes(lesson.id);
                        const active = currentLesson.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => setActiveLessonId(lesson.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left text-xs transition ${
                              active
                                ? 'border-indigo-500 bg-indigo-50/70'
                                : 'border-slate-200/80 hover:bg-slate-50'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="truncate font-bold text-slate-900">{lesson.title}</div>
                              <div className="text-[11px] text-slate-500">{lesson.duration}</div>
                            </div>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                done ? 'bg-emerald-500 text-white' : 'border border-slate-300'
                              }`}
                            >
                              {done && <Check className="h-3 w-3" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {studentTab === 'boletim' && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-950">Boletim Acadêmico &amp; Frequência</h2>
                    <p className="text-xs text-slate-500">Período 2026.2 · Situação: Regular / Aprovado</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-400"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Imprimir Boletim</span>
                  </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                        <th className="py-2.5 pr-4">Disciplina / Módulo</th>
                        <th className="py-2.5 px-3">Unid. 1</th>
                        <th className="py-2.5 px-3">Unid. 2</th>
                        <th className="py-2.5 px-3">Média</th>
                        <th className="py-2.5 pl-3">Frequência</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {INITIAL_GRADES.map((g) => {
                        const avg = ((g.n1 + g.n2) / 2).toFixed(1);
                        return (
                          <tr key={g.subject}>
                            <td className="py-3 pr-4 font-bold text-slate-900">{g.subject}</td>
                            <td className="py-3 px-3 font-mono-tech">{g.n1.toFixed(1)}</td>
                            <td className="py-3 px-3 font-mono-tech">{g.n2.toFixed(1)}</td>
                            <td className="py-3 px-3 font-mono-tech font-bold text-indigo-700">{avg}</td>
                            <td className="py-3 pl-3">
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono-tech font-bold text-emerald-700">
                                {g.attendance}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {studentTab === 'financeiro' && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                <h2 className="text-base font-bold text-slate-950">Minhas Mensalidades (Pix Instantâneo)</h2>
                <p className="text-xs text-slate-500">
                  Pagamentos realizados aqui atualizam o financeiro da secretaria em tempo real.
                </p>
                <div className="mt-4 divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{inv.month}</div>
                        <div className="text-slate-500">{inv.course} · Vencimento {inv.dueDate}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tech text-sm font-bold text-slate-900">R$ {inv.amount}</span>
                        {inv.status === 'pago' ? (
                          <span className="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-700">
                            Pago ✓
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => payInvoice(inv.id)}
                            className="rounded-xl bg-indigo-600 px-3.5 py-2 font-bold text-white hover:bg-indigo-700"
                          >
                            Pagar via Pix
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {studentTab === 'chat' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Mural de Comunicados ({announcements.length})
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {announcements.map((a) => (
                      <div key={a.id} className="rounded-xl bg-indigo-50/60 p-3.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-indigo-950">{a.title}</span>
                          <span className="text-[10px] text-slate-500">{a.date}</span>
                        </div>
                        <p className="mt-1 text-slate-600">{a.body}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <DemoChatPanel
                  role="client"
                  threads={threads}
                  activeThreadId={activeThreadId}
                  onSelectThread={selectThread}
                  onSendToThread={sendChatMessage}
                  title={`Atendimento — ${client.nome}`}
                  subtitle="Converse com a secretaria ou coordenação do curso"
                  quickReplies={[
                    'Preciso de uma declaração de matrícula.',
                    'Dúvida sobre o projeto final do módulo.',
                    'Posso alterar o dia de vencimento da mensalidade?',
                  ]}
                  accentBg="bg-indigo-600"
                  surfaceBg="bg-slate-50"
                />
              </div>
            )}
          </DemoPortalLayout>
        )
      ) : (
        /* ==================== PUBLIC SCHOOL / COURSES SITE ==================== */
        <>
          <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 py-16 text-white sm:py-24">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-200">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>
                    {client.nota} Google ({client.aval} avaliações) · Matrículas Abertas 2027
                  </span>
                </div>
                <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                  Ensino presencial e online com{' '}
                  <span className="text-indigo-400">plataforma própria e certificado.</span>
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Matrícula 100% digital em 2 minutos, Portal do Aluno com vídeo-aulas, boletim,
                  boletos/Pix e acompanhamento direto com professores em <strong>{client.nome}</strong>.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('cursos')}
                    className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
                  >
                    Explorar Cursos
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRole('client')}
                    className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                  >
                    Testar Portal do Aluno (AVA)
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
                  <div className="flex items-center justify-between text-xs text-indigo-200">
                    <span className="font-bold uppercase tracking-wider">Resumo da Plataforma</span>
                    <Sparkles className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {[
                      { icon: PlayCircle, label: 'AVA Próprio', val: 'Sem taxas de terceiros' },
                      { icon: CreditCard, label: 'Pix & Boletos', val: 'Baixa automática' },
                      { icon: Award, label: 'Certificado', val: 'Emissão ao concluir' },
                      { icon: Users, label: 'CRM Secretaria', val: 'Funil de matrículas' },
                    ].map((item) => (
                      <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                        <item.icon className="h-4 w-4 text-indigo-300" />
                        <div className="mt-2 text-xs font-bold text-white">{item.label}</div>
                        <div className="text-[11px] text-slate-300">{item.val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* COURSES CATALOG */}
          <section id="cursos" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Catálogo de Cursos &amp; Turmas
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                  Escolha sua trilha e faça matrícula online
                </h2>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar curso..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {(['Todos', 'Tecnologia', 'Idiomas', 'Vestibular', 'Gestão'] as CourseCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    category === cat
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                        {course.category} · {course.format}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {course.rating} ({course.students})
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold text-slate-950">{course.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{course.desc}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                        {course.hours}
                      </span>
                      <span>· {course.instructor}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <div className="text-[10px] font-semibold uppercase text-slate-400">A partir de</div>
                      <div className="font-mono-tech text-xl font-extrabold text-slate-950">
                        R$ {course.priceMonthly}
                        <span className="text-xs font-normal text-slate-500">/mês</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEnrollModalCourse(course)}
                      className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-700"
                    >
                      Matricular-se Agora
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* METHODOLOGY STRIP */}
          <section id="metodologia" className="border-t border-slate-200 bg-white py-14">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="grid gap-6 md:grid-cols-3">
                {[
                  {
                    title: 'Matrícula sem Burocracia',
                    desc: 'Escolha o curso, assine o contrato digital e libere o acesso ao Portal do Aluno na hora via Pix.',
                  },
                  {
                    title: 'AVA + Boletim Integrado',
                    desc: 'Aulas gravadas, progresso automático, notas, frequência e emissão de certificado em um só lugar.',
                  },
                  {
                    title: 'Gestão Escolar Completa',
                    desc: 'Secretaria com funil de matrículas Kanban, controle de inadimplência e comunicados em massa.',
                  },
                ].map((b) => (
                  <div key={b.title} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6">
                    <h3 className="text-sm font-extrabold text-slate-950">{b.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <footer className="border-t border-slate-200 bg-slate-950 py-8 text-center text-xs text-slate-400">
            {client.nome} · {client.endereco} · Atendimento {client.telFormatted}
          </footer>
        </>
      )}

      {/* ONLINE ENROLLMENT MODAL */}
      {enrollModalCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                  Matrícula Online Transparente
                </span>
                <h3 className="mt-0.5 text-base font-extrabold text-slate-950">
                  {enrollModalCourse.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEnrollModalCourse(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleEnrollSubmit} className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700">Nome do Aluno</label>
                <input
                  type="text"
                  required
                  value={enrollName}
                  onChange={(e) => setEnrollName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700">WhatsApp</label>
                <input
                  type="text"
                  required
                  value={enrollPhone}
                  onChange={(e) => setEnrollPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEnrollPlan('mensal')}
                  className={`rounded-xl border p-3 text-left text-xs ${
                    enrollPlan === 'mensal'
                      ? 'border-indigo-600 bg-indigo-50 font-bold text-indigo-900'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <div>Plano Mensal</div>
                  <div className="mt-0.5 font-mono-tech">R$ {enrollModalCourse.priceMonthly}/mês</div>
                </button>
                <button
                  type="button"
                  onClick={() => setEnrollPlan('semestral')}
                  className={`rounded-xl border p-3 text-left text-xs ${
                    enrollPlan === 'semestral'
                      ? 'border-indigo-600 bg-indigo-50 font-bold text-indigo-900'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <div>Semestral (-15%)</div>
                  <div className="mt-0.5 font-mono-tech">
                    R$ {Math.round(enrollModalCourse.priceMonthly * 0.85)}/mês
                  </div>
                </button>
              </div>
              <label className="flex items-start gap-2 text-[11px] text-slate-600">
                <input
                  type="checkbox"
                  checked={contractAccepted}
                  onChange={(e) => setContractAccepted(e.target.checked)}
                  className="mt-0.5 accent-indigo-600"
                />
                <span>Aceito o contrato educacional digital e a política de privacidade (LGPD).</span>
              </label>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Confirmar Matrícula via Pix &amp; Acessar AVA
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
