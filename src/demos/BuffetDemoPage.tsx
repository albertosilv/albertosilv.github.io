import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
  Wine,
  X,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface BuffetDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const EVENT_TYPES = [
  { id: 'casamento', label: 'Casamento', basePerGuest: 145 },
  { id: '15anos', label: 'Festa de 15 Anos', basePerGuest: 130 },
  { id: 'formatura', label: 'Formatura', basePerGuest: 120 },
  { id: 'corporativo', label: 'Evento Corporativo', basePerGuest: 95 },
  { id: 'aniversario', label: 'Aniversário / Bodas', basePerGuest: 110 },
];

const ADDONS = [
  { id: 'buffet', label: 'Buffet Completo & Jantar', price: 0, perGuest: 45, defaultOn: true },
  { id: 'openbar', label: 'Open Bar com Bartenders', price: 0, perGuest: 32, defaultOn: false },
  { id: 'decoracao', label: 'Decoração Floral Completa', price: 3200, perGuest: 0, defaultOn: true },
  { id: 'som', label: 'DJ, Som Profissional e Iluminação', price: 1800, perGuest: 0, defaultOn: false },
  { id: 'cerimonial', label: 'Equipe de Cerimonial', price: 1600, perGuest: 0, defaultOn: false },
  { id: 'doces', label: 'Mesa de Doces Finos e Bolo', price: 0, perGuest: 18, defaultOn: false },
];

const GALLERY_ITEMS = [
  {
    id: 'g1',
    category: 'Salão Principal',
    title: 'Salão Climatizado para até 500 convidados',
    img: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'g2',
    category: 'Decoração',
    title: 'Mesa posta e arranjos florais sob medida',
    img: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'g3',
    category: 'Gastronomia',
    title: 'Cardápio autoral com entradas, jantar e sobremesas',
    img: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'g4',
    category: 'Área Externa',
    title: 'Jardim iluminado para cerimônia ao pôr do sol',
    img: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'g5',
    category: 'Decoração',
    title: 'Iluminação cênica e pista de dança integrada',
    img: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'g6',
    category: 'Gastronomia',
    title: 'Estação de drinks autorais e open bar completo',
    img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80',
  },
];

const PACKAGES = [
  {
    name: 'Essencial',
    tag: 'Ideal para aniversários e corporativos',
    highlight: false,
    addonIds: ['buffet'],
    features: [
      'Locação do salão climatizado (5 horas)',
      'Buffet completo com entradas e prato principal',
      'Equipe de garçons, copeiros e segurança',
      'Mesas, cadeiras e toalhas neutras',
      'Estacionamento privativo para convidados',
    ],
  },
  {
    name: 'Premium',
    tag: 'Mais escolhido para casamentos e 15 anos',
    highlight: true,
    addonIds: ['buffet', 'decoracao', 'som', 'doces'],
    features: [
      'Locação exclusiva do espaço + área externa (6 horas)',
      'Buffet completo + ilha gastronômica + mesa de doces',
      'Decoração floral personalizada em projeto 3D',
      'DJ, sonorização e iluminação cênica',
      'Gerador próprio de energia + equipe completa',
      'Degustação prévia para até 4 pessoas',
    ],
  },
  {
    name: 'Exclusivo All-Inclusive',
    tag: 'Experiência completa sem dor de cabeça',
    highlight: false,
    addonIds: ['buffet', 'openbar', 'decoracao', 'som', 'cerimonial', 'doces'],
    features: [
      'Tudo do pacote Premium incluso',
      'Open Bar completo com bartenders e drinks autorais',
      'Equipe de cerimonial do planejamento ao pós-festa',
      'Suíte climatizada para noivos / debutante',
      'Cardápio personalizado com chef exclusivo',
    ],
  },
];

