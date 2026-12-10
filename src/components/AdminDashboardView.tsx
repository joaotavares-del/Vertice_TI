import {
  BarChart3,
  Box,
  Check,
  Eye,
  LogOut,
  Menu,
  Monitor,
  PackageCheck,
  Plus,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Smartphone,
  Trash2,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { HERO_WORKSTATION_IMAGE } from '../data/catalog';
import {
  Employee,
  OrderRecord,
  Product,
  ProductCategory,
  ServiceCategory,
  ServiceRequestRecord,
  StoreSettings,
} from '../types';
import { formatBRL, formatDateBR } from '../utils/formatters';
import { VisualMedia } from './VisualMedia';

export type AdminTab =
  | 'analytics'
  | 'inventory'
  | 'create-product'
  | 'employees'
  | 'services-admin'
  | 'orders-settings'
  | 'client-preview';

interface AdminDashboardViewProps {
  adminName: string;
  adminEmail: string;
  products: Product[];
  employees: Employee[];
  orders: OrderRecord[];
  serviceRequests: ServiceRequestRecord[];
  storeSettings: StoreSettings;
  onUpdateProduct: (productId: string, patch: Partial<Product>) => void;
  onCreateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onAddEmployee: (employee: Employee) => void;
  onUpdateEmployeeStatus: (employeeId: string, status: Employee['status']) => void;
  onAssignServiceEmployee: (requestId: string, employeeId: string) => void;
  onUpdateServiceStatus: (
    requestId: string,
    status: ServiceRequestRecord['status']
  ) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderRecord['status']) => void;
  onUpdateSettings: (settings: StoreSettings) => void;
  onResetDemoData: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'analytics', label: 'Analisador de Vendas', Icon: BarChart3 },
  { id: 'inventory', label: 'Produtos & Estoque', Icon: Box },
  { id: 'create-product', label: 'Cadastrar Produto', Icon: PlusCircle },
  { id: 'employees', label: 'Funcionários', Icon: Users },
  { id: 'services-admin', label: 'Serviços & Equipe', Icon: Wrench },
  { id: 'orders-settings', label: 'Pedidos & Config.', Icon: Settings },
  { id: 'client-preview', label: 'Visão do Cliente', Icon: Eye },
];

const IMAGE_PRESETS: { label: string; value: string; kind: Product['visualKind'] }[] = [
  {
    label: 'Notebook Corporativo (Foto Estúdio)',
    value: '/src/assets/images/product_laptop_pro_1796904153005.jpg',
    kind: 'laptop',
  },
  {
    label: 'Workstation Torre (Foto Estúdio)',
    value: '/src/assets/images/product_gpu_workstation_1796904154784.jpg',
    kind: 'workstation',
  },
  {
    label: 'Servidor / Switch Rack (Foto Estúdio)',
    value: '/src/assets/images/product_network_server_1796904153999.jpg',
    kind: 'server',
  },
  {
    label: 'Setup Monitor & Mesa (Foto Estúdio)',
    value: HERO_WORKSTATION_IMAGE,
    kind: 'laptop',
  },
  {
    label: 'Software / Licença Digital (Esquema Técnico)',
    value: '',
    kind: 'software',
  },
  {
    label: 'Hospedagem & Cloud (Esquema Técnico)',
    value: '',
    kind: 'hosting',
  },
];

const SERVICE_SPECIALTIES: ServiceCategory[] = [
  'Formatação',
  'Manutenção',
  'Redes',
  'Cabeamento',
  'Segurança',
  'Consultoria em TI',
  'Suporte Remoto',
];

