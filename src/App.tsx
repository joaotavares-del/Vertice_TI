import { Check } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { AccountView } from './components/AccountView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { RentalsView } from './components/RentalsView';
import {
  PreviewDeviceMode,
  ResponsivePreviewModal,
} from './components/ResponsivePreviewModal';
import { ServicesView } from './components/ServicesView';
import {
  DEFAULT_STORE_SETTINGS,
  PRODUCTS,
  SEED_DEMO_ORDERS,
  SEED_DEMO_SERVICES,
  SEED_EMPLOYEES,
} from './data/catalog';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  AppSection,
  CartItem,
  Employee,
  ITService,
  OrderRecord,
  Product,
  ProductCategory,
  RentalEquipment,
  RentalPeriod,
  ServiceRequestRecord,
  StoreSettings,
  UserProfile,
} from './types';

interface DemoAccountStored {
  profile: UserProfile;
  password: string;
}

const LS_CART_KEY = 'vertice_ti_cart_v1';
const LS_DEMO_ACCOUNTS_KEY = 'vertice_ti_demo_accounts_v1';
const LS_DEMO_SESSION_KEY = 'vertice_ti_demo_session_v1';
const LS_ADMIN_SESSION_KEY = 'vertice_ti_admin_session_v1';
const LS_DEMO_ORDERS_KEY = 'vertice_ti_demo_orders_v1';
const LS_DEMO_SERVICES_KEY = 'vertice_ti_demo_services_v1';
const LS_PRODUCTS_KEY = 'vertice_ti_products_v2';
const LS_EMPLOYEES_KEY = 'vertice_ti_employees_v1';
const LS_ADMIN_ORDERS_KEY = 'vertice_ti_admin_orders_v1';
const LS_ADMIN_SERVICES_KEY = 'vertice_ti_admin_services_v1';
const LS_SETTINGS_KEY = 'vertice_ti_settings_v1';

const ADMIN_DEMO_PROFILE: UserProfile = {
  uid: 'admin-vertice-01',
  name: 'Administrador Geral',
  email: 'admin@gmail.com',
  phone: '(11) 99999-0001',
  documentNumber: '12.345.678/0001-90',
  company: 'Vértice TI Matriz',
  cep: '01310-100',
  address: 'Av. Paulista, 1374 - São Paulo/SP',
  authMode: 'admin',
  role: 'admin',
};

