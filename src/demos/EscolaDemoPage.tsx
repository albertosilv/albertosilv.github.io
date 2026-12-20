import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Compass,
  CreditCard,
  DollarSign,
  FileText,
  Globe,
  GraduationCap,
  GripVertical,
  Kanban,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
  MessageSquare,
  PlayCircle,
  Plus,
  Printer,
  Search,
  Sparkles,
  Star,
  Trophy,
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

const SCHOOL_SEGMENTS = [
  {
    id: 'Infantil',
    title: 'Educação Infantil',
    age: '2 a 5 anos · Infantil II ao V',
    desc: 'Alfabetização afetiva, psicomotricidade, musicalização e imersão lúdica em inglês todos os dias.',
    shift: 'Manhã, Tarde ou Integral',
    img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'Fundamental I',
    title: 'Anos Iniciais',
    age: '1º ao 5º ano · 6 a 10 anos',
    desc: 'Base sólida em leitura, matemática aplicada, iniciação científica e aulas práticas no laboratório maker.',
    shift: 'Manhã, Tarde ou Integral',
    img: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'Fundamental II',
    title: 'Anos Finais',
    age: '6º ao 9º ano · 11 a 14 anos',
    desc: 'Pensamento crítico, robótica educacional, olimpíadas de conhecimento (OBMEP/OBA) e autonomia de estudo.',
    shift: 'Manhã + Contraturno',
    img: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'Ensino Médio',
    title: 'Ensino Médio & ENEM',
    age: '1ª à 3ª série · Pré-Vestibular',
    desc: 'Simulados com correção TRI, plantões de redação nota 1000, mentoria individual e foco nas federais.',
    shift: 'Manhã + Aprofundamento',
    img: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
  },
] as const;

const PEDAGOGICAL_PILLARS = [
  {
    num: '01',
    title: 'Imersão Bilíngue Real',
    subtitle: 'Inglês integrado à rotina escolar desde a infância',
    desc: 'Em vez de aulas isoladas de gramática, os alunos vivenciam projetos interdisciplinares, leitura e apresentações em inglês com certificação internacional progressiva.',
    bullets: [
      'Aulas diárias com foco em conversação e escuta ativa',
      'Preparação oficial para exames Cambridge (Starters a B2 First)',
      'Intercâmbio cultural virtual com escolas parceiras',
    ],
    img: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
  },
  {
    num: '02',
    title: 'Robótica & Pensamento Crítico',
    subtitle: 'Cultura Maker, programação e metodologia investigativa',
    desc: 'Nosso laboratório STEAM estimula o protagonismo estudantil: alunos projetam protótipos, resolvem problemas reais e representam o colégio em olimpíadas nacionais.',
    bullets: [
      'Kits de robótica educacional e eletrônica criativa inclusos',
      'Treinamento dedicado para OBMEP, OBA, OBF e OBR',
      'Desenvolvimento de raciocínio lógico e trabalho em equipe',
    ],
    img: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=900&q=80',
  },
  {
    num: '03',
    title: 'Alta Performance & Projeto de Vida',
    subtitle: 'Acompanhamento individualizado da base até o ENEM',
    desc: 'Unimos rigor acadêmico e acolhimento socioemocional. Cada estudante conta com relatórios de desempenho no AVA, simulados TRI e orientação vocacional.',
    bullets: [
      'Simulados nacionais mensais com diagnóstico por competência',
      'Correção detalhada de redação semanal com devolutiva individual',
      'Comunicação transparente com as famílias pelo Portal do Aluno',
    ],
    img: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=900&q=80',
  },
];

