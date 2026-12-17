export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  icon: 'layout' | 'server' | 'database' | 'terminal' | 'layers';
  items: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  responsibilities: string[];
  technologies: string[];
  highlight?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  description: string;
  problem: string;
  features: string[];
  technologies: string[];
  githubUrl: string;
  demoUrl?: string;
  featured?: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  icon: 'globe' | 'layout' | 'server' | 'plug' | 'workflow' | 'database' | 'compass';
}

export const PROFILE = {
  name: 'José Alberto Viana da Silva',
  shortName: 'jose.alberto',
  role: 'Full Stack Developer',
  location: 'Campina Grande, PB · Remoto',
  availability: 'Disponível para oportunidades e projetos',
  tagline:
    'Construo aplicações web, APIs e sistemas em produção com foco em clareza técnica, confiabilidade e manutenção no longo prazo.',
  heroIntro:
    'Desenvolvedor Full Stack com cerca de 5 anos de experiência prática em Front-end, Back-end, arquitetura de software, integrações entre serviços e observabilidade.',
  email: 'alberto.silva5456@gmail.com',
  phone: '(83) 9 9995-7453',
  whatsappUrl: 'https://wa.me/5583999957453',
  githubUrl: 'https://github.com/albertosilv',
  linkedinUrl: 'https://www.linkedin.com/in/jose-alberto-viana/',
  // Endpoint opcional FormSubmit para envio direto sem backend (funciona no GitHub Pages)
  formSubmitEndpoint: 'https://formsubmit.co/ajax/alberto.silva5456@gmail.com',
  education: {
    degree: 'Bacharelado em Ciência da Computação',
    institution: 'Universidade Federal de Campina Grande (UFCG)',
    period: '2020 – previsão: jul/2027',
    publication:
      'Coautor do artigo científico "Interpretação de Especificações e Geração de Código por LLMs: Uma Avaliação Experimental" (UFCG, 2024).',
  },
};

