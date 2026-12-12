import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MapPin,
  MessageCircle,
  PawPrint,
  Phone,
  Scissors,
  ShieldCheck,
  Star,
  Syringe,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface VetDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const VET_SERVICES = [
  { id: 'consulta', label: 'Consulta Clínica Geral', desc: 'Avaliação completa, diagnóstico e orientação preventiva.' },
  { id: 'vacina', label: 'Vacinação (V8/V10, Raiva, V4/V5)', desc: 'Vacinas importadas com controle rigoroso de temperatura.' },
  { id: 'exames', label: 'Exames Laboratoriais & Ultrassom', desc: 'Hemograma, bioquímico, raio-x e ultrassonografia.' },
  { id: 'banho', label: 'Banho, Tosa & Hidratação', desc: 'Estética pet monitorada com produtos hipoalergênicos.' },
  { id: 'cirurgia', label: 'Cirurgia & Internação', desc: 'Centro cirúrgico equipado com anestesia inalatória.' },
  { id: 'emergencia', label: 'Emergência / Plantão', desc: 'Triagem imediata para casos críticos e acidentes.' },
];

const VACCINE_GUIDE: Record<
  'filhote' | 'adulto' | 'senior',
  { title: string; subtitle: string; items: { name: string; timing: string }[] }
> = {
  filhote: {
    title: 'Protocolo Filhotes (45 dias a 6 meses)',
    subtitle: 'Imunização essencial antes dos primeiros passeios na rua.',
    items: [
      { name: 'V8 / V10 (Cães) ou V4/V5 (Gatos)', timing: '3 doses com intervalo de 21 a 30 dias' },
      { name: 'Antirrábica', timing: 'Dose única a partir de 4 meses' },
      { name: 'Gripe Canina & Giárdia (Opcional)', timing: '2 doses iniciais com reforço anual' },
      { name: 'Vermifugação + Controle de Pulgas', timing: 'Avaliado na primeira consulta' },
    ],
  },
  adulto: {
    title: 'Protocolo Adultos (1 a 7 anos)',
    subtitle: 'Manutenção anual da imunidade e check-up preventivo.',
    items: [
      { name: 'Reforço Polivalente (V10 / V4-V5)', timing: '1x ao ano' },
      { name: 'Reforço Antirrábico', timing: '1x ao ano' },
      { name: 'Check-up Clínico + Hemograma', timing: 'Anual para detecção precoce' },
      { name: 'Profilaxia Dentária (Tártaro)', timing: 'Avaliação anual com veterinário' },
    ],
  },
  senior: {
    title: 'Protocolo Sênior (7+ anos)',
    subtitle: 'Acompanhamento cuidadoso para longevidade e qualidade de vida.',
    items: [
      { name: 'Check-up Geriátrico Completo', timing: 'A cada 6 meses' },
      { name: 'Painel Renal, Hepático e Cardíaco', timing: 'Exames de rotina recomendados' },
      { name: 'Reforço Vacinal Ajustado', timing: 'Conforme avaliação clínica' },
      { name: 'Controle Articular e Nutricional', timing: 'Acompanhamento contínuo' },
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
  const [scheduled, setScheduled] = useState(false);

  const selectedService =
    VET_SERVICES.find((s) => s.id === serviceId) ?? VET_SERVICES[0];

  const bookingMessage = `Olá, equipe da ${client.nome}! Fiz um pré-agendamento pelo site:\n\n• Tutor(a): ${tutorName || 'Não informado'}\n• Pet: ${petName || 'Sem nome informado'} (${species} · Porte ${petSize})\n• Serviço: ${selectedService.label}\n• Horário preferido: ${slot}\n\nPodemos confirmar o atendimento?`;

  const emergencyUrl = buildWhatsAppUrl(
    client.telDigits,
    `EMERGÊNCIA VETERINÁRIA! Olá ${client.nome}, estou com um pet (${species}) precisando de atendimento urgente agora.`,
  );

  function jumpToVaccineBooking() {
    setServiceId('vacina');
    setScheduled(false);
    document.getElementById('agendar-pet')?.scrollIntoView({ behavior: 'smooth' });
  }

  const activeGuide = VACCINE_GUIDE[vaccineTab];

  return (
    <div className="min-h-screen bg-[#F7FBF8] text-slate-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* Emergency Top Strip */}
      <div className="bg-emerald-950 px-4 py-2 text-xs text-emerald-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span>Atendimento clínico, exames e banho &amp; tosa · {client.bairro}</span>
          </div>
          <a
            href={emergencyUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-amber-200"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Urgência Veterinária? Clique aqui</span>
          </a>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <PawPrint className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 sm:text-base">{client.nome}</div>
              <div className="text-[11px] text-slate-500">{client.endereco}</div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <button type="button" onClick={() => scrollToSection('servicos-vet')} className="hover:text-emerald-700">Estrutura</button>
            <button type="button" onClick={() => scrollToSection('vacinas')} className="hover:text-emerald-700">Guia de Vacinas</button>
            <button type="button" onClick={() => scrollToSection('agendar-pet')} className="hover:text-emerald-700">Agendar</button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('agendar-pet')}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 sm:text-sm"
          >
            <Calendar className="h-4 w-4" />
            <span>Agendar Pet</span>
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>
              {client.nota} no Google ({client.aval} tutores satisfeitos) · {client.bairro}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
            Cuidado veterinário completo, com carinho e diagnóstico rápido.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Consultas, vacinação importada, exames no local, cirurgias e banho &amp; tosa na{' '}
            <strong>{client.nome}</strong>. Agende o horário do seu pet pelo celular sem espera.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('agendar-pet')}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-700"
            >
              <PawPrint className="h-4 w-4" />
              <span>Agendar Consulta ou Banho</span>
            </button>
            <a
              href={emergencyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Atendimento de Urgência</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white p-2 shadow-2xl shadow-emerald-950/10">
            <img
              src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80"
              alt="Cachorro feliz em clínica veterinária"
              className="h-72 w-full rounded-2xl object-cover sm:h-96"
            />
          </div>
        </div>
      </section>

      {/* Interactive Pet Booking */}
      <section id="agendar-pet" className="border-y border-emerald-100 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Ficha Rápida do Pet
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl">
              Agende consulta, vacina ou banho &amp; tosa em 30 segundos
            </h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 rounded-2xl border border-emerald-100 bg-[#F7FBF8] p-5 sm:p-7 lg:col-span-7">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  1. Serviço Desejado
                </label>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {VET_SERVICES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setServiceId(s.id);
                        setScheduled(false);
                      }}
                      className={`rounded-xl border p-3 text-left transition ${
                        serviceId === s.id
                          ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600/20'
                          : 'border-slate-200 bg-white hover:border-emerald-300'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{s.label}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{s.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    2. Espécie
                  </label>
                  <div className="mt-2 flex gap-2">
                    {(['Cão', 'Gato', 'Exótico'] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setSpecies(sp)}
                        className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${
                          species === sp
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    3. Porte
                  </label>
                  <div className="mt-2 flex gap-2">
                    {(['Pequeno', 'Médio', 'Grande'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setPetSize(sz)}
                        className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${
                          petSize === sz
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    4. Nome do Pet
                  </label>
                  <input
                    type="text"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    placeholder="Ex: Thor, Mel, Luna..."
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    5. Nome do Tutor
                  </label>
                  <input
                    type="text"
                    value={tutorName}
                    onChange={(e) => setTutorName(e.target.value)}
                    placeholder="Seu nome"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  6. Horário Preferido
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {TIME_SLOTS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSlot(t)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                        slot === t
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl bg-emerald-950 p-6 text-white shadow-xl lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Cartão de Agendamento
                  </span>
                  <PawPrint className="h-4 w-4 text-emerald-300" />
                </div>

                <dl className="mt-5 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-emerald-200/70">Serviço</dt>
                    <dd className="font-semibold text-white">{selectedService.label}</dd>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <dt className="text-xs text-emerald-200/70">Pet</dt>
                      <dd className="font-semibold text-white">
                        {petName || 'A informar'} ({species})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-emerald-200/70">Porte</dt>
                      <dd className="font-semibold text-white">{petSize}</dd>
                    </div>
                  </div>
                  <div>
                    <dt className="text-xs text-emerald-200/70">Horário preferido</dt>
                    <dd className="font-semibold text-white">{slot}</dd>
                  </div>
                </dl>

                {scheduled && (
                  <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-3 text-xs text-emerald-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>Ficha pronta! Finalize o envio pelo WhatsApp da recepção.</span>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-2.5">
                <a
                  href={buildWhatsAppUrl(client.telDigits, bookingMessage)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setScheduled(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-300"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Confirmar no WhatsApp</span>
                </a>
                <div className="text-center text-[11px] text-emerald-200/70">
                  Telefone: {client.telFormatted}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Vaccine Guide */}
      <section id="vacinas" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Calendário Preventivo
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Guia Rápido de Vacinas e Check-up por Idade
            </h2>
          </div>

          <div className="flex gap-2">
            {(
              [
                ['filhote', 'Filhote'],
                ['adulto', 'Adulto'],
                ['senior', 'Sênior (7+)'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setVaccineTab(id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  vaccineTab === id
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-emerald-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">{activeGuide.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{activeGuide.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={jumpToVaccineBooking}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <Syringe className="h-4 w-4" />
              <span>Agendar Vacinação</span>
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {activeGuide.items.map((item) => (
              <div
                key={item.name}
                className="flex items-start gap-3 rounded-xl bg-[#F7FBF8] p-4"
              >
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <div className="text-sm font-bold text-slate-900">{item.name}</div>
                  <div className="mt-0.5 text-xs text-slate-600">{item.timing}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Structure Highlights */}
      <section id="servicos-vet" className="border-t border-emerald-100 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Activity, title: 'Laboratório & Exames', desc: 'Resultados ágeis para decisões rápidas.' },
              { icon: HeartHandshake, title: 'Internação Monitorada', desc: 'Acompanhamento com boletins para a família.' },
              { icon: Scissors, title: 'Banho & Tosa Seguro', desc: 'Ambiente tranquilo e supervisão veterinária.' },
              { icon: Clock, title: 'Horário Estendido', desc: 'Facilidade para quem trabalha o dia todo.' },
            ].map((card) => (
              <div key={card.title} className="rounded-2xl border border-slate-200 p-5">
                <card.icon className="h-5 w-5 text-emerald-600" />
                <h3 className="mt-3 text-sm font-bold text-slate-900">{card.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-emerald-950 py-10 text-emerald-100">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="text-base font-bold text-white">{client.nome}</div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-200/80">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              <span>{client.endereco}</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-200/80">
              <Phone className="h-3.5 w-3.5 text-emerald-400" />
              <span>{client.telFormatted}</span>
            </div>
          </div>

          <a
            href={buildWhatsAppUrl(
              client.telDigits,
              `Olá, equipe da ${client.nome}! Gostaria de informações sobre atendimento veterinário.`,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-400"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Falar no WhatsApp</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