export function AdminDashboardView({
  adminName,
  adminEmail,
  products,
  employees,
  orders,
  serviceRequests,
  storeSettings,
  onUpdateProduct,
  onCreateProduct,
  onDeleteProduct,
  onAddEmployee,
  onUpdateEmployeeStatus,
  onAssignServiceEmployee,
  onUpdateServiceStatus,
  onUpdateOrderStatus,
  onUpdateSettings,
  onResetDemoData,
  onLogout,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Analytics state
  const [analyticsPeriod, setAnalyticsPeriod] = useState<'7d' | '30d' | 'all'>('all');

  // Inventory state
  const [invFilter, setInvFilter] = useState<'all' | 'active' | 'inactive' | 'low'>('all');
  const [invCategory, setInvCategory] = useState<ProductCategory | 'Todas'>('Todas');
  const [invSearch, setInvSearch] = useState('');

  // Create Product state
  const [newName, setNewName] = useState('');
  const [newSku, setNewSku] = useState(`VTI-NEW-${String(Date.now()).slice(-3)}`);
  const [newBrand, setNewBrand] = useState('Vértice Systems');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Hardware');
  const [newPrice, setNewPrice] = useState('2490');
  const [newOriginalPrice, setNewOriginalPrice] = useState('');
  const [newStock, setNewStock] = useState('12');
  const [newMinStock, setNewMinStock] = useState(String(storeSettings.lowStockDefault));
  const [newActive, setNewActive] = useState(true);
  const [newIsDigital, setNewIsDigital] = useState(false);
  const [newFeatured, setNewFeatured] = useState(true);
  const [newImageIdx, setNewImageIdx] = useState(0);
  const [newShortDesc, setNewShortDesc] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSpecs, setNewSpecs] = useState<{ label: string; value: string }[]>([
    { label: 'Garantia', value: '12 meses corporativa' },
    { label: 'Disponibilidade', value: 'Pronta entrega' },
  ]);
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

  // Employees state
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState('');
  const [empSpecialty, setEmpSpecialty] = useState<ServiceCategory>('Manutenção');
  const [empEmail, setEmpEmail] = useState('');
  const [empPhone, setEmpPhone] = useState('');

  // Services admin filter
  const [srvFilter, setSrvFilter] = useState<string>('Todos');

  // Settings local draft
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(storeSettings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Client preview state
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewNonce, setPreviewNonce] = useState(1);

  // Analytics line chart hover state
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);
  const [hoveredCatIdx, setHoveredCatIdx] = useState<number | null>(null);

  // ==========================
  // Analisador de Vendas (KPIs)
  // ==========================
  const analyticsData = useMemo(() => {
    const now = Date.now();
    const cutoffMs =
      analyticsPeriod === '7d'
        ? 7 * 24 * 60 * 60 * 1000
        : analyticsPeriod === '30d'
          ? 30 * 24 * 60 * 60 * 1000
          : Infinity;

    const inPeriodOrders = orders.filter((o) => {
      if (cutoffMs === Infinity) return true;
      const t = new Date(o.createdAtISO).getTime();
      return !Number.isNaN(t) && now - t <= cutoffMs;
    });

    const validOrders = inPeriodOrders.filter((o) => o.status !== 'Cancelado');
    const cancelledOrders = inPeriodOrders.filter((o) => o.status === 'Cancelado');

    const totalRevenue = validOrders.reduce((acc, o) => acc + o.total, 0);
    const avgTicket = validOrders.length > 0 ? totalRevenue / validOrders.length : 0;

    const servicesRevenue = serviceRequests
      .filter((s) => s.status !== 'Cancelado')
      .reduce((acc, s) => acc + s.estimatedPrice, 0);

    const rentalRevenue = validOrders.reduce((acc, o) => {
      const rSum = o.items
        .filter((i) => i.kind === 'rental')
        .reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      return acc + rSum;
    }, 0);

    // Receita por categoria
    const categoryTotals: Record<string, number> = {
      Hardware: 0,
      'Periféricos & Redes': 0,
      Softwares: 0,
      'Hospedagem & Cloud': 0,
      Locação: 0,
      Serviços: 0,
    };

    const productSalesMap: Record<
      string,
      { name: string; units: number; revenue: number }
    > = {};

    validOrders.forEach((order) => {
      order.items.forEach((item) => {
        const lineTotal = item.unitPrice * item.quantity;
        const catKey =
          item.kind === 'rental'
            ? 'Locação'
            : item.kind === 'service'
              ? 'Serviços'
              : item.category ||
                (item.subtitle.includes('Hardware')
                  ? 'Hardware'
                  : item.subtitle.includes('Softwares')
                    ? 'Softwares'
                    : item.subtitle.includes('Hospedagem')
                      ? 'Hospedagem & Cloud'
                      : 'Periféricos & Redes');

        categoryTotals[catKey] = (categoryTotals[catKey] || 0) + lineTotal;

        const key = item.name;
        if (!productSalesMap[key]) {
          productSalesMap[key] = { name: item.name, units: 0, revenue: 0 };
        }
        productSalesMap[key].units += item.quantity;
        productSalesMap[key].revenue += lineTotal;
      });
    });

    const topProducts = Object.values(productSalesMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Pagamentos
    const paymentBreakdown: Record<string, { count: number; total: number }> = {
      PIX: { count: 0, total: 0 },
      'Cartão Corporativo': { count: 0, total: 0 },
      'Boleto Bancário': { count: 0, total: 0 },
    };
    validOrders.forEach((o) => {
      if (!paymentBreakdown[o.paymentMethod]) {
        paymentBreakdown[o.paymentMethod] = { count: 0, total: 0 };
      }
      paymentBreakdown[o.paymentMethod].count += 1;
      paymentBreakdown[o.paymentMethod].total += o.total;
    });

    // Série diária (últimos 7 dias ordenados)
    const dayBuckets: { label: string; isoDay: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 24 * 60 * 60 * 1000);
      const isoDay = d.toISOString().slice(0, 10);
      const label = new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      }).format(d);
      dayBuckets.push({ label, isoDay, total: 0 });
    }
    validOrders.forEach((o) => {
      const day = o.createdAtISO.slice(0, 10);
      const bucket = dayBuckets.find((b) => b.isoDay === day);
      if (bucket) bucket.total += o.total;
    });

    const maxDayTotal = Math.max(...dayBuckets.map((b) => b.total), 1);
    const maxCatTotal = Math.max(...Object.values(categoryTotals), 1);

    return {
      totalRevenue,
      validCount: validOrders.length,
      cancelledCount: cancelledOrders.length,
      avgTicket,
      servicesPlusRental: servicesRevenue + rentalRevenue,
      categoryTotals,
      maxCatTotal,
      topProducts,
      paymentBreakdown,
      dayBuckets,
      maxDayTotal,
    };
  }, [orders, serviceRequests, analyticsPeriod]);

  // ==========================
  // Estoque & Produtos
  // ==========================
  const inventoryStats = useMemo(() => {
    const activeCount = products.filter((p) => p.active).length;
    const inactiveCount = products.filter((p) => !p.active).length;
    const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
    const totalStockValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
    return {
      total: products.length,
      activeCount,
      inactiveCount,
      lowStockCount,
      totalStockValue,
    };
  }, [products]);

  const filteredInventory = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (invFilter === 'active' && !p.active) return false;
      if (invFilter === 'inactive' && p.active) return false;
      if (invFilter === 'low' && p.stock > p.minStock) return false;
      if (invCategory !== 'Todas' && p.category !== invCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [products, invFilter, invCategory, invSearch]);

  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(newPrice);
    const origNum = newOriginalPrice ? Number(newOriginalPrice) : undefined;
    const stockNum = Math.max(0, Math.floor(Number(newStock) || 0));
    const minStockNum = Math.max(0, Math.floor(Number(newMinStock) || 5));
    const preset = IMAGE_PRESETS[newImageIdx] || IMAGE_PRESETS[0];

    if (!newName.trim() || Number.isNaN(priceNum) || priceNum <= 0) return;

    const product: Product = {
      id: `prod-${Date.now()}`,
      sku: newSku.trim() || `VTI-${String(Date.now()).slice(-4)}`,
      name: newName.trim(),
      brand: newBrand.trim() || 'Vértice TI',
      category: newCategory,
      price: priceNum,
      originalPrice: origNum && origNum > priceNum ? origNum : undefined,
      rating: 5.0,
      reviewCount: 1,
      active: newActive,
      stock: stockNum,
      minStock: minStockNum,
      inStock: stockNum > 0,
      featured: newFeatured,
      onSale: Boolean(origNum && origNum > priceNum),
      isDigital: newIsDigital,
      image: preset.value || undefined,
      visualKind: preset.kind,
      shortDescription: newShortDesc.trim() || 'Solução corporativa Vértice TI.',
      description:
        newDesc.trim() ||
        newShortDesc.trim() ||
        'Equipamento ou licença homologada pela engenharia da Vértice TI.',
      specs: newSpecs.filter((s) => s.label.trim() && s.value.trim()),
    };

    onCreateProduct(product);
    setCreatedBanner(product.name);
    setNewName('');
    setNewSku(`VTI-NEW-${String(Date.now()).slice(-3)}`);
    setNewShortDesc('');
    setNewDesc('');
    setNewOriginalPrice('');
  };

  const handleAddEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim() || !empRole.trim()) return;
    const emp: Employee = {
      id: `emp-${Date.now()}`,
      code: `TEC-${100 + employees.length + 1}`,
      name: empName.trim(),
      role: empRole.trim(),
      specialty: empSpecialty,
      email: empEmail.trim() || `${empName.trim().toLowerCase().replace(/\s+/g, '.')}@verticeti.com.br`,
      phone: empPhone.trim() || '(11) 99000-0000',
      status: 'Disponível',
      completedJobs: 0,
      rating: 5.0,
    };
    onAddEmployee(emp);
    setEmpName('');
    setEmpRole('');
    setEmpEmail('');
    setEmpPhone('');
    setShowAddEmployee(false);
  };

  const clientPreviewUrl = useMemo(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('preview', 'store');
    url.searchParams.set('v', String(previewNonce));
    return url.toString();
  }, [previewNonce]);

  const currentTabTitle =
    NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Administração';

  return (
    <div className="flex min-h-screen bg-[#F4F5F7] text-slate-900">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white lg:flex">
        <div>
          <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
            <div>
              <p className="font-display text-base font-bold tracking-tight text-slate-900">
                Vértice TI
              </p>
              <p className="text-[11px] font-medium text-blue-700">
                Console Administrativo
              </p>
            </div>
          </div>

          <nav aria-label="Menu Administrativo" className="space-y-1 p-3">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex h-10 w-full items-center gap-3 rounded-md px-3 text-left text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3">
            <p className="truncate text-xs font-semibold text-slate-900">{adminName}</p>
            <p className="truncate text-[11px] text-slate-500">{adminEmail}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-red-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sair do Admin</span>
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contrato SaaS */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Abrir menu administrativo"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium text-slate-400">Administração</span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span className="font-semibold text-slate-900">{currentTabTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('client-preview')}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 whitespace-nowrap hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5 text-blue-700" />
              <span className="hidden sm:inline">Visão do Cliente</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('create-product')}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-blue-700 px-3.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Novo Produto</span>
            </button>
          </div>
        </header>

        {/* Drawer Mobile de Navegação Admin */}
        {mobileNavOpen && (
          <div className="border-b border-slate-200 bg-white p-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex h-10 items-center gap-2 rounded-md px-3 text-xs font-semibold ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-md border border-slate-200 text-xs font-semibold text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sair do Admin</span>
            </button>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-8">
          {/* =====================================
              ABA 1: ANALISADOR DE VENDAS
             ===================================== */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Analisador de Vendas e Receita
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    Desempenho consolidado de hardware, softwares, cloud, locação e
                    serviços técnicos em tempo real.
                  </p>
                </div>

                <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5 self-start">
                  {(
                    [
                      { id: '7d', label: 'Últimos 7 dias' },
                      { id: '30d', label: '30 dias' },
                      { id: 'all', label: 'Todo período' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setAnalyticsPeriod(p.id)}
                      className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                        analyticsPeriod === p.id
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 KPIs */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Faturamento Bruto</p>
                  <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
                    {formatBRL(analyticsData.totalRevenue)}
                  </p>
                  <p className="mt-1 text-[11px] text-emerald-700">
                    Pedidos válidos consolidados
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Pedidos Válidos</p>
                  <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
                    {analyticsData.validCount}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {analyticsData.cancelledCount} cancelado(s) no período
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">Ticket Médio</p>
                  <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
                    {formatBRL(analyticsData.avgTicket)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Por pedido confirmado
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    Serviços & Locação
                  </p>
                  <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
                    {formatBRL(analyticsData.servicesPlusRental)}
                  </p>
                  <p className="mt-1 text-[11px] text-blue-700">
                    {serviceRequests.filter((s) => s.status !== 'Cancelado').length} OS ativas/agendadas
                  </p>
                </div>
              </div>

              {/* Gráficos de Linha */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Faturamento últimos 7 dias — Gráfico de Linhas */}
                <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
                  {(() => {
                    const buckets = analyticsData.dayBuckets;
                    const maxVal = analyticsData.maxDayTotal;
                    const svgW = 640;
                    const svgH = 228;
                    const padL = 78;
                    const padR = 20;
                    const padT = 18;
                    const padB = 34;
                    const plotW = svgW - padL - padR;
                    const plotH = svgH - padT - padB;
                    const stepX = buckets.length > 1 ? plotW / (buckets.length - 1) : 0;

                    const points = buckets.map((b, idx) => {
                      const x = padL + idx * stepX;
                      const ratio = maxVal > 0 ? b.total / maxVal : 0;
                      const y = padT + plotH - ratio * plotH;
                      return { ...b, idx, x, y };
                    });

                    const linePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
                    const areaPath =
                      points.length > 0
                        ? `M ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
                          points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
                          ` L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
                        : '';

                    const activePoint =
                      hoveredDayIdx !== null && points[hoveredDayIdx]
                        ? points[hoveredDayIdx]
                        : null;

                    const gridTicks = [1, 0.5, 0];

                    return (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h2 className="text-sm font-bold text-slate-900">
                              Faturamento Diário (Últimos 7 dias)
                            </h2>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              Evolução linear de vendas válidas no período
                            </p>
                          </div>
                          <div className="text-right">
                            {activePoint ? (
                              <span className="tabular-nums inline-flex items-center gap-2 rounded-sm border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
                                <span className="font-mono text-[11px]">{activePoint.label}</span>
                                <span>{formatBRL(activePoint.total)}</span>
                              </span>
                            ) : (
                              <span className="tabular-nums font-mono text-[11px] text-slate-500">
                                Pico: {formatBRL(maxVal > 1 ? maxVal : 0)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-4">
                          <svg
                            viewBox={`0 0 ${svgW} ${svgH}`}
                            className="h-56 w-full select-none overflow-visible"
                            role="img"
                            aria-label="Gráfico de linha de faturamento diário dos últimos 7 dias"
                            onMouseLeave={() => setHoveredDayIdx(null)}
                          >
                            <defs>
                              <linearGradient id="dailyRevFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.16" />
                                <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.01" />
                              </linearGradient>
                            </defs>

                            {/* Horizontal grid lines & Y axis labels */}
                            {gridTicks.map((t) => {
                              const y = padT + plotH - t * plotH;
                              const val = maxVal > 1 ? maxVal * t : 0;
                              return (
                                <g key={t}>
                                  <line
                                    x1={padL}
                                    y1={y}
                                    x2={svgW - padR}
                                    y2={y}
                                    stroke={t === 0 ? '#CBD5E1' : '#E2E8F0'}
                                    strokeWidth="1"
                                    strokeDasharray={t === 0 ? undefined : '4 4'}
                                  />
                                  <text
                                    x={padL - 10}
                                    y={y + 3.5}
                                    textAnchor="end"
                                    className="fill-slate-400 font-mono text-[10px]"
                                  >
                                    {val === 0
                                      ? 'R$ 0'
                                      : `R$ ${Math.round(val).toLocaleString('pt-BR')}`}
                                  </text>
                                </g>
                              );
                            })}

                            {/* Area fill under line */}
                            {areaPath && <path d={areaPath} fill="url(#dailyRevFill)" />}

                            {/* Hovered vertical crosshair */}
                            {activePoint && (
                              <line
                                x1={activePoint.x}
                                y1={padT}
                                x2={activePoint.x}
                                y2={padT + plotH}
                                stroke="#94A3B8"
                                strokeWidth="1"
                                strokeDasharray="3 3"
                              />
                            )}

                            {/* Main Revenue Line */}
                            <polyline
                              fill="none"
                              stroke="#1D4ED8"
                              strokeWidth="2.25"
                              strokeLinejoin="round"
                              strokeLinecap="round"
                              points={linePoints}
                            />

                            {/* Interactive Data Nodes & X labels */}
                            {points.map((p) => {
                              const isActive = hoveredDayIdx === p.idx;
                              return (
                                <g
                                  key={p.isoDay}
                                  className="cursor-pointer"
                                  onMouseEnter={() => setHoveredDayIdx(p.idx)}
                                >
                                  <circle cx={p.x} cy={p.y} r="18" fill="transparent" />
                                  <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r={isActive ? 5.5 : 3.5}
                                    fill={isActive ? '#0F172A' : '#FFFFFF'}
                                    stroke="#1D4ED8"
                                    strokeWidth={isActive ? 2.5 : 2}
                                  />
                                  <text
                                    x={p.x}
                                    y={svgH - 8}
                                    textAnchor="middle"
                                    className={`font-mono text-[11px] ${
                                      isActive ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                                    }`}
                                  >
                                    {p.label}
                                  </text>
                                </g>
                              );
                            })}
                          </svg>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Receita por Categoria — Gráfico de Linhas + Resumo */}
                <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
                  {(() => {
                    const shortLabelMap: Record<string, string> = {
                      Hardware: 'Hardw.',
                      'Periféricos & Redes': 'Redes',
                      Softwares: 'Softw.',
                      'Hospedagem & Cloud': 'Cloud',
                      Locação: 'Locação',
                      Serviços: 'Serviços',
                    };
                    const entries = Object.entries(analyticsData.categoryTotals);
                    const maxCat = analyticsData.maxCatTotal;
                    const svgW = 440;
                    const svgH = 152;
                    const padL = 62;
                    const padR = 16;
                    const padT = 14;
                    const padB = 26;
                    const plotW = svgW - padL - padR;
                    const plotH = svgH - padT - padB;
                    const stepX = entries.length > 1 ? plotW / (entries.length - 1) : 0;

                    const catPoints = entries.map(([cat, val], idx) => {
                      const x = padL + idx * stepX;
                      const ratio = maxCat > 0 ? val / maxCat : 0;
                      const y = padT + plotH - ratio * plotH;
                      const pct =
                        analyticsData.totalRevenue > 0
                          ? Math.round((val / analyticsData.totalRevenue) * 100)
                          : 0;
                      return {
                        cat,
                        shortLabel: shortLabelMap[cat] || cat,
                        val,
                        pct,
                        idx,
                        x,
                        y,
                      };
                    });

                    const linePoints = catPoints
                      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                      .join(' ');
                    const areaPath =
                      catPoints.length > 0
                        ? `M ${catPoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
                          catPoints.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
                          ` L ${catPoints[catPoints.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
                        : '';

                    const activeCat =
                      hoveredCatIdx !== null && catPoints[hoveredCatIdx]
                        ? catPoints[hoveredCatIdx]
                        : null;

                    return (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-sm font-bold text-slate-900">
                            Receita por Categoria de Negócio
                          </h2>
                          {activeCat && (
                            <span className="tabular-nums rounded-sm border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-800">
                              {activeCat.shortLabel}: {formatBRL(activeCat.val)}
                            </span>
                          )}
                        </div>

                        <div className="mt-3">
                          <svg
                            viewBox={`0 0 ${svgW} ${svgH}`}
                            className="h-36 w-full select-none overflow-visible"
                            role="img"
                            aria-label="Gráfico de linha de receita por categoria de negócio"
                            onMouseLeave={() => setHoveredCatIdx(null)}
                          >
                            <defs>
                              <linearGradient id="catRevFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#0F172A" stopOpacity="0.12" />
                                <stop offset="100%" stopColor="#0F172A" stopOpacity="0.01" />
                              </linearGradient>
                            </defs>

                            {[1, 0.5, 0].map((t) => {
                              const y = padT + plotH - t * plotH;
                              const val = maxCat > 1 ? maxCat * t : 0;
                              return (
                                <g key={t}>
                                  <line
                                    x1={padL}
                                    y1={y}
                                    x2={svgW - padR}
                                    y2={y}
                                    stroke={t === 0 ? '#CBD5E1' : '#E2E8F0'}
                                    strokeWidth="1"
                                    strokeDasharray={t === 0 ? undefined : '3 3'}
                                  />
                                  <text
                                    x={padL - 8}
                                    y={y + 3}
                                    textAnchor="end"
                                    className="fill-slate-400 font-mono text-[9.5px]"
                                  >
                                    {val === 0
                                      ? 'R$ 0'
                                      : `R$ ${Math.round(val).toLocaleString('pt-BR')}`}
                                  </text>
                                </g>
                              );
                            })}

                            {areaPath && <path d={areaPath} fill="url(#catRevFill)" />}

                            {activeCat && (
                              <line
                                x1={activeCat.x}
                                y1={padT}
                                x2={activeCat.x}
                                y2={padT + plotH}
                                stroke="#94A3B8"
                                strokeWidth="1"
                                strokeDasharray="3 3"
                              />
                            )}

                            <polyline
                              fill="none"
                              stroke="#0F172A"
                              strokeWidth="2"
                              strokeLinejoin="round"
                              strokeLinecap="round"
                              points={linePoints}
                            />

                            {catPoints.map((p) => {
                              const isActive = hoveredCatIdx === p.idx;
                              return (
                                <g
                                  key={p.cat}
                                  className="cursor-pointer"
                                  onMouseEnter={() => setHoveredCatIdx(p.idx)}
                                >
                                  <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
                                  <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r={isActive ? 5 : 3.2}
                                    fill={isActive ? '#1D4ED8' : '#FFFFFF'}
                                    stroke="#0F172A"
                                    strokeWidth="2"
                                  />
                                  <text
                                    x={p.x}
                                    y={svgH - 6}
                                    textAnchor="middle"
                                    className={`text-[10px] ${
                                      isActive ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                                    }`}
                                  >
                                    {p.shortLabel}
                                  </text>
                                </g>
                              );
                            })}
                          </svg>
                        </div>

                        <div className="mt-2 divide-y divide-slate-100 border-t border-slate-100">
                          {catPoints.map((p) => {
                            const isActive = hoveredCatIdx === p.idx;
                            return (
                              <div
                                key={p.cat}
                                onMouseEnter={() => setHoveredCatIdx(p.idx)}
                                onMouseLeave={() => setHoveredCatIdx(null)}
                                className={`flex items-center justify-between py-1.5 px-1 text-xs transition-colors ${
                                  isActive ? 'bg-slate-50' : ''
                                }`}
                              >
                                <span className="font-medium text-slate-700">{p.cat}</span>
                                <span className="tabular-nums font-semibold text-slate-900">
                                  {formatBRL(p.val)}{' '}
                                  <span className="font-normal text-slate-400">({p.pct}%)</span>
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Tabelas Analíticas */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
                  <h2 className="text-sm font-bold text-slate-900">
                    Itens Mais Vendidos / Locados
                  </h2>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 font-medium">Item</th>
                          <th className="py-2 text-right font-medium">Qtd.</th>
                          <th className="py-2 text-right font-medium">Receita</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {analyticsData.topProducts.map((row) => (
                          <tr key={row.name} className="hover:bg-slate-50">
                            <td className="py-2.5 pr-4 font-medium text-slate-900">
                              {row.name}
                            </td>
                            <td className="tabular-nums py-2.5 text-right text-slate-600">
                              {row.units}
                            </td>
                            <td className="tabular-nums py-2.5 text-right font-semibold text-slate-900">
                              {formatBRL(row.revenue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
                  <h2 className="text-sm font-bold text-slate-900">
                    Meios de Pagamento
                  </h2>
                  <div className="mt-4 divide-y divide-slate-100">
                    {Object.entries(analyticsData.paymentBreakdown).map(
                      ([method, info]) => (
                        <div
                          key={method}
                          className="flex items-center justify-between py-3 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">{method}</p>
                            <p className="text-[11px] text-slate-500">
                              {info.count} pedido(s)
                            </p>
                          </div>
                          <p className="tabular-nums font-bold text-slate-900">
                            {formatBRL(info.total)}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =====================================
              ABA 2: GESTÃO DE PRODUTOS & ESTOQUE
             ===================================== */}
          {activeTab === 'inventory' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Gestão de Produtos e Balanceamento de Estoque
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    Ative ou desative produtos da vitrine pública, ajuste preços e
                    controle níveis mínimos de estoque.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('create-product')}
                  className="inline-flex h-9 items-center gap-1.5 self-start rounded-md bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Cadastrar Produto</span>
                </button>
              </div>

              {/* Resumo de Estoque */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-medium text-slate-500">Total Cadastrado</p>
                  <p className="tabular-nums mt-1 text-xl font-bold text-slate-900">
                    {inventoryStats.total}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-medium text-slate-500">Ativos na Vitrine</p>
                  <p className="tabular-nums mt-1 text-xl font-bold text-emerald-700">
                    {inventoryStats.activeCount}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-medium text-slate-500">Inativos (Ocultos)</p>
                  <p className="tabular-nums mt-1 text-xl font-bold text-slate-600">
                    {inventoryStats.inactiveCount}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-medium text-slate-500">Estoque Crítico</p>
                  <p className="tabular-nums mt-1 text-xl font-bold text-amber-600">
                    {inventoryStats.lowStockCount}
                  </p>
                </div>
                <div className="col-span-2 rounded-lg border border-slate-200 bg-white p-4 lg:col-span-1">
                  <p className="text-[11px] font-medium text-slate-500">Patrimônio Estoque</p>
                  <p className="tabular-nums mt-1 text-xl font-bold text-slate-900">
                    {formatBRL(inventoryStats.totalStockValue)}
                  </p>
                </div>
              </div>

              {/* Filtros de Estoque */}
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-1 rounded-md border border-slate-200 bg-white p-1">
                  {(
                    [
                      { id: 'all', label: `Todos (${inventoryStats.total})` },
                      { id: 'active', label: `Ativos (${inventoryStats.activeCount})` },
                      { id: 'inactive', label: `Inativos (${inventoryStats.inactiveCount})` },
                      { id: 'low', label: `Estoque Baixo (${inventoryStats.lowStockCount})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setInvFilter(f.id)}
                      className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                        invFilter === f.id
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={invSearch}
                      onChange={(e) => setInvSearch(e.target.value)}
                      placeholder="Buscar SKU ou nome..."
                      className="h-9 rounded-md border border-slate-200 bg-white pr-3 pl-8 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <select
                    value={invCategory}
                    onChange={(e) =>
                      setInvCategory(e.target.value as ProductCategory | 'Todas')
                    }
                    className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-blue-700 focus:outline-none"
                  >
                    <option value="Todas">Todas Categorias</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Softwares">Softwares</option>
                    <option value="Hospedagem & Cloud">Hospedagem & Cloud</option>
                    <option value="Periféricos & Redes">Periféricos & Redes</option>
                  </select>
                </div>
              </div>

              {/* Tabela de Produtos */}
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <th className="px-4 py-3 font-semibold">Produto / SKU</th>
                        <th className="px-4 py-3 font-semibold">Visibilidade</th>
                        <th className="px-4 py-3 font-semibold">Preço (R$)</th>
                        <th className="px-4 py-3 font-semibold">Balancear Estoque</th>
                        <th className="px-4 py-3 font-semibold">Mín.</th>
                        <th className="px-4 py-3 font-semibold">Saúde</th>
                        <th className="px-4 py-3 text-right font-semibold">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredInventory.map((product) => {
                        const health =
                          product.stock === 0
                            ? { label: 'Esgotado', cls: 'text-red-700' }
                            : product.stock <= product.minStock
                              ? { label: 'Estoque Baixo', cls: 'text-amber-600' }
                              : { label: 'Normal', cls: 'text-emerald-700' };

                        return (
                          <tr key={product.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-12 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100">
                                  <VisualMedia
                                    src={product.image}
                                    alt={product.name}
                                    visualKind={product.visualKind}
                                    aspectClass="h-full w-full"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-slate-900 max-w-[230px]">
                                    {product.name}
                                  </p>
                                  <p className="font-mono text-[11px] text-slate-500">
                                    {product.sku} · {product.category}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateProduct(product.id, { active: !product.active })
                                }
                                className={`inline-flex h-7 items-center rounded border px-2.5 text-[11px] font-semibold transition-colors ${
                                  product.active
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {product.active ? 'Ativo na Loja' : 'Inativo (Oculto)'}
                              </button>
                            </td>

                            <td className="px-4 py-3">
                              <input
                                type="number"
                                min={1}
                                value={product.price}
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  if (!Number.isNaN(v) && v >= 0) {
                                    onUpdateProduct(product.id, { price: v });
                                  }
                                }}
                                aria-label={`Preço de ${product.name}`}
                                className="tabular-nums h-8 w-24 rounded border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                              />
                            </td>

                            <td className="px-4 py-3">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = Math.max(0, product.stock - 1);
                                    onUpdateProduct(product.id, {
                                      stock: next,
                                      inStock: next > 0,
                                    });
                                  }}
                                  className="h-7 w-7 rounded border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-100"
                                  aria-label={`Diminuir estoque de ${product.name}`}
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min={0}
                                  value={product.stock}
                                  onChange={(e) => {
                                    const next = Math.max(
                                      0,
                                      Math.floor(Number(e.target.value) || 0)
                                    );
                                    onUpdateProduct(product.id, {
                                      stock: next,
                                      inStock: next > 0,
                                    });
                                  }}
                                  aria-label={`Estoque de ${product.name}`}
                                  className="tabular-nums h-7 w-14 rounded border border-slate-200 bg-white text-center text-xs font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = product.stock + 1;
                                    onUpdateProduct(product.id, {
                                      stock: next,
                                      inStock: true,
                                    });
                                  }}
                                  className="h-7 w-7 rounded border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-100"
                                  aria-label={`Aumentar estoque de ${product.name}`}
                                >
                                  +
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = product.stock + 10;
                                    onUpdateProduct(product.id, {
                                      stock: next,
                                      inStock: true,
                                    });
                                  }}
                                  className="ml-1 h-7 rounded border border-slate-200 px-2 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                                >
                                  +10
                                </button>
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <input
                                type="number"
                                min={0}
                                value={product.minStock}
                                onChange={(e) => {
                                  const next = Math.max(
                                    0,
                                    Math.floor(Number(e.target.value) || 0)
                                  );
                                  onUpdateProduct(product.id, { minStock: next });
                                }}
                                aria-label={`Estoque mínimo de ${product.name}`}
                                className="tabular-nums h-7 w-12 rounded border border-slate-200 bg-white text-center text-xs text-slate-700 focus:border-blue-700 focus:outline-none"
                              />
                            </td>

                            <td className={`px-4 py-3 font-semibold ${health.cls}`}>
                              {health.label}
                            </td>

                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => onDeleteProduct(product.id)}
                                aria-label={`Remover ${product.name}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =====================================
              ABA 3: CADASTRO DE PRODUTOS
             ===================================== */}
          {activeTab === 'create-product' && (
            <div className="mx-auto max-w-3xl space-y-6">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Cadastrar Novo Produto
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Adicione hardware, licenças de software, periféricos ou planos em
                  nuvem diretamente ao catálogo e controle de estoque.
                </p>
              </div>

              {createdBanner && (
                <div className="flex flex-col justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2 font-medium">
                    <Check className="h-4 w-4 text-emerald-700" />
                    <span>
                      Produto <strong>{createdBanner}</strong> cadastrado com sucesso!
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('inventory')}
                      className="rounded border border-emerald-300 bg-white px-3 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      Ver no Estoque
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('client-preview')}
                      className="rounded bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                    >
                      Ver na Loja
                    </button>
                  </div>
                </div>
              )}

              <form
                onSubmit={handleCreateProductSubmit}
                className="space-y-6 rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="np-name" className="block text-xs font-semibold text-slate-700">
                      Nome do Produto *
                    </label>
                    <input
                      id="np-name"
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Ex.: Nobreak Senoidal Rack 3000VA Bivolt"
                      className="mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="np-sku" className="block text-xs font-semibold text-slate-700">
                      Código SKU *
                    </label>
                    <input
                      id="np-sku"
                      type="text"
                      required
                      value={newSku}
                      onChange={(e) => setNewSku(e.target.value)}
                      className="font-mono mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="np-brand" className="block text-xs font-semibold text-slate-700">
                      Marca / Fabricante
                    </label>
                    <input
                      id="np-brand"
                      type="text"
                      value={newBrand}
                      onChange={(e) => setNewBrand(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="np-cat" className="block text-xs font-semibold text-slate-700">
                      Categoria *
                    </label>
                    <select
                      id="np-cat"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                      className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    >
                      <option value="Hardware">Hardware</option>
                      <option value="Softwares">Softwares</option>
                      <option value="Hospedagem & Cloud">Hospedagem & Cloud</option>
                      <option value="Periféricos & Redes">Periféricos & Redes</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="np-img" className="block text-xs font-semibold text-slate-700">
                      Visual / Fotografia
                    </label>
                    <select
                      id="np-img"
                      value={newImageIdx}
                      onChange={(e) => setNewImageIdx(Number(e.target.value))}
                      className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    >
                      {IMAGE_PRESETS.map((preset, idx) => (
                        <option key={preset.label} value={idx}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="np-price" className="block text-xs font-semibold text-slate-700">
                      Preço de Venda (R$) *
                    </label>
                    <input
                      id="np-price"
                      type="number"
                      min={1}
                      step="0.01"
                      required
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="tabular-nums mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="np-orig" className="block text-xs font-semibold text-slate-700">
                      Preço Original / Oferta (Opcional)
                    </label>
                    <input
                      id="np-orig"
                      type="number"
                      min={0}
                      step="0.01"
                      value={newOriginalPrice}
                      onChange={(e) => setNewOriginalPrice(e.target.value)}
                      placeholder="Deixe vazio se não for oferta"
                      className="tabular-nums mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="np-stock" className="block text-xs font-semibold text-slate-700">
                      Estoque Inicial *
                    </label>
                    <input
                      id="np-stock"
                      type="number"
                      min={0}
                      required
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      className="tabular-nums mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="np-min" className="block text-xs font-semibold text-slate-700">
                      Estoque Mínimo de Alerta
                    </label>
                    <input
                      id="np-min"
                      type="number"
                      min={0}
                      value={newMinStock}
                      onChange={(e) => setNewMinStock(e.target.value)}
                      className="tabular-nums mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 border-y border-slate-100 py-4 sm:grid-cols-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={newActive}
                      onChange={(e) => setNewActive(e.target.checked)}
                      className="h-4 w-4 accent-blue-700"
                    />
                    Publicar ativo na loja
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={newIsDigital}
                      onChange={(e) => setNewIsDigital(e.target.checked)}
                      className="h-4 w-4 accent-blue-700"
                    />
                    Entrega digital (sem frete)
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={newFeatured}
                      onChange={(e) => setNewFeatured(e.target.checked)}
                      className="h-4 w-4 accent-blue-700"
                    />
                    Destacar na Página Inicial
                  </label>
                </div>

                <div>
                  <label htmlFor="np-short" className="block text-xs font-semibold text-slate-700">
                    Resumo para o Cartão *
                  </label>
                  <input
                    id="np-short"
                    type="text"
                    required
                    value={newShortDesc}
                    onChange={(e) => setNewShortDesc(e.target.value)}
                    placeholder="Breve descrição de 1 linha sobre capacidade e diferenciais..."
                    className="mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="np-desc" className="block text-xs font-semibold text-slate-700">
                    Descrição Completa (Ficha Técnica)
                  </label>
                  <textarea
                    id="np-desc"
                    rows={3}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Detalhamento técnico completo exibido no modal do produto..."
                    className="mt-1.5 w-full rounded-md border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      Especificações Técnicas
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewSpecs((prev) => [...prev, { label: '', value: '' }])
                      }
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      + Adicionar linha
                    </button>
                  </div>
                  <div className="mt-2 space-y-2">
                    {newSpecs.map((spec, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          value={spec.label}
                          onChange={(e) =>
                            setNewSpecs((prev) =>
                              prev.map((s, i) =>
                                i === idx ? { ...s, label: e.target.value } : s
                              )
                            )
                          }
                          placeholder="Atributo (ex.: Potência)"
                          className="h-9 flex-1 rounded-md border border-slate-200 px-3 text-xs"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) =>
                            setNewSpecs((prev) =>
                              prev.map((s, i) =>
                                i === idx ? { ...s, value: e.target.value } : s
                              )
                            )
                          }
                          placeholder="Valor (ex.: 3000VA)"
                          className="h-9 flex-1 rounded-md border border-slate-200 px-3 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('inventory')}
                    className="h-10 rounded-md border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="h-10 rounded-md bg-blue-700 px-6 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Salvar e Cadastrar Produto
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* =====================================
              ABA 4: FUNCIONÁRIOS CADASTRADOS
             ===================================== */}
          {activeTab === 'employees' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Equipe Técnica e Funcionários
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    Consulte especialidades, disponibilidade em tempo real e carga de
                    chamados técnicos atribuídos.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddEmployee((prev) => !prev)}
                  className="inline-flex h-9 items-center gap-1.5 self-start rounded-md bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{showAddEmployee ? 'Fechar Formulário' : 'Novo Funcionário'}</span>
                </button>
              </div>

              {showAddEmployee && (
                <form
                  onSubmit={handleAddEmployeeSubmit}
                  className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-5"
                >
                  <input
                    type="text"
                    required
                    value={empName}
                    onChange={(e) => setEmpName(e.target.value)}
                    placeholder="Nome completo *"
                    className="h-9 rounded-md border border-slate-200 px-3 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={empRole}
                    onChange={(e) => setEmpRole(e.target.value)}
                    placeholder="Cargo (ex.: Técnico N2) *"
                    className="h-9 rounded-md border border-slate-200 px-3 text-xs"
                  />
                  <select
                    value={empSpecialty}
                    onChange={(e) => setEmpSpecialty(e.target.value as ServiceCategory)}
                    className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs"
                  >
                    {SERVICE_SPECIALTIES.map((sp) => (
                      <option key={sp} value={sp}>
                        Especialidade: {sp}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    value={empPhone}
                    onChange={(e) => setEmpPhone(e.target.value)}
                    placeholder="Telefone / WhatsApp"
                    className="h-9 rounded-md border border-slate-200 px-3 text-xs"
                  />
                  <button
                    type="submit"
                    className="h-9 rounded-md bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Adicionar à Equipe
                  </button>
                </form>
              )}

              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <th className="px-4 py-3 font-semibold">Código / Nome</th>
                        <th className="px-4 py-3 font-semibold">Cargo & Especialidade</th>
                        <th className="px-4 py-3 font-semibold">Contato</th>
                        <th className="px-4 py-3 text-center font-semibold">OS Atribuídas</th>
                        <th className="px-4 py-3 text-center font-semibold">Concluídas</th>
                        <th className="px-4 py-3 font-semibold">Disponibilidade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {employees.map((emp) => {
                        const assignedCount = serviceRequests.filter(
                          (sr) =>
                            sr.assignedEmployeeId === emp.id &&
                            sr.status !== 'Concluído' &&
                            sr.status !== 'Cancelado'
                        ).length;

                        return (
                          <tr key={emp.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-slate-900">{emp.name}</p>
                              <p className="font-mono text-[11px] text-slate-500">
                                {emp.code} · Nota {emp.rating.toFixed(1)}
                              </p>
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-medium text-slate-900">{emp.role}</p>
                              <p className="text-[11px] text-blue-700">{emp.specialty}</p>
                            </td>
                            <td className="px-4 py-3.5 text-slate-600">
                              <p>{emp.email}</p>
                              <p className="font-mono text-[11px]">{emp.phone}</p>
                            </td>
                            <td className="tabular-nums px-4 py-3.5 text-center font-semibold text-slate-900">
                              {assignedCount}
                            </td>
                            <td className="tabular-nums px-4 py-3.5 text-center text-slate-600">
                              {emp.completedJobs}
                            </td>
                            <td className="px-4 py-3.5">
                              <select
                                value={emp.status}
                                onChange={(e) =>
                                  onUpdateEmployeeStatus(
                                    emp.id,
                                    e.target.value as Employee['status']
                                  )
                                }
                                aria-label={`Status de ${emp.name}`}
                                className={`h-8 rounded border px-2 text-xs font-semibold focus:outline-none ${
                                  emp.status === 'Disponível'
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : emp.status === 'Em Atendimento'
                                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                                      : 'border-slate-200 bg-slate-100 text-slate-700'
                                }`}
                              >
                                <option value="Disponível">Disponível</option>
                                <option value="Em Atendimento">Em Atendimento</option>
                                <option value="Em Campo">Em Campo</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =====================================
              ABA 5: SOLICITAÇÕES DE SERVIÇOS & DESIGNAÇÃO
             ===================================== */}
          {activeTab === 'services-admin' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Solicitações de Serviços & Designação de Técnicos
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    Atribua um técnico específico da equipe para cada chamado e
                    atualize o andamento do atendimento.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 rounded-md border border-slate-200 bg-white p-1 self-start">
                  {[
                    'Todos',
                    'Aguardando Análise',
                    'Agendado',
                    'Em Atendimento',
                    'Concluído',
                  ].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSrvFilter(st)}
                      className={`rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        srvFilter === st
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {serviceRequests
                  .filter((r) => srvFilter === 'Todos' || r.status === srvFilter)
                  .map((req) => (
                    <div
                      key={req.id}
                      className="rounded-lg border border-slate-200 bg-white p-5"
                    >
                      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-slate-900">
                              {req.protocol}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-semibold text-blue-700">
                              {req.serviceType}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span
                              className={`font-semibold ${
                                req.urgency === 'Crítica'
                                  ? 'text-red-700'
                                  : req.urgency === 'Urgente'
                                    ? 'text-amber-600'
                                    : 'text-slate-600'
                              }`}
                            >
                              Prioridade {req.urgency}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="text-slate-500">
                              Cliente: {req.customerName || 'Cliente da Loja'}
                            </span>
                          </div>
                          <h2 className="mt-1.5 text-base font-bold text-slate-900">
                            {req.title}
                          </h2>
                          <p className="mt-1 text-xs text-slate-600">
                            Equipamento/Ambiente: <strong>{req.equipmentDetails}</strong>
                          </p>
                          {req.notes && (
                            <p className="mt-1 text-xs text-slate-500">
                              Obs.: {req.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500">
                              Técnico Designado
                            </label>
                            <div className="mt-1 flex items-center gap-1.5">
                              <UserCheck className="h-4 w-4 text-slate-400" />
                              <select
                                value={req.assignedEmployeeId || ''}
                                onChange={(e) =>
                                  onAssignServiceEmployee(req.id, e.target.value)
                                }
                                aria-label={`Designar técnico para ${req.protocol}`}
                                className="h-9 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                              >
                                <option value="">-- Sem técnico designado --</option>
                                {employees.map((emp) => (
                                  <option key={emp.id} value={emp.id}>
                                    {emp.name} ({emp.specialty} · {emp.status})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-slate-500">
                              Status da OS
                            </label>
                            <select
                              value={req.status}
                              onChange={(e) =>
                                onUpdateServiceStatus(
                                  req.id,
                                  e.target.value as ServiceRequestRecord['status']
                                )
                              }
                              aria-label={`Status de ${req.protocol}`}
                              className="mt-1 h-9 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                            >
                              <option value="Aguardando Análise">Aguardando Análise</option>
                              <option value="Agendado">Agendado</option>
                              <option value="Em Atendimento">Em Atendimento</option>
                              <option value="Concluído">Concluído</option>
                              <option value="Cancelado">Cancelado</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>
                          Agenda solicitada: <strong className="text-slate-700">{req.preferredDate}</strong>
                          {req.assignedEmployeeName && (
                            <>
                              {' '}
                              · Responsável atual:{' '}
                              <strong className="text-blue-700">
                                {req.assignedEmployeeName}
                              </strong>
                            </>
                          )}
                        </span>
                        <span className="tabular-nums font-bold text-slate-900">
                          Valor Estimado: {formatBRL(req.estimatedPrice)}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* =====================================
              ABA 6: PEDIDOS & CONFIGURAÇÕES DA LOJA
             ===================================== */}
          {activeTab === 'orders-settings' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Gestão de Pedidos & Configurações da Loja
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Atualize o status de despacho dos pedidos e ajuste os parâmetros
                  operacionais da Vértice TI.
                </p>
              </div>

              {/* Pedidos */}
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <PackageCheck className="h-4 w-4 text-blue-700" />
                    <span>Pedidos Registrados ({orders.length})</span>
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <th className="px-4 py-3 font-semibold">Pedido</th>
                        <th className="px-4 py-3 font-semibold">Cliente</th>
                        <th className="px-4 py-3 font-semibold">Itens</th>
                        <th className="px-4 py-3 font-semibold">Pagamento</th>
                        <th className="px-4 py-3 text-right font-semibold">Total</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <p className="font-mono font-bold text-slate-900">
                              {order.orderNumber}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {formatDateBR(order.createdAtISO)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-900">
                              {order.customerName}
                            </p>
                            <p className="truncate max-w-[200px] text-[11px] text-slate-500">
                              {order.customerAddress}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {order.paymentMethod}
                          </td>
                          <td className="tabular-nums px-4 py-3 text-right font-bold text-slate-900">
                            {formatBRL(order.total)}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(
                                  order.id,
                                  e.target.value as OrderRecord['status']
                                )
                              }
                              aria-label={`Status do pedido ${order.orderNumber}`}
                              className="h-8 rounded border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-900 focus:border-blue-700 focus:outline-none"
                            >
                              <option value="Confirmado">Confirmado</option>
                              <option value="Em preparação">Em preparação</option>
                              <option value="Enviado">Enviado</option>
                              <option value="Concluído">Concluído</option>
                              <option value="Cancelado">Cancelado</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Configurações Gerais */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onUpdateSettings(settingsDraft);
                    setSettingsSaved(true);
                    setTimeout(() => setSettingsSaved(false), 2500);
                  }}
                  className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-8"
                >
                  <h2 className="text-sm font-bold text-slate-900">
                    Parâmetros Gerais da Plataforma
                  </h2>

                  {settingsSaved && (
                    <div className="flex items-center gap-2 rounded border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                      <Check className="h-4 w-4" />
                      <span>Configurações atualizadas com sucesso.</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Nome da Marca
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.storeName}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, storeName: e.target.value })
                        }
                        className="mt-1.5 h-9 w-full rounded-md border border-slate-200 px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        E-mail de Suporte / NOC
                      </label>
                      <input
                        type="email"
                        value={settingsDraft.supportEmail}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            supportEmail: e.target.value,
                          })
                        }
                        className="mt-1.5 h-9 w-full rounded-md border border-slate-200 px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Valor Mínimo para Frete Grátis (R$)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={settingsDraft.freeShippingThreshold}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            freeShippingThreshold: Number(e.target.value) || 0,
                          })
                        }
                        className="tabular-nums mt-1.5 h-9 w-full rounded-md border border-slate-200 px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Alerta Padrão de Estoque Baixo
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={settingsDraft.lowStockDefault}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            lowStockDefault: Number(e.target.value) || 1,
                          })
                        }
                        className="tabular-nums mt-1.5 h-9 w-full rounded-md border border-slate-200 px-3 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 pt-2">
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={settingsDraft.maintenanceBanner}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            maintenanceBanner: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-blue-700"
                      />
                      Exibir barra promocional no topo da loja
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={settingsDraft.allowBackorders}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            allowBackorders: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-blue-700"
                      />
                      Permitir venda sob encomenda quando estoque zerar
                    </label>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="h-9 rounded-md bg-blue-700 px-5 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Salvar Configurações
                    </button>
                  </div>
                </form>

                <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 lg:col-span-4">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Configurações Originais
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      Esta ação retorna todas as configurações originais do sistema,
                      redefinindo parâmetros da loja, catálogo, equipe e registros iniciais.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onResetDemoData}
                    className="mt-6 inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restaurar Configurações Originais</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* =====================================
              ABA 7: VISÃO DO CLIENTE AO VIVO
             ===================================== */}
          {activeTab === 'client-preview' && (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Visão do Cliente em Tempo Real
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    Confira exatamente como a vitrine aparece para os clientes após
                    ativar/desativar produtos ou ajustar estoque e preços.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-sm border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => setPreviewViewport('desktop')}
                      className={`inline-flex h-8 items-center gap-1.5 px-3 text-xs font-medium ${
                        previewViewport === 'desktop'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      <span>Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewViewport('mobile')}
                      className={`inline-flex h-8 items-center gap-1.5 border-l border-slate-200 px-3 text-xs font-medium ${
                        previewViewport === 'mobile'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>Celular (390px)</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPreviewNonce((n) => n + 1)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Atualizar Vitrine</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-center rounded-lg border border-slate-200 bg-slate-100 p-4">
                <div
                  style={{
                    width: previewViewport === 'mobile' ? '390px' : '100%',
                    height: '720px',
                  }}
                  className="overflow-hidden rounded-md border border-slate-300 bg-white shadow-sm transition-[width] duration-200"
                >
                  <iframe
                    key={previewNonce}
                    title="Visão da Loja pelo Cliente"
                    src={clientPreviewUrl}
                    className="h-full w-full border-0 bg-white"
                  />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
