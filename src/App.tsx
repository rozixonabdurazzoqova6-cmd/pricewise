import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { OverviewPage } from './pages/dashboard/OverviewPage';
import { PriceComparisonPage } from './pages/dashboard/PriceComparisonPage';
import { CompetitorTrackingPage } from './pages/dashboard/CompetitorTrackingPage';
import { ProductsPage } from './pages/dashboard/ProductsPage';
import { SuppliersPage } from './pages/dashboard/SuppliersPage';
import { PriceHistoryPage } from './pages/dashboard/PriceHistoryPage';
import { SmartAlertsPage } from './pages/dashboard/SmartAlertsPage';
import { AIAdvisorPage } from './pages/dashboard/AIAdvisorPage';
import { ProfitCalculatorPage } from './pages/dashboard/ProfitCalculatorPage';
import { ReportsPage } from './pages/dashboard/ReportsPage';
import { SettingsPage } from './pages/dashboard/SettingsPage';
import { ToastContainer } from './components/ui/Primitives';
import { CommandPalette } from './components/ui/CommandPalette';

const PricewiseShell: React.FC = () => {
  const { viewMode, activeSection, toasts, dismissToast } = useApp();

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewPage />;
      case 'comparison':
        return <PriceComparisonPage />;
      case 'competitors':
        return <CompetitorTrackingPage />;
      case 'products':
        return <ProductsPage />;
      case 'suppliers':
        return <SuppliersPage />;
      case 'history':
        return <PriceHistoryPage />;
      case 'alerts':
        return <SmartAlertsPage />;
      case 'advisor':
        return <AIAdvisorPage />;
      case 'calculator':
        return <ProfitCalculatorPage />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <OverviewPage />;
    }
  };

  return (
    <>
      {viewMode === 'landing' ? (
        <LandingPage />
      ) : (
        <DashboardLayout>{renderSection()}</DashboardLayout>
      )}
      <CommandPalette />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export function App() {
  return (
    <AppProvider>
      <PricewiseShell />
    </AppProvider>
  );
}

export default App;
