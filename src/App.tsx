import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { MobileShell } from './components/mobile/MobileShell';
import { MobileBottomNav } from './components/mobile/MobileBottomNav';
import { MobileHeader } from './components/mobile/MobileHeader';
import { ToastContainer } from './components/common/Toast';

// Mobile Screens
import { MobileHomeScreen } from './pages/MobileHomeScreen';
import { MobileInvoicesScreen } from './pages/MobileInvoicesScreen';
import { MobileInvoiceWizard } from './pages/MobileInvoiceWizard';
import { MobileInvoiceDetailScreen } from './pages/MobileInvoiceDetailScreen';
import { MobileCustomersScreen } from './pages/MobileCustomersScreen';
import { MobileCustomerDetailScreen } from './pages/MobileCustomerDetailScreen';
import { MobileProductsScreen } from './pages/MobileProductsScreen';
import { MobileSettingsScreen } from './pages/MobileSettingsScreen';
import { PaymentAccountsPage } from './components/banking/PaymentAccountsPage';

import { AnimatePresence, motion } from 'motion/react';
import { Analytics } from '@vercel/analytics/react';

const MobileAppContent: React.FC = () => {
  const { activePage, selectedInvoiceId, selectedCustomerId, navigate } = useApp();

  const renderActiveScreen = () => {
    switch (activePage) {
      case 'home':
      case 'dashboard':
        return <MobileHomeScreen />;
      case 'invoices':
        return <MobileInvoicesScreen initialTab="all" />;
      case 'quotations':
        return <MobileInvoicesScreen initialTab="quotations" />;
      case 'create-wizard':
      case 'create-invoice':
      case 'create-quotation':
        return <MobileInvoiceWizard />;
      case 'invoice-detail':
        return <MobileInvoiceDetailScreen />;
      case 'customers':
        return <MobileCustomersScreen />;
      case 'customer-detail':
        return <MobileCustomerDetailScreen />;
      case 'products':
        return <MobileProductsScreen initialFilter="all" />;
      case 'services':
        return <MobileProductsScreen initialFilter="service" />;
      case 'payment-accounts':
        return (
          <div className="flex-1 flex flex-col">
            <MobileHeader
              title="حساب‌ها و کارت‌های بانکی"
              subtitle="مدیریت شماره کارت و شبای واریز"
              showBack
              onBack={() => navigate('home')}
            />
            <PaymentAccountsPage />
          </div>
        );
      case 'settings':
        return <MobileSettingsScreen />;
      default:
        return <MobileHomeScreen />;
    }
  };

  return (
    <MobileShell footer={<MobileBottomNav />}>
      {/* Screen view transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activePage + (selectedInvoiceId || '') + (selectedCustomerId || '')}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="flex-1 flex flex-col"
        >
          {renderActiveScreen()}
        </motion.div>
      </AnimatePresence>

      {/* In-app Toast notifications */}
      <ToastContainer />
    </MobileShell>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MobileAppContent />
      <Analytics />
    </AppProvider>
  );
}
