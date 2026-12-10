import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, X, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Listing } from '../../types/domain';
import {
  CATEGORY_LABELS,
  CONDITION_LABELS,
  formatEtb,
  formatMileage,
  IMPORTER_STATUS_LABELS,
  POWERTRAIN_LABELS,
} from '../../services/businessRules';
import { VehicleVisual } from '../../components/ui/VehicleVisual';
import { Button, Card, EmptyState, FigureLabel, Modal } from '../../components/ui/Primitives';

export function ComparePage() {
  const { state, dispatch, notify } = useApp();
  const navigate = useNavigate();
  const [diffOnly, setDiffOnly] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const compared = state.compareIds
    .map((id) => state.listings.find((l) => l.id === id))
    .filter((l): l is Listing => Boolean(l));

  const publishedAvailable = state.listings.filter(
    (l) => l.status === 'PUBLISHED' && !state.compareIds.includes(l.id)
  );

  const rows: { label: string; getValue: (l: Listing) => string }[] = [
    { label: 'Price', getValue: (l) => formatEtb(l.priceEtb, l.priceType) },
    { label: 'Category', getValue: (l) => CATEGORY_LABELS[l.specs.category] },
    { label: 'Model Year', getValue: (l) => String(l.specs.year) },
    { label: 'Condition', getValue: (l) => CONDITION_LABELS[l.specs.condition] },
    { label: 'Mileage', getValue: (l) => formatMileage(l.specs.mileageKm) },
    { label: 'Powertrain', getValue: (l) => POWERTRAIN_LABELS[l.specs.powertrain] },
    { label: 'Transmission', getValue: (l) => l.specs.transmission },
    { label: 'Drivetrain', getValue: (l) => l.specs.drivetrain },
    {
      label: 'Engine / Battery',
      getValue: (l) =>
        l.specs.batteryKwh
          ? `${l.specs.batteryKwh} kWh (${l.specs.rangeKm ?? '—'} km)`
          : l.specs.engineCc
            ? `${l.specs.engineCc.toLocaleString()} cc`
            : '—',
    },
    { label: 'Seats', getValue: (l) => String(l.specs.seats) },
    { label: 'Seller Type', getValue: (l) => l.sellerType },
    {
      label: 'Stock / Arrival',
      getValue: (l) =>
        l.importerDetails ? IMPORTER_STATUS_LABELS[l.importerDetails.stockStatus] : 'Available Locally',
    },
    { label: 'City', getValue: (l) => `${l.location.subCity ? `${l.location.subCity}, ` : ''}${l.location.city}` },
    { label: 'Inspected', getValue: (l) => (l.badges.includes('INSPECTED') ? 'Yes (150-pt verified)' : 'Not yet') },
  ];

  const visibleRows = diffOnly
    ? rows.filter((row) => {
        const vals = new Set(compared.map((c) => row.getValue(c)));
        return vals.size > 1;
      })
    : rows;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
            Compare Vehicles
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Comparing {compared.length} of {state.settings.maxCompareVehicles} maximum vehicles side by side.
          </p>
        </div>
        <FigureLabel fig="2.14" title="Vehicle Comparison" />
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-navy-900 dark:text-slate-200 cursor-pointer min-h-[44px]">
          <input
            type="checkbox"
            checked={diffOnly}
            onChange={(e) => setDiffOnly(e.target.checked)}
            className="w-5 h-5 accent-action-500 rounded cursor-pointer"
          />
          <span>Show differences only</span>
        </label>

        <div className="flex items-center gap-2">
          {compared.length < state.settings.maxCompareVehicles && (
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Add Vehicle ({compared.length}/{state.settings.maxCompareVehicles})</span>
            </Button>
          )}
          {compared.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                dispatch({ type: 'CLEAR_COMPARE' });
                notify('info', 'Comparison tray cleared');
              }}
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All</span>
            </Button>
          )}
        </div>
      </div>

      {compared.length === 0 ? (
        <EmptyState
          title="Your comparison tray is empty"
          description="Select up to 4 vehicles from search or vehicle pages to evaluate specs, ETB prices, and inspection status side by side."
          actionLabel="Browse Vehicles"
          onAction={() => navigate('/search')}
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="sticky left-0 z-20 w-36 sm:w-44 p-4 bg-slate-50 dark:bg-slate-900 text-xs font-bold uppercase tracking-wider text-slate-500 border-r border-slate-200 dark:border-slate-800 align-bottom">
                    Specification
                  </th>
                  {compared.map((vehicle) => (
                    <th key={vehicle.id} className="p-4 w-56 sm:w-64 align-top bg-white dark:bg-slate-900">
                      <div className="space-y-2.5">
                        <div className="relative rounded-xl overflow-hidden">
                          <VehicleVisual
                            bodyStyle={vehicle.specs.bodyStyle}
                            photo={vehicle.photos[0]}
                            make={vehicle.specs.make}
                            model={vehicle.specs.model}
                            year={vehicle.specs.year}
                            aspect="thumb"
                          />
                          <button
                            type="button"
                            aria-label={`Remove ${vehicle.title} from comparison`}
                            onClick={() => dispatch({ type: 'TOGGLE_COMPARE', listingId: vehicle.id })}
                            className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-navy-900/80 text-white hover:bg-trust-danger flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <Link
                          to={`/vehicle/${vehicle.id}`}
                          className="block text-sm font-bold text-navy-900 dark:text-white hover:text-action-500 line-clamp-2"
                        >
                          {vehicle.title}
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {visibleRows.map((row) => {
                  const uniqueVals = new Set(compared.map((c) => row.getValue(c)));
                  const isDiff = uniqueVals.size > 1;
                  return (
                    <tr
                      key={row.label}
                      className={isDiff && diffOnly ? 'bg-action-50/40 dark:bg-action-500/5' : ''}
                    >
                      <td className="sticky left-0 z-10 p-3.5 sm:p-4 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-400 border-r border-slate-200 dark:border-slate-800">
                        {row.label}
                      </td>
                      {compared.map((vehicle) => (
                        <td
                          key={vehicle.id}
                          className={`p-3.5 sm:p-4 tabular-nums ${
                            row.label === 'Price'
                              ? 'font-extrabold text-action-500 dark:text-action-300'
                              : 'font-medium text-navy-900 dark:text-slate-100'
                          }`}
                        >
                          {row.getValue(vehicle)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Vehicle Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Vehicle to Comparison"
        subtitle={`You can add ${state.settings.maxCompareVehicles - compared.length} more vehicle(s).`}
      >
        <div className="space-y-2.5 max-h-[60dvh] overflow-y-auto">
          {publishedAvailable.slice(0, 12).map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                dispatch({ type: 'TOGGLE_COMPARE', listingId: l.id });
                notify('info', 'Added to comparison', l.title);
                if (compared.length + 1 >= state.settings.maxCompareVehicles) {
                  setAddOpen(false);
                }
              }}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-action-500 text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-navy-900 dark:text-white truncate">{l.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatEtb(l.priceEtb, l.priceType)} · {l.location.city}
                </p>
              </div>
              <Plus className="w-4 h-4 text-action-500 shrink-0" />
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
