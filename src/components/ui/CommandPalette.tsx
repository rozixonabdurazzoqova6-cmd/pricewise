import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Bot,
  Building2,
  Calculator,
  FileBarChart2,
  GitCompare,
  History,
  LayoutDashboard,
  Package,
  Search,
  Settings,
  Target,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardSection } from '../../types';
import { formatMoney } from '../../utils/format';
import { translateCategory } from '../../i18n/translations';

export const CommandPalette: React.FC = () => {
  const {
    lang,
    t,
    commandPaletteOpen,
    setCommandPaletteOpen,
    products,
    suppliers,
    competitors,
    navigateTo,
    currency,
  } = useApp();
  const [query, setQuery] = useState('');

  const navCommands: { id: DashboardSection; label: string; hint: string; icon: React.ReactNode }[] =
    useMemo(
      () => [
        { id: 'overview', label: t('nav_overview'), hint: lang === 'uz' ? 'KPI va umumiy bozor tahlili' : 'KPIs, market index, insights', icon: <LayoutDashboard size={15} /> },
        { id: 'comparison', label: t('nav_comparison'), hint: lang === 'uz' ? 'Yetkazib beruvchilar narxini solishtirish' : 'Compare supplier landed costs', icon: <GitCompare size={15} /> },
        { id: 'competitors', label: t('nav_competitors'), hint: lang === 'uz' ? 'Raqobatchi narxlarini kuzatish' : 'Monitor & log market pricing', icon: <Target size={15} /> },
        { id: 'products', label: t('nav_products'), hint: lang === 'uz' ? 'SKU, marja va qoldiqlar' : 'Manage SKUs, margins, stock', icon: <Package size={15} /> },
        { id: 'suppliers', label: t('nav_suppliers'), hint: lang === 'uz' ? 'Narxnomalar, MOQ va reyting' : 'Price lists, MOQs, ratings', icon: <Building2 size={15} /> },
        { id: 'history', label: t('nav_history'), hint: lang === 'uz' ? 'Tarixiy grafiklar va tebranish' : 'Historical curves & volatility', icon: <History size={15} /> },
        { id: 'alerts', label: t('nav_alerts'), hint: lang === 'uz' ? 'Bildirishnomalar va qoidalar' : 'Notification feed & rules', icon: <Bell size={15} /> },
        { id: 'advisor', label: t('nav_advisor'), hint: lang === 'uz' ? 'Aqlli xarid tavsiyalari' : 'Contextual purchasing intel', icon: <Bot size={15} /> },
        { id: 'calculator', label: t('nav_calculator'), hint: lang === 'uz' ? 'Foyda va zararsizlik hisobi' : 'Unit economics & break-even', icon: <Calculator size={15} /> },
        { id: 'reports', label: t('nav_reports'), hint: lang === 'uz' ? 'Hisobotlar va CSV eksport' : 'Executive metrics & CSV export', icon: <FileBarChart2 size={15} /> },
        { id: 'settings', label: t('nav_settings'), hint: lang === 'uz' ? 'Til, mavzu, valyuta, API' : 'Language, theme, currency, API', icon: <Settings size={15} /> },
      ],
      [lang, t]
    );

  const q = query.trim().toLowerCase();

  const matchedPages = useMemo(
    () => navCommands.filter((c) => !q || c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)),
    [navCommands, q]
  );

  const matchedProducts = useMemo(
    () =>
      products
        .filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
        .slice(0, 5),
    [products, q]
  );

  const matchedSuppliers = useMemo(
    () =>
      suppliers
        .filter((s) => !q || s.name.toLowerCase().includes(q) || s.location.toLowerCase().includes(q))
        .slice(0, 4),
    [suppliers, q]
  );

  const matchedCompetitors = useMemo(
    () => competitors.filter((c) => !q || c.name.toLowerCase().includes(q)).slice(0, 3),
    [competitors, q]
  );

  const close = () => {
    setCommandPaletteOpen(false);
    setQuery('');
  };

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.15 }}
            className="relative z-10 w-full max-w-xl rounded-xl bg-[#101622] border border-white/12 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search size={17} className="text-[#929BAD]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'uz'
                    ? "Mahsulot, SKU, yetkazib beruvchi, raqobatchi yoki bo'limni qidiring..."
                    : 'Search products, SKUs, suppliers, competitors, or jump to a page...'
                }
                className="w-full bg-transparent text-sm text-[#F5F7FA] placeholder:text-[#929BAD] focus:outline-none"
              />
              <kbd className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-mono text-[#929BAD] border border-white/10">
                ESC
              </kbd>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
              {matchedProducts.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#929BAD]">
                    {t('nav_products')}
                  </div>
                  {matchedProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        navigateTo('comparison', { productId: p.id });
                        close();
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-white/[0.05] transition-colors"
                    >
                      <div>
                        <p className="text-xs font-medium text-[#F5F7FA]">{p.name}</p>
                        <p className="text-[11px] text-[#929BAD]">
                          {p.sku} · {translateCategory(p.category, lang)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono text-[#20D6C7]">
                        {formatMoney(p.currentPurchasePrice, currency)}
                        <ArrowRight size={13} className="text-[#929BAD]" />
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {matchedSuppliers.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#929BAD]">
                    {t('nav_suppliers')}
                  </div>
                  {matchedSuppliers.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        navigateTo('suppliers');
                        close();
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-white/[0.05] transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <Building2 size={14} className="text-[#8B5CF6]" />
                        <div>
                          <p className="text-xs font-medium text-[#F5F7FA]">{s.name}</p>
                          <p className="text-[11px] text-[#929BAD]">{s.location}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-[#27D69B]">★ {s.reliabilityRating.toFixed(1)}</span>
                    </button>
                  ))}
                </div>
              )}

              {matchedCompetitors.length > 0 && q && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#929BAD]">
                    {t('nav_competitors')}
                  </div>
                  {matchedCompetitors.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        navigateTo('competitors');
                        close();
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-white/[0.05] transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <BarChart3 size={14} className="text-[#20D6C7]" />
                        <span className="text-xs font-medium text-[#F5F7FA]">{c.name}</span>
                      </div>
                      <span className="text-[11px] text-[#929BAD]">{c.website}</span>
                    </button>
                  ))}
                </div>
              )}

              {matchedPages.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#929BAD]">
                    {lang === 'uz' ? "Platforma bo'limlari" : 'Platform Modules'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {matchedPages.map((cmd) => (
                      <button
                        key={cmd.id}
                        type="button"
                        onClick={() => {
                          navigateTo(cmd.id);
                          close();
                        }}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left hover:bg-white/[0.05] transition-colors"
                      >
                        <span className="text-[#929BAD]">{cmd.icon}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#F5F7FA] truncate">{cmd.label}</p>
                          <p className="text-[10px] text-[#929BAD] truncate">{cmd.hint}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
