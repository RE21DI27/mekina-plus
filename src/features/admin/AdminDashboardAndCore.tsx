import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Shield,
  Users,
  CarFront,
  FileCheck2,
  Flag,
  CheckCircle2,
  XCircle,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Role, VerificationSubmission } from '../../types/domain';
import { CATEGORY_LABELS } from '../../services/businessRules';
import { authService } from '../../services/mockServices';
import { BRAND_COLORS, CHART_PALETTE } from '../../theme/colors';
import {
  Button,
  Card,
  ConfirmDialog,
  FigureLabel,
  Input,
  Modal,
  Select,
  StatusTag,
  Tabs,
} from '../../components/ui/Primitives';

export function AdminLoginPage() {
  const { state, dispatch, notify } = useApp();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('Meron Assefa');
  const [passcode, setPasscode] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await authService.authenticateAdmin(identifier, passcode, state.users);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    dispatch({ type: 'SIGN_IN_USER', user: res.user });
    notify('success', 'Staff session started', `Signed in as ${res.user.name} (${res.user.role})`);
    navigate(res.user.role === 'MODERATOR' ? '/admin/moderation' : res.user.role === 'OPERATIONS_STAFF' || res.user.role === 'INSPECTOR' ? '/admin/inspections' : '/admin');
  };

  const staffQuick = state.users.filter((u) =>
    ['ADMIN', 'MODERATOR', 'OPERATIONS_STAFF', 'INSPECTOR'].includes(u.role)
  );

  return (
    <div className="min-h-dvh bg-navy-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-lg font-extrabold">
            Mekina <span className="text-coral-500">Ops Portal</span>
          </span>
          <FigureLabel fig="2.32" title="Admin Login" />
        </div>

        <Card className="bg-navy-900 border-slate-800 text-white" padding="lg">
          <div className="w-11 h-11 rounded-xl bg-action-500 flex items-center justify-center mb-4">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-extrabold">Staff Authentication</h1>
          <p className="text-xs text-slate-400 mt-1">
            Restricted access for Admins, Moderators, Operations Staff, and Certified Inspectors.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Input
              label="Staff Name or Phone"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="bg-navy-800 border-slate-700 text-white"
              required
            />
            <Input
              label="Staff Passcode"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="bg-navy-800 border-slate-700 text-white"
              required
            />
            {error && <p className="text-xs text-red-400 font-semibold">{error}</p>}
            <Button type="submit" fullWidth size="lg" disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In to Portal'}
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-800 space-y-2">
            <p className="text-[11px] font-semibold text-slate-400">Quick Demo Staff Sign-In:</p>
            <div className="grid grid-cols-2 gap-2">
              {staffQuick.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'SIGN_IN_USER', user: u });
                    navigate(
                      u.role === 'MODERATOR'
                        ? '/admin/moderation'
                        : u.role === 'ADMIN'
                          ? '/admin'
                          : '/admin/inspections'
                    );
                  }}
                  className="p-2.5 rounded-xl bg-navy-800 hover:bg-slate-700 text-left text-xs cursor-pointer"
                >
                  <p className="font-bold text-white truncate">{u.name}</p>
                  <p className="text-[10px] text-action-300 font-mono">{u.role}</p>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function AdminOverviewPage() {
  const { state } = useApp();

  const publishedCount = state.listings.filter((l) => l.status === 'PUBLISHED').length;
  const pendingMod = state.listings.filter((l) => l.status === 'PENDING_MODERATION').length;
  const pendingVer = state.verifications.filter((v) => v.status === 'PENDING').length;
  const openReports = state.reports.filter((r) => r.status === 'OPEN' || r.status === 'UNDER_REVIEW').length;

  const weeklyData = [
    { week: 'W1 Nov', listings: 18, inspections: 4 },
    { week: 'W2 Nov', listings: 24, inspections: 7 },
    { week: 'W3 Nov', listings: 29, inspections: 9 },
    { week: 'W4 Nov', listings: 35, inspections: 12 },
    { week: 'W1 Dec', listings: 42, inspections: 15 },
    { week: 'This Wk', listings: state.listings.length + 14, inspections: state.inspections.length + 14 },
  ];

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    state.listings.forEach((l) => {
      const label = CATEGORY_LABELS[l.specs.category];
      map.set(label, (map.get(label) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [state.listings]);

  const reportData = useMemo(() => {
    const map = new Map<string, number>();
    state.reports.forEach((r) => {
      const k = r.category.replace('_', ' ');
      map.set(k, (map.get(k) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [state.reports]);

  const PIE_COLORS = CHART_PALETTE.pieSlices;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Platform Overview Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Live marketplace KPIs, verification queues, and moderation load.
          </p>
        </div>
        <FigureLabel fig="2.33" title="Admin Dashboard" />
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Published Listings', value: publishedCount, sub: `${pendingMod} awaiting review`, icon: <CarFront className="w-4 h-4 text-action-500" /> },
          { label: 'Registered Users', value: state.users.length, sub: `${state.sellers.length} verified sellers`, icon: <Users className="w-4 h-4 text-trust-info" /> },
          { label: 'Pending Verifications', value: pendingVer, sub: 'Fayda / Trade / Import', icon: <FileCheck2 className="w-4 h-4 text-trust-warning" /> },
          { label: 'Open Community Reports', value: openReports, sub: `${state.auditLogs.length} audit events`, icon: <Flag className="w-4 h-4 text-trust-danger" /> },
        ].map((kpi) => (
          <Card key={kpi.label} padding="sm">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>{kpi.label}</span>
              {kpi.icon}
            </div>
            <p className="text-2xl font-extrabold tabular-nums text-navy-900 dark:text-white mt-2">
              {kpi.value}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">{kpi.sub}</p>
          </Card>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h2 className="text-sm font-bold text-navy-900 dark:text-white">Listings Submitted per Week</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="listings" stroke={CHART_PALETTE.primarySeries} fill={CHART_PALETTE.primarySeries} fillOpacity={0.18} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-sm font-bold text-navy-900 dark:text-white">Listings by Vehicle Category</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill={BRAND_COLORS.indigoDeep} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-sm font-bold text-navy-900 dark:text-white">Community Reports by Reason</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={reportData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                  {reportData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-sm font-bold text-navy-900 dark:text-white">Pending Verification &amp; Promo Queue</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {state.verifications
              .filter((v) => v.status === 'PENDING')
              .map((v) => (
                <div key={v.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{v.sellerName}</p>
                    <p className="text-slate-500">{v.docType.replace('_', ' ')} · {v.docNumber}</p>
                  </div>
                  <StatusTag tone="warning" label="Pending Review" />
                </div>
              ))}
            {state.promotions
              .filter((p) => p.status === 'AWAITING_PAYMENT')
              .map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{p.listingTitle}</p>
                    <p className="text-slate-500">Featured {p.durationDays}d · {p.paymentReference}</p>
                  </div>
                  <StatusTag tone="info" label="Awaiting Payment" />
                </div>
              ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const { state, dispatch, notify } = useApp();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [suspendTarget, setSuspendTarget] = useState<string | null>(null);

  const filtered = state.users.filter((u) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || u.name.toLowerCase().includes(q) || u.phone.toLowerCase().includes(q);
    const matchRole = !roleFilter || u.role === roleFilter;
    return matchQ && matchRole;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">User Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Search users, change roles, and enforce account suspensions with immutable audit logging.
          </p>
        </div>
        <FigureLabel fig="2.34" title="User Management" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or Ethiopian phone..."
            className="w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          {['BUYER', 'INDIVIDUAL_SELLER', 'DEALER', 'IMPORTER', 'BROKER', 'MODERATOR', 'OPERATIONS_STAFF', 'INSPECTOR', 'ADMIN'].map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
      </div>

      {/* Desktop Table / Mobile Cards */}
      <div className="hidden md:block overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 uppercase">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Phone</th>
              <th className="p-4">City</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="p-4 font-bold text-navy-900 dark:text-white">{u.name}</td>
                <td className="p-4 font-mono text-xs tabular-nums">{u.phone}</td>
                <td className="p-4 text-slate-600 dark:text-slate-300">{u.city}</td>
                <td className="p-4">
                  <select
                    aria-label={`Change role for ${u.name}`}
                    value={u.role}
                    onChange={(e) => {
                      dispatch({ type: 'CHANGE_USER_ROLE', userId: u.id, role: e.target.value as Role });
                      notify('success', 'Role updated', `${u.name} → ${e.target.value} (audit logged)`);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                  >
                    {['BUYER', 'INDIVIDUAL_SELLER', 'DEALER', 'IMPORTER', 'BROKER', 'MODERATOR', 'OPERATIONS_STAFF', 'INSPECTOR', 'ADMIN'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td className="p-4">
                  <StatusTag tone={u.suspended ? 'danger' : 'success'} label={u.suspended ? 'Suspended' : 'Active'} />
                </td>
                <td className="p-4 text-right">
                  <Button size="sm" variant={u.suspended ? 'outline' : 'danger'} onClick={() => setSuspendTarget(u.id)}>
                    {u.suspended ? 'Reinstate' : 'Suspend'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((u) => (
          <Card key={u.id} padding="sm" className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-navy-900 dark:text-white">{u.name}</p>
                <p className="text-xs font-mono text-slate-500">{u.phone} · {u.city}</p>
              </div>
              <StatusTag tone={u.suspended ? 'danger' : 'success'} label={u.suspended ? 'Suspended' : 'Active'} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-action-600">{u.role}</span>
              <Button size="sm" variant={u.suspended ? 'outline' : 'danger'} onClick={() => setSuspendTarget(u.id)}>
                {u.suspended ? 'Reinstate' : 'Suspend'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        onClose={() => setSuspendTarget(null)}
        onConfirm={() => {
          if (!suspendTarget) return;
          dispatch({ type: 'TOGGLE_USER_SUSPEND', userId: suspendTarget });
          notify('warning', 'Account status updated', 'Action recorded in immutable audit logs.');
        }}
        title="Confirm Account Status Change"
        description="Suspending or reinstating an account takes effect immediately and is permanently recorded in the audit log."
        confirmLabel="Confirm Action"
        danger
      />
    </div>
  );
}

export function AdminRolesMatrixPage() {
  const capabilities = [
    { name: 'Browse & Compare Public Listings', roles: ['VISITOR', 'BUYER', 'INDIVIDUAL_SELLER', 'DEALER', 'IMPORTER', 'BROKER', 'MODERATOR', 'OPERATIONS_STAFF', 'INSPECTOR', 'ADMIN'] },
    { name: 'Favorites, Saved Searches, In-App Chat', roles: ['BUYER', 'INDIVIDUAL_SELLER', 'DEALER', 'IMPORTER', 'BROKER', 'ADMIN'] },
    { name: 'Create & Manage Own Listings', roles: ['INDIVIDUAL_SELLER', 'DEALER', 'IMPORTER', 'BROKER'] },
    { name: 'Dealer Storefront & Subscription Tiers', roles: ['DEALER', 'IMPORTER'] },
    { name: 'Importer Stock State & Port ETA', roles: ['IMPORTER'] },
    { name: 'Moderation Queue & Report Enforcement', roles: ['MODERATOR', 'ADMIN'] },
    { name: 'Inspection Scheduling & Assignment', roles: ['OPERATIONS_STAFF', 'ADMIN'] },
    { name: 'Upload Signed PDF Inspection Reports', roles: ['INSPECTOR', 'OPERATIONS_STAFF', 'ADMIN'] },
    { name: 'Identity / Business Verification & Badges', roles: ['ADMIN'] },
    { name: 'Catalog, Promotions, Settings & Audit Logs', roles: ['ADMIN'] },
  ];

  const cols: Role[] = ['VISITOR', 'BUYER', 'INDIVIDUAL_SELLER', 'DEALER', 'IMPORTER', 'BROKER', 'MODERATOR', 'OPERATIONS_STAFF', 'INSPECTOR', 'ADMIN'];

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Roles &amp; Permissions Matrix</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Strict role-based access control across all 10 marketplace and operational actors.
          </p>
        </div>
        <FigureLabel fig="2.35" title="Roles & Permissions" />
      </div>

      <Card padding="none" className="overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[780px]">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
            <tr>
              <th className="p-3.5 font-bold text-slate-600 dark:text-slate-300 sticky left-0 bg-slate-50 dark:bg-slate-900">
                Capability
              </th>
              {cols.map((c) => (
                <th key={c} className="p-2.5 text-center font-mono text-[10px] text-slate-500">
                  {c.replace('_', ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {capabilities.map((cap) => (
              <tr key={cap.name}>
                <td className="p-3.5 font-semibold text-navy-900 dark:text-slate-100 sticky left-0 bg-white dark:bg-slate-900">
                  {cap.name}
                </td>
                {cols.map((c) => (
                  <td key={c} className="p-2.5 text-center">
                    {cap.roles.includes(c) ? (
                      <CheckCircle2 className="w-4 h-4 text-trust-success mx-auto" />
                    ) : (
                      <span className="text-slate-300 dark:text-slate-700">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function AdminVerificationsPage() {
  const { state, dispatch, notify } = useApp();
  const [searchParams] = useSearchParams();
  const initTab = (searchParams.get('tab') as 'identity' | 'business' | 'history') || 'identity';
  const [tab, setTab] = useState<'identity' | 'business' | 'history'>(initTab);
  const [reviewing, setReviewing] = useState<VerificationSubmission | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const identityQueue = state.verifications.filter(
    (v) => v.status === 'PENDING' && (v.docType === 'FAYDA_ID' || v.docType === 'PASSPORT')
  );
  const businessQueue = state.verifications.filter(
    (v) => v.status === 'PENDING' && (v.docType === 'TRADE_LICENSE' || v.docType === 'IMPORT_LICENSE')
  );
  const historyList = state.verifications.filter((v) => v.status !== 'PENDING');

  const currentList =
    tab === 'identity' ? identityQueue : tab === 'business' ? businessQueue : historyList;

  const fig = tab === 'business' ? '2.38' : tab === 'history' ? '2.39' : '2.36';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Seller Verification &amp; Evidence Badges
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Approving a submission immediately grants the verified badge to the seller and all of their live listings.
          </p>
        </div>
        <FigureLabel fig={fig} title="Verification Queue" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'identity', label: 'Identity Queue (Fayda / Passport)', count: identityQueue.length },
          { id: 'business', label: 'Business & Importer Licenses', count: businessQueue.length },
          { id: 'history', label: 'History & Badges', count: historyList.length },
        ]}
      />

      <div className="space-y-3">
        {currentList.length === 0 ? (
          <Card className="text-center py-10 text-sm text-slate-500">
            No verification records in this tab.
          </Card>
        ) : (
          currentList.map((sub) => (
            <Card key={sub.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-bold text-navy-900 dark:text-white">{sub.sellerName}</p>
                  <StatusTag tone="neutral" label={sub.sellerType} />
                  <StatusTag
                    tone={sub.status === 'APPROVED' ? 'success' : sub.status === 'REJECTED' ? 'danger' : 'warning'}
                    label={sub.status}
                  />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Document: <strong>{sub.docType.replace('_', ' ')}</strong> · Ref:{' '}
                  <span className="font-mono">{sub.docNumber}</span> · File: {sub.fileName}
                </p>
                {sub.reviewedBy && (
                  <p className="text-[11px] text-slate-500">
                    Reviewed by {sub.reviewedBy} {sub.rejectionReason ? `— Reason: ${sub.rejectionReason}` : ''}
                  </p>
                )}
              </div>

              {sub.status === 'PENDING' && (
                <Button size="sm" onClick={() => setReviewing(sub)}>
                  Review Document
                </Button>
              )}
            </Card>
          ))
        )}
      </div>

      {/* Document Review Modal (Fig 2.37) */}
      <Modal
        open={Boolean(reviewing)}
        onClose={() => {
          setReviewing(null);
          setRejectReason('');
        }}
        title="Document Evidence Review"
        subtitle={reviewing ? `${reviewing.sellerName} · ${reviewing.docType}` : undefined}
      >
        {reviewing && (
          <div className="space-y-4">
            <FigureLabel fig="2.37" title="Document Review" />
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 space-y-1.5 text-xs">
              <p><strong>Seller:</strong> {reviewing.sellerName} ({reviewing.sellerType})</p>
              <p><strong>Document Type:</strong> {reviewing.docType.replace('_', ' ')}</p>
              <p><strong>Document ID:</strong> <span className="font-mono">{reviewing.docNumber}</span></p>
              <p><strong>Attachment:</strong> {reviewing.fileName}</p>
            </div>

            <Input
              label="Rejection Reason (required only if rejecting)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Expired license date or blurry ID photo"
            />

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button
                variant="danger"
                onClick={() => {
                  if (!rejectReason.trim()) {
                    notify('error', 'Rejection reason required');
                    return;
                  }
                  dispatch({ type: 'REVIEW_VERIFICATION', id: reviewing.id, approve: false, reason: rejectReason });
                  notify('warning', 'Verification rejected', 'Audit log recorded.');
                  setReviewing(null);
                  setRejectReason('');
                }}
              >
                <XCircle className="w-4 h-4" />
                <span>Reject</span>
              </Button>
              <Button
                onClick={() => {
                  dispatch({ type: 'REVIEW_VERIFICATION', id: reviewing.id, approve: true });
                  notify('success', 'Verification approved & badge granted', 'Live on public marketplace.');
                  setReviewing(null);
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve &amp; Grant Badge</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
