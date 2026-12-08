export type CurrencyCode = 'UZS' | 'USD';
export type DateRangeOption = '7D' | '14D' | '30D' | '90D';
export type DashboardSection =
  | 'overview'
  | 'comparison'
  | 'competitors'
  | 'products'
  | 'suppliers'
  | 'history'
  | 'alerts'
  | 'advisor'
  | 'calculator'
  | 'reports'
  | 'settings';

export type ProductCategory =
  | 'Audio & Wearables'
  | 'Computing & Peripherals'
  | 'Power & Charging'
  | 'Smart Home'
  | 'Office Equipment';

export interface PricePoint {
  date: string; // YYYY-MM-DD
  supplierAvg: number;
  bestSupplier: number;
  competitorAvg: number;
  yourSelling: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  currentPurchasePrice: number; // UZS
  previousPurchasePrice: number; // UZS
  sellingPrice: number; // UZS
  monthlyVolume: number;
  stockLevel: number;
  visualType: 'headphones' | 'keyboard' | 'power' | 'purifier' | 'monitor' | 'ssd' | 'mouse' | 'lamp' | 'scale' | 'printer';
  history: PricePoint[];
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  telegram: string;
  location: string;
  minOrderQty: number;
  deliveryDays: number;
  deliveryConditions: string;
  reliabilityRating: number; // 1.0 - 5.0
  paymentTerms: string;
  verified: boolean;
}

export interface SupplierOffer {
  id: string;
  productId: string;
  supplierId: string;
  unitPrice: number; // UZS
  previousUnitPrice: number; // UZS
  deliveryCost: number; // UZS per order
  minOrderQty: number;
  inStock: boolean;
  leadTimeDays: number;
  updatedAt: string;
  source: 'Manual Entry' | 'CSV Price List' | 'API Feed (Demo)';
}

export type CompetitorSourceType = 'Manual Entry' | 'CSV Import' | 'API Ready';

export interface Competitor {
  id: string;
  name: string;
  website: string;
  channel: string;
  sourceType: CompetitorSourceType;
  region: string;
  notes: string;
  lastUpdated: string;
}

export interface CompetitorPriceEntry {
  id: string;
  competitorId: string;
  productId: string;
  price: number; // UZS
  previousPrice: number; // UZS
  recordedAt: string;
  source: CompetitorSourceType;
  history: { date: string; price: number }[];
}

export type AlertType = 'price_drop' | 'price_increase' | 'competitor_change' | 'savings_opportunity';

export interface AlertNotification {
  id: string;
  type: AlertType;
  title: string;
  description: string;
  productId?: string;
  supplierId?: string;
  competitorId?: string;
  impactAmount?: number; // UZS
  percentChange?: number;
  timestamp: string;
  read: boolean;
  severity: 'high' | 'medium' | 'low';
}

export type AlertRuleCondition =
  | 'price_drop_percent'
  | 'price_exceeds_amount'
  | 'competitor_price_change'
  | 'supplier_better_deal';

export interface AlertRule {
  id: string;
  name: string;
  condition: AlertRuleCondition;
  threshold: number;
  productId: string | 'all';
  active: boolean;
  channels: {
    inApp: boolean;
    email: boolean;
    telegram: boolean;
  };
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  category: 'supplier' | 'competitor' | 'alert' | 'import' | 'advisor';
  title: string;
  detail: string;
  timestamp: string;
  delta?: number;
}

export interface Workspace {
  id: string;
  name: string;
  industry: string;
  location: string;
  plan: 'Growth Intelligence' | 'Enterprise Market Desk';
}

export interface ProfitScenario {
  id: string;
  label: string;
  productName: string;
  purchasePrice: number;
  deliveryCost: number;
  additionalExpenses: number;
  sellingPrice: number;
  quantity: number;
  netProfit: number;
  marginPercent: number;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export interface IntegrationConfig {
  supabaseUrl: string;
  supabaseAnonKeyConfigured: boolean;
  aiProvider: 'demo-local' | 'openai-ready' | 'gemini-ready';
  aiEndpointConfigured: boolean;
  telegramWebhookUrl: string;
  autoSyncMode: 'manual-csv' | 'webhook-ready';
}
