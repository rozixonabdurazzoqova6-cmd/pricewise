import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  Award,
  Calculator,
  CheckCircle2,
  Package,
  Search,
  Truck,
  AlertCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { Badge, EmptyState, ProductVisual } from '../../components/ui/Primitives';
import { ProductCategory } from '../../types';
import { calcPercentDelta, formatMoney, formatPercent } from '../../utils/format';
import { translateCategory, translateSource } from '../../i18n/translations';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Audio & Wearables',
  'Computing & Peripherals',
  'Power & Charging',
  'Smart Home',
  'Office Equipment',
];

export const PriceComparisonPage: React.FC = () => {
  const {
    lang,
    t,
    theme,
    products,
    suppliers,
    offers,
    currency,
    selectedProductId,
    setSelectedProductId,
    navigateTo,
  } = useApp();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [supplierFilter, setSupplierFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'totalCost' | 'unitPrice' | 'leadTime' | 'moq'>('totalCost');
  const [orderQty, setOrderQty] = useState<number>(20);
  const [activeProductId, setActiveProductId] = useState<string>(
    selectedProductId || products[0]?.id || ''
  );

  useEffect(() => {
    if (selectedProductId) setActiveProductId(selectedProductId);
  }, [selectedProductId]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchCat = category === 'All' || p.category === category;
      const matchSup =
        supplierFilter === 'all' ||
        offers.some((o) => o.productId === p.id && o.supplierId === supplierFilter);
      return matchSearch && matchCat && matchSup;
    });
  }, [products, search, category, supplierFilter, offers]);

  const activeProduct = useMemo(
    () => filteredProducts.find((p) => p.id === activeProductId) ?? filteredProducts[0] ?? products[0],
    [filteredProducts, activeProductId, products]
  );

  const comparisonRows = useMemo(() => {
    if (!activeProduct) return [];
    const safeQty = Math.max(1, orderQty);

    const rows = offers
      .filter(
        (o) =>
          o.productId === activeProduct.id &&
          (supplierFilter === 'all' || o.supplierId === supplierFilter)
      )
      .map((offer) => {
        const sup = suppliers.find((s) => s.id === offer.supplierId);
        const subtotal = offer.unitPrice * safeQty;
        const totalCost = subtotal + offer.deliveryCost;
        const effectiveUnitCost = Math.round(totalCost / safeQty);
        const deltaPct = calcPercentDelta(offer.unitPrice, offer.previousUnitPrice);
        const moqMet = safeQty >= offer.minOrderQty;
        const grossMarginPct =
          activeProduct.sellingPrice > 0
            ? ((activeProduct.sellingPrice - effectiveUnitCost) / activeProduct.sellingPrice) * 100
            : 0;

        return {
          ...offer,
          supplierName: sup?.name ?? 'Yetkazib beruvchi',
          reliability: sup?.reliabilityRating ?? 4.5,
          subtotal,
          totalCost,
          effectiveUnitCost,
          deltaPct,
          moqMet,
          grossMarginPct,
        };
      });

    const sorted = [...rows].sort((a, b) => {
      if (sortBy === 'unitPrice') return a.unitPrice - b.unitPrice;
      if (sortBy === 'leadTime') return a.leadTimeDays - b.leadTimeDays;
      if (sortBy === 'moq') return a.minOrderQty - b.minOrderQty;
      return a.totalCost - b.totalCost;
    });

    const minTotal = sorted.length > 0 ? Math.min(...sorted.filter((r) => r.inStock).map((r) => r.totalCost)) : 0;
    const avgTotal =
      sorted.length > 0 ? sorted.reduce((acc, r) => acc + r.totalCost, 0) / sorted.length : 0;

    return sorted.map((r) => ({
      ...r,
      isBestDeal: r.inStock && r.totalCost === minTotal,
      savingsVsAvg: Math.max(0, Math.round(avgTotal - r.totalCost)),
    }));
  }, [activeProduct, offers, suppliers, orderQty, supplierFilter, sortBy]);

  const bestRow = comparisonRows.find((r) => r.isBestDeal) ?? comparisonRows[0];

  const chartData = comparisonRows.map((r) => ({
    name: r.supplierName.split(' ')[0],
    totalCost: r.totalCost,
    isBest: r.isBestDeal,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
            {t('compTag')}
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t('compTitle')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('compSub')}</p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#101622] px-4 py-2.5">
          <div className="text-right">
            <label htmlFor="order-qty" className="block text-[10px] uppercase tracking-wider text-[#929BAD]">
              {t('purchaseQty')}
            </label>
            <span className="text-[11px] text-[#20D6C7]">{t('liveLandedCalc')}</span>
          </div>
          <input
            id="order-qty"
            type="number"
            min={1}
            max={5000}
            value={orderQty}
            onChange={(e) => setOrderQty(Math.max(1, Number(e.target.value) || 1))}
            className="w-20 rounded-lg border border-white/12 bg-[#151E2B] px-2.5 py-1.5 text-center font-mono text-sm font-bold text-[#F5F7FA] focus:border-[#20D6C7] focus:outline-none"
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="pw-panel rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929BAD]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchProdSku')}
            className="w-full rounded-lg border border-white/10 bg-[#151E2B] pl-9 pr-3 py-2 text-xs text-[#F5F7FA] placeholder:text-[#929BAD] focus:border-[#8B5CF6] focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as 'All' | ProductCategory)}
          className="rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t('colCategory')}: {translateCategory(c, lang)}
            </option>
          ))}
        </select>

        <select
          value={supplierFilter}
          onChange={(e) => setSupplierFilter(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
        >
          <option value="all">
            {t('allSuppliers')} ({suppliers.length})
          </option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <ArrowUpDown size={14} className="text-[#929BAD] shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
          >
            <option value="totalCost">{t('sortTotalCost')}</option>
            <option value="unitPrice">{t('sortUnitPrice')}</option>
            <option value="leadTime">{t('sortLeadTime')}</option>
            <option value="moq">{t('sortMoq')}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 pw-panel rounded-xl p-4 space-y-2 max-h-[680px] overflow-y-auto">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-white/[0.07]">
            <span className="text-xs font-semibold text-[#F5F7FA]">
              {t('selectProduct')} ({filteredProducts.length})
            </span>
            <span className="text-[10px] font-mono text-[#929BAD]">{t('skuCatalog')}</span>
          </div>

          {filteredProducts.length === 0 ? (
            <EmptyState
              icon={<Package size={18} />}
              title={lang === 'uz' ? 'Mos mahsulot topilmadi' : 'No matching products'}
              description={
                lang === 'uz'
                  ? "Kategoriya yoki yetkazib beruvchi filtrini o'zgartirib ko'ring."
                  : 'Try adjusting your category or supplier filter.'
              }
            />
          ) : (
            filteredProducts.map((prod) => {
              const prodOffers = offers.filter((o) => o.productId === prod.id);
              const bestUnit = prodOffers.length
                ? Math.min(...prodOffers.map((o) => o.unitPrice))
                : prod.currentPurchasePrice;
              const isSelected = activeProduct?.id === prod.id;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => {
                    setActiveProductId(prod.id);
                    setSelectedProductId(prod.id);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-all border ${
                    isSelected
                      ? 'bg-[#151E2B] border-[#20D6C7]/45 shadow-sm'
                      : 'bg-transparent border-transparent hover:bg-white/[0.04]'
                  }`}
                >
                  <ProductVisual type={prod.visualType} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#F5F7FA] truncate">{prod.name}</p>
                    <p className="text-[11px] text-[#929BAD]">
                      {prod.sku} · {prodOffers.length} {lang === 'uz' ? 'taklif' : 'suppliers'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-[#20D6C7]">
                      {formatMoney(bestUnit, currency, true)}
                    </div>
                    <div className="text-[10px] text-[#929BAD]">{t('lowest')}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-8 space-y-5">
          {activeProduct && (
            <>
              <div className="pw-panel rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <ProductVisual type={activeProduct.visualType} size="lg" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
                        {activeProduct.name}
                      </h2>
                      <Badge variant="default">{translateCategory(activeProduct.category, lang)}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#929BAD]">
                      SKU <span className="font-mono text-[#F5F7FA]">{activeProduct.sku}</span> ·{' '}
                      {t('yourRetailPrice')}:{' '}
                      <span className="font-mono text-[#F5F7FA]">
                        {formatMoney(activeProduct.sellingPrice, currency)}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigateTo('calculator', { productId: activeProduct.id })}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white transition-colors shrink-0"
                >
                  <Calculator size={14} />
                  {t('openInCalc')}
                </button>
              </div>

              {bestRow && (
                <div className="pw-best-deal rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#20D6C7]/20 text-[#20D6C7]">
                      <Award size={20} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="cyan">{t('bestDealBanner')}</Badge>
                        {!bestRow.moqMet && (
                          <Badge variant="warning">
                            {t('belowMoq')} ({bestRow.minOrderQty})
                          </Badge>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-bold text-[#F5F7FA]">
                        {bestRow.supplierName} — {formatMoney(bestRow.totalCost, currency)} ({orderQty}{' '}
                        {t('units')})
                      </h3>
                      <p className="mt-0.5 text-xs text-[#929BAD]">
                        {lang === 'uz'
                          ? `Yakuniy dona tannarxi ${formatMoney(bestRow.effectiveUnitCost, currency)} (yetkazish ${formatMoney(bestRow.deliveryCost, currency)} bilan) · Taxminiy marja `
                          : `Effective landed cost ${formatMoney(bestRow.effectiveUnitCost, currency)}/unit (includes ${formatMoney(bestRow.deliveryCost, currency)} delivery) · Gross Margin `}
                        <span className="font-mono font-semibold text-[#27D69B]">
                          {bestRow.grossMarginPct.toFixed(1)}%
                        </span>
                      </p>
                    </div>
                  </div>
                  {bestRow.savingsVsAvg > 0 && (
                    <div className="text-left sm:text-right shrink-0">
                      <div className="text-[10px] uppercase tracking-wider text-[#929BAD]">
                        {t('savingsVsAvg')}
                      </div>
                      <div className="font-mono text-lg font-bold text-[#27D69B]">
                        +{formatMoney(bestRow.savingsVsAvg, currency)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="pw-panel rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] bg-[#0D131F] text-[10px] uppercase tracking-wider text-[#929BAD]">
                        <th className="px-4 py-3 font-semibold">{t('colSupplier')}</th>
                        <th className="px-4 py-3 font-semibold text-right">{t('colUnitPrice')}</th>
                        <th className="px-4 py-3 font-semibold text-right">{t('colDelivery')}</th>
                        <th className="px-4 py-3 font-semibold text-center">MOQ</th>
                        <th className="px-4 py-3 font-semibold text-right">
                          {t('colTotal')} ({orderQty})
                        </th>
                        <th className="px-4 py-3 font-semibold text-right">{t('colEstMargin')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {comparisonRows.map((row) => (
                        <tr
                          key={row.id}
                          className={`transition-colors ${
                            row.isBestDeal ? 'bg-[#20D6C7]/[0.06]' : 'hover:bg-white/[0.025]'
                          }`}
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[#F5F7FA]">
                                {row.supplierName}
                              </span>
                              {row.isBestDeal && <Badge variant="cyan">{t('bestDeal')}</Badge>}
                              {!row.inStock && <Badge variant="negative">{t('outOfStock')}</Badge>}
                            </div>
                            <div className="mt-1 flex items-center gap-2.5 text-[11px] text-[#929BAD]">
                              <span className="inline-flex items-center gap-1">
                                <Truck size={11} /> {row.leadTimeDays} {t('deliveryShort')}
                              </span>
                              <span>★ {row.reliability.toFixed(1)}</span>
                              <span className="text-[10px] opacity-75">
                                {translateSource(row.source, lang)}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="font-mono font-semibold text-[#F5F7FA]">
                              {formatMoney(row.unitPrice, currency)}
                            </div>
                            <div
                              className={`inline-flex items-center text-[10px] font-mono ${
                                row.deltaPct < 0
                                  ? 'text-[#27D69B]'
                                  : row.deltaPct > 0
                                  ? 'text-[#FF647C]'
                                  : 'text-[#929BAD]'
                              }`}
                            >
                              {row.deltaPct < 0 && <ArrowDownRight size={10} />}
                              {row.deltaPct > 0 && <ArrowUpRight size={10} />}
                              {formatPercent(row.deltaPct)}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-[#929BAD] whitespace-nowrap">
                            {formatMoney(row.deliveryCost, currency)}
                          </td>
                          <td className="px-4 py-3.5 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 font-mono text-xs ${
                                row.moqMet ? 'text-[#27D69B]' : 'text-amber-500'
                              }`}
                            >
                              {row.moqMet ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                              {row.minOrderQty}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="font-mono text-sm font-bold text-[#F5F7FA]">
                              {formatMoney(row.totalCost, currency)}
                            </div>
                            <div className="font-mono text-[10px] text-[#929BAD]">
                              {formatMoney(row.effectiveUnitCost, currency)} {t('landed')}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <span className="font-mono font-semibold text-[#27D69B]">
                              {row.grossMarginPct.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {chartData.length > 0 && (
                <div className="pw-panel rounded-xl p-5">
                  <h3 className="font-display text-sm font-semibold text-[#F5F7FA] mb-1">
                    {t('totalLandedBreakdown')} ({orderQty} {t('units')})
                  </h3>
                  <p className="text-xs text-[#929BAD] mb-4">{t('totalLandedSub')}</p>
                  <div className="h-[210px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 6, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid
                          stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.07)'}
                          vertical={false}
                        />
                        <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis
                          stroke="#64748B"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          width={64}
                          tickFormatter={(v) => formatMoney(v, currency, true).replace(' UZS', '')}
                        />
                        <Tooltip
                          cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.04)' }}
                          contentStyle={{
                            backgroundColor: theme === 'dark' ? '#151E2B' : '#FFFFFF',
                            border: theme === 'dark' ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(15,23,42,0.12)',
                            borderRadius: '10px',
                            fontSize: '12px',
                          }}
                          formatter={(val: number) => [formatMoney(val, currency), t('colTotal')]}
                        />
                        <Bar dataKey="totalCost" radius={[6, 6, 0, 0]} maxBarSize={48}>
                          {chartData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.isBest ? '#20D6C7' : '#8B5CF6'} fillOpacity={entry.isBest ? 0.95 : 0.7} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
