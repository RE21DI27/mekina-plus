import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FileCheck2,
  FolderTree,
  CarFront,
  Scale,
  Flag,
  ClipboardCheck,
  Sparkles,
  CreditCard,
  BarChart3,
  ScrollText,
  Settings,
  Bell,
  Menu,
  X,
  ArrowLeft,
  Sun,
  Moon,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Role } from '../../types/domain';
import { isStaffRole } from '../../services/businessRules';
import { Button } from '../ui/Primitives';
import { BrandLogo } from '../ui/BrandLogo';

interface AdminNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  roles: Role[];
  end?: boolean;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { to: '/admin', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, roles: ['ADMIN'], end: true },
  { to: '/admin/moderation', label: 'Moderation Queue', icon: <Scale className="w-4 h-4" />, roles: ['ADMIN', 'MODERATOR'] },
  { to: '/admin/reports', label: 'Report Queue', icon: <Flag className="w-4 h-4" />, roles: ['ADMIN', 'MODERATOR'] },
  { to: '/admin/inspections', label: 'Inspections & Ops', icon: <ClipboardCheck className="w-4 h-4" />, roles: ['ADMIN', 'OPERATIONS_STAFF', 'INSPECTOR'] },
  { to: '/admin/verifications', label: 'Verifications', icon: <FileCheck2 className="w-4 h-4" />, roles: ['ADMIN'] },
  { to: '/admin/listings', label: 'All Listings', icon: <CarFront className="w-4 h-4" />, roles: ['ADMIN', 'MODERATOR', 'OPERATIONS_STAFF'] },
  { to: '/admin/users', label: 'Users', icon: <Users className="w-4 h-4" />, roles: ['ADMIN'] },
  { to: '/admin/roles', label: 'Roles & Matrix', icon: <ShieldCheck className="w-4 h-4" />, roles: ['ADMIN'] },
  { to: '/admin/catalog', label: 'Catalog & Locations', icon: <FolderTree className="w-4 h-4" />, roles: ['ADMIN'] },
  { to: '/admin/promotions', label: 'Promotions', icon: <Sparkles className="w-4 h-4" />, roles: ['ADMIN'] },
  { to: '/admin/subscriptions', label: 'Subscriptions', icon: <CreditCard className="w-4 h-4" />, roles: ['ADMIN'] },
  { to: '/admin/analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" />, roles: ['ADMIN'] },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: <ScrollText className="w-4 h-4" />, roles: ['ADMIN'] },
  { to: '/admin/settings', label: 'System Settings', icon: <Settings className="w-4 h-4" />, roles: ['ADMIN'] },
  { to: '/admin/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, roles: ['ADMIN', 'MODERATOR', 'OPERATIONS_STAFF', 'INSPECTOR'] },
];

export function AdminLayout() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!isStaffRole(state.role)) {
    return (
      <div className="min-h-dvh bg-canvas dark:bg-navy-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-navy-900 text-white flex items-center justify-center">
            <Lock className="w-6 h-6 text-action-500" />
          </div>
          <h1 className="text-lg font-bold text-navy-900 dark:text-white">Protected Staff Portal</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            This portal is restricted to Moderator, Operations Staff, Inspector, and Admin accounts. Current role:{' '}
            <strong className="text-navy-900 dark:text-white">{state.role}</strong>.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Button fullWidth onClick={() => navigate('/admin/login')}>
              Admin Login
            </Button>
            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                dispatch({ type: 'SWITCH_DEMO_ROLE', role: 'ADMIN' });
              }}
            >
              Demo as Admin
            </Button>
          </div>
          <Link to="/" className="inline-block text-xs font-semibold text-slate-500 hover:text-action-500">
            ← Return to Public Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const allowedNav = ADMIN_NAV_ITEMS.filter((item) => item.roles.includes(state.role));

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-900 text-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
        <Link to="/admin" className="flex items-center">
          <BrandLogo variant="ops" inverted size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-2 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-slate-800">
        <p className="text-xs font-semibold text-white truncate">{state.currentUser?.name}</p>
        <p className="text-[11px] text-slate-400 font-mono">{state.role.replace('_', ' ')}</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {allowedNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-action-400 text-white'
                  : 'text-slate-300 hover:bg-navy-800 hover:text-white'
              }`
            }
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-1">
        <Link
          to="/prototype"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:bg-navy-800 hover:text-white"
        >
          <span>Prototype Navigator</span>
        </Link>
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-navy-800 hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Public Marketplace</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex bg-canvas dark:bg-navy-950 text-navy-900 dark:text-slate-100">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-dvh border-r border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-xs flex"
          onClick={() => setDrawerOpen(false)}
        >
          <div className="w-72 max-w-[85vw] h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Portal Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-navy-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-bold text-navy-900 dark:text-white truncate">
                Mekina Plus Administration
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Live synced with client marketplace · Audit logging enabled
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
              aria-label="Toggle theme"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {state.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/admin/notifications"
              aria-label="Admin notifications"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Bell className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              View Live Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto pb-20">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
