import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Scale,
  Phone,
  MessageCircle,
  MessageSquare,
  Flag,
  ClipboardCheck,
  MapPin,
  ShieldAlert,
  Ship,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  CheckCircle2,
  Building2,
  TrendingDown,
  TrendingUp,
  Minus,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ReportCategory } from '../../types/domain';
import { calculatePriceInsight } from '../../services/priceInsightService';
import {
  buildWhatsAppLink,
  CONDITION_LABELS,
  formatBrokerDisclosure,
  formatEtb,
  formatMileage,
  IMPORTER_STATUS_LABELS,
  maskPhoneNumber,
  POWERTRAIN_LABELS,
} from '../../services/businessRules';
import { VehicleVisual } from '../../components/ui/VehicleVisual';
import {
  Button,
  Card,
  EmptyState,
  FigureLabel,
  Modal,
  Select,
  StatusTag,
  TrustBadge,
} from '../../components/ui/Primitives';

const REPORT_CATEGORIES: { id: ReportCategory; label: string }[] = [
  { id: 'MISLEADING_INFO', label: 'Misleading specifications or photos' },
  { id: 'SUSPECTED_FRAUD', label: 'Suspected fraud or scam' },
  { id: 'DUPLICATE_LISTING', label: 'Duplicate listing' },
  { id: 'WRONG_PRICE', label: 'Inaccurate or bait price' },
  { id: 'ALREADY_SOLD', label: 'Vehicle already sold' },
  { id: 'OFFENSIVE_CONTENT', label: 'Inappropriate or offensive content' },
];

