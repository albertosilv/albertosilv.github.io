import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  PawPrint,
  Phone,
  Scissors,
  ShieldCheck,
  Star,
  Stethoscope,
  Syringe,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface VetDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const QUICK_TILES = [
  { id: 'consulta', label: 'Consulta Clínica', sub: 'Avaliação completa', icon: Stethoscope, tone: 'bg-orange-100 text-orange-700' },
  { id: 'vacina', label: 'Vacinação', sub: 'Doses importadas', icon: Syringe, tone: 'bg-emerald-100 text-emerald-700' },
  { id: 'banho', label: 'Banho & Tosa', sub: 'Estética monitorada', icon: Scissors, tone: 'bg-amber-100 text-amber-800' },
  { id: 'exames', label: 'Exames & Ultrassom', sub: 'Diagnóstico rápido', icon: Activity, tone: 'bg-sky-100 text-sky-700' },
];

const VACCINE_TIMELINE: Record<
  'filhote' | 'adulto' | 'senior',
  { badge: string; title: string; items: { name: string; timing: string }[] }
> = {
  filhote: {
    badge: '45 dias a 6 meses',
    title: 'Proteção inicial antes dos passeios',
    items: [
      { name: 'Polivalente V8 / V10 ou V4/V5', timing: '3 doses (intervalo de 21 a 30 dias)' },
      { name: 'Antirrábica', timing: 'Dose única a partir de 4 meses' },
      { name: 'Vermifugação & Antipulgas', timing: 'Ajustado por peso na consulta' },
      { name: 'Gripe Canina & Giárdia', timing: 'Recomendado para pets sociáveis' },
    ],
  },
  adulto: {
    badge: '1 a 7 anos',
    title: 'Imunidade em dia e check-up anual',
    items: [
      { name: 'Reforço Polivalente Anual', timing: '1 dose por ano' },
      { name: 'Reforço Antirrábica', timing: '1 dose por ano' },
      { name: 'Hemograma & Bioquímico', timing: 'Check-up preventivo anual' },
      { name: 'Avaliação Odontológica', timing: 'Prevenção de tártaro' },
    ],
  },
  senior: {
    badge: '7+ anos',
    title: 'Cuidado redobrado para longevidade',
    items: [
      { name: 'Check-up Geriátrico', timing: 'A cada 6 meses' },
      { name: 'Painel Renal, Hepático e Cardíaco', timing: 'Acompanhamento de rotina' },
      { name: 'Reforço Vacinal Personalizado', timing: 'Avaliado pelo veterinário' },
      { name: 'Suporte Articular & Dieta', timing: 'Mais conforto no dia a dia' },
    ],
  },
};

const TIME_SLOTS = ['08:30', '10:00', '11:30', '14:00', '15:30', '17:00'];

