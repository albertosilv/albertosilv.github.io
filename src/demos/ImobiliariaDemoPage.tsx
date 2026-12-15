import { useMemo, useState } from 'react';
import {
  Bath,
  BedDouble,
  Building,
  Calculator,
  Car,
  CheckCircle2,
  Compass,
  MapPin,
  Maximize2,
  MessageCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface ImobiliariaDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type Purpose = 'Todos' | 'Comprar' | 'Lançamento' | 'Alugar';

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

const PROPERTIES: PropertyItem[] = [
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

  const [purpose, setPurpose] = useState<Purpose>('Todos');
  const [minBeds, setMinBeds] = useState<number>(0);
  const [query, setQuery] = useState('');
  const [selectedProperty, setSelectedProperty] = useState<PropertyItem | null>(null);

  // Financing simulator inside modal
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [years, setYears] = useState(30);

  // Lead capture
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadSent, setLeadSent] = useState(false);

  const filteredProperties = useMemo(() => {
    return PROPERTIES.filter((p) => {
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
  }, [purpose, minBeds, query]);

  function calcMonthlyInstallment(price: number): number {
    const principal = price * (1 - downPaymentPct / 100);
    const monthlyRate = 0.0085; // ~10.7% a.a. referência simulada
    const n = years * 12;
    return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n));
  }

  function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim()) return;
    setLeadSent(true);
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* Minimal Architectural Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C2593F] text-white">
              <Building className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-zinc-950">{client.nome}</div>
              <div className="text-[10px] font-medium tracking-widest text-zinc-500 uppercase">
                Imobiliária &amp; Incorporadora
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-600 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection('imob-vitrine')}
              className="hover:text-zinc-950"
            >
              Imóveis
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('imob-lancamento')}
              className="hover:text-zinc-950"
            >
              Lançamento Destaque
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('imob-captura')}
              className="hover:text-zinc-950"
            >
              Falar com Corretor
            </button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('imob-captura')}
            className="rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
          >
            Agendar Visita
          </button>
        </div>
      </header>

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
            Lançamentos direto da construtora, casas em condomínio e imóveis selecionados com
            simulação de financiamento na hora.
          </p>

          {/* Search Filter Bar */}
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
          {filteredProperties.map((prop) => (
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
              </div>

              <div className="p-5">
                <div className="flex items-center gap-1 text-xs text-zinc-500">
                  <MapPin className="h-3.5 w-3.5 text-[#C2593F]" />
                  <span>
                    {prop.neighborhood} · {client.cidade}
                  </span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-zinc-950">{prop.title}</h3>
                <div className="mt-1 text-xl font-extrabold text-[#C2593F]">{prop.priceLabel}</div>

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
                    onClick={() => setSelectedProperty(prop)}
                    className="flex-1 rounded-xl bg-zinc-950 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
                  >
                    Detalhes &amp; Simular Financiamento
                  </button>
                </div>
              </div>
            </div>
          ))}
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
              construção e garantirem unidades na tabela de lançamento.
            </p>

            <div className="mt-6 space-y-3">
              {[
                { label: 'Fundações & Terraplanagem', pct: 100 },
                { label: 'Estrutura & Alvenaria', pct: 85 },
                { label: 'Acabamentos & Fachada', pct: 45 },
              ].map((stage) => (
                <div key={stage.label}>
                  <div className="flex justify-between text-xs font-semibold text-zinc-800">
                    <span>{stage.label}</span>
                    <span>{stage.pct}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                    <div
                      className="h-full rounded-full bg-[#C2593F]"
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
                Receba a tabela de preços e agende visita
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                Um corretor especialista envia o book completo em PDF e disponibilidade atualizada.
              </p>

              {leadSent ? (
                <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                  <div className="mt-2 text-sm font-bold text-emerald-900">
                    Interesse registrado com sucesso!
                  </div>
                  <p className="mt-1 text-xs text-emerald-700">
                    Quer receber a tabela agora mesmo no WhatsApp?
                  </p>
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
                    <span>Abrir no WhatsApp</span>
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
                    Quero receber a tabela e agendar visita
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Property Details + Financing Simulator Modal */}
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

            <img
              src={selectedProperty.image}
              alt={selectedProperty.title}
              className="mt-4 h-52 w-full rounded-xl object-cover"
            />

            <p className="mt-4 text-sm leading-relaxed text-zinc-600">
              {selectedProperty.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {selectedProperty.highlights.map((h) => (
                <span
                  key={h}
                  className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700"
                >
                  ✓ {h}
                </span>
              ))}
            </div>

            {/* Financing Simulator for Buy/Launch */}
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

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <a
                href={buildWhatsAppUrl(
                  client.telDigits,
                  `Olá ${client.nome}! Tenho interesse no imóvel "${selectedProperty.title}" (${selectedProperty.priceLabel}) em ${selectedProperty.neighborhood}. Podemos agendar uma visita?`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#C2593F] px-5 py-3 text-xs font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Agendar visita pelo WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-zinc-950 py-8 text-center text-xs text-zinc-400">
        {client.nome} · CRECI-J 0842-PB · {client.endereco}
      </footer>
    </div>
  );
}
