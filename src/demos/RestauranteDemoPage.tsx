import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface RestauranteDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type DishCategory = 'Todos' | 'Pizzas Artesanais' | 'Na Brasa' | 'Entradas' | 'Drinks & Sobremesas';

interface Dish {
  id: string;
  name: string;
  category: Exclude<DishCategory, 'Todos'>;
  desc: string;
  price: number;
  tag?: string;
  image: string;
}

const DISHES: Dish[] = [
  {
    id: 'margherita-bufala',
    name: 'Pizza Margherita de Búfala',
    category: 'Pizzas Artesanais',
    desc: 'Fermentação natural 48h, molho de tomate San Marzano, mozzarella de búfala e manjericão fresco.',
    price: 58,
    tag: 'Forno a lenha',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'parma-rucula',
    name: 'Pizza Parma & Mel Trufado',
    category: 'Pizzas Artesanais',
    desc: 'Presunto de Parma fatiado fino, queijo brie cremoso, rúcula selvagem e toque de mel trufado.',
    price: 72,
    tag: 'Chef',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'ancho-parrilla',
    name: 'Bife Ancho na Parrilla (400g)',
    category: 'Na Brasa',
    desc: 'Corte Angus grelhado na brasa com manteiga de ervas, arroz cremoso de queijo coalho e vinagrete.',
    price: 94,
    tag: 'Serve 2',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'bruschetta-trio',
    name: 'Trio de Bruschettas da Casa',
    category: 'Entradas',
    desc: 'Pão italiano tostado na brasa com tomate confit, gorgonzola com pera e cogumelos salteados.',
    price: 36,
    image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'tiramisu',
    name: 'Tiramisù Clássico',
    category: 'Drinks & Sobremesas',
    desc: 'Creme mascarpone artesanal, biscoito embebido em espresso e cacau belga polvilhado na hora.',
    price: 28,
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'soda-frutas',
    name: 'Soda Italiana Frutas Vermelhas',
    category: 'Drinks & Sobremesas',
    desc: 'Xarope artesanal de morango e amora, água com gás e alecrim fresco.',
    price: 18,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80',
  },
];

