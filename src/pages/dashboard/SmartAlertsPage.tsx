import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Play,
  Plus,
  Sliders,
  Trash2,
  TrendingDown,
  TrendingUp,
  Zap,
  Target,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, EmptyState, Modal } from '../../components/ui/Primitives';
import { AlertRuleCondition, AlertType } from '../../types';
import { formatMoney } from '../../utils/format';

export const SmartAlertsPage: React.FC = () => {
  const {
    lang,
    t,
    alerts,
    alertRules,
    products,
    currency,
    markAlertRead,
    markAllAlertsRead,
    dismissAlert,
    addAlertRule,
    toggleAlertRule,
    deleteAlertRule,
    triggerSampleAlert,
    navigateTo,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'unread' | AlertType>('all');
  const [ruleModal, setRuleModal] = useState(false);

  const [ruleName, setRuleName] = useState('');
  const [condition, setCondition] = useState<AlertRuleCondition>('price_drop_percent');
  const [threshold, setThreshold] = useState('10');
  const [productId, setProductId] = useState<string>('all');
  const [inApp, setInApp] = useState(true);
  const [email, setEmail] = useState(true);
  const [telegram, setTelegram] = useState(false);
  const [error, setError] = useState('');

  const conditionLabels: Record<AlertRuleCondition, string> =
    lang === 'uz'
      ? {
          price_drop_percent: 'Ulgurji narx kamida (%) ga tushganda xabar berish',
          price_exceeds_amount: 'Narx belgilangan summadan (UZS) oshganda xabar berish',
          competitor_price_change: "Raqobatchi narxni kamida (%) ga o'zgartirganda",
          supplier_better_deal: 'Boshqa yetkazib beruvchi kamida (%) arzon taklif bersa',
        }
      : {
          price_drop_percent: 'Notify when wholesale price drops by ≥ (%)',
          price_exceeds_amount: 'Notify when price exceeds threshold (UZS)',
          competitor_price_change: 'Notify when competitor changes price by ≥ (%)',
          supplier_better_deal: 'Notify when another supplier beats cost by ≥ (%)',
        };

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (filter === 'unread') return !a.read;
      if (filter === 'all') return true;
      return a.type === filter;
    });
  }, [alerts, filter]);

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(threshold);
    if (!ruleName.trim() || !Number.isFinite(num) || num <= 0) {
      setError(
        lang === 'uz'
          ? 'Qoida nomi va musbat chegara qiymatini kiriting.'
          : 'Rule name and positive threshold value are required.'
      );
      return;
    }
    addAlertRule({
      name: ruleName.trim(),
      condition,
      threshold: num,
      productId,
      active: true,
      channels: { inApp, email, telegram },
    });
    setRuleName('');
    setThreshold('10');
    setError('');
    setRuleModal(false);
  };

  const getAlertIcon = (type: AlertType) => {
    if (type === 'price_drop') return <TrendingDown size={16} className="text-[#27D69B]" />;
    if (type === 'price_increase') return <TrendingUp size={16} className="text-[#FF647C]" />;
    if (type === 'competitor_change') return <Target size={16} className="text-[#8B5CF6]" />;
    return <Zap size={16} className="text-[#20D6C7]" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
            {t('alTag')}
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t('alTitle')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('alSub')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={markAllAlertsRead}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#151E2B] px-3.5 py-2 text-xs font-medium text-[#F5F7FA]"
          >
            <CheckCheck size={14} className="text-[#20D6C7]" />
            {t('markAllRead')}
          </button>
          <button
            type="button"
            onClick={() => {
              setError('');
              setRuleModal(true);
            }}
            className="pw-btn-primary inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-4 py-2 text-xs font-semibold text-[#080B12]"
          >
            <Plus size={14} />
            {t('createRule')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `${t('tabAll')} (${alerts.length})` },
                { id: 'unread', label: `${t('tabUnread')} (${alerts.filter((a) => !a.read).length})` },
                { id: 'price_drop', label: t('tabDrops') },
                { id: 'competitor_change', label: t('tabCompetitors') },
                { id: 'savings_opportunity', label: t('tabSavings') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                  filter === tab.id
                    ? 'bg-[#151E2B] text-[#F5F7FA] border-[#8B5CF6]/50'
                    : 'bg-[#101622] text-[#929BAD] border-white/[0.07] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredAlerts.length === 0 ? (
            <EmptyState
              icon={<Bell size={20} />}
              title={lang === 'uz' ? "Ushbu bo'limda bildirishnoma yo'q" : 'No notifications'}
              description={
                lang === 'uz'
                  ? "O'ng tarafdagi istalgan qoidada «Sinash» tugmasini bosib jonli ogohlantirishni tekshiring."
                  : 'Click Test on any rule to trigger a live notification.'
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredAlerts.map((alt) => (
                <div
                  key={alt.id}
                  className={`rounded-xl border p-4 transition-all ${
                    alt.read
                      ? 'bg-[#101622] border-white/[0.07]'
                      : 'bg-[#151E2B] border-[#8B5CF6]/35 shadow-pw-card'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#080B12] border border-white/10">
                      {getAlertIcon(alt.type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {!alt.read && <span className="h-2 w-2 rounded-full bg-[#20D6C7]" />}
                          <h3 className="text-sm font-semibold text-[#F5F7FA]">{alt.title}</h3>
                        </div>
                        <span className="font-mono text-[10px] text-[#929BAD]">{alt.timestamp}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#929BAD]">{alt.description}</p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {alt.impactAmount && (
                            <Badge variant="positive">
                              {t('saveMonthly')}: {formatMoney(alt.impactAmount, currency)}
                            </Badge>
                          )}
                          {alt.productId && (
                            <button
                              type="button"
                              onClick={() => navigateTo('comparison', { productId: alt.productId })}
                              className="text-[11px] font-medium text-[#20D6C7] hover:underline"
                            >
                              {t('inspectOffers')}
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => markAlertRead(alt.id, !alt.read)}
                            className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] text-[#929BAD] hover:text-white"
                          >
                            <Check size={12} /> {alt.read ? t('markUnread') : t('markRead')}
                          </button>
                          <button
                            type="button"
                            onClick={() => dismissAlert(alt.id)}
                            className="rounded-md p-1 text-[#929BAD] hover:bg-[#FF647C]/15 hover:text-[#FF647C]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="xl:col-span-5 space-y-4">
          <div className="pw-panel rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sliders size={15} className="text-[#8B5CF6]" />
                <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
                  {t('customRules')} ({alertRules.length})
                </h2>
              </div>
              <Badge variant="default">
                {alertRules.filter((r) => r.active).length} {t('activeCount')}
              </Badge>
            </div>

            <div className="space-y-3">
              {alertRules.map((rule) => {
                const targetProd =
                  rule.productId === 'all'
                    ? lang === 'uz'
                      ? 'Barcha kuzatilayotgan mahsulotlar'
                      : 'All Monitored Products'
                    : products.find((p) => p.id === rule.productId)?.name ?? 'SKU';
                return (
                  <div
                    key={rule.id}
                    className={`rounded-lg border p-3.5 transition-colors ${
                      rule.active
                        ? 'bg-[#151E2B]/80 border-white/10'
                        : 'bg-[#0D131F] border-white/[0.05] opacity-65'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-semibold text-[#F5F7FA]">{rule.name}</h3>
                        <p className="mt-0.5 text-[11px] text-[#929BAD]">
                          {conditionLabels[rule.condition]}:{' '}
                          <span className="font-mono text-[#20D6C7]">
                            {rule.condition === 'price_exceeds_amount'
                              ? formatMoney(rule.threshold, currency)
                              : `${rule.threshold}%`}
                          </span>
                        </p>
                        <p className="mt-1 text-[10px] text-[#929BAD]">{targetProd}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleAlertRule(rule.id)}
                        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                          rule.active ? 'bg-[#20D6C7]' : 'bg-white/15'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#080B12] transition-transform ${
                            rule.active ? 'left-[18px]' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                      <div className="flex items-center gap-1.5 text-[10px]">
                        {rule.channels.inApp && <Badge variant="default">Ilovada</Badge>}
                        {rule.channels.email && <Badge variant="default">Email</Badge>}
                        {rule.channels.telegram && <Badge variant="cyan">Telegram</Badge>}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => triggerSampleAlert(rule.id)}
                          className="inline-flex items-center gap-1 rounded bg-white/[0.06] hover:bg-white/12 px-2 py-1 text-[10px] font-medium text-[#F5F7FA]"
                        >
                          <Play size={10} className="text-[#27D69B]" /> {t('testBtn')}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAlertRule(rule.id)}
                          className="rounded p-1 text-[#929BAD] hover:text-[#FF647C]"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <Modal open={ruleModal} onClose={() => setRuleModal(false)} title={t('createRule')}>
        <form onSubmit={handleAddRule} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-[#FF647C]/15 border border-[#FF647C]/30 px-3 py-2 text-xs text-[#FF647C]">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs text-[#929BAD] mb-1">
              {lang === 'uz' ? 'Qoida nomi *' : 'Rule Name *'}
            </label>
            <input
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              placeholder={lang === 'uz' ? 'Masalan: 10% ulgurji chegirma signali' : 'e.g. Flash 10% Drop'}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#929BAD] mb-1">
              {lang === 'uz' ? 'Shart' : 'Condition'}
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as AlertRuleCondition)}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            >
              {Object.entries(conditionLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Chegara' : 'Threshold'} ({condition === 'price_exceeds_amount' ? 'UZS' : '%'}) *
              </label>
              <input
                type="number"
                min={1}
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Mahsulot qamrovi' : 'Product Scope'}
              </label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              >
                <option value="all">{lang === 'uz' ? 'Barcha mahsulotlar' : 'All Products'}</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#929BAD] mb-2">
              {lang === 'uz' ? 'Bildirishnoma kanallari' : 'Channels'}
            </label>
            <div className="flex flex-wrap gap-3 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={inApp} onChange={(e) => setInApp(e.target.checked)} />
                {lang === 'uz' ? 'Ilova ichida' : 'In-App'}
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} />
                Email
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={telegram} onChange={(e) => setTelegram(e.target.checked)} />
                Telegram Bot
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRuleModal(false)}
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
    </div>
  );
};
