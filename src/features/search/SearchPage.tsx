import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  BookmarkPlus,
  Car,
  Truck,
  Bus,
  Bike,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  ImporterStockStatus,
  Powertrain,
  SearchFilters,
  SellerType,
  Transmission,
  VehicleCategory,
  VehicleCondition,
} from '../../types/domain';
import { DEFAULT_FILTERS, listingService } from '../../services/mockServices';
import { CATEGORY_LABELS, CONDITION_LABELS, POWERTRAIN_LABELS } from '../../services/businessRules';
import { VehicleCard } from '../../components/ui/VehicleCard';
import { MakeCircleButton } from '../../components/ui/BrandLogo';
import {
  BottomSheet,
  Button,
  Card,
  EmptyState,
  FigureLabel,
  Input,
  Modal,
  Select,
  Skeleton,
} from '../../components/ui/Primitives';

export function CategoriesPage() {
  const { state } = useApp();
  const published = state.listings.filter((l) => l.status === 'PUBLISHED' && !l.autoHidden);

  const items: {
    id: VehicleCategory;
    title: string;
    desc: string;
    examples: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'CARS',
      title: 'Passenger Cars & EVs',
      desc: 'Sedans, compact hatchbacks, family SUVs, hybrids, and zero-emission electric crossovers.',
      examples: 'Toyota Corolla, Land Cruiser 300, Vitz, BYD Song Plus EV, VW ID.4, Hyundai Tucson, Suzuki Dzire',
      icon: <Car className="w-6 h-6" />,
    },
    {
      id: 'PICKUPS',
      title: 'Pickups & 4x4 Utility',
      desc: 'Single and double cab diesel pickups engineered for highway, NGO, and regional project routes.',
      examples: 'Toyota Hilux Revo, Mitsubishi L200, Isuzu D-Max',
      icon: <Truck className="w-6 h-6" />,
    },
    {
      id: 'TRUCKS',
      title: 'Commercial Trucks',
      desc: 'Medium and heavy freight haulers, cargo chassis, and construction tipper dump trucks.',
      examples: 'Isuzu FSR, Isuzu NPR, Sinotruk HOWO 371',
      icon: <Truck className="w-6 h-6" />,
    },
    {
      id: 'VANS_BUSES',
      title: 'Vans, Minibuses & Commuters',
      desc: 'High-roof commuter vans, tour minibuses, and staff shuttle vehicles across Ethiopia.',
      examples: 'Toyota HiAce High Roof, Hyundai Starex',
      icon: <Bus className="w-6 h-6" />,
    },
    {
      id: 'MOTO_BAJAJ',
      title: 'Bajaj Three-Wheelers & Motorcycles',
      desc: 'Urban passenger three-wheelers, delivery motorcycles, and economical commuter bikes.',
      examples: 'Bajaj RE 4S, Bajaj Boxer, TVS Apache RTR 160',
      icon: <Bike className="w-6 h-6" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
            Vehicle Categories
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Select a vehicle class to browse verified Ethiopian listings and market benchmarks.
          </p>
        </div>
        <FigureLabel fig="2.4" title="Categories" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => {
          const count = published.filter((l) => l.specs.category === item.id).length;
          return (
            <Link
              key={item.id}
              to={`/search?category=${item.id}`}
              className="group p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-action-500 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-navy-900 dark:text-white group-hover:bg-action-500 group-hover:text-white flex items-center justify-center transition-colors">
                    {item.icon}
                  </div>
                  <span className="text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                    {count} active
                  </span>
                </div>
                <h2 className="text-lg font-bold text-navy-900 dark:text-white">{item.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <strong className="text-slate-700 dark:text-slate-300">Popular:</strong> {item.examples}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-action-500 dark:text-action-300">
                Browse {CATEGORY_LABELS[item.id]} <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function SearchPage() {
  const { state, dispatch, notify } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialFromUrl = useMemo<SearchFilters>(() => {
    return {
      ...DEFAULT_FILTERS,
      query: searchParams.get('q') ?? '',
      category: (searchParams.get('category') as VehicleCategory) || '',
      make: searchParams.get('make') ?? '',
      model: searchParams.get('model') ?? '',
      priceMin: searchParams.get('priceMin') ?? '',
      priceMax: searchParams.get('priceMax') ?? '',
      yearMin: searchParams.get('yearMin') ?? '',
      yearMax: searchParams.get('yearMax') ?? '',
      powertrain: (searchParams.get('powertrain') as Powertrain) || '',
      transmission: (searchParams.get('transmission') as Transmission) || '',
      mileageMax: searchParams.get('mileageMax') ?? '',
      condition: (searchParams.get('condition') as VehicleCondition) || '',
      sellerType: (searchParams.get('sellerType') as SellerType) || '',
      region: searchParams.get('region') ?? '',
      city: searchParams.get('city') ?? '',
      verifiedOnly: searchParams.get('verified') === 'true',
      inspectedOnly: searchParams.get('inspected') === 'true',
      importerStatus: (searchParams.get('importerStatus') as ImporterStockStatus) || '',
      sortBy: (searchParams.get('sort') as SearchFilters['sortBy']) || 'RELEVANCE',
    };
  }, [searchParams]);

  const [filters, setFilters] = useState<SearchFilters>(initialFromUrl);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(searchParams.get('filters') === 'open');
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState(state.listings.filter((l) => l.status === 'PUBLISHED'));
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [savedName, setSavedName] = useState('');

  useEffect(() => {
    setFilters(initialFromUrl);
    if (searchParams.get('filters') === 'open') {
      setMobileFilterOpen(true);
    }
  }, [initialFromUrl, searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    listingService.search(state.listings, filters).then((data) => {
      if (!active) return;
      setResults(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [state.listings, filters]);

  const updateFilter = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
    const next = { ...filters, [key]: value };
    if (key === 'make') next.model = '';
    if (key === 'region') next.city = '';
    setFilters(next);

    const params = new URLSearchParams();
    if (next.query) params.set('q', next.query);
    if (next.category) params.set('category', next.category);
    if (next.make) params.set('make', next.make);
    if (next.model) params.set('model', next.model);
    if (next.priceMin) params.set('priceMin', next.priceMin);
    if (next.priceMax) params.set('priceMax', next.priceMax);
    if (next.yearMin) params.set('yearMin', next.yearMin);
    if (next.yearMax) params.set('yearMax', next.yearMax);
    if (next.powertrain) params.set('powertrain', next.powertrain);
    if (next.transmission) params.set('transmission', next.transmission);
    if (next.mileageMax) params.set('mileageMax', next.mileageMax);
    if (next.condition) params.set('condition', next.condition);
    if (next.sellerType) params.set('sellerType', next.sellerType);
    if (next.region) params.set('region', next.region);
    if (next.city) params.set('city', next.city);
    if (next.verifiedOnly) params.set('verified', 'true');
    if (next.inspectedOnly) params.set('inspected', 'true');
    if (next.importerStatus) params.set('importerStatus', next.importerStatus);
    if (next.sortBy !== 'RELEVANCE') params.set('sort', next.sortBy);
    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams({}, { replace: true });
  };

  const selectedMakeObj = state.catalogMakes.find((m) => m.name === filters.make);
  const selectedRegionObj = state.locations.find((r) => r.region === filters.region);
  const allCities = selectedRegionObj
    ? selectedRegionObj.cities
    : state.locations.flatMap((r) => r.cities);

  const activeChips: { label: string; onClear: () => void }[] = [];
  if (filters.query) activeChips.push({ label: `Search: "${filters.query}"`, onClear: () => updateFilter('query', '') });
  if (filters.category) activeChips.push({ label: CATEGORY_LABELS[filters.category], onClear: () => updateFilter('category', '') });
  if (filters.make) activeChips.push({ label: filters.make, onClear: () => updateFilter('make', '') });
  if (filters.model) activeChips.push({ label: filters.model, onClear: () => updateFilter('model', '') });
  if (filters.powertrain) activeChips.push({ label: POWERTRAIN_LABELS[filters.powertrain], onClear: () => updateFilter('powertrain', '') });
  if (filters.condition) activeChips.push({ label: CONDITION_LABELS[filters.condition], onClear: () => updateFilter('condition', '') });
  if (filters.priceMin || filters.priceMax) {
    activeChips.push({
      label: `ETB ${filters.priceMin || '0'} – ${filters.priceMax || 'Any'}`,
      onClear: () => {
        setFilters((f) => ({ ...f, priceMin: '', priceMax: '' }));
      },
    });
  }
  if (filters.city) activeChips.push({ label: filters.city, onClear: () => updateFilter('city', '') });
  if (filters.sellerType) activeChips.push({ label: filters.sellerType, onClear: () => updateFilter('sellerType', '') });
  if (filters.verifiedOnly) activeChips.push({ label: 'Verified Sellers', onClear: () => updateFilter('verifiedOnly', false) });
  if (filters.inspectedOnly) activeChips.push({ label: 'Inspected Only', onClear: () => updateFilter('inspectedOnly', false) });

  const handleOpenSaveSearch = () => {
    if (state.role === 'VISITOR') {
      dispatch({
        type: 'SET_PENDING_AUTH',
        pending: { returnTo: `/search?${searchParams.toString()}`, label: 'Sign in to save this search' },
      });
      notify('info', 'Sign in required', 'Sign in to save searches and receive new listing alerts.');
      navigate('/auth/login');
      return;
    }
    const defaultLabel =
      [filters.make, filters.model, filters.category ? CATEGORY_LABELS[filters.category] : '', filters.city]
        .filter(Boolean)
        .join(' ') || 'Custom Vehicle Search';
    setSavedName(defaultLabel);
    setSaveModalOpen(true);
  };

  const filterFormContent = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Filters</span>
        <FigureLabel fig="2.6" />
      </div>

      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Vehicle</p>
      <Select
        label="Category"
        value={filters.category}
        onChange={(e) => updateFilter('category', e.target.value as VehicleCategory | '')}
      >
        <option value="">All Categories</option>
        {(Object.keys(CATEGORY_LABELS) as VehicleCategory[]).map((cat) => (
          <option key={cat} value={cat}>
            {CATEGORY_LABELS[cat]}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-2 gap-2.5">
        <Select
          label="Make"
          value={filters.make}
          onChange={(e) => updateFilter('make', e.target.value)}
        >
          <option value="">Any Make</option>
          {state.catalogMakes.map((m) => (
            <option key={m.id} value={m.name}>
              {m.name}
            </option>
          ))}
        </Select>

        <Select
          label="Model"
          value={filters.model}
          onChange={(e) => updateFilter('model', e.target.value)}
          disabled={!selectedMakeObj}
        >
          <option value="">Any Model</option>
          {selectedMakeObj?.models.map((mod) => (
            <option key={mod} value={mod}>
              {mod}
            </option>
          ))}
        </Select>
      </div>

      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pt-1">Price &amp; Year</p>
      <div className="grid grid-cols-2 gap-2.5">
        <Input
          label="Min Price (ETB)"
          type="number"
          placeholder="e.g. 1500000"
          value={filters.priceMin}
          onChange={(e) => updateFilter('priceMin', e.target.value)}
        />
        <Input
          label="Max Price (ETB)"
          type="number"
          placeholder="e.g. 6000000"
          value={filters.priceMax}
          onChange={(e) => updateFilter('priceMax', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Input
          label="Min Year"
          type="number"
          placeholder="2015"
          value={filters.yearMin}
          onChange={(e) => updateFilter('yearMin', e.target.value)}
        />
        <Input
          label="Max Year"
          type="number"
          placeholder="2026"
          value={filters.yearMax}
          onChange={(e) => updateFilter('yearMax', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Select
          label="Powertrain"
          value={filters.powertrain}
          onChange={(e) => updateFilter('powertrain', e.target.value as Powertrain | '')}
        >
          <option value="">Any Powertrain</option>
          <option value="PETROL">Petrol</option>
          <option value="DIESEL">Diesel</option>
          <option value="HEV">Hybrid (HEV)</option>
          <option value="PHEV">Plug-in Hybrid (PHEV)</option>
          <option value="BEV">Electric (BEV)</option>
        </Select>

        <Select
          label="Transmission"
          value={filters.transmission}
          onChange={(e) => updateFilter('transmission', e.target.value as Transmission | '')}
        >
          <option value="">Any</option>
          <option value="AUTOMATIC">Automatic</option>
          <option value="CVT">CVT</option>
          <option value="MANUAL">Manual</option>
          <option value="AMT">AMT</option>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Select
          label="Condition"
          value={filters.condition}
          onChange={(e) => updateFilter('condition', e.target.value as VehicleCondition | '')}
        >
          <option value="">Any Condition</option>
          <option value="BRAND_NEW">Brand New</option>
          <option value="FOREIGN_USED">Foreign Used</option>
          <option value="LOCAL_USED">Local Used</option>
        </Select>

        <Input
          label="Max Mileage (km)"
          type="number"
          placeholder="e.g. 80000"
          value={filters.mileageMax}
          onChange={(e) => updateFilter('mileageMax', e.target.value)}
        />
      </div>

      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pt-1">Seller &amp; Location</p>
      <Select
        label="Seller Type"
        value={filters.sellerType}
        onChange={(e) => updateFilter('sellerType', e.target.value as SellerType | '')}
      >
        <option value="">All Seller Types</option>
        <option value="INDIVIDUAL">Individual Owner</option>
        <option value="DEALER">Licensed Dealer</option>
        <option value="IMPORTER">Licensed Importer</option>
        <option value="BROKER">Broker (Delala)</option>
      </Select>

      <div className="grid grid-cols-2 gap-2.5">
        <Select
          label="Region"
          value={filters.region}
          onChange={(e) => updateFilter('region', e.target.value)}
        >
          <option value="">All Regions</option>
          {state.locations.map((loc) => (
            <option key={loc.region} value={loc.region}>
              {loc.region}
            </option>
          ))}
        </Select>

        <Select
          label="City"
          value={filters.city}
          onChange={(e) => updateFilter('city', e.target.value)}
        >
          <option value="">All Cities</option>
          {allCities.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pt-1">Trust</p>
      <div className="pt-2 space-y-2.5 border-t border-slate-200 dark:border-slate-800">
        <label className="flex items-center justify-between min-h-[40px] text-sm font-medium cursor-pointer">
          <span>Verified Sellers Only</span>
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(e) => updateFilter('verifiedOnly', e.target.checked)}
            className="w-5 h-5 accent-action-500 rounded cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between min-h-[40px] text-sm font-medium cursor-pointer">
          <span>Independently Inspected</span>
          <input
            type="checkbox"
            checked={filters.inspectedOnly}
            onChange={(e) => updateFilter('inspectedOnly', e.target.checked)}
            className="w-5 h-5 accent-action-500 rounded cursor-pointer"
          />
        </label>
      </div>

      <Button variant="outline" fullWidth onClick={resetFilters}>
        Reset All Filters
      </Button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 md:py-8 space-y-5">
      {/* Top Search & Controls Bar */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-white">
              Search Vehicles
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Typo-tolerant search — try &ldquo;Corola&rdquo;, &ldquo;Hylux&rdquo;, or &ldquo;BYD&rdquo;.
            </p>
          </div>
          <FigureLabel fig="2.5" title="Search & Results" />
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search vehicles"
              value={filters.query}
              onChange={(e) => updateFilter('query', e.target.value)}
              placeholder='Search make, model, city (e.g. "Corola", "BEV")...'
              className="w-full min-h-[44px] pl-10 pr-4 rounded-full sm:rounded-xl bg-white dark:bg-slate-900 border border-line dark:border-slate-700 text-sm focus:border-action-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            aria-label="Open filters"
            className="lg:hidden relative w-11 h-11 rounded-full bg-action-500 hover:bg-action-600 dark:bg-action-400 text-white flex items-center justify-center shrink-0 shadow-xs cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {activeChips.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-coral-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {activeChips.length}
              </span>
            )}
          </button>

          <Button
            variant="outline"
            onClick={handleOpenSaveSearch}
            aria-label="Save current search"
            className="shrink-0"
          >
            <BookmarkPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Save Search</span>
          </Button>
        </div>

        {/* Circular Make Quick Filter Strip */}
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-1">
          {state.catalogMakes
            .filter((m) => m.popular)
            .map((m) => (
              <MakeCircleButton
                key={m.id}
                name={m.name}
                active={filters.make === m.name}
                onClick={() => updateFilter('make', filters.make === m.name ? '' : m.name)}
              />
            ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
          {(Object.keys(CATEGORY_LABELS) as VehicleCategory[]).map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => updateFilter('category', active ? '' : cat)}
                className={`shrink-0 min-h-[38px] px-4 rounded-full text-xs font-semibold whitespace-nowrap border cursor-pointer transition-colors ${
                  active
                    ? 'bg-navy-900 border-navy-900 text-white dark:bg-action-400 dark:border-action-400'
                    : 'bg-white border-slate-200 text-navy-900 hover:border-action-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Left Desktop Sidebar + Right Results */}
      <div className="flex items-start gap-6">
        <aside className="hidden lg:block w-72 shrink-0 sticky top-20">
          <Card>{filterFormContent}</Card>
        </aside>

        <div className="flex-1 min-w-0 space-y-4">
          {/* Toolbar: count, sort, grid/list */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
            <p className="text-sm font-semibold text-navy-900 dark:text-white tabular-nums">
              {loading ? 'Searching marketplace...' : `${results.length} vehicle${results.length === 1 ? '' : 's'} found`}
            </p>

            <div className="flex items-center gap-2">
              <select
                aria-label="Sort results"
                value={filters.sortBy}
                onChange={(e) => updateFilter('sortBy', e.target.value as SearchFilters['sortBy'])}
                className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-navy-900 dark:text-slate-100"
              >
                <option value="RELEVANCE">Sort: Relevance</option>
                <option value="PRICE_ASC">Price: Low to High</option>
                <option value="PRICE_DESC">Price: High to Low</option>
                <option value="YEAR_DESC">Year: Newest</option>
                <option value="MILEAGE_ASC">Mileage: Lowest</option>
                <option value="NEWEST">Date Listed: Newest</option>
              </select>

              <div className="hidden sm:flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setLayout('grid')}
                  className={`p-2 rounded-lg cursor-pointer ${
                    layout === 'grid' ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setLayout('list')}
                  className={`p-2 rounded-lg cursor-pointer ${
                    layout === 'list' ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Interactive Filter Chips */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onClear}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 dark:bg-slate-800 text-white text-xs font-medium hover:bg-navy-800 cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X className="w-3.5 h-3.5 opacity-75" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-action-500 dark:text-action-300 hover:underline px-2 py-1 cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Results Grid / Skeleton / Empty */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <Card key={n} padding="none" className="overflow-hidden">
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <div className="p-3 sm:p-4 space-y-2.5">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-5 w-1/3" />
                  </div>
                </Card>
              ))}
            </div>
          ) : results.length === 0 ? (
            <EmptyState
              title="No matching vehicles found"
              description="Try widening your ETB budget range, removing a powertrain filter, or searching another Ethiopian city."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : (
            <div
              className={
                layout === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5'
                  : 'flex flex-col gap-4'
              }
            >
              {results.map((listing) => (
                <VehicleCard key={listing.id} listing={listing} layout={layout} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile BottomSheet / Tablet Drawer for Filters */}
      <BottomSheet
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Advanced Vehicle Filters"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" fullWidth onClick={resetFilters}>
              Reset
            </Button>
            <Button fullWidth onClick={() => setMobileFilterOpen(false)}>
              Show {results.length} Vehicles
            </Button>
          </div>
        }
      >
        {filterFormContent}
      </BottomSheet>

      {/* Save Search Modal */}
      <Modal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        title="Save this search"
        subtitle="We will notify you whenever new matching Ethiopian listings are published."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            dispatch({ type: 'SAVE_SEARCH', name: savedName, filters });
            notify('success', 'Search saved', `"${savedName}" added to your saved searches.`);
            setSaveModalOpen(false);
          }}
          className="space-y-4"
        >
          <Input
            label="Alert Name"
            value={savedName}
            onChange={(e) => setSavedName(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setSaveModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Alert</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
