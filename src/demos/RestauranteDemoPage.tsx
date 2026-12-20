import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Minus,
  Pizza,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoMiniChart } from './DemoMiniChart';
import { DemoPortalLayout } from './DemoPortalLayout';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import { DemoRoleBar, DemoToast } from './DemoRoleBar';
import { buildWhatsAppUrl, getDemoClient, scrollToSection } from './demoUtils';

interface RestauranteDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type DishCategory = 'Todos' | 'Pizzas Artesanais' | 'Na Brasa' | 'Entradas' | 'Drinks & Sobremesas';
type OrderStage = 0 | 1 | 2 | 3;

interface Dish {
  id: string;
  name: string;
  category: Exclude<DishCategory, 'Todos'>;
  desc: string;
  price: number;
  tag?: string;
  image: string;
}

interface BagEntry {
  uid: string;
  name: string;
  detail?: string;
  price: number;
  qty: number;
}

interface KitchenOrder {
  id: string;
  time: string;
  customer: string;
  mode: 'Delivery' | 'Retirada';
  itemsSummary: string;
  total: number;
  payment: string;
  stage: OrderStage;
}

interface TableSpot {
  id: string;
  seats: number;
  zone: 'Salão' | 'Varanda';
  status: 'livre' | 'reservada' | 'ocupada';
  guest?: string;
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
    id: 'calabresa-artesanal',
    name: 'Pizza Calabresa Artesanal',
    category: 'Pizzas Artesanais',
    desc: 'Calabresa curada fatiada, cebola roxa caramelizada, azeitonas pretas e orégano fresco.',
    price: 62,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=700&q=80',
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
];

const PIZZA_FLAVORS = [
  { name: 'Margherita de Búfala', price: 58 },
  { name: 'Calabresa Artesanal', price: 62 },
  { name: 'Quatro Queijos Nobres', price: 66 },
  { name: 'Parma & Mel Trufado', price: 72 },
  { name: 'Costela BBQ Desfiada', price: 74 },
];

const CRUST_OPTIONS = [
  { name: 'Borda Tradicional', price: 0 },
  { name: 'Catupiry Original', price: 12 },
  { name: 'Cheddar Cremoso', price: 10 },
  { name: 'Chocolate Belga', price: 14 },
];

const ORDER_STAGES = ['Pendente', 'Forno / Preparo', 'Saiu p/ Entrega', 'Entregue'] as const;

const INITIAL_TABLES: TableSpot[] = [
  { id: 'M1', seats: 2, zone: 'Varanda', status: 'livre' },
  { id: 'M2', seats: 4, zone: 'Varanda', status: 'ocupada', guest: 'Walk-in' },
  { id: 'M3', seats: 4, zone: 'Varanda', status: 'livre' },
  { id: 'M4', seats: 6, zone: 'Varanda', status: 'reservada', guest: 'Ana P. (20h)' },
  { id: 'M5', seats: 2, zone: 'Salão', status: 'livre' },
  { id: 'M6', seats: 4, zone: 'Salão', status: 'livre' },
  { id: 'M7', seats: 4, zone: 'Salão', status: 'ocupada', guest: 'Mesa 7' },
  { id: 'M8', seats: 8, zone: 'Salão', status: 'livre' },
];

const INITIAL_KDS_ORDERS: KitchenOrder[] = [
  {
    id: '#4084',
    time: '20:02',
    customer: 'Juliana Medeiros',
    mode: 'Delivery',
    itemsSummary: '1x Bife Ancho na Parrilla (400g), 1x Tiramisù Clássico',
    total: 130,
    payment: 'Pix',
    stage: 0,
  },
  {
    id: '#4082',
    time: '19:45',
    customer: 'Pedro Henrique',
    mode: 'Delivery',
    itemsSummary: '1x Pizza Meio-a-Meio (Margherita / Parma) + Borda Catupiry',
    total: 92,
    payment: 'Pix',
    stage: 1,
  },
  {
    id: '#4079',
    time: '19:22',
    customer: 'Marcos Lima',
    mode: 'Retirada',
    itemsSummary: '2x Pizza Calabresa Artesanal',
    total: 124,
    payment: 'Cartão',
    stage: 2,
  },
];

