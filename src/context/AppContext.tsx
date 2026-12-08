import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityEvent,
  AlertNotification,
  AlertRule,
  Competitor,
  CompetitorPriceEntry,
  CurrencyCode,
  DashboardSection,
  DateRangeOption,
  IntegrationConfig,
  Product,
  ProfitScenario,
  Supplier,
  SupplierOffer,
  ToastMessage,
  Workspace,
} from '../types';
import {
  INITIAL_ACTIVITY,
  INITIAL_ALERT_RULES,
  INITIAL_ALERTS,
  INITIAL_COMPETITOR_PRICES,
  INITIAL_COMPETITORS,
  INITIAL_INTEGRATION_CONFIG,
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  INITIAL_SCENARIOS,
  INITIAL_SUPPLIERS,
  INITIAL_WORKSPACES,
} from '../data/seedData';
import { localStoreAdapter } from '../services/dataAdapter';
import { LanguageCode, ThemeMode, TranslationKey, translations } from '../i18n/translations';

interface AppContextValue {
  // Language & Theme
  lang: LanguageCode;
  setLang: (l: LanguageCode) => void;
  t: (key: TranslationKey) => string;
  theme: ThemeMode;
  setTheme: (th: ThemeMode) => void;
  toggleTheme: () => void;

  // Navigation & view state
  viewMode: 'landing' | 'dashboard';
  setViewMode: (mode: 'landing' | 'dashboard') => void;
  activeSection: DashboardSection;
  navigateTo: (section: DashboardSection, opts?: { productId?: string }) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  dateRange: DateRangeOption;
  setDateRange: (r: DateRangeOption) => void;
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  setActiveWorkspaceId: (id: string) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;

  // Domain entities
  products: Product[];
  suppliers: Supplier[];
  offers: SupplierOffer[];
  competitors: Competitor[];
  competitorPrices: CompetitorPriceEntry[];
  alerts: AlertNotification[];
  alertRules: AlertRule[];
  activity: ActivityEvent[];
  scenarios: ProfitScenario[];
  integrationConfig: IntegrationConfig;

