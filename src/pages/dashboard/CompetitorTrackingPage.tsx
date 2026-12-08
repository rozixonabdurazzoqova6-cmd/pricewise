import React, { useMemo, useState } from 'react';
import {
  Database,
  Globe,
  Plus,
  Trash2,
  Upload,
  FileSpreadsheet,
  ArrowDownRight,
  ArrowUpRight,
  Target,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { Badge, Modal } from '../../components/ui/Primitives';
import { CompetitorSourceType } from '../../types';
import { calcPercentDelta, formatMoney, formatPercent, formatShortDate, parseCSV } from '../../utils/format';
import { translateSource } from '../../i18n/translations';

const LINE_COLORS = ['#20D6C7', '#8B5CF6', '#FF647C', '#F59E0B', '#27D69B'];

const SAMPLE_CSV = `competitor,sku,price
TechnoMart Savdo,PW-AUD-401,619000
UzMarket Direct,PW-PWR-112,419000
PixelZone Pro,PW-CMP-208,789000
MegaStore Electronics,PW-SMH-509,1890000`;

export const CompetitorTrackingPage: React.FC = () => {
  const {
    lang,
    t,
    theme,
    products,
    competitors,
    competitorPrices,
    currency,
    selectedProductId,
    addCompetitor,
    deleteCompetitor,
    logCompetitorPrice,
    bulkImportCompetitorPrices,
  } = useApp();

  const [activeProductId, setActiveProductId] = useState<string>(
    selectedProductId || products[0]?.id || ''
  );
  const [addCompModal, setAddCompModal] = useState(false);
  const [logPriceModal, setLogPriceModal] = useState(false);
  const [csvModal, setCsvModal] = useState(false);

  const [compName, setCompName] = useState('');
  const [compWebsite, setCompWebsite] = useState('');
  const [compChannel, setCompChannel] = useState("Onlayn do'kon");
  const [compRegion, setCompRegion] = useState('Toshkent');
  const [compSource, setCompSource] = useState<CompetitorSourceType>('Manual Entry');
  const [compNotes, setCompNotes] = useState('');
  const [formError, setFormError] = useState('');

  const [logCompId, setLogCompId] = useState(competitors[0]?.id ?? '');
  const [logProdId, setLogProdId] = useState(products[0]?.id ?? '');
  const [logPriceVal, setLogPriceVal] = useState('');
  const [logSource, setLogSource] = useState<CompetitorSourceType>('Manual Entry');
  const [csvText, setCsvText] = useState(SAMPLE_CSV);

  const activeProduct = products.find((p) => p.id === activeProductId) ?? products[0];

  const productCompEntries = useMemo(() => {
    if (!activeProduct) return [];
    return competitorPrices
      .filter((cp) => cp.productId === activeProduct.id)
      .map((cp) => {
        const comp = competitors.find((c) => c.id === cp.competitorId);
        const pct = calcPercentDelta(cp.price, cp.previousPrice);
        const gap = cp.price - activeProduct.sellingPrice;
        return {
          ...cp,
          competitorName: comp?.name ?? 'Raqobatchi',
          pct,
          gap,
        };
      });
  }, [activeProduct, competitorPrices, competitors]);

  const trendData = useMemo(() => {
    if (!activeProduct) return [];
    const dateSet = new Set<string>();
    productCompEntries.forEach((entry) => entry.history.forEach((h) => dateSet.add(h.date)));
    const dates = Array.from(dateSet).sort();

    return dates.map((date) => {
      const point: Record<string, string | number> = {
        date: formatShortDate(date),
        yourPrice: activeProduct.sellingPrice,
      };
      productCompEntries.forEach((entry) => {
        const match = entry.history.find((h) => h.date === date);
        if (match) point[entry.competitorName] = match.price;
      });
      return point;
    });
  }, [activeProduct, productCompEntries]);

  const handleAddCompetitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim()) {
      setFormError(lang === 'uz' ? 'Raqobatchi nomi kiritilishi shart.' : 'Competitor name is required.');
      return;
    }
    addCompetitor({
      name: compName.trim(),
      website: compWebsite.trim() || 'manual-source',
      channel: compChannel.trim(),
      region: compRegion.trim(),
      sourceType: compSource,
      notes: compNotes.trim(),
    });
    setCompName('');
    setCompWebsite('');
    setCompNotes('');
    setFormError('');
    setAddCompModal(false);
  };

  const handleLogPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(logPriceVal);
    if (!logCompId || !logProdId || !Number.isFinite(numeric) || numeric <= 0) {
      setFormError(
        lang === 'uz'
          ? 'Raqobatchi, mahsulot va musbat narx kiriting.'
          : 'Please select a competitor, product, and valid positive price.'
      );
      return;
    }
    logCompetitorPrice({
      competitorId: logCompId,
      productId: logProdId,
      price: numeric,
      source: logSource,
    });
    setLogPriceVal('');
    setFormError('');
    setLogPriceModal(false);
  };

  const handleCSVImport = () => {
    const parsed = parseCSV(csvText);
    const mapped = parsed.map((row) => ({
      competitorName: row.competitor || row.Competitor || '',
      sku: row.sku || row.SKU || '',
      price: Number(row.price || row.Price || 0),
    }));
    bulkImportCompetitorPrices(mapped);
    setCsvModal(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCsvText(reader.result);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
            {t('ctTag')}
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t('ctTitle')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('ctSub')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCsvModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#151E2B] hover:border-white/25 px-3.5 py-2 text-xs font-medium text-[#F5F7FA]"
          >
            <Upload size={14} className="text-[#20D6C7]" />
            {t('importCsv')}
          </button>
          <button
            type="button"
            onClick={() => {
              setLogCompId(competitors[0]?.id ?? '');
              setLogProdId(activeProduct?.id ?? products[0]?.id ?? '');
              setFormError('');
              setLogPriceModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 hover:bg-[#8B5CF6]/25 px-3.5 py-2 text-xs font-semibold text-[#C4B5FD]"
          >
            <Target size={14} />
            {t('logPriceCheck')}
          </button>
          <button
            type="button"
            onClick={() => {
              setFormError('');
              setAddCompModal(true);
            }}
            className="pw-btn-primary inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-3.5 py-2 text-xs font-semibold text-[#080B12]"
          >
            <Plus size={14} />
            {t('addCompetitor')}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-[#20D6C7]/25 bg-[#101622] px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Database size={16} className="text-[#20D6C7] mt-0.5 shrink-0" />
          <p className="text-xs text-[#929BAD] leading-relaxed">
            <span className="font-semibold text-[#F5F7FA]">{t('transparentArchTitle')}</span>{' '}
            {t('transparentArchBody')}
          </p>
        </div>
        <Badge variant="cyan" className="shrink-0 self-start md:self-center">
          {lang === 'uz' ? "Qo'lda · CSV · API" : 'Manual · CSV · API-Ready'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 pw-panel rounded-xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
                {t('yourVsCompTitle')}
              </h2>
              <p className="text-xs text-[#929BAD]">
                {activeProduct
                  ? `${t('yourRetailPrice')}: ${formatMoney(activeProduct.sellingPrice, currency)}`
                  : ''}
              </p>
            </div>
            <select
              value={activeProduct?.id ?? ''}
              onChange={(e) => setActiveProductId(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#151E2B] px-3 py-1.5 text-xs text-[#F5F7FA]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid
                  stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.07)'}
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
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
                  formatter={(v: number, name: string) => [
                    formatMoney(v, currency),
                    name === 'yourPrice' ? t('yourRetailPrice') : name,
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="yourPrice"
                  stroke={theme === 'dark' ? '#F5F7FA' : '#0F172A'}
                  strokeWidth={2.2}
                  strokeDasharray="5 5"
                  dot={false}
                />
                {productCompEntries.map((entry, idx) => (
                  <Line
                    key={entry.id}
                    type="monotone"
                    dataKey={entry.competitorName}
                    stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                    strokeWidth={2.2}
                    dot={{ r: 3 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-5 overflow-x-auto border-t border-white/[0.07] pt-4">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-[#929BAD]">
                  <th className="pb-2 font-semibold">{t('colCompetitor')}</th>
                  <th className="pb-2 font-semibold">{t('colSource')}</th>
                  <th className="pb-2 font-semibold text-right">{t('colCompPrice')}</th>
                  <th className="pb-2 font-semibold text-right">{t('colGapYours')}</th>
                  <th className="pb-2 font-semibold text-right">{t('colPositioning')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {productCompEntries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#929BAD]">
                      {lang === 'uz'
                        ? "Ushbu mahsulot bo'yicha hali raqobatchi narxi kiritilmagan."
                        : 'No competitor logs for this product yet.'}
                    </td>
                  </tr>
                ) : (
                  productCompEntries.map((row) => {
                    const status =
                      row.gap < -5000
                        ? { label: t('undercuttingYou'), variant: 'negative' as const }
                        : row.gap > 5000
                        ? { label: t('youAreCheaper'), variant: 'positive' as const }
                        : { label: t('priceParity'), variant: 'default' as const };
                    return (
                      <tr key={row.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 font-medium text-[#F5F7FA]">{row.competitorName}</td>
                        <td className="py-3 text-[#929BAD]">{translateSource(row.source, lang)}</td>
                        <td className="py-3 text-right font-mono font-semibold text-[#F5F7FA]">
                          {formatMoney(row.price, currency)}
                          <span
                            className={`ml-2 text-[10px] ${
                              row.pct < 0 ? 'text-[#FF647C]' : row.pct > 0 ? 'text-[#27D69B]' : 'text-[#929BAD]'
                            }`}
                          >
                            {row.pct !== 0 ? formatPercent(row.pct) : '—'}
                          </span>
                        </td>
                        <td className="py-3 text-right font-mono">
                          <span className={row.gap < 0 ? 'text-[#FF647C]' : 'text-[#27D69B]'}>
                            {row.gap >= 0 ? '+' : ''}
                            {formatMoney(row.gap, currency)}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-5">
          <div className="pw-panel rounded-xl p-5">
            <h2 className="font-display text-base font-semibold text-[#F5F7FA] mb-4">
              {t('trackedCompetitors')} ({competitors.length})
            </h2>
            <div className="space-y-2.5">
              {competitors.map((comp) => {
                const count = competitorPrices.filter((cp) => cp.competitorId === comp.id).length;
                return (
                  <div key={comp.id} className="rounded-lg bg-[#151E2B]/75 border border-white/[0.07] p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-xs font-semibold text-[#F5F7FA] truncate">{comp.name}</h3>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#929BAD] truncate">
                          <Globe size={11} className="text-[#20D6C7]" />
                          {comp.website} · {comp.region}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteCompetitor(comp.id)}
                        className="rounded p-1 text-[#929BAD] hover:bg-[#FF647C]/15 hover:text-[#FF647C]"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between">
                      <Badge variant="default">{translateSource(comp.sourceType, lang)}</Badge>
                      <span className="font-mono text-[11px] text-[#929BAD]">
                        {count} {t('skusLogged')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pw-panel rounded-xl p-5">
            <h2 className="font-display text-sm font-semibold text-[#F5F7FA] mb-3">
              {t('compFeedTitle')}
            </h2>
            <div className="space-y-2.5">
              {competitorPrices.slice(0, 5).map((cp) => {
                const comp = competitors.find((c) => c.id === cp.competitorId);
                const prod = products.find((p) => p.id === cp.productId);
                const pct = calcPercentDelta(cp.price, cp.previousPrice);
                return (
                  <div
                    key={cp.id}
                    className="flex items-center justify-between gap-2 border-b border-white/[0.05] pb-2.5 last:border-0 last:pb-0 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#F5F7FA] truncate">{comp?.name}</p>
                      <p className="text-[11px] text-[#929BAD] truncate">{prod?.name}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono font-semibold text-[#F5F7FA]">
                        {formatMoney(cp.price, currency, true)}
                      </div>
                      <div
                        className={`inline-flex items-center text-[10px] font-mono ${
                          pct < 0 ? 'text-[#FF647C]' : pct > 0 ? 'text-[#27D69B]' : 'text-[#929BAD]'
                        }`}
                      >
                        {pct < 0 && <ArrowDownRight size={10} />}
                        {pct > 0 && <ArrowUpRight size={10} />}
                        {formatPercent(pct)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Add Competitor Modal */}
      <Modal
        open={addCompModal}
        onClose={() => setAddCompModal(false)}
        title={t('addCompetitor')}
        subtitle={
          lang === 'uz'
            ? "Raqobatchi do'kon yoki kanalni qo'lda, CSV yoki API orqali kuzatish uchun qo'shing."
            : 'Add a rival retailer or marketplace channel.'
        }
      >
        <form onSubmit={handleAddCompetitor} className="space-y-4">
          {formError && (
            <div className="rounded-lg bg-[#FF647C]/15 border border-[#FF647C]/30 px-3 py-2 text-xs text-[#FF647C]">
              {formError}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#929BAD] mb-1">
              {lang === 'uz' ? 'Raqobatchi nomi *' : 'Competitor Name *'}
            </label>
            <input
              value={compName}
              onChange={(e) => setCompName(e.target.value)}
              placeholder="Masalan: SmartMarket UZ"
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Veb-sayt yoki kanal' : 'Website or Channel'}
              </label>
              <input
                value={compWebsite}
                onChange={(e) => setCompWebsite(e.target.value)}
                placeholder="smartmarket.uz"
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#929BAD] mb-1">
                {lang === 'uz' ? "Ma'lumot kiritish turi" : 'Data Input Mode'}
              </label>
              <select
                value={compSource}
                onChange={(e) => setCompSource(e.target.value as CompetitorSourceType)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              >
                <option value="Manual Entry">{translateSource('Manual Entry', lang)}</option>
                <option value="CSV Import">{translateSource('CSV Import', lang)}</option>
                <option value="API Ready">{translateSource('API Ready', lang)}</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Savdo kanali' : 'Channel Type'}
              </label>
              <input
                value={compChannel}
                onChange={(e) => setCompChannel(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Hudud' : 'Region'}
              </label>
              <input
                value={compRegion}
                onChange={(e) => setCompRegion(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#929BAD] mb-1">
              {lang === 'uz' ? 'Izohlar' : 'Notes'}
            </label>
            <textarea
              rows={2}
              value={compNotes}
              onChange={(e) => setCompNotes(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddCompModal(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-[#929BAD]"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Log Price Modal */}
      <Modal
        open={logPriceModal}
        onClose={() => setLogPriceModal(false)}
        title={t('logPriceCheck')}
        subtitle={lang === 'uz' ? "Kuzatilgan raqobatchi narxini UZS da kiriting." : 'Record observed price in UZS.'}
      >
        <form onSubmit={handleLogPrice} className="space-y-4">
          {formError && (
            <div className="rounded-lg bg-[#FF647C]/15 border border-[#FF647C]/30 px-3 py-2 text-xs text-[#FF647C]">
              {formError}
            </div>
          )}
          <div>
            <label className="block text-xs text-[#929BAD] mb-1">{t('colCompetitor')}</label>
            <select
              value={logCompId}
              onChange={(e) => setLogCompId(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            >
              {competitors.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#929BAD] mb-1">{t('colProduct')}</label>
            <select
              value={logProdId}
              onChange={(e) => setLogProdId(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Narx (UZS) *' : 'Observed Price (UZS) *'}
              </label>
              <input
                type="number"
                min={1000}
                step={1000}
                value={logPriceVal}
                onChange={(e) => setLogPriceVal(e.target.value)}
                placeholder="615000"
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{t('colSource')}</label>
              <select
                value={logSource}
                onChange={(e) => setLogSource(e.target.value as CompetitorSourceType)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              >
                <option value="Manual Entry">{translateSource('Manual Entry', lang)}</option>
                <option value="CSV Import">{translateSource('CSV Import', lang)}</option>
                <option value="API Ready">{translateSource('API Ready', lang)}</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setLogPriceModal(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-[#929BAD]"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#20D6C7] px-4 py-2 text-xs font-semibold text-[#080B12]"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </Modal>

      {/* CSV Import Modal */}
      <Modal
        open={csvModal}
        onClose={() => setCsvModal(false)}
        title={t('importCsv')}
        subtitle="Ustunlar: competitor,sku,price"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/12 bg-[#151E2B] px-3 py-2 text-xs font-medium text-[#F5F7FA]">
              <FileSpreadsheet size={14} className="text-[#20D6C7]" />
              {lang === 'uz' ? '.CSV fayl tanlash' : 'Choose .CSV File'}
              <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => setCsvText(SAMPLE_CSV)}
              className="text-xs text-[#20D6C7] hover:underline"
            >
              {lang === 'uz' ? 'Namuna CSV yuklash' : 'Load Sample CSV'}
            </button>
          </div>

          <textarea
            rows={7}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#080B12] p-3 font-mono text-xs text-[#F5F7FA]"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCsvModal(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-[#929BAD]"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={handleCSVImport}
              className="pw-btn-primary rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-4 py-2 text-xs font-semibold text-[#080B12]"
            >
              {t('importCsv')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