const STORAGE_KEY = 'demo-restaurante-kds-v3';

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
  const [bag, setBag] = useState<BagEntry[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [kdsOpen, setKdsOpen] = useState(false);
  const [kdsTab, setKdsTab] = useState<'kds' | 'mesas' | 'faturamento'>('kds');
  const [kdsFilter, setKdsFilter] = useState<'all' | OrderStage>('all');

  // Pizza Half-and-Half Builder
  const [pizzaModalOpen, setPizzaModalOpen] = useState(false);
  const [flavor1, setFlavor1] = useState(PIZZA_FLAVORS[0].name);
  const [flavor2, setFlavor2] = useState(PIZZA_FLAVORS[3].name);
  const [crust, setCrust] = useState(CRUST_OPTIONS[0].name);

  // Checkout & Live KDS Orders
  const [deliveryType, setDeliveryType] = useState<'Delivery' | 'Retirada'>('Delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [payment, setPayment] = useState<'Pix' | 'Cartão'>('Pix');

  const savedRest = (() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  })();

  const [orders, setOrders] = useState<KitchenOrder[]>(
    () => (savedRest?.orders as KitchenOrder[] | undefined) ?? INITIAL_KDS_ORDERS,
  );
  const [toast, setToast] = useState<string | null>(null);

  // TagMe-style Visual Table Map + Waitlist (persisted!)
  const [tables, setTables] = useState<TableSpot[]>(
    () => (savedRest?.tables as TableSpot[] | undefined) ?? INITIAL_TABLES,
  );
  const [selectedTableId, setSelectedTableId] = useState<string>('M3');
  const [resName, setResName] = useState('');
  const [resTime, setResTime] = useState('20:00');
  const [resCode, setResCode] = useState<string | null>(null);
  const [waitlistCount, setWaitlistCount] = useState<number>(
    () => (savedRest?.waitlistCount as number | undefined) ?? 2,
  );
  const [joinedWaitlist, setJoinedWaitlist] = useState<boolean>(
    () => (savedRest?.joinedWaitlist as boolean | undefined) ?? false,
  );

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  }

  function resetDemo() {
    window.localStorage.removeItem(STORAGE_KEY);
    setOrders(INITIAL_KDS_ORDERS);
    setTables(INITIAL_TABLES);
    setWaitlistCount(2);
    setJoinedWaitlist(false);
    notify('KDS, fila e mapa de mesas restaurados.');
  }

  function cancelKitchenOrder(id: string) {
    if (!window.confirm(`Cancelar o pedido ${id} na cozinha?`)) return;
    setOrders((prev) => prev.filter((o) => o.id !== id));
    notify(`Pedido ${id} cancelado.`);
  }

  function freeTable(id: string) {
    setTables((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'livre', guest: undefined } : t)),
    );
    notify(`Mesa ${id} liberada no salão!`);
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ orders, tables, waitlistCount, joinedWaitlist }),
      );
    } catch {
      // ignore
    }
  }, [orders, tables, waitlistCount, joinedWaitlist]);

  const visibleDishes = useMemo(
    () => DISHES.filter((d) => category === 'Todos' || d.category === category),
    [category],
  );

  const bagCount = bag.reduce((s, i) => s + i.qty, 0);
  const bagSubtotal = bag.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryFee = deliveryType === 'Delivery' && bagSubtotal > 0 ? 8 : 0;
  const bagTotal = bagSubtotal + deliveryFee;

  const halfPizzaPrice = useMemo(() => {
    const p1 = PIZZA_FLAVORS.find((f) => f.name === flavor1)?.price ?? 58;
    const p2 = PIZZA_FLAVORS.find((f) => f.name === flavor2)?.price ?? 58;
    const c = CRUST_OPTIONS.find((x) => x.name === crust)?.price ?? 0;
    return Math.max(p1, p2) + c;
  }, [flavor1, flavor2, crust]);

  function addDish(dish: Dish) {
    setBag((prev) => {
      const existing = prev.find((i) => i.uid === dish.id);
      if (existing) {
        return prev.map((i) => (i.uid === dish.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { uid: dish.id, name: dish.name, price: dish.price, qty: 1 }];
    });
  }

  function addHalfPizza() {
    setBag((prev) => [
      ...prev,
      {
        uid: `pizza-${Date.now()}`,
        name: `Pizza Meio-a-Meio: ${flavor1} / ${flavor2}`,
        detail: crust,
        price: halfPizzaPrice,
        qty: 1,
      },
    ]);
    setPizzaModalOpen(false);
    setBagOpen(true);
  }

  function updateEntryQty(uid: string, delta: number) {
    setBag((prev) =>
      prev
        .map((i) => (i.uid === uid ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  }

  function placeSystemOrder() {
    if (bag.length === 0) return;
    const id = `#${Math.floor(4100 + Math.random() * 899)}`;
    const newOrder: KitchenOrder = {
      id,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      customer: customerName.trim() || 'Cliente Online',
      mode: deliveryType,
      itemsSummary: bag.map((i) => `${i.qty}x ${i.name}`).join(', '),
      total: bagTotal,
      payment,
      stage: 0,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setBag([]);
    setBagOpen(false);
    setKdsOpen(true);
  }

  function advanceOrderStage(id: string) {
    setOrders((prev) =>
      prev.map((o) => (o.id === id && o.stage < 3 ? { ...o, stage: (o.stage + 1) as OrderStage } : o)),
    );
    notify(`Status do pedido ${id} atualizado na cozinha e no cliente!`);
  }

  function handleTableReservation(e: React.FormEvent) {
    e.preventDefault();
    if (!resName.trim() || !selectedTableId) return;
    setTables((prev) =>
      prev.map((t) =>
        t.id === selectedTableId ? { ...t, status: 'reservada', guest: `${resName.trim()} (${resTime})` } : t,
      ),
    );
    setResCode(`MESA-${selectedTableId}-${Math.floor(100 + Math.random() * 899)}`);
  }

  const orderWhatsAppUrl = buildWhatsAppUrl(
    client.telDigits,
    `Olá ${client.nome}! Pedido (${deliveryType}):\n${bag
      .map((i) => `- ${i.qty}x ${i.name}${i.detail ? ` (${i.detail})` : ''} (${formatMoney(i.price * i.qty)})`)
      .join('\n')}\nTotal: ${formatMoney(bagTotal)} · Pagamento: ${payment}${
      deliveryType === 'Delivery' && customerAddress ? `\nEndereço: ${customerAddress}` : ''
    }`,
  );

  const latestOrder = orders[0];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2B1B18]">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      <DemoRoleBar
        currentView={kdsOpen ? 'admin' : 'public'}
        onSelectView={(v) => {
          setKdsOpen(v === 'admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        publicLabel="Cardápio & Mesas"
        adminLabel={`Painel Cozinha KDS (${orders.length})`}
        hideClient
        onReset={resetDemo}
      />

      <DemoToast message={toast} />

      {/* Warm Gastronomic Header */}
      <header className="sticky top-0 z-40 border-b border-[#E8DEC8] bg-[#FAF6F0]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-initial sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5C1D24] text-[#FAF6F0] sm:h-9 sm:w-9">
              <Flame className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate font-serif text-sm font-bold leading-none text-[#5C1D24] sm:text-lg">
                {client.nome}
              </div>
              <div className="mt-0.5 hidden truncate text-[10px] font-semibold tracking-widest text-[#3D5A45] uppercase sm:block">
                Restaurante &amp; Delivery
              </div>
            </div>
          </div>

          {!kdsOpen && (
            <nav className="hidden items-center gap-6 text-xs font-semibold text-[#6B564D] md:flex">
              <button type="button" onClick={() => scrollToSection('rest-cardapio')} className="hover:text-[#5C1D24]">
                Cardápio
              </button>
              <button type="button" onClick={() => setPizzaModalOpen(true)} className="hover:text-[#5C1D24]">
                Pizza Meio-a-Meio
              </button>
              <button type="button" onClick={() => scrollToSection('rest-reserva')} className="hover:text-[#5C1D24]">
                Mapa de Mesas
              </button>
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setKdsOpen((v) => !v);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold transition sm:gap-1.5 sm:px-3 sm:py-2 sm:text-xs ${
                kdsOpen
                  ? 'bg-[#5C1D24] text-white'
                  : 'border border-[#5C1D24]/30 bg-white text-[#5C1D24] hover:bg-[#FAF6F0]'
              }`}
            >
              <ChefHat className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">{kdsOpen ? '← Cardápio' : `Cozinha (${orders.length})`}</span>
              <span className="hidden sm:inline">{kdsOpen ? '← Voltar ao Cardápio' : `Cozinha / Rastreio (${orders.length})`}</span>
            </button>
            {!kdsOpen && (
              <button
                type="button"
                onClick={() => setBagOpen(true)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#5C1D24] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm hover:bg-[#47151B] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-xs"
              >
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                <span>({bagCount})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Dedicated Kitchen KDS, Table Management & Revenue Screens with Sidebar */}
      {kdsOpen ? (
        <DemoPortalLayout
          badge="Gestor Saipos / TagMe"
          title={client.nome}
          subtitle="Operação da cozinha, salão e faturamento"
          variant="wine"
          activeId={kdsTab}
          onSelect={(id) => setKdsTab(id as typeof kdsTab)}
          onBackToSite={() => setKdsOpen(false)}
          backLabel="← Voltar ao Cardápio"
          items={[
            { id: 'kds', label: 'Pedidos Cozinha (KDS)', icon: ChefHat, badge: orders.length },
            {
              id: 'mesas',
              label: 'Salão & Fila',
              icon: LayoutGrid,
              badge: tables.filter((t) => t.status !== 'livre').length,
            },
            { id: 'faturamento', label: 'Faturamento', icon: BarChart3 },
          ]}
        >
          {kdsTab === 'kds' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-xl font-bold text-white">Pedidos na Cozinha (KDS)</h3>
                  <p className="text-xs text-[#DFD2BC]">
                    Avance a etapa para atualizar automaticamente o rastreio do cliente.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(['all', 0, 1, 2, 3] as const).map((st) => (
                    <button
                      key={String(st)}
                      type="button"
                      onClick={() => setKdsFilter(st)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        kdsFilter === st
                          ? 'bg-amber-400 text-[#241214]'
                          : 'border border-white/15 text-[#DFD2BC] hover:bg-white/10'
                      }`}
                    >
                      {st === 'all' ? `Todos (${orders.length})` : ORDER_STAGES[st]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {orders
                  .filter((o) => kdsFilter === 'all' || o.stage === kdsFilter)
                  .map((order) => (
                    <div key={order.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-amber-300">
                          {order.id} · {order.time} · {order.mode}
                        </span>
                        <span className="rounded-full bg-[#3D5A45] px-2.5 py-0.5 text-[10px] font-bold">
                          {ORDER_STAGES[order.stage]}
                        </span>
                      </div>
                      <div className="mt-1.5 text-sm font-bold">{order.customer}</div>
                      <p className="mt-0.5 text-xs text-[#DFD2BC]">{order.itemsSummary}</p>

                      <div className="mt-3 grid grid-cols-4 gap-1">
                        {ORDER_STAGES.map((st, idx) => (
                          <div key={st} className="text-center">
                            <div className={`h-1.5 rounded-full ${idx <= order.stage ? 'bg-amber-400' : 'bg-white/15'}`} />
                            <div className={`mt-1 text-[9px] ${idx <= order.stage ? 'font-semibold text-white' : 'text-white/40'}`}>
                              {st}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
                        <span className="font-bold text-amber-300">
                          {formatMoney(order.total)} · {order.payment}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              notify(`Comanda ${order.id} enviada para impressão.`);
                              window.print();
                            }}
                            className="rounded-full border border-white/25 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-white/10"
                          >
                            Imprimir
                          </button>
                          <button
                            type="button"
                            onClick={() => cancelKitchenOrder(order.id)}
                            className="rounded-full border border-rose-400/40 px-2.5 py-1 text-[10px] font-semibold text-rose-300 hover:bg-rose-500/20"
                          >
                            Cancelar
                          </button>
                          {order.stage < 3 && (
                            <button
                              type="button"
                              onClick={() => advanceOrderStage(order.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-[#241214]"
                            >
                              <span>Avançar</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {kdsTab === 'mesas' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif text-xl font-bold text-white">Gestão de Salão &amp; Mesas</h3>
                <p className="text-xs text-[#DFD2BC]">
                  Clique em qualquer mesa para alternar entre Livre e Ocupada — sincronizado em tempo real com o site.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {tables.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      if (t.status === 'livre') {
                        setTables((prev) =>
                          prev.map((x) => (x.id === t.id ? { ...x, status: 'ocupada', guest: 'Walk-in' } : x)),
                        );
                        notify(`Mesa ${t.id} marcada como ocupada.`);
                      } else {
                        freeTable(t.id);
                      }
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${
                      t.status === 'livre'
                        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25'
                        : 'border-amber-400/40 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-extrabold">{t.id}</span>
                      <span className="text-[10px] font-bold uppercase">{t.zone}</span>
                    </div>
                    <div className="mt-2 text-xs">{t.seats} lugares</div>
                    <div className="mt-1 text-[11px] font-bold">
                      {t.status === 'livre' ? 'Livre (clicar p/ ocupar)' : `Liberar ${t.id} (${t.guest || t.status})`}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div>
                  <div className="text-xs font-bold text-amber-300 uppercase">Fila de Espera Digital</div>
                  <div className="mt-0.5 text-sm font-semibold text-white">
                    {waitlistCount} grupo(s) aguardando (~{waitlistCount * 10} min)
                  </div>
                </div>
                <button
                  type="button"
                  disabled={waitlistCount === 0}
                  onClick={() => {
                    setWaitlistCount((c) => Math.max(0, c - 1));
                    notify('Próximo grupo da fila chamado para o salão!');
                  }}
                  className="rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-[#241214] disabled:opacity-40"
                >
                  Chamar próximo da fila
                </button>
              </div>
            </div>
          )}

          {kdsTab === 'faturamento' && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[11px] font-bold text-amber-300 uppercase">Faturamento do Turno</div>
                  <div className="mt-1 font-serif text-2xl font-bold text-white">
                    {formatMoney(orders.reduce((s, o) => s + o.total, 0))}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[11px] font-bold text-amber-300 uppercase">Ticket Médio</div>
                  <div className="mt-1 font-serif text-2xl font-bold text-white">
                    {formatMoney(orders.length ? orders.reduce((s, o) => s + o.total, 0) / orders.length : 0)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[11px] font-bold text-emerald-300 uppercase">Economia vs iFood (~25%)</div>
                  <div className="mt-1 font-serif text-2xl font-bold text-emerald-300">
                    {formatMoney(orders.reduce((s, o) => s + o.total, 0) * 0.25)}
                  </div>
                </div>
              </div>

              <DemoMiniChart
                title="Faturamento Delivery Próprio (Semana)"
                subtitle="0% comissão de marketplace · canal próprio"
                accentBarClass="bg-amber-400"
                dark
                data={[
                  { label: 'Ter', value: 1850, display: '1.8k' },
                  { label: 'Qua', value: 2240, display: '2.2k' },
                  { label: 'Qui', value: 2910, display: '2.9k' },
                  { label: 'Sex', value: 4680, display: '4.7k' },
                  { label: 'Sáb', value: 5820, display: '5.8k' },
                  { label: 'Dom', value: 5140, display: '5.1k' },
                ]}
              />
            </div>
          )}
        </DemoPortalLayout>
      ) : (
        <>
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
            Forno a lenha, brasa quente, delivery próprio e reserva de mesa ao vivo.
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#EADFD5] sm:text-base">
            Monte sua pizza meio-a-meio com borda recheada, acompanhe o pedido direto da cozinha
            (KDS) ou escolha sua mesa na planta do salão.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setPizzaModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-xs font-extrabold text-[#2B1215] transition hover:bg-amber-300"
            >
              <Pizza className="h-4 w-4" />
              <span>Montar Pizza Meio-a-Meio</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('rest-cardapio')}
              className="inline-flex items-center gap-2 rounded-full bg-[#FAF6F0] px-5 py-3 text-xs font-bold text-[#5C1D24]"
            >
              <UtensilsCrossed className="h-4 w-4" />
              <span>Ver Cardápio</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('rest-reserva')}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-xs font-bold text-white"
            >
              <Calendar className="h-4 w-4" />
              <span>Mapa de Mesas</span>
            </button>
          </div>

          {latestOrder && (
            <button
              type="button"
              onClick={() => setKdsOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-black/40 px-4 py-2 text-xs text-amber-200 backdrop-blur-sm"
            >
              <Truck className="h-4 w-4 text-amber-400" />
              <span>
                Pedido ativo <strong>{latestOrder.id}</strong>: {ORDER_STAGES[latestOrder.stage]} — Clique para acompanhar
              </span>
            </button>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-5 text-xs text-[#E5D5C5]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              Entrega própria em 30–45 min · Sem taxas de app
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
            <div className="text-xs font-bold tracking-widest text-[#3D5A45] uppercase">Cardápio Digital</div>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#5C1D24] sm:text-3xl">
              Pratos artesanais para Delivery ou Retirada
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['Todos', 'Pizzas Artesanais', 'Na Brasa', 'Entradas', 'Drinks & Sobremesas'] as DishCategory[]).map(
              (cat) => (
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
              ),
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleDishes.map((dish) => {
            const entry = bag.find((b) => b.uid === dish.id);
            const qty = entry?.qty ?? 0;
            return (
              <div
                key={dish.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E8DEC8] bg-white shadow-sm"
              >
                <div>
                  <div className="relative h-44 bg-[#EFE7DA]">
                    <img src={dish.image} alt={dish.name} className="h-full w-full object-cover" loading="lazy" />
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
                  <span className="text-base font-extrabold text-[#5C1D24]">{formatMoney(dish.price)}</span>
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => addDish(dish)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#5C1D24] px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Adicionar</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-full border border-[#5C1D24] px-2 py-1">
                      <button type="button" onClick={() => updateEntryQty(dish.id, -1)} className="text-[#5C1D24]">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-4 text-center text-xs font-bold">{qty}</span>
                      <button type="button" onClick={() => updateEntryQty(dish.id, 1)} className="text-[#5C1D24]">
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

      {/* TagMe-style Visual Table Map + Digital Waitlist */}
      <section id="rest-reserva" className="border-t border-[#E8DEC8] bg-white py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold tracking-widest text-[#3D5A45] uppercase">
                Gestão de Salão &amp; Reservas
              </div>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#5C1D24] sm:text-3xl">
                Escolha sua mesa no mapa ou entre na fila digital
              </h2>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Livre</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Reservada</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-zinc-400" /> Ocupada</span>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Visual Table Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
              {tables.map((t) => {
                const isSelected = selectedTableId === t.id && t.status === 'livre';
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={t.status !== 'livre'}
                    onClick={() => setSelectedTableId(t.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      t.status === 'ocupada'
                        ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400'
                        : t.status === 'reservada'
                          ? 'cursor-not-allowed border-amber-300 bg-amber-50 text-amber-900'
                          : isSelected
                            ? 'border-[#5C1D24] bg-[#5C1D24] text-white shadow-md'
                            : 'border-emerald-300 bg-emerald-50/70 text-[#2B1B18] hover:border-[#5C1D24]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-extrabold">{t.id}</span>
                      <span className="text-[10px] font-bold uppercase">{t.zone}</span>
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1 text-xs">
                      <Users className="h-3.5 w-3.5" />
                      <span>{t.seats} lugares</span>
                    </div>
                    <div className="mt-1 truncate text-[10px] font-semibold opacity-80">
                      {t.status === 'livre' ? 'Disponível' : t.guest || t.status}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Reservation + Digital Waitlist Box */}
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-[#E8DEC8] bg-[#FAF6F0] p-5">
                {resCode ? (
                  <div className="py-3 text-center">
                    <CheckCircle2 className="mx-auto h-9 w-9 text-[#3D5A45]" />
                    <div className="mt-2 font-mono text-xs font-bold text-[#5C1D24]">{resCode}</div>
                    <p className="mt-1 text-xs text-[#6B564D]">
                      Mesa <strong>{selectedTableId}</strong> reservada no sistema para <strong>{resName}</strong> às {resTime}!
                    </p>
                    <button
                      type="button"
                      onClick={() => setResCode(null)}
                      className="mt-3 rounded-full border border-[#D8CCB8] px-4 py-1.5 text-xs font-semibold text-[#5C1D24]"
                    >
                      Fazer outra reserva
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleTableReservation} className="space-y-3">
                    <div className="text-xs font-bold text-[#5C1D24] uppercase">
                      Reservar Mesa {selectedTableId}
                    </div>
                    <input
                      type="text"
                      required
                      value={resName}
                      onChange={(e) => setResName(e.target.value)}
                      placeholder="Seu nome"
                      className="w-full rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#5C1D24]"
                    />
                    <select
                      value={resTime}
                      onChange={(e) => setResTime(e.target.value)}
                      className="w-full rounded-xl border border-[#E2D6C3] bg-white px-3.5 py-2.5 text-xs"
                    >
                      <option>19:00</option>
                      <option>20:00</option>
                      <option>21:00</option>
                      <option>22:00</option>
                    </select>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-[#5C1D24] py-3 text-xs font-bold text-white"
                    >
                      Confirmar Mesa {selectedTableId}
                    </button>
                  </form>
                )}
              </div>

              {/* Digital Waitlist (TagMe-style) */}
              <div className="rounded-2xl border border-[#E8DEC8] bg-white p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#2B1B18]">Fila de Espera Digital (Hoje)</span>
                  <span className="rounded-full bg-[#FAF6F0] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#5C1D24]">
                    {waitlistCount} grupos · ~{waitlistCount * 10} min
                  </span>
                </div>
                {joinedWaitlist ? (
                  <p className="mt-2 text-xs font-semibold text-[#3D5A45]">
                    ✓ Você entrou na fila (posição #{waitlistCount}). Avisaremos quando sua mesa liberar!
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setWaitlistCount((c) => c + 1);
                      setJoinedWaitlist(true);
                    }}
                    className="mt-2.5 w-full rounded-xl border border-[#5C1D24] py-2 text-xs font-bold text-[#5C1D24] hover:bg-[#FAF6F0]"
                  >
                    Entrar na Fila de Espera Digital
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Half-and-Half Pizza Builder Modal */}
      {pizzaModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setPizzaModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pizza className="h-5 w-5 text-[#5C1D24]" />
                <h3 className="font-serif text-xl font-bold text-[#5C1D24]">Montar Pizza Meio-a-Meio</h3>
              </div>
              <button type="button" onClick={() => setPizzaModalOpen(false)} className="rounded-full bg-[#FAF6F0] p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#6B564D]">Regra da casa: prevalece o valor do sabor de maior valor + borda.</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-[#2B1B18]">1ª Metade</label>
                <select
                  value={flavor1}
                  onChange={(e) => setFlavor1(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2D6C3] px-3 py-2.5 text-xs"
                >
                  {PIZZA_FLAVORS.map((f) => (
                    <option key={f.name} value={f.name}>{f.name} ({formatMoney(f.price)})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#2B1B18]">2ª Metade</label>
                <select
                  value={flavor2}
                  onChange={(e) => setFlavor2(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2D6C3] px-3 py-2.5 text-xs"
                >
                  {PIZZA_FLAVORS.map((f) => (
                    <option key={f.name} value={f.name}>{f.name} ({formatMoney(f.price)})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#2B1B18]">Borda Recheada</label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {CRUST_OPTIONS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setCrust(c.name)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                        crust === c.name ? 'border-[#5C1D24] bg-[#5C1D24] text-white' : 'border-[#E2D6C3] text-[#6B564D]'
                      }`}
                    >
                      <div>{c.name}</div>
                      <div className="text-[10px] opacity-80">{c.price === 0 ? 'Inclusa' : `+ ${formatMoney(c.price)}`}</div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={addHalfPizza}
                className="w-full rounded-xl bg-[#5C1D24] py-3.5 text-xs font-extrabold text-white shadow-md"
              >
                Adicionar à Sacola · {formatMoney(halfPizzaPrice)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bag Drawer (System Checkout + Optional WhatsApp) */}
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
              <button type="button" onClick={() => setBagOpen(false)} className="rounded-full bg-[#FAF6F0] p-1.5 text-[#5C1D24]">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {bag.length === 0 ? (
                <p className="py-12 text-center text-xs text-[#6B564D]">
                  Sua sacola está vazia. Adicione pratos ou monte uma Pizza Meio-a-Meio!
                </p>
              ) : (
                <>
                  {bag.map((entry) => (
                    <div key={entry.uid} className="flex items-center justify-between rounded-xl border border-[#EFE7DA] bg-[#FAF6F0] p-3">
                      <div className="pr-2">
                        <div className="text-xs font-bold text-[#2B1B18]">{entry.qty}x {entry.name}</div>
                        {entry.detail && <div className="text-[11px] text-[#6B564D]">{entry.detail}</div>}
                        <div className="text-xs font-semibold text-[#5C1D24]">{formatMoney(entry.price * entry.qty)}</div>
                      </div>
                      <button type="button" onClick={() => updateEntryQty(entry.uid, -entry.qty)} className="p-1 text-[#6B564D] hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}

                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full rounded-xl border border-[#E2D6C3] px-3 py-2 text-xs outline-none focus:border-[#5C1D24]"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    {(['Delivery', 'Retirada'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDeliveryType(t)}
                        className={`rounded-xl border py-2 text-xs font-bold ${
                          deliveryType === t ? 'border-[#5C1D24] bg-[#5C1D24] text-white' : 'border-[#E2D6C3] text-[#6B564D]'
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
                          payment === p ? 'border-[#3D5A45] bg-[#3D5A45] text-white' : 'border-[#E2D6C3] text-[#6B564D]'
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

            {bag.length > 0 && (
              <div className="space-y-2 border-t border-[#E8DEC8] p-4">
                <button
                  type="button"
                  onClick={placeSystemOrder}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5C1D24] py-3 text-xs font-bold text-white shadow-md hover:bg-[#47151B]"
                >
                  <ChefHat className="h-4 w-4" />
                  <span>Enviar Pedido p/ Cozinha (KDS) · {formatMoney(bagTotal)}</span>
                </button>
                <a
                  href={orderWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#3D5A45] py-2.5 text-xs font-bold text-[#3D5A45]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Ou enviar resumo pelo WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      <footer className="bg-[#2B1215] py-8 text-center text-xs text-[#D6C3B5]">
        {client.nome} · {client.endereco} · Delivery próprio (KDS) &amp; Reservas de salão.
      </footer>
        </>
      )}
    </div>
  );
}
