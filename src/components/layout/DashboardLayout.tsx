import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Bot,
  Building2,
  Calculator,
  Calendar,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileBarChart2,
  GitCompare,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  Settings,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardSection, DateRangeOption } from '../../types';
import { BrandLogo, Badge } from '../ui/Primitives';
import { TranslationKey } from '../../i18n/translations';

interface NavItem {
  id: DashboardSection;
  labelKey: TranslationKey;
  icon: React.ReactNode;
  group: 'Intelligence' | 'Operations' | 'Tools';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', labelKey: 'nav_overview', icon: <LayoutDashboard size={17} />, group: 'Intelligence' },
  { id: 'comparison', labelKey: 'nav_comparison', icon: <GitCompare size={17} />, group: 'Intelligence' },
  { id: 'competitors', labelKey: 'nav_competitors', icon: <Target size={17} />, group: 'Intelligence' },
  { id: 'history', labelKey: 'nav_history', icon: <History size={17} />, group: 'Intelligence' },
  { id: 'products', labelKey: 'nav_products', icon: <Package size={17} />, group: 'Operations' },
  { id: 'suppliers', labelKey: 'nav_suppliers', icon: <Building2 size={17} />, group: 'Operations' },
  { id: 'alerts', labelKey: 'nav_alerts', icon: <Bell size={17} />, group: 'Operations' },
  { id: 'advisor', labelKey: 'nav_advisor', icon: <Bot size={17} />, group: 'Tools' },
  { id: 'calculator', labelKey: 'nav_calculator', icon: <Calculator size={17} />, group: 'Tools' },
  { id: 'reports', labelKey: 'nav_reports', icon: <FileBarChart2 size={17} />, group: 'Tools' },
  { id: 'settings', labelKey: 'nav_settings', icon: <Settings size={17} />, group: 'Tools' },
];

