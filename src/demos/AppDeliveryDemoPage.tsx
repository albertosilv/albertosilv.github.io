import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Copy,
  CreditCard,
  Flame,
  Home,
  MapPin,
  Minus,
  Package,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { getDemoClient } from './demoUtils';
import { MobileAppShell, type PushToast } from './MobileAppShell';

interface AppDeliveryDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type Category = 'Todos' | 'Burgers' | 'Combos' | 'Açaí' | 'Bebidas';
type TabKey = 'home' | 'search' | 'orders' | 'profile';

interface MenuItem {
  id: string;
  name: string;
  category: Exclude<Category, 'Todos'>;
  description: string;
  price: number;
  oldPrice?: number;
  prepTime: string;
  rating: string;
  badge?: string;
  image: string;
  addons: { id: string; label: string; price: number }[];
}

interface CartEntry {
  uid: string;
  item: MenuItem;
  qty: number;
  selectedAddons: { id: string; label: string; price: number }[];
  note: string;
}

interface DeliveryOrder {
  id: string;
  createdAt: string;
  itemsSummary: string;
  total: number;
  payment: 'Pix' | 'Cartão na entrega';
  statusStep: number; // 0 confirmado, 1 preparando, 2 saiu para entrega, 3 entregue
  address: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'brava-smash',
    name: 'Brava Smash Duplo',
    category: 'Burgers',
    description: '2x smash 90g na chapa, cheddar inglês derretido, cebola caramelizada e maionese da casa no brioche.',
    price: 34.9,
    oldPrice: 39.9,
    prepTime: '20-30 min',
    rating: '4.9',
    badge: 'Mais pedido',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    addons: [
      { id: 'bacon', label: 'Bacon crocante', price: 6.0 },
      { id: 'cheddar', label: 'Extra cheddar cremoso', price: 5.0 },
      { id: 'fritas', label: 'Batata rústica P', price: 11.0 },
    ],
  },
  {
    id: 'costela-defumada',
    name: 'Costela BBQ Defumada',
    category: 'Burgers',
    description: 'Blend 180g + costela desfiada 8h no defumador, queijo coalho maçaricado e barbecue artesanal.',
    price: 42.0,
    prepTime: '25-35 min',
    rating: '4.9',
    badge: 'Chef',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
    addons: [
      { id: 'bacon', label: 'Bacon crocante', price: 6.0 },
      { id: 'onion', label: 'Onion rings (6 un)', price: 12.0 },
      { id: 'maionese', label: 'Maionese de alho extra', price: 3.5 },
    ],
  },
  {
    id: 'combo-dupla',
    name: 'Combo Casal Brava',
    category: 'Combos',
    description: '2 Brava Smash Duplo + 1 Fritas Grande com cheddar e bacon + 2 refrigerantes lata 350ml.',
    price: 84.9,
    oldPrice: 98.0,
    prepTime: '25-35 min',
    rating: '5.0',
    badge: 'Economize R$ 13',
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=600&q=80',
    addons: [
      { id: 'molho', label: 'Combo 3 molhos artesanais', price: 8.0 },
      { id: 'brownie', label: 'Brownie com calda quente', price: 14.0 },
    ],
  },
  {
    id: 'acai-500',
    name: 'Açaí Cremoso 500ml',
    category: 'Açaí',
    description: 'Açaí puro batido na hora com leite Ninho, morango fresco, paçoca e granola crocante.',
    price: 24.5,
    prepTime: '15-20 min',
    rating: '4.8',
    badge: 'Geladinho',
    image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=600&q=80',
    addons: [
      { id: 'nutella', label: 'Creme de avelã (Nutella)', price: 7.0 },
      { id: 'kiwi', label: 'Kiwi fatiado', price: 4.5 },
      { id: 'condensado', label: 'Leite condensado extra', price: 3.0 },
    ],
  },
  {
    id: 'limonada-suica',
    name: 'Limonada Suíça 400ml',
    category: 'Bebidas',
    description: 'Limão tahiti fresco batido com leite condensado e gelo triturado na hora.',
    price: 12.9,
    prepTime: '10-15 min',
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
    addons: [{ id: 'hortela', label: 'Folhas de hortelã fresca', price: 1.5 }],
  },
];

