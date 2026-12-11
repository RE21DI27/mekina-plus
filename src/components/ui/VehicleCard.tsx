import React, { useOptimistic, startTransition } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Scale, MapPin, Ship } from 'lucide-react';
import type { Listing } from '../../types/domain';
import {
  CONDITION_LABELS,
  formatBrokerDisclosure,
  formatEtb,
  formatMileage,
  IMPORTER_STATUS_LABELS,
  POWERTRAIN_LABELS,
} from '../../services/businessRules';
import { useApp } from '../../context/AppContext';
import { VehicleVisual } from './VehicleVisual';
import { TrustBadge } from './Primitives';

interface VehicleCardProps {
  listing: Listing;
  layout?: 'grid' | 'list';
  compact?: boolean;
}

export function VehicleCard({ listing, layout = 'grid', compact = false }: VehicleCardProps) {
  const { state, dispatch, notify } = useApp();
  const navigate = useNavigate();

  const isFav = state.favoriteIds.includes(listing.id);
  const [optimisticFav, setOptimisticFav] = useOptimistic(isFav);
  const isCompared = state.compareIds.includes(listing.id);

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (state.role === 'VISITOR') {
      dispatch({
        type: 'SET_PENDING_AUTH',
        pending: { returnTo: `/vehicle/${listing.id}`, label: 'Sign in to save favorites' },
      });
      notify('info', 'Sign in required', 'Sign in with your Ethiopian mobile number to save favorites.');
      navigate('/auth/login');
      return;
    }
    startTransition(() => {
      setOptimisticFav(!optimisticFav);
      dispatch({ type: 'TOGGLE_FAVORITE', listingId: listing.id });
    });
    notify('success', optimisticFav ? 'Removed from favorites' : 'Saved to favorites');
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isCompared && state.compareIds.length >= state.settings.maxCompareVehicles) {
      notify(
        'warning',
        `Compare limit reached (${state.settings.maxCompareVehicles} max)`,
        'Remove a vehicle from your compare tray to add another.'
      );
      return;
    }
    dispatch({ type: 'TOGGLE_COMPARE', listingId: listing.id });
    notify('info', isCompared ? 'Removed from comparison' : 'Added to comparison tray');
  };

  const primaryTrustBadge = listing.badges.find(
    (b) => b === 'INSPECTED' || b === 'BUSINESS_VERIFIED' || b === 'IMPORTER_VERIFIED' || b === 'IDENTITY_VERIFIED'
  );
  const isFeatured = listing.badges.includes('FEATURED');

  return (
    <article
      className={`group bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md flex ${
        layout === 'list' ? 'flex-col sm:flex-row' : 'flex-col'
      }`}
    >
      <Link
        to={`/vehicle/${listing.id}`}
        className={`relative block overflow-hidden shrink-0 ${layout === 'list' ? 'sm:w-64' : 'w-full'}`}
      >
        <VehicleVisual
          bodyStyle={listing.specs.bodyStyle}
          photo={listing.photos[0]}
          make={listing.specs.make}
          model={listing.specs.model}
          year={listing.specs.year}
        />

        {primaryTrustBadge && (
          <span className="absolute top-2 left-2 sm:hidden">
            <TrustBadge badge={primaryTrustBadge} />
          </span>
        )}

        {listing.status === 'SOLD' && (
          <div className="absolute inset-0 bg-navy-950/60 flex items-center justify-center">
            <span className="px-3 py-1 rounded-lg bg-white text-slate-900 font-bold text-xs tracking-wide uppercase">
              Sold
            </span>
          </div>
        )}

        <div className="absolute top-2 right-2 flex items-center gap-1">
          {!compact && (
            <button
              type="button"
              onClick={handleCompare}
              aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
              className={`min-w-[34px] min-h-[34px] rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-xs ${
                isCompared
                  ? 'bg-action-500 text-white'
                  : 'bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:bg-white'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleFavorite}
            aria-label={optimisticFav ? 'Remove from favorites' : 'Save to favorites'}
            className={`min-w-[34px] min-h-[34px] rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-xs ${
              optimisticFav
                ? 'bg-coral-500 text-white'
                : 'bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:bg-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${optimisticFav ? 'fill-current' : ''}`} />
          </button>
        </div>
      </Link>

      <div className={`${compact ? 'p-2.5 sm:p-3 gap-1.5 sm:gap-2' : 'p-2.5 sm:p-4 gap-1.5 sm:gap-3'} flex-1 flex flex-col justify-between min-w-0`}>
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
            <span className="truncate font-medium">
              {CONDITION_LABELS[listing.specs.condition]} · {POWERTRAIN_LABELS[listing.specs.powertrain]}
            </span>
            {!compact && isFeatured && (
              <span className="hidden sm:inline-flex shrink-0">
                <TrustBadge badge="FEATURED" />
              </span>
            )}
          </div>

          <Link to={`/vehicle/${listing.id}`} className="block mt-1">
            <h3
              className={`${
                compact ? 'text-xs sm:text-sm' : 'text-[13px] sm:text-[15px]'
              } font-bold text-slate-900 dark:text-white group-hover:text-action-500 dark:group-hover:text-action-300 transition-colors line-clamp-1`}
            >
              {listing.title}
            </h3>
          </Link>

          <div className="mt-0.5 sm:mt-1 flex items-baseline gap-1.5 flex-wrap">
            <span
              className={`${
                compact ? 'text-xs sm:text-sm' : 'text-[13px] sm:text-base'
              } font-extrabold text-action-500 dark:text-action-300 tabular-nums truncate`}
            >
              {formatEtb(listing.priceEtb, listing.priceType)}
            </span>
            {!compact && listing.priceType === 'NEGOTIABLE' && (
              <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400">Negotiable</span>
            )}
          </div>

          <p className="mt-1 sm:mt-1.5 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
            {formatMileage(listing.specs.mileageKm)} · {listing.specs.transmission}
            {!compact && (
              <span className="hidden sm:inline">
                {' · '}
                {listing.specs.powertrain === 'BEV' && listing.specs.rangeKm
                  ? `${listing.specs.rangeKm} km range`
                  : listing.specs.engineCc
                    ? `${(listing.specs.engineCc / 1000).toFixed(1)}L`
                    : listing.specs.drivetrain}
              </span>
            )}
          </p>

          {!compact && listing.importerDetails && (
            <p className="mt-1 hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-trust-info dark:text-blue-400">
              <Ship className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {IMPORTER_STATUS_LABELS[listing.importerDetails.stockStatus]}
                {listing.importerDetails.etaDate ? ` · ETA ${listing.importerDetails.etaDate}` : ''}
              </span>
            </p>
          )}

          {!compact && listing.sellerType === 'BROKER' && (
            <p className="mt-1 hidden sm:block text-[11px] font-medium text-amber-700 dark:text-amber-400 leading-snug">
              {formatBrokerDisclosure(listing.sellerName)}
            </p>
          )}
        </div>

        <div className="pt-1.5 sm:pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]">
          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 truncate min-w-0">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">
              {listing.location.subCity ? `${listing.location.subCity}, ` : ''}
              {listing.location.city}
            </span>
          </span>
          {!compact && primaryTrustBadge && (
            <span className="hidden sm:inline-flex shrink-0">
              <TrustBadge badge={primaryTrustBadge} />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
