import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  GripVertical,
  Heart,
  Kanban,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  Minus,
  Package,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import type { RoutePath } from '../hooks/useHashRoute';
import { DemoAuthModal, type DemoSession } from './DemoAuthModal';
import { type ChatThread, DemoChatPanel } from './DemoChatPanel';
import { DemoMiniChart } from './DemoMiniChart';
import { DemoPortalLayout } from './DemoPortalLayout';
import { DemoPreviewBanner } from './DemoPreviewBanner';
import {
  type DemoNotification,
  DemoRoleBar,
  DemoToast,
  type QuickRoleView,
} from './DemoRoleBar';
import { getDemoClient } from './demoUtils';

interface EcommerceDemoPageProps {
  params: URLSearchParams;
  onNavigate: (to: RoutePath) => void;
}

type ProductCategory = 'Todos' | 'Tênis' | 'Vestuário' | 'Acessórios' | 'Tech';
type OrderStage = 'Pago (Pix)' | 'Em Separação' | 'Enviado' | 'Entregue';

interface StoreProduct {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'Todos'>;
  price: number;
  oldPrice?: number;
  stock: number;
  rating: string;
  sizes: string[];
  color: string;
  badge?: string;
  accentGradient: string;
  imageUrl?: string;
}

interface CartItem {
  key: string;
  productId: string;
  name: string;
  size: string;
  price: number;
  qty: number;
}

interface StoreOrder {
  id: string;
  code: string;
  customer: string;
  itemsSummary: string;
  total: number;
  stage: OrderStage;
  shipping: string;
  date: string;
}

const STORAGE_KEY = 'demo-ecommerce-d2c-v1';
const FREE_SHIPPING_THRESHOLD = 350;
const ORDER_STAGES: OrderStage[] = ['Pago (Pix)', 'Em Separação', 'Enviado', 'Entregue'];

const INITIAL_PRODUCTS: StoreProduct[] = [
  {
    id: 'p-runner',
    name: 'Tênis Urban Runner Knit',
    category: 'Tênis',
    price: 299,
    oldPrice: 369,
    stock: 14,
    rating: '4.9',
    sizes: ['39', '40', '41', '42'],
    color: 'Grafite / Off-White',
    badge: 'MAIS VENDIDO',
    accentGradient: 'from-zinc-900 via-zinc-800 to-zinc-700',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'p-oversized',
    name: 'Camiseta Heavy Cotton 240g',
    category: 'Vestuário',
    price: 119,
    stock: 28,
    rating: '4.8',
    sizes: ['P', 'M', 'G', 'GG'],
    color: 'Preto Estonado',
    badge: 'NOVO',
    accentGradient: 'from-stone-800 via-stone-700 to-amber-900/70',
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'p-backpack',
    name: 'Mochila Tech Impermeável 16"',
    category: 'Acessórios',
    price: 249,
    oldPrice: 289,
    stock: 9,
    rating: '5.0',
    sizes: ['Único'],
    color: 'Preto Matte',
    accentGradient: 'from-slate-900 via-slate-800 to-emerald-900/80',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'p-bottle',
    name: 'Garrafa Térmica Smart 750ml',
    category: 'Tech',
    price: 139,
    stock: 19,
    rating: '4.9',
    sizes: ['750ml'],
    color: 'Terracota',
    accentGradient: 'from-[#8C3D2B] via-[#C2593F] to-amber-700',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'p-hoodie',
    name: 'Moletom Minimal Canguru',
    category: 'Vestuário',
    price: 229,
    stock: 11,
    rating: '4.9',
    sizes: ['P', 'M', 'G', 'GG'],
    color: 'Areia',
    accentGradient: 'from-stone-600 via-stone-500 to-stone-400',
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'p-earbuds',
    name: 'Fone ANC Studio Wireless',
    category: 'Tech',
    price: 389,
    oldPrice: 449,
    stock: 6,
    rating: '5.0',
    sizes: ['Único'],
    color: 'Titânio',
    badge: 'FRETE GRÁTIS',
    accentGradient: 'from-indigo-950 via-slate-900 to-zinc-800',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80',
  },
];

const INITIAL_ORDERS: StoreOrder[] = [
  {
    id: 'ord-1',
    code: '#VN-4821',
    customer: 'Lucas Andrade',
    itemsSummary: '1x Tênis Urban Runner Knit (41)',
    total: 299,
    stage: 'Enviado',
    shipping: 'SEDEX · Rastreio BR928172PB',
    date: 'Ontem',
  },
  {
    id: 'ord-2',
    code: '#VN-4822',
    customer: 'Camila Freitas',
    itemsSummary: '1x Mochila Tech Impermeável + 1x Camiseta Heavy (M)',
    total: 368,
    stage: 'Em Separação',
    shipping: 'Frete Grátis (Transportadora)',
    date: 'Hoje · 10:15',
  },
  {
    id: 'ord-3',
    code: '#VN-4823',
    customer: 'Rafael Duarte',
    itemsSummary: '1x Fone ANC Studio Wireless',
    total: 350,
    stage: 'Pago (Pix)',
    shipping: 'Frete Grátis · Cupom BEMVINDO10',
    date: 'Hoje · 13:40',
  },
];