const ORDER_STEPS = [
  { label: 'Pedido confirmado', desc: 'A cozinha recebeu seu pedido', icon: CheckCircle2 },
  { label: 'Em preparo', desc: 'Chapa quente! Preparando tudo na hora', icon: ChefHat },
  { label: 'Saiu para entrega', desc: 'Entregador a caminho do seu endereço', icon: Truck },
  { label: 'Entregue', desc: 'Bom apetite! Obrigado pela preferência', icon: Package },
];

const ORDERS_STORAGE_KEY = 'demo-app-delivery-orders-v1';

function formatMoney(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function AppDeliveryDemoPage({ params, onNavigate }: AppDeliveryDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Brava Burger & Açaí',
    bairro: 'Catolé',
    cidade: 'Campina Grande - PB',
    nota: '4.9',
    aval: '640',
    tel: '83999957453',
    endereco: 'Catolé, Campina Grande - PB',
  });

  const [tab, setTab] = useState<TabKey>('home');
  const [category, setCategory] = useState<Category>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [modalAddons, setModalAddons] = useState<string[]>([]);
  const [modalQty, setModalQty] = useState(1);
  const [modalNote, setModalNote] = useState('');

  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Pix' | 'Cartão na entrega'>('Pix');
  const [pixCopied, setPixCopied] = useState(false);
  const [address, setAddress] = useState(() => {
    try {
      return window.localStorage.getItem('demo-app-delivery-addr-v1') || `Rua Principal, 245 — ${client.bairro}`;
    } catch {
      return `Rua Principal, 245 — ${client.bairro}`;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('demo-app-delivery-addr-v1', address);
    } catch {
      // ignore
    }
  }, [address]);

  const [orders, setOrders] = useState<DeliveryOrder[]>(() => {
    try {
      const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DeliveryOrder[]) : [];
    } catch {
      return [];
    }
  });

  const [pushToast, setPushToast] = useState<PushToast | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  function triggerPush(title: string, body: string) {
    setPushToast({ id: Date.now(), title, body, time: 'agora' });
  }

  useEffect(() => {
    if (!pushToast) return;
    const t = window.setTimeout(() => setPushToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [pushToast]);

  const filteredMenu = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const catOk = category === 'Todos' || item.category === category;
      const q = searchQuery.trim().toLowerCase();
      const searchOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [category, searchQuery]);

  const cartCount = cart.reduce((acc, c) => acc + c.qty, 0);
  const cartSubtotal = cart.reduce((acc, c) => {
    const addonsSum = c.selectedAddons.reduce((a, b) => a + b.price, 0);
    return acc + (c.item.price + addonsSum) * c.qty;
  }, 0);
  const discount = couponApplied ? cartSubtotal * 0.1 : 0;
  const deliveryFee = cartSubtotal >= 70 || cartSubtotal === 0 ? 0 : 6.9;
  const cartTotal = Math.max(0, cartSubtotal - discount + deliveryFee);

  function openItemModal(item: MenuItem) {
    setActiveItem(item);
    setModalAddons([]);
    setModalQty(1);
    setModalNote('');
  }

  function addItemToCart() {
    if (!activeItem) return;
    const chosen = activeItem.addons.filter((a) => modalAddons.includes(a.id));
    setCart((prev) => [
      ...prev,
      {
        uid: `${activeItem.id}-${Date.now()}`,
        item: activeItem,
        qty: modalQty,
        selectedAddons: chosen,
        note: modalNote.trim(),
      },
    ]);
    setActiveItem(null);
  }

  function removeCartEntry(uid: string) {
    setCart((prev) => prev.filter((c) => c.uid !== uid));
  }

  function applyCoupon() {
    if (couponInput.trim().toUpperCase() === 'PRIMEIRA10') {
      setCouponApplied(true);
      setCouponError(null);
      triggerPush('Cupom aplicado! 🎉', 'Você ganhou 10% OFF com o cupom PRIMEIRA10.');
    } else {
      setCouponApplied(false);
      setCouponError('Cupom inválido. Use PRIMEIRA10 para ganhar 10% OFF.');
    }
  }

  function placeOrder() {
    if (cart.length === 0) return;
    const orderNumber = `#${Math.floor(1000 + Math.random() * 9000)}`;
    const summary = cart.map((c) => `${c.qty}x ${c.item.name}`).join(', ');
    const earnedCashback = Math.max(1, Math.round(cartTotal * 0.05 * 100) / 100);
    const newOrder: DeliveryOrder = {
      id: orderNumber,
      createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      itemsSummary: summary,
      total: cartTotal,
      payment: paymentMethod,
      statusStep: 0,
      address,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setCouponApplied(false);
    setCouponInput('');
    setCartOpen(false);
    setTab('orders');
    triggerPush(
      `${client.nome} · Pedido ${orderNumber}`,
      `Pedido confirmado! Você ganhou ${formatMoney(earnedCashback)} de cashback na carteira.`,
    );
  }

  function advanceOrderStep(orderId: string) {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId || o.statusStep >= 3) return o;
        const nextStep = o.statusStep + 1;
        const stepInfo = ORDER_STEPS[nextStep];
        triggerPush(`${client.nome} · ${o.id}`, `${stepInfo.label}: ${stepInfo.desc}`);
        return { ...o, statusStep: nextStep };
      }),
    );
  }

  const activeOrder = orders[0];

  return (
    <MobileAppShell
      appName={client.nome}
      subtitle="Aplicativo mobile próprio de delivery sem taxas de marketplace — cardápio interativo, cupom, Pix Copia e Cola e rastreio do pedido em tempo real."
      badge="App Mobile · Delivery"
      accentClass="bg-orange-500/15 text-orange-400 border border-orange-500/30"
      statusBarTheme="light"
      highlights={[
        'Cardápio com categorias, busca instantânea e personalização de adicionais',
        'Carrinho inteligente com cupom de desconto (use PRIMEIRA10)',
        'Checkout com Pix (QR Code + Copia e Cola) ou cartão na entrega',
        'Rastreio do pedido em tempo real com notificações push simuladas',
      ]}
      pushToast={pushToast}
      onDismissPush={() => setPushToast(null)}
      onTriggerDemoPush={() =>
        triggerPush(
          `${client.nome} · Oferta Relâmpago 🔥`,
          'Use o cupom PRIMEIRA10 agora e ganhe 10% OFF + frete grátis acima de R$ 70!',
        )
      }
      onNavigate={onNavigate}
    >
      <div className="flex h-full flex-col bg-[#FAFAFA] text-zinc-900">
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-24">
          {tab === 'home' && (
            <div>
              {/* App Header */}
              <div className="sticky top-0 z-20 border-b border-zinc-100 bg-white/95 px-4 pt-3 pb-3 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-orange-600 uppercase">
                      <MapPin className="h-3 w-3" />
                      <span>Entregar em</span>
                    </div>
                    <p className="truncate text-xs font-bold text-zinc-900">{address}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Aberto
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('/servicos')}
                      className="rounded-full border border-zinc-200 p-1.5 text-zinc-600 md:hidden"
                      aria-label="Voltar ao portfólio"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Store Hero Card */}
              <div className="px-4 pt-3">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-600 to-amber-500 p-4 text-white shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                      <Flame className="h-3 w-3" />
                      Cupom: PRIMEIRA10
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold">
                      <Star className="h-3.5 w-3.5 fill-amber-200 text-amber-200" />
                      {client.nota} ({client.aval})
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-lg font-extrabold leading-tight">{client.nome}</h2>
                  <p className="mt-1 text-xs text-orange-50">
                    10% OFF no primeiro pedido pelo app · Frete grátis acima de R$ 70
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCouponInput('PRIMEIRA10');
                      setCouponApplied(true);
                      triggerPush('Cupom PRIMEIRA10 ativado!', '10% de desconto garantido no carrinho.');
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[11px] font-bold text-orange-600 shadow-sm active:scale-95"
                  >
                    <Tag className="h-3 w-3" />
                    <span>{couponApplied ? 'Cupom ativo ✓' : 'Ativar 10% OFF agora'}</span>
                  </button>
                </div>
              </div>

              {/* Active Order Mini Banner */}
              {activeOrder && activeOrder.statusStep < 3 && (
                <div className="px-4 pt-3">
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="flex w-full items-center justify-between rounded-2xl border border-orange-200 bg-orange-50 p-3 text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white">
                        <Truck className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-zinc-900">
                          Pedido {activeOrder.id} · {ORDER_STEPS[activeOrder.statusStep].label}
                        </div>
                        <div className="text-[11px] text-orange-700">Toque para acompanhar ao vivo</div>
                      </div>
                    </div>
                    <Sparkles className="h-4 w-4 text-orange-500" />
                  </button>
                </div>
              )}

              {/* Categories Horizontal Pills */}
              <div className="flex gap-2 overflow-x-auto px-4 pt-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {(['Todos', 'Burgers', 'Combos', 'Açaí', 'Bebidas'] as Category[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      category === cat
                        ? 'bg-zinc-900 text-white shadow-sm'
                        : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Menu List */}
              <div className="space-y-3 px-4 pt-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-zinc-900">Cardápio</h3>
                  <span className="text-[11px] text-zinc-500">{filteredMenu.length} opções</span>
                </div>

                {filteredMenu.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openItemModal(item)}
                    className="flex w-full gap-3 rounded-2xl border border-zinc-100 bg-white p-3 text-left shadow-sm transition hover:border-orange-200 active:scale-[0.99]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {item.badge && (
                          <span className="rounded-md bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-700">
                            {item.badge}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-zinc-500">
                          <Clock className="h-2.5 w-2.5" />
                          {item.prepTime}
                        </span>
                      </div>
                      <h4 className="mt-1 text-sm font-bold text-zinc-900">{item.name}</h4>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-zinc-500">
                        {item.description}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-sm font-extrabold text-zinc-900">
                          {formatMoney(item.price)}
                        </span>
                        {item.oldPrice && (
                          <span className="text-[11px] text-zinc-400 line-through">
                            {formatMoney(item.oldPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                      <span className="absolute right-1.5 bottom-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-orange-600 text-white shadow-md">
                        <Plus className="h-4 w-4" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'search' && (
            <div className="p-4">
              <h2 className="text-base font-bold text-zinc-900">Buscar no cardápio</h2>
              <div className="relative mt-3">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ex: smash, costela, açaí..."
                  className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pr-4 pl-10 text-xs text-zinc-900 outline-none focus:border-orange-500"
                />
              </div>
              <div className="mt-4 space-y-2.5">
                {filteredMenu.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openItemModal(item)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-zinc-100 bg-white p-2.5 text-left shadow-sm"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold text-zinc-900">{item.name}</div>
                      <div className="text-[11px] text-zinc-500">{item.category}</div>
                      <div className="mt-0.5 text-xs font-extrabold text-orange-600">
                        {formatMoney(item.price)}
                      </div>
                    </div>
                    <Plus className="h-4 w-4 text-orange-600" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="p-4">
              <h2 className="text-base font-bold text-zinc-900">Meus Pedidos</h2>
              {orders.length === 0 ? (
                <div className="mt-10 rounded-2xl border border-dashed border-zinc-200 bg-white p-6 text-center">
                  <ShoppingBag className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-2 text-xs font-semibold text-zinc-700">
                    Você ainda não fez nenhum pedido
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    Escolha um item no cardápio e teste o acompanhamento em tempo real!
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('home')}
                    className="mt-4 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    Ver cardápio
                  </button>
                </div>
              ) : (
                <div className="mt-3 space-y-4">
                  {orders.map((order, idx) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-extrabold text-zinc-900">
                            Pedido {order.id}
                          </span>
                          <span className="ml-2 text-[11px] text-zinc-400">{order.createdAt}</span>
                        </div>
                        <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold text-orange-700">
                          {ORDER_STEPS[order.statusStep].label}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs text-zinc-600">{order.itemsSummary}</p>
                      <div className="mt-2 flex items-center justify-between border-t border-zinc-100 pt-2 text-xs">
                        <span className="text-zinc-500">{order.payment}</span>
                        <span className="font-extrabold text-zinc-900">
                          {formatMoney(order.total)}
                        </span>
                      </div>

                      {/* Live Tracking Timeline for latest order */}
                      {idx === 0 && (
                        <div className="mt-4 space-y-3 border-t border-zinc-100 pt-3">
                          {ORDER_STEPS.map((step, sIdx) => {
                            const Icon = step.icon;
                            const done = sIdx <= order.statusStep;
                            return (
                              <div key={step.label} className="flex items-start gap-2.5">
                                <div
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                                    done
                                      ? 'bg-orange-600 text-white'
                                      : 'bg-zinc-100 text-zinc-400'
                                  }`}
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </div>
                                <div>
                                  <div
                                    className={`text-xs font-bold ${
                                      done ? 'text-zinc-900' : 'text-zinc-400'
                                    }`}
                                  >
                                    {step.label}
                                  </div>
                                  <div className="text-[11px] text-zinc-500">{step.desc}</div>
                                </div>
                              </div>
                            );
                          })}

                          {order.statusStep < 3 && (
                            <button
                              type="button"
                              onClick={() => advanceOrderStep(order.id)}
                              className="mt-2 w-full rounded-xl bg-zinc-900 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-800"
                            >
                              Simular próxima etapa + Push →
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="p-4">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-sm font-extrabold text-orange-700">
                    CL
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">Cliente Demo</div>
                    <div className="text-xs text-zinc-500">{client.cidade}</div>
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50 px-3 py-1.5 text-right">
                  <div className="text-[10px] font-bold text-emerald-700 uppercase">Cashback</div>
                  <div className="text-sm font-extrabold text-emerald-700">
                    {formatMoney(12.5 + orders.reduce((s, o) => s + o.total * 0.05, 0))}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4">
                <label className="text-[11px] font-bold text-zinc-500 uppercase">
                  Endereço de entrega
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-orange-500"
                />
              </div>

              <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-xs text-orange-900">
                <strong>Vantagem do App Próprio:</strong> zero comissão por pedido, base de clientes
                própria e notificações push direto no celular de quem já comprou.
              </div>

              <button
                type="button"
                onClick={() => {
                  window.localStorage.removeItem(ORDERS_STORAGE_KEY);
                  window.localStorage.removeItem('demo-app-delivery-addr-v1');
                  setOrders([]);
                  setCart([]);
                  setAddress(`Rua Principal, 245 — ${client.bairro}`);
                  triggerPush('App restaurado', 'Histórico e endereço voltaram ao padrão inicial.');
                }}
                className="mt-4 w-full rounded-xl border border-zinc-200 bg-white py-2.5 text-xs font-semibold text-zinc-600 hover:border-zinc-400"
              >
                Resetar dados da demonstração
              </button>
            </div>
          )}
        </div>

        {/* Floating Cart Bar */}
        {cartCount > 0 && !cartOpen && (
          <div className="absolute right-3 bottom-16 left-3 z-20">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex w-full items-center justify-between rounded-2xl bg-orange-600 px-4 py-3 text-white shadow-xl transition active:scale-[0.98]"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/20 text-xs font-extrabold">
                  {cartCount}
                </span>
                <span className="text-xs font-bold">Ver sacola</span>
              </div>
              <span className="text-sm font-extrabold">{formatMoney(cartTotal)}</span>
            </button>
          </div>
        )}

        {/* Native Bottom Tab Bar */}
        <nav className="z-20 grid shrink-0 grid-cols-4 border-t border-zinc-200 bg-white px-2 py-2">
          {(
            [
              { key: 'home', label: 'Início', icon: Home },
              { key: 'search', label: 'Buscar', icon: Search },
              { key: 'orders', label: 'Pedidos', icon: Package },
              { key: 'profile', label: 'Perfil', icon: User },
            ] as const
          ).map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-semibold transition ${
                  active ? 'text-orange-600' : 'text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Item Customization Bottom Sheet */}
        {activeItem && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/50 backdrop-blur-[2px]">
            <div className="max-h-[85%] overflow-y-auto rounded-t-3xl bg-white p-4 shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900">{activeItem.name}</h3>
                  <p className="mt-0.5 text-xs text-zinc-500">{activeItem.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="rounded-full bg-zinc-100 p-1.5 text-zinc-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4">
                <div className="text-xs font-bold text-zinc-900">Adicionais (opcional)</div>
                <div className="mt-2 space-y-2">
                  {activeItem.addons.map((addon) => {
                    const checked = modalAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() =>
                          setModalAddons((prev) =>
                            checked ? prev.filter((id) => id !== addon.id) : [...prev, addon.id],
                          )
                        }
                        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition ${
                          checked
                            ? 'border-orange-500 bg-orange-50 font-semibold text-orange-900'
                            : 'border-zinc-200 bg-white text-zinc-700'
                        }`}
                      >
                        <span>{addon.label}</span>
                        <span className="font-bold">+ {formatMoney(addon.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                <label className="text-xs font-bold text-zinc-900">Alguma observação?</label>
                <input
                  type="text"
                  value={modalNote}
                  onChange={(e) => setModalNote(e.target.value)}
                  placeholder="Ex: Sem cebola, ponto ao ponto..."
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-orange-500"
                />
              </div>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-zinc-200 px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    className="p-1 text-zinc-600"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold">{modalQty}</span>
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => q + 1)}
                    className="p-1 text-orange-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={addItemToCart}
                  className="flex-1 rounded-xl bg-orange-600 py-3 text-xs font-extrabold text-white shadow-md active:scale-[0.98]"
                >
                  Adicionar ·{' '}
                  {formatMoney(
                    (activeItem.price +
                      activeItem.addons
                        .filter((a) => modalAddons.includes(a.id))
                        .reduce((s, a) => s + a.price, 0)) *
                      modalQty,
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cart & Checkout Sheet */}
        {cartOpen && (
          <div className="absolute inset-0 z-40 flex flex-col bg-white">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <h3 className="text-sm font-extrabold text-zinc-900">Sua Sacola</h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-full bg-zinc-100 p-1.5 text-zinc-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {cart.map((entry) => (
                <div
                  key={entry.uid}
                  className="flex items-start justify-between gap-2 rounded-xl border border-zinc-100 bg-zinc-50 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-zinc-900">
                      {entry.qty}x {entry.item.name}
                    </div>
                    {entry.selectedAddons.length > 0 && (
                      <div className="text-[11px] text-zinc-500">
                        + {entry.selectedAddons.map((a) => a.label).join(', ')}
                      </div>
                    )}
                    {entry.note && (
                      <div className="text-[11px] italic text-zinc-500">Obs: {entry.note}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCartEntry(entry.uid)}
                    className="p-1 text-zinc-400 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {/* Coupon */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Cupom (ex: PRIMEIRA10)"
                  className="flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs uppercase outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-bold text-white"
                >
                  Aplicar
                </button>
              </div>
              {couponError && (
                <p className="text-[11px] font-medium text-rose-600">{couponError}</p>
              )}

              {/* Payment method */}
              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-zinc-900">Pagamento</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['Pix', 'Cartão na entrega'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
                        paymentMethod === method
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-zinc-200 text-zinc-600'
                      }`}
                    >
                      {method === 'Pix' ? (
                        <QrCode className="h-3.5 w-3.5" />
                      ) : (
                        <CreditCard className="h-3.5 w-3.5" />
                      )}
                      <span>{method}</span>
                    </button>
                  ))}
                </div>

                {paymentMethod === 'Pix' && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Pix Copia e Cola (simulado)</span>
                      <button
                        type="button"
                        onClick={() => {
                          setPixCopied(true);
                          window.setTimeout(() => setPixCopied(false), 2000);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        {pixCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        <span>{pixCopied ? 'Copiado!' : 'Copiar'}</span>
                      </button>
                    </div>
                    <p className="mt-1 truncate font-mono text-[10px] text-emerald-700">
                      00020126580014BR.GOV.BCB.PIX0136brava-demo-pix-520400005303986
                    </p>
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-1 border-t border-zinc-200 pt-3 text-xs">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal</span>
                  <span>{formatMoney(cartSubtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between font-semibold text-emerald-600">
                    <span>Desconto (PRIMEIRA10)</span>
                    <span>- {formatMoney(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-500">
                  <span>Entrega</span>
                  <span>{deliveryFee === 0 ? 'Grátis' : formatMoney(deliveryFee)}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-extrabold text-zinc-900">
                  <span>Total</span>
                  <span>{formatMoney(cartTotal)}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-200 p-4">
              <button
                type="button"
                onClick={placeOrder}
                className="w-full rounded-xl bg-orange-600 py-3.5 text-xs font-extrabold text-white shadow-lg active:scale-[0.98]"
              >
                Finalizar Pedido · {formatMoney(cartTotal)}
              </button>
            </div>
          </div>
        )}
      </div>
    </MobileAppShell>
  );
}
