import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Car,
  Truck,
  Bus,
  Bike,
  Zap,
  ShieldCheck,
  ArrowRight,
  Building2,
  CheckCircle2,
  Scale,
  ClipboardCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { VehicleCategory } from '../../types/domain';
import { VehicleCard } from '../../components/ui/VehicleCard';
import { VehicleVisual } from '../../components/ui/VehicleVisual';
import { BrandLogo, MakeCircleButton } from '../../components/ui/BrandLogo';
import { Button, FigureLabel, TrustBadge } from '../../components/ui/Primitives';

const CATEGORY_TILES: { id: VehicleCategory; label: string; subtitle: string; icon: React.ReactNode }[] = [
  { id: 'CARS', label: 'Passenger Cars', subtitle: 'Sedans, SUVs & EVs', icon: <Car className="w-5 h-5" /> },
  { id: 'PICKUPS', label: 'Pickups', subtitle: '4x4 Hilux & L200', icon: <Truck className="w-5 h-5" /> },
  { id: 'TRUCKS', label: 'Trucks', subtitle: 'Isuzu FSR & HOWO', icon: <Truck className="w-5 h-5" /> },
  { id: 'VANS_BUSES', label: 'Vans & Buses', subtitle: 'HiAce & Commuters', icon: <Bus className="w-5 h-5" /> },
  { id: 'MOTO_BAJAJ', label: 'Bajaj & Moto', subtitle: 'RE 4S & TVS', icon: <Bike className="w-5 h-5" /> },
];

const PRODUCT_PILLARS: { title: string; description: string; icon: React.ReactNode }[] = [
  {
    title: 'Buy with confidence',
    description:
      'Phone-verified sellers, business and inspection badges, price insights from comparable listings, and 150-point independent inspection reports.',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    title: 'Contact safely',
    description:
      'Masked phone numbers with rate-limited reveals, WhatsApp links and listing-based in-app chat keep number harvesting and spam calls in check.',
    icon: <ClipboardCheck className="w-5 h-5" />,
  },
  {
    title: 'Sell directly',
    description:
      'Individuals, dealers, importers and brokers each get rules that fit their seller type, with moderation and reports keeping listings honest.',
    icon: <Building2 className="w-5 h-5" />,
  },
];

const BUDGET_BANDS = [
  { label: 'Under 1.5M ETB', min: '', max: '1500000' },
  { label: '1.5M – 3M ETB', min: '1500000', max: '3000000' },
  { label: '3M – 6M ETB', min: '3000000', max: '6000000' },
  { label: 'Above 6M ETB', min: '6000000', max: '' },
];