const DEFAULT_DEMO_ACCOUNT: DemoAccountStored = {
  password: 'demo-password-seed',
  profile: {
    uid: 'demo-user-01',
    name: 'Carlos Eduardo Mendes',
    email: 'demo@verticeti.com.br',
    phone: '(11) 98420-3100',
    documentNumber: '123.456.789-00',
    company: 'Mendes Engenharia & Sistemas',
    cep: '01310-100',
    address: 'Av. Paulista, 1374, Conj. 81 - São Paulo/SP',
    authMode: 'demo',
    role: 'customer',
  },
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function getDemoAccounts(): DemoAccountStored[] {
  const existing = readStorage<DemoAccountStored[]>(LS_DEMO_ACCOUNTS_KEY, []);
  if (existing.length === 0) {
    const seeded = [{ ...DEFAULT_DEMO_ACCOUNT, password: String(123456) }];
    localStorage.setItem(LS_DEMO_ACCOUNTS_KEY, JSON.stringify(seeded));
    return seeded;
  }
  return existing;
}

export function AppContent() {
  const previewParam =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('preview')
      : null;
  const isNestedMobilePreview = previewParam === 'mobile';
  const isClientStorePreview = previewParam === 'store';
  const isAnyPreview = isNestedMobilePreview || isClientStorePreview;

  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [catalogCategory, setCatalogCategory] = useState<ProductCategory | 'Todos'>('Todos');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<PreviewDeviceMode>('mobile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [accountInitialTab, setAccountInitialTab] = useState<'orders' | 'services' | 'profile'>('orders');

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = readStorage<Product[]>(LS_PRODUCTS_KEY, []);
    if (saved.length > 0) return saved;
    localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(PRODUCTS));
    return PRODUCTS;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = readStorage<Employee[]>(LS_EMPLOYEES_KEY, []);
    if (saved.length > 0) return saved;
    localStorage.setItem(LS_EMPLOYEES_KEY, JSON.stringify(SEED_EMPLOYEES));
    return SEED_EMPLOYEES;
  });

  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>(() => {
    const saved = readStorage<OrderRecord[]>(LS_ADMIN_ORDERS_KEY, []);
    if (saved.length > 0) return saved;
    localStorage.setItem(LS_ADMIN_ORDERS_KEY, JSON.stringify(SEED_DEMO_ORDERS));
    return SEED_DEMO_ORDERS;
  });

  const [adminServices, setAdminServices] = useState<ServiceRequestRecord[]>(() => {
    const saved = readStorage<ServiceRequestRecord[]>(LS_ADMIN_SERVICES_KEY, []);
    if (saved.length > 0) return saved;
    localStorage.setItem(LS_ADMIN_SERVICES_KEY, JSON.stringify(SEED_DEMO_SERVICES));
    return SEED_DEMO_SERVICES;
  });

  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() =>
    readStorage<StoreSettings>(LS_SETTINGS_KEY, DEFAULT_STORE_SETTINGS)
  );

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(LS_CART_KEY, [])
  );

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequestRecord[]>([]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    localStorage.setItem(LS_CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(LS_EMPLOYEES_KEY, JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem(LS_ADMIN_ORDERS_KEY, JSON.stringify(adminOrders));
  }, [adminOrders]);

  useEffect(() => {
    localStorage.setItem(LS_ADMIN_SERVICES_KEY, JSON.stringify(adminServices));
  }, [adminServices]);

  useEffect(() => {
    localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(storeSettings));
  }, [storeSettings]);

  // Sincronização em tempo real com abas / iframes de Visão do Cliente
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LS_PRODUCTS_KEY && e.newValue) {
        setProducts(JSON.parse(e.newValue) as Product[]);
      }
      if (e.key === LS_SETTINGS_KEY && e.newValue) {
        setStoreSettings(JSON.parse(e.newValue) as StoreSettings);
      }
      if (e.key === LS_ADMIN_SERVICES_KEY && e.newValue) {
        setAdminServices(JSON.parse(e.newValue) as ServiceRequestRecord[]);
      }
      if (e.key === LS_ADMIN_ORDERS_KEY && e.newValue) {
        setAdminOrders(JSON.parse(e.newValue) as OrderRecord[]);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const loadFirebaseUserData = useCallback(async (fbUser: User) => {
    const userDocRef = doc(db, 'users', fbUser.uid);
    let loadedProfile: UserProfile = {
      uid: fbUser.uid,
      name: fbUser.displayName || 'Cliente Vértice TI',
      email: fbUser.email || '',
      phone: '',
      documentNumber: '',
      company: '',
      cep: '',
      address: '',
      authMode: 'firebase',
      role: 'customer',
    };

    try {
      const snap = await getDoc(userDocRef);
      if (snap.exists()) {
        const d = snap.data();
        loadedProfile = {
          uid: fbUser.uid,
          name: String(d.name || loadedProfile.name),
          email: String(d.email || loadedProfile.email),
          phone: String(d.phone || ''),
          documentNumber: String(d.documentNumber || ''),
          company: String(d.company || ''),
          cep: String(d.cep || ''),
          address: String(d.address || ''),
          authMode: 'firebase',
          role: 'customer',
        };
      } else {
        await setDoc(userDocRef, {
          uid: loadedProfile.uid,
          name: loadedProfile.name,
          email: loadedProfile.email,
          phone: '',
          documentNumber: '',
          company: '',
          cep: '',
          address: '',
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${fbUser.uid}`);
    }

    setUserProfile(loadedProfile);

    try {
      const ordersQuery = query(
        collection(db, 'orders'),
        where('userId', '==', fbUser.uid),
        limit(50)
      );
      const ordersSnap = await getDocs(ordersQuery);
      const loadedOrders: OrderRecord[] = ordersSnap.docs
        .map((docItem) => {
          const d = docItem.data();
          const created =
            d.createdAt && typeof d.createdAt.toDate === 'function'
              ? d.createdAt.toDate().toISOString()
              : new Date().toISOString();
          return {
            id: docItem.id,
            orderNumber: String(d.orderNumber || ''),
            items: Array.isArray(d.items) ? d.items : [],
            subtotal: Number(d.subtotal || 0),
            shippingCost: Number(d.shippingCost || 0),
            shippingMethod: String(d.shippingMethod || ''),
            cep: String(d.cep || ''),
            total: Number(d.total || 0),
            paymentMethod: d.paymentMethod || 'PIX',
            status: d.status || 'Confirmado',
            customerName: String(d.customerName || ''),
            customerAddress: String(d.customerAddress || ''),
            createdAtISO: created,
          };
        })
        .sort((a, b) => b.createdAtISO.localeCompare(a.createdAtISO));
      setOrders(loadedOrders);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }

    try {
      const srvQuery = query(
        collection(db, 'serviceRequests'),
        where('userId', '==', fbUser.uid),
        limit(50)
      );
      const srvSnap = await getDocs(srvQuery);
      const loadedServices: ServiceRequestRecord[] = srvSnap.docs
        .map((docItem) => {
          const d = docItem.data();
          const created =
            d.createdAt && typeof d.createdAt.toDate === 'function'
              ? d.createdAt.toDate().toISOString()
              : new Date().toISOString();
          return {
            id: docItem.id,
            protocol: String(d.protocol || ''),
            serviceType: String(d.serviceType || ''),
            title: String(d.title || ''),
            equipmentDetails: String(d.equipmentDetails || ''),
            preferredDate: String(d.preferredDate || ''),
            urgency: d.urgency || 'Normal',
            estimatedPrice: Number(d.estimatedPrice || 0),
            notes: String(d.notes || ''),
            status: d.status || 'Aguardando Análise',
            createdAtISO: created,
          };
        })
        .sort((a, b) => b.createdAtISO.localeCompare(a.createdAtISO));
      setServiceRequests(loadedServices);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'serviceRequests');
    }
  }, []);

  const loadLocalSession = useCallback(() => {
    if (localStorage.getItem(LS_ADMIN_SESSION_KEY) === 'true' && !isClientStorePreview) {
      setUserProfile(ADMIN_DEMO_PROFILE);
      return;
    }

    const demoEmail = localStorage.getItem(LS_DEMO_SESSION_KEY);
    if (!demoEmail) {
      setUserProfile(null);
      setOrders([]);
      setServiceRequests([]);
      return;
    }
    const accounts = getDemoAccounts();
    const found = accounts.find(
      (a) => a.profile.email.toLowerCase() === demoEmail.toLowerCase()
    );
    if (!found) {
      localStorage.removeItem(LS_DEMO_SESSION_KEY);
      setUserProfile(null);
      return;
    }
    setUserProfile(found.profile);
    const allOrders = readStorage<Record<string, OrderRecord[]>>(LS_DEMO_ORDERS_KEY, {});
    const allServices = readStorage<Record<string, ServiceRequestRecord[]>>(
      LS_DEMO_SERVICES_KEY,
      {}
    );
    const currentAdminServices = readStorage<ServiceRequestRecord[]>(
      LS_ADMIN_SERVICES_KEY,
      SEED_DEMO_SERVICES
    );

    const userOrders = allOrders[found.profile.uid] || [];
    const userServices = (allServices[found.profile.uid] || []).map((srv) => {
      const synced = currentAdminServices.find((a) => a.id === srv.id);
      return synced ? synced : srv;
    });

    setOrders(userOrders);
    setServiceRequests(userServices);
  }, [isClientStorePreview]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
      if (fbUser && !isClientStorePreview) {
        localStorage.removeItem(LS_DEMO_SESSION_KEY);
        localStorage.removeItem(LS_ADMIN_SESSION_KEY);
        void loadFirebaseUserData(fbUser);
      } else {
        loadLocalSession();
      }
    });
    return unsub;
  }, [isClientStorePreview, loadLocalSession, loadFirebaseUserData]);

  const handleGoogleLogin = async () => {
    await signInWithPopup(auth, googleProvider);
    showToast('Sessão iniciada com Google.');
  };

  const handleDemoLogin = (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (normalized === 'admin@gmail.com' && password === '123') {
      localStorage.removeItem(LS_DEMO_SESSION_KEY);
      localStorage.setItem(LS_ADMIN_SESSION_KEY, 'true');
      setUserProfile(ADMIN_DEMO_PROFILE);
      showToast('Acesso administrativo liberado.');
      return { ok: true };
    }

    const accounts = getDemoAccounts();
    const match = accounts.find(
      (a) => a.profile.email.toLowerCase() === normalized
    );
    if (!match || match.password !== password) {
      return { ok: false, error: 'E-mail ou senha inválidos.' };
    }
    localStorage.removeItem(LS_ADMIN_SESSION_KEY);
    localStorage.setItem(LS_DEMO_SESSION_KEY, match.profile.email);
    loadLocalSession();
    showToast(`Bem-vindo, ${match.profile.name}`);
    return { ok: true };
  };

  const handleDemoRegister = (data: {
    name: string;
    email: string;
    phone: string;
    documentNumber: string;
    password: string;
  }) => {
    const normalized = data.email.trim().toLowerCase();
    if (normalized === 'admin@gmail.com') {
      return { ok: false, error: 'Este e-mail é reservado à administração.' };
    }
    const accounts = getDemoAccounts();
    const exists = accounts.some(
      (a) => a.profile.email.toLowerCase() === normalized
    );
    if (exists) {
      return { ok: false, error: 'Já existe uma conta com este e-mail.' };
    }
    const newAccount: DemoAccountStored = {
      password: data.password,
      profile: {
        uid: `demo-${Date.now()}`,
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        documentNumber: data.documentNumber.trim(),
        company: '',
        cep: '',
        address: '',
        authMode: 'demo',
        role: 'customer',
      },
    };
    const updated = [...accounts, newAccount];
    localStorage.setItem(LS_DEMO_ACCOUNTS_KEY, JSON.stringify(updated));
    localStorage.setItem(LS_DEMO_SESSION_KEY, newAccount.profile.email);
    loadLocalSession();
    showToast('Cadastro concluído com sucesso.');
    return { ok: true };
  };

  const handleDemoResetPassword = (email: string, newPassword: string) => {
    const accounts = getDemoAccounts();
    const idx = accounts.findIndex(
      (a) => a.profile.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (idx === -1) {
      return { ok: false, error: 'Nenhuma conta cadastrada com este e-mail.' };
    }
    accounts[idx] = { ...accounts[idx], password: newPassword };
    localStorage.setItem(LS_DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
    return { ok: true };
  };

  const handleLogout = async () => {
    if (firebaseUser) {
      await signOut(auth);
    }
    localStorage.removeItem(LS_DEMO_SESSION_KEY);
    localStorage.removeItem(LS_ADMIN_SESSION_KEY);
    setUserProfile(null);
    setOrders([]);
    setServiceRequests([]);
    setActiveSection('home');
    showToast('Você saiu da sua conta.');
  };

  const handleSaveProfile = async (updated: UserProfile) => {
    if (updated.authMode === 'firebase' && firebaseUser) {
      const path = `users/${firebaseUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          uid: firebaseUser.uid,
          name: updated.name.trim(),
          email: updated.email.trim(),
          phone: updated.phone.trim(),
          documentNumber: updated.documentNumber.trim(),
          company: updated.company.trim(),
          cep: updated.cep.trim(),
          address: updated.address.trim(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
      setUserProfile(updated);
      return;
    }

    const accounts = getDemoAccounts();
    const nextAccounts = accounts.map((acc) =>
      acc.profile.uid === updated.uid ? { ...acc, profile: updated } : acc
    );
    localStorage.setItem(LS_DEMO_ACCOUNTS_KEY, JSON.stringify(nextAccounts));
    setUserProfile(updated);
  };

  const handleAddProduct = (product: Product, qty = 1) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.kind === 'product' && item.referenceId === product.id
      );
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === existing.cartItemId
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId: `prod-${product.id}`,
          kind: 'product',
          referenceId: product.id,
          name: product.name,
          subtitle: product.category,
          unitPrice: product.price,
          quantity: qty,
          requiresShipping: !product.isDigital,
          image: product.image,
          visualKind: product.visualKind,
        },
      ];
    });
    showToast(`${product.name} adicionado ao carrinho.`);
  };

  const handleAddServiceToCart = (service: ITService) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.kind === 'service' && item.referenceId === service.id
      );
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === existing.cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId: `srv-${service.id}`,
          kind: 'service',
          referenceId: service.id,
          name: service.name,
          subtitle: `Serviço · ${service.mode}`,
          unitPrice: service.basePrice,
          quantity: 1,
          requiresShipping: false,
          image: service.image,
          visualKind: service.visualKind,
        },
      ];
    });
    showToast(`Pacote de serviço adicionado ao carrinho.`);
  };

  const handleAddRentalToCart = (
    equipment: RentalEquipment,
    period: RentalPeriod,
    durationCount: number,
    units: number
  ) => {
    const rate =
      period === 'diaria'
        ? equipment.dailyRate
        : period === 'semanal'
          ? equipment.weeklyRate
          : equipment.monthlyRate;
    const periodLabel =
      period === 'diaria' ? 'diária(s)' : period === 'semanal' ? 'semana(s)' : 'mês(es)';
    const unitPrice = rate * durationCount;
    const cartItemId = `rent-${equipment.id}-${period}-${durationCount}`;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.cartItemId === cartItemId);
      if (existing) {
        return prev.map((i) =>
          i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + units } : i
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          kind: 'rental',
          referenceId: equipment.id,
          name: equipment.name,
          subtitle: `Locação · ${durationCount} ${periodLabel}`,
          unitPrice,
          quantity: units,
          requiresShipping: true,
          image: equipment.image,
          visualKind: equipment.visualKind,
          rentalMeta: { period, durationCount },
        },
      ];
    });
    showToast(`Locação adicionada ao carrinho.`);
  };

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleConfirmOrder = async (payload: {
    items: CartItem[];
    subtotal: number;
    shippingCost: number;
    shippingMethod: string;
    cep: string;
    total: number;
    paymentMethod: 'PIX' | 'Cartão Corporativo' | 'Boleto Bancário';
    customerName: string;
    customerAddress: string;
  }): Promise<OrderRecord> => {
    const orderId = `ord-${Date.now()}`;
    const orderNumber = `VTI-${String(Date.now()).slice(-6)}`;
    const compactItems = payload.items.slice(0, 25).map((item) => ({
      referenceId: item.referenceId,
      name: item.name,
      subtitle: item.subtitle,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      kind: item.kind,
    }));

    const newRecord: OrderRecord = {
      id: orderId,
      orderNumber,
      items: compactItems,
      subtotal: payload.subtotal,
      shippingCost: payload.shippingCost,
      shippingMethod: payload.shippingMethod,
      cep: payload.cep,
      total: payload.total,
      paymentMethod: payload.paymentMethod,
      status: 'Confirmado',
      customerName: payload.customerName,
      customerAddress: payload.customerAddress,
      createdAtISO: new Date().toISOString(),
    };

    // Deduz estoque dos produtos comprados
    setProducts((prev) =>
      prev.map((prod) => {
        const bought = payload.items.find(
          (i) => i.kind === 'product' && i.referenceId === prod.id
        );
        if (!bought) return prod;
        const nextStock = Math.max(0, prod.stock - bought.quantity);
        return { ...prod, stock: nextStock, inStock: nextStock > 0 };
      })
    );

    // Registra também na base consolidada do analisador de vendas
    setAdminOrders((prev) => [newRecord, ...prev]);

    if (userProfile?.authMode === 'firebase' && firebaseUser) {
      try {
        await setDoc(doc(db, 'orders', orderId), {
          userId: firebaseUser.uid,
          orderNumber,
          items: compactItems,
          subtotal: payload.subtotal,
          shippingCost: payload.shippingCost,
          shippingMethod: payload.shippingMethod,
          cep: payload.cep,
          total: payload.total,
          paymentMethod: payload.paymentMethod,
          status: 'Confirmado',
          customerName: payload.customerName,
          customerAddress: payload.customerAddress,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
      }
      setOrders((prev) => [newRecord, ...prev]);
      return newRecord;
    }

    if (userProfile) {
      const allOrders = readStorage<Record<string, OrderRecord[]>>(LS_DEMO_ORDERS_KEY, {});
      const userOrders = [newRecord, ...(allOrders[userProfile.uid] || [])];
      allOrders[userProfile.uid] = userOrders;
      localStorage.setItem(LS_DEMO_ORDERS_KEY, JSON.stringify(allOrders));
      setOrders(userOrders);
    }

    return newRecord;
  };

  const handleCancelOrder = async (orderId: string) => {
    setAdminOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Cancelado' } : o))
    );

    if (userProfile?.authMode === 'firebase' && firebaseUser) {
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: 'Cancelado',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'Cancelado' } : o))
      );
      showToast('Pedido cancelado.');
      return;
    }

    if (userProfile) {
      const allOrders = readStorage<Record<string, OrderRecord[]>>(LS_DEMO_ORDERS_KEY, {});
      const next = (allOrders[userProfile.uid] || []).map((o) =>
        o.id === orderId ? { ...o, status: 'Cancelado' as const } : o
      );
      allOrders[userProfile.uid] = next;
      localStorage.setItem(LS_DEMO_ORDERS_KEY, JSON.stringify(allOrders));
      setOrders(next);
      showToast('Pedido cancelado.');
    }
  };

  const handleCreateServiceRequest = async (payload: {
    serviceType: string;
    title: string;
    equipmentDetails: string;
    preferredDate: string;
    urgency: 'Normal' | 'Urgente' | 'Crítica';
    estimatedPrice: number;
    notes: string;
  }) => {
    if (!userProfile) return;
    const requestId = `srv-${Date.now()}`;
    const protocol = `OS-${String(Date.now()).slice(-6)}`;

    const newRecord: ServiceRequestRecord = {
      id: requestId,
      protocol,
      serviceType: payload.serviceType,
      title: payload.title,
      customerName: userProfile.name,
      equipmentDetails: payload.equipmentDetails,
      preferredDate: payload.preferredDate,
      urgency: payload.urgency,
      estimatedPrice: payload.estimatedPrice,
      notes: payload.notes,
      status: 'Aguardando Análise',
      createdAtISO: new Date().toISOString(),
    };

    // Envia para fila do painel administrativo
    setAdminServices((prev) => [newRecord, ...prev]);

    if (userProfile.authMode === 'firebase' && firebaseUser) {
      try {
        await setDoc(doc(db, 'serviceRequests', requestId), {
          userId: firebaseUser.uid,
          protocol,
          serviceType: payload.serviceType,
          title: payload.title,
          equipmentDetails: payload.equipmentDetails,
          preferredDate: payload.preferredDate,
          urgency: payload.urgency,
          estimatedPrice: payload.estimatedPrice,
          notes: payload.notes,
          status: 'Aguardando Análise',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `serviceRequests/${requestId}`
        );
      }
      setServiceRequests((prev) => [newRecord, ...prev]);
      showToast(`Chamado ${protocol} registrado.`);
      return;
    }

    const allServices = readStorage<Record<string, ServiceRequestRecord[]>>(
      LS_DEMO_SERVICES_KEY,
      {}
    );
    const next = [newRecord, ...(allServices[userProfile.uid] || [])];
    allServices[userProfile.uid] = next;
    localStorage.setItem(LS_DEMO_SERVICES_KEY, JSON.stringify(allServices));
    setServiceRequests(next);
    showToast(`Chamado ${protocol} registrado.`);
  };

  const handleCancelServiceRequest = async (requestId: string) => {
    setAdminServices((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Cancelado' } : r))
    );

    if (userProfile?.authMode === 'firebase' && firebaseUser) {
      try {
        await updateDoc(doc(db, 'serviceRequests', requestId), {
          status: 'Cancelado',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `serviceRequests/${requestId}`
        );
      }
      setServiceRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: 'Cancelado' } : r))
      );
      showToast('Chamado cancelado.');
      return;
    }

    if (userProfile) {
      const allServices = readStorage<Record<string, ServiceRequestRecord[]>>(
        LS_DEMO_SERVICES_KEY,
        {}
      );
      const next = (allServices[userProfile.uid] || []).map((r) =>
        r.id === requestId ? { ...r, status: 'Cancelado' as const } : r
      );
      allServices[userProfile.uid] = next;
      localStorage.setItem(LS_DEMO_SERVICES_KEY, JSON.stringify(allServices));
      setServiceRequests(next);
      showToast('Chamado cancelado.');
    }
  };

  // Handlers exclusivos do Painel Admin
  const handleAdminUpdateProduct = (productId: string, patch: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...patch } : p))
    );
  };

  const handleAdminCreateProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
    showToast(`${product.name} cadastrado.`);
  };

  const handleAdminDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Produto removido do catálogo.');
  };

  const handleAdminAddEmployee = (employee: Employee) => {
    setEmployees((prev) => [employee, ...prev]);
    showToast(`${employee.name} adicionado à equipe.`);
  };

  const handleAdminUpdateEmployeeStatus = (
    employeeId: string,
    status: Employee['status']
  ) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === employeeId ? { ...e, status } : e))
    );
  };

  const handleAdminAssignServiceEmployee = (requestId: string, employeeId: string) => {
    const emp = employees.find((e) => e.id === employeeId);
    setAdminServices((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const nextStatus =
          emp && req.status === 'Aguardando Análise' ? 'Agendado' : req.status;
        return {
          ...req,
          assignedEmployeeId: emp ? emp.id : undefined,
          assignedEmployeeName: emp ? emp.name : undefined,
          status: nextStatus,
        };
      })
    );
    showToast(
      emp
        ? `Técnico ${emp.name} designado para o serviço.`
        : 'Técnico desvinculado do serviço.'
    );
  };

  const handleAdminUpdateServiceStatus = (
    requestId: string,
    status: ServiceRequestRecord['status']
  ) => {
    setAdminServices((prev) =>
      prev.map((req) => (req.id === requestId ? { ...req, status } : req))
    );
    showToast('Status da ordem de serviço atualizado.');
  };

  const handleAdminUpdateOrderStatus = (
    orderId: string,
    status: OrderRecord['status']
  ) => {
    setAdminOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    showToast('Status do pedido atualizado.');
  };

  const handleResetDemoData = () => {
    setProducts(PRODUCTS);
    setEmployees(SEED_EMPLOYEES);
    setAdminOrders(SEED_DEMO_ORDERS);
    setAdminServices(SEED_DEMO_SERVICES);
    setStoreSettings(DEFAULT_STORE_SETTINGS);
    localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(PRODUCTS));
    localStorage.setItem(LS_EMPLOYEES_KEY, JSON.stringify(SEED_EMPLOYEES));
    localStorage.setItem(LS_ADMIN_ORDERS_KEY, JSON.stringify(SEED_DEMO_ORDERS));
    localStorage.setItem(LS_ADMIN_SERVICES_KEY, JSON.stringify(SEED_DEMO_SERVICES));
    localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(DEFAULT_STORE_SETTINGS));
    showToast('Dados de demonstração restaurados.');
  };

  const totalCartUnits = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA]">
        <p className="text-sm font-medium text-slate-600">Carregando Vértice TI...</p>
      </div>
    );
  }

  // Modo Painel Administrativo (quando logado como admin@gmail.com e fora de preview de vitrine)
  if (userProfile?.role === 'admin' && !isClientStorePreview) {
    return (
      <>
        <AdminDashboardView
          adminName={userProfile.name}
          adminEmail={userProfile.email}
          products={products}
          employees={employees}
          orders={adminOrders}
          serviceRequests={adminServices}
          storeSettings={storeSettings}
          onUpdateProduct={handleAdminUpdateProduct}
          onCreateProduct={handleAdminCreateProduct}
          onDeleteProduct={handleAdminDeleteProduct}
          onAddEmployee={handleAdminAddEmployee}
          onUpdateEmployeeStatus={handleAdminUpdateEmployeeStatus}
          onAssignServiceEmployee={handleAdminAssignServiceEmployee}
          onUpdateServiceStatus={handleAdminUpdateServiceStatus}
          onUpdateOrderStatus={handleAdminUpdateOrderStatus}
          onUpdateSettings={(next) => {
            setStoreSettings(next);
            showToast('Configurações salvas.');
          }}
          onResetDemoData={handleResetDemoData}
          onLogout={() => void handleLogout()}
        />

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-md bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg"
          >
            <Check className="h-4 w-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-slate-900">
      <Header
        activeSection={activeSection}
        onNavigate={setActiveSection}
        cartCount={totalCartUnits}
        onOpenCart={() => setCartOpen(true)}
        isAuthenticated={Boolean(userProfile)}
        storeName={storeSettings.storeName}
        showPromoBanner={storeSettings.maintenanceBanner}
        freeShippingThreshold={storeSettings.freeShippingThreshold}
      />

      <main className="flex-1">
        {activeSection === 'home' && (
          <HomeView
            products={products}
            onNavigate={setActiveSection}
            onExploreCategory={(cat) => {
              setCatalogCategory(cat);
              setActiveSection('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddProduct={(p) => handleAddProduct(p, 1)}
            onSelectProduct={(p) => {
              setSelectedProduct(p);
              setCatalogCategory('Todos');
              setActiveSection('catalog');
            }}
          />
        )}

        {activeSection === 'catalog' && (
          <CatalogView
            products={products}
            allowBackorders={storeSettings.allowBackorders}
            selectedCategory={catalogCategory}
            onCategoryChange={setCatalogCategory}
            onAddProduct={handleAddProduct}
            selectedProduct={selectedProduct}
            onSelectProduct={setSelectedProduct}
          />
        )}

        {activeSection === 'services' && (
          <ServicesView
            onAddServiceToCart={handleAddServiceToCart}
            onCreateServiceRequest={handleCreateServiceRequest}
            isAuthenticated={Boolean(userProfile)}
            onRequireLogin={() => {
              setActiveSection('account');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeSection === 'rentals' && (
          <RentalsView onAddRentalToCart={handleAddRentalToCart} />
        )}

        {activeSection === 'account' && (
          <AccountView
            user={userProfile}
            orders={orders}
            serviceRequests={serviceRequests}
            onGoogleLogin={handleGoogleLogin}
            onDemoLogin={handleDemoLogin}
            onDemoRegister={handleDemoRegister}
            onDemoResetPassword={handleDemoResetPassword}
            onLogout={handleLogout}
            onSaveProfile={handleSaveProfile}
            onCancelOrder={handleCancelOrder}
            onCancelServiceRequest={handleCancelServiceRequest}
            onGoToServices={() => setActiveSection('services')}
            initialTab={accountInitialTab}
          />
        )}
      </main>

      <Footer
        onNavigate={setActiveSection}
        onOpenMobilePreview={
          isAnyPreview
            ? undefined
            : (device) => {
                setPreviewDevice(device);
                setMobilePreviewOpen(true);
              }
        }
      />

      {!isAnyPreview && (
        <ResponsivePreviewModal
          isOpen={mobilePreviewOpen}
          initialDevice={previewDevice}
          onClose={() => setMobilePreviewOpen(false)}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
        user={userProfile}
        freeShippingThreshold={storeSettings.freeShippingThreshold}
        onRequireLogin={() => {
          setActiveSection('account');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onConfirmOrder={handleConfirmOrder}
        onGoToOrders={() => {
          setAccountInitialTab('orders');
          setActiveSection('account');
        }}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-lg bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
