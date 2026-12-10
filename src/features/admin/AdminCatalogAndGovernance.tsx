import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Plus,
  Sparkles,
  CheckCircle2,
  Lock,
  Settings,
  Bell,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ListingStatus, PlatformSettings } from '../../types/domain';
import { CATEGORY_LABELS, formatEtb, STATUS_LABELS } from '../../services/businessRules';
import { SUBSCRIPTION_PLANS } from '../../data/seedData';
import { CHART_PALETTE } from '../../theme/colors';
import {
  Button,
  Card,
  ConfirmDialog,
  FigureLabel,
  Input,
  Select,
  StatusTag,
  Tabs,
} from '../../components/ui/Primitives';

export function AdminCatalogPage() {
  const { state, dispatch, notify } = useApp();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<'categories' | 'makes' | 'specs' | 'locations'>(
    (searchParams.get('tab') as 'categories' | 'makes' | 'specs' | 'locations') || 'makes'
  );
  const [newMake, setNewMake] = useState('');
  const [selectedMakeId, setSelectedMakeId] = useState(state.catalogMakes[0]?.id ?? '');
  const [newModel, setNewModel] = useState('');
  const [selectedRegion, setSelectedRegion] = useState(state.locations[0]?.region ?? 'Addis Ababa');
  const [newCity, setNewCity] = useState('');

  const figMap = { categories: '2.40', makes: '2.41', specs: '2.42', locations: '2.43' };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Vehicle Catalog &amp; Ethiopian Locations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Changes sync immediately to Search filters and the Seller Create Listing wizard.
          </p>
        </div>
        <FigureLabel fig={figMap[tab]} title="Catalog Management" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'categories', label: 'Categories', count: 5 },
          { id: 'makes', label: 'Makes & Models', count: state.catalogMakes.length },
          { id: 'specs', label: 'Specifications' },
          { id: 'locations', label: 'Locations', count: state.locations.length },
        ]}
      />

      {tab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <Card key={key} padding="sm">
              <p className="text-xs font-mono text-slate-400">{key}</p>
              <p className="text-base font-bold text-navy-900 dark:text-white mt-1">{label}</p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                {state.listings.filter((l) => l.specs.category === key).length} total listings
              </p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'makes' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMake.trim()) return;
                  dispatch({
                    type: 'ADD_CATALOG_MAKE',
                    make: {
                      id: `mk-${Date.now()}`,
                      name: newMake.trim(),
                      categories: ['CARS'],
                      models: ['Standard'],
                      popular: false,
                    },
                  });
                  notify('success', 'Make added to catalog', newMake);
                  setNewMake('');
                }}
                className="flex items-end gap-2"
              >
                <Input label="Add New Manufacturer" value={newMake} onChange={(e) => setNewMake(e.target.value)} placeholder="e.g. Chery" />
                <Button type="submit">
                  <Plus className="w-4 h-4" /> Add
                </Button>
              </form>
            </Card>

            <Card>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newModel.trim()) return;
                  dispatch({ type: 'ADD_CATALOG_MODEL', makeId: selectedMakeId, model: newModel.trim() });
                  notify('success', 'Model added', newModel);
                  setNewModel('');
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end"
              >
                <Select label="Make" value={selectedMakeId} onChange={(e) => setSelectedMakeId(e.target.value)}>
                  {state.catalogMakes.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </Select>
                <Input label="New Model" value={newModel} onChange={(e) => setNewModel(e.target.value)} placeholder="e.g. Fortuner" />
                <Button type="submit">Add Model</Button>
              </form>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.catalogMakes.map((m) => (
              <Card key={m.id} padding="sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-navy-900 dark:text-white">{m.name}</p>
                  <span className="text-xs text-slate-500 tabular-nums">{m.models.length} models</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {m.models.join(' · ')}
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'specs' && (
        <Card className="space-y-3">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">Conditional Specification Schema</h2>
          <p className="text-xs text-slate-500">
            Powertrain-driven validation rules enforced across the Create Listing wizard and API layer.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
            {[
              ['BEV / PHEV Required Fields', 'Battery Capacity (kWh), Charging Port (GB/T, CCS2, Type 2, CHAdeMO), Rated Range'],
              ['Petrol / Diesel Required Fields', 'Engine Displacement (cc), Transmission, Drivetrain'],
              ['Year Bounds', '1970 through current year + 1'],
              ['VIN Privacy Masking', 'Masked publicly to first 8 + last 3 characters'],
            ].map(([k, v]) => (
              <div key={k} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <p className="font-bold text-navy-900 dark:text-white">{k}</p>
                <p className="text-slate-600 dark:text-slate-400 mt-1">{v}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'locations' && (
        <div className="space-y-4">
          <Card>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCity.trim()) return;
                dispatch({ type: 'ADD_LOCATION_CITY', region: selectedRegion, city: newCity.trim() });
                notify('success', 'City added', `${newCity} (${selectedRegion})`);
                setNewCity('');
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
            >
              <Select label="Region" value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value)}>
                {state.locations.map((r) => (
                  <option key={r.region} value={r.region}>{r.region}</option>
                ))}
              </Select>
              <Input label="Add City" value={newCity} onChange={(e) => setNewCity(e.target.value)} placeholder="e.g. Shashemene" />
              <Button type="submit">Add Ethiopian City</Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.locations.map((loc) => (
              <Card key={loc.region} padding="sm" className="space-y-2">
                <p className="text-sm font-bold text-navy-900 dark:text-white">{loc.region}</p>
                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {loc.cities.map((c) => (
                    <p key={c.name}>
                      <strong className="text-navy-900 dark:text-slate-200">{c.name}:</strong>{' '}
                      {(c.subCities ?? []).join(', ')}
                    </p>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminListingsPage() {
  const { state, dispatch, notify } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const filtered = state.listings.filter((l) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || l.title.toLowerCase().includes(q) || l.sellerName.toLowerCase().includes(q);
    const matchS = !statusFilter || l.status === statusFilter;
    return matchQ && matchS;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">All Listings Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {filtered.length} total records across all lifecycle states.
          </p>
        </div>
        <FigureLabel fig="2.44" title="Listing Management" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search listings by title or seller..."
            className="w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          {(Object.keys(STATUS_LABELS) as ListingStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </Select>
      </div>

      <div className="hidden md:block overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 uppercase">
            <tr>
              <th className="p-4">Vehicle</th>
              <th className="p-4">Seller</th>
              <th className="p-4">Price</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Quick Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {paged.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="p-4">
                  <Link to={`/vehicle/${l.id}`} className="font-bold text-navy-900 dark:text-white hover:text-action-500">
                    {l.title}
                  </Link>
                  <p className="text-xs text-slate-500">{l.location.city}</p>
                </td>
                <td className="p-4 text-xs">{l.sellerName} ({l.sellerType})</td>
                <td className="p-4 font-bold tabular-nums">{formatEtb(l.priceEtb, l.priceType)}</td>
                <td className="p-4">
                  <StatusTag
                    tone={l.status === 'PUBLISHED' ? 'success' : l.status === 'REJECTED' ? 'danger' : 'warning'}
                    label={STATUS_LABELS[l.status]}
                  />
                </td>
                <td className="p-4 text-right">
                  {l.status === 'PENDING_MODERATION' ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        dispatch({ type: 'TRANSITION_LISTING_STATUS', listingId: l.id, to: 'PUBLISHED' });
                        notify('success', 'Listing published live');
                      }}
                    >
                      Approve
                    </Button>
                  ) : l.status === 'PUBLISHED' ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        dispatch({ type: 'TRANSITION_LISTING_STATUS', listingId: l.id, to: 'PAUSED' });
                        notify('info', 'Listing paused');
                      }}
                    >
                      Pause
                    </Button>
                  ) : (
                    <Link to={`/vehicle/${l.id}`} className="text-xs font-semibold text-action-600 hover:underline">
                      View
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {paged.map((l) => (
          <Card key={l.id} padding="sm" className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <Link to={`/vehicle/${l.id}`} className="text-sm font-bold text-navy-900 dark:text-white">
                {l.title}
              </Link>
              <StatusTag tone={l.status === 'PUBLISHED' ? 'success' : 'warning'} label={STATUS_LABELS[l.status]} />
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              {formatEtb(l.priceEtb, l.priceType)} · {l.sellerName}
            </p>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 tabular-nums">
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

export function AdminPromotionsPage() {
  const { state, dispatch, notify } = useApp();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Promotions Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Verify offline bank/Telebirr reference and activate Featured placement. Immediately applies the Featured badge live.
          </p>
        </div>
        <FigureLabel fig="2.56" title="Promotions" />
      </div>

      <div className="space-y-3.5">
        {state.promotions.map((p) => (
          <Card key={p.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles className="w-4 h-4 text-action-500" />
                <p className="text-base font-bold text-navy-900 dark:text-white">{p.listingTitle}</p>
                <StatusTag
                  tone={p.status === 'ACTIVE' ? 'success' : 'warning'}
                  label={p.status === 'AWAITING_PAYMENT' ? 'Awaiting payment confirmation' : p.status}
                />
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                Seller: {p.sellerName} · {p.durationDays} days · {formatEtb(p.priceEtb)} · Ref:{' '}
                <span className="font-mono">{p.paymentReference}</span>
                {p.startDate && p.endDate ? ` · Active ${p.startDate} → ${p.endDate}` : ''}
              </p>
            </div>
            {p.status === 'AWAITING_PAYMENT' && (
              <Button size="sm" onClick={() => setConfirmId(p.id)}>
                Confirm Offline Payment &amp; Activate
              </Button>
            )}
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirmId)}
        onClose={() => setConfirmId(null)}
        onConfirm={() => {
          if (!confirmId) return;
          dispatch({ type: 'ACTIVATE_PROMOTION', id: confirmId });
          notify('success', 'Promotion activated live!', 'The Featured badge is now visible on the public marketplace.');
        }}
        title="Activate Featured Promotion?"
        description="Confirm that offline payment has been received. This activates Featured placement immediately and logs an audit entry."
        confirmLabel="Activate Promotion"
      />
    </div>
  );
}

export function AdminSubscriptionsPage() {
  const { state, dispatch, notify } = useApp();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Dealer &amp; Importer Subscription Plans
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Configure listing tiers and activate pending upgrades after offline invoice confirmation.
          </p>
        </div>
        <FigureLabel fig="2.57" title="Subscription Plans" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SUBSCRIPTION_PLANS.map((plan) => (
          <Card key={plan.id} padding="sm" className="space-y-2">
            <p className="text-sm font-extrabold text-navy-900 dark:text-white">{plan.name}</p>
            <p className="text-lg font-extrabold text-action-500 dark:text-action-300 tabular-nums">{formatEtb(plan.monthlyPriceEtb)}/mo</p>
            <p className="text-xs text-slate-500">
              Quota: {plan.maxActiveListings} · Boosts: {plan.monthlyBoosts}/mo
            </p>
          </Card>
        ))}
      </div>

      <Card className="space-y-3">
        <h2 className="text-base font-bold text-navy-900 dark:text-white">Subscription Activation Requests</h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {state.subscriptionRequests.map((req) => (
            <div key={req.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-navy-900 dark:text-white">
                  {req.sellerName} → <span className="text-action-500 dark:text-action-300">{req.tierId}</span>
                </p>
                <p className="text-xs text-slate-500">Requested {new Date(req.requestedAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusTag
                  tone={req.status === 'ACTIVE' ? 'success' : 'warning'}
                  label={req.status === 'AWAITING_PAYMENT' ? 'Awaiting payment' : req.status}
                />
                {req.status === 'AWAITING_PAYMENT' && (
                  <Button size="sm" onClick={() => setConfirmId(req.id)}>
                    Activate Tier
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(confirmId)}
        onClose={() => setConfirmId(null)}
        onConfirm={() => {
          if (!confirmId) return;
          dispatch({ type: 'ACTIVATE_SUBSCRIPTION', id: confirmId });
          notify('success', 'Subscription activated', 'Seller quota upgraded live.');
        }}
        title="Activate Seller Subscription Tier?"
        description="Confirm offline invoice settlement to upgrade the seller's active listing quota immediately."
        confirmLabel="Activate Tier"
      />
    </div>
  );
}

export function AdminAnalyticsPage() {
  const { state } = useApp();
  const cityCounts = Array.from(
    state.listings.reduce((acc, l) => {
      acc.set(l.location.city, (acc.get(l.location.city) ?? 0) + 1);
      return acc;
    }, new Map<string, number>())
  ).map(([city, listings]) => ({ city, listings }));

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Reports &amp; Marketplace Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Regional Ethiopian inventory distribution and buyer contact conversion.
          </p>
        </div>
        <FigureLabel fig="2.58" title="Reports & Analytics" />
      </div>

      <Card className="space-y-4">
        <h2 className="text-sm font-bold text-navy-900 dark:text-white">Listings by Ethiopian City</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cityCounts}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="city" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="listings" fill={CHART_PALETTE.primarySeries} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

export function AdminAuditLogsPage() {
  const { state } = useApp();
  const [filter, setFilter] = useState('');

  const filtered = state.auditLogs.filter((a) => {
    const q = filter.trim().toLowerCase();
    return (
      !q ||
      a.action.toLowerCase().includes(q) ||
      a.actorName.toLowerCase().includes(q) ||
      a.targetId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Immutable Audit Logs</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-action-500" />
            <span>Read-only permanent ledger — historical records cannot be edited or deleted.</span>
          </p>
        </div>
        <FigureLabel fig="2.59" title="Audit Logs" />
      </div>

      <Input
        placeholder="Filter by actor, action, or target ID..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />

      <div className="space-y-2.5">
        {filtered.map((entry) => (
          <Card key={entry.id} padding="sm" className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="space-y-0.5">
              <p className="font-mono font-bold text-navy-900 dark:text-white">
                {entry.action} <span className="text-slate-400">({entry.targetType}:{entry.targetId})</span>
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                Before: {entry.before} → <strong className="text-navy-900 dark:text-slate-200">After: {entry.after}</strong>
              </p>
            </div>
            <div className="sm:text-right font-mono text-slate-500 shrink-0">
              <p className="font-semibold text-navy-900 dark:text-slate-200">
                {entry.actorName} ({entry.actorRole})
              </p>
              <p>{entry.timestamp}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { state, dispatch, notify } = useApp();
  const [form, setForm] = useState<PlatformSettings>(state.settings);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Platform System Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Changes enforce live business limits across all client pages and write an audit record.
          </p>
        </div>
        <FigureLabel fig="2.60" title="System Settings" />
      </div>

      <Card className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Individual Seller Active Limit"
            type="number"
            min={1}
            max={10}
            value={String(form.individualMaxActiveListings)}
            onChange={(e) => setForm({ ...form, individualMaxActiveListings: Number(e.target.value) || 2 })}
          />
          <Input
            label="Phone Reveals Limit (per hour)"
            type="number"
            min={1}
            max={50}
            value={String(form.phoneRevealsPerHour)}
            onChange={(e) => setForm({ ...form, phoneRevealsPerHour: Number(e.target.value) || 10 })}
          />
          <Input
            label="Listing Auto-Expiry (days)"
            type="number"
            min={7}
            max={180}
            value={String(form.listingExpiryDays)}
            onChange={(e) => setForm({ ...form, listingExpiryDays: Number(e.target.value) || 45 })}
          />
          <Input
            label="Auto-Hide Report Threshold"
            type="number"
            min={2}
            max={15}
            value={String(form.autoHideReportThreshold)}
            onChange={(e) => setForm({ ...form, autoHideReportThreshold: Number(e.target.value) || 4 })}
          />
        </div>

        <Button onClick={() => setConfirmOpen(true)}>
          <Settings className="w-4 h-4" />
          <span>Save Platform Settings</span>
        </Button>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          dispatch({ type: 'UPDATE_SETTINGS', settings: form });
          notify('success', 'System settings updated', 'Live limits synced across client marketplace.');
        }}
        title="Update Global Platform Rules?"
        description="These limits immediately govern seller quotas, hourly phone reveals, and report auto-hiding."
        confirmLabel="Save & Audit Log"
      />
    </div>
  );
}

export function AdminNotificationsPage() {
  const { state } = useApp();
  const items = [
    {
      title: `${state.listings.filter((l) => l.status === 'PENDING_MODERATION').length} listings awaiting moderation`,
      detail: 'Review automated duplicate and price sanity checks.',
      to: '/admin/moderation',
    },
    {
      title: `${state.verifications.filter((v) => v.status === 'PENDING').length} seller verification documents pending`,
      detail: 'Fayda ID, Passport, Trade License, or Import License submissions.',
      to: '/admin/verifications',
    },
    {
      title: `${state.promotions.filter((p) => p.status === 'AWAITING_PAYMENT').length} featured promotions awaiting payment confirmation`,
      detail: 'Confirm offline CBE/Telebirr payment reference to activate.',
      to: '/admin/promotions',
    },
    {
      title: `${state.inspections.filter((i) => i.stage !== 'REPORT_UPLOADED').length} active inspections in progress`,
      detail: 'Assign inspectors, schedule center bays, or upload signed PDF reports.',
      to: '/admin/inspections',
    },
  ];

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Admin Operational Alerts</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time workload notifications for staff actors.
          </p>
        </div>
        <FigureLabel fig="2.61" title="Admin Notifications" />
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <Link key={item.title} to={item.to} className="block">
            <Card padding="sm" className="hover:border-action-500 transition-colors flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Bell className="w-4 h-4 text-action-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-navy-900 dark:text-white">{item.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                </div>
              </div>
              <CheckCircle2 className="w-4 h-4 text-slate-400 shrink-0" />
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
