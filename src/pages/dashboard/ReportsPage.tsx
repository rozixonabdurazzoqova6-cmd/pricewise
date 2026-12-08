import React, { useMemo } from 'react';
import { Download, FileSpreadsheet, Printer, TrendingUp } from 'lucide-react';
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
import { Badge } from '../../components/ui/Primitives';
import { downloadCSV, formatMoney } from '../../utils/format';
import { translateCategory } from '../../i18n/translations';

export const ReportsPage: React.FC = () => {
  const {
    lang,
    t,
    theme,
    products,
    suppliers,
    offers,
    competitors,
    competitorPrices,
    currency,
    totalPotentialSavings,
    bestOfferByProduct,
    pushToast,
  } = useApp();

  const categoryPerformance = useMemo(() => {
    const map: Record<string, { category: string; marginSum: number; count: number }> = {};
    products.forEach((p) => {
      const best = bestOfferByProduct[p.id]?.unitPrice ?? p.currentPurchasePrice;
      const margin = p.sellingPrice > 0 ? ((p.sellingPrice - best) / p.sellingPrice) * 100 : 0;
      if (!map[p.category]) map[p.category] = { category: p.category, marginSum: 0, count: 0 };
      map[p.category].marginSum += margin;
      map[p.category].count += 1;
    });

    return Object.values(map).map((item) => ({
      category: translateCategory(item.category, lang).split(' ')[0],
      avgMargin: Number((item.marginSum / item.count).toFixed(1)),
    }));
  }, [products, bestOfferByProduct, lang]);

  const supplierShareData = useMemo(() => {
    return suppliers.map((s) => {
      const wins = Object.values(bestOfferByProduct).filter((b) => b.supplierId === s.id).length;
      const quotes = offers.filter((o) => o.supplierId === s.id).length;
      return {
        name: s.name.split(' ')[0],
        bestDealWins: wins,
        totalQuotes: quotes,
      };
    });
  }, [suppliers, offers, bestOfferByProduct]);

  const avgCatalogMargin = useMemo(() => {
    if (products.length === 0) return 0;
    const sum = products.reduce((acc, p) => {
      const best = bestOfferByProduct[p.id]?.unitPrice ?? p.currentPurchasePrice;
      return acc + ((p.sellingPrice - best) / p.sellingPrice) * 100;
    }, 0);
    return sum / products.length;
  }, [products, bestOfferByProduct]);

  const exportInventoryReport = () => {
    downloadCSV(
      'pricewise-katalog-tejash-hisobot.csv',
      ['SKU', 'Mahsulot', 'Kategoriya', 'Eng arzon yetkazib beruvchi', 'Xarid narxi (UZS)', 'Sotuv narxi (UZS)', 'Marja %', 'Oylik hajm'],
      products.map((p) => {
        const best = bestOfferByProduct[p.id];
        const cost = best?.unitPrice ?? p.currentPurchasePrice;
        const margin = (((p.sellingPrice - cost) / p.sellingPrice) * 100).toFixed(1);
        return [p.sku, p.name, translateCategory(p.category, lang), best?.supplierName ?? '—', cost, p.sellingPrice, margin, p.monthlyVolume];
      })
    );
    pushToast({
      title: lang === 'uz' ? 'Hisobot yuklab olindi' : 'Report downloaded',
      variant: 'success',
    });
  };

  const exportSupplierReport = () => {
    downloadCSV(
      'pricewise-yetkazib-beruvchilar.csv',
      ['Yetkazib beruvchi', 'Manzil', 'Reyting', 'MOQ', 'Yetkazish (kun)', 'Faol takliflar', 'Eng arzon liderlik'],
      suppliers.map((s) => {
        const quotes = offers.filter((o) => o.supplierId === s.id).length;
        const wins = Object.values(bestOfferByProduct).filter((b) => b.supplierId === s.id).length;
        return [s.name, s.location, s.reliabilityRating, s.minOrderQty, s.deliveryDays, quotes, wins];
      })
    );
    pushToast({
      title: lang === 'uz' ? 'Hisobot yuklab olindi' : 'Report downloaded',
      variant: 'success',
    });
  };

  const exportCompetitorReport = () => {
    downloadCSV(
      'pricewise-raqobatchilar-farqi.csv',
      ['Raqobatchi', 'Mahsulot', 'SKU', 'Raqobatchi narxi (UZS)', 'Sizning narxingiz (UZS)', 'Farq (UZS)'],
      competitorPrices.map((cp) => {
        const comp = competitors.find((c) => c.id === cp.competitorId);
        const prod = products.find((p) => p.id === cp.productId);
        return [comp?.name ?? '', prod?.name ?? '', prod?.sku ?? '', cp.price, prod?.sellingPrice ?? 0, prod ? cp.price - prod.sellingPrice : 0];
      })
    );
    pushToast({
      title: lang === 'uz' ? 'Hisobot yuklab olindi' : 'Report downloaded',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
            {t('repTag')}
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t('repTitle')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('repSub')}</p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#151E2B] hover:border-white/25 px-4 py-2 text-xs font-medium text-[#F5F7FA] no-print"
        >
          <Printer size={14} className="text-[#20D6C7]" />
          {t('printBrief')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="pw-panel rounded-xl p-5">
          <div className="text-xs text-[#929BAD]">{t('avgOptMargin')}</div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#27D69B]">
            {avgCatalogMargin.toFixed(1)}%
          </div>
          <div className="mt-1 text-[11px] text-[#929BAD]">
            {lang === 'uz' ? 'Eng arzon yetkazib beruvchilar asosida' : 'Using lowest supplier offers'}
          </div>
        </div>
        <div className="pw-panel rounded-xl p-5">
          <div className="text-xs text-[#929BAD]">{t('identifiedSavings')}</div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#20D6C7]">
            {formatMoney(totalPotentialSavings, currency, true)}
          </div>
          <div className="mt-1 text-[11px] text-[#929BAD]">
            {products.length} {lang === 'uz' ? 'ta mahsulot bo‘yicha' : 'monitored SKUs'}
          </div>
        </div>
        <div className="pw-panel rounded-xl p-5">
          <div className="text-xs text-[#929BAD]">{t('dataPointsAudited')}</div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#F5F7FA]">
            {offers.length + competitorPrices.length}
          </div>
          <div className="mt-1 text-[11px] text-[#929BAD]">
            {offers.length} {lang === 'uz' ? 'ulgurji' : 'supplier'} · {competitorPrices.length}{' '}
            {lang === 'uz' ? 'raqobatchi' : 'competitor'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="pw-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
              {t('catMarginPerf')}
            </h2>
            <TrendingUp size={16} className="text-[#27D69B]" />
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryPerformance}>
                <CartesianGrid
                  stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.07)'}
                  vertical={false}
                />
                <XAxis dataKey="category" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#151E2B' : '#FFFFFF',
                    border: theme === 'dark' ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(15,23,42,0.12)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                  formatter={(v: number) => [`${v}%`, t('colMargin')]}
                />
                <Bar dataKey="avgMargin" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {categoryPerformance.map((_, i) => (
                    <Cell key={i} fill={i % 2 === 0 ? '#20D6C7' : '#8B5CF6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="pw-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
              {t('supBestWins')}
            </h2>
            <Badge variant="cyan">{lang === 'uz' ? 'Reyting' : 'Benchmark'}</Badge>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={supplierShareData}>
                <CartesianGrid
                  stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.07)'}
                  vertical={false}
                />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#151E2B' : '#FFFFFF',
                    border: theme === 'dark' ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(15,23,42,0.12)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="totalQuotes"
                  name={lang === 'uz' ? 'Faol takliflar' : 'Active Quotes'}
                  fill="#8B5CF6"
                  fillOpacity={0.45}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="bestDealWins"
                  name={lang === 'uz' ? 'Eng arzon liderlik' : 'Best Deal Wins'}
                  fill="#27D69B"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
        {[
          {
            title: lang === 'uz' ? 'Katalog va Tejash Auditi' : 'Inventory & Savings Audit',
            desc:
              lang === 'uz'
                ? 'Barcha SKUlar, eng arzon yetkazib beruvchi, yalpi marja va oylik hajm.'
                : 'All monitored SKUs with optimal supplier cost and gross margin.',
            action: exportInventoryReport,
            badge: `${products.length} SKU`,
          },
          {
            title: lang === 'uz' ? 'Yetkazib Beruvchilar Reytingi' : 'Supplier Benchmark Matrix',
            desc:
              lang === 'uz'
                ? 'Ulgurji hamkorlar ishonchliligi, MOQ, yetkazish muddati va liderlik soni.'
                : 'Complete wholesale network reliability, MOQ, lead times, and win counts.',
            action: exportSupplierReport,
            badge: `${suppliers.length}`,
          },
          {
            title: lang === 'uz' ? 'Raqobatchi Narx Farqlari' : 'Competitor Price Gap Sheet',
            desc:
              lang === 'uz'
                ? 'Raqobatchilar narxlarini sizning sotuv narxlaringiz bilan yonma-yon taqqoslash.'
                : 'Side-by-side comparison of logged competitor retail prices vs yours.',
            action: exportCompetitorReport,
            badge: `${competitorPrices.length}`,
          },
        ].map((rep) => (
          <div key={rep.title} className="pw-panel rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <FileSpreadsheet size={18} className="text-[#20D6C7]" />
                <Badge variant="default">{rep.badge}</Badge>
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-[#F5F7FA]">{rep.title}</h3>
              <p className="mt-1.5 text-xs text-[#929BAD] leading-relaxed">{rep.desc}</p>
            </div>
            <button
              type="button"
              onClick={rep.action}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] py-2 text-xs font-semibold text-[#F5F7FA]"
            >
              <Download size={13} className="text-[#20D6C7]" />
              {t('downloadCsv')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