  // Mutations
  addProduct: (product: Omit<Product, 'id' | 'history' | 'updatedAt'>) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  updateSupplier: (id: string, patch: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  upsertOffer: (offer: Omit<SupplierOffer, 'id' | 'updatedAt' | 'previousUnitPrice'> & { id?: string }) => void;

  addCompetitor: (comp: Omit<Competitor, 'id' | 'lastUpdated'>) => void;
  deleteCompetitor: (id: string) => void;
  logCompetitorPrice: (entry: {
    competitorId: string;
    productId: string;
    price: number;
    source: CompetitorPriceEntry['source'];
  }) => void;
  bulkImportCompetitorPrices: (
    rows: { competitorName: string; sku: string; price: number }[]
  ) => { imported: number; skipped: number };

  markAlertRead: (id: string, read?: boolean) => void;
  markAllAlertsRead: () => void;
  dismissAlert: (id: string) => void;
  addAlertRule: (rule: Omit<AlertRule, 'id' | 'createdAt'>) => void;
  toggleAlertRule: (id: string) => void;
  deleteAlertRule: (id: string) => void;
  triggerSampleAlert: (ruleId: string) => void;

  addScenario: (scenario: Omit<ProfitScenario, 'id' | 'createdAt'>) => void;
  deleteScenario: (id: string) => void;

  updateIntegrationConfig: (patch: Partial<IntegrationConfig>) => void;
  resetDemoData: () => void;

  // Toasts
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Derived metrics
  unreadAlertCount: number;
  totalPotentialSavings: number;
  bestOfferByProduct: Record<string, SupplierOffer & { supplierName: string }>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<LanguageCode>(() =>
    localStoreAdapter.load<LanguageCode>('lang', 'uz')
  );
  const [theme, setTheme] = useState<ThemeMode>(() =>
    localStoreAdapter.load<ThemeMode>('theme', 'dark')
  );

  const [viewMode, setViewMode] = useState<'landing' | 'dashboard'>('landing');
  const [activeSection, setActiveSection] = useState<DashboardSection>('overview');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    localStoreAdapter.load<CurrencyCode>('currency', 'UZS')
  );
  const [dateRange, setDateRange] = useState<DateRangeOption>('30D');
  const [workspaces] = useState<Workspace[]>(INITIAL_WORKSPACES);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(INITIAL_WORKSPACES[0].id);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>(() =>
    localStoreAdapter.load('products', INITIAL_PRODUCTS)
  );
  const [suppliers, setSuppliers] = useState<Supplier[]>(() =>
    localStoreAdapter.load('suppliers', INITIAL_SUPPLIERS)
  );
  const [offers, setOffers] = useState<SupplierOffer[]>(() =>
    localStoreAdapter.load('offers', INITIAL_OFFERS)
  );
  const [competitors, setCompetitors] = useState<Competitor[]>(() =>
    localStoreAdapter.load('competitors', INITIAL_COMPETITORS)
  );
  const [competitorPrices, setCompetitorPrices] = useState<CompetitorPriceEntry[]>(() =>
    localStoreAdapter.load('competitorPrices', INITIAL_COMPETITOR_PRICES)
  );
  const [alerts, setAlerts] = useState<AlertNotification[]>(() =>
    localStoreAdapter.load('alerts', INITIAL_ALERTS)
  );
  const [alertRules, setAlertRules] = useState<AlertRule[]>(() =>
    localStoreAdapter.load('alertRules', INITIAL_ALERT_RULES)
  );
  const [activity, setActivity] = useState<ActivityEvent[]>(() =>
    localStoreAdapter.load('activity', INITIAL_ACTIVITY)
  );
  const [scenarios, setScenarios] = useState<ProfitScenario[]>(() =>
    localStoreAdapter.load('scenarios', INITIAL_SCENARIOS)
  );
  const [integrationConfig, setIntegrationConfig] = useState<IntegrationConfig>(() =>
    localStoreAdapter.load('integrationConfig', INITIAL_INTEGRATION_CONFIG)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    localStoreAdapter.save('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStoreAdapter.save('lang', lang);
  }, [lang]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translations[lang][key] ?? translations.uz[key],
    [lang]
  );

