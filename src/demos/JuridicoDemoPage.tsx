import { useState } from 'react';
import {
  Award,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Gavel,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface JuridicoDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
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
    a: 'Você preenche o formulário rápido abaixo com o perfil (PF ou PJ), área e um breve resumo. Nossa equipe analisa em até 2 horas úteis e retorna com a orientação inicial ou agenda uma reunião de diagnóstico.',
  },
  {
    q: 'Vocês atendem empresas de fora da cidade de forma online?',
    a: 'Sim. Atendemos clientes em toda a Paraíba e no Brasil por videoconferência, com assinatura digital de contratos e acompanhamento transparente por protocolo.',
  },
  {
    q: 'Posso contratar apenas a assessoria jurídica ou apenas a contabilidade?',
    a: 'Sim. Os núcleos jurídico e contábil atuam de forma independente ou integrada, conforme a necessidade do cliente.',
  },
];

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

  const [activeArea, setActiveArea] = useState(PRACTICE_AREAS[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Triage form state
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
    setProtocol(code);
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

      {/* Editorial Sober Header */}
      <header className="sticky top-0 z-40 border-b border-[#E5E0D5] bg-[#F8F7F4]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#0F1E36] text-[#D4AF6A]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <div className="font-serif text-lg font-semibold leading-none tracking-tight text-[#0F1E36]">
                {client.nome}
              </div>
              <div className="mt-1 text-[10px] font-medium tracking-[0.18em] text-[#7A6B4F] uppercase">
                Advocacia &amp; Contabilidade Consultiva
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-xs font-medium tracking-wide text-[#475569] md:flex">
            <button
              type="button"
              onClick={() => scrollToSection('jur-areas')}
              className="transition hover:text-[#0F1E36]"
            >
              Áreas de Atuação
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('jur-socios')}
              className="transition hover:text-[#0F1E36]"
            >
              Sócios
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('jur-triagem')}
              className="transition hover:text-[#0F1E36]"
            >
              Triagem Online
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('jur-faq')}
              className="transition hover:text-[#0F1E36]"
            >
              Dúvidas
            </button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('jur-triagem')}
            className="rounded-sm bg-[#0F1E36] px-4 py-2.5 text-xs font-semibold tracking-wide text-[#F8F7F4] transition hover:bg-[#1B3156]"
          >
            Iniciar Triagem
          </button>
        </div>
      </header>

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
              <strong className="font-medium text-white">{client.cidade}</strong> e em todo o
              Brasil, unindo advocacia estratégica e contabilidade gerencial.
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
                onClick={() => scrollToSection('jur-areas')}
                className="rounded-sm border border-white/25 px-6 py-3 text-xs font-semibold tracking-wider text-white uppercase transition hover:border-white/50"
              >
                Conhecer Áreas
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
                    {client.nota} ★
                  </div>
                  <div className="mt-1 text-xs text-slate-300">
                    {client.aval} avaliações verificadas
                  </div>
                </div>
                <div className="pt-1">
                  <div className="font-serif text-2xl font-semibold text-white">2h úteis</div>
                  <div className="mt-1 text-xs text-slate-300">Retorno médio da triagem</div>
                </div>
                <div className="pt-1">
                  <div className="font-serif text-2xl font-semibold text-white">100%</div>
                  <div className="mt-1 text-xs text-slate-300">Sigilo e atendimento direto</div>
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

      {/* Practice Areas (Clear & Structured) */}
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
              <div
                key={partner.name}
                className="rounded-sm border border-[#E5E0D5] bg-[#F8F7F4] p-6"
              >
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
                <h3 className="mt-4 font-serif text-lg font-semibold text-[#0F1E36]">
                  {partner.name}
                </h3>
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
              Nosso formulário filtra o assunto antes mesmo da primeira reunião, garantindo que você
              fale diretamente com o advogado ou contador da área correta.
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
                  Triagem registrada com sucesso
                </h3>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-600">
                  Resumo pronto para a equipe de <strong>{triageArea}</strong>. Se desejar agilizar
                  o atendimento, envie o protocolo agora pelo WhatsApp do escritório.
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
    </div>
  );
}
