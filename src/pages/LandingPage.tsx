import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bot,
  Building2,
  Calculator,
  Check,
  ChevronRight,
  Clock,
  FileBarChart2,
  GitCompare,
  Globe,
  History,
  Layers,
  Mail,
  MapPin,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingDown,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { BrandLogo, Badge, Sparkline } from '../components/ui/Primitives';
import { DashboardSection } from '../types';
import { formatMoney, formatShortDate } from '../utils/format';

const PARTICLES = [
  { left: '8%', top: '18%', delay: 0, dur: 6.5 },
  { left: '22%', top: '65%', delay: 1.4, dur: 7.2 },
  { left: '46%', top: '12%', delay: 0.8, dur: 5.8 },
  { left: '72%', top: '24%', delay: 2.1, dur: 6.8 },
  { left: '88%', top: '58%', delay: 0.4, dur: 7.5 },
  { left: '61%', top: '76%', delay: 1.7, dur: 6.1 },
];

export const LandingPage: React.FC = () => {
  const {
    lang,
    setLang,
    t,
    theme,
    toggleTheme,
    products,
    offers,
    suppliers,
    navigateTo,
    currency,
    setCurrency,
  } = useApp();

  const [heroProductIdx, setHeroProductIdx] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(2);

  const heroProducts = useMemo(() => products.slice(0, 3), [products]);
  const activeHeroProduct = heroProducts[heroProductIdx] ?? products[0];

  const heroChartData = useMemo(() => {
    if (!activeHeroProduct) return [];
    return activeHeroProduct.history.slice(-14).map((pt) => ({
      date: formatShortDate(pt.date),
      best: pt.bestSupplier,
      market: pt.supplierAvg,
      competitor: pt.competitorAvg,
    }));
  }, [activeHeroProduct]);

  const heroProductOffers = useMemo(() => {
    if (!activeHeroProduct) return [];
    return offers
      .filter((o) => o.productId === activeHeroProduct.id)
      .map((o) => ({
        ...o,
        supplierName: suppliers.find((s) => s.id === o.supplierId)?.name ?? 'Yetkazib beruvchi',
      }))
      .sort((a, b) => a.unitPrice - b.unitPrice)
      .slice(0, 3);
  }, [activeHeroProduct, offers, suppliers]);

  const bestHeroOffer = heroProductOffers[0];
  const heroDeltaPct = activeHeroProduct
    ? ((activeHeroProduct.currentPurchasePrice - activeHeroProduct.previousPurchasePrice) /
        activeHeroProduct.previousPurchasePrice) *
      100
    : -12;

  const workflowStages = useMemo(
    () =>
      lang === 'uz'
        ? [
            {
              id: 'data',
              step: '01',
              title: "Yetkazib beruvchi ma'lumoti",
              subtitle: 'Narxnomalar, CSV jadvallar, takliflar va kataloglar',
              badge: "YIG'ISH",
              payload: {
                label: "Xom ko'p-manbali narxnomalar",
                lines: [
                  'SilkRoad_Dek08.csv   → 418,000 UZS (MOQ 10)',
                  'ToshkentTech_Taklif  → 442,000 UZS (MOQ 5)',
                  'ApexImport_Partiya   → 431,000 UZS (MOQ 15)',
                ],
              },
            },
            {
              id: 'monitor',
              step: '02',
              title: 'Narx monitoringi',
              subtitle: 'Dona narxi + yetkazish + raqobatchilar taqqoslanishi',
              badge: 'KUZATUV',
              payload: {
                label: 'Yakuniy tannarx matritsasi',
                lines: [
                  'Eng past tannarx   : 427,000 UZS / dona',
                  "Ulgurji o'rtacha   : 445,200 UZS",
                  'TechnoMart chakana : 629,000 UZS (-7.4%)',
                ],
              },
            },
            {
              id: 'analyze',
              step: '03',
              title: 'Intellektual tahlil',
              subtitle: 'Trend anomaliyalari, marja farqi va xarid vaqti signali',
              badge: 'TAHLIL',
              payload: {
                label: 'Signal dvigateli natijasi',
                lines: [
                  "Narx anomaliyasi : 30 kunlik o'rtachadan -12.0% past",
                  'Yalpi marja      : +34.2% himoyalangan marja',
                  'Xarid oynasi     : Zaxira to‘ldirish uchun eng qulay payt',
                ],
              },
            },
            {
              id: 'decide',
              step: '04',
              title: 'Aqlli qarorlar',
              subtitle: 'Tezkor ogohlantirish, eng yaxshi hamkor va foyda prognozi',
              badge: 'IJRO',
              payload: {
                label: 'Tavsiya etilgan harakat',
                lines: [
                  "50 dona buyurtma → SilkRoad Distribution'ga o'tkazilsin",
                  "To'g'ridan-to'g'ri tejash → 1,425,000 UZS / buyurtma",
                  'Prognoz sof foyda         → 11,010,000 UZS',
                ],
              },
            },
          ]
        : [
            {
              id: 'data',
              step: '01',
              title: 'Supplier Data',
              subtitle: 'Price lists, CSV sheets, quotes & catalogs',
              badge: 'INGESTION',
              payload: {
                label: 'Raw Multi-Supplier Feed',
                lines: [
                  'SilkRoad_Dec08.csv → 418,000 UZS (MOQ 10)',
                  'ToshkentTech_Quote → 442,000 UZS (MOQ 5)',
                  'ApexImport_Batch   → 431,000 UZS (MOQ 15)',
                ],
              },
            },
            {
              id: 'monitor',
              step: '02',
              title: 'Price Monitoring',
              subtitle: 'Normalized unit cost + delivery + competitor benchmarks',
              badge: 'TRACKING',
              payload: {
                label: 'Normalized Landed Matrix',
                lines: [
                  'Best Landed Cost : 427,000 UZS / unit',
                  'Market Wholesale : 445,200 UZS avg',
                  'TechnoMart Retail: 629,000 UZS (-7.4%)',
                ],
              },
            },
            {
              id: 'analyze',
              step: '03',
              title: 'Intelligent Analysis',
              subtitle: 'Trend anomalies, margin spread & buy-timing signals',
              badge: 'INTELLIGENCE',
              payload: {
                label: 'Signal Engine Output',
                lines: [
                  'Price Anomaly : -12.0% below 30-day average',
                  'Margin Spread : +34.2% gross margin locked',
                  'Buy Window    : Optimal restock window open',
                ],
              },
            },
            {
              id: 'decide',
              step: '04',
              title: 'Smart Decisions',
              subtitle: 'Instant alerts, best supplier pick & profit projection',
              badge: 'EXECUTION',
              payload: {
                label: 'Recommended Action',
                lines: [
                  'Switch 50-unit PO → SilkRoad Distribution',
                  'Direct Cost Saved → 1,425,000 UZS / order',
                  'Net Profit Yield  → 11,010,000 UZS projected',
                ],
              },
            },
          ],
    [lang]
  );

  const featureItems: {
    title: string;
    desc: string;
    section: DashboardSection;
    icon: React.ReactNode;
    visual: React.ReactNode;
    span?: string;
  }[] = [
    {
      title: lang === 'uz' ? 'Aqlli Narx Solishtirish' : 'Smart Price Comparison',
      desc:
        lang === 'uz'
          ? 'Dona narxi, MOQ va yetkazish xarajatlarini yonma-yon solishtirib, eng arzon yakuniy tannarxni toping.'
          : 'Compare unit cost, MOQ, and delivery fees side-by-side to isolate true landed cost.',
      section: 'comparison',
      icon: <GitCompare size={16} />,
      span: 'lg:col-span-2',
      visual: (
        <div className="mt-4 space-y-2 rounded-lg bg-[#080B12]/90 border border-white/[0.07] p-3">
          {[
            { name: 'SilkRoad Distribution', price: '418,000 UZS', tag: t('bestDeal'), best: true },
            { name: 'Apex Electronics Import', price: '431,000 UZS', tag: '+3.1%', best: false },
            { name: 'Toshkent Tech Ulgurji', price: '442,000 UZS', tag: '+5.7%', best: false },
          ].map((row) => (
            <div
              key={row.name}
              className={`flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs ${
                row.best
                  ? 'bg-[#20D6C7]/10 border border-[#20D6C7]/35 text-[#F5F7FA]'
                  : 'bg-white/[0.02] border border-white/[0.04] text-[#929BAD]'
              }`}
            >
              <span className="truncate font-medium">{row.name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[11px]">{row.price}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    row.best ? 'bg-[#20D6C7]/20 text-[#20D6C7]' : 'bg-white/[0.06] text-[#929BAD]'
                  }`}
                >
                  {row.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: lang === 'uz' ? 'Raqobatchilar Kuzatuvi' : 'Competitor Tracker',
      desc:
        lang === 'uz'
          ? "Qo'lda kiritish, CSV import yoki API kanallar orqali raqobatchi narxlarini kuzatib, marjangizni himoya qiling."
          : 'Log retail shifts via manual entry, CSV sheets, or API-ready channels to protect your margin.',
      section: 'competitors',
      icon: <Target size={16} />,
      visual: (
        <div className="mt-4 rounded-lg bg-[#080B12]/90 border border-white/[0.07] p-3">
          <div className="flex items-center justify-between text-[11px] text-[#929BAD]">
            <span>TechnoMart Savdo</span>
            <span className="font-mono text-[#FF647C]">-7.4%</span>
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div>
              <div className="text-sm font-mono font-semibold text-[#F5F7FA]">629,000 UZS</div>
              <div className="text-[10px] text-[#929BAD]">
                {lang === 'uz' ? 'sizning narxingiz: 649,000' : 'vs. 649,000 your listing'}
              </div>
            </div>
            <Sparkline data={[690, 685, 679, 679, 650, 629]} color="#FF647C" width={68} height={24} />
          </div>
        </div>
      ),
    },
    {
      title: lang === 'uz' ? 'Aqlli Narx Ogohlantirishlari' : 'Intelligent Price Alerts',
      desc:
        lang === 'uz'
          ? 'Yetkazib beruvchi narxni tushirishi yoki raqobatchi arzonlashtirishi bilanoq darhol xabar oling.'
          : 'Automated threshold rules notify you the moment a supplier drops price or a rival undercuts.',
      section: 'alerts',
      icon: <Bell size={16} />,
      visual: (
        <div className="mt-4 space-y-1.5 rounded-lg bg-[#080B12]/90 border border-white/[0.07] p-3">
          <div className="flex items-center gap-2 text-[11px] text-[#27D69B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#27D69B]" />
            <span className="font-medium truncate">
              {lang === 'uz' ? 'Quloqchin ANC Pro −12.0%' : 'Headphones ANC Pro −12.0%'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#20D6C7]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#20D6C7]" />
            <span className="font-medium truncate">
              {lang === 'uz' ? 'Xaridda 1.35M UZS tejash' : 'Save 1.35M UZS on restock'}
            </span>
          </div>
        </div>
      ),
    },
    {
      title: lang === 'uz' ? 'Tarixiy Narx Tahlili' : 'Historical Price Analytics',
      desc:
        lang === 'uz'
          ? "Mavsumiy pasayishlar va 90 kunlik tebranishlarni ko'rib, xarid vaqtini aniq belgilang."
          : 'Spot seasonal troughs, track 90-day volatility, and time bulk inventory purchases accurately.',
      section: 'history',
      icon: <History size={16} />,
      visual: (
        <div className="mt-4 rounded-lg bg-[#080B12]/90 border border-white/[0.07] p-3">
          <div className="flex items-center justify-between text-[10px] text-[#929BAD] mb-2">
            <span>{lang === 'uz' ? '30 kunlik ulgurji egri' : '30D Wholesale Curve'}</span>
            <span className="text-[#27D69B] font-mono">
              {lang === 'uz' ? '30 kunlik minimum' : 'Near 30D Low'}
            </span>
          </div>
          <Sparkline data={[475, 468, 462, 470, 455, 444, 439, 425, 418]} color="#20D6C7" width={190} height={32} />
        </div>
      ),
    },
    {
      title: lang === 'uz' ? 'AI Biznes Maslahatchi' : 'AI Business Advisor',
      desc:
        lang === 'uz'
          ? "Ishchi muhit ma'lumotlari asosida marja, xarid vaqti va hamkor tanlash bo'yicha tezkor javoblar oling."
          : 'Ask direct questions about margins, timing, and supplier switches backed by workspace telemetry.',
      section: 'advisor',
      icon: <Bot size={16} />,
      span: 'lg:col-span-2',
      visual: (
        <div className="mt-4 rounded-lg bg-[#080B12]/90 border border-[#8B5CF6]/25 p-3">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
            <Sparkles size={11} />{' '}
            {lang === 'uz' ? 'Kontekstual Tavsiya · Demo Dvigatel' : 'Contextual Recommendation · Demo Engine'}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#F5F7FA]/90">
            {lang === 'uz' ? (
              <>
                “SilkRoad Distribution <span className="text-[#20D6C7]">ANC Pro Quloqchin</span> uchun eng past tannarxni taklif qilmoqda — 7 kunda 12% arzonlashdi. Bugun 50 dona buyurtma berish yalpi marjani <span className="text-[#27D69B] font-mono">35.6%</span> ga yetkazadi.”
              </>
            ) : (
              <>
                “SilkRoad Distribution offers the lowest landed cost for <span className="text-[#20D6C7]">ANC Pro Headphones</span> — down 12% in 7 days. Reordering 50 units today increases gross margin to <span className="text-[#27D69B] font-mono">35.6%</span>.”
              </>
            )}
          </p>
        </div>
      ),
    },
    {
      title: lang === 'uz' ? 'Yetkazib Beruvchilar Bazasi' : 'Supplier Database',
      desc:
        lang === 'uz'
          ? 'Hamkorlar, MOQ shartlari, yetkazib berish muddati, to‘lov tartibi va ishonchlilik reytingini bir joyda saqlang.'
          : 'Centralize wholesale partners, MOQs, lead times, payment terms, and reliability scores.',
      section: 'suppliers',
      icon: <Building2 size={16} />,
      visual: (
        <div className="mt-4 flex items-center justify-between rounded-lg bg-[#080B12]/90 border border-white/[0.07] p-3">
          <div>
            <div className="text-xs font-semibold text-[#F5F7FA]">
              {lang === 'uz' ? '6 ta tasdiqlangan hamkor' : '6 Verified Suppliers'}
            </div>
            <div className="text-[10px] text-[#929BAD]">
              {lang === 'uz' ? "O'rtacha yetkazish: 1.8 kun" : 'Avg lead time: 1.8 days'}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-mono font-semibold text-[#27D69B]">4.8 ★</div>
            <div className="text-[10px] text-[#929BAD]">
              {lang === 'uz' ? 'Ishonchlilik' : 'Reliability'}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: lang === 'uz' ? 'Foyda Kalkulyatori' : 'Profit Calculator',
      desc:
        lang === 'uz'
          ? "Xarid narxi, yetkazish xarajati, zararsizlik nuqtasi va partiya bo'yicha sof marjani jonli hisoblang."
          : 'Model unit economics, delivery fees, break-even selling price, and net batch margin live.',
      section: 'calculator',
      icon: <Calculator size={16} />,
      visual: (
        <div className="mt-4 rounded-lg bg-[#080B12]/90 border border-white/[0.07] p-3">
          <div className="flex justify-between text-[11px] mb-1.5">
            <span className="text-[#929BAD]">{lang === 'uz' ? 'Prognoz sof marja' : 'Projected Net Margin'}</span>
            <span className="font-mono font-semibold text-[#27D69B]">34.8%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden flex">
            <div className="h-full w-[58%] bg-[#8B5CF6]/70" />
            <div className="h-full w-[7%] bg-amber-400/70" />
            <div className="h-full w-[35%] bg-[#27D69B]" />
          </div>
        </div>
      ),
    },
    {
      title: lang === 'uz' ? 'Bozor Razvedkasi Hisobotlari' : 'Market Intelligence Reports',
      desc:
        lang === 'uz'
          ? 'Kategoriya marjalari, yetkazib beruvchi auditi va raqobatchi farqlari hisobotini CSV da yuklab oling.'
          : 'Export executive category margin sheets, supplier savings audits, and competitor benchmarks.',
      section: 'reports',
      icon: <FileBarChart2 size={16} />,
      visual: (
        <div className="mt-4 flex items-center justify-between rounded-lg bg-[#080B12]/90 border border-white/[0.07] p-3">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#F5F7FA]">
              {lang === 'uz' ? 'Q4 Xarid Auditi' : 'Q4 Procurement Audit'}
            </div>
            <div className="text-[10px] text-[#929BAD]">
              {lang === 'uz' ? 'CSV · Chop etishga tayyor' : 'CSV · Printable Brief'}
            </div>
          </div>
          <span className="rounded bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 px-2 py-1 text-[10px] font-semibold text-[#C4B5FD]">
            {lang === 'uz' ? 'Eksport tayyor' : 'Export Ready'}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#080B12] text-[#F5F7FA] overflow-x-hidden">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#080B12]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 h-16">
          <BrandLogo subtitle={t('brandSub')} />

          <nav className="hidden lg:flex items-center gap-7 text-xs font-medium text-[#929BAD]">
            <a href="#problem" className="hover:text-[#F5F7FA] transition-colors">
              {t('navProblem')}
            </a>
            <a href="#solution" className="hover:text-[#F5F7FA] transition-colors">
              {t('navSolution')}
            </a>
            <a href="#features" className="hover:text-[#F5F7FA] transition-colors">
              {t('navFeatures')}
            </a>
            <a href="#how-it-works" className="hover:text-[#F5F7FA] transition-colors">
              {t('navHowItWorks')}
            </a>
          </nav>

          {/* Navbar Controls: Language + Theme + Currency + CTA */}
          <div className="flex items-center gap-2">
            {/* Language Switcher (UZ / EN) */}
            <div
              className="flex items-center rounded-lg border border-white/10 bg-[#101622] p-0.5"
              role="group"
              aria-label="Tilni almashtirish"
            >
              <button
                type="button"
                onClick={() => setLang('uz')}
                className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  lang === 'uz'
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-[#929BAD] hover:text-[#F5F7FA]'
                }`}
              >
                UZ
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  lang === 'en'
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-[#929BAD] hover:text-[#F5F7FA]'
                }`}
              >
                EN
              </button>
            </div>

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#101622] px-2.5 py-1.5 text-xs font-medium text-[#F5F7FA] hover:border-[#20D6C7]/45 transition-colors"
              title={theme === 'dark' ? t('switchToLight') : t('switchToDark')}
              aria-label={theme === 'dark' ? t('switchToLight') : t('switchToDark')}
            >
              {theme === 'dark' ? (
                <Sun size={14} className="text-amber-400" />
              ) : (
                <Moon size={14} className="text-[#7C3AED]" />
              )}
              <span className="hidden sm:inline text-[11px]">
                {theme === 'dark' ? t('themeLight') : t('themeDark')}
              </span>
            </button>

            {/* Currency Toggle */}
            <button
              type="button"
              onClick={() => setCurrency(currency === 'UZS' ? 'USD' : 'UZS')}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#101622] px-2.5 py-1.5 text-[11px] font-mono text-[#929BAD] hover:text-[#F5F7FA] transition-colors"
              title={t('currencySwitch')}
            >
              <Globe size={12} className="text-[#20D6C7]" />
              {currency}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('overview')}
              className="rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 transition-all active:scale-[0.98]"
            >
              <span className="flex items-center gap-1.5">
                {t('launchPlatform')}
                <ArrowRight size={13} />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-14 pb-20 lg:pt-20 lg:pb-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 pw-grid-bg opacity-70" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-pw-radial" />

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              style={{ left: p.left, top: p.top }}
              animate={{ y: [-10, 12, -10], opacity: [0.2, 0.7, 0.2] }}
              transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute h-1.5 w-1.5 rounded-full bg-[#20D6C7]"
            />
          ))}
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#101622]/90 px-3.5 py-1.5 text-[11px]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#27D69B] animate-pulse" />
              <span className="text-[#F5F7FA]/90 font-medium">{t('corePromise')}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-6 font-display text-4xl sm:text-5xl lg:text-[60px] font-extrabold tracking-[-0.03em] leading-[1.08] text-[#F5F7FA]"
            >
              {t('heroTitle1')}{' '}
              <span className="pw-gradient-text block sm:inline">{t('heroTitle2')}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mx-auto mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#929BAD]"
            >
              {t('heroSubtitle')}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => navigateTo('overview')}
                className="pw-btn-primary inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-6 py-3 text-sm font-semibold text-[#080B12] shadow-lg shadow-[#8B5CF6]/20 hover:opacity-95 transition-all active:scale-[0.98]"
              >
                {t('startMonitoring')}
                <ArrowRight size={16} />
              </button>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#101622] px-6 py-3 text-sm font-semibold text-[#F5F7FA] hover:border-white/25 hover:bg-[#151E2B] transition-all"
              >
                {t('explorePlatform')}
                <ChevronRight size={16} className="text-[#929BAD]" />
              </a>
            </motion.div>
          </div>

          {/* INTERACTIVE LIVE MARKET INTELLIGENCE PREVIEW */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="relative mt-16 lg:mt-20"
          >
            {/* Floating price cards (Desktop, non-overlapping) */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden xl:flex items-center gap-3 absolute -top-6 left-8 z-20 rounded-xl bg-[#151E2B]/95 border border-[#27D69B]/35 px-3.5 py-2.5 shadow-2xl pointer-events-none"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#27D69B]/15 text-[#27D69B]">
                <TrendingDown size={16} />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#929BAD]">
                  {t('bestDealSignal')}
                </div>
                <div className="text-xs font-mono font-semibold text-[#27D69B]">
                  {heroDeltaPct.toFixed(1)}% {t('wholesaleDrop')}
                </div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden xl:flex items-center gap-3 absolute -bottom-6 right-8 z-20 rounded-xl bg-[#151E2B]/95 border border-[#8B5CF6]/35 px-3.5 py-2.5 shadow-2xl pointer-events-none"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6]/20 text-[#C4B5FD]">
                <Zap size={16} />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#929BAD]">
                  {t('restockSavings')}
                </div>
                <div className="text-xs font-mono font-semibold text-[#F5F7FA]">
                  +{formatMoney(1425000, currency, true)}
                </div>
              </div>
            </motion.div>

            {/* Main Terminal Frame */}
            <div className="rounded-2xl border border-white/10 bg-[#101622] shadow-[0_30px_90px_-24px_rgba(0,0,0,0.45)] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B0F19] px-4 sm:px-6 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  </div>
                  <div className="h-4 w-px bg-white/10" />
                  <span className="font-mono text-[11px] text-[#929BAD]">
                    pricewise.uz / bozor-razvedkasi / jonli-namuna
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#27D69B]/10 border border-[#27D69B]/25 px-2.5 py-0.5 text-[10px] font-medium text-[#27D69B]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#27D69B] animate-pulse" />
                    {t('demoTelemetry')}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigateTo('comparison', { productId: activeHeroProduct?.id })}
                    className="text-[11px] font-medium text-[#20D6C7] hover:underline"
                  >
                    {t('openFullMatrix')}
                  </button>
                </div>
              </div>

              {/* Product Switcher Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#101622] px-4 sm:px-6 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {heroProducts.map((prod, idx) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => setHeroProductIdx(idx)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                        idx === heroProductIdx
                          ? 'bg-[#151E2B] text-[#F5F7FA] border border-[#8B5CF6]/45 shadow-sm'
                          : 'text-[#929BAD] hover:text-[#F5F7FA] border border-transparent'
                      }`}
                    >
                      {prod.name}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-[#929BAD]">
                  SKU: {activeHeroProduct?.sku}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
                <div className="lg:col-span-8 p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-[#929BAD]">
                        {t('heroChartTitle')}
                      </div>
                      <div className="mt-1 flex items-baseline gap-3">
                        <span className="font-mono text-2xl sm:text-3xl font-bold text-[#F5F7FA] tabular-nums">
                          {activeHeroProduct ? formatMoney(activeHeroProduct.currentPurchasePrice, currency) : '—'}
                        </span>
                        <Badge variant={heroDeltaPct <= 0 ? 'positive' : 'negative'}>
                          {heroDeltaPct <= 0 ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                          {heroDeltaPct.toFixed(1)}% {t('vsPriorWeek')}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#929BAD]">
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
                  </div>

                  <div className="h-[240px] sm:h-[270px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={heroChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="heroBestFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#20D6C7" stopOpacity={0.28} />
                            <stop offset="100%" stopColor="#20D6C7" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="heroMarketFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.18} />
                            <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="date"
                          stroke="#64748B"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          minTickGap={24}
                        />
                        <YAxis
                          stroke="#64748B"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          width={58}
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
                            name === 'best'
                              ? t('bestSupplier')
                              : name === 'market'
                              ? t('marketAvg')
                              : t('competitorRetail'),
                          ]}
                        />
                        <Area
                          type="monotone"
                          dataKey="competitor"
                          stroke="#FF647C"
                          strokeWidth={1.6}
                          strokeDasharray="4 4"
                          fill="none"
                        />
                        <Area
                          type="monotone"
                          dataKey="market"
                          stroke="#8B5CF6"
                          strokeWidth={2}
                          fill="url(#heroMarketFill)"
                        />
                        <Area
                          type="monotone"
                          dataKey="best"
                          stroke="#20D6C7"
                          strokeWidth={2.4}
                          fill="url(#heroBestFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between bg-[#0D131F]">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#929BAD]">
                        {t('activeSupplierOffers')}
                      </span>
                      <Badge variant="cyan">{t('ranked')}</Badge>
                    </div>

                    <div className="space-y-2.5">
                      {heroProductOffers.map((offer, i) => (
                        <div
                          key={offer.id}
                          className={`rounded-lg p-3 transition-colors ${
                            i === 0 ? 'pw-best-deal' : 'bg-[#151E2B]/70 border border-white/[0.06]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#F5F7FA] truncate">
                              {offer.supplierName}
                            </span>
                            {i === 0 && (
                              <span className="rounded bg-[#20D6C7]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#20D6C7]">
                                {t('bestDeal')}
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 flex items-baseline justify-between">
                            <span className="font-mono text-sm font-bold text-[#F5F7FA]">
                              {formatMoney(offer.unitPrice, currency)}
                            </span>
                            <span className="text-[11px] text-[#929BAD]">
                              MOQ {offer.minOrderQty} · {offer.leadTimeDays} {t('deliveryShort')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 rounded-lg border border-white/[0.08] bg-[#151E2B] p-3.5">
                    <div className="flex items-center justify-between text-[11px] text-[#929BAD]">
                      <span>{t('estGrossMargin')}</span>
                      <span className="font-mono font-semibold text-[#27D69B]">
                        {activeHeroProduct && bestHeroOffer
                          ? `${(((activeHeroProduct.sellingPrice - bestHeroOffer.unitPrice) / activeHeroProduct.sellingPrice) * 100).toFixed(1)}%`
                          : '35.6%'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('overview')}
                      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md bg-white/[0.07] hover:bg-white/[0.12] py-2 text-xs font-medium text-[#F5F7FA] transition-colors"
                    >
                      {t('inspectWorkspace')}
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* PROBLEM SECTION */}
      <section id="problem" className="py-20 lg:py-28 border-t border-white/[0.06] bg-[#0A0E17]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#20D6C7]">
              {t('sec01Tag')}
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#F5F7FA]">
              {t('sec01Title')}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#929BAD]">{t('sec01Sub')}</p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div whileHover={{ y: -4 }} className="pw-panel rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#929BAD]">{t('prob1Tag')}</span>
                  <Clock size={16} className="text-[#8B5CF6]" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#F5F7FA]">{t('prob1Title')}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#929BAD]">{t('prob1Desc')}</p>
              </div>
              <div className="mt-6 rounded-lg bg-[#080B12] border border-white/[0.06] p-3.5 space-y-2">
                {[
                  { src: 'Telegram @optom_chat', status: lang === 'uz' ? 'Tartibsiz PDF' : 'Unstructured PDF', width: 'w-4/5' },
                  { src: 'Narxnoma_Yakuniy_v9.xlsx', status: lang === 'uz' ? '4 kun eskirgan' : 'Outdated 4d ago', width: 'w-2/3' },
                  { src: lang === 'uz' ? "Telefon qo'ng'iroq yozuvlari" : 'Phone quote notes', status: lang === 'uz' ? 'Tarix yo‘q' : 'No history', width: 'w-1/2' },
                ].map((item) => (
                  <div key={item.src} className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="font-mono text-[#F5F7FA]/80">{item.src}</span>
                      <span className="text-[#FF647C]">{item.status}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.05] overflow-hidden">
                      <div className={`h-full ${item.width} rounded-full bg-[#8B5CF6]/55`} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -4 }} className="pw-panel rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#929BAD]">{t('prob2Tag')}</span>
                  <Activity size={16} className="text-[#20D6C7]" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#F5F7FA]">{t('prob2Title')}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#929BAD]">{t('prob2Desc')}</p>
              </div>
              <div className="mt-6 rounded-lg bg-[#080B12] border border-white/[0.06] p-3.5">
                <div className="flex items-center justify-between text-[10px] mb-2">
                  <span className="text-[#929BAD]">{t('dipWindowLabel')}</span>
                  <span className="font-mono text-[#FF647C]">{t('noticedLate')}</span>
                </div>
                <div className="relative flex items-end gap-1.5 h-16 pt-2">
                  {[68, 65, 62, 34, 38, 60, 66].map((h, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                      <div
                        style={{ height: `${h}%` }}
                        className={`w-full rounded-sm ${
                          idx === 3 || idx === 4
                            ? 'bg-[#20D6C7]/80 border border-[#20D6C7]'
                            : 'bg-white/[0.09]'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -4 }} className="pw-panel rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#929BAD]">{t('prob3Tag')}</span>
                  <TrendingDown size={16} className="text-[#FF647C]" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#F5F7FA]">{t('prob3Title')}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#929BAD]">{t('prob3Desc')}</p>
              </div>
              <div className="mt-6 rounded-lg bg-[#080B12] border border-white/[0.06] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#929BAD]">{t('unoptimizedMargin')}</span>
                  <span className="font-mono text-[#FF647C]">19.4%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div className="h-full w-[54%] bg-[#FF647C]/70 rounded-full" />
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#929BAD]">{t('optimizedMargin')}</span>
                  <span className="font-mono text-[#27D69B]">34.2%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div className="h-full w-[88%] bg-gradient-to-r from-[#8B5CF6] to-[#27D69B] rounded-full" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SOLUTION PIPELINE SECTION */}
      <section id="solution" className="py-20 lg:py-28 border-t border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8B5CF6]">
                {t('sec02Tag')}
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em]">
                {t('sec02Title')}
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#929BAD]">{t('sec02Sub')}</p>
          </div>

          <div className="mt-12 relative">
            <div className="hidden lg:block absolute top-11 left-[10%] right-[10%] h-[2px] bg-white/[0.08]">
              <motion.div
                className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7]"
                initial={false}
                animate={{ width: `${(activeStageIdx / (workflowStages.length - 1)) * 100}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
              {workflowStages.map((stage, idx) => {
                const isActive = idx === activeStageIdx;
                const isPast = idx < activeStageIdx;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStageIdx(idx)}
                    className={`text-left rounded-xl p-5 border transition-all ${
                      isActive
                        ? 'bg-[#151E2B] border-[#20D6C7]/50 shadow-pw-accent'
                        : 'bg-[#101622] border-white/[0.07] hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg font-mono text-xs font-bold border ${
                          isActive
                            ? 'bg-gradient-to-br from-[#8B5CF6] to-[#20D6C7] text-white border-transparent'
                            : isPast
                            ? 'bg-[#27D69B]/15 text-[#27D69B] border-[#27D69B]/30'
                            : 'bg-[#080B12] text-[#929BAD] border-white/10'
                        }`}
                      >
                        {isPast ? <Check size={14} /> : stage.step}
                      </span>
                      <span className="font-mono text-[10px] tracking-wider text-[#929BAD]">
                        {stage.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-[#F5F7FA]">
                      {stage.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#929BAD]">{stage.subtitle}</p>
                  </button>
                );
              })}
            </div>

            <motion.div
              key={`${lang}-${workflowStages[activeStageIdx].id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-6 rounded-xl bg-[#101622] border border-white/10 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="accent">
                    {t('stageLabel')} {workflowStages[activeStageIdx].step}
                  </Badge>
                  <span className="text-xs font-semibold text-[#F5F7FA]">
                    {workflowStages[activeStageIdx].payload.label}
                  </span>
                </div>
                <div className="mt-3 space-y-1.5 font-mono text-xs text-[#929BAD]">
                  {workflowStages[activeStageIdx].payload.lines.map((line) => (
                    <div key={line} className="flex items-center gap-2">
                      <span className="text-[#20D6C7]">›</span>
                      <span className="text-[#F5F7FA]/90">{line}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigateTo('overview')}
                className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#151E2B] hover:bg-[#1A2434] border border-white/12 px-4 py-2.5 text-xs font-semibold text-[#F5F7FA] transition-colors"
              >
                {t('tryLiveDashboard')}
                <ArrowRight size={14} className="text-[#20D6C7]" />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FEATURES BENTO SECTION */}
      <section id="features" className="py-20 lg:py-28 border-t border-white/[0.06] bg-[#0A0E17]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#20D6C7]">
              {t('sec03Tag')}
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em]">
              {t('sec03Title')}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#929BAD]">{t('sec03Sub')}</p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {featureItems.map((feat) => (
              <motion.button
                key={feat.title}
                type="button"
                whileHover={{ y: -3 }}
                onClick={() => navigateTo(feat.section)}
                className={`group text-left rounded-xl pw-panel p-5 flex flex-col justify-between hover:border-[#8B5CF6]/40 transition-all ${
                  feat.span ?? ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#151E2B] border border-white/10 text-[#20D6C7] group-hover:border-[#20D6C7]/40 transition-colors">
                      {feat.icon}
                    </div>
                    <ArrowUpRight
                      size={15}
                      className="text-[#929BAD] group-hover:text-[#F5F7FA] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#F5F7FA]">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#929BAD]">{feat.desc}</p>
                </div>
                {feat.visual}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 lg:py-28 border-t border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8B5CF6]">
              {t('sec04Tag')}
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em]">
              {t('sec04Title')}
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { num: '01', title: t('step1Title'), desc: t('step1Desc'), metric: t('step1Metric') },
              { num: '02', title: t('step2Title'), desc: t('step2Desc'), metric: t('step2Metric') },
              { num: '03', title: t('step3Title'), desc: t('step3Desc'), metric: t('step3Metric') },
            ].map((step) => (
              <div
                key={step.num}
                className="relative rounded-xl bg-[#101622] border border-white/[0.08] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl font-extrabold tracking-tight text-white/15">
                    {step.num}
                  </span>
                  <Badge variant="default">{step.metric}</Badge>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-[#F5F7FA]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#929BAD]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 lg:py-24 border-t border-white/[0.06]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#101622] px-6 py-14 sm:px-12 sm:py-16 text-center">
            <div className="pointer-events-none absolute inset-0 bg-pw-gradient-subtle opacity-60" />
            <div className="pointer-events-none absolute inset-0 pw-dot-bg opacity-50" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#080B12]/70 px-3 py-1 text-[11px] text-[#20D6C7]">
                <ShieldCheck size={13} />
                {t('corePromise')}
              </div>
              <h2 className="mt-5 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] text-[#F5F7FA]">
                {t('finalCtaTitle')}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-[#929BAD]">
                {t('finalCtaSub')}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('overview')}
                  className="pw-btn-primary inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-7 py-3.5 text-sm font-semibold text-[#080B12] hover:opacity-95 transition-all active:scale-[0.98]"
                >
                  {t('explorePricewise')}
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('calculator')}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#080B12]/80 px-6 py-3.5 text-sm font-semibold text-[#F5F7FA] hover:bg-[#151E2B] transition-colors"
                >
                  {t('tryCalculator')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.07] bg-[#06090F] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-1">
              <BrandLogo subtitle={t('brandSub')} />
              <p className="mt-3 text-xs leading-relaxed text-[#929BAD]">{t('footerDesc')}</p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F5F7FA]">
                {t('footerPlatform')}
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#929BAD]">
                <li>
                  <button type="button" onClick={() => navigateTo('comparison')} className="hover:text-[#F5F7FA]">
                    {t('nav_comparison')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('competitors')} className="hover:text-[#F5F7FA]">
                    {t('nav_competitors')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('advisor')} className="hover:text-[#F5F7FA]">
                    {t('nav_advisor')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('calculator')} className="hover:text-[#F5F7FA]">
                    {t('nav_calculator')}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F5F7FA]">
                {t('footerCompany')}
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#929BAD]">
                <li>
                  <button type="button" onClick={() => navigateTo('reports')} className="hover:text-[#F5F7FA]">
                    {t('nav_reports')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('settings')} className="hover:text-[#F5F7FA]">
                    {t('nav_settings')}
                  </button>
                </li>
                <li>
                  <span className="text-[#929BAD]/80">Algorix Team · Product Studio</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F5F7FA]">
                {t('footerContact')}
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#929BAD]">
                <li className="flex items-center gap-2">
                  <Mail size={13} className="text-[#20D6C7]" />
                  hello@pricewise.uz
                </li>
                <li className="flex items-center gap-2">
                  <MapPin size={13} className="text-[#8B5CF6]" />
                  {lang === 'uz' ? "Toshkent, O'zbekiston" : 'Tashkent, Uzbekistan'}
                </li>
                <li className="flex items-center gap-2">
                  <Layers size={13} className="text-[#929BAD]" />
                  Telegram: @pricewise_intel
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-[11px] text-[#929BAD]">
            <span>© {new Date().getFullYear()} {t('footerRights')}</span>
            <span className="font-mono">{t('footerDemoNote')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
