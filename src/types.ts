export type AppSection = 'home' | 'catalog' | 'services' | 'rentals' | 'account';

export type ProductCategory =
  | 'Hardware'
  | 'Softwares'
  | 'Hospedagem & Cloud'
  | 'Periféricos & Redes';

export type ServiceCategory =
  | 'Formatação'
  | 'Manutenção'
  | 'Redes'
  | 'Cabeamento'
  | 'Segurança'
  | 'Consultoria em TI'
  | 'Suporte Remoto'
  | 'Hospedagem de Sites';

export type RentalCategory =
  | 'Notebooks'
  | 'Projetores'
  | 'Servidores'
  | 'Roteadores';

export type RentalPeriod = 'diaria' | 'semanal' | 'mensal';

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  active: boolean;
  stock: number;
  minStock: number;
  inStock: boolean;
  featured?: boolean;
  onSale?: boolean;
  isDigital?: boolean;
  image?: string;
  visualKind: 'laptop' | 'workstation' | 'server' | 'software' | 'hosting' | 'network';
  shortDescription: string;
  description: string;
  specs: { label: string; value: string }[];
}

export interface ITService {
  id: string;
  code: string;
  name: string;
  category: ServiceCategory;
  sla: string;
  basePrice: number;
  billingModel: string;
  mode: 'Presencial' | 'Remoto' | 'Híbrido';
  shortDescription: string;
  description: string;
  deliverables: string[];
  image?: string;
  visualKind: 'datacenter' | 'security' | 'support' | 'cabling' | 'cloud' | 'consulting';
}

export interface RentalEquipment {
  id: string;
  code: string;
  name: string;
  category: RentalCategory;
  dailyRate: number;
  weeklyRate: number;
  monthlyRate: number;
  availableUnits: number;
  rating: number;
  image?: string;
  visualKind: 'laptop' | 'projector' | 'server' | 'router';
  shortDescription: string;
  specs: string[];
}

export interface CartItem {
  cartItemId: string;
  kind: 'product' | 'service' | 'rental';
  referenceId: string;
  name: string;
  subtitle: string;
  unitPrice: number;
  quantity: number;
  requiresShipping: boolean;
  image?: string;
  visualKind: string;
  rentalMeta?: {
    period: RentalPeriod;
    durationCount: number;
  };
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  documentNumber: string;
  company: string;
  cep: string;
  address: string;
  authMode: 'firebase' | 'demo' | 'admin';
  role?: 'customer' | 'admin';
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  items: {
    referenceId?: string;
    name: string;
    subtitle: string;
    quantity: number;
    unitPrice: number;
    kind: string;
    category?: string;
  }[];
  subtotal: number;
  shippingCost: number;
  shippingMethod: string;
  cep: string;
  total: number;
  paymentMethod: 'PIX' | 'Cartão Corporativo' | 'Boleto Bancário';
  status: 'Confirmado' | 'Em preparação' | 'Enviado' | 'Concluído' | 'Cancelado';
  customerName: string;
  customerAddress: string;
  createdAtISO: string;
}

export interface ServiceRequestRecord {
  id: string;
  protocol: string;
  serviceType: string;
  title: string;
  customerName?: string;
  equipmentDetails: string;
  preferredDate: string;
  urgency: 'Normal' | 'Urgente' | 'Crítica';
  estimatedPrice: number;
  notes: string;
  status: 'Aguardando Análise' | 'Agendado' | 'Em Atendimento' | 'Concluído' | 'Cancelado';
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  createdAtISO: string;
}

export interface Employee {
  id: string;
  code: string;
  name: string;
  role: string;
  specialty: ServiceCategory;
  email: string;
  phone: string;
  status: 'Disponível' | 'Em Atendimento' | 'Em Campo';
  completedJobs: number;
  rating: number;
}

export interface StoreSettings {
  storeName: string;
  supportEmail: string;
  freeShippingThreshold: number;
  lowStockDefault: number;
  allowBackorders: boolean;
  maintenanceBanner: boolean;
}
