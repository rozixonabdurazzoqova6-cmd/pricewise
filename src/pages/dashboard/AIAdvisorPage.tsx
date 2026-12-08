import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calculator,
  GitCompare,
  Info,
  Send,
  Sparkles,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, Sparkline } from '../../components/ui/Primitives';
import { calcPercentDelta, formatMoney, formatPercent } from '../../utils/format';

interface AdvisorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  metrics?: { label: string; value: string; positive?: boolean }[];
  action?: { label: string; section: 'comparison' | 'calculator' | 'competitors' | 'history'; productId?: string };
  timestamp: string;
}

export const AIAdvisorPage: React.FC = () => {
  const {
    lang,
    t,
    products,
    suppliers,
    offers,
    competitors,
    competitorPrices,
    currency,
    bestOfferByProduct,
    navigateTo,
  } = useApp();

  const [selectedProdId, setSelectedProdId] = useState<string>(products[0]?.id ?? '');
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions =
    lang === 'uz'
      ? [
          'Keyingi xaridimda eng ko‘p qayerdan tejashim mumkin?',
          'Qaysi mahsulotlar eng yuqori foyda marjasini beradi?',
          'Raqobatchilarning so‘nggi narx tushirishlarini umumlashtiring',
          'Bluetooth Quloqchinni hozir xarid qilish foydalimi?',
        ]
      : [
          'Where can I save the most on my next purchase?',
          'Which products deliver the highest profit margin?',
          'Summarize recent competitor price cuts',
          'Should I restock Bluetooth Headphones now?',
        ];

  const [messages, setMessages] = useState<AdvisorMessage[]>([
    {
      id: 'msg-init',
      role: 'assistant',
      text:
        lang === 'uz'
          ? "PRICEWISE Biznes Maslahatchisiga xush kelibsiz (Demo Razvedka Dvigateli). Men sizning faol katalogingiz, yetkazib beruvchi takliflari, tarixiy trendlar va raqobatchi narxlarini tahlil qilib, aniq xarid tavsiyalarini beraman. Quyidagi savollardan birini bosing yoki o'zingiz yozing."
          : 'Welcome to the PRICEWISE Business Advisor (Demo Intelligence Engine). I analyze your live catalog, supplier offers, historical curves, and logged competitor entries to surface concrete purchasing recommendations.',
      metrics: [
        { label: lang === 'uz' ? 'Tahlil qilingan SKU' : 'Active SKUs', value: `${products.length}` },
        { label: lang === 'uz' ? 'Yetkazib beruvchi takliflari' : 'Supplier Offers', value: `${offers.length}`, positive: true },
      ],
      timestamp: lang === 'uz' ? 'Hozir' : 'Now',
    },
  ]);

  const computeResponse = (query: string): Omit<AdvisorMessage, 'id' | 'role' | 'timestamp'> => {
    const q = query.toLowerCase();

    if (q.includes('marja') || q.includes('foyda') || q.includes('margin') || q.includes('profit') || q.includes('yuqori')) {
      const ranked = [...products]
        .map((p) => {
          const best = bestOfferByProduct[p.id]?.unitPrice ?? p.currentPurchasePrice;
          const margin = p.sellingPrice > 0 ? ((p.sellingPrice - best) / p.sellingPrice) * 100 : 0;
          const unitProfit = p.sellingPrice - best;
          return { p, margin, unitProfit, best };
        })
        .sort((a, b) => b.margin - a.margin);

      const top = ranked[0];
      const second = ranked[1];
      if (top) {
        return {
          text:
            lang === 'uz'
              ? `Joriy sotuv narxlari va eng arzon yetkazib beruvchi takliflariga ko'ra, ${top.p.name} eng yuqori yalpi marjani taqdim etmoqda: ${top.margin.toFixed(1)}% (har bir donadan ${formatMoney(top.unitProfit, currency)} yalpi foyda). Ikkinchi o'rinda ${second?.p.name ?? ''} (${second?.margin.toFixed(1) ?? '38.0'}%).`
              : `Based on current selling prices and best supplier offers, ${top.p.name} delivers the highest gross margin at ${top.margin.toFixed(1)}% (${formatMoney(top.unitProfit, currency)} per unit).`,
          metrics: [
            { label: lang === 'uz' ? 'Eng yuqori marja' : 'Top Margin', value: `${top.margin.toFixed(1)}%`, positive: true },
            { label: lang === 'uz' ? 'Dona yalpi foyda' : 'Unit Profit', value: formatMoney(top.unitProfit, currency), positive: true },
            { label: lang === 'uz' ? 'Eng arzon xarid' : 'Best Cost', value: formatMoney(top.best, currency) },
          ],
          action: { label: t('openInCalc'), section: 'calculator', productId: top.p.id },
        };
      }
    }

    if (q.includes('raqobatchi') || q.includes('competitor') || q.includes('arzon')) {
      const undercuts = competitorPrices
        .map((cp) => {
          const prod = products.find((p) => p.id === cp.productId);
          const comp = competitors.find((c) => c.id === cp.competitorId);
          const gap = prod ? cp.price - prod.sellingPrice : 0;
          const pct = calcPercentDelta(cp.price, cp.previousPrice);
          return { cp, prod, comp, gap, pct };
        })
        .filter((x) => x.gap < 0)
        .sort((a, b) => a.gap - b.gap);

      const worst = undercuts[0];
      if (worst && worst.prod && worst.comp) {
        return {
          text:
            lang === 'uz'
              ? `Hozirda ${undercuts.length} ta mahsulotda raqobatchi sizdan pastroq narx qo'ygan. Eng muhimi: ${worst.comp.name} ${worst.prod.name} narxini ${formatMoney(worst.cp.price, currency)} (${formatPercent(worst.pct)}) qilib belgilagan — sizning narxingizdan ${formatMoney(Math.abs(worst.gap), currency)} arzon.`
              : `Found ${undercuts.length} products where competitors undercut your listing. Most urgent: ${worst.comp.name} logged ${worst.prod.name} at ${formatMoney(worst.cp.price, currency)}.`,
          metrics: [
            { label: lang === 'uz' ? 'Arzonroq pozitsiyalar' : 'Undercuts', value: `${undercuts.length} SKU` },
            { label: lang === 'uz' ? 'Eng katta farq' : 'Largest Gap', value: formatMoney(Math.abs(worst.gap), currency) },
            { label: lang === 'uz' ? 'Asosiy raqobatchi' : 'Lead Rival', value: worst.comp.name },
          ],
          action: { label: t('nav_competitors'), section: 'competitors', productId: worst.prod.id },
        };
      }
    }

    const matchedProd = products.find(
      (p) =>
        q.includes(p.name.toLowerCase().split(' ')[0]) ||
        q.includes(p.sku.toLowerCase()) ||
        ((q.includes('quloqchin') || q.includes('headphone')) && p.visualType === 'headphones') ||
        ((q.includes('klaviatura') || q.includes('keyboard')) && p.visualType === 'keyboard')
    );

    if (matchedProd) {
      const best = bestOfferByProduct[matchedProd.id];
      const last7 = matchedProd.history.slice(-7);
      const sevenDayPct =
        last7.length >= 2
          ? calcPercentDelta(last7[last7.length - 1].bestSupplier, last7[0].bestSupplier)
          : 0;
      const unitMargin = best ? matchedProd.sellingPrice - best.unitPrice : 0;

      return {
        text: best
          ? lang === 'uz'
            ? `${best.supplierName} hozirda ${matchedProd.name} uchun eng arzon narxni taklif qilmoqda: ${formatMoney(best.unitPrice, currency)}/dona (+${formatMoney(best.deliveryCost, currency)} yetkazish, MOQ ${best.minOrderQty}). So'nggi 7 kunlik tarixiy ma'lumotga ko'ra narx ${formatPercent(sevenDayPct)} ga o'zgargan.`
            : `${best.supplierName} currently offers the lowest cost for ${matchedProd.name} at ${formatMoney(best.unitPrice, currency)}/unit. 7-day trend: ${formatPercent(sevenDayPct)}.`
          : matchedProd.name,
        metrics: [
          { label: t('bestSupplier'), value: best?.supplierName ?? '—' },
          { label: lang === 'uz' ? '7 kunlik trend' : '7-Day Trend', value: formatPercent(sevenDayPct), positive: sevenDayPct <= 0 },
          { label: lang === 'uz' ? 'Dona farqi' : 'Unit Spread', value: formatMoney(unitMargin, currency), positive: true },
        ],
        action: { label: t('compareOffers'), section: 'comparison', productId: matchedProd.id },
      };
    }

    const opportunities = products
      .map((prod) => {
        const prodOffers = offers.filter((o) => o.productId === prod.id && o.inStock);
        const best = bestOfferByProduct[prod.id];
        if (!best || prodOffers.length < 2) return null;
        const avg = prodOffers.reduce((s, o) => s + o.unitPrice, 0) / prodOffers.length;
        const unitSave = Math.max(0, Math.round(avg - best.unitPrice));
        return { prod, best, unitSave, monthlySave: unitSave * prod.monthlyVolume };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.monthlySave - a.monthlySave);

    const topOpp = opportunities[0];
    if (topOpp) {
      return {
        text:
          lang === 'uz'
            ? `Eng katta tezkor tejash imkoniyati — ${topOpp.prod.name}. Bozor o'rtacha narxidan ${topOpp.best.supplierName} (${formatMoney(topOpp.best.unitPrice, currency)}/dona) taklifiga o'tish har bir donada ${formatMoney(topOpp.unitSave, currency)}, oyiga esa ${topOpp.prod.monthlyVolume} dona hajmda taxminan ${formatMoney(topOpp.monthlySave, currency)} tejaydi.`
            : `Your largest purchasing opportunity is ${topOpp.prod.name}. Switching to ${topOpp.best.supplierName} (${formatMoney(topOpp.best.unitPrice, currency)}/unit) saves ${formatMoney(topOpp.monthlySave, currency)} per month.`,
        metrics: [
          { label: lang === 'uz' ? 'Tavsiya etilgan hamkor' : 'Recommended Supplier', value: topOpp.best.supplierName },
          { label: t('unitSavings'), value: formatMoney(topOpp.unitSave, currency), positive: true },
          { label: t('estMonthlyGain'), value: formatMoney(topOpp.monthlySave, currency, true), positive: true },
        ],
        action: { label: t('compareOffers'), section: 'comparison', productId: topOpp.prod.id },
      };
    }

    return {
      text:
        lang === 'uz'
          ? "Katalog ma'lumotlaringiz yuklangan. Avtomatik solishtirish uchun bir mahsulotga bir nechta yetkazib beruvchi taklifini kiriting."
          : 'Your catalog data is loaded and monitored.',
    };
  };

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const now = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: trimmed, timestamp: now },
    ]);
    setInput('');
    setThinking(true);

    window.setTimeout(() => {
      const reply = computeResponse(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          ...reply,
          timestamp: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setThinking(false);
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 340);
  };

  const focusedProduct = products.find((p) => p.id === selectedProdId) ?? products[0];
  const focusedBest = focusedProduct ? bestOfferByProduct[focusedProduct.id] : undefined;
  const focused7dPct = useMemo(() => {
    if (!focusedProduct || focusedProduct.history.length < 7) return 0;
    const h = focusedProduct.history.slice(-7);
    return calcPercentDelta(h[h.length - 1].bestSupplier, h[0].bestSupplier);
  }, [focusedProduct]);

  const topMarginProducts = useMemo(() => {
    return [...products]
      .map((p) => {
        const best = bestOfferByProduct[p.id]?.unitPrice ?? p.currentPurchasePrice;
        const margin = p.sellingPrice > 0 ? ((p.sellingPrice - best) / p.sellingPrice) * 100 : 0;
        return { p, margin };
      })
      .sort((a, b) => b.margin - a.margin)
      .slice(0, 3);
  }, [products, bestOfferByProduct]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B5CF6]">
            {t('aiTag')}
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t('aiTitle')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('aiSub')}</p>
        </div>
        <Badge variant="accent" className="self-start sm:self-auto">
          <Sparkles size={11} /> {t('demoEngineTag')}
        </Badge>
      </div>

      <div className="rounded-xl border border-[#8B5CF6]/25 bg-[#101622] px-4 py-3 flex items-start gap-3 text-xs text-[#929BAD]">
        <Info size={15} className="text-[#8B5CF6] mt-0.5 shrink-0" />
        <p>
          <span className="font-semibold text-[#F5F7FA]">{t('aiNoticeTitle')}</span> {t('aiNoticeBody')}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 pw-panel rounded-xl flex flex-col h-[620px] overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5 bg-[#0D131F]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#20D6C7] text-white">
                <Bot size={16} />
              </div>
              <div>
                <h2 className="text-xs font-semibold text-[#F5F7FA]">PRICEWISE Strategiya Markazi</h2>
                <span className="text-[10px] text-[#27D69B]">
                  {lang === 'uz' ? "Lokal ma'lumotlarga ulangan" : 'Connected to local workspace data'}
                </span>
              </div>
            </div>
            <span className="font-mono text-[10px] text-[#929BAD]">
              {suppliers.length} {lang === 'uz' ? 'hamkor' : 'suppliers'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-xl p-4 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#8B5CF6] text-white'
                      : 'bg-[#151E2B] border border-white/[0.08] text-[#F5F7FA]'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.metrics && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {msg.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-lg bg-[#080B12]/70 border border-white/[0.06] px-2.5 py-2"
                        >
                          <div className="text-[10px] text-[#929BAD]">{m.label}</div>
                          <div
                            className={`mt-0.5 font-mono text-xs font-bold ${
                              m.positive ? 'text-[#27D69B]' : 'text-[#F5F7FA]'
                            }`}
                          >
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.action && (
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo(msg.action!.section, { productId: msg.action!.productId })
                      }
                      className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-white/[0.07] hover:bg-white/[0.14] px-3 py-1.5 text-[11px] font-semibold text-[#20D6C7]"
                    >
                      {msg.action.label}
                      <ArrowRight size={12} />
                    </button>
                  )}

                  <div className="mt-2 text-[10px] opacity-60 font-mono">{msg.timestamp}</div>
                </div>
              </div>
            ))}

            {thinking && (
              <div className="flex justify-start">
                <div className="rounded-xl bg-[#151E2B] border border-white/[0.08] px-4 py-3 text-xs text-[#929BAD]">
                  {lang === 'uz'
                    ? 'Yetkazib beruvchi takliflari va 7 kunlik trendlar tahlil qilinmoqda...'
                    : 'Analyzing supplier spreads and 7-day trend curves...'}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="border-t border-white/[0.07] bg-[#0D131F] p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-md border border-white/10 bg-[#151E2B] hover:border-[#20D6C7]/45 px-2.5 py-1 text-[11px] text-[#929BAD] hover:text-[#F5F7FA] transition-colors text-left"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('aiPlaceholder')}
                className="flex-1 rounded-lg border border-white/10 bg-[#151E2B] px-3.5 py-2.5 text-xs text-[#F5F7FA] placeholder:text-[#929BAD] focus:border-[#8B5CF6] focus:outline-none"
              />
              <button
                type="submit"
                className="pw-btn-primary inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-4 py-2.5 text-xs font-semibold text-[#080B12]"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>

        <div className="xl:col-span-5 space-y-5">
          <div className="pw-panel rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-sm font-semibold text-[#F5F7FA]">
                {t('productAnalysisCard')}
              </h3>
              <select
                value={focusedProduct?.id ?? ''}
                onChange={(e) => setSelectedProdId(e.target.value)}
                className="rounded-md border border-white/10 bg-[#151E2B] px-2.5 py-1 text-[11px] text-[#F5F7FA] max-w-[190px]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {focusedProduct && (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg bg-[#080B12]/70 border border-white/[0.06] p-3.5">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#929BAD]">
                      {lang === 'uz' ? '7 kunlik tarixiy trend' : '7-Day Historical Trend'}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-mono text-base font-bold text-[#F5F7FA]">
                        {formatMoney(
                          focusedBest?.unitPrice ?? focusedProduct.currentPurchasePrice,
                          currency
                        )}
                      </span>
                      <Badge variant={focused7dPct <= 0 ? 'positive' : 'negative'}>
                        <TrendingDown size={11} />
                        {formatPercent(focused7dPct)}
                      </Badge>
                    </div>
                  </div>
                  <Sparkline
                    data={focusedProduct.history.slice(-14).map((h) => h.bestSupplier)}
                    color="#20D6C7"
                    width={84}
                    height={30}
                  />
                </div>

                <p className="text-xs leading-relaxed text-[#929BAD]">
                  <span className="font-semibold text-[#F5F7FA]">
                    {lang === 'uz' ? 'Xarid tavsiyasi:' : 'Purchasing Recommendation:'}
                  </span>{' '}
                  {focusedBest
                    ? lang === 'uz'
                      ? `${focusedBest.supplierName} eng past dona narxi va ${focusedBest.leadTimeDays} kunlik yetkazishni taklif qilmoqda. ${
                          focused7dPct < -2
                            ? "So'nggi pasayish zaxira to'ldirish uchun qulay imkoniyat yaratmoqda."
                            : "Narx 7 kunlik o'rtacha atrofida barqaror."
                        }`
                      : `${focusedBest.supplierName} offers the lowest unit price with ${focusedBest.leadTimeDays}-day delivery.`
                    : ''}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigateTo('comparison', { productId: focusedProduct.id })}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#151E2B] py-2 text-xs font-medium text-[#F5F7FA]"
                  >
                    <GitCompare size={13} className="text-[#20D6C7]" /> {t('compareOffers')}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('calculator', { productId: focusedProduct.id })}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#151E2B] py-2 text-xs font-medium text-[#F5F7FA]"
                  >
                    <Calculator size={13} className="text-[#8B5CF6]" /> {t('modelProfit')}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pw-panel rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap size={15} className="text-[#27D69B]" />
                <h3 className="font-display text-sm font-semibold text-[#F5F7FA]">
                  {t('highestMarginLeaders')}
                </h3>
              </div>
              <Badge variant="positive">{t('grossMargin')}</Badge>
            </div>

            <div className="space-y-2.5">
              {topMarginProducts.map((item, idx) => (
                <div
                  key={item.p.id}
                  className="flex items-center justify-between rounded-lg bg-[#151E2B]/70 border border-white/[0.06] px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] text-[#929BAD]">0{idx + 1}</span>
                    <span className="font-medium text-[#F5F7FA] truncate">{item.p.name}</span>
                  </div>
                  <span className="font-mono font-bold text-[#27D69B] shrink-0">
                    {item.margin.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