const FAQS = [
  {
    q: 'É possível agendar uma visita e degustação antes de fechar?',
    a: 'Sim! Recebemos visitas presenciais de terça a sábado com horário agendado para conhecer os espaços, e oferecemos degustação guiada do cardápio para quem está com proposta em aberto.',
  },
  {
    q: 'O espaço possui gerador de energia e estacionamento?',
    a: 'Sim. Contamos com gerador próprio com acionamento automático, climatização total no salão interno e estacionamento amplo para maior conforto e segurança dos convidados.',
  },
  {
    q: 'Posso contratar apenas o espaço ou trazer fornecedores externos?',
    a: 'Trabalhamos tanto no modelo completo (buffet + estrutura) quanto em formatos flexíveis. Você pode indicar foto, filmagem e banda de sua preferência sem taxa abusiva.',
  },
  {
    q: 'Como funciona o pagamento e a reserva da data?',
    a: 'A reserva é garantida mediante sinal de 20% na assinatura do contrato e o saldo restante pode ser parcelado até 15 dias antes da data do evento.',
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
    document.getElementById('simulador')?.scrollIntoView({ behavior: 'smooth' });
  }

  const addonNames = ADDONS.filter((a) => selectedAddons.includes(a.id))
    .map((a) => a.label)
    .join(', ');

  const formattedDate = eventDate
    ? eventDate.split('-').reverse().join('/')
    : 'A definir';

  const whatsappProposalMessage = `Olá, equipe da ${client.nome}! Tudo bem?\n\nSimulei um orçamento pelo site:\n• Anfitrião: ${hostName || 'Interessado(a)'}\n• Evento: ${selectedEventObj.label}\n• Convidados: ${guests} pessoas\n• Data prevista: ${formattedDate}\n• Itens selecionados: ${addonNames || 'Locação do espaço'}\n• Faixa estimada no site: ${formatBRL(estimate.min)} a ${formatBRL(estimate.max)}\n\nGostaria de verificar a disponibilidade dessa data e agendar uma visita!`;

  const whatsappDirectUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá, equipe da ${client.nome}! Vi o site de vocês e gostaria de saber mais informações sobre datas e orçamentos.`,
  );

  const categories = ['Todos', 'Salão Principal', 'Decoração', 'Gastronomia', 'Área Externa'];
  const filteredGallery =
    activeCategory === 'Todos'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  function handleCopySummary() {
    navigator.clipboard?.writeText(whatsappProposalMessage);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-700 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-stone-900 sm:text-base">
                {client.nome}
              </div>
              <div className="text-[11px] text-stone-500">{client.endereco}</div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-stone-600 md:flex">
            <button type="button" onClick={() => scrollToSection('espacos')} className="transition hover:text-amber-700">Espaços</button>
            <button type="button" onClick={() => scrollToSection('pacotes')} className="transition hover:text-amber-700">Pacotes</button>
            <button type="button" onClick={() => scrollToSection('simulador')} className="transition hover:text-amber-700">Orçamento</button>
            <button type="button" onClick={() => scrollToSection('duvidas')} className="transition hover:text-amber-700">Dúvidas</button>
          </nav>

          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-amber-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-800 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Agendar Visita</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-stone-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=80"
          alt="Salão de festas iluminado"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-stone-950/30" />

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1.5 text-xs font-medium text-amber-200 backdrop-blur-sm">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>
                {client.nota} no Google ({client.aval} avaliações) · {client.bairro}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              O cenário perfeito para casamentos, 15 anos e grandes celebrações.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-stone-200 sm:text-base">
              Na <strong>{client.nome}</strong>, unimos gastronomia autoral, salão climatizado e
              atendimento dedicado para você aproveitar cada momento sem preocupações.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('simulador')}
                className="inline-flex items-center gap-2 rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-900/30 transition hover:bg-amber-500"
              >
                <Calendar className="h-4 w-4" />
                <span>Simular Orçamento Online</span>
              </button>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Falar no WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Quick Trust Highlights */}
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Users, label: 'Capacidade', value: '50 a 500 pessoas' },
              { icon: UtensilsCrossed, label: 'Gastronomia', value: 'Buffet Próprio' },
              { icon: Wine, label: 'Estrutura', value: 'Climatizado + Gerador' },
              { icon: Clock, label: 'Visitas', value: 'Terça a Sábado' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/15 bg-black/35 p-3.5 backdrop-blur-md"
              >
                <item.icon className="h-4 w-4 text-amber-400" />
                <div className="mt-2 text-xs text-stone-300">{item.label}</div>
                <div className="text-sm font-semibold text-white">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Budget Simulator */}
      <section id="simulador" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Simulador Instantâneo
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Monte seu evento e receba uma estimativa na hora
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Personalize o formato da sua festa abaixo e envie tudo pronto para nossa equipe confirmar
            disponibilidade da data.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-7">
            {/* Step 1: Event Type */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                1. Tipo de Evento
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {EVENT_TYPES.map((type) => {
                  const active = eventType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setEventType(type.id)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                        active
                          ? 'bg-amber-700 text-white shadow-sm'
                          : 'border border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-400'
                      }`}
                    >
                      {type.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Guests & Date */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    2. Convidados
                  </label>
                  <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-sm font-bold text-amber-900">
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
                  className="mt-3 w-full accent-amber-700"
                />
                <div className="mt-1 flex justify-between text-[11px] text-stone-400">
                  <span>50</span>
                  <span>250</span>
                  <span>500</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  3. Data Prevista (opcional)
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mt-2.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-600"
                />
              </div>
            </div>

            {/* Step 3: Addons */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                4. Serviços Inclusos no Orçamento
              </label>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {ADDONS.map((addon) => {
                  const active = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-amber-600 bg-amber-50/70'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          active
                            ? 'border-amber-700 bg-amber-700 text-white'
                            : 'border-stone-300 bg-white'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-stone-900">{addon.label}</div>
                        <div className="text-[11px] text-stone-500">
                          {addon.perGuest > 0
                            ? `+ R$ ${addon.perGuest}/convidado`
                            : `+ ${formatBRL(addon.price)}`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Seu Nome (para personalizar a proposta)
              </label>
              <input
                type="text"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="Ex: Maria Clara & João"
                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-600"
              />
            </div>
          </div>

          {/* Live Summary Card */}
          <div className="flex flex-col justify-between rounded-2xl bg-stone-900 p-6 text-white shadow-xl lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Estimativa Personalizada
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  Agenda 2026/2027 aberta
                </span>
              </div>

              <div className="mt-5">
                <div className="text-xs text-stone-400">Faixa estimada de investimento</div>
                <div className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                  {formatBRL(estimate.min)} – {formatBRL(estimate.max)}
                </div>
                <div className="mt-1 text-xs text-amber-300">
                  Média aproximada de R$ {estimate.perGuest} por convidado
                </div>
              </div>

              <dl className="mt-6 space-y-2.5 border-t border-white/10 pt-4 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone-400">Evento</dt>
                  <dd className="font-medium text-white">{selectedEventObj.label}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-400">Convidados</dt>
                  <dd className="font-medium text-white">{guests} pessoas</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-400">Data prevista</dt>
                  <dd className="font-medium text-white">{formattedDate}</dd>
                </div>
                <div className="pt-2">
                  <dt className="text-stone-400">Itens selecionados</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-stone-200">
                    {addonNames || 'Apenas locação do espaço'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 space-y-2.5">
              <a
                href={buildWhatsAppUrl(client.telDigits, whatsappProposalMessage)}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enviar Proposta no WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-stone-200 transition hover:bg-white/10"
              >
                {copiedSummary ? 'Resumo copiado!' : 'Copiar resumo do orçamento'}
              </button>
              <p className="text-center text-[11px] text-stone-400">
                * Valores estimados para referência. Proposta oficial enviada após checagem da data.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery with Category Filter + Lightbox */}
      <section id="espacos" className="border-y border-stone-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Conheça o Espaço
              </span>
              <h2 className="mt-1.5 text-2xl font-bold text-stone-900 sm:text-3xl">
                Ambientes pensados para encantar seus convidados
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeCategory === cat
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxImg(item)}
                className="group relative overflow-hidden rounded-2xl bg-stone-100 text-left shadow-sm"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className="h-60 w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <span className="inline-block rounded-full bg-amber-600/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                    {item.category}
                  </span>
                  <div className="mt-1.5 text-sm font-semibold text-white">{item.title}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="pacotes" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Formatos de Contratação
          </span>
          <h2 className="mt-2 text-2xl font-bold text-stone-900 sm:text-3xl">
            Escolha o pacote ideal para o seu evento
          </h2>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.name}
              className={`flex flex-col justify-between rounded-2xl border p-6 ${
                pkg.highlight
                  ? 'border-amber-600 bg-white shadow-xl ring-1 ring-amber-600/20'
                  : 'border-stone-200 bg-white shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-stone-900">{pkg.name}</h3>
                  {pkg.highlight && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      Mais escolhido
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-stone-500">{pkg.tag}</p>

                <ul className="mt-5 space-y-2.5 border-t border-stone-100 pt-5 text-sm text-stone-700">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => applyPackage(pkg.addonIds)}
                className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  pkg.highlight
                    ? 'bg-amber-700 text-white hover:bg-amber-800'
                    : 'border border-stone-300 bg-stone-50 text-stone-900 hover:bg-stone-100'
                }`}
              >
                Simular pacote {pkg.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="duvidas" className="border-t border-stone-200 bg-white py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-stone-900 sm:text-3xl">
            Perguntas Frequentes
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-xl border border-stone-200 bg-[#FAF8F5]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-stone-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-stone-500 transition ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-stone-200/70 px-5 py-3.5 text-sm leading-relaxed text-stone-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-950 py-10 text-stone-300">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="text-base font-bold text-white">{client.nome}</div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-400">
              <MapPin className="h-3.5 w-3.5 text-amber-500" />
              <span>{client.endereco}</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-400">
              <Phone className="h-3.5 w-3.5 text-amber-500" />
              <span>{client.telFormatted}</span>
            </div>
          </div>

          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Falar no WhatsApp</span>
          </a>
        </div>
      </footer>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-w-3xl overflow-hidden rounded-2xl bg-stone-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              className="absolute top-3 right-3 rounded-full bg-black/60 p-2 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <img src={lightboxImg.img} alt={lightboxImg.title} className="max-h-[75vh] w-full object-cover" />
            <div className="p-4 text-white">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                {lightboxImg.category}
              </div>
              <div className="mt-1 text-base font-semibold">{lightboxImg.title}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
