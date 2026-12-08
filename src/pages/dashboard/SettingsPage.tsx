import React, { useState } from 'react';
import { Database, Download, Moon, RotateCcw, Shield, Sparkles, Sun, Webhook } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/ui/Primitives';
import { getIntegrationStatus } from '../../services/dataAdapter';

export const SettingsPage: React.FC = () => {
  const {
    lang,
    setLang,
    t,
    theme,
    setTheme,
    activeWorkspace,
    currency,
    setCurrency,
    integrationConfig,
    updateIntegrationConfig,
    resetDemoData,
    products,
    suppliers,
    offers,
    competitors,
    pushToast,
  } = useApp();

  const [supabaseUrl, setSupabaseUrl] = useState(integrationConfig.supabaseUrl);
  const [aiProvider, setAiProvider] = useState(integrationConfig.aiProvider);
  const [telegramWebhookUrl, setTelegramWebhookUrl] = useState(integrationConfig.telegramWebhookUrl);
  const [autoSyncMode, setAutoSyncMode] = useState(integrationConfig.autoSyncMode);

  const status = getIntegrationStatus(integrationConfig);

  const handleSaveIntegrations = (e: React.FormEvent) => {
    e.preventDefault();
    updateIntegrationConfig({
      supabaseUrl: supabaseUrl.trim(),
      supabaseAnonKeyConfigured: Boolean(supabaseUrl.trim()),
      aiProvider,
      aiEndpointConfigured: aiProvider !== 'demo-local',
      telegramWebhookUrl: telegramWebhookUrl.trim(),
      autoSyncMode,
    });
  };

  const exportBackupJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      workspace: activeWorkspace,
      products,
      suppliers,
      offers,
      competitors,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pricewise-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: lang === 'uz' ? 'Zaxira nusxa yuklab olindi' : 'Workspace backup downloaded',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
          {t('setTag')}
        </span>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
          {t('setTitle')}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('setSub')}</p>
      </div>

      {/* Workspace, Language, Theme & Currency */}
      <div className="pw-panel rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
              {t('activeWorkspace')}
            </h2>
            <p className="text-xs text-[#929BAD]">
              {activeWorkspace.name} · {activeWorkspace.location}
            </p>
          </div>
          <Badge variant="accent">{activeWorkspace.plan}</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-white/[0.07]">
          {/* Language */}
          <div>
            <label className="block text-xs font-medium text-[#929BAD] mb-2">
              {t('interfaceLanguage')}
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLang('uz')}
                className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  lang === 'uz'
                    ? 'border-[#8B5CF6]/55 bg-[#8B5CF6]/15 text-[#C4B5FD]'
                    : 'border-white/10 bg-[#151E2B] text-[#929BAD]'
                }`}
              >
                O'zbek (UZ)
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  lang === 'en'
                    ? 'border-[#8B5CF6]/55 bg-[#8B5CF6]/15 text-[#C4B5FD]'
                    : 'border-white/10 bg-[#151E2B] text-[#929BAD]'
                }`}
              >
                English (EN)
              </button>
            </div>
          </div>

          {/* Theme */}
          <div>
            <label className="block text-xs font-medium text-[#929BAD] mb-2">
              {t('appearanceTheme')}
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'border-[#20D6C7]/55 bg-[#20D6C7]/12 text-[#20D6C7]'
                    : 'border-white/10 bg-[#151E2B] text-[#929BAD]'
                }`}
              >
                <Moon size={13} /> {t('themeDark')}
              </button>
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  theme === 'light'
                    ? 'border-[#20D6C7]/55 bg-[#20D6C7]/12 text-[#20D6C7]'
                    : 'border-white/10 bg-[#151E2B] text-[#929BAD]'
                }`}
              >
                <Sun size={13} /> {t('themeLight')}
              </button>
            </div>
          </div>

          {/* Currency */}
          <div>
            <label className="block text-xs font-medium text-[#929BAD] mb-2">
              {t('displayCurrency')}
            </label>
            <div className="flex gap-2">
              {(['UZS', 'USD'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`flex-1 rounded-lg border px-3 py-2 font-mono text-xs font-semibold transition-colors ${
                    currency === c
                      ? 'border-[#20D6C7]/50 bg-[#20D6C7]/12 text-[#20D6C7]'
                      : 'border-white/10 bg-[#151E2B] text-[#929BAD]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-[#080B12]/70 border border-white/[0.06] p-3 text-xs grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div>
            <span className="text-[#929BAD] block text-[10px]">
              {lang === 'uz' ? "Ma'lumotlar bazasi" : 'Database Layer'}
            </span>
            <span className="font-mono text-[#20D6C7]">{status.databaseMode}</span>
          </div>
          <div>
            <span className="text-[#929BAD] block text-[10px]">
              {lang === 'uz' ? 'Maslahatchi qatlami' : 'Advisor Layer'}
            </span>
            <span className="font-mono text-[#C4B5FD]">{status.aiMode}</span>
          </div>
          <div>
            <span className="text-[#929BAD] block text-[10px]">
              {lang === 'uz' ? 'Raqobatchi oqimi' : 'Competitor Feed'}
            </span>
            <span className="font-mono text-[#F5F7FA]">{status.competitorFeedMode}</span>
          </div>
        </div>
      </div>

      {/* Production Integration Layer */}
      <form onSubmit={handleSaveIntegrations} className="pw-panel rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database size={16} className="text-[#8B5CF6]" />
            <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
              {t('prodIntegrations')}
            </h2>
          </div>
          <Badge variant="default">Demo</Badge>
        </div>

        <div className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-[#929BAD] mb-1">
              <Shield size={12} className="text-[#27D69B]" />
              Supabase Project URL
            </label>
            <input
              value={supabaseUrl}
              onChange={(e) => setSupabaseUrl(e.target.value)}
              placeholder="https://your-project.supabase.co"
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-xs text-[#F5F7FA]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#929BAD] mb-1">
                <Sparkles size={12} className="text-[#8B5CF6]" />
                {lang === 'uz' ? 'AI Provayder' : 'AI Provider'}
              </label>
              <select
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value as typeof aiProvider)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
              >
                <option value="demo-local">
                  {lang === 'uz' ? 'Lokal Demo Dvigatel (Faol)' : 'Demo Local Engine (Active)'}
                </option>
                <option value="gemini-ready">Gemini API (Tayyor)</option>
                <option value="openai-ready">OpenAI API (Tayyor)</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#929BAD] mb-1">
                <Webhook size={12} className="text-[#20D6C7]" />
                {lang === 'uz' ? 'Sinxronizatsiya rejimi' : 'Sync Mode'}
              </label>
              <select
                value={autoSyncMode}
                onChange={(e) => setAutoSyncMode(e.target.value as typeof autoSyncMode)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
              >
                <option value="manual-csv">
                  {lang === 'uz' ? "Qo'lda kiritish va CSV import" : 'Manual Entry & CSV Import'}
                </option>
                <option value="webhook-ready">
                  {lang === 'uz' ? "Qo'lda + CSV + Hamkor Webhook" : 'Manual + CSV + Partner Webhook'}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#929BAD] mb-1">
              Telegram Bot Webhook URL
            </label>
            <input
              value={telegramWebhookUrl}
              onChange={(e) => setTelegramWebhookUrl(e.target.value)}
              placeholder="https://api.telegram.org/bot<TOKEN>/sendMessage"
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-xs text-[#F5F7FA]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="pw-btn-primary rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-5 py-2 text-xs font-semibold text-[#080B12]"
          >
            {t('saveConfig')}
          </button>
        </div>
      </form>

      <div className="pw-panel rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
            {t('localDataControls')}
          </h2>
          <p className="text-xs text-[#929BAD]">
            {lang === 'uz'
              ? "Joriy ishchi muhitni JSON formatda saqlang yoki boshlang'ich demo ma'lumotlarga qaytaring."
              : 'Export a JSON snapshot or restore the original seed dataset.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportBackupJSON}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#151E2B] hover:border-white/25 px-3.5 py-2 text-xs font-medium text-[#F5F7FA]"
          >
            <Download size={14} className="text-[#20D6C7]" />
            {t('exportJson')}
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF647C]/35 bg-[#FF647C]/10 hover:bg-[#FF647C]/20 px-3.5 py-2 text-xs font-semibold text-[#FF647C]"
          >
            <RotateCcw size={14} />
            {t('resetDemo')}
          </button>
        </div>
      </div>
    </div>
  );
};
