import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Plus,
  Eye,
  Phone,
  MessageSquare,
  ShieldCheck,
  FileCheck2,
  Building2,
  Ship,
  Sparkles,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  ImporterStockStatus,
  Listing,
  ListingStatus,
  SellerType,
  SubscriptionTierId,
  VerificationDocType,
} from '../../types/domain';
import {
  canTransitionListing,
  formatBrokerDisclosure,
  formatEtb,
  getSellerListingQuota,
  IMPORTER_STATUS_LABELS,
  isSellerRole,
  STATUS_LABELS,
} from '../../services/businessRules';
import { SUBSCRIPTION_PLANS } from '../../data/seedData';
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FigureLabel,
  Input,
  Modal,
  ProgressRing,
  Select,
  StatusTag,
  Tabs,
  TrustBadge,
} from '../../components/ui/Primitives';

export function SellerSubNav() {
  const { getCurrentSeller } = useApp();
  const seller = getCurrentSeller();
  const type = seller?.sellerType ?? 'DEALER';

  const links = [
    { to: '/seller', label: 'Overview', end: true },
    { to: '/seller/listings', label: 'My Listings' },
    { to: '/seller/create', label: '+ Create Listing' },
    { to: '/seller/verification', label: 'Verification' },
    ...(type === 'DEALER' ? [{ to: '/seller/storefront', label: 'Storefront' }] : []),
    ...(type === 'IMPORTER' ? [{ to: '/seller/importer-stock', label: 'Importer Stock' }] : []),
    ...(type === 'DEALER' || type === 'IMPORTER'
      ? [{ to: '/seller/subscriptions', label: 'Plans & Promos' }]
      : []),
    { to: '/seller/onboarding', label: 'Seller Class' },
  ];

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-navy-900 dark:bg-action-500 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export function SellerGuard({ children }: { children: React.ReactNode }) {
  const { state, ensureRoleForSellerType } = useApp();
  if (!isSellerRole(state.role)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <Card padding="lg" className="text-center space-y-4">
          <h1 className="text-xl font-extrabold text-navy-900 dark:text-white">Switch to a Seller Workspace</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Choose a seller account class to explore role-specific quotas, verification documents, importer stock, and broker disclosures.
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            {(
              [
                ['INDIVIDUAL', 'Individual (max 2)'],
                ['DEALER', 'Licensed Dealer'],
                ['IMPORTER', 'Licensed Importer'],
                ['BROKER', 'Broker (Delala)'],
              ] as const
            ).map(([type, label]) => (
              <Button key={type} variant="outline" onClick={() => ensureRoleForSellerType(type)}>
                {label}
              </Button>
            ))}
          </div>
        </Card>
      </div>
    );
  }
  return (
    <>
      <SellerSubNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8">{children}</div>
    </>
  );
}

