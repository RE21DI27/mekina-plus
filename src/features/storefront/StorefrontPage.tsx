import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Clock, Phone, Building2, Ship } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ImporterStockStatus } from '../../types/domain';
import { IMPORTER_STATUS_LABELS, maskPhoneNumber } from '../../services/businessRules';
import { VehicleCard } from '../../components/ui/VehicleCard';
import { Button, Card, EmptyState, FigureLabel, Tabs, TrustBadge } from '../../components/ui/Primitives';

export function StorefrontPage() {
  const { slug } = useParams<{ slug: string }>();
  const { state, notify, dispatch, getRemainingPhoneReveals } = useApp();
  const [statusFilter, setStatusFilter] = useState<'ALL' | ImporterStockStatus>('ALL');
  const [phoneRevealed, setPhoneRevealed] = useState(false);

  const seller = state.sellers.find((s) => s.slug === slug) ?? state.sellers.find((s) => s.sellerType === 'DEALER');

  if (!seller) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState title="Storefront not found" description="This dealer or importer profile is unavailable." />
      </div>
    );
  }

  const inventory = state.listings.filter(
    (l) => l.sellerId === seller.id && l.status === 'PUBLISHED' && !l.autoHidden
  );

  const filtered =
    seller.sellerType === 'IMPORTER' && statusFilter !== 'ALL'
      ? inventory.filter((l) => l.importerDetails?.stockStatus === statusFilter)
      : inventory;

  const otherStorefronts = state.sellers.filter(
    (s) => s.id !== seller.id && (s.sellerType === 'DEALER' || s.sellerType === 'IMPORTER')
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-action-500">Home</Link>
          <span>/</span>
          <span className="text-navy-900 dark:text-white font-semibold">{seller.displayName}</span>
        </div>
        <FigureLabel fig="Storefront" title={seller.sellerType === 'IMPORTER' ? 'Importer' : 'Dealer'} />
      </div>

      {/* Storefront Hero Banner */}
      <Card className="bg-navy-900 text-white border-slate-800" padding="lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-action-500 text-white flex items-center justify-center">
                {seller.sellerType === 'IMPORTER' ? <Ship className="w-6 h-6" /> : <Building2 className="w-6 h-6" />}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold">{seller.displayName}</h1>
                <p className="text-xs text-slate-300">
                  {seller.businessName ?? seller.displayName} · {seller.sellerType}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {seller.badges.map((b) => (
                <TrustBadge key={b} badge={b} />
              ))}
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{seller.about}</p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-coral-500" /> {seller.address}
              </span>
              {seller.operatingHours && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-coral-500" /> {seller.operatingHours}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 min-w-[230px]">
            {phoneRevealed ? (
              <a
                href={`tel:${seller.phone.replace(/\s+/g, '')}`}
                className="min-h-[46px] px-4 rounded-xl bg-action-500 hover:bg-action-600 text-white text-sm font-bold flex items-center justify-center gap-2 tabular-nums"
              >
                <Phone className="w-4 h-4" />
                <span>{seller.phone}</span>
              </a>
            ) : (
              <Button
                onClick={() => {
                  if (getRemainingPhoneReveals() <= 0) {
                    notify('error', 'Hourly phone reveal limit reached');
                    return;
                  }
                  dispatch({ type: 'REVEAL_PHONE', listingId: `seller-${seller.id}`, timestamp: Date.now() });
                  setPhoneRevealed(true);
                }}
              >
                <Phone className="w-4 h-4" />
                <span>Show Phone ({maskPhoneNumber(seller.phone)})</span>
              </Button>
            )}
            <p className="text-[11px] text-slate-400 text-center tabular-nums">
              Response rate {seller.responseRatePercent}% · Avg reply {seller.avgResponseTime}
            </p>
          </div>
        </div>
      </Card>

      {/* Switch between Verified Storefronts */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-extrabold text-navy-900 dark:text-white tabular-nums">
          Live Inventory ({filtered.length})
        </h2>

        {seller.sellerType === 'IMPORTER' && (
          <Tabs
            active={statusFilter}
            onChange={setStatusFilter}
            items={[
              { id: 'ALL', label: 'All Stock', count: inventory.length },
              {
                id: 'AVAILABLE_LOCALLY',
                label: 'Available Locally',
                count: inventory.filter((l) => l.importerDetails?.stockStatus === 'AVAILABLE_LOCALLY').length,
              },
              {
                id: 'IN_TRANSIT',
                label: 'In Transit',
                count: inventory.filter((l) => l.importerDetails?.stockStatus === 'IN_TRANSIT').length,
              },
              {
                id: 'CUSTOMS_CLEARING',
                label: 'Customs Clearing',
                count: inventory.filter((l) => l.importerDetails?.stockStatus === 'CUSTOMS_CLEARING').length,
              },
              {
                id: 'PRE_ORDER',
                label: 'Pre-Order',
                count: inventory.filter((l) => l.importerDetails?.stockStatus === 'PRE_ORDER').length,
              },
            ]}
          />
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No vehicles in this stock state"
          description="Try selecting another stock filter or browse all available units."
          actionLabel="Show All Stock"
          onAction={() => setStatusFilter('ALL')}
        />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {filtered.map((listing) => (
            <VehicleCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}

      {/* Other Verified Storefronts */}
      {otherStorefronts.length > 0 && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Other Verified Storefronts</p>
          <div className="flex flex-wrap gap-2">
            {otherStorefronts.map((s) => (
              <Link
                key={s.id}
                to={`/dealer/${s.slug}`}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-action-500 text-xs font-semibold"
              >
                {s.displayName} ({s.sellerType === 'IMPORTER' ? IMPORTER_STATUS_LABELS.IN_TRANSIT.split(' ')[0] + ' / EV Importer' : 'Dealer'})
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