const CAMPUS_SPACES = [
  {
    id: 'sp-lab',
    name: 'Laboratório de Ciências & Química',
    category: 'Acadêmico',
    desc: 'Bancadas completas para experimentação prática em biologia, física e química com segurança.',
    img: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'sp-robot',
    name: 'Sala de Robótica & Espaço Maker',
    category: 'Tecnologia',
    desc: 'Impressoras 3D, kits programáveis e ilhas colaborativas para projetos STEAM.',
    img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'sp-bib',
    name: 'Biblioteca & Cabines de Estudo',
    category: 'Acadêmico',
    desc: 'Mais de 12 mil títulos, acervo digital integrado e ambiente silencioso para preparação ENEM.',
    img: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'sp-quadra',
    name: 'Quadra Poliesportiva Coberta',
    category: 'Esportes',
    desc: 'Espaço oficial para futsal, vôlei, basquete, ginástica e escolinhas no contraturno.',
    img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'sp-infantil',
    name: 'Salas Infantis & Parque Sensorial',
    category: 'Infantil',
    desc: 'Mobiliário ergonômico, piso emborrachado e áreas lúdicas planejadas para a primeira infância.',
    img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'sp-audit',
    name: 'Auditório & Espaço Cultural',
    category: 'Cultura',
    desc: 'Palco equipado para apresentações artísticas, feiras científicas, palestras e formaturas.',
    img: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
  },
] as const;

const SCHOOL_PROJECTS = [
  {
    tag: 'Contraturno',
    title: 'Jornada Integral Bilíngue',
    desc: 'Acompanhamento de tarefas, alimentação balanceada orientada por nutricionista, oficinas em inglês e descanso monitorado.',
  },
  {
    tag: 'STEAM',
    title: 'Clube de Robótica & Programação',
    desc: 'Turmas práticas onde os alunos constroem robôs autônomos e participam da Olimpíada Brasileira de Robótica (OBR).',
  },
  {
    tag: 'Resultados',
    title: 'Preparação ENEM & Olimpíadas',
    desc: 'Aulões temáticos, correção TRI, maratona de redação e turmas olímpicas de Matemática, Física e Astronomia.',
  },
  {
    tag: 'Formação Humana',
    title: 'Escolinhas Esportivas & Arte',
    desc: 'Futsal, vôlei, xadrez, teatro e música para estimular disciplina, saúde e expressão criativa.',
  },
];

const SCHOOL_CALENDAR = [
  { day: '24', month: 'JAN', title: 'Início do Ano Letivo 2027', tag: 'Todos os segmentos' },
  { day: '14', month: 'FEV', title: 'Reunião de Pais & Boas-Vindas', tag: 'Auditório · 09h' },
  { day: '08', month: 'MAR', title: '1º Simulado Nacional ENEM (TRI)', tag: 'Ensino Médio' },
  { day: '22', month: 'MAR', title: 'Mostra de Robótica & Ciências', tag: 'Aberto às famílias' },
];

const MATERIAL_LISTS: Record<'Infantil' | 'Fundamental I' | 'Fundamental II' | 'Ensino Médio', string[]> = {
  Infantil: [
    'Kit Coleção Bilíngue Infantil (entregue na secretaria)',
    'Agenda escolar digital integrada ao Portal da Família',
    'Estojo com giz de cera grosso, massa de modelar atóxica e tinta guache',
    'Garrafa térmica identificada e muda de uniforme extra',
  ],
  'Fundamental I': [
    'Sistema de Ensino + Livros Paradidáticos em Português e Inglês',
    'Caderno brochura capa dura (96 folhas) — 4 unidades',
    'Kit geométrico básico, lápis de cor 24 cores e tesoura sem ponta',
    'Acesso liberado ao Portal AVA e plataforma de leitura gamificada',
  ],
  'Fundamental II': [
    'Coleção Didática Integrada (6º ao 9º ano) + Caderno de Robótica',
    'Caderno universitário 10 matérias + pasta catálogo para redações',
    'Jaleco branco de algodão para aulas no Laboratório de Ciências',
    'Calculadora simples e kit régua/compasso/transferidor',
  ],
  'Ensino Médio': [
    'Coleção Pré-Vestibular + Banco de Questões ENEM/SISU Digital',
    'Caderno exclusivo de Redação Nota 1000 (folhas pautadas oficiais)',
    'Jaleco branco para aulas experimentais de Química e Biologia',
    'Acesso integral à plataforma de simulados TRI e plantões online',
  ],
};