  // Persist domain changes
  useEffect(() => localStoreAdapter.save('currency', currency), [currency]);
  useEffect(() => localStoreAdapter.save('products', products), [products]);
  useEffect(() => localStoreAdapter.save('suppliers', suppliers), [suppliers]);
  useEffect(() => localStoreAdapter.save('offers', offers), [offers]);
  useEffect(() => localStoreAdapter.save('competitors', competitors), [competitors]);
  useEffect(() => localStoreAdapter.save('competitorPrices', competitorPrices), [competitorPrices]);
  useEffect(() => localStoreAdapter.save('alerts', alerts), [alerts]);
  useEffect(() => localStoreAdapter.save('alertRules', alertRules), [alertRules]);
  useEffect(() => localStoreAdapter.save('activity', activity), [activity]);
  useEffect(() => localStoreAdapter.save('scenarios', scenarios), [scenarios]);
  useEffect(() => localStoreAdapter.save('integrationConfig', integrationConfig), [integrationConfig]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (viewMode === 'dashboard') {
          setCommandPaletteOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((tItem) => tItem.id !== id));
  }, []);

  const pushActivity = useCallback((event: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    setActivity((prev) => [{ ...event, id: `act-${Date.now()}`, timestamp }, ...prev.slice(0, 24)]);
  }, []);

  const navigateTo = useCallback(
    (section: DashboardSection, opts?: { productId?: string }) => {
      setViewMode('dashboard');
      setActiveSection(section);
      if (opts?.productId !== undefined) {
        setSelectedProductId(opts.productId);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  // CRUD: Products
  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'history' | 'updatedAt'>) => {
      const id = `prod-${Date.now()}`;
      const today = new Date().toISOString().slice(0, 10);
      const history = Array.from({ length: 14 }, (_, idx) => {
        const d = new Date('2026-12-08T12:00:00Z');
        d.setDate(d.getDate() - (13 - idx));
        const variance = 1 + (13 - idx) * 0.004;
        return {
          date: d.toISOString().slice(0, 10),
          supplierAvg: Math.round(input.currentPurchasePrice * variance * 1.04),
          bestSupplier: Math.round(input.currentPurchasePrice * variance),
          competitorAvg: Math.round(input.sellingPrice * 1.03),
          yourSelling: input.sellingPrice,
        };
      });
      setProducts((prev) => [{ ...input, id, history, updatedAt: `${today}T12:00:00Z` }, ...prev]);
      pushActivity({
        category: 'supplier',
        title: lang === 'uz' ? `Yangi mahsulot qo'shildi: ${input.name}` : `New product added: ${input.name}`,
        detail: `SKU ${input.sku}`,
      });
      pushToast({
        title: lang === 'uz' ? "Mahsulot qo'shildi" : 'Product created',
        description: input.name,
        variant: 'success',
      });
    },
    [lang, pushActivity, pushToast]
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p))
      );
      pushToast({
        title: lang === 'uz' ? 'Mahsulot yangilandi' : 'Product updated',
        description: lang === 'uz' ? "Katalog o'zgarishlari saqlandi." : 'Catalog changes saved.',
        variant: 'success',
      });
    },
    [lang, pushToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const target = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setOffers((prev) => prev.filter((o) => o.productId !== id));
      setCompetitorPrices((prev) => prev.filter((cp) => cp.productId !== id));
      pushToast({
        title: lang === 'uz' ? "Mahsulot o'chirildi" : 'Product removed',
        description: target?.name,
        variant: 'info',
      });
    },
    [lang, products, pushToast]
  );

  // CRUD: Suppliers
  const addSupplier = useCallback(
    (input: Omit<Supplier, 'id'>) => {
      const id = `sup-${Date.now()}`;
      setSuppliers((prev) => [{ ...input, id }, ...prev]);
      pushActivity({
        category: 'supplier',
        title: lang === 'uz' ? `Yangi yetkazib beruvchi: ${input.name}` : `Supplier onboarded: ${input.name}`,
        detail: `${input.location} · MOQ ${input.minOrderQty}`,
      });
      pushToast({
        title: lang === 'uz' ? "Yetkazib beruvchi qo'shildi" : 'Supplier added',
        description: input.name,
        variant: 'success',
      });
    },
    [lang, pushActivity, pushToast]
  );

  const updateSupplier = useCallback(
    (id: string, patch: Partial<Supplier>) => {
      setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
      pushToast({
        title: lang === 'uz' ? 'Yetkazib beruvchi yangilandi' : 'Supplier updated',
        variant: 'success',
      });
    },
    [lang, pushToast]
  );

  const deleteSupplier = useCallback(
    (id: string) => {
      const target = suppliers.find((s) => s.id === id);
      setSuppliers((prev) => prev.filter((s) => s.id !== id));
      setOffers((prev) => prev.filter((o) => o.supplierId !== id));
      pushToast({
        title: lang === 'uz' ? "Yetkazib beruvchi o'chirildi" : 'Supplier removed',
        description: target?.name,
        variant: 'info',
      });
    },
    [lang, suppliers, pushToast]
  );

  const upsertOffer = useCallback(
    (input: Omit<SupplierOffer, 'id' | 'updatedAt' | 'previousUnitPrice'> & { id?: string }) => {
      const existing = offers.find(
        (o) => (input.id && o.id === input.id) || (o.productId === input.productId && o.supplierId === input.supplierId)
      );
      const prevPrice = existing ? existing.unitPrice : input.unitPrice;
      const now = new Date().toISOString();

      if (existing) {
        setOffers((prev) =>
          prev.map((o) =>
            o.id === existing.id ? { ...o, ...input, previousUnitPrice: prevPrice, updatedAt: now } : o
          )
        );
      } else {
        setOffers((prev) => [
          { ...input, id: `off-${Date.now()}`, previousUnitPrice: input.unitPrice, updatedAt: now },
          ...prev,
        ]);
      }

      const prod = products.find((p) => p.id === input.productId);
      const sup = suppliers.find((s) => s.id === input.supplierId);
      const pct = prevPrice > 0 ? ((input.unitPrice - prevPrice) / prevPrice) * 100 : 0;

      if (prod && sup) {
        pushActivity({
          category: 'supplier',
          title: lang === 'uz' ? `${sup.name} narxi yangilandi` : `${sup.name} quote updated`,
          detail: `${prod.name} — ${input.unitPrice.toLocaleString()} UZS`,
          delta: pct !== 0 ? Number(pct.toFixed(1)) : undefined,
        });

        if (pct <= -5) {
          setAlerts((prev) => [
            {
              id: `alt-${Date.now()}`,
              type: 'price_drop',
              title:
                lang === 'uz'
                  ? `${prod.name} narxi ${sup.name} omborida ${Math.abs(pct).toFixed(1)}% ga tushdi`
                  : `${prod.name} dropped ${Math.abs(pct).toFixed(1)}% at ${sup.name}`,
              description:
                lang === 'uz'
                  ? `Dona narxi ${prevPrice.toLocaleString()} UZS dan ${input.unitPrice.toLocaleString()} UZS ga pasaydi.`
                  : `Unit cost updated from ${prevPrice.toLocaleString()} UZS to ${input.unitPrice.toLocaleString()} UZS.`,
              productId: prod.id,
              supplierId: sup.id,
              percentChange: Number(pct.toFixed(1)),
              impactAmount: Math.round((prevPrice - input.unitPrice) * Math.max(10, prod.monthlyVolume / 2)),
              timestamp: lang === 'uz' ? 'Hozirgina' : 'Just now',
              read: false,
              severity: 'high',
            },
            ...prev,
          ]);
        }
      }

      pushToast({
        title: lang === 'uz' ? 'Narx taklifi saqlandi' : 'Supplier quote saved',
        description: prod && sup ? `${sup.name} · ${prod.name}` : undefined,
        variant: 'success',
      });
    },
    [lang, offers, products, suppliers, pushActivity, pushToast]
  );

  // Competitors
  const addCompetitor = useCallback(
    (input: Omit<Competitor, 'id' | 'lastUpdated'>) => {
      const id = `comp-${Date.now()}`;
      setCompetitors((prev) => [{ ...input, id, lastUpdated: new Date().toISOString() }, ...prev]);
      pushActivity({
        category: 'competitor',
        title: lang === 'uz' ? `Raqobatchi qo'shildi: ${input.name}` : `Competitor added: ${input.name}`,
        detail: `${input.website || input.channel}`,
      });
      pushToast({
        title: lang === 'uz' ? "Raqobatchi ro'yxatga olindi" : 'Competitor registered',
        description: input.name,
        variant: 'success',
      });
    },
    [lang, pushActivity, pushToast]
  );

  const deleteCompetitor = useCallback(
    (id: string) => {
      setCompetitors((prev) => prev.filter((c) => c.id !== id));
      setCompetitorPrices((prev) => prev.filter((cp) => cp.competitorId !== id));
      pushToast({
        title: lang === 'uz' ? "Raqobatchi o'chirildi" : 'Competitor removed',
        variant: 'info',
      });
    },
    [lang, pushToast]
  );

  const logCompetitorPrice = useCallback(
    (entry: { competitorId: string; productId: string; price: number; source: CompetitorPriceEntry['source'] }) => {
      const today = new Date().toISOString().slice(0, 10);
      const existing = competitorPrices.find(
        (cp) => cp.competitorId === entry.competitorId && cp.productId === entry.productId
      );
      const prevPrice = existing ? existing.price : entry.price;

      if (existing) {
        setCompetitorPrices((prev) =>
          prev.map((cp) =>
            cp.id === existing.id
              ? {
                  ...cp,
                  previousPrice: cp.price,
                  price: entry.price,
                  source: entry.source,
                  recordedAt: new Date().toISOString(),
                  history: [...cp.history.slice(-11), { date: today, price: entry.price }],
                }
              : cp
          )
        );
      } else {
        setCompetitorPrices((prev) => [
          {
            id: `cp-${Date.now()}`,
            competitorId: entry.competitorId,
            productId: entry.productId,
            price: entry.price,
            previousPrice: entry.price,
            recordedAt: new Date().toISOString(),
            source: entry.source,
            history: [{ date: today, price: entry.price }],
          },
          ...prev,
        ]);
      }

      const comp = competitors.find((c) => c.id === entry.competitorId);
      const prod = products.find((p) => p.id === entry.productId);
      const pct = prevPrice > 0 ? ((entry.price - prevPrice) / prevPrice) * 100 : 0;

      if (comp && prod) {
        pushActivity({
          category: 'competitor',
          title: lang === 'uz' ? `${comp.name} narxi qayd etildi` : `${comp.name} price logged`,
          detail: `${prod.name} — ${entry.price.toLocaleString()} UZS`,
          delta: pct !== 0 ? Number(pct.toFixed(1)) : undefined,
        });

        if (entry.price < prod.sellingPrice) {
          setAlerts((prev) => [
            {
              id: `alt-${Date.now()}`,
              type: 'competitor_change',
              title:
                lang === 'uz'
                  ? `${comp.name} sizdan arzon narx qo'ydi: ${prod.name}`
                  : `${comp.name} undercut your price on ${prod.name}`,
              description:
                lang === 'uz'
                  ? `Qayd etilgan narx: ${entry.price.toLocaleString()} UZS (sizning narxingiz: ${prod.sellingPrice.toLocaleString()} UZS).`
                  : `Logged at ${entry.price.toLocaleString()} UZS vs. your ${prod.sellingPrice.toLocaleString()} UZS selling price.`,
              productId: prod.id,
              competitorId: comp.id,
              percentChange: Number(pct.toFixed(1)),
              timestamp: lang === 'uz' ? 'Hozirgina' : 'Just now',
              read: false,
              severity: 'high',
            },
            ...prev,
          ]);
        }
      }

      pushToast({
        title: lang === 'uz' ? 'Raqobatchi narxi saqlandi' : 'Competitor price recorded',
        description: comp && prod ? `${comp.name} · ${prod.name}` : undefined,
        variant: 'success',
      });
    },
    [competitorPrices, competitors, lang, products, pushActivity, pushToast]
  );

  const bulkImportCompetitorPrices = useCallback(
    (rows: { competitorName: string; sku: string; price: number }[]) => {
      let imported = 0;
      let skipped = 0;
      const today = new Date().toISOString().slice(0, 10);

      setCompetitorPrices((prev) => {
        const next = [...prev];
        rows.forEach((row) => {
          const comp = competitors.find(
            (c) => c.name.toLowerCase() === row.competitorName.trim().toLowerCase()
          );
          const prod = products.find(
            (p) => p.sku.toLowerCase() === row.sku.trim().toLowerCase()
          );
          if (!comp || !prod || !Number.isFinite(row.price) || row.price <= 0) {
            skipped += 1;
            return;
          }
          imported += 1;
          const idx = next.findIndex((cp) => cp.competitorId === comp.id && cp.productId === prod.id);
          if (idx >= 0) {
            const existing = next[idx];
            next[idx] = {
              ...existing,
              previousPrice: existing.price,
              price: row.price,
              source: 'CSV Import',
              recordedAt: new Date().toISOString(),
              history: [...existing.history.slice(-11), { date: today, price: row.price }],
            };
          } else {
            next.unshift({
              id: `cp-csv-${Date.now()}-${imported}`,
              competitorId: comp.id,
              productId: prod.id,
              price: row.price,
              previousPrice: row.price,
              source: 'CSV Import',
              recordedAt: new Date().toISOString(),
              history: [{ date: today, price: row.price }],
            });
          }
        });
        return next;
      });

      if (imported > 0) {
        pushActivity({
          category: 'import',
          title: lang === 'uz' ? `CSV import qilindi (${imported} yozuv)` : `Competitor CSV imported (${imported} records)`,
          detail: skipped > 0 ? `${skipped} mos kelmagan qator o'tkazib yuborildi` : 'Barcha qatorlar muvaffaqiyatli yuklandi',
        });
        pushToast({
          title: lang === 'uz' ? 'CSV import yakunlandi' : 'CSV import complete',
          description: lang === 'uz' ? `${imported} ta narx yuklandi` : `Imported ${imported} price points`,
          variant: 'success',
        });
      } else {
        pushToast({
          title: lang === 'uz' ? 'Mos qatorlar topilmadi' : 'No matching rows imported',
          description:
            lang === 'uz'
              ? 'Raqobatchi nomi va mahsulot SKU katalog bilan mos kelishini tekshiring.'
              : 'Ensure competitor names and product SKUs match your workspace.',
          variant: 'warning',
        });
      }

      return { imported, skipped };
    },
    [competitors, lang, products, pushActivity, pushToast]
  );

  // Alerts
  const markAlertRead = useCallback((id: string, read = true) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read } : a)));
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
    pushToast({
      title: lang === 'uz' ? "Barcha bildirishnomalar o'qildi" : 'All notifications marked as read',
      variant: 'info',
    });
  }, [lang, pushToast]);

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const addAlertRule = useCallback(
    (rule: Omit<AlertRule, 'id' | 'createdAt'>) => {
      const newRule: AlertRule = {
        ...rule,
        id: `rule-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setAlertRules((prev) => [newRule, ...prev]);
      pushToast({
        title: lang === 'uz' ? 'Ogohlantirish qoidasi faollashtirildi' : 'Alert rule activated',
        description: rule.name,
        variant: 'success',
      });
    },
    [lang, pushToast]
  );

  const toggleAlertRule = useCallback((id: string) => {
    setAlertRules((prev) => prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
  }, []);

  const deleteAlertRule = useCallback(
    (id: string) => {
      setAlertRules((prev) => prev.filter((r) => r.id !== id));
      pushToast({
        title: lang === 'uz' ? "Qoida o'chirildi" : 'Alert rule deleted',
        variant: 'info',
      });
    },
    [lang, pushToast]
  );

  const triggerSampleAlert = useCallback(
    (ruleId: string) => {
      const rule = alertRules.find((r) => r.id === ruleId);
      if (!rule) return;
      const sampleProduct =
        rule.productId === 'all' ? products[0] : products.find((p) => p.id === rule.productId) ?? products[0];
      const newAlert: AlertNotification = {
        id: `alt-test-${Date.now()}`,
        type:
          rule.condition === 'price_drop_percent'
            ? 'price_drop'
            : rule.condition === 'price_exceeds_amount'
            ? 'price_increase'
            : rule.condition === 'competitor_price_change'
            ? 'competitor_change'
            : 'savings_opportunity',
        title: lang === 'uz' ? `[Sinov] ${rule.name}` : `[Rule Test] ${rule.name}`,
        description:
          lang === 'uz'
            ? `${sampleProduct?.name ?? 'Mahsulot'} bo'yicha sinov ogohlantirishi ishga tushdi (chegara: ${rule.threshold.toLocaleString()}).`
            : `Simulated trigger on ${sampleProduct?.name ?? 'catalog item'} (threshold: ${rule.threshold.toLocaleString()}).`,
        productId: sampleProduct?.id,
        impactAmount: 450000,
        timestamp: lang === 'uz' ? 'Hozirgina' : 'Just now',
        read: false,
        severity: 'high',
      };
      setAlerts((prev) => [newAlert, ...prev]);
      pushToast({
        title: lang === 'uz' ? 'Qoida ishga tushdi' : 'Alert rule fired',
        description: newAlert.title,
        variant: 'info',
      });
    },
    [alertRules, lang, products, pushToast]
  );

  const addScenario = useCallback(
    (scenario: Omit<ProfitScenario, 'id' | 'createdAt'>) => {
      setScenarios((prev) => [
        { ...scenario, id: `sc-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) },
        ...prev,
      ]);
      pushToast({
        title: lang === 'uz' ? 'Foyda ssenariysi saqlandi' : 'Profit scenario saved',
        description: scenario.label,
        variant: 'success',
      });
    },
    [lang, pushToast]
  );

  const deleteScenario = useCallback((id: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const updateIntegrationConfig = useCallback(
    (patch: Partial<IntegrationConfig>) => {
      setIntegrationConfig((prev) => ({ ...prev, ...patch }));
      pushToast({
        title: lang === 'uz' ? 'Sozlamalar saqlandi' : 'Configuration saved',
        variant: 'success',
      });
    },
    [lang, pushToast]
  );

  const resetDemoData = useCallback(() => {
    localStoreAdapter.clearAll();
    setProducts(INITIAL_PRODUCTS);
    setSuppliers(INITIAL_SUPPLIERS);
    setOffers(INITIAL_OFFERS);
    setCompetitors(INITIAL_COMPETITORS);
    setCompetitorPrices(INITIAL_COMPETITOR_PRICES);
    setAlerts(INITIAL_ALERTS);
    setAlertRules(INITIAL_ALERT_RULES);
    setActivity(INITIAL_ACTIVITY);
    setScenarios(INITIAL_SCENARIOS);
    setIntegrationConfig(INITIAL_INTEGRATION_CONFIG);
    pushToast({
      title: lang === 'uz' ? "Demo ma'lumotlar qayta tiklandi" : 'Demo workspace reset',
      variant: 'info',
    });
  }, [lang, pushToast]);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0],
    [workspaces, activeWorkspaceId]
  );

  const unreadAlertCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts]);

  const bestOfferByProduct = useMemo(() => {
    const map: Record<string, SupplierOffer & { supplierName: string }> = {};
    products.forEach((prod) => {
      const prodOffers = offers.filter((o) => o.productId === prod.id && o.inStock);
      if (prodOffers.length === 0) return;
      const sorted = [...prodOffers].sort((a, b) => a.unitPrice - b.unitPrice);
      const best = sorted[0];
      const sup = suppliers.find((s) => s.id === best.supplierId);
      map[prod.id] = { ...best, supplierName: sup?.name ?? 'Yetkazib beruvchi' };
    });
    return map;
  }, [products, offers, suppliers]);

  const totalPotentialSavings = useMemo(() => {
    return products.reduce((acc, prod) => {
      const prodOffers = offers.filter((o) => o.productId === prod.id && o.inStock);
      if (prodOffers.length < 2) return acc;
      const avgUnit = prodOffers.reduce((s, o) => s + o.unitPrice, 0) / prodOffers.length;
      const bestUnit = Math.min(...prodOffers.map((o) => o.unitPrice));
      const unitSpread = Math.max(0, avgUnit - bestUnit);
      return acc + Math.round(unitSpread * prod.monthlyVolume);
    }, 0);
  }, [products, offers]);

  const value: AppContextValue = {
    lang,
    setLang,
    t,
    theme,
    setTheme,
    toggleTheme,
    viewMode,
    setViewMode,
    activeSection,
    navigateTo,
    selectedProductId,
    setSelectedProductId,
    currency,
    setCurrency,
    dateRange,
    setDateRange,
    workspaces,
    activeWorkspace,
    setActiveWorkspaceId,
    commandPaletteOpen,
    setCommandPaletteOpen,
    products,
    suppliers,
    offers,
    competitors,
    competitorPrices,
    alerts,
    alertRules,
    activity,
    scenarios,
    integrationConfig,
    addProduct,
    updateProduct,
    deleteProduct,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    upsertOffer,
    addCompetitor,
    deleteCompetitor,
    logCompetitorPrice,
    bulkImportCompetitorPrices,
    markAlertRead,
    markAllAlertsRead,
    dismissAlert,
    addAlertRule,
    toggleAlertRule,
    deleteAlertRule,
    triggerSampleAlert,
    addScenario,
    deleteScenario,
    updateIntegrationConfig,
    resetDemoData,
    toasts,
    pushToast,
    dismissToast,
    unreadAlertCount,
    totalPotentialSavings,
    bestOfferByProduct,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