export const ABOUT_PARAGRAPHS = [
  'Trabalho com desenvolvimento de software há cerca de 5 anos, participando de ponta a ponta da construção e manutenção de sistemas em produção — desde o desenho de interfaces web e mobile até a modelagem de banco de dados, APIs, integrações externas e observabilidade.',
  'Ao longo dessa trajetória, atuei em domínios que exigem rigor técnico e previsibilidade: Open Insurance, pagamentos TEF (SiTef) operando em produção, automação de contratos com workflows encadeados, comércio exterior (SISCOMEX), modernização de sistemas legados e serviços B2B no ecossistema Web3.',
  'Cursei Técnico em Informática no IFPB e sou graduando em Ciência da Computação pela UFCG (previsão de conclusão em julho de 2027). Busco escrever código legível, bem testado e fácil de evoluir, evitando complexidade desnecessária.',
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Front-end & Mobile',
    description: 'Interfaces responsivas, arquitetura modular e aplicativos em produção.',
    icon: 'layout',
    items: [
      'TypeScript',
      'JavaScript',
      'React',
      'Next.js',
      'Vite',
      'Tailwind CSS',
      'Vue.js',
      'React Native',
      'Expo',
      'Monaco Editor',
    ],
  },
  {
    id: 'backend',
    title: 'Back-end & APIs',
    description: 'Serviços web, workers assíncronos, autenticação e integração entre sistemas.',
    icon: 'server',
    items: [
      'Node.js',
      'NestJS',
      'Express',
      'Go',
      'Python',
      'Java (Spring Boot)',
      'Prisma',
      'Sequelize',
      'Redis',
      'BullMQ',
    ],
  },
  {
    id: 'database',
    title: 'Banco de Dados',
    description: 'Modelagem relacional e NoSQL, isolamento por tenant e operação offline.',
    icon: 'database',
    items: [
      'PostgreSQL',
      'Row Level Security (RLS)',
      'MySQL',
      'Stored Procedures',
      'MongoDB',
      'SQLite',
      'RealmDB',
    ],
  },
  {
    id: 'infra',
    title: 'Infraestrutura & Ferramentas',
    description: 'Containers, pipelines de entrega, monitoramento e testes automatizados.',
    icon: 'terminal',
    items: [
      'Docker',
      'Docker Compose',
      'Git',
      'CI/CD',
      'OpenTelemetry',
      'Prometheus',
      'Grafana',
      'Loki & Tempo',
      'Caddy',
      'Linux / systemd',
      'GCP',
      'Jest & Cypress',
    ],
  },
  {
    id: 'architecture',
    title: 'Arquitetura & Desenvolvimento',
    description: 'Padrões de organização, confiabilidade operacional e integrações.',
    icon: 'layers',
    items: [
      'APIs REST',
      'WebSockets',
      'Arquitetura Hexagonal',
      'Microsserviços',
      'Monorepo (Nx)',
      'Micro Frontends',
      'Outbox / Inbox',
      'Idempotência & RBAC',
      'Automação de Workflows',
      'Web3 / Solidity',
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'aura-kairos',
    company: 'AURA Kairos EMET',
    role: 'Desenvolvedor de Software',
    period: 'jul/2026 – atual',
    location: 'Remoto',
    summary:
      'Desenvolvimento de APIs, workers, padronização de microsserviços em Go, observabilidade e interfaces web no ecossistema Web3 B2B.',
    responsibilities: [
      'Criação do template base de microsserviços em Go (adotado no Oracle API e em outros serviços do time), com arquitetura hexagonal, PostgreSQL RLS multi-tenant, RBAC, idempotência, Outbox/Inbox e testes de arquitetura e contrato (OpenAPI).',
      'Desenvolvimento de APIs e workers no Oracle API em Go e Node.js (TypeScript, NestJS e Express) com PostgreSQL, Redis e BullMQ para análise de risco e verificação de integridade com hashes on-chain.',
      'Estruturação da observabilidade com OpenTelemetry Collector, Prometheus, Grafana, Loki, Tempo e Alertmanager, além de testes e pipelines de CI/CD.',
      'Atuação no front-end do Dashboard do Oracle e portal institucional com Next.js, React, Vite, Tailwind CSS, Recharts e React Flow.',
    ],
    technologies: [
      'Go',
      'TypeScript',
      'Node.js',
      'NestJS',
      'Next.js',
      'React',
      'PostgreSQL',
      'Redis',
      'BullMQ',
      'OpenTelemetry',
      'Prometheus',
      'Grafana',
    ],
  },
  {
    id: 'jpk-sistemas',
    company: 'JPK Sistemas',
    role: 'Desenvolvedor Full Stack (PJ / Freelancer)',
    period: 'nov/2024 – abr/2026',
    location: 'Remoto',
    summary:
      'Construção de plataforma de contratos automatizados, soluções de Open Insurance em produção e sistema de pesquisa web/mobile.',
    responsibilities: [
      'Construção ponta a ponta de plataforma de contratos automatizados usada por clientes da empresa, com serviço em Python para personalização a partir de templates, envio automático para assinatura e workflows encadeados com dependência sequencial.',
      'No projeto de Open Insurance em produção, atuação como responsável pelo front-end em Next.js (console/SPOC para validação e auditoria) e pelo serviço de cotações em TypeScript e MongoDB (endossos, consentimento e integração entre transmissoras e receptoras).',
      'Desenvolvimento de sistema de questionários para pesquisa e análise de dados em React (web) e React Native (mobile).',
    ],
    technologies: ['TypeScript', 'Next.js', 'React', 'React Native', 'Node.js', 'Python', 'MongoDB'],
    highlight: 'Sistemas de Open Insurance e automação de contratos em produção para múltiplos clientes.',
  },
  {
    id: 'gbs',
    company: 'GBS',
    role: 'Desenvolvedor Full Stack (Freelancer)',
    period: 'abr/2025 – out/2025',
    location: 'Remoto',
    summary:
      'Aplicativo mobile de controle de estoque integrado a pagamentos TEF/SiTef e regras dinâmicas em banco de dados.',
    responsibilities: [
      'Desenvolvimento em equipe de aplicativo de controle de estoque em React Native cobrindo gestão de produtos, entradas, saídas e relatórios.',
      'Integração e homologação de pagamentos TEF com SiTef (AgenteCliSiTef) para venda, cancelamento e emissão de comprovantes.',
      'Implementação de regras de estoque em stored procedures MySQL, permitindo ativar, ajustar ou remover funcionalidades por cliente diretamente no banco sem precisar subir novo deploy do back-end.',
    ],
    technologies: ['React Native', 'MySQL', 'Stored Procedures', 'TEF / SiTef'],
    highlight: 'Homologado e operando em produção em cerca de 100 a 200 lojas.',
  },
  {
    id: 'dotse',
    company: 'Dotse Software',
    role: 'Desenvolvedor Full Stack',
    period: 'jan/2023 – out/2024',
    location: 'Remoto',
    summary:
      'Desenvolvimento front-end e full stack em monorepo Nx para plataformas corporativas de checklist e gestão.',
    responsibilities: [
      'Desenvolvimento das interfaces dos sistemas Checklist, SGE e SGP em Next.js e TypeScript em monorepo Nx.',
      'Implementação de checklists dinâmicos (incluindo modo externo), geração automática de relatórios, bibliotecas compartilhadas no Nx e micro frontends para reaproveitamento de código entre produtos.',
      'Evolução do sistema Kether (Next.js, TypeScript e Sequelize) com testes automatizados em Jest e melhorias em aplicativos React Native.',
    ],
    technologies: ['Next.js', 'React', 'TypeScript', 'Nx', 'Micro Frontends', 'Sequelize', 'Jest', 'React Native'],
    highlight: 'Centenas de usuários ativos e mais de 100 checklists/mês para clientes como Friboi e Serasa.',
  },
  {
    id: 'epora',
    company: 'Epora Educacional',
    role: 'Desenvolvedor Full Stack (PJ)',
    period: 'abr/2023 – abr/2024',
    location: 'Remoto',
    summary:
      'Modernização de sistema legado PHP para Node.js com foco em segurança, autenticação externa e manutenibilidade.',
    responsibilities: [
      'Migração de back-end legado em PHP (suporte a alunos com deficiência) para Node.js e Sequelize, integrando autenticação externa e atuando no front-end em Vue.js.',
      'Escrita de testes unitários com Jest na autenticação, containerização com Docker e padronização de commits (Conventional Commits).',
    ],
    technologies: ['Node.js', 'Sequelize', 'Vue.js', 'PHP', 'Docker', 'Jest'],
  },
  {
    id: 'gesec',
    company: 'Gesec Sistemas',
    role: 'Desenvolvedor Full Stack',
    period: 'set/2021 – nov/2022',
    location: 'Campina Grande, PB',
    summary:
      'Plataforma web de gestão de segurança, biblioteca interna de permissões e aplicativo municipal com comunicação em tempo real.',
    responsibilities: [
      'Desenvolvimento de sistema web em React e Bootstrap e criação de biblioteca JavaScript interna de permissões para eliminar lógica duplicada entre módulos.',
      'Desenvolvimento de aplicativo municipal de segurança pública em React Native/Expo (incidentes, chat via Socket.IO, enquetes e botão de pânico) e orientação de um desenvolvedor júnior por cerca de 4 meses.',
    ],
    technologies: ['React', 'React Native', 'Expo', 'JavaScript', 'Socket.IO', 'Bootstrap'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'fatigue-vision',
    name: 'FatigueVision (TCC - UFCG)',
    category: 'Full Stack · Sistemas Distribuídos · Visão Computacional',
    description:
      'Plataforma experimental para monitorar sinais visuais de fadiga em programadores e relacioná-los ao processo de codificação, corretude e qualidade de código.',
    problem:
      'Capturar dados biométricos em tempo real e executar código enviado por participantes com isolamento, tolerância a quedas de rede e integridade temporal.',
    features: [
      'Front-end em Next.js com editor Monaco e recuperação de sessão; API modular em NestJS + PostgreSQL com rate limiting e auditoria.',
      'Serviço Python/OpenCV via WebSocket com padrão Outbox em SQLite para reenvio idempotente por UUID.',
      'Sandbox Docker isolado para avaliar 36 desafios contra 275 casos de teste, 183+ testes automatizados e operação Linux/VPS (Caddy, systemd, backups criptografados com restic/SHA-256).',
      'Coleta real com 31 participantes, 49 sessões e 322.633 sinais biométricos; migração dlib → YuNet elevou a detecção facial de 55,0% para 93,3%.',
    ],
    technologies: ['Next.js', 'NestJS', 'TypeScript', 'PostgreSQL', 'Python', 'OpenCV', 'SQLite', 'Docker', 'Caddy'],
    githubUrl: 'https://github.com/albertosilv/perception_project',
    featured: true,
  },
  {
    id: 'landing-page-eventos',
    name: 'Plataforma Inteligente de Eventos com Agentes de IA',
    category: 'Full Stack · Agentes de IA · Arquitetura Hexagonal',
    description:
      'Monorepo full stack para divulgação institucional e gestão de eventos com agenda dinâmica via Google Calendar, integrações sociais e orquestrador de 4 agentes de IA para geração automatizada de campanhas semanais.',
    problem:
      'Automatizar a sincronização de agendas, redes sociais e criação de campanhas semanais com aprovação humana, mantendo resiliência a falhas externas, auditoria e custo zero de IA.',
    features: [
      'Monorepo (npm Workspaces) com Next.js 15 (App Router), React 19, Tailwind CSS v4, NestJS 11, Prisma ORM, PostgreSQL 16 (Docker) e schemas Zod compartilhados.',
      'Orquestrador com 4 agentes de IA (Eventos Semanais, Gerador de Conteúdo, AI Visual Designer e Publicações) usando padrão Strategy para provedores gratuitos (Gemini, Groq, Ollama, Pollinations/Hugging Face e Modo Mock offline).',
      'Integração com Google Calendar API (cards cronológicos e filtros sem iframe), YouTube Data API v3 e Instagram Graph API com Cache-Aside e Retry.',
      'Painel Administrativo com autenticação JWT, RBAC (ADMIN e CONTENT_MANAGER), aprovação de campanhas para Hero dinâmica, monitoramento de execuções e interceptors de auditoria.',
    ],
    technologies: [
      'Next.js 15',
      'React 19',
      'NestJS 11',
      'TypeScript',
      'Prisma',
      'PostgreSQL',
      'Agentes de IA',
      'Google Calendar API',
      'Docker',
    ],
    githubUrl: 'https://github.com/albertosilv/landing-page-eventos',
    featured: true,
  },
  {
    id: 'agenda-serverless',
    name: 'Agenda Serverless',
    category: 'Back-end · Arquitetura Serverless',
    description:
      'API serverless em TypeScript para gerenciamento de agendas e eventos construída com Serverless Framework e AWS Lambda.',
    problem:
      'Estruturar uma API escalável sob demanda sem gerenciamento manual de servidores, mantendo desenvolvimento e testes locais previsíveis.',
    features: [
      'Endpoints REST para criação, listagem e gerenciamento de eventos em arquitetura serverless.',
      'Configuração reproduzível para execução local e deploy em funções AWS Lambda.',
      'Tipagem estrita em TypeScript para contratos de entrada e saída.',
    ],
    technologies: ['TypeScript', 'Node.js', 'Serverless Framework', 'AWS Lambda', 'REST API'],
    githubUrl: 'https://github.com/albertosilv/Agenda-Serverless',
  },
  {
    id: 'veredict-chain',
    name: 'VeredictChain',
    category: 'Web3 · Smart Contracts',
    description:
      'Contrato inteligente em Solidity e arquitetura de aplicação Web3 implantada em rede de testes para registro verificável.',
    problem:
      'Garantir integridade e rastreabilidade auditável de registros utilizando contratos inteligentes em ambiente de testes blockchain.',
    features: [
      'Smart contract desenvolvido em Solidity com regras de registro e verificação.',
      'Documentação de arquitetura e fluxo de integração entre aplicação e rede de testes.',
      'Scripts e automação em TypeScript para deploy e validação.',
    ],
    technologies: ['Solidity', 'TypeScript', 'Web3', 'Smart Contracts'],
    githubUrl: 'https://github.com/albertosilv/VeredictChain',
  },
  {
    id: 'vtex-io-app',
    name: 'Aplicação VTEX IO — Master Data',
    category: 'Front-end · E-commerce',
    description:
      'Aplicação customizada no ecossistema VTEX IO em TypeScript e React para registro de reclamações de produtos integrada ao Master Data V1.',
    problem:
      'Centralizar e estruturar o registro de ocorrências de clientes diretamente na loja virtual sem depender de fluxos manuais externos.',
    features: [
      'Formulário customizado integrado diretamente ao Master Data V1 da VTEX.',
      'Componente de carrossel editável configurável via Site Editor.',
      'Componentização em React e TypeScript seguindo os padrões da plataforma VTEX IO.',
    ],
    technologies: ['TypeScript', 'React', 'VTEX IO', 'Master Data V1'],
    githubUrl: 'https://github.com/albertosilv/vtex-project',
  },
  {
    id: 'invoice-project',
    name: 'InvoiceProject (Full Stack)',
    category: 'Full Stack · Gestão Fiscal',
    description:
      'Aplicação completa para gerenciamento de notas fiscais com interface web em React/TypeScript e API REST em Java/Spring Boot.',
    problem:
      'Organizar o cadastro, consulta e controle de notas fiscais em uma interface web separada de uma API REST estruturada em camadas.',
    features: [
      'Front-end desacoplado em React e TypeScript consumindo API REST.',
      'Back-end em Java com Spring Boot estruturado em camadas de serviço e persistência.',
      'Repositórios separados para evolução independente entre cliente e servidor.',
    ],
    technologies: ['React', 'TypeScript', 'Java', 'Spring Boot', 'REST API'],
    githubUrl: 'https://github.com/albertosilv/InvoiceProject-front',
  },
  {
    id: 'carbon-calc-api',
    name: 'AL Carbon Calculator API',
    category: 'Back-end · API REST',
    description:
      'Serviço back-end REST construído em Java, Spring Boot e MongoDB para cálculo e registro de emissões de carbono.',
    problem:
      'Expor endpoints claros e persistência NoSQL para registrar parâmetros de cálculo e consultar resultados de emissão.',
    features: [
      'API REST estruturada com Spring Boot e validação de payloads.',
      'Persistência de documentos em MongoDB.',
      'Organização modular pronta para integração com clientes web ou mobile.',
    ],
    technologies: ['Java', 'Spring Boot', 'MongoDB', 'REST API'],
    githubUrl: 'https://github.com/albertosilv/al-carbon-calc-server',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'web-apps',
    title: 'Aplicações Web Completas',
    description:
      'Desenvolvimento ponta a ponta de sistemas web sob medida, da interface ao banco de dados, prontos para produção.',
    deliverables: ['React & Next.js', 'Design responsivo', 'Deploy e documentação'],
    icon: 'globe',
  },
  {
    id: 'frontend',
    title: 'Desenvolvimento Front-end',
    description:
      'Interfaces limpas, rápidas e fáceis de manter, com componentização reutilizável, monorepos e integração segura com APIs.',
    deliverables: ['TypeScript & Tailwind', 'Dashboards e painéis', 'Refatoração de UI'],
    icon: 'layout',
  },
  {
    id: 'backend-apis',
    title: 'Back-end e APIs REST',
    description:
      'Construção de APIs confiáveis em Node.js (NestJS/Express), Go ou Python com autenticação, filas assíncronas e testes.',
    deliverables: ['APIs REST & WebSockets', 'JWT, RBAC e validação', 'Workers e filas'],
    icon: 'server',
  },
  {
    id: 'integrations-automation',
    title: 'Integrações e Automação',
    description:
      'Conexão entre sistemas externos, gateways, geração automática de documentos/contratos e workflows de negócio.',
    deliverables: ['Integrações de terceiros', 'Automação em Python/Node', 'Webhooks e sincronização'],
    icon: 'workflow',
  },
  {
    id: 'databases',
    title: 'Modelagem de Bancos de Dados',
    description:
      'Estruturação e evolução de bancos relacionais e NoSQL com foco em integridade, isolamento multi-tenant e consultas eficientes.',
    deliverables: ['PostgreSQL & MySQL', 'MongoDB & Redis', 'Migrações e performance'],
    icon: 'database',
  },
  {
    id: 'architecture-consulting',
    title: 'Consultoria & Arquitetura',
    description:
      'Apoio técnico na modernização de sistemas legados, organização de código, observabilidade (OpenTelemetry/Grafana) e CI/CD.',
    deliverables: ['Revisão arquitetural', 'Migração de legado', 'Observabilidade e Docker'],
    icon: 'compass',
  },
];
