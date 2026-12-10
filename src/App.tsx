import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/ui/Primitives';
import { ClientLayout } from './components/layout/ClientLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { DemoRoleSwitcher } from './components/layout/DemoRoleSwitcher';

// Public & Mobile Client
import { HomePage, OnboardingPage, SplashPage } from './features/home/HomePage';
import { CategoriesPage, SearchPage } from './features/search/SearchPage';
import { VehicleDetailPage } from './features/vehicle/VehicleDetailPage';
import { ComparePage } from './features/compare/ComparePage';
import { StorefrontPage } from './features/storefront/StorefrontPage';
import { LoginPage, OtpVerifyPage } from './features/auth/AuthPages';
import { PrototypeNavigatorPage } from './features/prototype-navigator/PrototypeNavigatorPage';
import { MobileDemoPage } from './features/mobile-demo/MobileDemoPage';

// Buyer
import {
  BuyerDashboardPage,
  BuyerProfilePage,
  FavoritesPage,
  NotificationsPage,
  SavedSearchesPage,
} from './features/buyer/BuyerDashboardPages';
import { ChatPage } from './features/buyer/ChatPage';
import {
  InspectionReportPage,
  InspectionRequestPage,
  InspectionTrackingPage,
} from './features/inspection/InspectionPages';

// Seller
import {
  DealerStorefrontManagePage,
  ImporterStockPage,
  MyListingsPage,
  SellerDashboardPage,
  SellerOnboardingPage,
  SellerVerificationPage,
  SubscriptionsPromotionsPage,
} from './features/seller/SellerDashboardPages';
import { CreateListingWizardPage } from './features/seller/CreateListingWizardPage';

// Admin & Operations
import {
  AdminLoginPage,
  AdminOverviewPage,
  AdminRolesMatrixPage,
  AdminUsersPage,
  AdminVerificationsPage,
} from './features/admin/AdminDashboardAndCore';
import {
  AdminInspectionsPage,
  AdminModerationPage,
  AdminReportsPage,
} from './features/admin/AdminModerationAndInspections';
import {
  AdminAnalyticsPage,
  AdminAuditLogsPage,
  AdminCatalogPage,
  AdminListingsPage,
  AdminNotificationsPage,
  AdminPromotionsPage,
  AdminSettingsPage,
  AdminSubscriptionsPage,
} from './features/admin/AdminCatalogAndGovernance';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollToTop />
        <ToastContainer />
        <DemoRoleSwitcher />

        <Routes>
          {/* Mobile Splash & Onboarding (standalone frames) */}
          <Route path="/splash" element={<SplashPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />

          {/* Admin Login (standalone) */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Administration & Operations Portal */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="roles" element={<AdminRolesMatrixPage />} />
            <Route path="verifications" element={<AdminVerificationsPage />} />
            <Route path="catalog" element={<AdminCatalogPage />} />
            <Route path="listings" element={<AdminListingsPage />} />
            <Route path="moderation" element={<AdminModerationPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="inspections" element={<AdminInspectionsPage />} />
            <Route path="promotions" element={<AdminPromotionsPage />} />
            <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
          </Route>

          {/* Public Client Website + Mobile Native Experience + Buyer & Seller Dashboards */}
          <Route element={<ClientLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/vehicle/:id" element={<VehicleDetailPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/dealer/:slug" element={<StorefrontPage />} />
            <Route path="/prototype" element={<PrototypeNavigatorPage />} />
        <Route path="/mobile-demo" element={<MobileDemoPage />} />

            {/* Auth */}
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/auth/otp" element={<OtpVerifyPage />} />

            {/* Buyer Experience */}
            <Route path="/buyer" element={<BuyerDashboardPage />} />
            <Route path="/buyer/favorites" element={<FavoritesPage />} />
            <Route path="/buyer/saved-searches" element={<SavedSearchesPage />} />
            <Route path="/buyer/notifications" element={<NotificationsPage />} />
            <Route path="/buyer/chat" element={<ChatPage />} />
            <Route path="/buyer/inspections" element={<InspectionTrackingPage />} />
            <Route path="/buyer/inspections/new/:listingId" element={<InspectionRequestPage />} />
            <Route path="/buyer/inspections/:id/report" element={<InspectionReportPage />} />
            <Route path="/buyer/profile" element={<BuyerProfilePage />} />

            {/* Seller Experience */}
            <Route path="/seller" element={<SellerDashboardPage />} />
            <Route path="/seller/onboarding" element={<SellerOnboardingPage />} />
            <Route path="/seller/verification" element={<SellerVerificationPage />} />
            <Route path="/seller/create" element={<CreateListingWizardPage />} />
            <Route path="/seller/listings" element={<MyListingsPage />} />
            <Route path="/seller/storefront" element={<DealerStorefrontManagePage />} />
            <Route path="/seller/importer-stock" element={<ImporterStockPage />} />
            <Route path="/seller/subscriptions" element={<SubscriptionsPromotionsPage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}