const DATE_RANGES: DateRangeOption[] = ['7D', '14D', '30D', '90D'];

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    lang,
    setLang,
    t,
    theme,
    toggleTheme,
    activeSection,
    navigateTo,
    setViewMode,
    dateRange,
    setDateRange,
    currency,
    setCurrency,
    workspaces,
    activeWorkspace,
    setActiveWorkspaceId,
    alerts,
    unreadAlertCount,
    markAlertRead,
    markAllAlertsRead,
    setCommandPaletteOpen,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [wsOpen, setWsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const closePopovers = () => {
    setNotifOpen(false);
    setWsOpen(false);
    setProfileOpen(false);
  };

  const groupLabels: Record<NavItem['group'], string> = {
    Intelligence: t('grpIntelligence'),
    Operations: t('grpOperations'),
    Tools: t('grpTools'),
  };

  const renderSidebarLinks = (isMobile = false) => {
    const groups: NavItem['group'][] = ['Intelligence', 'Operations', 'Tools'];
    return (
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((group) => (
          <div key={group}>
            {(!collapsed || isMobile) && (
              <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#929BAD]/70">
                {groupLabels[group]}
              </div>
            )}
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((n) => n.group === group).map((item) => {
                const active = activeSection === item.id;
                const label = t(item.labelKey);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      navigateTo(item.id);
                      setMobileMenuOpen(false);
                    }}
                    title={collapsed && !isMobile ? label : undefined}
                    className={`relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium transition-all ${
                      active
                        ? 'bg-white/[0.07] text-[#F5F7FA]'
                        : 'text-[#929BAD] hover:bg-white/[0.04] hover:text-[#F5F7FA]'
                    } ${collapsed && !isMobile ? 'justify-center' : ''}`}
                  >
                    {active && (
                      <motion.span
                        layoutId="activeNavIndicator"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-gradient-to-b from-[#8B5CF6] to-[#20D6C7]"
                      />
                    )}
                    <span className={active ? 'text-[#20D6C7]' : 'text-[#929BAD]'}>{item.icon}</span>
                    {(!collapsed || isMobile) && (
                      <span className="truncate flex-1 text-left">{label}</span>
                    )}
                    {item.id === 'alerts' && unreadAlertCount > 0 && (
                      <span
                        className={`flex items-center justify-center rounded-full bg-[#8B5CF6] font-mono text-[10px] font-semibold text-white ${
                          collapsed && !isMobile ? 'absolute top-1 right-1 h-4 min-w-[16px] px-1' : 'px-1.5 py-0.5'
                        }`}
                      >
                        {unreadAlertCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#080B12] text-[#F5F7FA]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-white/[0.07] bg-[#0B101A] transition-all duration-200 no-print ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/[0.07] px-4">
          <button
            type="button"
            onClick={() => setViewMode('landing')}
            className="text-left focus:outline-none"
            title={t('viewLanding')}
          >
            <BrandLogo compact={collapsed} subtitle={t('brandSub')} />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-md p-1.5 text-[#929BAD] hover:bg-white/[0.06] hover:text-white transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        {renderSidebarLinks(false)}

        <div className="border-t border-white/[0.07] p-3">
          {!collapsed ? (
            <div className="rounded-lg bg-[#101622] border border-white/[0.07] p-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#20D6C7]">
                  {t('localDemoMode')}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#27D69B]" />
              </div>
              <p className="mt-1 text-[11px] text-[#929BAD] leading-snug">{t('localDemoDesc')}</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setViewMode('landing')}
              className="flex w-full items-center justify-center rounded-lg p-2 text-[#929BAD] hover:bg-white/[0.06] hover:text-white"
              title={t('viewLanding')}
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -270 }}
              animate={{ x: 0 }}
              exit={{ x: -270 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative z-10 flex w-[264px] max-w-[85vw] flex-col bg-[#0B101A] border-r border-white/10"
            >
              <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
                <BrandLogo subtitle={t('brandSub')} />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md p-1.5 text-[#929BAD] hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
              {renderSidebarLinks(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 sm:gap-3 border-b border-white/[0.07] bg-[#080B12]/90 backdrop-blur-md px-3 sm:px-6 no-print">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg border border-white/10 bg-[#101622] p-2 text-[#929BAD] hover:text-white"
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            {/* Workspace Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setWsOpen((o) => !o);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#101622] px-2.5 sm:px-3 py-1.5 text-xs hover:border-white/20 transition-colors"
              >
                <span className="h-2 w-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7]" />
                <span className="font-medium text-[#F5F7FA] max-w-[110px] sm:max-w-[170px] truncate">
                  {activeWorkspace.name}
                </span>
                <ChevronDown size={13} className="text-[#929BAD]" />
              </button>

              {wsOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={closePopovers} />
                  <div className="absolute left-0 mt-2 z-20 w-64 rounded-xl bg-[#101622] border border-white/12 shadow-2xl p-1.5">
                    <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#929BAD]">
                      {t('workspaces')}
                    </div>
                    {workspaces.map((ws) => (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={() => {
                          setActiveWorkspaceId(ws.id);
                          setWsOpen(false);
                        }}
                        className={`flex w-full flex-col rounded-lg px-2.5 py-2 text-left transition-colors ${
                          ws.id === activeWorkspace.id
                            ? 'bg-white/[0.07] text-[#F5F7FA]'
                            : 'text-[#929BAD] hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className="text-xs font-semibold text-[#F5F7FA]">{ws.name}</span>
                        <span className="text-[10px] text-[#929BAD]">
                          {ws.industry} · {ws.plan}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden xl:flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#101622] px-3 py-1.5 text-xs text-[#929BAD] hover:border-white/20 hover:text-[#F5F7FA] transition-colors w-60"
            >
              <Search size={14} />
              <span className="flex-1 text-left truncate">{t('globalSearchPlaceholder')}</span>
              <kbd className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] border border-white/10">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Compact search icon */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="xl:hidden rounded-lg border border-white/[0.08] bg-[#101622] p-2 text-[#929BAD] hover:text-white"
              aria-label="Global search"
            >
              <Search size={15} />
            </button>

            {/* Date Selector */}
            <div className="hidden md:flex items-center rounded-lg border border-white/[0.08] bg-[#101622] p-0.5">
              <Calendar size={13} className="ml-2 mr-1 text-[#929BAD]" />
              {DATE_RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setDateRange(r)}
                  className={`rounded-md px-2 py-1 text-[11px] font-mono font-medium transition-colors ${
                    dateRange === r
                      ? 'bg-[#151E2B] text-[#20D6C7] border border-white/10'
                      : 'text-[#929BAD] hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Language Switcher (UZ / EN) */}
            <div
              className="flex items-center rounded-lg border border-white/[0.08] bg-[#101622] p-0.5"
              role="group"
              aria-label="Tilni tanlash"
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

            {/* Theme Toggle (Tun / Kunduz) */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101622] px-2.5 py-1.5 text-xs font-medium text-[#F5F7FA] hover:border-[#20D6C7]/45 transition-colors"
              title={theme === 'dark' ? t('switchToLight') : t('switchToDark')}
              aria-label={theme === 'dark' ? t('switchToLight') : t('switchToDark')}
            >
              {theme === 'dark' ? (
                <Sun size={15} className="text-amber-400" />
              ) : (
                <Moon size={15} className="text-[#7C3AED]" />
              )}
              <span className="hidden sm:inline text-[11px]">
                {theme === 'dark' ? t('themeLight') : t('themeDark')}
              </span>
            </button>

            {/* Currency Switch */}
            <button
              type="button"
              onClick={() => setCurrency(currency === 'UZS' ? 'USD' : 'UZS')}
              className="hidden sm:inline-flex rounded-lg border border-white/[0.08] bg-[#101622] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#F5F7FA] hover:border-[#20D6C7]/40 transition-colors"
              title={t('currencySwitch')}
            >
              {currency}
            </button>

            {/* Notification Center */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setWsOpen(false);
                  setProfileOpen(false);
                }}
                className="relative rounded-lg border border-white/[0.08] bg-[#101622] p-2 text-[#929BAD] hover:border-white/20 hover:text-white transition-colors"
                aria-label={t('smartAlerts')}
              >
                <Bell size={16} />
                {unreadAlertCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#8B5CF6] px-1 font-mono text-[9px] font-bold text-white">
                    {unreadAlertCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={closePopovers} />
                  <div className="absolute right-0 mt-2 z-20 w-80 sm:w-96 rounded-xl bg-[#101622] border border-white/12 shadow-2xl overflow-hidden">
                    <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#F5F7FA]">{t('smartAlerts')}</span>
                        <Badge variant="accent">
                          {unreadAlertCount} {t('newCount')}
                        </Badge>
                      </div>
                      <button
                        type="button"
                        onClick={markAllAlertsRead}
                        className="inline-flex items-center gap-1 text-[11px] text-[#20D6C7] hover:underline"
                      >
                        <CheckCheck size={12} /> {t('markAllRead')}
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.06]">
                      {alerts.slice(0, 5).map((alt) => (
                        <button
                          key={alt.id}
                          type="button"
                          onClick={() => {
                            markAlertRead(alt.id, true);
                            setNotifOpen(false);
                            navigateTo('alerts');
                          }}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-white/[0.03] transition-colors ${
                            !alt.read ? 'bg-[#8B5CF6]/[0.05]' : ''
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              alt.type === 'price_drop' || alt.type === 'savings_opportunity'
                                ? 'bg-[#27D69B]'
                                : 'bg-[#FF647C]'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-[#F5F7FA] leading-snug">{alt.title}</p>
                            <p className="mt-0.5 text-[11px] text-[#929BAD] line-clamp-2">{alt.description}</p>
                            <span className="mt-1 inline-block text-[10px] font-mono text-[#929BAD]/80">
                              {alt.timestamp}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigateTo('alerts');
                      }}
                      className="w-full border-t border-white/[0.08] bg-[#0B101A] py-2.5 text-center text-xs font-medium text-[#20D6C7] hover:bg-white/[0.03]"
                    >
                      {t('openAlertsRules')}
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* User Profile */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                  setWsOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#101622] pl-1.5 pr-2 py-1 hover:border-white/20 transition-colors"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-[#8B5CF6] to-[#20D6C7] font-display text-xs font-bold text-[#080B12]">
                  AT
                </div>
                <span className="hidden xl:block text-xs font-medium text-[#F5F7FA]">Algorix</span>
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={closePopovers} />
                  <div className="absolute right-0 mt-2 z-20 w-56 rounded-xl bg-[#101622] border border-white/12 shadow-2xl p-1.5">
                    <div className="border-b border-white/[0.07] px-3 py-2 mb-1">
                      <p className="text-xs font-semibold text-[#F5F7FA]">Algorix Xarid Bo'limi</p>
                      <p className="text-[11px] text-[#929BAD]">director@algorix.uz</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigateTo('settings');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#929BAD] hover:bg-white/[0.05] hover:text-white"
                    >
                      <Settings size={14} /> {t('workspaceSettings')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setViewMode('landing');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#FF647C] hover:bg-[#FF647C]/10"
                    >
                      <LogOut size={14} /> {t('viewLanding')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="mx-auto max-w-[1440px]"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};
