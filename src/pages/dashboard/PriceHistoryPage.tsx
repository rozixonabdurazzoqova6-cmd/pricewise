import React, { useMemo, useState } from 'react';
import { Download, TrendingDown, TrendingUp, Activity, Calendar } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { Badge, ProductVisual } from '../../components/ui/Primitives';
import { downloadCSV, formatMoney, formatPercent, formatShortDate } from '../../utils/format';

export const PriceHistoryPage: React.FC = () => {
  const { lang, t, theme, products, currency, dateRange, setDateRange, pushToast } = useApp();
  const [productId, setProductId] = useState<string>(products[0]?.id ?? '');

  const product = products.find((p) => p.id === productId) ?? products[0];
  const sliceCount = { '7D': 7, '14D': 14, '30D': 30, '90D': 90 }[dateRange];

  const series = useMemo(() => {
    if (!product) return [];
    return product.history.slice(-sliceCount).map((pt) => ({
      ...pt,
      label: formatShortDate(pt.date),
      spread: pt.supplierAvg - pt.bestSupplier,
    }));
  }, [product, sliceCount]);

  const stats = useMemo(() => {
    if (series.length === 0) return null;
    const bestPrices = series.map((s) => s.bestSupplier);
    const min = Math.min(...bestPrices);
    const max = Math.max(...bestPrices);
    const avg = Math.round(bestPrices.reduce((a, b) => a + b, 0) / bestPrices.length);
    const first = bestPrices[0];
    const latest = bestPrices[bestPrices.length - 1];
    const periodDelta = first > 0 ? ((latest - first) / first) * 100 : 0;
    const volatility = avg > 0 ? ((max - min) / avg) * 100 : 0;
    const isBuyWindow = latest <= avg * 0.985;
    return { min, max, avg, latest, periodDelta, volatility, isBuyWindow };
  }, [series]);

  const handleExport = () => {
    if (!product) return;
    downloadCSV(
      `pricewise-tarix-${product.sku}-${dateRange}.csv`,
      ['Sana', 'Eng arzon yetkazib beruvchi (UZS)', "Bozor o'rtachasi (UZS)", 'Raqobatchi (UZS)', 'Sotuv narxi (UZS)'],
      series.map((s) => [s.date, s.bestSupplier, s.supplierAvg, s.competitorAvg, s.yourSelling])
    );
    pushToast({
      title: lang === 'uz' ? 'Narx tarixi yuklab olindi' : 'Price history exported',
      description: `${product.sku} (${dateRange}) CSV`,
      variant: 'success',
    });
  };

  if (!product) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
            {t('histTag')}
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t('histTitle')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('histSub')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={product.id}
            onChange={(e) => setProductId(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#151E2B] hover:border-white/25 px-3.5 py-2 text-xs font-medium text-[#F5F7FA]"
          >
            <Download size={14} className="text-[#20D6C7]" />
            {t('exportCsv')}
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="pw-panel rounded-xl p-4">
            <div className="text-[11px] text-[#929BAD]">
              {dateRange} {t('periodLow')}
            </div>
            <div className="mt-2 font-mono text-xl font-bold text-[#27D69B]">
              {formatMoney(stats.min, currency)}
            </div>
            <div className="mt-1 text-[11px] text-[#929BAD]">
              {lang === 'uz' ? 'Eng past ulgurji narx' : 'Lowest wholesale quote'}
            </div>
          </div>

          <div className="pw-panel rounded-xl p-4">
            <div className="text-[11px] text-[#929BAD]">
              {dateRange} {t('periodHigh')}
            </div>
            <div className="mt-2 font-mono text-xl font-bold text-[#FF647C]">
              {formatMoney(stats.max, currency)}
            </div>
            <div className="mt-1 text-[11px] text-[#929BAD]">
              {lang === 'uz' ? 'Eng yuqori ulgurji narx' : 'Peak wholesale quote'}
            </div>
          </div>

          <div className="pw-panel rounded-xl p-4">
            <div className="text-[11px] text-[#929BAD]">{t('avgVolatility')}</div>
            <div className="mt-2 font-mono text-xl font-bold text-[#F5F7FA]">
              {formatMoney(stats.avg, currency)}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#20D6C7]">
              <Activity size={12} /> {stats.volatility.toFixed(1)}%{' '}
              {lang === 'uz' ? 'tebranish diapazoni' : 'price band spread'}
            </div>
          </div>

          <div className="pw-panel rounded-xl p-4">
            <div className="text-[11px] text-[#929BAD]">{t('buySignal')}</div>
            <div className="mt-2 flex items-center gap-2">
              {stats.isBuyWindow ? (
                <Badge variant="positive">
                  <TrendingDown size={12} /> {t('strongBuyWindow')}
                </Badge>
              ) : (
                <Badge variant="warning">
                  <TrendingUp size={12} /> {t('monitorHold')}
                </Badge>
              )}
            </div>
            <div className="mt-2 text-[11px] text-[#929BAD]">
              {dateRange}:{' '}
              <span
                className={`font-mono font-semibold ${
                  stats.periodDelta <= 0 ? 'text-[#27D69B]' : 'text-[#FF647C]'
                }`}
              >
                {formatPercent(stats.periodDelta)}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="pw-panel rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <ProductVisual type={product.visualType} size="md" />
            <div>
              <h2 className="font-display text-base font-bold text-[#F5F7FA]">{product.name}</h2>
              <p className="text-xs text-[#929BAD]">
                SKU {product.sku} · {t('marketFluctuationsSub')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0D131F] p-1">
            <Calendar size={13} className="mx-1.5 text-[#929BAD]" />
            {(['7D', '14D', '30D', '90D'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDateRange(r)}
                className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  dateRange === r
                    ? 'bg-[#8B5CF6] text-white font-semibold'
                    : 'text-[#929BAD] hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="histBest" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#20D6C7" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#20D6C7" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="histAvg" x1="0" y1="0" x2="0" y2="1">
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
                dataKey="label"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                minTickGap={32}
              />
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
                formatter={(val: number, name: string) => [
                  formatMoney(val, currency),
                  name === 'bestSupplier'
                    ? t('bestSupplier')
                    : name === 'supplierAvg'
                    ? t('marketAvg')
                    : t('competitorRetail'),
                ]}
              />
              {stats && (
                <ReferenceLine y={stats.avg} stroke="rgba(32,214,199,0.35)" strokeDasharray="4 4" />
              )}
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
                fill="url(#histAvg)"
              />
              <Area
                type="monotone"
                dataKey="bestSupplier"
                stroke="#20D6C7"
                strokeWidth={2.5}
                fill="url(#histBest)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="pw-panel rounded-xl overflow-hidden">
        <div className="border-b border-white/[0.07] px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-[#F5F7FA]">{t('histLedger')}</h3>
          <span className="font-mono text-[11px] text-[#929BAD]">
            {series.length} {lang === 'uz' ? 'kun' : 'days'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] bg-[#0D131F] text-[10px] uppercase tracking-wider text-[#929BAD]">
                <th className="px-5 py-3">{t('colDate')}</th>
                <th className="px-5 py-3 text-right">{t('bestSupplier')}</th>
                <th className="px-5 py-3 text-right">{t('marketAvg')}</th>
                <th className="px-5 py-3 text-right">{t('colSpread')}</th>
                <th className="px-5 py-3 text-right">{t('competitorRetail')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {[...series]
                .reverse()
                .slice(0, 10)
                .map((row) => (
                  <tr key={row.date} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-mono text-[#F5F7FA]">{row.date}</td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-[#20D6C7]">
                      {formatMoney(row.bestSupplier, currency)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-[#929BAD]">
                      {formatMoney(row.supplierAvg, currency)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-[#27D69B]">
                      {formatMoney(row.spread, currency)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-[#F5F7FA]">
                      {formatMoney(row.competitorAvg, currency)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
