import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { NotificationsDrawer } from './components/NotificationsDrawer.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx';
import { ViewSkeleton } from './components/common/ViewSkeleton.jsx';
import { OfflineSyncStatus } from './components/common/OfflineSyncStatus.jsx';
import { SystemTour } from './components/SystemTour.jsx';
import { InitialSetupModal } from './components/onboarding/InitialSetupModal.jsx';
import { PasswordChangeModal } from './components/auth/PasswordChangeModal.jsx';
import { ShieldOff } from 'lucide-react';
import { api } from './services/api.js';

// Route-Level Lazy-Loaded Module Chunks (PRD Performance Mandate Section 30)
const DashboardView = React.lazy(() => import('./views/DashboardView.jsx').then(m => ({ default: m.DashboardView })));
const OperationsControlTower = React.lazy(() => import('./components/dashboard/OperationsControlTower.jsx').then(m => ({ default: m.OperationsControlTower })));
const DispatchView = React.lazy(() => import('./views/DispatchView.jsx').then(m => ({ default: m.DispatchView })));
const DriverView = React.lazy(() => import('./views/DriverView.jsx').then(m => ({ default: m.DriverView })));
const InventoryView = React.lazy(() => import('./views/InventoryView.jsx').then(m => ({ default: m.InventoryView })));
const OrdersView = React.lazy(() => import('./views/OrdersView.jsx').then(m => ({ default: m.OrdersView })));
const ApprovalsView = React.lazy(() => import('./views/ApprovalsView.jsx').then(m => ({ default: m.ApprovalsView })));
const ExpensesView = React.lazy(() => import('./views/ExpensesView.jsx').then(m => ({ default: m.ExpensesView })));
const ReportsView = React.lazy(() => import('./views/ReportsView.jsx').then(m => ({ default: m.ReportsView })));
const BranchesView = React.lazy(() => import('./views/BranchesView.jsx').then(m => ({ default: m.BranchesView })));
const UsersView = React.lazy(() => import('./views/UsersView.jsx').then(m => ({ default: m.UsersView })));
const AuditView = React.lazy(() => import('./views/AuditView.jsx').then(m => ({ default: m.AuditView })));
const ProductsView = React.lazy(() => import('./views/ProductsView.jsx').then(m => ({ default: m.ProductsView })));
const CustomersView = React.lazy(() => import('./views/CustomersView.jsx').then(m => ({ default: m.CustomersView })));
const PaymentsView = React.lazy(() => import('./views/PaymentsView.jsx').then(m => ({ default: m.PaymentsView })));
const ProcurementView = React.lazy(() => import('./views/ProcurementView.jsx').then(m => ({ default: m.ProcurementView })));
const DriversView = React.lazy(() => import('./views/DriversView.jsx').then(m => ({ default: m.DriversView })));
const VehiclesView = React.lazy(() => import('./views/VehiclesView.jsx').then(m => ({ default: m.VehiclesView })));
const CommunicationsView = React.lazy(() => import('./views/CommunicationsView.jsx').then(m => ({ default: m.CommunicationsView })));
const ShipmentsView = React.lazy(() => import('./views/ShipmentsView.jsx').then(m => ({ default: m.ShipmentsView })));
const ParcelCounterBooking = React.lazy(() => import('./components/shipments/ParcelBookingModal.jsx').then(m => ({ default: m.ParcelCounterBooking })));
const HubOperationsView = React.lazy(() => import('./views/HubOperationsView.jsx').then(m => ({ default: m.HubOperationsView })));
const CodReconciliationView = React.lazy(() => import('./views/CodReconciliationView.jsx').then(m => ({ default: m.CodReconciliationView })));
const LoginView = React.lazy(() => import('./views/LoginView.jsx').then(m => ({ default: m.LoginView })));
const VIEW_PERMISSIONS = {
  audit: ['SUPER_ADMIN'],
  users: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  branches: ['SUPER_ADMIN'],
  reports: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  procurement: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  approvals: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  'control-tower': ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  dashboard: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  'hub-operations': ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  communications: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  dispatch: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  drivers: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  vehicles: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  driver: ['DRIVER'],
  booking: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  'cod-finance': ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  shipments: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  payments: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  expenses: ['SUPER_ADMIN', 'BRANCH_MANAGER'],
  products: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  inventory: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  orders: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
  customers: ['SUPER_ADMIN', 'BRANCH_MANAGER', 'DISPATCHER'],
};

