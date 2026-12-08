import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Building2,
  Clock,
  GitCompare,
  Package,
  Sparkles,
  Target,
  TrendingDown,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import {
  AnimatedCounter,
  Badge,
  ProductVisual,
  Sparkline,
} from '../../components/ui/Primitives';
import { calcPercentDelta, formatMoney, formatPercent, formatShortDate } from '../../utils/format';
import { translateSource } from '../../i18n/translations';

export const OverviewPage: React.FC = () => {
  const {
    lang,
    t,
    theme,
    products,
    suppliers,
    offers,
    competitors,
    competitorPrices,
    activity,
    currency,
    dateRange,
    totalPotentialSavings,
    bestOfferByProduct,
    navigateTo,
  } = useApp();

  const [chartProductId, setChartProductId] = useState<string>('index');

  const daysMap = { '7D': 7, '14D': 14, '30D': 30, '90D': 90 };
  const sliceCount = daysMap[dateRange];

  const priceChangesToday = useMemo(() => {
    const offerChanges = offers.filter((o) => o.unitPrice !== o.previousUnitPrice).length;
    const compChanges = competitorPrices.filter((cp) => cp.price !== cp.previousPrice).length;
    return offerChanges + compChanges;
  }, [offers, competitorPrices]);

  const marketChartData = useMemo(() => {
    if (products.length === 0) return [];
    if (chartProductId !== 'index') {
      const p = products.find((item) => item.id === chartProductId) ?? products[0];
      return p.history.slice(-sliceCount).map((pt) => ({
        date: formatShortDate(pt.date),
        bestSupplier: pt.bestSupplier,
        supplierAvg: pt.supplierAvg,
        competitorAvg: pt.competitorAvg,
      }));
    }

    const baseLen = products[0].history.length;
    const startIdx = Math.max(0, baseLen - sliceCount);
    const points = [];
    for (let i = startIdx; i < baseLen; i++) {
      let sumBest = 0;
      let sumAvg = 0;
      let sumComp = 0;
      let count = 0;
      let date = '';
      products.forEach((p) => {
        const pt = p.history[i];
        if (pt) {
          date = pt.date;
          sumBest += pt.bestSupplier;
          sumAvg += pt.supplierAvg;
          sumComp += pt.competitorAvg;
          count += 1;
        }
      });
      if (count > 0) {
        points.push({
          date: formatShortDate(date),
          bestSupplier: Math.round(sumBest / count),
          supplierAvg: Math.round(sumAvg / count),
          competitorAvg: Math.round(sumComp / count),
        });
      }
    }
    return points;
  }, [products, chartProductId, sliceCount]);

  const recentChanges = useMemo(() => {
    return offers
      .filter((o) => o.unitPrice !== o.previousUnitPrice)
      .map((o) => {
        const prod = products.find((p) => p.id === o.productId);
        const sup = suppliers.find((s) => s.id === o.supplierId);
        const pct = calcPercentDelta(o.unitPrice, o.previousUnitPrice);
        return {
          id: o.id,
          productId: o.productId,
          productName: prod?.name ?? 'Mahsulot',
          visualType: prod?.visualType ?? 'headphones',
          prev: o.previousUnitPrice,
          curr: o.unitPrice,
          pct,
          source: sup?.name ?? 'Yetkazib beruvchi',
        };
      })
      .sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))
      .slice(0, 6);
  }, [offers, products, suppliers]);

  const bestOpportunities = useMemo(() => {
    return products
      .map((prod) => {
        const prodOffers = offers.filter((o) => o.productId === prod.id && o.inStock);
        const best = bestOfferByProduct[prod.id];
        if (!best || prodOffers.length < 2) return null;
        const avgPrice = prodOffers.reduce((s, o) => s + o.unitPrice, 0) / prodOffers.length;
        const unitSavings = Math.max(0, Math.round(avgPrice - best.unitPrice));
        const monthlySavings = unitSavings * prod.monthlyVolume;
        return {
          product: prod,
          bestOffer: best,
          unitSavings,
          monthlySavings,
          discountPct: calcPercentDelta(best.unitPrice, avgPrice),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.unitSavings > 0)
      .sort((a, b) => b.monthlySavings - a.monthlySavings)
      .slice(0, 4);
  }, [products, offers, bestOfferByProduct]);

  const competitorMovers = useMemo(() => {
    return competitorPrices
      .map((cp) => {
        const comp = competitors.find((c) => c.id === cp.competitorId);
        const prod = products.find((p) => p.id === cp.productId);
        const pct = calcPercentDelta(cp.price, cp.previousPrice);
        const gapVsYours = prod ? cp.price - prod.sellingPrice : 0;
        return {
          id: cp.id,
          competitorName: comp?.name ?? 'Raqobatchi',
          productName: prod?.name ?? 'Mahsulot',
          productId: cp.productId,
          price: cp.price,
          previousPrice: cp.previousPrice,
          pct,
          gapVsYours,
          source: cp.source,
        };
      })
      .sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))
      .slice(0, 5);
  }, [competitorPrices, competitors, products]);

  const topOpportunity = bestOpportunities[0];

  const kpiCards = [
    {
      label: t('kpiProducts'),
      value: products.length,
      formatter: (n: number) => `${Math.round(n)}`,
      delta: t('kpiProductsDelta'),
      sub: t('kpiProductsSub'),
      spark: [6, 7, 7, 8, 8, 9, products.length],
      color: '#8B5CF6',
      icon: <Package size={15} />,
      action: () => navigateTo('products'),
    },
    {
      label: t('kpiSuppliers'),
      value: suppliers.length,
      formatter: (n: number) => `${Math.round(n)}`,
      delta: `${offers.length} ${lang === 'uz' ? 'ta faol taklif' : 'live quotes'}`,
      sub: t('kpiSuppliersSub'),
      spark: [4, 4, 5, 5, 6, 6, suppliers.length],
      color: '#20D6C7',
      icon: <Building2 size={15} />,
      action: () => navigateTo('suppliers'),
    },
    {
      label: t('kpiCompetitors'),
      value: competitors.length,
      formatter: (n: number) => `${Math.round(n)}`,
      delta: `${competitorPrices.length} ${lang === 'uz' ? 'ta narx yozuvi' : 'price logs'}`,
      sub: t('kpiCompetitorsSub'),
      spark: [2, 3, 3, 4, 4, 4, competitors.length],
      color: '#20D6C7',
      icon: <Target size={15} />,
      action: () => navigateTo('competitors'),
    },
    {
      label: t('kpiChanges'),
      value: priceChangesToday,
      formatter: (n: number) => `${Math.round(n)}`,
      delta: t('kpiChangesDelta'),
      sub: `${t('ovWindow')}: ${dateRange}`,
      spark: [9, 14, 11, 18, 15, 22, priceChangesToday],
      color: '#FF647C',
      icon: <TrendingDown size={15} />,
      action: () => navigateTo('alerts'),
    },
    {
      label: t('kpiSavings'),
      value: totalPotentialSavings,
      formatter: (n: number) => formatMoney(n, currency, true),
      delta: t('kpiSavingsDelta'),
      sub: t('kpiSavingsSub'),
      spark: [6.2, 6.9, 7.1, 7.8, 8.4, 9.1, 9.6],
      color: '#27D69B',
      icon: <Zap size={15} />,
      action: () => navigateTo('comparison'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
              {t('ovTag')}
            </span>
            <Badge variant="default">
              {dateRange} {t('ovWindow')}
            </Badge>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F7FA]">
            {t('ovTitle')}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigateTo('comparison')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#151E2B] px-3.5 py-2 text-xs font-medium text-[#F5F7FA] hover:border-white/25 transition-colors"
          >
            <GitCompare size={14} className="text-[#20D6C7]" />
            {t('compareOffers')}
          </button>
          <button
            type="button"
            onClick={() => navigateTo('advisor')}
            className="pw-btn-primary inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-3.5 py-2 text-xs font-semibold text-[#080B12] hover:opacity-95 transition-opacity"
          >
            <Sparkles size={14} />
            {t('askAiAdvisor')}
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {kpiCards.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={kpi.action}
            className="group text-left pw-panel rounded-xl p-4 hover:border-white/20 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#929BAD]">{kpi.label}</span>
              <span className="text-[#929BAD] group-hover:text-[#20D6C7] transition-colors">
                {kpi.icon}
              </span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-2">
              <div>
                <div className="font-mono text-2xl font-bold tracking-tight text-[#F5F7FA]">
                  <AnimatedCounter value={kpi.value} formatter={kpi.formatter} />
                </div>
                <div className="mt-1 text-[11px] font-medium text-[#27D69B]">{kpi.delta}</div>
              </div>
              <Sparkline data={kpi.spark} color={kpi.color} width={68} height={24} />
            </div>
            <div className="mt-2.5 border-t border-white/[0.06] pt-2 text-[10px] text-[#929BAD]">
              {kpi.sub}
            </div>
          </button>
        ))}
      </div>

      {/* Row 2: Market Overview + AI Insight */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 pw-panel rounded-xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
                {t('marketFluctuations')} ({dateRange})
              </h2>
              <p className="text-xs text-[#929BAD]">{t('marketFluctuationsSub')}</p>
            </div>
            <select
              value={chartProductId}
              onChange={(e) => setChartProductId(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#151E2B] px-3 py-1.5 text-xs text-[#F5F7FA] focus:border-[#8B5CF6] focus:outline-none"
            >
              <option value="index">{t('allCatalogIndex')}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#929BAD] mb-3">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#20D6C7]" /> {t('bestSupplier')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" /> {t('marketAvg')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#FF647C]" /> {t('competitorRetail')}
            </span>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={marketChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="ovBest" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#20D6C7" stopOpacity={0.26} />
                    <stop offset="100%" stopColor="#20D6C7" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ovAvg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.07)'}
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={28}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={62}
                  tickFormatter={(v) => formatMoney(v, currency, true).replace(' UZS', '')}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#151E2B' : '#FFFFFF',
                    border: theme === 'dark' ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(15,23,42,0.12)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, key: string) => [
                    formatMoney(value, currency),
                    key === 'bestSupplier'
                      ? t('bestSupplier')
                      : key === 'supplierAvg'
                      ? t('marketAvg')
                      : t('competitorRetail'),
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="competitorAvg"
                  stroke="#FF647C"
                  strokeWidth={1.6}
                  strokeDasharray="4 4"
                  fill="none"
                />
                <Area
                  type="monotone"
                  dataKey="supplierAvg"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fill="url(#ovAvg)"
                />
                <Area
                  type="monotone"
                  dataKey="bestSupplier"
                  stroke="#20D6C7"
                  strokeWidth={2.4}
                  fill="url(#ovBest)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Market Insight */}
        <div className="xl:col-span-4 rounded-xl border border-[#8B5CF6]/30 bg-gradient-to-b from-[#151E2B] to-[#101622] p-5 sm:p-6 flex flex-col justify-between shadow-pw-card">
          <div>
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/35 text-[#C4B5FD]">
                  <Bot size={16} />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-[#F5F7FA]">{t('aiMarketInsight')}</h2>
                  <span className="text-[10px] font-mono text-[#929BAD]">{t('demoEngineTag')}</span>
                </div>
              </div>
              <Badge variant="cyan">{t('actionable')}</Badge>
            </div>

            {topOpportunity ? (
              <div className="mt-5 space-y-4">
                <p className="text-sm leading-relaxed text-[#F5F7FA]/90">
                  {lang === 'uz' ? (
                    <>
                      <span className="font-semibold text-[#20D6C7]">
                        {topOpportunity.bestOffer.supplierName}
                      </span>{' '}
                      hozirgi vaqtda{' '}
                      <span className="font-semibold text-[#F5F7FA]">{topOpportunity.product.name}</span>{' '}
                      uchun eng foydali narxni taklif qilmoqda:{' '}
                      <span className="font-mono text-[#27D69B]">
                        {formatMoney(topOpportunity.bestOffer.unitPrice, currency)}
                      </span>{' '}
                      / dona (bozor o‘rtachasidan {formatPercent(topOpportunity.discountPct)} arzon).
                    </>
                  ) : (
                    <>
                      <span className="font-semibold text-[#20D6C7]">
                        {topOpportunity.bestOffer.supplierName}
                      </span>{' '}
                      currently delivers the strongest spread on{' '}
                      <span className="font-semibold text-[#F5F7FA]">{topOpportunity.product.name}</span> at{' '}
                      <span className="font-mono text-[#27D69B]">
                        {formatMoney(topOpportunity.bestOffer.unitPrice, currency)}
                      </span>{' '}
                      per unit ({formatPercent(topOpportunity.discountPct)} below market average).
                    </>
                  )}
                </p>

                <div className="grid grid-cols-2 gap-3 rounded-lg bg-[#080B12]/70 border border-white/[0.07] p-3.5">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#929BAD]">
                      {t('unitSavings')}
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold text-[#27D69B]">
                      {formatMoney(topOpportunity.unitSavings, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#929BAD]">
                      {t('estMonthlyGain')}
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold text-[#F5F7FA]">
                      {formatMoney(topOpportunity.monthlySavings, currency, true)}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] p-3 text-xs text-[#929BAD]">
                  <span className="font-semibold text-[#F5F7FA]">
                    {lang === 'uz' ? 'Raqobatchi nazorati:' : 'Competitor Watch:'}
                  </span>{' '}
                  {lang === 'uz'
                    ? 'TechnoMart Savdo quloqchin narxini 7.4% ga tushirdi. SilkRoad ulgurji chegirmasini band qilish chakana narxni tenglashtirganda ham 35%+ marjani saqlab qoladi.'
                    : 'TechnoMart reduced headphones pricing by 7.4%. Locking SilkRoad wholesale pricing preserves 35%+ margin even if you match retail.'}
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigateTo('advisor')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors"
            >
              {t('openAiAdvisor')}
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('calculator')}
              className="rounded-lg border border-white/12 bg-[#080B12]/60 hover:bg-white/[0.06] px-3 py-2.5 text-xs font-medium text-[#F5F7FA] transition-colors"
            >
              {t('modelProfit')}
            </button>
          </div>
        </div>
      </div>

      {/* Row 3: Recent Price Changes + Best Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 pw-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
                {t('recentPriceChanges')}
              </h2>
              <p className="text-xs text-[#929BAD]">{t('recentPriceChangesSub')}</p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('history')}
              className="text-xs font-medium text-[#20D6C7] hover:underline"
            >
              {t('viewHistory')}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] text-[10px] uppercase tracking-wider text-[#929BAD]">
                  <th className="pb-2.5 font-semibold">{t('colProduct')}</th>
                  <th className="pb-2.5 font-semibold">{t('colSource')}</th>
                  <th className="pb-2.5 font-semibold text-right">{t('colPrev')}</th>
                  <th className="pb-2.5 font-semibold text-right">{t('colCurr')}</th>
                  <th className="pb-2.5 font-semibold text-right">{t('colDelta')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {recentChanges.map((row) => {
                  const isDrop = row.pct < 0;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => navigateTo('comparison', { productId: row.productId })}
                      className="cursor-pointer hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <ProductVisual type={row.visualType} size="sm" />
                          <span className="font-medium text-[#F5F7FA] truncate max-w-[180px]">
                            {row.productName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-[#929BAD] whitespace-nowrap">{row.source}</td>
                      <td className="py-3 pr-3 text-right font-mono text-[#929BAD] whitespace-nowrap">
                        {formatMoney(row.prev, currency)}
                      </td>
                      <td className="py-3 pr-3 text-right font-mono font-semibold text-[#F5F7FA] whitespace-nowrap">
                        {formatMoney(row.curr, currency)}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <Badge variant={isDrop ? 'positive' : 'negative'}>
                          {isDrop ? <ArrowDownRight size={11} /> : <ArrowUpRight size={11} />}
                          {formatPercent(row.pct)}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 pw-panel rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
                {t('bestOpportunities')}
              </h2>
              <p className="text-xs text-[#929BAD]">{t('bestOpportunitiesSub')}</p>
            </div>
            <Badge variant="positive">{t('bestDeals')}</Badge>
          </div>

          <div className="space-y-3 flex-1">
            {bestOpportunities.map((op) => (
              <div
                key={op.product.id}
                className="rounded-lg bg-[#151E2B]/80 border border-white/[0.07] hover:border-[#20D6C7]/40 p-3.5 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F5F7FA] truncate">
                      {op.product.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#20D6C7] font-medium">
                      {op.bestOffer.supplierName} · MOQ {op.bestOffer.minOrderQty}
                    </p>
                  </div>
                  <Badge variant="positive">{formatPercent(op.discountPct)}</Badge>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#F5F7FA]">
                    {formatMoney(op.bestOffer.unitPrice, currency)}
                    <span className="text-[10px] font-normal text-[#929BAD]">{t('perUnit')}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => navigateTo('comparison', { productId: op.product.id })}
                    className="text-[11px] font-medium text-[#929BAD] hover:text-[#F5F7FA] inline-flex items-center gap-1"
                  >
                    {t('saveMonthly')} {formatMoney(op.monthlySavings, currency, true)}
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Competitor Activity + Market Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 pw-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
                {t('competitorActivity')}
              </h2>
              <p className="text-xs text-[#929BAD]">{t('competitorActivitySub')}</p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('competitors')}
              className="text-xs font-medium text-[#20D6C7] hover:underline"
            >
              {t('competitorDesk')}
            </button>
          </div>

          <div className="space-y-2.5">
            {competitorMovers.map((cm) => {
              const undercutting = cm.gapVsYours < 0;
              return (
                <div
                  key={cm.id}
                  onClick={() => navigateTo('competitors', { productId: cm.productId })}
                  className="cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-[#151E2B]/60 border border-white/[0.06] hover:border-white/15 px-3.5 py-3 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#F5F7FA]">
                        {cm.competitorName}
                      </span>
                      <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-[#929BAD]">
                        {translateSource(cm.source, lang)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#929BAD] truncate">{cm.productName}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-mono text-xs font-bold text-[#F5F7FA]">
                        {formatMoney(cm.price, currency)}
                      </div>
                      <div
                        className={`text-[10px] font-mono ${
                          undercutting ? 'text-[#FF647C]' : 'text-[#27D69B]'
                        }`}
                      >
                        {undercutting ? t('undercutsBy') : '+'}
                        {formatMoney(Math.abs(cm.gapVsYours), currency)}
                      </div>
                    </div>
                    <Badge variant={cm.pct < 0 ? 'negative' : cm.pct > 0 ? 'positive' : 'default'}>
                      {formatPercent(cm.pct)}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 pw-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
                {t('marketTimeline')}
              </h2>
              <p className="text-xs text-[#929BAD]">{t('marketTimelineSub')}</p>
            </div>
            <Clock size={15} className="text-[#929BAD]" />
          </div>

          <div className="relative pl-5 space-y-4 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-white/10">
            {activity.slice(0, 6).map((ev) => {
              const dotColor =
                ev.category === 'supplier'
                  ? 'bg-[#20D6C7]'
                  : ev.category === 'competitor'
                  ? 'bg-[#FF647C]'
                  : ev.category === 'alert'
                  ? 'bg-[#27D69B]'
                  : 'bg-[#8B5CF6]';
              return (
                <div key={ev.id} className="relative">
                  <span
                    className={`absolute -left-[18px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#101622] ${dotColor}`}
                  />
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium text-[#F5F7FA]">{ev.title}</p>
                    <span className="font-mono text-[10px] text-[#929BAD] shrink-0">
                      {ev.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#929BAD]">{ev.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
