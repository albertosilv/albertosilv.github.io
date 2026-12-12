import { useState } from 'react';
import {
  AlertCircle,
  Award,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface OdontoDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

const TREATMENTS = [
  {
    id: 'avaliacao',
    name: 'Avaliação Completa & Limpeza',
    category: 'Prevenção',
    duration: '40 min',
    desc: 'Profilaxia com ultrassom, remoção de tártaro, aplicação de flúor e plano de tratamento digital.',
  },
  {
    id: 'implante',
    name: 'Implantes Dentários',
    category: 'Reabilitação',
    duration: 'Avaliação 45 min',
    desc: 'Implantes com planejamento tomográfico 3D e próteses de porcelana com aspecto natural.',
  },
  {
    id: 'ortodontia',
    name: 'Ortodontia & Alinhadores',
    category: 'Estética',
    duration: '40 min',
    desc: 'Aparelho estético, autoligado ou alinhadores transparentes com previsão digital do sorriso.',
  },
  {
    id: 'clareamento',
    name: 'Clareamento Dental a Laser',
    category: 'Estética',
    duration: '50 min',
    desc: 'Protocolo seguro em consultório com controle de sensibilidade e resultado visível desde a 1ª sessão.',
  },
  {
    id: 'lentes',
    name: 'Lentes de Contato Dental',
    category: 'Estética',
    duration: 'Planejamento 1h',
    desc: 'Facetas ultrafinas em porcelana para harmonizar formato, cor e simetria do sorriso.',
  },
  {
    id: 'urgencia',
    name: 'Urgência / Dor de Dente',
    category: 'Urgência',
    duration: 'Atendimento prioritário',
    desc: 'Alívio imediato para dor aguda, dente quebrado, inchaço ou queda de prótese/restauração.',
  },
];

const INSURANCES = [
  'Particular',
  'Unimed Odonto',
  'Amil Dental',
  'Bradesco Dental',
  'SulAmérica Odonto',
  'OdontoPrev',
];

const TIME_SLOTS = ['08:00', '09:30', '11:00', '14:00', '15:30', '17:00', '18:30'];

const TEAM = [
  {
    name: 'Dr. Rafael Nóbrega',
    cro: 'CRO-PB 6412',
    role: 'Implantodontia e Prótese',
    specialtyId: 'implante',
  },
  {
    name: 'Dra. Camila Medeiros',
    cro: 'CRO-PB 7198',
    role: 'Estética Dental e Lentes',
    specialtyId: 'lentes',
  },
  {
    name: 'Dra. Beatriz Almeida',
    cro: 'CRO-PB 7845',
    role: 'Ortodontia e Alinhadores',
    specialtyId: 'ortodontia',
  },
];

const FAQS = [
  {
    q: 'Vocês atendem urgência odontológica no mesmo dia?',
    a: 'Sim! Reservamos horários prioritários diariamente para casos de dor aguda, fratura dentária ou desconforto repentino. Basta clicar no botão de urgência.',
  },
  {
    q: 'Como funciona o parcelamento de tratamentos maiores?',
    a: 'Aceitamos Pix, cartões de crédito em até 12x sem juros (conforme plano de tratamento) e principais convênios odontológicos.',
  },
  {
    q: 'Preciso levar exames na primeira consulta?',
    a: 'Não é obrigatório. Caso já tenha radiografia panorâmica recente, pode trazer; se precisar, solicitamos ou realizamos o exame digital na avaliação.',
  },
];

function getNextDays(): { label: string; value: string }[] {
  const days: { label: string; value: string }[] = [];
  const formatter = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });
  const now = new Date();
  for (let i = 0; i < 5; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const label = i === 0 ? `Hoje (${formatter.format(d)})` : formatter.format(d);
    days.push({ label, value: d.toISOString().slice(0, 10) });
  }
  return days;
}

