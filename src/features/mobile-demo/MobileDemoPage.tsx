import { useState } from 'react';
import { Smartphone } from 'lucide-react';

const DEMO_SCREENS = [
  { id: 'home', label: 'Home', path: '/', description: 'Search, popular makes, budget bands and featured listings.' },
  { id: 'search', label: 'Search', path: '/search', description: 'Typo-tolerant search with a filter sheet and categories.' },
  { id: 'vehicle', label: 'Vehicle detail', path: '/vehicle/lst-corolla-1', description: 'Photos, price insight, masked phone and chat actions.' },
  { id: 'compare', label: 'Compare', path: '/compare', description: 'Side-by-side comparison of up to four vehicles.' },
  { id: 'buyer', label: 'Buyer account', path: '/buyer', description: 'Favorites, saved searches, alerts and inspections.' },
  { id: 'seller', label: 'Seller workspace', path: '/seller', description: 'Listing quota, views, phone reveals and chat activity.' },
  { id: 'create', label: 'Create listing', path: '/seller/create', description: 'Guided listing wizard for sellers.' },
  { id: 'login', label: 'Sign in', path: '/auth/login', description: 'Phone-based OTP sign-in for Ethiopian numbers.' },
] as const;

type DemoScreen = (typeof DEMO_SCREENS)[number];

function ScreenButton({ screen, active, onSelect }: { screen: DemoScreen; active: boolean; onSelect: (id: DemoScreen['id']) => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(screen.id)}
      className={`min-h-[44px] w-full text-left px-3.5 py-3 rounded-xl border transition-colors cursor-pointer ${
        active
          ? 'border-action-500 bg-action-50 dark:bg-navy-900'
          : 'border-line dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-action-500'
      }`}
    >
      <span className="block text-sm font-bold text-slate-900 dark:text-white">{screen.label}</span>
      <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{screen.description}</span>
    </button>
  );
}

export function MobileDemoPage() {
  const [activeId, setActiveId] = useState<DemoScreen['id']>('home');
  const activeScreen = DEMO_SCREENS.find((screen) => screen.id === activeId) ?? DEMO_SCREENS[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-8">
      <header className="space-y-3 max-w-2xl">
        <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-action-500 dark:text-action-300">
          Mobile app demo
        </p>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
          Mekina Plus on a phone
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          Pick a screen to see the live mobile layout. The phone below runs the real app at 390 by 844 pixels, with the
          same bottom tab bar buyers and sellers use.
        </p>
      </header>

      <div className="grid gap-6 md:gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
        <nav aria-label="Mobile demo screens" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2.5">
          {DEMO_SCREENS.map((screen) => (
            <ScreenButton key={screen.id} screen={screen} active={screen.id === activeScreen.id} onSelect={setActiveId} />
          ))}
        </nav>

        <figure className="flex flex-col items-center gap-3">
          <div className="w-full max-w-[400px] md:w-[414px] rounded-[2.5rem] border-[10px] border-navy-950 dark:border-slate-700 bg-navy-950 shadow-xl overflow-hidden">
            <iframe
              key={activeScreen.id}
              src={`/#${activeScreen.path}`}
              title={`Mekina Plus mobile app: ${activeScreen.label}`}
              className="block w-full h-[780px] max-h-[calc(100dvh-8rem)] bg-white"
            />
          </div>
          <figcaption className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            {activeScreen.label} at 390 by 844
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