function AccessDeniedView({ currentView, userRole, onNavigateHome }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4 min-h-105">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shadow-xl shadow-rose-500/10">
        <ShieldOff className="w-8 h-8" />
      </div>
      <div className="space-y-1.5 max-w-sm">
        <h2 className="text-lg font-bold text-white tracking-tight font-mono uppercase">Access Restricted</h2>
        <p className="text-xs text-slate-400 font-mono leading-relaxed">
          Your role (<span className="text-amber-400 font-bold">{userRole || 'ANONYMOUS'}</span>) does not have permission to view the{' '}
          <span className="text-white font-bold">{currentView}</span> module.
        </p>
        {currentView === 'Courier Driver Portal' && (
          <p className="text-[11px] text-slate-500 font-mono mt-1">
            To evaluate or test last-mile delivery, switch to a Driver persona (e.g. Courier Driver Nairobi) via the top right profile menu.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onNavigateHome}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1c2230] hover:bg-[#252d40] border border-[#2c3548] text-slate-200 hover:text-white text-xs font-mono font-bold transition-all cursor-pointer"
      >
        <span>Return to Workspace</span>
      </button>
    </div>
  );
}

function MainApp() {
  const { user, loading, quickSwitch, mustChangePassword, selectedBranch, branches, isSuperAdmin, refreshBranches } = useAuth();
  const [systemTourOpen, setSystemTourOpen] = useState(false);
  const [initialSetupOpen, setInitialSetupOpen] = useState(false);
  const [currentView, setCurrentViewState] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const view = new URLSearchParams(window.location.search).get('view');
        if (view) return view;
      } catch { }
    }
    return 'dashboard';
  });

  const setCurrentView = useCallback((newView, extraParams = {}, options = {}) => {
    if (typeof newView === 'function') {
      setCurrentViewState(newView);
      return;
    }
    if (!newView) return;
    setCurrentViewState(newView);

    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        const currentTheme = url.searchParams.get('theme');

        // Reset query string completely so old tab parameters are not preserved
        url.search = '';
        url.searchParams.set('view', newView);

        // Keep global app preferences like theme intact
        if (currentTheme) {
          url.searchParams.set('theme', currentTheme);
        }

        // Attach any explicitly passed parameters for this new view
        if (extraParams && typeof extraParams === 'object') {
          Object.entries(extraParams).forEach(([k, v]) => {
            if (v !== undefined && v !== null && v !== '') {
              url.searchParams.set(k, String(v));
            }
          });
        }

        if (options?.replace) {
          window.history.replaceState({ view: newView }, '', url.toString());
        } else {
          window.history.pushState({ view: newView }, '', url.toString());
        }
      } catch (err) {
        console.warn('URL routing notice:', err);
      }
    }
  }, []);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Poll/fetch real unread notification count
  useEffect(() => {
    // Don't poll at all if there's no authenticated user/token
    if (loading || !user || !api.token || mustChangePassword || user?.mustChangePassword) {
      setUnreadCount(0);
      return;
    }

    let isMounted = true;
    let interval = null;

    async function fetchUnreadCount() {
      if (!isMounted || !api.token || (typeof document !== 'undefined' && document.hidden)) return;
      try {
        const res = await api.get('/api/notifications');
        if (isMounted && res) {
          setUnreadCount(typeof res.unread_count === 'number' ? res.unread_count : 0);
        }
      } catch (e) {
        if (isMounted && (e?.status === 401 || e?.message?.includes('Session expired'))) {
          setUnreadCount(0);
          // Stop polling — session is gone, AuthContext will handle logout
          clearInterval(interval);
        }
      }
    }

    fetchUnreadCount();
    interval = setInterval(fetchUnreadCount, 30000);

    const handleVisibility = () => {
      if (!document.hidden && user && api.token) {
        fetchUnreadCount();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      isMounted = false;
      clearInterval(interval);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    };
  }, [user, loading, mustChangePassword]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('swifttrack_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const mainScrollRef = React.useRef(null);

  useEffect(() => {
    if (!user || mustChangePassword) {
      setSystemTourOpen(false);
      setInitialSetupOpen(false);
      return;
    }

    const userKey = user.id ?? user.username;
    if (!userKey) return;

    if (!isSuperAdmin) {
      // Non-admin users only get the system tour on first login
      try {
        setSystemTourOpen(localStorage.getItem(`swifttrack_system_tour_completed_v1:${userKey}`) !== 'true');
      } catch {
        setSystemTourOpen(true);
      }
      return;
    }

    // For Super Admin: check server-side onboarding_completed flag
    let cancelled = false;
    api.get('/api/v1/company').then((company) => {
      if (cancelled) return;
      if (company && !company.onboarding_completed) {
        setInitialSetupOpen(true);
      } else {
        try {
          setSystemTourOpen(localStorage.getItem(`swifttrack_system_tour_completed_v1:${userKey}`) !== 'true');
        } catch {
          setSystemTourOpen(true);
        }
      }
    }).catch(() => {
      if (cancelled) return;
      // Fallback to localStorage if API fails
      const orgSetupCompleted = localStorage.getItem('swifttrack_initial_setup_completed_v1') === 'true';
      const isFreshSystem = Array.isArray(branches) && branches.length === 0;
      if (isFreshSystem && !orgSetupCompleted) {
        setInitialSetupOpen(true);
      } else {
        try {
          setSystemTourOpen(localStorage.getItem(`swifttrack_system_tour_completed_v1:${userKey}`) !== 'true');
        } catch {
          setSystemTourOpen(true);
        }
      }
    });
    return () => { cancelled = true; };
  }, [user?.id, user?.username, mustChangePassword, isSuperAdmin, branches]);

  const closeSystemTour = useCallback(() => {
    const userKey = user?.id ?? user?.username;
    if (userKey) {
      try {
        localStorage.setItem(`swifttrack_system_tour_completed_v1:${userKey}`, 'true');
      } catch (error) {
        console.warn('Could not save system tour progress:', error);
      }
    }
    setSystemTourOpen(false);
  }, [user?.id, user?.username]);

  const handleInitialSetupComplete = useCallback(async () => {
    try {
      await api.post('/api/v1/company/complete-onboarding', {});
    } catch (e) {
      console.warn('Could not persist onboarding completion:', e);
    }
    try {
      localStorage.setItem('swifttrack_initial_setup_completed_v1', 'true');
    } catch {}
    if (refreshBranches) refreshBranches();
    setInitialSetupOpen(false);
    setSystemTourOpen(true);
  }, [refreshBranches]);

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('swifttrack_sidebar_collapsed', String(next));
      } catch { }
      return next;
    });
  };

  // Keyboard shortcut Ctrl+B / Cmd+B to toggle sidebar collapse
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebarCollapse();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Instantly reset scroll to top on view change to prevent layout jumping or clamping
  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [currentView]);

  const getDefaultHomeView = (role) => {
    if (role === 'DRIVER') return 'driver';
    if (role === 'DISPATCHER') return 'control-tower';
    return 'dashboard';
  };

  // Synchronize view on browser back / forward navigation
  useEffect(() => {
    const handlePopState = () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const view = urlParams.get('view') || getDefaultHomeView(user?.role);
        if (view) {
          if (user?.role !== 'SUPER_ADMIN') {
            const allowedRoles = VIEW_PERMISSIONS[view];
            if (allowedRoles && !allowedRoles.includes(user?.role)) {
              return;
            }
          }
          setCurrentViewState(view);
        }
      } catch { }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [user?.role]);

  // Set default view based on user role (respecting URL ?view= param if provided)
  useEffect(() => {
    if (!user) return;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlView = urlParams.get('view');
      if (urlView) {
        if (urlView === 'dashboard' && user.role === 'DRIVER') {
          setCurrentView('driver', {}, { replace: true });
          return;
        }
        if (urlView === 'dashboard' && user.role === 'DISPATCHER') {
          setCurrentView('control-tower', {}, { replace: true });
          return;
        }
        const allowed = user.role === 'SUPER_ADMIN' || (VIEW_PERMISSIONS[urlView] && VIEW_PERMISSIONS[urlView].includes(user.role));
        if (allowed) {
          setCurrentViewState(urlView);
          return;
        }
      }
    } catch { }

    const home = getDefaultHomeView(user.role);
    setCurrentView(home, {}, { replace: true });
  }, [user?.role]);

  if (loading && !user) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-gray-400 font-medium">Initializing SwiftTrack Kenya Platform...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Suspense fallback={<ViewSkeleton view="Authentication" />}>
        <LoginView />
      </Suspense>
    );
  }

  const renderView = () => {
    // Courier Driver Portal is strictly restricted to DRIVER role
    if (currentView === 'driver' && user?.role !== 'DRIVER') {
      return (
        <AccessDeniedView
          currentView="Courier Driver Portal"
          userRole={user?.role}
          onNavigateHome={() => setCurrentView(getDefaultHomeView(user?.role))}
        />
      );
    }

    if (user?.role !== 'SUPER_ADMIN') {
      const allowedRoles = VIEW_PERMISSIONS[currentView];
      if (allowedRoles && !allowedRoles.includes(user?.role)) {
        return (
          <AccessDeniedView
            currentView={currentView}
            userRole={user?.role}
            onNavigateHome={() => setCurrentView(getDefaultHomeView(user?.role))}
          />
        );
      }
    }

    switch (currentView) {
      case 'dashboard':
        return <DashboardView onNavigate={setCurrentView} />;
      case 'control-tower':
        return <OperationsControlTower onNavigate={setCurrentView} />;
      case 'shipments':
        return <ShipmentsView onNavigate={setCurrentView} />;
      case 'booking':
        return <ParcelCounterBooking user={user} selectedBranch={selectedBranch} onNavigate={setCurrentView} />;
      case 'hub-operations':
        return <HubOperationsView />;
      case 'cod-finance':
        return <CodReconciliationView />;
      case 'communications':
        return <CommunicationsView />;
      case 'dispatch':
        return <DispatchView />;
      case 'drivers':
        return <DriversView />;
      case 'vehicles':
        return <VehiclesView />;
      case 'driver':
        return <DriverView />;
      case 'products':
        return <ProductsView />;
      case 'inventory':
        return <InventoryView />;
      case 'orders':
        return <OrdersView />;
      case 'payments':
        return <PaymentsView />;
      case 'procurement':
        return <ProcurementView />;
      case 'customers':
        return <CustomersView />;
      case 'approvals':
        return <ApprovalsView />;
      case 'expenses':
        return <ExpensesView />;
      case 'reports':
        return <ReportsView />;
      case 'branches':
        return <BranchesView />;
      case 'users':
        return <UsersView />;
      case 'audit':
        return <AuditView />;
      default:
        return <DashboardView onNavigate={setCurrentView} />;
    }
  };

  if (mustChangePassword || user?.mustChangePassword) {
    return (
      <div className="min-h-screen bg-[#0c0e12] text-slate-200">
        <PasswordChangeModal isOpen isMandatory />
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-[#0c0e12] text-slate-200 flex flex-col overflow-hidden selection:bg-amber-500/30 selection:text-amber-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-slate-950"
      >
        Skip to main content
      </a>
      {/* Top Navigation Bar */}
      <Navbar
        onToggleNotifications={() => setNotificationsOpen(!notificationsOpen)}
        onStartTour={() => setSystemTourOpen(true)}
        unreadCount={unreadCount}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        isSidebarOpen={sidebarOpen}
        onToggleCollapse={toggleSidebarCollapse}
        isSidebarCollapsed={sidebarCollapsed}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar
          currentView={currentView}
          setView={setCurrentView}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
        />

        <main
          id="main-content"
          tabIndex={-1}
          ref={mainScrollRef}
          className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-5 scrollbar-gutter-stable"
        >
          <div className={`w-full ${currentView === 'vehicles' || currentView === 'drivers' ? '' : 'max-w-[1760px] mx-auto'}`}>
            <ErrorBoundary key={currentView}>
              <Suspense fallback={<ViewSkeleton view={currentView} />}>
                {renderView()}
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>

      {/* Slide-out Notifications Drawer */}
      <NotificationsDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onRefreshCount={setUnreadCount}
        onNavigate={setCurrentView}
      />

      <SystemTour
        isOpen={systemTourOpen}
        onClose={closeSystemTour}
        onNavigate={setCurrentView}
        selectedBranch={selectedBranch}
        user={user}
      />

      {/* Initial Organization & Operating Hub Setup Wizard */}
      <InitialSetupModal
        isOpen={initialSetupOpen}
        onClose={() => setInitialSetupOpen(false)}
        onComplete={handleInitialSetupComplete}
        onStartTour={() => {
          setInitialSetupOpen(false);
          setSystemTourOpen(true);
        }}
      />

      {/* Offline-First Synchronization Status Indicator */}
      <OfflineSyncStatus />

      {/* Floating System Toasts */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
