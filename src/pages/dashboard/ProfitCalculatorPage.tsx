import React, { useEffect, useMemo, useState } from 'react';
import { BookmarkPlus, Calculator, RotateCcw, Trash2 } from 'lucide-react';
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
import { AnimatedCounter, Badge } from '../../components/ui/Primitives';
import { formatMoney } from '../../utils/format';

export const ProfitCalculatorPage: React.FC = () => {
  const {
    lang,
    t,
    theme,
    products,
    bestOfferByProduct,
    currency,
    selectedProductId,
    scenarios,
    addScenario,
    deleteScenario,
  } = useApp();

  const [loadedProductId, setLoadedProductId] = useState<string>(
    selectedProductId || products[0]?.id || ''
  );
  const [label, setLabel] = useState('Q4 Partiya Hisobi');
  const [purchasePrice, setPurchasePrice] = useState<number>(418000);
  const [deliveryCost, setDeliveryCost] = useState<number>(90000);
  const [additionalExpenses, setAdditionalExpenses] = useState<number>(350000);
  const [sellingPrice, setSellingPrice] = useState<number>(649000);
  const [quantity, setQuantity] = useState<number>(50);

  const loadFromProduct = (prodId: string) => {
    setLoadedProductId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (!prod) return;
    const best = bestOfferByProduct[prod.id];
    setPurchasePrice(best?.unitPrice ?? prod.currentPurchasePrice);
    setDeliveryCost(best?.deliveryCost ?? 85000);
    setAdditionalExpenses(Math.round(prod.sellingPrice * 0.05 * Math.max(10, best?.minOrderQty ?? 20)));
    setSellingPrice(prod.sellingPrice);
    setQuantity(Math.max(20, best?.minOrderQty ?? 20));
    setLabel(`${prod.name.split(' ').slice(0, 2).join(' ')} (${best?.supplierName.split(' ')[0] ?? 'Eng arzon'})`);
  };

  useEffect(() => {
    if (selectedProductId) loadFromProduct(selectedProductId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProductId]);

  const metrics = useMemo(() => {
    const qty = Math.max(1, quantity);
    const goodsCost = purchasePrice * qty;
    const totalInvestment = goodsCost + deliveryCost + additionalExpenses;
    const totalRevenue = sellingPrice * qty;
    const netProfit = totalRevenue - totalInvestment;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const roi = totalInvestment > 0 ? (netProfit / totalInvestment) * 100 : 0;
    const breakEvenSellingPrice = totalInvestment / qty;
    const unitContribution = sellingPrice - purchasePrice;
    const breakEvenUnits =
      unitContribution > 0 ? Math.ceil((deliveryCost + additionalExpenses) / unitContribution) : null;

    return {
      goodsCost,
      totalInvestment,
      totalRevenue,
      netProfit,
      profitMargin,
      roi,
      breakEvenSellingPrice,
      breakEvenUnits,
    };
  }, [purchasePrice, deliveryCost, additionalExpenses, sellingPrice, quantity]);

  const sensitivityData = useMemo(() => {
    return [-15, -10, -5, 0, 5, 10, 15].map((pct) => {
      const sp = Math.round((sellingPrice * (1 + pct / 100)) / 1000) * 1000;
      const rev = sp * Math.max(1, quantity);
      return {
        label: `${pct > 0 ? '+' : ''}${pct}%`,
        netProfit: rev - metrics.totalInvestment,
      };
    });
  }, [sellingPrice, quantity, metrics.totalInvestment]);

  const costShare =
    metrics.totalRevenue > 0 ? Math.min(100, (metrics.goodsCost / metrics.totalRevenue) * 100) : 0;
  const overheadShare =
    metrics.totalRevenue > 0
      ? Math.min(100 - costShare, ((deliveryCost + additionalExpenses) / metrics.totalRevenue) * 100)
      : 0;
  const profitShare = Math.max(0, 100 - costShare - overheadShare);

  const handleSaveScenario = () => {
    const prod = products.find((p) => p.id === loadedProductId);
    addScenario({
      label: label.trim() || 'Foyda Ssenariysi',
      productName: prod?.name ?? 'Mahsulot',
      purchasePrice,
      deliveryCost,
      additionalExpenses,
      sellingPrice,
      quantity,
      netProfit: metrics.netProfit,
      marginPercent: Number(metrics.profitMargin.toFixed(1)),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
            {t('calcTag')}
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t('calcTitle')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('calcSub')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={loadedProductId}
            onChange={(e) => loadFromProduct(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                SKU: {p.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleSaveScenario}
            className="pw-btn-primary inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-4 py-2 text-xs font-semibold text-[#080B12]"
          >
            <BookmarkPlus size={14} />
            {t('saveScenario')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 pw-panel rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator size={16} className="text-[#8B5CF6]" />
              <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
                {t('inputsTitle')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => loadFromProduct(loadedProductId || products[0]?.id || '')}
              className="inline-flex items-center gap-1 text-[11px] text-[#929BAD] hover:text-white"
            >
              <RotateCcw size={12} /> {t('reset')}
            </button>
          </div>

          <div>
            <label className="block text-xs text-[#929BAD] mb-1">{t('scenarioName')}</label>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{t('purchasePriceUnit')}</label>
              <input
                type="number"
                min={0}
                step={1000}
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{t('sellingPriceUnit')}</label>
              <input
                type="number"
                min={0}
                step={1000}
                value={sellingPrice}
                onChange={(e) => setSellingPrice(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#20D6C7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{t('totalDeliveryCost')}</label>
              <input
                type="number"
                min={0}
                step={5000}
                value={deliveryCost}
                onChange={(e) => setDeliveryCost(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{t('additionalExpenses')}</label>
              <input
                type="number"
                min={0}
                step={10000}
                value={additionalExpenses}
                onChange={(e) => setAdditionalExpenses(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#929BAD]">{t('productQuantity')}</span>
              <span className="font-mono font-bold text-[#F5F7FA]">
                {quantity} {t('units')}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={300}
              value={Math.min(300, quantity)}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full accent-[#20D6C7]"
            />
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
            />
          </div>

          <div className="rounded-lg bg-[#080B12]/80 border border-white/[0.07] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#929BAD]">{t('revBreakdown')}</span>
              <span className="font-mono text-[#F5F7FA]">100%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-white/[0.06] overflow-hidden flex">
              <div style={{ width: `${costShare}%` }} className="bg-[#8B5CF6] transition-all duration-300" />
              <div style={{ width: `${overheadShare}%` }} className="bg-amber-400 transition-all duration-300" />
              <div style={{ width: `${profitShare}%` }} className="bg-[#27D69B] transition-all duration-300" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#929BAD]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" /> {lang === 'uz' ? 'Tovar' : 'Goods'} {costShare.toFixed(0)}%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" /> {lang === 'uz' ? 'Chiqim' : 'Fees'} {overheadShare.toFixed(0)}%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#27D69B]" /> {t('netProfit')} {Math.max(0, metrics.profitMargin).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="pw-panel rounded-xl p-4">
              <div className="text-[11px] text-[#929BAD]">{t('totalInvestment')}</div>
              <div className="mt-2 font-mono text-xl font-bold text-[#F5F7FA]">
                <AnimatedCounter
                  value={metrics.totalInvestment}
                  formatter={(v) => formatMoney(v, currency, true)}
                />
              </div>
              <div className="mt-1 text-[10px] text-[#929BAD]">
                {lang === 'uz' ? "Tovar + yetkazish + qo'shimcha" : 'Goods + delivery + overhead'}
              </div>
            </div>

            <div className="pw-panel rounded-xl p-4">
              <div className="text-[11px] text-[#929BAD]">{t('totalRevenue')}</div>
              <div className="mt-2 font-mono text-xl font-bold text-[#20D6C7]">
                <AnimatedCounter
                  value={metrics.totalRevenue}
                  formatter={(v) => formatMoney(v, currency, true)}
                />
              </div>
              <div className="mt-1 text-[10px] text-[#929BAD]">
                {quantity} × {formatMoney(sellingPrice, currency, true)}
              </div>
            </div>

            <div
              className={`rounded-xl p-4 border ${
                metrics.netProfit >= 0
                  ? 'bg-[#27D69B]/[0.08] border-[#27D69B]/35'
                  : 'bg-[#FF647C]/[0.08] border-[#FF647C]/35'
              }`}
            >
              <div className="text-[11px] text-[#929BAD]">{t('netProfit')}</div>
              <div
                className={`mt-2 font-mono text-xl font-bold ${
                  metrics.netProfit >= 0 ? 'text-[#27D69B]' : 'text-[#FF647C]'
                }`}
              >
                <AnimatedCounter
                  value={metrics.netProfit}
                  formatter={(v) => formatMoney(v, currency, true)}
                />
              </div>
              <div className="mt-1 text-[10px] font-mono text-[#F5F7FA]/80">
                ROI: {metrics.roi.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="pw-panel rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#929BAD]">{t('netProfitMargin')}</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#F5F7FA]">
                  {metrics.profitMargin.toFixed(1)}%
                </div>
              </div>
              <Badge
                variant={
                  metrics.profitMargin >= 25
                    ? 'positive'
                    : metrics.profitMargin >= 12
                    ? 'warning'
                    : 'negative'
                }
              >
                {metrics.profitMargin >= 25
                  ? t('healthyMargin')
                  : metrics.profitMargin >= 12
                  ? t('moderateMargin')
                  : t('atRiskMargin')}
              </Badge>
            </div>

            <div className="pw-panel rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#929BAD]">{t('breakEvenPrice')}</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#F5F7FA]">
                  {formatMoney(metrics.breakEvenSellingPrice, currency)}
                </div>
              </div>
              <div className="text-right text-[11px] text-[#929BAD]">
                {metrics.breakEvenUnits !== null ? (
                  <>
                    <div className="font-mono font-semibold text-[#20D6C7]">
                      {metrics.breakEvenUnits} {t('units')}
                    </div>
                    <div>{lang === 'uz' ? 'chiqimni qoplash uchun' : 'to cover fixed costs'}</div>
                  </>
                ) : (
                  <span className="text-[#FF647C]">
                    {lang === 'uz' ? 'Tannarxdan past' : 'Below cost'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="pw-panel rounded-xl p-5">
            <h3 className="font-display text-sm font-semibold text-[#F5F7FA]">
              {t('sensitivityTitle')}
            </h3>
            <p className="text-xs text-[#929BAD] mb-4">{t('sensitivitySub')}</p>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sensitivityData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sensGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#27D69B" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#27D69B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.07)'}
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#64748B"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={64}
                    tickFormatter={(v) => formatMoney(v, currency, true).replace(' UZS', '')}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#151E2B' : '#FFFFFF',
                      border: theme === 'dark' ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(15,23,42,0.12)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                    formatter={(val: number) => [formatMoney(val, currency), t('netProfit')]}
                  />
                  <Area
                    type="monotone"
                    dataKey="netProfit"
                    stroke="#27D69B"
                    strokeWidth={2.4}
                    fill="url(#sensGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="pw-panel rounded-xl p-5">
        <h3 className="font-display text-sm font-semibold text-[#F5F7FA] mb-3">
          {t('savedScenarios')} ({scenarios.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {scenarios.map((sc) => (
            <div
              key={sc.id}
              className="rounded-lg bg-[#151E2B]/80 border border-white/[0.07] p-3.5 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-[#F5F7FA]">{sc.label}</div>
                  <div className="text-[11px] text-[#929BAD]">
                    {sc.productName} · {sc.quantity} {t('units')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteScenario(sc.id)}
                  className="text-[#929BAD] hover:text-[#FF647C]"
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-white/[0.06] pt-2.5">
                <span className="font-mono text-sm font-bold text-[#27D69B]">
                  {formatMoney(sc.netProfit, currency, true)}
                </span>
                <Badge variant="positive">{sc.marginPercent}%</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