export function SplashPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh bg-navy-900 text-white flex flex-col justify-between p-6 max-w-md mx-auto md:my-8 md:min-h-[680px] md:rounded-3xl md:shadow-xl relative overflow-hidden">
      <div className="flex items-center justify-between">
        <FigureLabel fig="2.1" title="Splash Screen" />
        <Link to="/prototype" className="text-xs font-semibold text-slate-500 hover:text-action-500 dark:hover:text-action-300">
          Navigator
        </Link>
      </div>

      <div className="my-auto space-y-6 py-8">
        <div className="space-y-3 text-left">
          <div className="inline-flex rounded-2xl bg-white px-4 py-3">
            <BrandLogo variant="client" size="lg" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
            Discover Verified Ethiopian Mobility
          </h1>
          <p className="text-sm text-white/75 leading-relaxed">
            Compare verified cars, EVs, pickups, and commercial fleets with statistical ETB price benchmarks and 150-point inspections.
          </p>
        </div>

        <div className="rounded-3xl overflow-hidden bg-white/5 ring-1 ring-white/10">
          <VehicleVisual
            bodyStyle="SUV"
            make="Toyota"
            model="Land Cruiser"
            year={2024}
            aspect="card"
          />
        </div>
      </div>

      <div className="space-y-2.5 pb-safe">
        <Button fullWidth size="lg" onClick={() => navigate('/onboarding')}>
          Get Started
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button fullWidth variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10" onClick={() => navigate('/')}>
          Skip to Marketplace
        </Button>
      </div>
    </div>
  );
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const { dispatch } = useApp();
  const [step, setStep] = useState(0);

  const slides = [
    {
      title: 'Verified Ethiopian Vehicles',
      desc: 'Browse duty-paid passenger cars, EVs, pickups, commercial trucks, and Bajaj across Addis Ababa, Adama, Hawassa, Bahir Dar, Mekelle, and Dire Dawa.',
      bodyStyle: 'SUV',
      make: 'Toyota',
      model: 'Land Cruiser',
      year: 2024,
    },
    {
      title: 'Compare & Check Market Prices',
      desc: 'Evaluate asking prices against statistical cohort ranges and compare up to 4 vehicles side by side before calling any seller.',
      bodyStyle: 'SEDAN',
      make: 'Toyota',
      model: 'Corolla',
      year: 2021,
    },
    {
      title: '150-Point Independent Inspections',
      desc: 'Book certified hub inspections with SHA-256 verified PDF reports, including EV battery State of Health checks. Negotiate and close offline safely.',
      bodyStyle: 'PICKUP',
      make: 'Toyota',
      model: 'Hilux',
      year: 2022,
    },
  ] as const;

  const finish = () => {
    dispatch({ type: 'MARK_ONBOARDING_SEEN' });
    navigate('/');
  };

  return (
    <div className="min-h-dvh bg-white dark:bg-navy-950 flex flex-col justify-between p-6 max-w-md mx-auto md:my-8 md:min-h-[680px] md:rounded-3xl md:border md:border-line md:dark:border-slate-800 md:shadow-xl">
      <div className="flex items-center justify-between">
        <FigureLabel fig="2.2" title="Mobile Onboarding" />
        <button
          type="button"
          onClick={finish}
          className="text-xs font-semibold text-slate-500 hover:text-navy-900 dark:hover:text-white min-h-[44px] px-2 cursor-pointer"
        >
          Skip
        </button>
      </div>

      <div className="my-auto text-center space-y-6 py-8">
        <div className="w-full max-w-xs mx-auto rounded-3xl overflow-hidden">
          <VehicleVisual
            bodyStyle={slides[step].bodyStyle}
            make={slides[step].make}
            model={slides[step].model}
            year={slides[step].year}
            aspect="card"
          />
        </div>
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-action-500 dark:text-action-300">
            Step {step + 1} of {slides.length}
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{slides[step].title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
            {slides[step].desc}
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to step ${idx + 1}`}
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === step ? 'w-7 bg-action-500 dark:bg-action-400' : 'w-2 bg-slate-300 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="space-y-3 pb-safe">
        {step < slides.length - 1 ? (
          <Button fullWidth size="lg" onClick={() => setStep((s) => s + 1)}>
            Next
            <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button fullWidth size="lg" onClick={finish}>
            Start Exploring Vehicles
            <ArrowRight className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

export function HomePage() {
  const { state } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showcaseTab, setShowcaseTab] = useState<'FEATURED' | 'NEWEST' | 'EV' | 'COMMERCIAL'>('FEATURED');

  const published = state.listings.filter((l) => l.status === 'PUBLISHED' && !l.autoHidden);
  const featured = published.filter((l) => l.badges.includes('FEATURED'));
  const electric = published.filter((l) => l.specs.powertrain === 'BEV' || l.specs.powertrain === 'HEV' || l.specs.powertrain === 'PHEV');
  const commercial = published.filter((l) => l.specs.category === 'TRUCKS' || l.specs.category === 'PICKUPS' || l.specs.category === 'VANS_BUSES');
  const newest = [...published].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const activeShowcase =
    showcaseTab === 'FEATURED'
      ? featured.slice(0, 6)
      : showcaseTab === 'EV'
        ? electric.slice(0, 6)
        : showcaseTab === 'COMMERCIAL'
          ? commercial.slice(0, 6)
          : newest.slice(0, 6);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category) params.set('category', category);
    if (maxPrice) params.set('priceMax', maxPrice);
    navigate(`/search?${params.toString()}`);
  };

  const verifiedDealers = state.sellers.filter(
    (s) => (s.sellerType === 'DEALER' || s.sellerType === 'IMPORTER') && s.verificationStatus === 'APPROVED'
  );

  return (
    <div className="space-y-8 md:space-y-12">
      {/* Formal Executive Showroom Hero */}
      <section className="bg-white dark:bg-navy-950 border-b border-line dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-11 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-action-500 dark:text-action-300">
                Ethiopia&apos;s Verified Vehicle Exchange
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1 leading-[1.15]">
                Find and inspect your next vehicle with confidence.
              </h1>
            </div>
            <FigureLabel fig="2.3" title="Home" />
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Compare verified passenger cars, electric vehicles, pickups, and commercial fleets across Addis Ababa and regional hubs. Direct contact, offline settlement, zero platform commission.
          </p>

          {/* Search Bar — Native Circle Filter Trigger on Mobile + Full Bar on Desktop */}
          <form
            onSubmit={handleSearchSubmit}
            className="bg-field dark:bg-slate-900 p-2 sm:p-2.5 rounded-2xl border border-line dark:border-slate-800 flex flex-col md:grid md:grid-cols-12 gap-2"
          >
            <div className="flex items-center gap-2 md:col-span-5">
              <div className="relative flex-1 min-w-0">
                <label htmlFor="hero-search" className="sr-only">
                  Search make, model, or city
                </label>
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="hero-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search "Corolla", "BYD", "Hilux"...'
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 border border-line dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-action-500"
                />
              </div>

              <button
                type="button"
                aria-label="Open search filters"
                onClick={() => navigate('/search?filters=open')}
                className="md:hidden w-11 h-11 rounded-full bg-action-500 hover:bg-action-600 text-white flex items-center justify-center shrink-0 shadow-xs cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>

            <div className="hidden md:block md:col-span-3">
              <label htmlFor="hero-category" className="sr-only">
                Vehicle category
              </label>
              <select
                id="hero-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-slate-800 border border-line dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-action-500"
              >
                <option value="">All Categories</option>
                <option value="CARS">Passenger Cars</option>
                <option value="PICKUPS">Pickups</option>
                <option value="TRUCKS">Commercial Trucks</option>
                <option value="VANS_BUSES">Vans &amp; Buses</option>
                <option value="MOTO_BAJAJ">Bajaj &amp; Motorcycles</option>
              </select>
            </div>

            <div className="hidden md:block md:col-span-2">
              <label htmlFor="hero-budget" className="sr-only">
                Maximum budget in ETB
              </label>
              <select
                id="hero-budget"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-slate-800 border border-line dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-action-500"
              >
                <option value="">Any Budget</option>
                <option value="1500000">Up to 1.5M ETB</option>
                <option value="3000000">Up to 3M ETB</option>
                <option value="6000000">Up to 6M ETB</option>
                <option value="10000000">Up to 10M ETB</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" fullWidth className="min-h-[44px]">
                Search
              </Button>
            </div>
          </form>

          {/* Circular Brand / Make Selector Row (Inspired by Formal Showroom Reference) */}
          <div className="pt-1">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Popular Makes
              </span>
              <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {published.length} live verified vehicles
              </span>
            </div>
            <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar py-1">
              {state.catalogMakes
                .filter((m) => m.popular)
                .map((make) => (
                  <MakeCircleButton
                    key={make.id}
                    name={make.name}
                    onClick={() => navigate(`/search?make=${encodeURIComponent(make.name)}`)}
                  />
                ))}
            </div>
          </div>

          {/* Budget Quick Strip */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">Budget:</span>
            {BUDGET_BANDS.map((band) => (
              <button
                key={band.label}
                type="button"
                onClick={() => {
                  const p = new URLSearchParams();
                  if (band.min) p.set('priceMin', band.min);
                  if (band.max) p.set('priceMax', band.max);
                  navigate(`/search?${p.toString()}`);
                }}
                className="px-3 py-1.5 rounded-lg bg-field dark:bg-slate-900 border border-line dark:border-slate-800 hover:border-action-500 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {band.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Curated Showcase Section (2-column showroom grid on mobile, 3-column on desktop) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Popular &amp; Featured Vehicles
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Curated live inventory across passenger, electric, and commercial segments.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'FEATURED', label: 'Featured' },
                { id: 'NEWEST', label: 'Newly Listed' },
                { id: 'EV', label: 'Electric' },
                { id: 'COMMERCIAL', label: 'Commercial' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setShowcaseTab(tab.id)}
                className={`min-h-[36px] px-3 sm:px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  showcaseTab === tab.id
                    ? 'bg-action-500 dark:bg-action-400 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {activeShowcase.map((listing) => (
            <VehicleCard key={listing.id} listing={listing} />
          ))}
        </div>

        <div className="flex justify-center pt-1">
          <Button variant="outline" onClick={() => navigate('/search')}>
            View all {published.length} listings
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Category Tiles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Browse by category
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Tailored to Ethiopian city, highway, and fleet operations.
            </p>
          </div>
          <Link
            to="/categories"
            className="text-xs sm:text-sm font-semibold text-action-500 dark:text-action-300 hover:underline whitespace-nowrap shrink-0"
          >
            All categories →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {CATEGORY_TILES.map((cat) => {
            const count = published.filter((l) => l.specs.category === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/search?category=${cat.id}`}
                className="group p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 hover:border-action-500 transition-all flex flex-col justify-between gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-field dark:bg-slate-800 text-action-500 dark:text-action-300 group-hover:bg-action-500 group-hover:text-white flex items-center justify-center transition-colors">
                  {cat.icon}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{cat.label}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {count} listings · {cat.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Product summary for first-time visitors */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white">What Mekina Plus is</h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            A vehicle discovery and trust platform for Ethiopia. Buyers search, compare and check prices, then contact sellers
            directly. Mekina Plus does not process payments or sell vehicles online, and it takes no commission on sales.
          </p>
        </div>

        <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {PRODUCT_PILLARS.map((pillar) => (
            <article
              key={pillar.title}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-field dark:bg-slate-800 text-action-500 dark:text-action-300 flex items-center justify-center">
                {pillar.icon}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{pillar.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{pillar.description}</p>
            </article>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-field dark:bg-slate-900 border border-line dark:border-slate-800">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">See the mobile app running on a phone-sized screen.</p>
          <Button variant="outline" onClick={() => navigate('/mobile-demo')}>
            Open mobile demo
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Verified Dealers & Importers + Trust Assurance Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Verified dealers &amp; licensed importers
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Badges are issued only after Trade License or Ministry of Trade Import License verification.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {verifiedDealers.map((dealer) => {
            const stockCount = published.filter((l) => l.sellerId === dealer.id).length;
            return (
              <Link
                key={dealer.id}
                to={`/dealer/${dealer.slug}`}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-line dark:border-slate-800 hover:border-action-500 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-action-50 dark:bg-navy-900 text-action-500 dark:text-action-300 flex items-center justify-center shrink-0">
                      {dealer.sellerType === 'IMPORTER' ? <Zap className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                    </div>
                    <TrustBadge
                      badge={dealer.sellerType === 'IMPORTER' ? 'IMPORTER_VERIFIED' : 'BUSINESS_VERIFIED'}
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{dealer.displayName}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {dealer.sellerType === 'IMPORTER' ? 'Licensed Importer' : 'Licensed Dealership'} · {dealer.city}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {dealer.about}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-800 dark:text-slate-200 tabular-nums">{stockCount} active vehicles</span>
                  <span className="text-action-500 dark:text-action-300 inline-flex items-center gap-1">
                    Visit storefront <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Discovery & Trust Assurance Bar */}
        <div className="rounded-2xl bg-navy-900 text-white p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h3 className="text-lg sm:text-xl font-extrabold">
              Buy with confidence. Inspect before you pay offline.
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              Mekina Plus never holds buyer funds or charges checkout commissions. Use cohort price benchmarks and book a certified 150-point inspection before finalizing offline.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> IQR statistical price bands
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Mandatory broker disclosure
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> SHA-256 inspection reports
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button variant="secondary" onClick={() => navigate('/search?inspected=true')}>
              Browse Inspected
            </Button>
            <Button
              variant="outline"
              className="bg-transparent border-white/30 text-white hover:bg-white/10"
              onClick={() => navigate('/seller/create')}
            >
              List Your Vehicle
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