function formatMoney(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function RestauranteDemoPage({ params, onNavigate }: RestauranteDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Forno & Brasa',
    bairro: 'Alto Branco',
    cidade: 'Campina Grande - PB',
    nota: '4.9',
    aval: '820',
    tel: '83999957453',
    endereco: 'Rua da Gastronomia, 410 — Alto Branco, Campina Grande - PB',
  });

  const [category, setCategory] = useState<DishCategory>('Todos');
  const [bag, setBag] = useState<Record<string, number>>({});
  const [bagOpen, setBagOpen] = useState(false);
  const [deliveryType, setDeliveryType] = useState<'Delivery' | 'Retirada'>('Delivery');
  const [customerAddress, setCustomerAddress] = useState('');
  const [payment, setPayment] = useState<'Pix' | 'Cartão'>('Pix');

  // Table reservation
  const [resName, setResName] = useState('');
  const [resDate, setResDate] = useState('Hoje');
  const [resTime, setResTime] = useState('20:00');
  const [resGuests, setResGuests] = useState('4 pessoas');
  const [resArea, setResArea] = useState<'Salão Interno' | 'Varanda' | 'Área Kids'>('Varanda');
  const [resCode, setResCode] = useState<string | null>(null);

  const visibleDishes = useMemo(
    () => DISHES.filter((d) => category === 'Todos' || d.category === category),
    [category],
  );

  const bagItems = Object.entries(bag)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ dish: DISHES.find((d) => d.id === id)!, qty }))
    .filter((entry) => Boolean(entry.dish));

  const bagCount = bagItems.reduce((s, i) => s + i.qty, 0);
  const bagSubtotal = bagItems.reduce((s, i) => s + i.dish.price * i.qty, 0);
  const deliveryFee = deliveryType === 'Delivery' && bagSubtotal > 0 ? 8 : 0;
  const bagTotal = bagSubtotal + deliveryFee;

  function updateQty(id: string, delta: number) {
    setBag((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  }

  const orderWhatsAppUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá ${client.nome}! Gostaria de fazer um pedido (${deliveryType}):\n${bagItems
      .map((i) => `- ${i.qty}x ${i.dish.name} (${formatMoney(i.dish.price * i.qty)})`)
      .join('\n')}\nTotal: ${formatMoney(bagTotal)} · Pagamento: ${payment}${
      deliveryType === 'Delivery' && customerAddress ? `\nEndereço: ${customerAddress}` : ''
    }`,
  );

  function handleReservation(e: React.FormEvent) {
    e.preventDefault();
    if (!resName.trim()) return;
    setResCode(`MESA-${Math.floor(100 + Math.random() * 900)}`);
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2B1B18]">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      {/* Warm Gastronomic Header */}
      <header className="sticky top-0 z-40 border-b border-[#E8DEC8] bg-[#FAF6F0]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#5C1D24] text-[#FAF6F0]">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <div className="font-serif text-lg font-bold leading-none text-[#5C1D24]">
                {client.nome}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold tracking-widest text-[#3D5A45] uppercase">
                Restaurante &amp; Delivery
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-[#6B564D] md:flex">
            <button
              type="button"
              onClick={() => scrollToSection('rest-cardapio')}
              className="hover:text-[#5C1D24]"
            >
              Cardápio Rápido
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('rest-reserva')}
              className="hover:text-[#5C1D24]"
            >
              Reservar Mesa
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5C1D24] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#47151B]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Sacola ({bagCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#2B1215] text-[#FAF6F0]">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1500&q=80"
          alt="Ambiente do restaurante"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#3D5A45] px-3 py-1 text-[11px] font-bold">
            <Clock className="h-3.5 w-3.5" />
            <span>Aberto hoje · 18h às 23h30</span>
          </div>
          <h1 className="mt-4 max-w-2xl font-serif text-3xl font-bold leading-tight sm:text-5xl">
            Forno a lenha, brasa quente e pedido pronto em 2 cliques no WhatsApp.
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#EADFD5] sm:text-base">
            Peça pelo nosso cardápio digital sem taxas extras ou garanta sua mesa para hoje à noite
            em {client.bairro}.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('rest-cardapio')}
              className="inline-flex items-center gap-2 rounded-full bg-[#FAF6F0] px-6 py-3 text-xs font-bold text-[#5C1D24] transition hover:bg-white"
            >
              <UtensilsCrossed className="h-4 w-4" />
              <span>Ver Cardápio &amp; Pedir</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('rest-reserva')}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-xs font-bold text-white transition hover:border-white"
            >
              <Calendar className="h-4 w-4" />
              <span>Reservar Mesa</span>
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5 text-xs text-[#E5D5C5]">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {client.nota} ({client.aval} avaliações)
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {client.endereco}
            </span>
          </div>
        </div>
      </section>

      {/* Fast Menu */}
      <section id="rest-cardapio" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold tracking-widest text-[#3D5A45] uppercase">
              Cardápio Digital
            </div>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#5C1D24] sm:text-3xl">
              Escolha seus pratos para Delivery ou Retirada
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              ['Todos', 'Pizzas Artesanais', 'Na Brasa', 'Entradas', 'Drinks & Sobremesas'] as DishCategory[]
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[#5C1D24] text-white'
                    : 'border border-[#E2D6C3] bg-white text-[#6B564D] hover:border-[#5C1D24]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleDishes.map((dish) => {
            const qty = bag[dish.id] || 0;
            return (
              <div
                key={dish.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E8DEC8] bg-white shadow-sm"
              >
                <div>
                  <div className="relative h-44 bg-[#EFE7DA]">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                    {dish.tag && (
                      <span className="absolute top-3 left-3 rounded-full bg-[#5C1D24]/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {dish.tag}
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] font-semibold text-[#3D5A45]">{dish.category}</div>
                    <h3 className="mt-1 font-serif text-lg font-bold text-[#2B1B18]">{dish.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B564D]">{dish.desc}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#F0E8D9] px-4 py-3">
                  <span className="text-base font-extrabold text-[#5C1D24]">
                    {formatMoney(dish.price)}
                  </span>

                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateQty(dish.id, 1)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#5C1D24] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#47151B]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Adicionar</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-full border border-[#5C1D24] px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateQty(dish.id, -1)}
                        className="text-[#5C1D24]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-4 text-center text-xs font-bold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(dish.id, 1)}
                        className="text-[#5C1D24]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Table Reservation */}
      <section id="rest-reserva" className="border-t border-[#E8DEC8] bg-white py-16">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="text-xs font-bold tracking-widest text-[#3D5A45] uppercase">
              Reserva Online
            </div>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#5C1D24] sm:text-3xl">
              Reserve sua mesa sem esperar na fila
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6B564D]">
              Escolha o ambiente ideal para jantar a dois, aniversário ou confraternização com a
              família.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8DEC8] bg-[#FAF6F0] p-6 lg:col-span-7">
            {resCode ? (
              <div className="py-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#3D5A45]" />
                <div className="mt-2 font-mono text-xs font-bold text-[#5C1D24]">
                  RESERVA {resCode}
                </div>
                <h3 className="mt-1 font-serif text-xl font-bold text-[#2B1B18]">
                  Mesa pré-reservada para {resName}!
                </h3>
                <p className="mt-1 text-xs text-[#6B564D]">
                  {resDate} às {resTime} · {resGuests} · {resArea}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <a
                    href={buildWhatsAppUrl(
                      client.telDigits,
                      `Olá ${client.nome}! Fiz a reserva ${resCode} pelo site em nome de ${resName} para ${resDate} às ${resTime} (${resGuests}, ${resArea}).`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#3D5A45] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Confirmar no WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setResCode(null)}
                    className="rounded-full border border-[#D8CCB8] px-4 py-2.5 text-xs font-semibold text-[#6B564D]"
                  >
                    Nova reserva
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReservation} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={resName}
                    onChange={(e) => setResName(e.target.value)}
                    placeholder="Seu nome"
                    className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#5C1D24]"
                  />
                  <select
                    value={resGuests}
                    onChange={(e) => setResGuests(e.target.value)}
                    className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#5C1D24]"
                  >
                    <option>2 pessoas</option>
                    <option>4 pessoas</option>
                    <option>6 pessoas</option>
                    <option>8+ pessoas (Evento)</option>
                  </select>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                    className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#5C1D24]"
                  >
                    <option>Hoje</option>
                    <option>Amanhã</option>
                    <option>Sexta-feira</option>
                    <option>Sábado</option>
                  </select>
                  <select
                    value={resTime}
                    onChange={(e) => setResTime(e.target.value)}
                    className="rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#5C1D24]"
                  >
                    <option>19:00</option>
                    <option>20:00</option>
                    <option>21:00</option>
                    <option>22:00</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['Salão Interno', 'Varanda', 'Área Kids'] as const).map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setResArea(area)}
                      className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-bold ${
                        resArea === area
                          ? 'border-[#5C1D24] bg-[#5C1D24] text-white'
                          : 'border-[#E2D6C3] bg-white text-[#6B564D]'
                      }`}
                    >
                      <Users className="h-3 w-3" />
                      <span>{area}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#5C1D24] py-3 text-xs font-bold text-white transition hover:bg-[#47151B]"
                >
                  Garantir Reserva de Mesa
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Bag Drawer */}
      {bagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          onClick={() => setBagOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E8DEC8] px-5 py-4">
              <h3 className="font-serif text-lg font-bold text-[#5C1D24]">Seu Pedido</h3>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="rounded-full bg-[#FAF6F0] p-1.5 text-[#5C1D24]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {bagItems.length === 0 ? (
                <p className="py-12 text-center text-xs text-[#6B564D]">
                  Sua sacola está vazia. Adicione pratos do cardápio para enviar o pedido no
                  WhatsApp.
                </p>
              ) : (
                <>
                  {bagItems.map(({ dish, qty }) => (
                    <div
                      key={dish.id}
                      className="flex items-center justify-between rounded-xl border border-[#EFE7DA] bg-[#FAF6F0] p-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#2B1B18]">
                          {qty}x {dish.name}
                        </div>
                        <div className="text-xs font-semibold text-[#5C1D24]">
                          {formatMoney(dish.price * qty)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateQty(dish.id, -qty)}
                        className="p-1 text-[#6B564D] hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {(['Delivery', 'Retirada'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDeliveryType(t)}
                        className={`rounded-xl border py-2 text-xs font-bold ${
                          deliveryType === t
                            ? 'border-[#5C1D24] bg-[#5C1D24] text-white'
                            : 'border-[#E2D6C3] text-[#6B564D]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {deliveryType === 'Delivery' && (
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Endereço completo para entrega..."
                      className="w-full rounded-xl border border-[#E2D6C3] px-3 py-2 text-xs outline-none focus:border-[#5C1D24]"
                    />
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    {(['Pix', 'Cartão'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPayment(p)}
                        className={`rounded-xl border py-2 text-xs font-bold ${
                          payment === p
                            ? 'border-[#3D5A45] bg-[#3D5A45] text-white'
                            : 'border-[#E2D6C3] text-[#6B564D]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1 border-t border-[#E8DEC8] pt-3 text-xs">
                    <div className="flex justify-between text-[#6B564D]">
                      <span>Subtotal</span>
                      <span>{formatMoney(bagSubtotal)}</span>
                    </div>
                    {deliveryFee > 0 && (
                      <div className="flex justify-between text-[#6B564D]">
                        <span>Taxa de entrega</span>
                        <span>{formatMoney(deliveryFee)}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1 text-sm font-extrabold text-[#5C1D24]">
                      <span>Total</span>
                      <span>{formatMoney(bagTotal)}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {bagItems.length > 0 && (
              <div className="border-t border-[#E8DEC8] p-4">
                <a
                  href={orderWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3D5A45] py-3.5 text-xs font-bold text-white shadow-md transition hover:bg-[#2E4635]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enviar Pedido no WhatsApp · {formatMoney(bagTotal)}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      <footer className="bg-[#2B1215] py-8 text-center text-xs text-[#D6C3B5]">
        {client.nome} · {client.endereco} · Delivery direto sem taxas de aplicativo.
      </footer>
    </div>
  );
}