export function VetDemoPage({ params, onNavigate }: VetDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Centro Veterinário Cuidar CG',
    bairro: 'Prata',
    nota: '4.6',
    aval: '844',
    tel: '8333222607',
    endereco: 'Prata, Campina Grande - PB',
  });

  const [serviceId, setServiceId] = useState('consulta');
  const [species, setSpecies] = useState<'Cão' | 'Gato' | 'Exótico'>('Cão');
  const [petSize, setPetSize] = useState<'Pequeno' | 'Médio' | 'Grande'>('Médio');
  const [petName, setPetName] = useState('');
  const [tutorName, setTutorName] = useState('');
  const [slot, setSlot] = useState('10:00');
  const [vaccineTab, setVaccineTab] = useState<'filhote' | 'adulto' | 'senior'>('filhote');
  const [sentCard, setSentCard] = useState(false);

  const selectedServiceLabel =
    QUICK_TILES.find((t) => t.id === serviceId)?.label ?? 'Atendimento Veterinário';

  const bookingMessage = `Olá, equipe da ${client.nome}! Preenchi a Carteirinha do Pet no site:\n\n• Tutor(a): ${tutorName || 'Não informado'}\n• Pet: ${petName || 'Sem nome'} (${species} · Porte ${petSize})\n• Serviço: ${selectedServiceLabel}\n• Horário preferido: ${slot}\n\nPodemos confirmar o horário?`;

  const emergencyUrl = buildWhatsAppUrl(
    client.telDigits,
    `EMERGÊNCIA VETERINÁRIA! Olá ${client.nome}, estou com um pet (${species}) precisando de atendimento urgente agora.`,
  );

  function pickServiceAndJump(id: string) {
    setServiceId(id);
    setSentCard(false);
    scrollToSection('carteirinha');
  }

  const activeGuide = VACCINE_TIMELINE[vaccineTab];

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-stone-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* TWO-TIER WARM NEIGHBORHOOD HEADER */}
      <div className="bg-orange-600 px-4 py-2 text-xs text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <span className="h-2 w-2 animate-pulse rounded-full bg-lime-300" />
            <span>Aberto para consultas, exames e banho &amp; tosa · {client.bairro}</span>
          </div>
          <a
            href={emergencyUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-0.5 font-bold text-white transition hover:bg-white/30"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Emergência Pet 24h</span>
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <PawPrint className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-stone-900 sm:text-base">{client.nome}</div>
              <div className="text-[11px] text-stone-500">{client.endereco}</div>
            </div>
          </div>

          <nav className="hidden items-center gap-2 md:flex">
            {[
              ['carteirinha', 'Agendar Pet'],
              ['vacinas', 'Guia de Vacinas'],
              ['estrutura', 'Estrutura'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                className="rounded-2xl px-4 py-2 text-xs font-bold text-stone-600 transition hover:bg-orange-50 hover:text-orange-700"
              >
                {label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('carteirinha')}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <Heart className="h-3.5 w-3.5" />
            <span>Agendar Agora</span>
          </button>
        </div>
      </header>

      {/* WARM BENTO-STYLE HERO WITH QUICK ACTION TILES */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Main Hero Card */}
          <div className="flex flex-col justify-between rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-orange-100 sm:p-9 lg:col-span-7">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1.5 text-xs font-bold text-orange-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>
                  {client.nota} no Google ({client.aval} tutores recomendam)
                </span>
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-5xl sm:leading-[1.08]">
                Carinho de família com estrutura de hospital veterinário.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
                Escolha abaixo o que seu melhor amigo precisa hoje e agende na{' '}
                <strong>{client.nome}</strong> sem pegar fila.
              </p>
            </div>

            {/* 4 Interactive Quick-Action Service Tiles inside Hero */}
            <div className="mt-7 grid grid-cols-2 gap-3">
              {QUICK_TILES.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => pickServiceAndJump(tile.id)}
                  className="group flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-[#FFFBF7] p-3.5 text-left transition hover:border-orange-400 hover:bg-white hover:shadow-md"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tile.tone}`}
                  >
                    <tile.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-stone-900 sm:text-sm">
                      {tile.label}
                    </div>
                    <div className="text-[11px] text-stone-500">{tile.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Bento Photo + Emergency Card */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="relative flex-1 overflow-hidden rounded-[2rem] bg-orange-100 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80"
                alt="Cachorro feliz na clínica veterinária"
                className="h-72 w-full object-cover lg:h-full"
              />
            </div>
            <a
              href={emergencyUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-4 rounded-[1.5rem] bg-orange-600 p-5 text-white shadow-md transition hover:bg-orange-700"
            >
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-orange-100">
                  Urgência Veterinária
                </div>
                <div className="mt-0.5 text-base font-extrabold">
                  Seu pet não está bem agora?
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-orange-700">
                Chamar →
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* CENTERED "CARTEIRINHA DO PET" BOOKING BOOKLET */}
      <section id="carteirinha" className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="overflow-hidden rounded-[2rem] border-2 border-emerald-700/20 bg-white shadow-xl shadow-orange-950/5">
          {/* Card Booklet Top Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-800 px-6 py-5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
                <PawPrint className="h-5 w-5 text-lime-300" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-200">
                  Pré-Agendamento Rápido
                </div>
                <h2 className="text-lg font-extrabold">Carteirinha do Pet</h2>
              </div>
            </div>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              {selectedServiceLabel}
            </span>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {/* Service pills */}
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                O que vamos agendar?
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {QUICK_TILES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setServiceId(t.id)}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                      serviceId === t.id
                        ? 'bg-orange-600 text-white shadow-sm'
                        : 'bg-stone-100 text-stone-700 hover:bg-orange-50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Species + Size */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                  Espécie
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(['Cão', 'Gato', 'Exótico'] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpecies(sp)}
                      className={`rounded-2xl py-2.5 text-xs font-bold transition ${
                        species === sp
                          ? 'bg-emerald-700 text-white'
                          : 'border border-stone-200 bg-[#FFF9F2] text-stone-700'
                      }`}
                    >
                      {sp}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                  Porte
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(['Pequeno', 'Médio', 'Grande'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPetSize(sz)}
                      className={`rounded-2xl py-2.5 text-xs font-bold transition ${
                        petSize === sz
                          ? 'bg-emerald-700 text-white'
                          : 'border border-stone-200 bg-[#FFF9F2] text-stone-700'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Names */}
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="Nome do Pet (ex: Thor, Mel...)"
                className="w-full rounded-2xl border border-stone-200 bg-[#FFF9F2] px-4 py-3 text-sm outline-none focus:border-orange-500"
              />
              <input
                type="text"
                value={tutorName}
                onChange={(e) => setTutorName(e.target.value)}
                placeholder="Nome do Tutor"
                className="w-full rounded-2xl border border-stone-200 bg-[#FFF9F2] px-4 py-3 text-sm outline-none focus:border-orange-500"
              />
            </div>

            {/* Time Slots */}
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                Melhor Horário
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {TIME_SLOTS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSlot(t)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                      slot === t
                        ? 'bg-stone-900 text-white'
                        : 'border border-stone-200 bg-white text-stone-700 hover:border-orange-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {sentCard && (
              <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Carteirinha gerada! Confirme o horário pelo WhatsApp da clínica.</span>
              </div>
            )}

            <a
              href={buildWhatsAppUrl(client.telDigits, bookingMessage)}
              target="_blank"
              rel="noreferrer"
              onClick={() => setSentCard(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-600 px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-600/20 transition hover:bg-orange-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Enviar Carteirinha no WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* INTERACTIVE AGE TIMELINE FOR VACCINES */}
      <section id="vacinas" className="border-y border-orange-100 bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-orange-600">
              Calendário Preventivo
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold text-stone-900 sm:text-3xl">
              Guia de Vacinas por Fase da Vida
            </h2>
          </div>

          {/* Age Timeline Stepper */}
          <div className="mx-auto mt-8 grid max-w-xl grid-cols-3 gap-2 rounded-full bg-orange-50 p-1.5">
            {(
              [
                ['filhote', 'Filhote'],
                ['adulto', 'Adulto'],
                ['senior', 'Sênior (7+)'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setVaccineTab(key)}
                className={`rounded-full py-2.5 text-xs font-extrabold transition ${
                  vaccineTab === key
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-stone-600 hover:text-orange-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-8 rounded-[2rem] border border-orange-100 bg-[#FFF9F2] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  {activeGuide.badge}
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-stone-900">{activeGuide.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => pickServiceAndJump('vacina')}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <Syringe className="h-4 w-4" />
                <span>Agendar Vacina</span>
              </button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {activeGuide.items.map((item) => (
                <div key={item.name} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                  <div>
                    <div className="text-sm font-bold text-stone-900">{item.name}</div>
                    <div className="mt-0.5 text-xs text-stone-600">{item.timing}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STRUCTURE PILLS */}
      <section id="estrutura" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { title: 'Laboratório & Exames', desc: 'Resultados rápidos para iniciar o tratamento sem perder tempo.' },
            { title: 'Internação Monitorada', desc: 'Boletins frequentes no WhatsApp para tranquilidade da família.' },
            { title: 'Banho & Tosa com Carinho', desc: 'Ambiente tranquilo, água morna e supervisão veterinária.' },
          ].map((c) => (
            <div key={c.title} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-orange-100">
              <div className="text-base font-extrabold text-stone-900">{c.title}</div>
              <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-emerald-950 py-10 text-emerald-100">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="text-base font-extrabold text-white">{client.nome}</div>
            <div className="mt-1 flex items-center gap-3 text-xs text-emerald-200/80">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-orange-400" />
                {client.endereco}
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-orange-400" />
                {client.telFormatted}
              </span>
            </div>
          </div>

          <a
            href={buildWhatsAppUrl(
              client.telDigits,
              `Olá, equipe da ${client.nome}! Gostaria de agendar atendimento para meu pet.`,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-orange-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-orange-500"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Falar no WhatsApp</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