const ABANDONED_CARTS = [
  { id: 'ab-1', customer: 'Juliana Mendes', items: 'Tênis Urban Runner + Garrafa Smart', value: 438, time: 'Há 25 min' },
  { id: 'ab-2', customer: 'Pedro Henrique', items: 'Fone ANC Studio Wireless', value: 389, time: 'Há 2 horas' },
];

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'ec-1',
    contactName: 'SAC & Rastreio',
    contactRole: 'Trocas, envios e pedidos',
    unreadByClient: 0,
    unreadByAdmin: 0,
    messages: [
      {
        id: 'ecm-1',
        sender: 'admin',
        author: 'SAC & Rastreio',
        text: 'Olá, Lucas! Seu pedido #VN-4821 já foi despachado via SEDEX (código BR928172PB). Qualquer dúvida, estamos por aqui!',
        time: '11:05',
      },
    ],
  },
];

export function EcommerceDemoPage({ params, onNavigate }: EcommerceDemoPageProps) {
  const client = getDemoClient(params, {
    nome: 'Vértice Store D2C',
    bairro: 'Catolé',
    nota: '4.9',
    aval: '1.240',
    tel: '83999957453',
    endereco: 'Catolé, Campina Grande - PB · Envio p/ todo Brasil',
  });

  const saved = (() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  })();

  const [session, setSession] = useState<DemoSession | null>(null);
  const [activeView, setActiveView] = useState<'public' | 'portal'>('public');
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [clientTab, setClientTab] = useState<'pedidos' | 'favoritos' | 'chat'>('pedidos');
  const [adminTab, setAdminTab] = useState<'kanban' | 'produtos' | 'cupons' | 'chat'>('kanban');

  const [category, setCategory] = useState<ProductCategory>('Todos');
  const [search, setSearch] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [cep, setCep] = useState('58410-805');
  const [shippingOption, setShippingOption] = useState<'pac' | 'sedex' | 'retirada'>('pac');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [pixModalOpen, setPixModalOpen] = useState(false);

  const [products, setProducts] = useState<StoreProduct[]>(
    () => (saved?.products as StoreProduct[] | undefined) ?? INITIAL_PRODUCTS,
  );
  const [cart, setCart] = useState<CartItem[]>(
    () => (saved?.cart as CartItem[] | undefined) ?? [],
  );
  const [favorites, setFavorites] = useState<string[]>(
    () => (saved?.favorites as string[] | undefined) ?? ['p-runner', 'p-earbuds'],
  );
  const [orders, setOrders] = useState<StoreOrder[]>(
    () => (saved?.orders as StoreOrder[] | undefined) ?? INITIAL_ORDERS,
  );
  const [recoveredIds, setRecoveredIds] = useState<string[]>(
    () => (saved?.recoveredIds as string[] | undefined) ?? [],
  );
  const [threads, setThreads] = useState<ChatThread[]>(
    () => (saved?.threads as ChatThread[] | undefined) ?? INITIAL_THREADS,
  );
  const [activeThreadId, setActiveThreadId] = useState(INITIAL_THREADS[0].id);
  const [notifications, setNotifications] = useState<DemoNotification[]>(
    () => (saved?.notifications as DemoNotification[] | undefined) ?? [],
  );

  // Drag & Drop for Admin Orders Kanban
  const [draggingOrderId, setDraggingOrderId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<OrderStage | null>(null);

  // Admin add product
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState<Exclude<ProductCategory, 'Todos'>>('Vestuário');
  const [newProdPrice, setNewProdPrice] = useState('179');
  const [newProdStock, setNewProdStock] = useState('15');

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ products, cart, favorites, orders, recoveredIds, threads, notifications }),
      );
    } catch {
      // ignore
    }
  }, [products, cart, favorites, orders, recoveredIds, threads, notifications]);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  function pushNotification(targetRole: 'client' | 'admin', title: string, body: string, actionTab?: string) {
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [
      { id: `ec-${Date.now()}-${Math.random()}`, targetRole, title, body, time, read: false, actionTab },
      ...prev,
    ]);
  }

  function handleQuickRole(view: QuickRoleView) {
    if (view === 'public') {
      setActiveView('public');
      return;
    }
    setSession({
      role: view,
      name: view === 'admin' ? `Painel Lojista · ${client.nome}` : 'Lucas Andrade (Cliente)',
      email: view === 'admin' ? 'lojista@vertice.demo' : 'cliente@vertice.demo',
    });
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetDemo() {
    window.localStorage.removeItem(STORAGE_KEY);
    setProducts(INITIAL_PRODUCTS);
    setCart([]);
    setFavorites(['p-runner', 'p-earbuds']);
    setOrders(INITIAL_ORDERS);
    setRecoveredIds([]);
    setAppliedCoupon(null);
    setThreads(INITIAL_THREADS);
    setNotifications([]);
    notify('Loja restaurada para os dados iniciais.');
  }

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = category === 'Todos' || p.category === category;
      const qOk = !q || p.name.toLowerCase().includes(q) || p.color.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, category, search]);

  function addToCart(p: StoreProduct) {
    if (p.stock <= 0) {
      notify('Produto sem estoque no momento.');
      return;
    }
    const size = selectedSizes[p.id] ?? p.sizes[0];
    const key = `${p.id}-${size}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { key, productId: p.id, name: p.name, size, price: p.price, qty: 1 }];
    });
    setCartOpen(true);
    notify(`${p.name} (${size}) adicionado à sacola!`);
  }

  function updateCartQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  }

  function toggleFavorite(id: string) {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = appliedCoupon === 'BEMVINDO10' ? Math.round(subtotal * 0.1) : 0;
  const freeShippingEarned = subtotal >= FREE_SHIPPING_THRESHOLD || appliedCoupon === 'FRETEGRATIS';
  const shippingCost =
    cart.length === 0
      ? 0
      : shippingOption === 'retirada' || freeShippingEarned
        ? 0
        : shippingOption === 'sedex'
          ? 29
          : 16;
  const total = Math.max(0, subtotal - discount + shippingCost);
  const missingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (code === 'BEMVINDO10' || code === 'FRETEGRATIS') {
      setAppliedCoupon(code);
      notify(`Cupom ${code} aplicado com sucesso!`);
    } else {
      notify('Cupom inválido. Tente BEMVINDO10 ou FRETEGRATIS.');
    }
  }

  function confirmPixOrder() {
    if (cart.length === 0) return;
    const summary = cart.map((i) => `${i.qty}x ${i.name} (${i.size})`).join(' + ');
    const code = `#VN-${Math.floor(4900 + Math.random() * 900)}`;
    setOrders((prev) => [
      {
        id: `ord-${Date.now()}`,
        code,
        customer: 'Lucas Andrade',
        itemsSummary: summary,
        total,
        stage: 'Pago (Pix)',
        shipping:
          shippingOption === 'retirada'
            ? 'Retirada em Loja (Catolé)'
            : `${freeShippingEarned ? 'Frete Grátis' : shippingOption.toUpperCase()} · CEP ${cep}`,
        date: 'Agora',
      },
      ...prev,
    ]);
    setProducts((prev) =>
      prev.map((p) => {
        const bought = cart.filter((c) => c.productId === p.id).reduce((s, c) => s + c.qty, 0);
        return bought > 0 ? { ...p, stock: Math.max(0, p.stock - bought) } : p;
      }),
    );
    pushNotification('admin', `Novo pedido Pix ${code}`, `R$ ${total} · ${summary}`, 'kanban');
    setCart([]);
    setAppliedCoupon(null);
    setPixModalOpen(false);
    setCartOpen(false);
    notify(`Pedido ${code} pago via Pix! Acompanhe o rastreio na sua conta.`);
    handleQuickRole('client');
    setClientTab('pedidos');
  }

  function moveOrderToStage(id: string, targetStage: OrderStage) {
    const existing = orders.find((o) => o.id === id);
    if (!existing || existing.stage === targetStage) return;
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, stage: targetStage } : o)));
    pushNotification('client', `Pedido ${existing.code} atualizado`, `Nova etapa: ${targetStage}`, 'pedidos');
    notify(`Pedido ${existing.code} movido para "${targetStage}".`);
  }

  function moveOrderDelta(id: string, delta: -1 | 1) {
    const existing = orders.find((o) => o.id === id);
    if (!existing) return;
    const idx = ORDER_STAGES.indexOf(existing.stage);
    const next = ORDER_STAGES[Math.max(0, Math.min(ORDER_STAGES.length - 1, idx + delta))];
    moveOrderToStage(id, next);
  }

  function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newProdName.trim()) return;
    setProducts((prev) => [
      {
        id: `p-${Date.now()}`,
        name: newProdName.trim(),
        category: newProdCat,
        price: Number(newProdPrice) || 149,
        stock: Number(newProdStock) || 10,
        rating: '5.0',
        sizes: ['P', 'M', 'G'],
        color: 'Edição Limitada',
        badge: 'LANÇAMENTO',
        accentGradient: 'from-zinc-900 via-[#C2593F]/80 to-zinc-800',
      },
      ...prev,
    ]);
    setNewProdName('');
    notify('Novo produto publicado na vitrine da loja!');
  }

  function selectThread(threadId: string) {
    setActiveThreadId(threadId);
    const role = session?.role === 'admin' ? 'admin' : 'client';
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadByClient: role === 'client' ? 0 : t.unreadByClient,
              unreadByAdmin: role === 'admin' ? 0 : t.unreadByAdmin,
            }
          : t,
      ),
    );
  }

  function sendChatMessage(threadId: string, text: string) {
    const role = session?.role === 'admin' ? 'admin' : 'client';
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadByClient: role === 'admin' ? t.unreadByClient + 1 : 0,
              unreadByAdmin: role === 'client' ? t.unreadByAdmin + 1 : 0,
              messages: [
                ...t.messages,
                {
                  id: `ecm-${Date.now()}`,
                  sender: role,
                  author: role === 'admin' ? t.contactName : 'Lucas Andrade',
                  text,
                  time,
                },
              ],
            }
          : t,
      ),
    );
    pushNotification(role === 'admin' ? 'client' : 'admin', 'Nova mensagem no SAC', text, 'chat');
    notify('Mensagem enviada.');
  }

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const totalSales = orders.reduce((s, o) => s + o.total, 0);
  const currentQuickView: QuickRoleView =
    activeView === 'public' ? 'public' : session?.role === 'admin' ? 'admin' : 'client';

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-zinc-900">
      <DemoPreviewBanner
        clientName={client.nome}
        isProspectMode={client.isProspectMode}
        onNavigate={onNavigate}
      />

      <DemoRoleBar
        currentView={currentQuickView}
        onSelectView={handleQuickRole}
        publicLabel="Loja Virtual"
        clientLabel="Conta & Rastreio"
        adminLabel="Painel Lojista"
        onReset={resetDemo}
        notifications={notifications}
        onNotificationClick={(n) => {
          setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
          handleQuickRole(n.targetRole);
          if (n.targetRole === 'client' && n.actionTab) setClientTab(n.actionTab as typeof clientTab);
          if (n.targetRole === 'admin' && n.actionTab) setAdminTab(n.actionTab as typeof adminTab);
        }}
        onMarkAllRead={() => setNotifications((prev) => prev.map((x) => ({ ...x, read: true })))}
      />

      <DemoToast message={toast} />

      <DemoAuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLogin={(s) => {
          setSession(s);
          setActiveView('portal');
          setAuthOpen(false);
        }}
        businessName={client.nome}
        clientLabel="Cliente / Comprador"
        adminLabel="Lojista / Operação"
        theme="dark"
      />

      {/* TOP BAR */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveView('public')}
            className="flex min-w-0 flex-1 items-center gap-2 text-left sm:flex-initial sm:gap-2.5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-white sm:h-9 sm:w-9">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-black tracking-tight text-zinc-950">{client.nome}</div>
              <div className="hidden truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C2593F] sm:block">
                Pix 5% Off · Frete Grátis R$ {FREE_SHIPPING_THRESHOLD}+
              </div>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView(activeView === 'portal' ? 'public' : 'portal')}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-zinc-100 px-2.5 py-1.5 text-[11px] font-bold text-zinc-900 hover:bg-zinc-200 sm:gap-1.5 sm:px-3 sm:text-xs"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">{activeView === 'portal' ? 'Loja' : 'Conta'}</span>
                  <span className="hidden sm:inline">{activeView === 'portal' ? 'Ver Loja' : 'Minha Conta'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    setActiveView('public');
                  }}
                  title="Sair"
                  className="shrink-0 rounded-xl border border-zinc-200 p-1.5 text-zinc-500 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-zinc-200 px-2.5 py-1.5 text-[11px] font-bold text-zinc-700 hover:border-zinc-400 sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span>Entrar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-zinc-950 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#C2593F] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-xs"
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">({cartCount})</span>
              <span className="hidden sm:inline">Sacola ({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* ==================== PORTALS ==================== */}
      {session && activeView === 'portal' ? (
        session.role === 'admin' ? (
          <DemoPortalLayout
            variant="light"
            badge="Painel Lojista · E-commerce"
            title={client.nome}
            subtitle="Pedidos em Kanban arrastável, controle de estoque ao vivo, cupons e recuperação de carrinho."
            activeId={adminTab}
            onSelect={(id) => setAdminTab(id as typeof adminTab)}
            onBackToSite={() => setActiveView('public')}
            backLabel="Voltar para Vitrine da Loja"
            items={[
              { id: 'kanban', label: 'Pedidos (Kanban)', icon: Kanban, badge: orders.length },
              { id: 'produtos', label: 'Produtos & Estoque', icon: Package, badge: products.length },
              { id: 'cupons', label: 'Vendas & Recuperação', icon: BarChart3 },
              {
                id: 'chat',
                label: 'Chat SAC',
                icon: MessageSquare,
                badge: threads.reduce((s, t) => s + t.unreadByAdmin, 0),
              },
            ]}
          >
            {adminTab === 'kanban' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-zinc-950">Gestão de Pedidos (Expedição)</h2>
                    <p className="text-xs text-zinc-500">
                      Arraste um pedido entre colunas para atualizar o rastreio do cliente na hora.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600">
                    <GripVertical className="h-3.5 w-3.5 text-[#C2593F]" />
                    <span>Drag &amp; Drop ativo</span>
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {ORDER_STAGES.map((stage) => {
                    const list = orders.filter((o) => o.stage === stage);
                    const isOver = dragOverStage === stage;
                    return (
                      <div
                        key={stage}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverStage !== stage) setDragOverStage(stage);
                        }}
                        onDragLeave={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOverStage(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const droppedId = e.dataTransfer.getData('text/plain') || draggingOrderId;
                          if (droppedId) moveOrderToStage(droppedId, stage);
                          setDraggingOrderId(null);
                          setDragOverStage(null);
                        }}
                        className={`flex min-h-[250px] flex-col rounded-2xl border p-3 transition ${
                          isOver
                            ? 'border-[#C2593F] bg-[#C2593F]/[0.04] ring-2 ring-[#C2593F]/20'
                            : 'border-zinc-200/80 bg-white shadow-xs'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-zinc-900">
                          <span>{stage}</span>
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] tabular-nums">
                            {list.length}
                          </span>
                        </div>
                        <div className="mt-3 flex-1 space-y-2.5">
                          {list.map((o) => (
                            <div
                              key={o.id}
                              draggable
                              onDragStart={(e) => {
                                setDraggingOrderId(o.id);
                                e.dataTransfer.setData('text/plain', o.id);
                              }}
                              onDragEnd={() => {
                                setDraggingOrderId(null);
                                setDragOverStage(null);
                              }}
                              className="cursor-grab rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3 text-xs transition hover:border-zinc-300 hover:bg-white active:cursor-grabbing"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono-tech font-bold text-[#C2593F]">{o.code}</span>
                                <GripVertical className="h-3.5 w-3.5 text-zinc-400" />
                              </div>
                              <div className="mt-1 font-bold text-zinc-900">{o.customer}</div>
                              <div className="mt-0.5 text-[11px] text-zinc-600">{o.itemsSummary}</div>
                              <div className="mt-1 text-[10px] text-zinc-500">{o.shipping}</div>
                              <div className="mt-2 flex items-center justify-between border-t border-zinc-200/70 pt-2">
                                <span className="font-mono-tech font-bold text-emerald-700">R$ {o.total}</span>
                                <div className="flex gap-1.5">
                                  {stage !== 'Pago (Pix)' && (
                                    <button
                                      type="button"
                                      onClick={() => moveOrderDelta(o.id, -1)}
                                      className="text-[10px] font-semibold text-zinc-500 hover:text-zinc-900"
                                    >
                                      ←
                                    </button>
                                  )}
                                  {stage !== 'Entregue' && (
                                    <button
                                      type="button"
                                      onClick={() => moveOrderDelta(o.id, 1)}
                                      className="text-[10px] font-bold text-[#C2593F] hover:underline"
                                    >
                                      Avançar →
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                          {list.length === 0 && (
                            <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-zinc-200 text-[11px] text-zinc-400">
                              Arraste um pedido aqui
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {adminTab === 'produtos' && (
              <div className="space-y-5">
                <form onSubmit={handleAddProduct} className="rounded-2xl border border-zinc-200/80 bg-white p-5">
                  <h3 className="text-sm font-bold text-zinc-950">Cadastrar Novo Produto na Loja</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      placeholder="Nome do produto..."
                      className="rounded-xl border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-[#C2593F] sm:col-span-2"
                    />
                    <select
                      value={newProdCat}
                      onChange={(e) => setNewProdCat(e.target.value as Exclude<ProductCategory, 'Todos'>)}
                      className="rounded-xl border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-[#C2593F]"
                    >
                      <option value="Tênis">Tênis</option>
                      <option value="Vestuário">Vestuário</option>
                      <option value="Acessórios">Acessórios</option>
                      <option value="Tech">Tech</option>
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        value={newProdPrice}
                        onChange={(e) => setNewProdPrice(e.target.value)}
                        placeholder="Preço"
                        className="rounded-xl border border-zinc-200 px-2.5 py-2 text-xs outline-none focus:border-[#C2593F]"
                      />
                      <input
                        type="number"
                        value={newProdStock}
                        onChange={(e) => setNewProdStock(e.target.value)}
                        placeholder="Estoque"
                        className="rounded-xl border border-zinc-200 px-2.5 py-2 text-xs outline-none focus:border-[#C2593F]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-bold text-white hover:bg-[#C2593F]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Publicar na Vitrine</span>
                  </button>
                </form>

                <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
                  <div className="text-sm font-bold text-zinc-950">Estoque em Tempo Real</div>
                  <div className="mt-3 divide-y divide-zinc-100">
                    {products.map((p) => (
                      <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                        <div>
                          <div className="font-bold text-zinc-900">{p.name}</div>
                          <div className="text-zinc-500">{p.category} · R$ {p.price}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech font-bold text-zinc-700">{p.stock} un.</span>
                          <button
                            type="button"
                            onClick={() =>
                              setProducts((prev) =>
                                prev.map((x) => (x.id === p.id ? { ...x, stock: x.stock + 5 } : x)),
                              )
                            }
                            className="rounded-lg border border-zinc-200 px-2.5 py-1 font-bold hover:border-[#C2593F]"
                          >
                            +5 estoque
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'cupons' && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
                    <div className="text-xs text-zinc-500">Vendas Confirmadas</div>
                    <div className="mt-1 font-mono-tech text-2xl font-bold text-emerald-600">
                      R$ {totalSales.toLocaleString('pt-BR')}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
                    <div className="text-xs text-zinc-500">Cupons Ativos</div>
                    <div className="mt-1 font-mono-tech text-sm font-bold text-zinc-900">
                      BEMVINDO10 · FRETEGRATIS
                    </div>
                  </div>
                  <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
                    <div className="text-xs text-zinc-500">Conversão Pix</div>
                    <div className="mt-1 font-mono-tech text-2xl font-bold text-[#C2593F]">68%</div>
                  </div>
                </div>

                <DemoMiniChart
                  title="Vendas da Semana (Loja D2C)"
                  subtitle="Checkout transparente Pix + Cartão (R$)"
                  accentBarClass="bg-[#C2593F]"
                  data={[
                    { label: 'Seg', value: 1850, display: '1.8k' },
                    { label: 'Ter', value: 2340, display: '2.3k' },
                    { label: 'Qua', value: 2980, display: '3.0k' },
                    { label: 'Qui', value: 3420, display: '3.4k' },
                    { label: 'Sex', value: 4890, display: '4.9k' },
                    { label: 'Sáb', value: 4120, display: '4.1k' },
                  ]}
                />

                <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
                  <div className="text-sm font-bold text-zinc-950">Recuperação de Carrinhos Abandonados</div>
                  <div className="mt-3 divide-y divide-zinc-100">
                    {ABANDONED_CARTS.map((ab) => {
                      const done = recoveredIds.includes(ab.id);
                      return (
                        <div key={ab.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                          <div>
                            <div className="font-bold text-zinc-900">{ab.customer} · R$ {ab.value}</div>
                            <div className="text-zinc-500">{ab.items} ({ab.time})</div>
                          </div>
                          <button
                            type="button"
                            disabled={done}
                            onClick={() => {
                              setRecoveredIds((prev) => [...prev, ab.id]);
                              notify(`Link de recuperação com cupom enviado para ${ab.customer}!`);
                            }}
                            className={`rounded-xl px-3.5 py-1.5 font-bold ${
                              done ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-950 text-white hover:bg-[#C2593F]'
                            }`}
                          >
                            {done ? 'Cupom Enviado ✓' : 'Disparar Recuperação'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'chat' && (
              <DemoChatPanel
                role="admin"
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={selectThread}
                onSendToThread={sendChatMessage}
                title="Atendimento SAC & Pós-Venda"
                subtitle="Sincronizado com a conta do cliente"
                quickReplies={[
                  'Seu pedido já foi despachado e o rastreio foi atualizado!',
                  'Primeira troca grátis em até 30 dias. Posso gerar a etiqueta?',
                  'O cupom BEMVINDO10 dá 10% off na sua próxima compra!',
                ]}
                accentBg="bg-[#C2593F]"
                surfaceBg="bg-zinc-50"
              />
            )}
          </DemoPortalLayout>
        ) : (
          <DemoPortalLayout
            variant="light"
            badge="Minha Conta · Cliente"
            title="Lucas Andrade"
            subtitle={`Acompanhe seus pedidos em tempo real, favoritos e atendimento da ${client.nome}.`}
            activeId={clientTab}
            onSelect={(id) => setClientTab(id as typeof clientTab)}
            onBackToSite={() => setActiveView('public')}
            backLabel="Continuar Comprando"
            items={[
              { id: 'pedidos', label: 'Meus Pedidos & Rastreio', icon: Truck, badge: orders.filter((o) => o.customer === 'Lucas Andrade').length },
              { id: 'favoritos', label: 'Favoritos', icon: Heart, badge: favorites.length },
              {
                id: 'chat',
                label: 'Atendimento SAC',
                icon: MessageSquare,
                badge: threads.reduce((s, t) => s + t.unreadByClient, 0),
              },
            ]}
          >
            {clientTab === 'pedidos' && (
              <div className="space-y-4">
                {orders
                  .filter((o) => o.customer === 'Lucas Andrade')
                  .map((o) => {
                    const stepIdx = ORDER_STAGES.indexOf(o.stage);
                    return (
                      <div key={o.id} className="rounded-2xl border border-zinc-200/80 bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono-tech text-xs font-bold text-[#C2593F]">{o.code}</span>
                            <span className="ml-2 text-xs text-zinc-500">· {o.date}</span>
                            <div className="mt-0.5 text-sm font-bold text-zinc-950">{o.itemsSummary}</div>
                            <div className="text-xs text-zinc-500">{o.shipping}</div>
                          </div>
                          <div className="font-mono-tech text-lg font-extrabold text-zinc-950">R$ {o.total}</div>
                        </div>

                        <div className="mt-5 grid grid-cols-4 gap-2">
                          {ORDER_STAGES.map((st, idx) => (
                            <div key={st} className="text-center">
                              <div
                                className={`mx-auto h-1.5 rounded-full ${
                                  idx <= stepIdx ? 'bg-emerald-500' : 'bg-zinc-200'
                                }`}
                              />
                              <div
                                className={`mt-1.5 text-[10px] font-bold ${
                                  idx <= stepIdx ? 'text-zinc-900' : 'text-zinc-400'
                                }`}
                              >
                                {st}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {clientTab === 'favoritos' && (
              <div className="grid gap-4 sm:grid-cols-2">
                {products
                  .filter((p) => favorites.includes(p.id))
                  .map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4">
                      <div>
                        <div className="text-sm font-bold text-zinc-950">{p.name}</div>
                        <div className="font-mono-tech text-xs font-bold text-[#C2593F]">R$ {p.price}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p)}
                        className="rounded-xl bg-zinc-950 px-3.5 py-2 text-xs font-bold text-white hover:bg-[#C2593F]"
                      >
                        + Sacola
                      </button>
                    </div>
                  ))}
              </div>
            )}

            {clientTab === 'chat' && (
              <DemoChatPanel
                role="client"
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={selectThread}
                onSendToThread={sendChatMessage}
                title={`Atendimento — ${client.nome}`}
                subtitle="Dúvidas sobre tamanhos, frete ou rastreio"
                quickReplies={[
                  'Qual o prazo de entrega para Campina Grande?',
                  'Como funciona a troca de tamanho?',
                  'Meu pedido já foi postado?',
                ]}
                accentBg="bg-[#C2593F]"
                surfaceBg="bg-zinc-50"
              />
            )}
          </DemoPortalLayout>
        )
      ) : (
        /* ==================== INSTITUTIONAL D2C STOREFRONT ==================== */
        <>
          <section className="border-b border-zinc-200 bg-zinc-950 py-14 text-white sm:py-20">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-zinc-200">
                  <span>NOVA COLEÇÃO 2027 · CUPOM: BEMVINDO10</span>
                </div>
                <h1 className="mt-4 text-4xl font-black leading-[1.06] tracking-tight sm:text-5xl">
                  Design essencial feito para durar, com{' '}
                  <span className="text-[#E07A5F]">entrega rápida e Pix transparente.</span>
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                  Na <strong>{client.nome}</strong>, criamos peças e acessórios minimalistas de
                  produção própria, vendidos direto ao consumidor sem intermediários. Frete grátis
                  acima de R$ {FREE_SHIPPING_THRESHOLD}.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => document.getElementById('catalogo-loja')?.scrollIntoView({ behavior: 'smooth' })}
                    className="rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-zinc-950 transition hover:bg-[#E07A5F] hover:text-white"
                  >
                    Ver Coleção 2027
                  </button>
                  <button
                    type="button"
                    onClick={() => document.getElementById('sobre-marca')?.scrollIntoView({ behavior: 'smooth' })}
                    className="rounded-xl border border-white/20 px-5 py-3 text-xs font-bold text-white transition hover:border-white/50"
                  >
                    Sobre a Marca
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80"
                    alt="Coleção editorial D2C"
                    loading="lazy"
                    className="h-[300px] w-full object-cover sm:h-[380px]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* TRUST BAR */}
          <section className="border-b border-zinc-200 bg-white py-5">
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 text-xs sm:px-6 lg:grid-cols-4">
              {[
                { title: 'Envio em até 24h', desc: 'Para todo o Brasil com rastreio' },
                { title: '1ª Troca Grátis (30d)', desc: 'Sem burocracia pelo seu portal' },
                { title: 'Frete Grátis R$ 350+', desc: 'Ou cupom FRETEGRATIS' },
                { title: 'Pix Transparente', desc: 'Aprovação instantânea e segura' },
              ].map((b) => (
                <div key={b.title}>
                  <div className="font-extrabold text-zinc-950">{b.title}</div>
                  <div className="text-[11px] text-zinc-500">{b.desc}</div>
                </div>
              ))}
            </div>
          </section>

          {/* SEARCH + CATEGORY FILTERS + PRODUCT GRID */}
          <section id="catalogo-loja" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-1.5">
                {(['Todos', 'Tênis', 'Vestuário', 'Acessórios', 'Tech'] as ProductCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      category === cat
                        ? 'bg-zinc-950 text-white'
                        : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar produto ou cor..."
                  className="w-full rounded-xl border border-zinc-200 bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-zinc-950"
                />
              </div>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((p) => {
                const isFav = favorites.includes(p.id);
                const chosenSize = selectedSizes[p.id] ?? p.sizes[0];
                return (
                  <div
                    key={p.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-zinc-300"
                  >
                    {/* Product Visual Photo + Overlay */}
                    <div className={`relative flex h-52 flex-col justify-between overflow-hidden bg-gradient-to-br p-4 text-white ${p.accentGradient}`}>
                      {p.imageUrl && (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/30" />
                      <div className="relative z-10 flex items-center justify-between">
                        {p.badge ? (
                          <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold tracking-wider backdrop-blur-xs">
                            {p.badge}
                          </span>
                        ) : (
                          <span />
                        )}
                        <button
                          type="button"
                          onClick={() => toggleFavorite(p.id)}
                          aria-label="Favoritar"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 backdrop-blur-xs transition hover:bg-black/65"
                        >
                          <Heart className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
                        </button>
                      </div>
                      <div className="relative z-10 flex items-end justify-between">
                        <span className="text-[11px] font-semibold text-white/95">{p.color}</span>
                        <span className="rounded-md bg-black/50 px-2 py-0.5 font-mono-tech text-[10px] backdrop-blur-xs">
                          {p.stock} em estoque
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-zinc-500">
                          <span>{p.category}</span>
                          <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {p.rating}
                          </span>
                        </div>
                        <h3 className="mt-1 text-sm font-extrabold text-zinc-950">{p.name}</h3>

                        {/* Size / Variant Selector */}
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {p.sizes.map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => setSelectedSizes((prev) => ({ ...prev, [p.id]: sz }))}
                              className={`rounded-lg border px-2.5 py-1 font-mono-tech text-[11px] font-bold transition ${
                                chosenSize === sz
                                  ? 'border-zinc-950 bg-zinc-950 text-white'
                                  : 'border-zinc-200 text-zinc-600 hover:border-zinc-400'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                        <div>
                          {p.oldPrice && (
                            <div className="font-mono-tech text-[11px] text-zinc-400 line-through">
                              R$ {p.oldPrice}
                            </div>
                          )}
                          <div className="font-mono-tech text-lg font-black text-zinc-950">R$ {p.price}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(p)}
                          className="rounded-xl bg-zinc-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-[#C2593F]"
                        >
                          Adicionar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ABOUT BRAND / MANIFESTO */}
          <section id="sobre-marca" className="border-t border-zinc-200 bg-white py-16">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#C2593F]">
                  Nossa História
                </span>
                <h2 className="mt-1 text-2xl font-black text-zinc-950 sm:text-3xl">
                  Menos excesso, mais qualidade em cada detalhe
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                  A <strong>{client.nome}</strong> nasceu para oferecer básicos atemporais e
                  acessórios funcionais com acabamento de alto padrão e preço justo — vendendo
                  direto do nosso estoque para a sua casa, com atendimento humano e logística rápida.
                </p>
                <div className="mt-6 grid grid-cols-3 gap-4 border-t border-zinc-200 pt-5">
                  <div>
                    <div className="font-mono-tech text-xl font-black text-zinc-950">12k+</div>
                    <div className="text-[11px] text-zinc-500">Pedidos entregues</div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-xl font-black text-[#C2593F]">4.9★</div>
                    <div className="text-[11px] text-zinc-500">Nota média clientes</div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-xl font-black text-zinc-950">30 dias</div>
                    <div className="text-[11px] text-zinc-500">1ª troca garantida</div>
                  </div>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
                {[
                  {
                    quote: 'O tênis chegou em 2 dias com rastreio atualizado em cada etapa. Acabamento impecável!',
                    author: 'Lucas Andrade',
                    item: 'Tênis Urban Runner Knit',
                  },
                  {
                    quote: 'Comprei a mochila impermeável usando o cupom BEMVINDO10 e paguei no Pix na hora. Recomendo muito.',
                    author: 'Camila Freitas',
                    item: 'Mochila Tech 16"',
                  },
                ].map((rev) => (
                  <div key={rev.author} className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5">
                    <div className="flex gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-3.5 w-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-zinc-600">&ldquo;{rev.quote}&rdquo;</p>
                    <div className="mt-3 text-xs font-extrabold text-zinc-950">{rev.author}</div>
                    <div className="text-[10px] font-semibold text-[#C2593F]">{rev.item}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* INSTITUTIONAL FOOTER */}
          <footer className="border-t border-zinc-800 bg-zinc-950 py-12 text-zinc-300">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-4">
              <div className="md:col-span-2">
                <div className="flex items-center gap-2 text-white">
                  <ShoppingBag className="h-4 w-4 text-[#E07A5F]" />
                  <span className="text-sm font-black">{client.nome}</span>
                </div>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-zinc-400">
                  Loja oficial D2C com estoque próprio, checkout Pix transparente, 1ª troca grátis
                  e acompanhamento de pedidos em tempo real.
                </p>
              </div>
              <div className="text-xs">
                <div className="font-bold text-white">Atendimento &amp; Trocas</div>
                <div className="mt-2 space-y-1 text-zinc-400">
                  <div>Seg a Sex · 09h às 18h</div>
                  <div>WhatsApp: {client.telFormatted}</div>
                  <div>1ª troca grátis em até 30 dias</div>
                </div>
              </div>
              <div className="text-xs">
                <div className="font-bold text-white">Loja &amp; Operação</div>
                <div className="mt-2 space-y-1 text-zinc-400">
                  <div>{client.endereco}</div>
                  <button
                    type="button"
                    onClick={() => handleQuickRole('admin')}
                    className="mt-2 inline-block font-semibold text-[#E07A5F] hover:underline"
                  >
                    Acesso Painel Lojista →
                  </button>
                </div>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* SLIDE-OVER CART DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <div className="text-sm font-extrabold text-zinc-950">Sua Sacola ({cartCount})</div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Dynamic Free Shipping Progress Bar */}
            <div className="border-b border-zinc-100 bg-zinc-50 px-5 py-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                {freeShippingEarned ? (
                  <span className="text-emerald-700">Você ganhou Frete Grátis! 🎉</span>
                ) : (
                  <span className="text-zinc-700">
                    Faltam <strong>R$ {missingForFreeShipping}</strong> para Frete Grátis
                  </span>
                )}
                <span className="font-mono-tech text-[11px] text-zinc-500">{freeShippingPct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${freeShippingPct}%` }}
                />
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="py-12 text-center text-xs text-zinc-400">
                  Sua sacola está vazia. Adicione produtos da loja para testar o checkout Pix!
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 p-3 text-xs">
                    <div>
                      <div className="font-bold text-zinc-900">{item.name}</div>
                      <div className="text-zinc-500">Tam: {item.size} · R$ {item.price}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, -1)}
                        className="rounded-md border border-zinc-200 p-1 hover:bg-zinc-100"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono-tech font-bold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, 1)}
                        className="rounded-md border border-zinc-200 p-1 hover:bg-zinc-100"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}

              {cart.length > 0 && (
                <div className="space-y-3 border-t border-zinc-100 pt-4">
                  {/* Coupon */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Cupom (BEMVINDO10)"
                        className="w-full rounded-xl border border-zinc-200 py-2 pr-3 pl-8 text-xs uppercase outline-none focus:border-zinc-950"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={applyCoupon}
                      className="rounded-xl border border-zinc-950 px-3 text-xs font-bold text-zinc-950 hover:bg-zinc-950 hover:text-white"
                    >
                      Aplicar
                    </button>
                  </div>

                  {/* Shipping */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-zinc-600">
                      <span>CEP de entrega</span>
                      <input
                        type="text"
                        value={cep}
                        onChange={(e) => setCep(e.target.value)}
                        className="w-24 rounded-md border border-zinc-200 px-2 py-0.5 text-right font-mono-tech text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                      {(
                        [
                          ['pac', 'PAC (4d)', freeShippingEarned ? 'Grátis' : 'R$ 16'],
                          ['sedex', 'SEDEX (2d)', freeShippingEarned ? 'Grátis' : 'R$ 29'],
                          ['retirada', 'Retirada', 'Grátis'],
                        ] as const
                      ).map(([id, label, cost]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setShippingOption(id)}
                          className={`rounded-xl border p-2 text-center ${
                            shippingOption === id
                              ? 'border-zinc-950 bg-zinc-950 font-bold text-white'
                              : 'border-zinc-200 text-zinc-600'
                          }`}
                        >
                          <div>{label}</div>
                          <div className="font-mono-tech text-[10px] opacity-80">{cost}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-zinc-200 bg-zinc-50 p-5">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-zinc-600">
                    <span>Subtotal</span>
                    <span className="font-mono-tech">R$ {subtotal}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Desconto ({appliedCoupon})</span>
                      <span className="font-mono-tech">- R$ {discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-600">
                    <span>Frete</span>
                    <span className="font-mono-tech">{shippingCost === 0 ? 'Grátis' : `R$ ${shippingCost}`}</span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-200 pt-2 text-sm font-black text-zinc-950">
                    <span>Total no Pix</span>
                    <span className="font-mono-tech">R$ {total}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPixModalOpen(true)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <QrCode className="h-4 w-4" />
                  <span>Finalizar com Pix Transparente</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TRANSPARENT PIX CHECKOUT MODAL */}
      {pixModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <QrCode className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-base font-extrabold text-zinc-950">Checkout Pix Instantâneo</h3>
            <p className="mt-1 text-xs text-zinc-500">
              Total: <strong className="font-mono-tech text-zinc-950">R$ {total}</strong> · Aprovação imediata sem sair da loja.
            </p>
            <div className="mt-4 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-4 font-mono-tech text-[10px] break-all text-zinc-600">
              00020126580014BR.GOV.BCB.PIX0136vertice-store-pix-demo-20265204000053039865802BR
            </div>
            <button
              type="button"
              onClick={confirmPixOrder}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Simular Pagamento Pix Aprovado</span>
            </button>
            <button
              type="button"
              onClick={() => setPixModalOpen(false)}
              className="mt-2 w-full py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