export function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, dispatch, notify, getRemainingPhoneReveals } = useApp();

  const listing = state.listings.find((l) => l.id === id);
  const seller = state.sellers.find((s) => s.id === listing?.sellerId);

  const [photoIdx, setPhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(searchParams.get('contact') === 'open');
  const [reportOpen, setReportOpen] = useState(searchParams.get('report') === 'open');
  const [reportCat, setReportCat] = useState<ReportCategory>('MISLEADING_INFO');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    if (id) {
      dispatch({ type: 'RECORD_VIEW', listingId: id });
    }
    setPhotoIdx(0);
  }, [id, dispatch]);

  const insight = useMemo(() => {
    if (!listing) return null;
    return calculatePriceInsight(listing, state.listings);
  }, [listing, state.listings]);

  if (!listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Vehicle listing not found"
          description="This listing may have been removed or archived."
          actionLabel="Back to Search"
          onAction={() => navigate('/search')}
        />
      </div>
    );
  }

  const isFav = state.favoriteIds.includes(listing.id);
  const isCompared = state.compareIds.includes(listing.id);
  const isPhoneRevealed = state.revealedListingIds.includes(listing.id);
  const remainingReveals = getRemainingPhoneReveals();
  const sellerPhone = seller?.phone ?? '+251 91 120 3300';
  const alreadyReported = state.reports.some(
    (r) => r.listingId === listing.id && r.reporterId === (state.currentUser?.id ?? 'usr-buyer-1')
  );

  const requireLoginThen = (returnPath: string, reason: string, cb: () => void) => {
    if (state.role === 'VISITOR') {
      dispatch({ type: 'SET_PENDING_AUTH', pending: { returnTo: returnPath, label: reason } });
      notify('info', 'Sign in required', reason);
      navigate('/auth/login');
      return;
    }
    cb();
  };

  const handleRevealPhone = () => {
    if (isPhoneRevealed) return;
    if (remainingReveals <= 0) {
      notify(
        'error',
        'Hourly reveal limit reached',
        `You have used all ${state.settings.phoneRevealsPerHour} phone reveals for this hour.`
      );
      return;
    }
    dispatch({ type: 'REVEAL_PHONE', listingId: listing.id, timestamp: Date.now() });
    notify('success', 'Seller phone revealed', `${remainingReveals - 1} reveals remaining this hour.`);
  };

  const handleStartChat = () => {
    requireLoginThen(`/vehicle/${listing.id}`, 'Sign in to message the seller in-app.', () => {
      const existing = state.chats.find((c) => c.listingId === listing.id);
      if (!existing) {
        dispatch({
          type: 'SEND_CHAT_MESSAGE',
          listingId: listing.id,
          body: `Selam! Is the ${listing.title} still available?`,
        });
      }
      navigate(`/buyer/chat?listingId=${listing.id}`);
    });
  };

  const handleRequestInspection = () => {
    requireLoginThen(`/buyer/inspections/new/${listing.id}`, 'Sign in to request an independent inspection.', () => {
      navigate(`/buyer/inspections/new/${listing.id}`);
    });
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    requireLoginThen(`/vehicle/${listing.id}?report=open`, 'Sign in to report a listing.', () => {
      if (alreadyReported) {
        notify('warning', 'Already reported', 'You have already submitted a report for this vehicle.');
        return;
      }
      dispatch({
        type: 'SUBMIT_REPORT',
        listingId: listing.id,
        category: reportCat,
        details: reportDetails.trim() || 'Flagged for moderation review.',
      });
      notify('success', 'Report submitted', 'Our moderation team will investigate this listing.');
      setReportOpen(false);
      setReportDetails('');
    });
  };

  const currentPhoto = listing.photos[photoIdx] ?? listing.photos[0];

  // Range bar marker percentage for Full Evaluation
  const markerPercent =
    insight && insight.min !== undefined && insight.max !== undefined && insight.max > insight.min
      ? Math.max(4, Math.min(96, ((insight.askingPrice - insight.min) / (insight.max - insight.min)) * 100))
      : 50;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 md:py-8 space-y-6">
      {/* Breadcrumb & Figure Label */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white min-h-[40px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to results</span>
        </button>
        <FigureLabel fig="2.7" title="Vehicle Details" />
      </div>

      {/* Mandatory Broker Disclosure Banner */}
      {listing.sellerType === 'BROKER' && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
              {formatBrokerDisclosure(listing.sellerName)}
            </p>
            <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5">
              Mandatory disclosure: this vehicle is marketed by a registered broker (Delala). Verify original ownership book (Libre) directly with the owner before any offline payment.
            </p>
          </div>
        </div>
      )}

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Gallery + Specs + Description */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* Interactive Gallery */}
          <Card padding="none" className="overflow-hidden">
            <div className="relative">
              <VehicleVisual
                bodyStyle={listing.specs.bodyStyle}
                photo={currentPhoto}
                make={listing.specs.make}
                model={listing.specs.model}
                year={listing.specs.year}
                aspect="hero"
              />
              {listing.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => setPhotoIdx((i) => (i === 0 ? listing.photos.length - 1 : i - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-navy-900/75 hover:bg-navy-900 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setPhotoIdx((i) => (i + 1) % listing.photos.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-navy-900/75 hover:bg-navy-900 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
              <button
                type="button"
                aria-label="Open full-screen gallery"
                onClick={() => setLightboxOpen(true)}
                className="absolute top-3 right-3 min-h-[38px] px-3 rounded-xl bg-navy-900/75 hover:bg-navy-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  {photoIdx + 1} / {listing.photos.length}
                </span>
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="p-3 grid grid-cols-4 gap-2 bg-slate-50 dark:bg-slate-900/60">
              {listing.photos.map((ph, idx) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => setPhotoIdx(idx)}
                  className={`rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === photoIdx ? 'border-action-500' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <VehicleVisual
                    bodyStyle={listing.specs.bodyStyle}
                    photo={ph}
                    make={listing.specs.make}
                    model={listing.specs.model}
                    year={listing.specs.year}
                    aspect="thumb"
                  />
                </button>
              ))}
            </div>
          </Card>

          {/* Importer Stock Tracking Card */}
          {listing.importerDetails && (
            <Card>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-trust-info flex items-center justify-center">
                    <Ship className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-navy-900 dark:text-white">
                      Importer Stock &amp; Arrival Status
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Batch {listing.importerDetails.batchReference ?? 'IMP-2026'}
                    </p>
                  </div>
                </div>
                <StatusTag
                  tone={listing.importerDetails.stockStatus === 'AVAILABLE_LOCALLY' ? 'success' : 'info'}
                  label={IMPORTER_STATUS_LABELS[listing.importerDetails.stockStatus]}
                />
              </div>

              <dl className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Port of Origin</dt>
                  <dd className="font-semibold text-navy-900 dark:text-white mt-0.5">
                    {listing.importerDetails.portOfOrigin}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Transit / Dry Port</dt>
                  <dd className="font-semibold text-navy-900 dark:text-white mt-0.5">
                    {listing.importerDetails.transitPort}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Estimated Arrival</dt>
                  <dd className="font-semibold text-navy-900 dark:text-white mt-0.5 tabular-nums">
                    {listing.importerDetails.etaDate ?? 'In Addis Ababa Stock'}
                  </dd>
                </div>
              </dl>
            </Card>
          )}

          {/* Price Insights Engine Card */}
          {insight && (
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-navy-900 dark:text-white">
                    Market Price Insights
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{insight.cohortLabel}</p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  n = {insight.sampleSize} comparable listings
                </span>
              </div>

              <div className="mt-4">
                {insight.tier === 'UNAVAILABLE' && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-start gap-3">
                    <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-navy-900 dark:text-white">
                        Price evaluation unavailable
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        At least 5 comparable listings in this exact cohort are required to compute a reliable IQR range (currently {insight.sampleSize}).
                      </p>
                    </div>
                  </div>
                )}

                {insight.tier === 'RANGE_ONLY' && insight.q1 && insight.q3 && (
                  <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs font-semibold text-trust-info dark:text-blue-400">
                        Typical Market Range (Q1 – Q3 · 5–11 samples)
                      </span>
                      <span className="text-sm font-extrabold tabular-nums text-navy-900 dark:text-white">
                        {formatEtb(insight.q1)} – {formatEtb(insight.q3)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Asking price: <strong className="tabular-nums">{formatEtb(insight.askingPrice)}</strong>. Full Below/Within/Above market classification activates at 12+ cohort samples.
                    </p>
                  </div>
                )}

                {insight.tier === 'FULL_EVALUATION' && insight.q1 && insight.q3 && insight.median && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="inline-flex items-center gap-2">
                        {insight.position === 'BELOW_MARKET' && (
                          <StatusTag tone="success" label="Below Typical Market" />
                        )}
                        {insight.position === 'WITHIN_MARKET' && (
                          <StatusTag tone="info" label="Within Typical Market" />
                        )}
                        {insight.position === 'ABOVE_MARKET' && (
                          <StatusTag tone="danger" label="Above Typical Market" />
                        )}
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 tabular-nums">
                          {insight.percentFromMedian !== undefined && insight.percentFromMedian < 0 ? (
                            <TrendingDown className="w-3.5 h-3.5 text-trust-success" />
                          ) : insight.percentFromMedian !== undefined && insight.percentFromMedian > 0 ? (
                            <TrendingUp className="w-3.5 h-3.5 text-trust-danger" />
                          ) : (
                            <Minus className="w-3.5 h-3.5" />
                          )}
                          {insight.percentFromMedian !== undefined
                            ? `${insight.percentFromMedian > 0 ? '+' : ''}${insight.percentFromMedian}% vs median`
                            : ''}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        Typical: {formatEtb(insight.q1)} – {formatEtb(insight.q3)}
                      </span>
                    </div>

                    {/* Visual Range Bar */}
                    <div className="pt-5 pb-2">
                      <div className="relative h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-visible">
                        <div
                          className="absolute inset-y-0 left-[22%] right-[22%] rounded-full bg-trust-success/35"
                          title="Typical Q1-Q3 band"
                        />
                        <div
                          className="absolute -top-5 -translate-x-1/2 flex flex-col items-center"
                          style={{ left: `${markerPercent}%` }}
                        >
                          <span className="px-1.5 py-0.5 rounded bg-navy-900 dark:bg-action-400 text-white text-[10px] font-bold whitespace-nowrap tabular-nums">
                            This car
                          </span>
                          <span className="w-3 h-3 rounded-full bg-action-500 dark:bg-action-400 border-2 border-white dark:border-slate-900 shadow" />
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        <span>{formatEtb(insight.min ?? insight.q1)}</span>
                        <span>Median {formatEtb(insight.median)}</span>
                        <span>{formatEtb(insight.max ?? insight.q3)}</span>
                      </div>
                    </div>
                  </div>
                )}

                <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 italic">
                  {insight.disclaimer}
                </p>
              </div>
            </Card>
          )}

          {/* Technical Specifications */}
          <Card>
            <h2 className="text-base font-bold text-navy-900 dark:text-white mb-4">
              Vehicle Specifications
            </h2>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 text-sm">
              {[
                ['Make & Model', `${listing.specs.make} ${listing.specs.model}`],
                ['Variant', listing.specs.variant],
                ['Model Year', String(listing.specs.year)],
                ['Condition', CONDITION_LABELS[listing.specs.condition]],
                ['Mileage', formatMileage(listing.specs.mileageKm)],
                ['Powertrain', POWERTRAIN_LABELS[listing.specs.powertrain]],
                ['Transmission', listing.specs.transmission],
                ['Drivetrain', listing.specs.drivetrain],
                ...(listing.specs.batteryKwh
                  ? [
                      ['Battery Capacity', `${listing.specs.batteryKwh} kWh`],
                      ['Charging Port', listing.specs.chargingPort ?? 'GB/T'],
                      ['Rated Range', listing.specs.rangeKm ? `${listing.specs.rangeKm} km` : '—'],
                    ]
                  : [['Engine Size', listing.specs.engineCc ? `${listing.specs.engineCc.toLocaleString()} cc` : '—']]),
                ['Exterior Color', listing.specs.exteriorColor],
                ['Seats', String(listing.specs.seats)],
                ['Masked VIN', listing.specs.vinMasked],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt>
                  <dd className="font-semibold text-navy-900 dark:text-slate-100 mt-0.5 tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {/* Description & Declarations */}
          <Card className="space-y-4">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              Seller Description &amp; Declarations
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {listing.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              {[
                ['Accident-free declaration', listing.declarations.accidentFree],
                ['Service history available', listing.declarations.serviceHistoryAvailable],
                ['Odometer reading declared accurate', listing.declarations.odometerVerified],
                ['Ethiopian customs duty paid', listing.declarations.customsDutyPaid],
              ].map(([label, ok]) => (
                <div key={String(label)} className="flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${ok ? 'text-trust-success' : 'text-slate-300 dark:text-slate-700'}`}
                  />
                  <span className={ok ? 'text-navy-900 dark:text-slate-200 font-medium' : 'text-slate-400 line-through'}>
                    {String(label)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Sticky Purchase / Contact Discovery Module */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          <Card className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-2">
                {listing.badges.map((b) => (
                  <TrustBadge key={b} badge={b} />
                ))}
              </div>
              <h1 className="text-xl font-extrabold text-navy-900 dark:text-white leading-snug">
                {listing.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {listing.location.neighborhood ? `${listing.location.neighborhood}, ` : ''}
                  {listing.location.subCity ? `${listing.location.subCity}, ` : ''}
                  {listing.location.city}
                </span>
              </p>
            </div>

            <div className="py-3 border-y border-slate-100 dark:border-slate-800">
              <p className="text-2xl font-extrabold text-action-500 dark:text-action-300 tabular-nums">
                {formatEtb(listing.priceEtb, listing.priceType)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {listing.priceType === 'FIXED'
                  ? 'Fixed asking price · Offline payment directly with seller'
                  : listing.priceType === 'NEGOTIABLE'
                    ? 'Negotiable price · Contact seller directly'
                    : 'Contact seller for direct ETB quotation'}
              </p>
            </div>

            {/* Contact Actions (Fig 2.15) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">Contact Seller</span>
                <FigureLabel fig="2.15" />
              </div>

              {isPhoneRevealed ? (
                <a
                  href={`tel:${sellerPhone.replace(/\s+/g, '')}`}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-navy-900 dark:bg-slate-100 text-white dark:text-navy-900 font-bold text-sm flex items-center justify-center gap-2 tabular-nums"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call {sellerPhone}</span>
                </a>
              ) : (
                <Button fullWidth variant="navy" onClick={handleRevealPhone}>
                  <Phone className="w-4 h-4" />
                  <span>Show Phone ({maskPhoneNumber(sellerPhone)})</span>
                </Button>
              )}
              <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 tabular-nums">
                {remainingReveals} of {state.settings.phoneRevealsPerHour} phone reveals remaining this hour
              </p>

              <div className="grid grid-cols-2 gap-2">
                <Button variant="primary" onClick={handleStartChat}>
                  <MessageSquare className="w-4 h-4" />
                  <span>In-App Chat</span>
                </Button>
                <a
                  href={buildWhatsAppLink(seller?.whatsappPhone ?? sellerPhone, listing)}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Secondary Utility Actions */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  requireLoginThen(`/vehicle/${listing.id}`, 'Sign in to save favorites.', () => {
                    dispatch({ type: 'TOGGLE_FAVORITE', listingId: listing.id });
                    notify('success', isFav ? 'Removed from favorites' : 'Saved to favorites');
                  })
                }
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-trust-danger text-trust-danger' : ''}`} />
                <span>{isFav ? 'Saved' : 'Save'}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!isCompared && state.compareIds.length >= state.settings.maxCompareVehicles) {
                    notify('warning', 'Compare tray full (4 max)');
                    return;
                  }
                  dispatch({ type: 'TOGGLE_COMPARE', listingId: listing.id });
                  notify('info', isCompared ? 'Removed from compare' : 'Added to compare');
                }}
              >
                <Scale className="w-4 h-4" />
                <span>{isCompared ? 'In Compare' : 'Compare'}</span>
              </Button>
            </div>

            {/* Independent Inspection CTA */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-navy-900 dark:text-white">
                <ClipboardCheck className="w-4 h-4 text-trust-info" />
                <span>Independent 150-Point Inspection</span>
              </div>
              {listing.inspectionReportId ? (
                <Button
                  size="sm"
                  variant="secondary"
                  fullWidth
                  onClick={() => navigate(`/buyer/inspections/insp-1/report`)}
                >
                  View Verified Inspection Report (SHA-256)
                </Button>
              ) : (
                <Button size="sm" variant="secondary" fullWidth onClick={handleRequestInspection}>
                  Request Inspection Before Buying
                </Button>
              )}
            </div>
          </Card>

          {/* Seller Profile Card */}
          {seller && (
            <Card className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-navy-900 text-white flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-coral-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-navy-900 dark:text-white truncate">
                      {seller.displayName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {seller.sellerType} · {seller.city}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Response rate {seller.responseRatePercent}% · Typically replies in {seller.avgResponseTime}
              </p>
              {(seller.sellerType === 'DEALER' || seller.sellerType === 'IMPORTER') && (
                <Button
                  variant="outline"
                  size="sm"
                  fullWidth
                  onClick={() => navigate(`/dealer/${seller.slug}`)}
                >
                  Visit Public Storefront
                </Button>
              )}
            </Card>
          )}

          {/* Report Listing Trigger */}
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="w-full py-2.5 text-xs font-semibold text-slate-500 hover:text-trust-danger inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{alreadyReported ? 'You reported this listing' : 'Report this listing'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Sticky Action Bar (< 768px) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-navy-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-3 py-2.5 pb-safe">
        <div className="grid grid-cols-3 gap-2">
          <Button size="sm" variant="secondary" onClick={handleStartChat}>
            <MessageSquare className="w-4 h-4" />
            <span>Chat</span>
          </Button>
          {isPhoneRevealed ? (
            <a
              href={`tel:${sellerPhone.replace(/\s+/g, '')}`}
              className="min-h-[44px] rounded-xl bg-navy-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Phone className="w-4 h-4" />
              <span>Call Now</span>
            </a>
          ) : (
            <Button size="sm" variant="navy" onClick={handleRevealPhone}>
              <Phone className="w-4 h-4" />
              <span>Phone</span>
            </Button>
          )}
          <a
            href={buildWhatsAppLink(seller?.whatsappPhone ?? sellerPhone, listing)}
            target="_blank"
            rel="noreferrer"
            className="min-h-[44px] rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Lightbox Gallery Modal */}
      <Modal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={listing.title}
        subtitle={`${currentPhoto?.label} (${photoIdx + 1} of ${listing.photos.length})`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="rounded-xl overflow-hidden">
            <VehicleVisual
              bodyStyle={listing.specs.bodyStyle}
              photo={currentPhoto}
              make={listing.specs.make}
              model={listing.specs.model}
              year={listing.specs.year}
              aspect="hero"
            />
          </div>
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPhotoIdx((i) => (i === 0 ? listing.photos.length - 1 : i - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPhotoIdx((i) => (i + 1) % listing.photos.length)}
            >
              Next
            </Button>
          </div>
        </div>
      </Modal>

      {/* Contact Seller Modal (when opened via ?contact=open) */}
      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title="Contact Seller Directly"
        subtitle={listing.title}
      >
        <div className="space-y-4">
          <FigureLabel fig="2.15" title="Contact Seller" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Mekina Plus connects buyers and sellers directly. Inspect the vehicle and verify documents in person before making any offline payment.
          </p>
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Seller Phone</p>
              <p className="text-base font-bold tabular-nums text-navy-900 dark:text-white">
                {isPhoneRevealed ? sellerPhone : maskPhoneNumber(sellerPhone)}
              </p>
            </div>
            {!isPhoneRevealed ? (
              <Button size="sm" onClick={handleRevealPhone}>
                Reveal ({remainingReveals} left)
              </Button>
            ) : (
              <a
                href={`tel:${sellerPhone.replace(/\s+/g, '')}`}
                className="px-3.5 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
              >
                Call
              </a>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Button fullWidth onClick={handleStartChat}>
              Open In-App Chat
            </Button>
            <a
              href={buildWhatsAppLink(seller?.whatsappPhone ?? sellerPhone, listing)}
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] rounded-xl bg-emerald-600 text-white text-sm font-semibold flex items-center justify-center gap-1.5"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </Modal>

      {/* Report Listing Modal (Fig 2.31) */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report this Listing"
        subtitle="Listings with 4 or more independent reports are prioritized and auto-hidden for moderation."
      >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          <FigureLabel fig="2.31" title="Report a Listing" />
          <Select
            label="Reason Category"
            value={reportCat}
            onChange={(e) => setReportCat(e.target.value as ReportCategory)}
          >
            {REPORT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>

          <div className="space-y-1.5">
            <label htmlFor="report-details" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Additional Details
            </label>
            <textarea
              id="report-details"
              rows={3}
              required
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Describe what looked inaccurate or suspicious..."
              className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-action-500"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" type="submit" disabled={alreadyReported}>
              {alreadyReported ? 'Already Reported' : 'Submit Report'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