export function OdontoDemoPage({ params, onNavigate }: OdontoDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Clínica OdontoVida Campina',
    bairro: 'Estação Velha',
    nota: '4.9',
    aval: '1.459',
    tel: '83987572028',
    endereco: 'Estação Velha, Campina Grande - PB',
  });

  const nextDays = getNextDays();
  const [selectedTreatment, setSelectedTreatment] = useState(TREATMENTS[0].id);
  const [insurance, setInsurance] = useState('Particular');
  const [selectedDay, setSelectedDay] = useState(nextDays[0].label);
  const [selectedTime, setSelectedTime] = useState('09:30');
  const [patientName, setPatientName] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [filterCat, setFilterCat] = useState('Todos');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const treatmentObj =
    TREATMENTS.find((t) => t.id === selectedTreatment) ?? TREATMENTS[0];

  const categories = ['Todos', 'Estética', 'Reabilitação', 'Prevenção', 'Urgência'];
  const filteredTreatments =
    filterCat === 'Todos'
      ? TREATMENTS
      : TREATMENTS.filter((t) => t.category === filterCat);

  const bookingMessage = `Olá, equipe da ${client.nome}! Gostaria de confirmar meu pré-agendamento pelo site:\n\n• Paciente: ${patientName || 'Não informado'}\n• Tratamento: ${treatmentObj.name}\n• Convênio/Tipo: ${insurance}\n• Dia preferido: ${selectedDay}\n• Horário: ${selectedTime}\n\nAguardo confirmação!`;

  const urgencyUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá, ${client.nome}! Preciso de atendimento de URGÊNCIA odontológica hoje. Há horário prioritário disponível?`,
  );

  function jumpToBooking(treatmentId: string) {
    setSelectedTreatment(treatmentId);
    setConfirmed(false);
    document.getElementById('agendamento')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* Urgency Strip */}
      <div className="bg-teal-900 px-4 py-2 text-center text-xs text-teal-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <AlertCircle className="h-3.5 w-3.5 text-amber-300" />
            Atendimento prioritário para dor de dente e urgências
          </span>
          <a
            href={urgencyUrl}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-amber-300 underline underline-offset-2 hover:text-white"
          >
            Chamar Plantão agora →
          </a>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 sm:text-base">{client.nome}</div>
              <div className="text-[11px] text-slate-500">{client.endereco}</div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <button type="button" onClick={() => scrollToSection('tratamentos')} className="hover:text-teal-700">Tratamentos</button>
            <button type="button" onClick={() => scrollToSection('agendamento')} className="hover:text-teal-700">Agendar</button>
            <button type="button" onClick={() => scrollToSection('equipe')} className="hover:text-teal-700">Equipe</button>
            <button type="button" onClick={() => scrollToSection('duvidas')} className="hover:text-teal-700">Dúvidas</button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('agendamento')}
            className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-800 sm:text-sm"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Agendar Consulta</span>
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50/80 via-white to-cyan-50/50 py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-800 shadow-sm">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>
                {client.nota} no Google ({client.aval} avaliações reais) · {client.bairro}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
              Odontologia moderna, sem medo e com atendimento humanizado.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Na <strong>{client.nome}</strong>, você conta com especialistas em implantes, estética
              dental, ortodontia e atendimento de urgência com agendamento online em segundos.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('agendamento')}
                className="inline-flex items-center gap-2 rounded-full bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/15 transition hover:bg-teal-800"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Agendar Avaliação Online</span>
              </button>
              <a
                href={urgencyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <AlertCircle className="h-4 w-4" />
                <span>Urgência / Dor de Dente</span>
              </a>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-slate-200/80 pt-6">
              {[
                { icon: ShieldCheck, title: 'Biossegurança', sub: 'Protocolo rigoroso' },
                { icon: CreditCard, title: 'Facilidade', sub: 'Até 12x e Convênios' },
                { icon: Clock, title: 'Pontualidade', sub: 'Sem longas filas' },
              ].map((b) => (
                <div key={b.title}>
                  <b.icon className="h-4 w-4 text-teal-700" />
                  <div className="mt-1 text-xs font-bold text-slate-900 sm:text-sm">{b.title}</div>
                  <div className="text-[11px] text-slate-500">{b.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-teal-100 bg-white p-2 shadow-2xl shadow-teal-950/10">
              <img
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80"
                alt="Consultório odontológico moderno"
                className="h-72 w-full rounded-2xl object-cover sm:h-96"
              />
              <div className="absolute right-5 bottom-5 left-5 rounded-2xl bg-white/95 p-3.5 shadow-lg backdrop-blur-md">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">Próximo horário livre</span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                    Hoje · {selectedTime}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Confirmação rápida pelo WhatsApp {client.telFormatted}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Pre-Booking */}
      <section id="agendamento" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Agendamento Online
          </span>
          <h2 className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl">
            Escolha o tratamento e reserve seu horário
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Selecione abaixo os detalhes da consulta para gerar seu pré-agendamento instantâneo.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-7 lg:col-span-7">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Qual tratamento você procura?
              </label>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {TREATMENTS.map((t) => {
                  const active = selectedTreatment === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSelectedTreatment(t.id);
                        setConfirmed(false);
                      }}
                      className={`rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600/20'
                          : 'border-slate-200 bg-white hover:border-teal-300'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{t.name}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{t.duration}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  2. Convênio ou Particular
                </label>
                <select
                  value={insurance}
                  onChange={(e) => setInsurance(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600"
                >
                  {INSURANCES.map((ins) => (
                    <option key={ins} value={ins}>
                      {ins}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  3. Seu Nome
                </label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Ex: Ana Paula Silva"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                4. Dia Preferido
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {nextDays.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setSelectedDay(d.label)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      selectedDay === d.label
                        ? 'bg-teal-700 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-teal-400'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                5. Horário Disponível
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      selectedTime === slot
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-teal-500'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Summary / Receipt */}
          <div className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-teal-950 p-6 text-white shadow-xl lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                  Resumo da Consulta
                </span>
                <Stethoscope className="h-4 w-4 text-teal-300" />
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-teal-200/70">Clínica</dt>
                  <dd className="font-semibold text-white">{client.nome}</dd>
                </div>
                <div>
                  <dt className="text-xs text-teal-200/70">Tratamento</dt>
                  <dd className="font-semibold text-white">{treatmentObj.name}</dd>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-xs text-teal-200/70">Dia</dt>
                    <dd className="font-semibold text-white">{selectedDay}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-teal-200/70">Horário</dt>
                    <dd className="font-semibold text-white">{selectedTime}</dd>
                  </div>
                </div>
                <div>
                  <dt className="text-xs text-teal-200/70">Modalidade</dt>
                  <dd className="font-semibold text-white">{insurance}</dd>
                </div>
              </dl>

              {confirmed && (
                <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  <span>
                    Pré-agendamento gerado! Clique no botão abaixo para confirmar na recepção pelo
                    WhatsApp.
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-2.5">
              <a
                href={buildWhatsAppUrl(client.telDigits, bookingMessage)}
                target="_blank"
                rel="noreferrer"
                onClick={() => setConfirmed(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Confirmar no WhatsApp</span>
              </a>
              <div className="text-center text-[11px] text-teal-200/70">
                Recepção rápida · {client.telFormatted}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Treatments Catalog */}
      <section id="tratamentos" className="border-y border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700">
                Especialidades
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                Tratamentos completos no mesmo lugar
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    filterCat === cat
                      ? 'bg-teal-700 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTreatments.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-300"
              >
                <div>
                  <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                    {t.category}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-slate-900">{t.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">{t.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToBooking(t.id)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-900"
                >
                  <span>Agendar este tratamento →</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="equipe" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Corpo Clínico
          </span>
          <h2 className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl">
            Especialistas dedicados ao seu sorriso
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {TEAM.map((doc) => (
            <div
              key={doc.cro}
              className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">{doc.name}</h3>
              <div className="text-xs font-semibold text-teal-700">{doc.cro}</div>
              <p className="mt-1.5 text-xs text-slate-600">{doc.role}</p>
              <button
                type="button"
                onClick={() => jumpToBooking(doc.specialtyId)}
                className="mt-4 w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 transition hover:border-teal-500 hover:text-teal-800"
              >
                Agendar avaliação
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="duvidas" className="border-t border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-900">Dúvidas Frequentes</h2>
          <div className="mt-7 space-y-3">
            {FAQS.map((f, idx) => {
              const open = openFaq === idx;
              return (
                <div key={f.q} className="rounded-xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-slate-100 px-5 py-3.5 text-sm text-slate-600">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 py-10 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="text-base font-bold text-white">{client.nome}</div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-teal-400" />
              <span>{client.endereco}</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <Phone className="h-3.5 w-3.5 text-teal-400" />
              <span>{client.telFormatted}</span>
            </div>
          </div>

          <a
            href={buildWhatsAppUrl(
              client.telDigits,
              `Olá, ${client.nome}! Gostaria de agendar uma avaliação odontológica.`,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Agendar pelo WhatsApp</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
