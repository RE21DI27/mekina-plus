import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  Bookmark,
  Bell,
  ClipboardCheck,
  Scale,
  MessageSquare,
  User as UserIcon,
  Pause,
  Play,
  Trash2,
  ExternalLink,
  CheckCheck,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Listing, NotificationCategory, SavedSearch } from '../../types/domain';
import { VehicleCard } from '../../components/ui/VehicleCard';
import {
  Button,
  Card,
  EmptyState,
  FigureLabel,
  Input,
  Modal,
  Select,
  StatusTag,
  Tabs,
} from '../../components/ui/Primitives';

export function BuyerSubNav() {
  const links = [
    { to: '/buyer', label: 'Overview', end: true },
    { to: '/buyer/favorites', label: 'Favorites' },
    { to: '/buyer/saved-searches', label: 'Saved Searches' },
    { to: '/buyer/notifications', label: 'Alerts' },
    { to: '/buyer/chat', label: 'Messages' },
    { to: '/buyer/inspections', label: 'Inspections' },
    { to: '/buyer/profile', label: 'Profile' },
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

function BuyerGuard({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();

  if (state.role === 'VISITOR') {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center space-y-4">
        <Card padding="lg" className="space-y-4">
          <h1 className="text-xl font-extrabold text-navy-900 dark:text-white">Sign in to your Buyer Account</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Access your saved vehicles, search alerts, listing conversations, and independent inspection reports.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button fullWidth onClick={() => navigate('/auth/login')}>
              Sign in with +251 Phone
            </Button>
            <Button
              variant="outline"
              fullWidth
              onClick={() => dispatch({ type: 'SWITCH_DEMO_ROLE', role: 'BUYER' })}
            >
              Demo as Buyer
            </Button>
          </div>
        </Card>
      </div>
    );
  }
  return (
    <>
      <BuyerSubNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8">{children}</div>
    </>
  );
}

export function BuyerDashboardPage() {
  const { state } = useApp();
  const unreadAlerts = state.notifications.filter((n) => !n.read).length;
  const openInspections = state.inspections.filter((i) => i.stage !== 'REPORT_UPLOADED').length;
  const recentVehicles = state.recentlyViewedIds
    .map((id) => state.listings.find((l) => l.id === id))
    .filter((l): l is Listing => Boolean(l));

  const summary = [
    { label: 'Favorites', value: state.favoriteIds.length, to: '/buyer/favorites', icon: <Heart className="w-4 h-4 text-trust-danger" /> },
    { label: 'Saved Searches', value: state.savedSearches.length, to: '/buyer/saved-searches', icon: <Bookmark className="w-4 h-4 text-action-500" /> },
    { label: 'Unread Alerts', value: unreadAlerts, to: '/buyer/notifications', icon: <Bell className="w-4 h-4 text-trust-warning" /> },
    { label: 'Open Inspections', value: openInspections, to: '/buyer/inspections', icon: <ClipboardCheck className="w-4 h-4 text-trust-info" /> },
    { label: 'Compare Tray', value: state.compareIds.length, to: '/compare', icon: <Scale className="w-4 h-4 text-trust-success" /> },
  ];

  return (
    <BuyerGuard>
      <div className="space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
              Welcome back, {state.currentUser?.name.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Track your saved Ethiopian vehicles, active seller chats, and 150-point inspection reports.
            </p>
          </div>
          <FigureLabel fig="2.10" title="Buyer Dashboard" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {summary.map((item) => (
            <Link key={item.label} to={item.to}>
              <Card padding="sm" className="hover:border-action-500 transition-colors h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.label}</span>
                  {item.icon}
                </div>
                <p className="text-2xl font-extrabold tabular-nums text-navy-900 dark:text-white mt-2">
                  {item.value}
                </p>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-900 dark:text-white">Active Conversations</h2>
              <Link to="/buyer/chat" className="text-xs font-semibold text-action-500 dark:text-action-300 hover:underline">
                Open Messages →
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.chats.slice(0, 3).map((chat) => (
                <Link
                  key={chat.id}
                  to={`/buyer/chat?convId=${chat.id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:opacity-80"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-navy-900 dark:text-white truncate">{chat.listingTitle}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {chat.sellerName}: {chat.messages[chat.messages.length - 1]?.body}
                    </p>
                  </div>
                  <MessageSquare className="w-4 h-4 text-action-500 shrink-0" />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-900 dark:text-white">Recent Inspections</h2>
              <Link to="/buyer/inspections" className="text-xs font-semibold text-action-500 dark:text-action-300 hover:underline">
                Track all →
              </Link>
            </div>
            <div className="space-y-3">
              {state.inspections.slice(0, 2).map((insp) => (
                <Link
                  key={insp.id}
                  to={insp.reportId ? `/buyer/inspections/${insp.id}/report` : '/buyer/inspections'}
                  className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <p className="text-xs font-bold text-navy-900 dark:text-white truncate">{insp.listingTitle}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">{insp.center}</span>
                    <StatusTag
                      tone={insp.stage === 'REPORT_UPLOADED' ? 'success' : 'info'}
                      label={insp.stage.replace('_', ' ')}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Recently Viewed</h2>
            <Link to="/search" className="text-xs font-semibold text-action-500 dark:text-action-300 hover:underline">
              Continue browsing →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {recentVehicles.slice(0, 3).map((v) => (
              <VehicleCard key={v.id} listing={v} />
            ))}
          </div>
        </section>
      </div>
    </BuyerGuard>
  );
}

export function FavoritesPage() {
  const { state } = useApp();
  const navigate = useNavigate();

  const favorites = state.favoriteIds
    .map((id) => state.listings.find((l) => l.id === id))
    .filter((l): l is Listing => Boolean(l));

  return (
    <BuyerGuard>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Saved Favorites</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {favorites.length} saved vehicle{favorites.length === 1 ? '' : 's'} · Sold listings remain clearly labeled.
            </p>
          </div>
          <FigureLabel fig="2.11" title="Favorites" />
        </div>

        {favorites.length === 0 ? (
          <EmptyState
            title="No favorites saved yet"
            description="Tap the heart icon on any vehicle listing to track price updates and availability."
            actionLabel="Browse Vehicles"
            onAction={() => navigate('/search')}
          />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {favorites.map((listing) => (
              <VehicleCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </BuyerGuard>
  );
}

export function SavedSearchesPage() {
  const { state, dispatch, notify } = useApp();
  const navigate = useNavigate();
  const [editing, setEditing] = useState<SavedSearch | null>(null);
  const [editName, setEditName] = useState('');

  const openSearch = (ss: SavedSearch) => {
    const p = new URLSearchParams();
    if (ss.filters.query) p.set('q', ss.filters.query);
    if (ss.filters.category) p.set('category', ss.filters.category);
    if (ss.filters.make) p.set('make', ss.filters.make);
    if (ss.filters.model) p.set('model', ss.filters.model);
    if (ss.filters.priceMin) p.set('priceMin', ss.filters.priceMin);
    if (ss.filters.priceMax) p.set('priceMax', ss.filters.priceMax);
    if (ss.filters.powertrain) p.set('powertrain', ss.filters.powertrain);
    if (ss.filters.condition) p.set('condition', ss.filters.condition);
    if (ss.filters.city) p.set('city', ss.filters.city);
    navigate(`/search?${p.toString()}`);
  };

  return (
    <BuyerGuard>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Saved Searches</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Re-open exact filter combinations or pause new-listing alerts anytime.
            </p>
          </div>
          <FigureLabel fig="2.12" title="Saved Searches" />
        </div>

        {state.savedSearches.length === 0 ? (
          <EmptyState
            title="No saved searches"
            description="Apply filters on the Search page and tap Save Search to receive alerts when matching vehicles arrive."
            actionLabel="Go to Search"
            onAction={() => navigate('/search')}
          />
        ) : (
          <div className="space-y-3">
            {state.savedSearches.map((ss) => (
              <Card key={ss.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-navy-900 dark:text-white truncate">{ss.name}</h2>
                    <StatusTag tone={ss.paused ? 'neutral' : 'success'} label={ss.paused ? 'Paused' : 'Active Alerts'} />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {[
                      ss.filters.category || null,
                      ss.filters.make || null,
                      ss.filters.model || null,
                      ss.filters.powertrain || null,
                      ss.filters.city || null,
                      ss.filters.priceMax ? `Max ETB ${Number(ss.filters.priceMax).toLocaleString()}` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'All listings'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button size="sm" onClick={() => openSearch(ss)}>
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Results</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditing(ss);
                      setEditName(ss.name);
                    }}
                  >
                    Rename
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      dispatch({ type: 'UPDATE_SAVED_SEARCH', id: ss.id, paused: !ss.paused });
                      notify('info', ss.paused ? 'Alerts resumed' : 'Alerts paused');
                    }}
                  >
                    {ss.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{ss.paused ? 'Resume' : 'Pause'}</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Delete saved search"
                    onClick={() => {
                      dispatch({ type: 'DELETE_SAVED_SEARCH', id: ss.id });
                      notify('info', 'Saved search deleted');
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-trust-danger" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Rename Saved Search">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editing) return;
              dispatch({ type: 'UPDATE_SAVED_SEARCH', id: editing.id, name: editName });
              notify('success', 'Saved search renamed');
              setEditing(null);
            }}
            className="space-y-4"
          >
            <Input label="Search Name" value={editName} onChange={(e) => setEditName(e.target.value)} required />
            <div className="flex justify-end gap-2">
              <Button variant="outline" type="button" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </Modal>
      </div>
    </BuyerGuard>
  );
}

export function NotificationsPage() {
  const { state, dispatch, notify } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'ALL' | NotificationCategory>('ALL');

  const filtered =
    tab === 'ALL'
      ? state.notifications
      : state.notifications.filter((n) => n.category === tab);

  return (
    <BuyerGuard>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Notifications &amp; Alerts</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Deduplicated alerts (one alert per buyer per vehicle) across saved searches, messages, and inspections.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FigureLabel fig="2.13" title="Notifications" />
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' });
                notify('success', 'All notifications marked as read');
              }}
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark All Read</span>
            </Button>
          </div>
        </div>

        <Tabs
          active={tab}
          onChange={setTab}
          items={[
            { id: 'ALL', label: 'All', count: state.notifications.length },
            { id: 'NEW_LISTING', label: 'New Listings', count: state.notifications.filter((n) => n.category === 'NEW_LISTING').length },
            { id: 'ALERT', label: 'Alerts', count: state.notifications.filter((n) => n.category === 'ALERT').length },
            { id: 'MESSAGE', label: 'Messages', count: state.notifications.filter((n) => n.category === 'MESSAGE').length },
            { id: 'INSPECTION', label: 'Inspection', count: state.notifications.filter((n) => n.category === 'INSPECTION').length },
          ]}
        />

        {filtered.length === 0 ? (
          <EmptyState title="You're all caught up" description="No notifications in this category yet." />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  dispatch({ type: 'MARK_NOTIFICATION_READ', id: n.id });
                  navigate(n.targetPath);
                }}
                className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                  n.read
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    : 'bg-action-50/50 dark:bg-action-500/10 border-action-500/40'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                      n.read ? 'bg-transparent' : 'bg-action-500'
                    }`}
                    aria-label={n.read ? 'Read' : 'Unread'}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-navy-900 dark:text-white">{n.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{n.body}</p>
                    <p className="text-[11px] text-slate-400 mt-1 font-mono">
                      {n.category.replace('_', ' ')} · {new Date(n.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>
            ))}
          </div>
        )}
      </div>
    </BuyerGuard>
  );
}

export function BuyerProfilePage() {
  const { state, dispatch, notify } = useApp();
  const navigate = useNavigate();
  const user = state.currentUser;

  const [name, setName] = useState(user?.name ?? '');
  const [city, setCity] = useState(user?.city ?? 'Addis Ababa');
  const [prefs, setPrefs] = useState(
    user?.notificationPrefs ?? {
      newMatchingListings: true,
      priceDrops: true,
      messages: true,
      inspectionUpdates: true,
      smsAlerts: false,
    }
  );
  const [phoneModal, setPhoneModal] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({ type: 'UPDATE_USER_PROFILE', name, city, notificationPrefs: prefs });
    notify('success', 'Profile updated', 'Your buyer settings have been saved.');
  };

  return (
    <BuyerGuard>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Profile &amp; Settings</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Manage your Ethiopian mobile identity and alert channels.
            </p>
          </div>
          <FigureLabel fig="2.20" title="Buyer Profile" />
        </div>

        <Card>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Select label="City" value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="Addis Ababa">Addis Ababa</option>
                <option value="Adama">Adama</option>
                <option value="Bahir Dar">Bahir Dar</option>
                <option value="Hawassa">Hawassa</option>
                <option value="Mekelle">Mekelle</option>
                <option value="Dire Dawa">Dire Dawa</option>
              </Select>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">Verified Ethiopian Mobile</p>
                <p className="text-sm font-bold tabular-nums text-navy-900 dark:text-white mt-0.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-trust-success" />
                  {user?.phone}
                </p>
              </div>
              <Button size="sm" variant="outline" type="button" onClick={() => setPhoneModal(true)}>
                Change Phone (OTP Required)
              </Button>
            </div>

            <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Notification Preferences</p>
              {(
                [
                  ['newMatchingListings', 'New vehicles matching my saved searches'],
                  ['priceDrops', 'Price drop alerts on favorited listings'],
                  ['messages', 'In-app seller message replies'],
                  ['inspectionUpdates', 'Inspection scheduling & SHA-256 report readiness'],
                  ['smsAlerts', 'Critical Ethiopian SMS alerts'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between min-h-[40px] text-sm cursor-pointer">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={prefs[key]}
                    onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
                    className="w-5 h-5 accent-action-500 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  dispatch({ type: 'SIGN_OUT' });
                  notify('info', 'Signed out');
                  navigate('/');
                }}
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </Button>
              <Button type="submit">
                <UserIcon className="w-4 h-4" />
                <span>Save Changes</span>
              </Button>
            </div>
          </form>
        </Card>

        <Modal
          open={phoneModal}
          onClose={() => {
            setPhoneModal(false);
            setOtpStep(false);
            setOtpCode('');
          }}
          title="Change Verified Phone Number"
          subtitle="Changing your mobile number requires a fresh 6-digit OTP verification (demo code: 123456)."
        >
          {!otpStep ? (
            <div className="space-y-4">
              <Input
                label="New Ethiopian Mobile (+251 9… or +251 7…)"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+251 91 345 6789"
              />
              <Button
                fullWidth
                onClick={() => {
                  if (!/^(\+251|0)[79]\d{8}$/.test(newPhone.replace(/\s+/g, ''))) {
                    notify('error', 'Invalid Ethiopian phone format');
                    return;
                  }
                  setOtpStep(true);
                  notify('info', 'OTP sent to new number', 'Use demo code 123456');
                }}
              >
                Send Verification OTP
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <Input
                label="6-Digit OTP Code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
              />
              <Button
                fullWidth
                onClick={() => {
                  if (otpCode.trim() !== '123456') {
                    notify('error', 'Incorrect OTP', 'Enter demo code 123456');
                    return;
                  }
                  dispatch({ type: 'UPDATE_USER_PROFILE', name, city, phone: newPhone, notificationPrefs: prefs });
                  notify('success', 'Mobile number updated & verified');
                  setPhoneModal(false);
                  setOtpStep(false);
                  setOtpCode('');
                }}
              >
                Verify &amp; Update Number
              </Button>
            </div>
          )}
        </Modal>
      </div>
    </BuyerGuard>
  );
}