export function SellerDashboardPage() {
  const { state, getCurrentSeller } = useApp();
  const navigate = useNavigate();
  const seller = getCurrentSeller();

  const myListings = seller
    ? state.listings.filter((l) => l.sellerId === seller.id)
    : [];

  const counts: Record<ListingStatus, number> = {
    PUBLISHED: myListings.filter((l) => l.status === 'PUBLISHED').length,
    PENDING_MODERATION: myListings.filter((l) => l.status === 'PENDING_MODERATION').length,
    DRAFT: myListings.filter((l) => l.status === 'DRAFT').length,
    PAUSED: myListings.filter((l) => l.status === 'PAUSED').length,
    SOLD: myListings.filter((l) => l.status === 'SOLD').length,
    REJECTED: myListings.filter((l) => l.status === 'REJECTED').length,
    EXPIRED: myListings.filter((l) => l.status === 'EXPIRED').length,
    ARCHIVED: myListings.filter((l) => l.status === 'ARCHIVED').length,
  };

  const quota = seller
    ? getSellerListingQuota(
        seller.sellerType,
        seller.subscriptionTier,
        state.settings.individualMaxActiveListings
      )
    : 2;

  const totalViews = myListings.reduce((sum, l) => sum + l.viewsCount, 0);
  const totalReveals = myListings.reduce((sum, l) => sum + l.phoneRevealsCount, 0);
  const totalChats = myListings.reduce((sum, l) => sum + l.chatsCount, 0);

  return (
    <SellerGuard>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
                {seller?.displayName ?? 'Seller Studio'}
              </h1>
              <StatusTag tone="info" label={seller?.sellerType ?? 'SELLER'} />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              {seller?.badges.map((b) => (
                <TrustBadge key={b} badge={b} />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <FigureLabel fig="2.21" title="Seller Dashboard" />
            <Button onClick={() => navigate('/seller/create')}>
              <Plus className="w-4 h-4" />
              <span>New Listing</span>
            </Button>
          </div>
        </div>

        {seller?.sellerType === 'BROKER' && (
          <Card className="bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
            <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
              Automatic Broker Disclosure Active
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
              Every listing you create permanently displays:{' '}
              <strong>&ldquo;{formatBrokerDisclosure(seller.displayName)}&rdquo;</strong>
            </p>
          </Card>
        )}

        {/* Quota & Performance Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">Active Listing Quota</p>
              <p className="text-2xl font-extrabold tabular-nums text-navy-900 dark:text-white mt-1">
                {counts.PUBLISHED} / {quota === 'UNLIMITED' ? '∞' : quota}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {seller?.sellerType === 'INDIVIDUAL' || seller?.sellerType === 'BROKER'
                  ? `Max ${state.settings.individualMaxActiveListings} active listings`
                  : `Plan: ${seller?.subscriptionTier ?? 'TIER_1'}`}
              </p>
            </div>
            <ProgressRing
              value={counts.PUBLISHED}
              max={quota === 'UNLIMITED' ? Math.max(counts.PUBLISHED, 10) : quota}
              label={quota === 'UNLIMITED' ? '∞' : `${counts.PUBLISHED}/${quota}`}
            />
          </Card>

          <Card>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Total Listing Views</span>
              <Eye className="w-4 h-4 text-action-500" />
            </div>
            <p className="text-2xl font-extrabold tabular-nums text-navy-900 dark:text-white mt-2">
              {totalViews.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Across {myListings.length} listings</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Phone Reveals</span>
              <Phone className="w-4 h-4 text-trust-success" />
            </div>
            <p className="text-2xl font-extrabold tabular-nums text-navy-900 dark:text-white mt-2">
              {totalReveals.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">High-intent buyer calls</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>In-App Chats</span>
              <MessageSquare className="w-4 h-4 text-trust-info" />
            </div>
            <p className="text-2xl font-extrabold tabular-nums text-navy-900 dark:text-white mt-2">
              {totalChats.toLocaleString()}
            </p>
            <Link to="/buyer/chat" className="text-[11px] font-semibold text-action-600 hover:underline mt-0.5 inline-block">
              Reply to buyers →
            </Link>
          </Card>
        </div>

        {/* Status Breakdown Grid */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Listings by Lifecycle Status</h2>
            <Link to="/seller/listings" className="text-xs font-semibold text-action-500 dark:text-action-300 hover:underline">
              Manage inventory →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {(
              [
                ['PUBLISHED', 'Active', 'text-trust-success'],
                ['PENDING_MODERATION', 'Pending', 'text-trust-warning'],
                ['DRAFT', 'Drafts', 'text-slate-600 dark:text-slate-300'],
                ['PAUSED', 'Paused', 'text-slate-500'],
                ['SOLD', 'Sold', 'text-trust-info'],
                ['REJECTED', 'Rejected', 'text-trust-danger'],
                ['EXPIRED', 'Expired', 'text-slate-400'],
              ] as const
            ).map(([key, label, color]) => (
              <Link
                key={key}
                to={`/seller/listings?status=${key}`}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
                <p className={`text-xl font-extrabold tabular-nums mt-1 ${color}`}>{counts[key]}</p>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </SellerGuard>
  );
}

export function SellerOnboardingPage() {
  const { state, dispatch, notify, ensureRoleForSellerType, getCurrentSeller } = useApp();
  const navigate = useNavigate();
  const currentSeller = getCurrentSeller();

  const [selectedType, setSelectedType] = useState<SellerType>(currentSeller?.sellerType ?? 'INDIVIDUAL');
  const [displayName, setDisplayName] = useState(currentSeller?.displayName ?? state.currentUser?.name ?? '');
  const [businessName, setBusinessName] = useState(currentSeller?.businessName ?? '');
  const [address, setAddress] = useState(currentSeller?.address ?? 'Bole, Addis Ababa');
  const [portFocus, setPortFocus] = useState('Djibouti / Modjo Dry Port');
  const [brokerAck, setBrokerAck] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    ensureRoleForSellerType(selectedType);
    if (currentSeller) {
      dispatch({
        type: 'UPDATE_SELLER_PROFILE',
        sellerId: currentSeller.id,
        patch: {
          displayName,
          businessName: selectedType === 'DEALER' || selectedType === 'IMPORTER' ? businessName : undefined,
          address,
          onboardingComplete: true,
        },
      });
    }
    notify('success', 'Seller onboarding completed', `Active seller class: ${selectedType}`);
    navigate('/seller');
  };

  const classes: { id: SellerType; title: string; rule: string; docs: string }[] = [
    {
      id: 'INDIVIDUAL',
      title: 'Individual Owner',
      rule: `Up to ${state.settings.individualMaxActiveListings} active listings`,
      docs: 'Fayda Digital ID or Passport',
    },
    {
      id: 'DEALER',
      title: 'Licensed Dealer',
      rule: 'Public storefront + 15 / 50 / Unlimited tiers',
      docs: 'Ethiopian Trade License',
    },
    {
      id: 'IMPORTER',
      title: 'Licensed Importer',
      rule: 'In-Transit, Customs Clearing & Pre-Order stock tracking',
      docs: 'Ministry of Trade Import License',
    },
    {
      id: 'BROKER',
      title: 'Broker (Delala)',
      rule: 'Mandatory non-editable owner disclosure on all listings',
      docs: 'Fayda Digital ID or Passport',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Seller Class &amp; Onboarding
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Complete your seller class profile before submitting listings for moderation.
          </p>
        </div>
        <FigureLabel fig="2.22" title="Seller Onboarding" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {classes.map((c) => {
          const active = selectedType === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedType(c.id)}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                active
                  ? 'border-action-500 bg-action-50/50 dark:bg-action-500/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-extrabold text-navy-900 dark:text-white">{c.title}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{c.rule}</p>
              <p className="text-[11px] font-semibold text-action-500 dark:text-action-300 mt-2">
                Required: {c.docs}
              </p>
            </button>
          );
        })}
      </div>

      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label={selectedType === 'DEALER' || selectedType === 'IMPORTER' ? 'Showroom / Brand Name' : 'Full Legal Name'}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />

          {(selectedType === 'DEALER' || selectedType === 'IMPORTER') && (
            <Input
              label="Registered PLC / Business Legal Name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Abyssinia Auto Gallery PLC"
              required
            />
          )}

          {selectedType === 'IMPORTER' && (
            <Input
              label="Primary Transit & Dry Port Corridor"
              value={portFocus}
              onChange={(e) => setPortFocus(e.target.value)}
              required
            />
          )}

          <Input
            label="Primary Ethiopian Address / Showroom Location"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

          {selectedType === 'BROKER' && (
            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 cursor-pointer">
              <input
                type="checkbox"
                checked={brokerAck}
                onChange={(e) => setBrokerAck(e.target.checked)}
                required
                className="mt-0.5 accent-action-500"
              />
              <span>
                I understand every listing will automatically carry the non-editable disclosure: &ldquo;Listed by Broker: [Name] on behalf of Vehicle Owner&rdquo;.
              </span>
            </label>
          )}

          <Button type="submit" size="lg" fullWidth>
            Save &amp; Activate {selectedType} Workspace
          </Button>
        </form>
      </Card>
    </div>
  );
}

export function SellerVerificationPage() {
  const { state, dispatch, notify, getCurrentSeller } = useApp();
  const seller = getCurrentSeller();

  const defaultDoc: VerificationDocType =
    seller?.sellerType === 'DEALER'
      ? 'TRADE_LICENSE'
      : seller?.sellerType === 'IMPORTER'
        ? 'IMPORT_LICENSE'
        : 'FAYDA_ID';

  const [docType, setDocType] = useState<VerificationDocType>(defaultDoc);
  const [docNumber, setDocNumber] = useState('');
  const [fileName, setFileName] = useState('Fayda_or_License_Scan_2026.pdf');

  const mySubs = seller ? state.verifications.filter((v) => v.sellerId === seller.id) : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller) return;
    dispatch({
      type: 'SUBMIT_VERIFICATION',
      sellerId: seller.id,
      docType,
      docNumber,
      fileName,
    });
    notify('success', 'Verification submitted', 'An administrator will review your document in /admin/verifications.');
    setDocNumber('');
  };

  return (
    <SellerGuard>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Seller Verification</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Trust badges appear on your listings only after admin approval of your evidence record.
            </p>
          </div>
          <FigureLabel fig="2.23" title="Verification Submission" />
        </div>

        <Card className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-navy-900 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-action-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-900 dark:text-white">Current Verification Status</p>
              <p className="text-xs text-slate-500">{seller?.sellerType} · {seller?.displayName}</p>
            </div>
          </div>
          <StatusTag
            tone={
              seller?.verificationStatus === 'APPROVED'
                ? 'success'
                : seller?.verificationStatus === 'REJECTED'
                  ? 'danger'
                  : 'warning'
            }
            label={seller?.verificationStatus ?? 'NOT_SUBMITTED'}
          />
        </Card>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Submit Verification Document</h2>
            <Select
              label="Document Type"
              value={docType}
              onChange={(e) => setDocType(e.target.value as VerificationDocType)}
            >
              {seller?.sellerType === 'DEALER' ? (
                <option value="TRADE_LICENSE">Ethiopian Commercial Trade License</option>
              ) : seller?.sellerType === 'IMPORTER' ? (
                <option value="IMPORT_LICENSE">Ministry of Trade Import License</option>
              ) : (
                <>
                  <option value="FAYDA_ID">Ethiopian Fayda Digital ID</option>
                  <option value="PASSPORT">Ethiopian Passport</option>
                </>
              )}
            </Select>

            <Input
              label="Document Reference Number"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              placeholder="e.g. FAYDA-ET-4920-1182 or AA-BL-2026-1029"
              required
            />

            <div className="space-y-1.5">
              <label htmlFor="ver-file" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Upload Document (PDF / JPEG / PNG)
              </label>
              <input
                id="ver-file"
                type="file"
                accept=".pdf,image/jpeg,image/png"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setFileName(file.name);
                }}
                className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-800 file:text-navy-900 dark:file:text-white"
              />
              <p className="text-[11px] text-slate-500">Selected: {fileName}</p>
            </div>

            <Button type="submit" fullWidth>
              <FileCheck2 className="w-4 h-4" />
              <span>Submit for Admin Review</span>
            </Button>
          </form>
        </Card>

        {mySubs.length > 0 && (
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Submission History</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {mySubs.map((sub) => (
                <div key={sub.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-navy-900 dark:text-white">
                      {sub.docType.replace('_', ' ')} · <span className="font-mono text-xs">{sub.docNumber}</span>
                    </p>
                    <p className="text-xs text-slate-500">{sub.fileName}</p>
                    {sub.rejectionReason && (
                      <p className="text-xs text-trust-danger font-medium mt-1">Reason: {sub.rejectionReason}</p>
                    )}
                  </div>
                  <StatusTag
                    tone={sub.status === 'APPROVED' ? 'success' : sub.status === 'REJECTED' ? 'danger' : 'warning'}
                    label={sub.status}
                  />
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </SellerGuard>
  );
}

export function MyListingsPage() {
  const { state, dispatch, notify, getCurrentSeller } = useApp();
  const navigate = useNavigate();
  const seller = getCurrentSeller();

  const [statusTab, setStatusTab] = useState<'ALL' | ListingStatus>('ALL');
  const [soldTarget, setSoldTarget] = useState<Listing | null>(null);
  const [quotaBlocked, setQuotaBlocked] = useState(false);

  const myListings = seller ? state.listings.filter((l) => l.sellerId === seller.id) : [];
  const activeCount = myListings.filter((l) => l.status === 'PUBLISHED').length;
  const filtered =
    statusTab === 'ALL' ? myListings : myListings.filter((l) => l.status === statusTab);

  const handleTransition = (listing: Listing, to: ListingStatus) => {
    if (
      to === 'PUBLISHED' &&
      seller &&
      (seller.sellerType === 'INDIVIDUAL' || seller.sellerType === 'BROKER') &&
      activeCount >= state.settings.individualMaxActiveListings
    ) {
      setQuotaBlocked(true);
      return;
    }
    dispatch({ type: 'TRANSITION_LISTING_STATUS', listingId: listing.id, to });
    notify('success', `Listing updated to ${STATUS_LABELS[to]}`, listing.title);
  };

  return (
    <SellerGuard>
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">My Listings</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Actions are strictly governed by the Mekina Plus listing lifecycle state machine.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FigureLabel fig="2.27" title="My Listings" />
            <Button size="sm" onClick={() => navigate('/seller/create')}>
              <Plus className="w-4 h-4" />
              <span>Create</span>
            </Button>
          </div>
        </div>

        <Tabs
          active={statusTab}
          onChange={setStatusTab}
          items={[
            { id: 'ALL', label: 'All', count: myListings.length },
            { id: 'PUBLISHED', label: 'Published', count: myListings.filter((l) => l.status === 'PUBLISHED').length },
            { id: 'PENDING_MODERATION', label: 'Pending', count: myListings.filter((l) => l.status === 'PENDING_MODERATION').length },
            { id: 'PAUSED', label: 'Paused', count: myListings.filter((l) => l.status === 'PAUSED').length },
            { id: 'REJECTED', label: 'Rejected', count: myListings.filter((l) => l.status === 'REJECTED').length },
            { id: 'SOLD', label: 'Sold', count: myListings.filter((l) => l.status === 'SOLD').length },
            { id: 'DRAFT', label: 'Drafts', count: myListings.filter((l) => l.status === 'DRAFT').length },
          ]}
        />

        {filtered.length === 0 ? (
          <EmptyState
            title="No listings in this status"
            description="Create a new vehicle listing or switch status tabs to manage your inventory."
            actionLabel="Create Listing"
            onAction={() => navigate('/seller/create')}
          />
        ) : (
          <div className="space-y-3.5">
            {filtered.map((l) => (
              <Card key={l.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusTag
                        tone={
                          l.status === 'PUBLISHED'
                            ? 'success'
                            : l.status === 'REJECTED'
                              ? 'danger'
                              : l.status === 'PENDING_MODERATION'
                                ? 'warning'
                                : 'neutral'
                        }
                        label={STATUS_LABELS[l.status]}
                      />
                      <span className="text-xs text-slate-500 font-mono">
                        {l.viewsCount} views · {l.phoneRevealsCount} reveals
                      </span>
                    </div>
                    <Link
                      to={`/vehicle/${l.id}`}
                      className="block text-base font-bold text-navy-900 dark:text-white hover:text-action-500"
                    >
                      {l.title}
                    </Link>
                    <p className="text-sm font-extrabold text-action-500 dark:text-action-300 tabular-nums">
                      {formatEtb(l.priceEtb, l.priceType)}
                    </p>
                  </div>

                  {/* Allowed Lifecycle Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {canTransitionListing(l.status, 'PAUSED') && (
                      <Button size="sm" variant="outline" onClick={() => handleTransition(l, 'PAUSED')}>
                        Pause
                      </Button>
                    )}
                    {canTransitionListing(l.status, 'PUBLISHED') && l.status === 'PAUSED' && (
                      <Button size="sm" onClick={() => handleTransition(l, 'PUBLISHED')}>
                        Resume
                      </Button>
                    )}
                    {canTransitionListing(l.status, 'SOLD') && (
                      <Button size="sm" variant="navy" onClick={() => setSoldTarget(l)}>
                        Mark Sold
                      </Button>
                    )}
                    {l.status === 'REJECTED' && (
                      <Button
                        size="sm"
                        onClick={() => {
                          dispatch({ type: 'SAVE_LISTING_DRAFT', draft: l });
                          handleTransition(l, 'PENDING_MODERATION');
                        }}
                      >
                        Fix &amp; Resubmit
                      </Button>
                    )}
                    {l.status === 'EXPIRED' && (
                      <Button size="sm" onClick={() => handleTransition(l, 'PENDING_MODERATION')}>
                        Renew (Submit)
                      </Button>
                    )}
                    {l.status === 'DRAFT' && (
                      <Button size="sm" onClick={() => handleTransition(l, 'PENDING_MODERATION')}>
                        Submit for Review
                      </Button>
                    )}
                  </div>
                </div>

                {l.status === 'REJECTED' && l.rejectionReason && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex items-start gap-2.5 text-xs text-trust-danger">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Moderator Rejection ({l.rejectionCode ?? 'REVIEW_REQUIRED'})</p>
                      <p className="mt-0.5">{l.rejectionReason}</p>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={Boolean(soldTarget)}
          onClose={() => setSoldTarget(null)}
          onConfirm={() => {
            if (soldTarget) handleTransition(soldTarget, 'SOLD');
          }}
          title="Confirm Vehicle Sold Offline?"
          description="Marking this vehicle as Sold removes it from public search and flags it as Sold for buyers who saved it to Favorites."
          confirmLabel="Mark as Sold"
        />

        <Modal
          open={quotaBlocked}
          onClose={() => setQuotaBlocked(false)}
          title="Individual Seller Active Limit Reached"
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Individual sellers are limited to <strong>{state.settings.individualMaxActiveListings} active published listings</strong> at a time. Pause or mark an existing vehicle as Sold, or upgrade your seller class to a Licensed Dealer.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setQuotaBlocked(false)}>
                Got it
              </Button>
              <Button onClick={() => navigate('/seller/onboarding')}>Upgrade to Dealer</Button>
            </div>
          </div>
        </Modal>
      </div>
    </SellerGuard>
  );
}

export function DealerStorefrontManagePage() {
  const { dispatch, notify, getCurrentSeller } = useApp();
  const seller = getCurrentSeller();

  const [displayName, setDisplayName] = useState(seller?.displayName ?? 'Abyssinia Auto Gallery');
  const [address, setAddress] = useState(seller?.address ?? 'Bole Medhanialem, Addis Ababa');
  const [hours, setHours] = useState(seller?.operatingHours ?? 'Mon–Sat · 8:30 AM – 6:30 PM');
  const [phone, setPhone] = useState(seller?.phone ?? '+251 91 120 3300');
  const [about, setAbout] = useState(seller?.about ?? '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller) return;
    dispatch({
      type: 'UPDATE_SELLER_PROFILE',
      sellerId: seller.id,
      patch: { displayName, address, operatingHours: hours, phone, about },
    });
    notify('success', 'Storefront updated', 'Changes are live on your public dealer storefront.');
  };

  return (
    <SellerGuard>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
              Dealer Storefront Management
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Customize your public Ethiopian showroom details and preview live.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FigureLabel fig="2.28" title="Storefront Management" />
            {seller && (
              <Link
                to={`/dealer/${seller.slug}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-action-500"
              >
                <span>Open Public Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7">
            <form onSubmit={handleSave} className="space-y-4">
              <Input label="Showroom Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
              <Input label="Physical Address" value={address} onChange={(e) => setAddress(e.target.value)} required />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Operating Hours" value={hours} onChange={(e) => setHours(e.target.value)} />
                <Input label="Public Contact Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="storefront-about" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  About Showroom
                </label>
                <textarea
                  id="storefront-about"
                  rows={3}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-action-500"
                />
              </div>
              <Button type="submit" fullWidth>
                Save Storefront Settings
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-5 bg-navy-900 text-white border-slate-800 space-y-4">
            <p className="text-xs font-bold text-coral-500 uppercase tracking-wider">Live Storefront Preview</p>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-action-400 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold">{displayName}</h2>
                <p className="text-xs text-slate-300">{address}</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{about}</p>
            <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1">
              <p>Hours: {hours}</p>
              <p>Phone: {phone}</p>
            </div>
          </Card>
        </div>
      </div>
    </SellerGuard>
  );
}

export function ImporterStockPage() {
  const { state, dispatch, notify, getCurrentSeller } = useApp();
  const seller = getCurrentSeller();
  const importerListings = state.listings.filter(
    (l) => l.sellerType === 'IMPORTER' && (!seller || seller.sellerType !== 'IMPORTER' || l.sellerId === seller.id)
  );

  return (
    <SellerGuard>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
              Importer Stock &amp; Vessel Logistics
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Update stock status across Djibouti / Modjo dry port corridors. Changes update buyer listings instantly.
            </p>
          </div>
          <FigureLabel fig="2.29" title="Importer Stock Management" />
        </div>

        <div className="space-y-4">
          {importerListings.map((l) => (
            <ImporterStockRow
              key={l.id}
              listing={l}
              onSave={(stockStatus, portOfOrigin, etaDate) => {
                dispatch({
                  type: 'UPDATE_IMPORTER_STOCK',
                  listingId: l.id,
                  stockStatus,
                  portOfOrigin,
                  etaDate: etaDate || undefined,
                });
                notify('success', 'Stock status updated', `${l.title} → ${IMPORTER_STATUS_LABELS[stockStatus]}`);
              }}
            />
          ))}
        </div>
      </div>
    </SellerGuard>
  );
}

function ImporterStockRow({
  listing,
  onSave,
}: {
  listing: Listing;
  onSave: (stockStatus: ImporterStockStatus, port: string, eta: string) => void;
}) {
  const [status, setStatus] = useState<ImporterStockStatus>(
    listing.importerDetails?.stockStatus ?? 'IN_TRANSIT'
  );
  const [port, setPort] = useState(listing.importerDetails?.portOfOrigin ?? 'Shanghai Port');
  const [eta, setEta] = useState(listing.importerDetails?.etaDate ?? '');

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Ship className="w-5 h-5 text-trust-info" />
          <div>
            <p className="text-sm font-bold text-navy-900 dark:text-white">{listing.title}</p>
            <p className="text-xs text-slate-500 tabular-nums">{formatEtb(listing.priceEtb, listing.priceType)}</p>
          </div>
        </div>
        <StatusTag
          tone={status === 'AVAILABLE_LOCALLY' ? 'success' : 'info'}
          label={IMPORTER_STATUS_LABELS[status]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <Select label="Stock State" value={status} onChange={(e) => setStatus(e.target.value as ImporterStockStatus)}>
          <option value="AVAILABLE_LOCALLY">Available Locally (Tax Paid)</option>
          <option value="IN_TRANSIT">In Transit</option>
          <option value="CUSTOMS_CLEARING">Customs Clearing</option>
          <option value="PRE_ORDER">Pre-Order</option>
        </Select>
        <Input label="Port of Origin" value={port} onChange={(e) => setPort(e.target.value)} />
        <Input label="ETA Date" type="date" value={eta} onChange={(e) => setEta(e.target.value)} />
        <Button onClick={() => onSave(status, port, eta)}>Update Stock</Button>
      </div>
    </Card>
  );
}

export function SubscriptionsPromotionsPage() {
  const { state, dispatch, notify, getCurrentSeller } = useApp();
  const seller = getCurrentSeller();

  const myPublished = seller
    ? state.listings.filter((l) => l.sellerId === seller.id && l.status === 'PUBLISHED')
    : [];
  const [promoListingId, setPromoListingId] = useState(myPublished[0]?.id ?? '');
  const [promoDays, setPromoDays] = useState<7 | 14 | 30>(14);

  const promoPrices: Record<7 | 14 | 30, number> = { 7: 3500, 14: 6500, 30: 12000 };

  const requestPlan = (tierId: SubscriptionTierId) => {
    if (!seller) return;
    dispatch({ type: 'REQUEST_SUBSCRIPTION', sellerId: seller.id, tierId });
    notify(
      'info',
      'Subscription requested',
      'Status: Awaiting offline bank/Telebirr payment confirmation by Admin.'
    );
  };

  const requestPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller || !promoListingId) return;
    const listing = state.listings.find((l) => l.id === promoListingId);
    if (!listing) return;
    dispatch({
      type: 'REQUEST_PROMOTION',
      promo: {
        id: `promo-${Date.now()}`,
        listingId: listing.id,
        listingTitle: listing.title,
        sellerId: seller.id,
        sellerName: seller.displayName,
        type: 'FEATURED',
        durationDays: promoDays,
        priceEtb: promoPrices[promoDays],
        status: 'AWAITING_PAYMENT',
        paymentReference: `CBE-${Math.floor(100000 + Math.random() * 900000)}`,
        requestedAt: new Date().toISOString(),
      },
    });
    notify(
      'info',
      'Featured promotion requested',
      'Awaiting payment confirmation — Admin can activate it live in /admin/promotions.'
    );
  };

  const myPromos = seller ? state.promotions.filter((p) => p.sellerId === seller.id) : [];

  return (
    <SellerGuard>
      <div className="space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
              Subscription Tiers &amp; Featured Promotions
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              All upgrades and Featured placements settle offline via bank/Telebirr and activate once confirmed by Admin.
            </p>
          </div>
          <FigureLabel fig="2.30" title="Subscription & Quota" />
        </div>

        {/* 3 Subscription Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = seller?.subscriptionTier === plan.id;
            return (
              <Card
                key={plan.id}
                className={`flex flex-col justify-between gap-5 ${
                  isCurrent ? 'border-action-500 ring-1 ring-action-500' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-base font-extrabold text-navy-900 dark:text-white">{plan.name}</p>
                    {isCurrent && <StatusTag tone="success" label="Active" />}
                  </div>
                  <p className="text-xs text-slate-500">{plan.audience}</p>
                  <p className="text-2xl font-extrabold text-action-500 dark:text-action-300 tabular-nums">
                    {formatEtb(plan.monthlyPriceEtb)}
                    <span className="text-xs font-medium text-slate-500"> / month</span>
                  </p>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-trust-success shrink-0" />
                      <span>
                        Active listings:{' '}
                        <strong>{plan.maxActiveListings === 'UNLIMITED' ? 'Unlimited' : plan.maxActiveListings}</strong>
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-trust-success shrink-0" />
                      <span>Verified showroom badge: {plan.verifiedBadgeIncluded ? 'Included' : 'Standard'}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-trust-success shrink-0" />
                      <span>Monthly boosts: {plan.monthlyBoosts}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-trust-success shrink-0" />
                      <span>Lead analytics &amp; banner: {plan.leadAnalytics ? 'Included' : 'Not included'}</span>
                    </li>
                  </ul>
                </div>
                <Button
                  variant={isCurrent ? 'outline' : 'primary'}
                  disabled={isCurrent}
                  onClick={() => requestPlan(plan.id)}
                >
                  {isCurrent ? 'Current Plan' : `Request ${plan.name}`}
                </Button>
              </Card>
            );
          })}
        </div>

        {/* Request Featured Placement */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-action-500" />
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Request Featured Listing Placement</h2>
          </div>

          <form onSubmit={requestPromo} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <Select
              label="Published Listing"
              value={promoListingId}
              onChange={(e) => setPromoListingId(e.target.value)}
            >
              {myPublished.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </Select>
            <Select
              label="Duration"
              value={String(promoDays)}
              onChange={(e) => setPromoDays(Number(e.target.value) as 7 | 14 | 30)}
            >
              <option value="7">7 Days — ETB 3,500</option>
              <option value="14">14 Days — ETB 6,500</option>
              <option value="30">30 Days — ETB 12,000</option>
            </Select>
            <Button type="submit" disabled={!promoListingId}>
              Request Placement
            </Button>
          </form>

          {myPromos.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              {myPromos.map((p) => (
                <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{p.listingTitle}</p>
                    <p className="text-slate-500 tabular-nums">
                      {p.durationDays} days · {formatEtb(p.priceEtb)} · Ref {p.paymentReference}
                    </p>
                  </div>
                  <StatusTag
                    tone={p.status === 'ACTIVE' ? 'success' : 'warning'}
                    label={p.status === 'AWAITING_PAYMENT' ? 'Awaiting payment confirmation' : p.status}
                  />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </SellerGuard>
  );
}