const EDUCATIONAL_PARTNERS = [
  { name: 'Sistema Bilíngue', detail: 'Imersão Cambridge' },
  { name: 'Avaliação TRI', detail: 'Simulados ENEM' },
  { name: 'Robótica STEAM', detail: 'Cultura Maker' },
  { name: 'Portal AVA Próprio', detail: 'Aulas & Boletim' },
  { name: 'Agenda Família', detail: 'Comunicados 24h' },
  { name: 'Clube Olímpico', detail: 'OBMEP · OBA · OBR' },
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
  const [activePillar, setActivePillar] = useState<number>(0);
  const [campusFilter, setCampusFilter] = useState<string>('Todos');
  const [lightboxSpace, setLightboxSpace] = useState<(typeof CAMPUS_SPACES)[number] | null>(null);
  const [materialSegment, setMaterialSegment] = useState<'Infantil' | 'Fundamental I' | 'Fundamental II' | 'Ensino Médio'>('Infantil');
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [visitParentName, setVisitParentName] = useState('');
  const [visitPhone, setVisitPhone] = useState('(83) 99995-7453');
  const [visitSegment, setVisitSegment] = useState<string>('Educação Infantil');
  const [visitDate, setVisitDate] = useState('Amanhã');
  const [visitShift, setVisitShift] = useState('Manhã (08h–11h)');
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

  function handleVisitSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parent = visitParentName.trim() || 'Família Interessada';
    setLeads((prev) => [
      {
        id: `vis-${Date.now()}`,
        studentName: `${parent} (Visita)`,
        courseTitle: visitSegment,
        stage: 'Visita / Aula Teste',
        detail: `Visita presencial · ${visitDate} · ${visitShift} · ${visitPhone}`,
        valueMonthly: 890,
      },
      ...prev,
    ]);
    pushNotification(
      'admin',
      `Nova visita agendada · ${parent}`,
      `${visitSegment} — ${visitDate} (${visitShift})`,
      'funil',
    );
    setVisitModalOpen(false);
    setVisitParentName('');
    notify('Visita presencial agendada! A coordenação recebeu sua solicitação no Funil de Matrículas.');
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
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex min-w-0 flex-1 items-center gap-2 text-left sm:flex-initial sm:gap-2.5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm sm:h-9 sm:w-9">
              <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold tracking-tight text-slate-950">{client.nome}</div>
              <div className="hidden truncate text-[10px] font-semibold uppercase tracking-wider text-indigo-600 sm:block">
                Ensino &amp; Plataforma AVA
              </div>
            </div>
          </button>

          {activeView === 'public' && (
            <nav className="hidden items-center gap-5 text-xs font-semibold text-slate-600 md:flex">
              <button type="button" onClick={() => scrollToSection('segmentos')} className="hover:text-indigo-600">
                Segmentos
              </button>
              <button type="button" onClick={() => scrollToSection('sobre')} className="hover:text-indigo-600">
                Proposta
              </button>
              <button type="button" onClick={() => scrollToSection('estrutura')} className="hover:text-indigo-600">
                Estrutura
              </button>
              <button type="button" onClick={() => scrollToSection('cursos')} className="hover:text-indigo-600">
                Cursos
              </button>
              <button type="button" onClick={() => scrollToSection('calendario')} className="hover:text-indigo-600">
                Calendário
              </button>
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-100 sm:gap-1.5 sm:px-3 sm:text-xs"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">{activeView === 'portal' ? 'Cursos' : 'Portal'}</span>
                  <span className="hidden sm:inline">{activeView === 'portal' ? 'Ver Cursos' : 'Meu Portal'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="shrink-0 rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:border-rose-300 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Portal</span>
                <span className="hidden sm:inline">Portal AVA</span>
              </button>
            )}

            {activeView === 'public' && (
              <button
                type="button"
                onClick={() => setEnrollModalCourse(courses[0])}
                className="whitespace-nowrap rounded-xl bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-indigo-700 sm:px-3.5 sm:py-2 sm:text-xs"
              >
                <span className="sm:hidden">Matrícula</span>
                <span className="hidden sm:inline">Matrícula Online</span>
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
        /* ==================== INSTITUTIONAL SCHOOL / COURSES SITE ==================== */
        <>
          {/* INSTITUTIONAL HERO WITH REAL PHOTOGRAPHY */}
          <section className="relative overflow-hidden border-b border-slate-200 bg-white py-14 sm:py-20">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>
                    MATRÍCULAS ABERTAS 2027 · PRESENCIAL &amp; DIGITAL
                  </span>
                </div>
                <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl">
                  Formação de excelência, do presencial ao{' '}
                  <span className="text-indigo-600">ensino digital.</span>
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  Há mais de 12 anos formando alunos com metodologia prática, professores atuantes no
                  mercado e um <strong>Portal do Aluno (AVA) próprio</strong> para aulas, boletim,
                  certificados e atendimento direto às famílias em <strong>{client.nome}</strong>.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setVisitModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Agendar Visita</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('segmentos')}
                    className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:border-indigo-400 hover:text-indigo-700"
                  >
                    Segmentos &amp; Cursos
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRole('client')}
                    className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
                  >
                    Portal do Aluno
                  </button>
                </div>

                <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6">
                  <div>
                    <div className="font-mono-tech text-2xl font-extrabold text-slate-950">4.200+</div>
                    <div className="text-[11px] font-medium text-slate-500">Alunos formados</div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-2xl font-extrabold text-indigo-600">94%</div>
                    <div className="text-[11px] font-medium text-slate-500">Aprovação &amp; empregabilidade</div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-2xl font-extrabold text-slate-950">12 anos</div>
                    <div className="text-[11px] font-medium text-slate-500">De tradição na região</div>
                  </div>
                </div>
              </div>

              <div className="relative lg:col-span-6">
                <div className="overflow-hidden rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-900/10">
                  <img
                    src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80"
                    alt="Estudantes em sala de aula colaborativa"
                    loading="lazy"
                    className="h-[340px] w-full object-cover sm:h-[420px]"
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:absolute sm:right-4 sm:-bottom-5 sm:left-4 sm:mt-0">
                  <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-md">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <PlayCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-950">AVA Integrado</div>
                      <div className="text-[10px] text-slate-500">Aulas gravadas + certificado</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-md">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-950">Matrícula Digital</div>
                      <div className="text-[10px] text-slate-500">Contrato + Pix em 2 min</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 1. SEGMENTOS DE ENSINO POR FAIXA ETÁRIA (Panorama + Maple Bear) */}
          <section id="segmentos" className="border-b border-slate-200 bg-[#F8FAFC] py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Jornada Completa · Da Infância à Universidade
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                    Nossos Segmentos de Ensino
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setVisitModalOpen(true)}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  Agendar visita guiada para conhecer as turmas →
                </button>
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {SCHOOL_SEGMENTS.map((seg) => (
                  <div
                    key={seg.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md"
                  >
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={seg.img}
                        alt={seg.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent p-4">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                          {seg.age}
                        </div>
                        <h3 className="mt-0.5 text-base font-extrabold text-white">{seg.title}</h3>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <p className="text-xs leading-relaxed text-slate-600">{seg.desc}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          {seg.shift}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setVisitSegment(seg.title);
                            setVisitModalOpen(true);
                          }}
                          className="text-[11px] font-bold text-indigo-600 hover:underline"
                        >
                          Conhecer →
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 2. RESULTADOS & PREMIAÇÕES DE AUTORIDADE (Panorama style) */}
          <section className="bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#312E81] py-14 text-white">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-300">
                    <Trophy className="h-3.5 w-3.5 text-amber-400" />
                    Excelência Comprovada
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                    Resultados que orgulham nossas famílias
                  </h2>
                </div>
                <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-semibold text-indigo-100">
                  Ciclo Acadêmico 2025–2026
                </span>
              </div>

              <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { metric: '+12 anos', label: 'De tradição educacional', sub: 'Formação integral e bilíngue na região' },
                  { metric: '+320', label: 'Medalhas olímpicas', sub: 'OBMEP, OBA, OBR e Olimpíada de Ciências' },
                  { metric: 'Top 3', label: 'Ranking ENEM Regional', sub: 'Média acima de 920 em Redação' },
                  { metric: '94%', label: 'Aprovação em Federais', sub: 'Medicina, Engenharias e Computação' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur-sm"
                  >
                    <div className="font-mono-tech text-3xl font-extrabold text-amber-300">{stat.metric}</div>
                    <div className="mt-1.5 text-sm font-bold text-white">{stat.label}</div>
                    <div className="mt-1 text-[11px] leading-relaxed text-indigo-200/80">{stat.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 3. PROPOSTA PEDAGÓGICA INTERATIVA EM 3 PILARES (Maple Bear style) */}
          <section id="sobre" className="border-b border-slate-200 bg-white py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Proposta Pedagógica · {client.nome}
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                  Metodologia ativa que prepara para o mundo real
                </h2>
              </div>

              {/* Numbered interactive tabs */}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {PEDAGOGICAL_PILLARS.map((pillar, idx) => (
                  <button
                    key={pillar.num}
                    type="button"
                    onClick={() => setActivePillar(idx)}
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                      activePillar === idx
                        ? 'border-indigo-600 bg-indigo-50/70 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono-tech text-xs font-extrabold ${
                        activePillar === idx ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {pillar.num}
                    </span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-950">{pillar.title}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{pillar.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Active Pillar Content */}
              {(() => {
                const current = PEDAGOGICAL_PILLARS[activePillar];
                return (
                  <div className="mt-6 grid gap-8 rounded-3xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-8 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-5">
                      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <img
                          src={current.img}
                          alt={current.title}
                          loading="lazy"
                          className="h-64 w-full object-cover sm:h-72"
                        />
                      </div>
                    </div>
                    <div className="lg:col-span-7">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-[11px] font-bold text-indigo-700">
                        <Globe className="h-3.5 w-3.5" />
                        Pilar {current.num}
                      </span>
                      <h3 className="mt-3 text-xl font-extrabold text-slate-950 sm:text-2xl">{current.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{current.desc}</p>
                      <ul className="mt-4 space-y-2">
                        {current.bullets.map((b) => (
                          <li key={b} className="flex items-start gap-2 text-xs font-medium text-slate-700">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })()}
            </div>
          </section>

          {/* 4. NOSSA ESTRUTURA / DEPENDÊNCIAS (Panorama style photo mosaic + Lightbox) */}
          <section id="estrutura" className="border-b border-slate-200 bg-[#F8FAFC] py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                    <Building2 className="h-3.5 w-3.5" />
                    Nossas Dependências
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                    Infraestrutura completa, segura e inspiradora
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['Todos', 'Acadêmico', 'Tecnologia', 'Esportes', 'Infantil', 'Cultura'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCampusFilter(cat)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        campusFilter === cat
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {CAMPUS_SPACES.filter((s) => campusFilter === 'Todos' || s.category === campusFilter).map((space) => (
                  <button
                    key={space.id}
                    type="button"
                    onClick={() => setLightboxSpace(space)}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition hover:border-indigo-400 hover:shadow-md"
                  >
                    <div className="h-48 overflow-hidden">
                      <img
                        src={space.img}
                        alt={space.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                          {space.category}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400 group-hover:text-indigo-600">
                          Ampliar foto →
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-extrabold text-slate-950">{space.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{space.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 5. PROJETOS & EXPERIÊNCIAS EDUCACIONAIS (Panorama style) */}
          <section className="border-b border-slate-200 bg-white py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                    <Compass className="h-3.5 w-3.5" />
                    Além da Sala de Aula
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                    Projetos &amp; Experiências Educacionais
                  </h2>
                </div>
              </div>

              <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SCHOOL_PROJECTS.map((proj) => (
                  <div
                    key={proj.title}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5 transition hover:border-indigo-300 hover:bg-white"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                        <Sparkles className="h-3 w-3" />
                        {proj.tag}
                      </span>
                      <h3 className="mt-3 text-sm font-extrabold text-slate-950">{proj.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{proj.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* COURSES CATALOG */}
          <section id="cursos" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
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

          {/* 6. CALENDÁRIO ESCOLAR & LISTA DE MATERIAIS (Diferencial prático para famílias) */}
          <section id="calendario" className="border-t border-slate-200 bg-[#F8FAFC] py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                  <ClipboardList className="h-3.5 w-3.5" />
                  Rotina &amp; Utilidade para Famílias
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                  Calendário Escolar &amp; Lista de Materiais
                </h2>
              </div>

              <div className="mt-7 grid gap-6 lg:grid-cols-12">
                {/* Calendar Card */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-950">Próximos Eventos Letivos</h3>
                      <p className="text-[11px] text-slate-500">Atualizado em tempo real pela coordenação</p>
                    </div>
                    <Calendar className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div className="mt-4 space-y-3">
                    {SCHOOL_CALENDAR.map((ev) => (
                      <div key={ev.title} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                        <div className="flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-indigo-600 text-white">
                          <span className="font-mono-tech text-sm font-extrabold leading-none">{ev.day}</span>
                          <span className="text-[9px] font-bold uppercase text-indigo-200">{ev.month}</span>
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-extrabold text-slate-950">{ev.title}</div>
                          <div className="mt-0.5 text-[11px] text-slate-500">{ev.tag}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Material List by Segment */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-950">Lista de Materiais 2027 por Segmento</h3>
                      <p className="text-[11px] text-slate-500">Consulte os itens essenciais sem precisar baixar PDFs</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => notify(`Lista de materiais (${materialSegment}) copiada/pronta para impressão!`)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Imprimir</span>
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(['Infantil', 'Fundamental I', 'Fundamental II', 'Ensino Médio'] as const).map((seg) => (
                      <button
                        key={seg}
                        type="button"
                        onClick={() => setMaterialSegment(seg)}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                          materialSegment === seg
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {seg}
                      </button>
                    ))}
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {MATERIAL_LISTS[materialSegment].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 7. BANNER CTA AGENDE UMA VISITA (Maple Bear style) */}
          <section className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-blue-700 py-14 text-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-100">
                  <MapPin className="h-3.5 w-3.5" />
                  {client.endereco}
                </span>
                <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  Venha conhecer nossa escola de perto com sua família
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-indigo-100 sm:text-sm">
                  Agende uma visita guiada pela nossa coordenação pedagógica, conheça os laboratórios,
                  salas bilíngues e tire todas as dúvidas sobre bolsas e matrículas 2027.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setVisitModalOpen(true)}
                  className="rounded-xl bg-white px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-indigo-700 shadow-lg transition hover:bg-indigo-50"
                >
                  Agendar Visita Agora
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickRole('admin')}
                  className="rounded-xl border border-white/30 px-5 py-3.5 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  Ver no Funil da Gestão
                </button>
              </div>
            </div>
          </section>

          {/* 8. PARCEIROS & ECOSSISTEMA EDUCACIONAL (Panorama style) */}
          <section className="border-b border-slate-200 bg-white py-10">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Ecossistema &amp; Parceiros Educacionais
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {EDUCATIONAL_PARTNERS.map((p) => (
                  <div
                    key={p.name}
                    className="flex flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-3 text-center"
                  >
                    <div className="text-xs font-extrabold text-slate-800">{p.name}</div>
                    <div className="mt-0.5 text-[10px] font-medium text-slate-500">{p.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* FACULTY / CORPO DOCENTE */}
          <section id="docentes" className="border-t border-slate-200 bg-white py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Corpo Docente
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                Professores com experiência prática de mercado e sala de aula
              </h2>
              <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { name: 'Prof. Ricardo Nóbrega', role: 'Coord. Tecnologia', bio: 'Mestre em Computação e arquiteto de software com 11 anos de mercado.', initials: 'RN' },
                  { name: 'Profª. Amanda Cordeiro', role: 'Língua Inglesa', bio: 'Certificação Cambridge CELTA e especialista em inglês para carreiras.', initials: 'AC' },
                  { name: 'Prof. Marcelo Tavares', role: 'Redação & ENEM', bio: 'Corretor especialista há 14 anos com centenas de alunos em medicina/engenharia.', initials: 'MT' },
                  { name: 'Profª. Camila Queiroz', role: 'Gestão & Negócios', bio: 'MBA em Finanças e consultora de pequenas e médias empresas na PB.', initials: 'CQ' },
                ].map((doc) => (
                  <div key={doc.name} className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-sm font-extrabold text-white">
                      {doc.initials}
                    </div>
                    <div className="mt-3 text-sm font-extrabold text-slate-950">{doc.name}</div>
                    <div className="text-[11px] font-bold text-indigo-600">{doc.role}</div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{doc.bio}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* TESTIMONIALS */}
          <section id="depoimentos" className="border-t border-slate-200 bg-[#F8FAFC] py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Quem estuda aprova
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                Histórias de alunos e famílias
              </h2>
              <div className="mt-7 grid gap-5 md:grid-cols-3">
                {[
                  {
                    quote: 'A plataforma própria facilitou demais minha rotina. Assisto às revisões gravadas no celular, acompanho minhas notas e consegui minha primeira vaga júnior antes de concluir o curso.',
                    author: 'Lucas Andrade',
                    role: 'Aluno · Formação Full Stack',
                  },
                  {
                    quote: 'Como mãe, adoro receber os comunicados e acompanhar a frequência e os boletos direto pelo portal, sem precisar ficar ligando para a secretaria.',
                    author: 'Patrícia Menezes',
                    role: 'Responsável · Intensivo ENEM',
                  },
                  {
                    quote: 'Fiz a matrícula online em dois minutos pelo Pix e no mesmo dia já estava assistindo às aulas de inglês técnico. Metodologia muito direta.',
                    author: 'Felipe Vasconcelos',
                    role: 'Aluno · Inglês para Carreira',
                  },
                ].map((dep) => (
                  <div key={dep.author} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="flex gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-3.5 w-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-600">&ldquo;{dep.quote}&rdquo;</p>
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <div className="text-xs font-extrabold text-slate-950">{dep.author}</div>
                      <div className="text-[11px] text-slate-500">{dep.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="border-t border-slate-200 bg-white py-16">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Perguntas Frequentes
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-950">Dúvidas sobre matrículas e aulas</h2>
              </div>
              <div className="mt-7 space-y-3">
                {[
                  {
                    q: 'Como funciona a matrícula online e o acesso ao Portal do Aluno?',
                    a: 'Basta escolher o curso, preencher seus dados e confirmar o pagamento via Pix ou cartão. Seu acesso ao AVA (aulas, boletim e secretaria) é liberado na mesma hora.',
                  },
                  {
                    q: 'Os cursos oferecem certificado válido?',
                    a: 'Sim! Ao atingir 100% de conclusão das aulas e atividades no Portal do Aluno, o certificado digital com carga horária e código de validação fica disponível para impressão imediatamente.',
                  },
                  {
                    q: 'Posso acompanhar as aulas pelo celular?',
                    a: 'Sim, todo o site institucional e o Portal do Aluno são 100% responsivos para smartphone, tablet e computador.',
                  },
                ].map((item) => (
                  <details key={item.q} className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                    <summary className="cursor-pointer list-none text-xs font-extrabold text-slate-950">
                      {item.q}
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          {/* INSTITUTIONAL FOOTER */}
          <footer className="border-t border-slate-800 bg-slate-950 py-12 text-slate-300">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-4">
              <div className="md:col-span-2">
                <div className="flex items-center gap-2 text-white">
                  <GraduationCap className="h-5 w-5 text-indigo-400" />
                  <span className="text-sm font-extrabold">{client.nome}</span>
                </div>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
                  Instituição de ensino presencial e digital com foco em resultados, acolhimento e
                  tecnologia educacional própria.
                </p>
              </div>
              <div className="text-xs">
                <div className="font-bold text-white">Atendimento</div>
                <div className="mt-2 space-y-1 text-slate-400">
                  <div>Seg a Sex · 08h às 20h</div>
                  <div>Sábado · 08h às 13h</div>
                  <div>WhatsApp: {client.telFormatted}</div>
                </div>
              </div>
              <div className="text-xs">
                <div className="font-bold text-white">Localização</div>
                <div className="mt-2 space-y-1 text-slate-400">
                  <div>{client.endereco}</div>
                  <button
                    type="button"
                    onClick={() => handleQuickRole('admin')}
                    className="mt-2 inline-block font-semibold text-indigo-400 hover:underline"
                  >
                    Acesso Secretaria / Gestão →
                  </button>
                </div>
              </div>
            </div>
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

      {/* AGENDAR VISITA PRESENCIAL MODAL (Integrado ao Funil da Gestão) */}
      {visitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                  Visita Guiada · {client.nome}
                </span>
                <h3 className="mt-0.5 text-lg font-extrabold text-slate-950">
                  Agende sua visita presencial
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVisitModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleVisitSubmit} className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700">Nome do Responsável / Aluno</label>
                <input
                  type="text"
                  required
                  placeholder="Ex.: Fernanda Cavalcanti"
                  value={visitParentName}
                  onChange={(e) => setVisitParentName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700">WhatsApp para confirmação</label>
                <input
                  type="text"
                  required
                  value={visitPhone}
                  onChange={(e) => setVisitPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700">Segmento de Interesse</label>
                <select
                  value={visitSegment}
                  onChange={(e) => setVisitSegment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                >
                  <option value="Educação Infantil">Educação Infantil (2 a 5 anos)</option>
                  <option value="Anos Iniciais">Anos Iniciais (1º ao 5º ano)</option>
                  <option value="Anos Finais">Anos Finais (6º ao 9º ano)</option>
                  <option value="Ensino Médio & ENEM">Ensino Médio &amp; Pré-ENEM</option>
                  <option value="Cursos Livres & Tecnologia">Cursos Livres &amp; Tecnologia</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Dia preferido</label>
                  <select
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  >
                    <option value="Amanhã">Amanhã</option>
                    <option value="Esta Semana">Esta Semana</option>
                    <option value="Sábado (09h–12h)">Sábado (09h–12h)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Turno</label>
                  <select
                    value={visitShift}
                    onChange={(e) => setVisitShift(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  >
                    <option value="Manhã (08h–11h)">Manhã (08h–11h)</option>
                    <option value="Tarde (14h–17h)">Tarde (14h–17h)</option>
                  </select>
                </div>
              </div>
              <p className="rounded-xl bg-indigo-50/80 p-3 text-[11px] text-indigo-800">
                Sua visita é enviada automaticamente para o <strong>Funil de Matrículas</strong> na Gestão Escolar.
              </p>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Confirmar Agendamento da Visita
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CAMPUS LIGHTBOX MODAL */}
      {lightboxSpace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setLightboxSpace(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-72 sm:h-96">
              <img src={lightboxSpace.img} alt={lightboxSpace.name} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setLightboxSpace(null)}
                className="absolute top-3 right-3 rounded-full bg-slate-950/75 p-2 text-white hover:bg-slate-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                  {lightboxSpace.category}
                </span>
                <h3 className="mt-1.5 text-lg font-extrabold text-slate-950">{lightboxSpace.name}</h3>
                <p className="mt-1 text-xs text-slate-600">{lightboxSpace.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLightboxSpace(null);
                  setVisitModalOpen(true);
                }}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Agendar Visita
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
