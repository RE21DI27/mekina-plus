import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  Plus,
  Scale,
  User as UserIcon,
  Sun,
  Moon,
  Bell,
  Heart,
  Shield,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isSellerRole, isStaffRole } from '../../services/businessRules';
import { BrandLogo } from '../ui/BrandLogo';

export function ClientLayout() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const accountTarget =
    state.role === 'VISITOR'
      ? '/auth/login'
      : isStaffRole(state.role)
        ? '/admin'
        : isSellerRole(state.role)
          ? '/seller'
          : '/buyer';

  const accountLabel =
    state.role === 'VISITOR'
      ? 'Sign In'
      : isStaffRole(state.role)
        ? 'Admin'
        : isSellerRole(state.role)
          ? 'Seller'
          : 'Account';

  const hideMobileTabBar = location.pathname.startsWith('/vehicle/');

  return (
    <div className="min-h-dvh flex flex-col bg-canvas dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      {/* Formal Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-navy-950/95 backdrop-blur-md border-b border-line dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Formal Wordmark with Terracotta Arc */}
          <Link to="/" className="shrink-0 flex items-center">
            <BrandLogo variant="client" />
          </Link>

          {/* Zone 2: Clean Single-Line Nav Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <NavLink
              to="/search"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors hover:text-action-500 dark:hover:text-white ${
                  isActive ? 'text-action-500 dark:text-white font-semibold' : ''
                }`
              }
            >
              Browse
            </NavLink>
            <NavLink
              to="/categories"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors hover:text-action-500 dark:hover:text-white ${
                  isActive ? 'text-action-500 dark:text-white font-semibold' : ''
                }`
              }
            >
              Categories
            </NavLink>
            <NavLink
              to="/compare"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors hover:text-action-500 dark:hover:text-white inline-flex items-center gap-1.5 ${
                  isActive ? 'text-action-500 dark:text-white font-semibold' : ''
                }`
              }
            >
              <span>Compare</span>
              {state.compareIds.length > 0 && (
                <span className="text-xs font-mono tabular-nums text-action-500 dark:text-action-300 font-bold">
                  ({state.compareIds.length})
                </span>
              )}
            </NavLink>
            <NavLink
              to="/dealer/abyssinia-auto-gallery"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors hover:text-action-500 dark:hover:text-white ${
                  isActive ? 'text-action-500 dark:text-white font-semibold' : ''
                }`
              }
            >
              Dealers
            </NavLink>
            <NavLink
              to="/prototype"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors hover:text-action-500 dark:hover:text-white ${
                  isActive ? 'text-action-500 dark:text-white font-semibold' : ''
                }`
              }
            >
              Prototype
            </NavLink>
          </nav>

          {/* Zone 3: Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
              aria-label={state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {state.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {state.role !== 'VISITOR' && (
              <Link
                to="/buyer/notifications"
                aria-label="Notifications"
                className="relative min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-coral-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}

            <Link
              to={accountTarget}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {isStaffRole(state.role) ? (
                <Shield className="w-4 h-4 text-action-500 dark:text-action-300" />
              ) : (
                <UserIcon className="w-4 h-4" />
              )}
              <span>{state.currentUser ? state.currentUser.name.split(' ')[0] : 'Sign In'}</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                if (state.role === 'VISITOR') {
                  navigate('/seller/onboarding');
                } else {
                  navigate('/seller/create');
                }
              }}
              className="hidden md:inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-action-500 hover:bg-action-600 dark:bg-action-400 dark:hover:bg-action-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Sell Vehicle</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 w-full min-w-0 ${hideMobileTabBar ? 'pb-24 md:pb-12' : 'pb-22 md:pb-12'}`}>
        <Outlet />
      </main>

      {/* Desktop Formal Footer */}
      <footer className="hidden md:block border-t border-line dark:border-slate-800 bg-white dark:bg-navy-950 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <BrandLogo variant="client" size="sm" />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
              Ethiopia&apos;s vehicle discovery and trust marketplace. Buyers contact verified sellers directly; all negotiations and payments happen offline.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider">Marketplace</p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li><Link to="/search?category=CARS" className="hover:text-action-500 dark:hover:text-action-300">Passenger Cars</Link></li>
              <li><Link to="/search?powertrain=BEV" className="hover:text-action-500 dark:hover:text-action-300">Electric Vehicles (BEV)</Link></li>
              <li><Link to="/search?category=PICKUPS" className="hover:text-action-500 dark:hover:text-action-300">4x4 Pickups</Link></li>
              <li><Link to="/search?category=TRUCKS" className="hover:text-action-500 dark:hover:text-action-300">Commercial Trucks</Link></li>
              <li><Link to="/search?category=MOTO_BAJAJ" className="hover:text-action-500 dark:hover:text-action-300">Bajaj &amp; Motorcycles</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider">Portals</p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li><Link to="/buyer" className="hover:text-action-500 dark:hover:text-action-300">Buyer Dashboard</Link></li>
              <li><Link to="/seller" className="hover:text-action-500 dark:hover:text-action-300">Seller Studio</Link></li>
              <li><Link to="/dealer/ethio-ev-direct-imports" className="hover:text-action-500 dark:hover:text-action-300">Importer Storefronts</Link></li>
              <li><Link to="/admin" className="hover:text-action-500 dark:hover:text-action-300">Administration Portal</Link></li>
              <li><Link to="/prototype" className="hover:text-action-500 dark:hover:text-action-300">Prototype Navigator (Fig 2.1–2.61)</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider">Trust &amp; Coverage</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Addis Ababa · Adama · Bahir Dar · Hawassa · Mekelle · Dire Dawa
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
              Independent 150-point inspection reports verified with SHA-256 checksums.
            </p>
          </div>
        </div>
        <div className="border-t border-slate-100 dark:border-slate-800 py-4 px-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>© 2026 Mekina Plus Ethiopia. Discovery &amp; Trust Platform.</span>
            <span>No cart · No escrow · Offline transactions only</span>
          </div>
        </div>
      </footer>

      {/* Native Mobile Bottom Tab Bar (< 768px) with circular active indigo highlight */}
      {!hideMobileTabBar && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-navy-950/95 backdrop-blur-md border-t border-line dark:border-slate-800 pb-safe shadow-[0_-4px_20px_rgba(30,23,71,0.06)]"
        >
          <div className="grid grid-cols-5 items-center h-16 px-2">
            <NavLink
              to="/"
              end
              aria-label="Home"
              className="flex flex-col items-center justify-center min-h-[44px]"
            >
              {({ isActive }) => (
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-action-500 dark:bg-action-400 text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-action-500'
                  }`}
                >
                  <Home className="w-5 h-5" />
                </span>
              )}
            </NavLink>

            <NavLink
              to="/search"
              aria-label="Search"
              className="flex flex-col items-center justify-center min-h-[44px]"
            >
              {({ isActive }) => (
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-action-500 dark:bg-action-400 text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-action-500'
                  }`}
                >
                  <Search className="w-5 h-5" />
                </span>
              )}
            </NavLink>

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => navigate(state.role === 'VISITOR' ? '/seller/onboarding' : '/seller/create')}
                aria-label="Sell a vehicle"
                className="w-11 h-11 rounded-2xl bg-action-500 hover:bg-action-600 dark:bg-action-400 text-white shadow-md flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <NavLink
              to="/compare"
              aria-label="Compare vehicles"
              className="relative flex flex-col items-center justify-center min-h-[44px]"
            >
              {({ isActive }) => (
                <span
                  className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-action-500 dark:bg-action-400 text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-action-500'
                  }`}
                >
                  <Scale className="w-5 h-5" />
                  {state.compareIds.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-coral-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {state.compareIds.length}
                    </span>
                  )}
                </span>
              )}
            </NavLink>

            <NavLink
              to={state.role === 'VISITOR' ? '/buyer/favorites' : accountTarget}
              aria-label={state.role === 'VISITOR' ? 'Saved vehicles' : accountLabel}
              className="flex flex-col items-center justify-center min-h-[44px]"
            >
              {({ isActive }) => (
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-action-500 dark:bg-action-400 text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-action-500'
                  }`}
                >
                  {state.role === 'VISITOR' ? <Heart className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
                </span>
              )}
            </NavLink>
          </div>
        </nav>
      )}
    </div>
  );
}
