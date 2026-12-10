import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sliders, ChevronUp, X, Eye, EyeOff, Map } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Role } from '../../types/domain';

const ROLE_OPTIONS: { role: Role; label: string; group: 'Client' | 'Staff'; homeRoute: string }[] = [
  { role: 'VISITOR', label: 'Visitor', group: 'Client', homeRoute: '/' },
  { role: 'BUYER', label: 'Buyer', group: 'Client', homeRoute: '/buyer' },
  { role: 'INDIVIDUAL_SELLER', label: 'Individual Seller', group: 'Client', homeRoute: '/seller' },
  { role: 'DEALER', label: 'Dealer', group: 'Client', homeRoute: '/seller' },
  { role: 'IMPORTER', label: 'Importer', group: 'Client', homeRoute: '/seller/importer-stock' },
  { role: 'BROKER', label: 'Broker (Delala)', group: 'Client', homeRoute: '/seller' },
  { role: 'MODERATOR', label: 'Moderator', group: 'Staff', homeRoute: '/admin/moderation' },
  { role: 'OPERATIONS_STAFF', label: 'Operations Staff', group: 'Staff', homeRoute: '/admin/inspections' },
  { role: 'INSPECTOR', label: 'Inspector', group: 'Staff', homeRoute: '/admin/inspections' },
  { role: 'ADMIN', label: 'Admin', group: 'Staff', homeRoute: '/admin' },
];

export function DemoRoleSwitcher() {
  const { state, dispatch, notify } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const currentLabel = ROLE_OPTIONS.find((r) => r.role === state.role)?.label ?? state.role;

  return (
    <div className="fixed top-16 right-3 md:top-auto md:right-auto md:bottom-4 md:left-3 z-40 flex flex-col-reverse md:flex-col items-end md:items-start">
      {open && (
        <div className="mt-2 md:mt-0 md:mb-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-navy-950 text-white border border-slate-700 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
            <div>
              <p className="text-xs font-bold tracking-wide text-action-300">DEMO ROLE SWITCHER</p>
              <p className="text-[11px] text-slate-400">Switch actor &amp; open their workspace</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close role switcher"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-3 max-h-[60dvh] overflow-y-auto">
            {(['Client', 'Staff'] as const).map((group) => (
              <div key={group}>
                <p className="text-[11px] font-semibold text-slate-400 mb-1.5 px-1">{group} Roles</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {ROLE_OPTIONS.filter((r) => r.group === group).map((opt) => {
                    const active = state.role === opt.role;
                    return (
                      <button
                        key={opt.role}
                        type="button"
                        onClick={() => {
                          dispatch({ type: 'SWITCH_DEMO_ROLE', role: opt.role });
                          notify('info', `Switched to ${opt.label}`, `Viewing Mekina Plus as ${opt.label}`);
                          setOpen(false);
                          navigate(opt.homeRoute);
                        }}
                        className={`px-2.5 py-2 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer truncate ${
                          active
                            ? 'bg-action-400 text-white'
                            : 'bg-navy-900 text-slate-200 hover:bg-navy-800'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="pt-2 border-t border-slate-800 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'TOGGLE_FIGURE_LABELS' });
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-xs font-medium cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  {state.showFigureLabels ? <Eye className="w-3.5 h-3.5 text-action-300" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>Figure Labels (Fig x.x)</span>
                </span>
                <span className="text-[11px] font-mono text-slate-300">
                  {state.showFigureLabels ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/prototype');
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-xs font-medium cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Map className="w-3.5 h-3.5 text-action-300" />
                  <span>Prototype Navigator (61 Figs)</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Demo Role Switcher"
        className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-navy-950 hover:bg-navy-900 text-white border border-slate-700/80 shadow-lg text-[11px] sm:text-xs font-semibold cursor-pointer transition-transform active:scale-95"
      >
        <span className="px-1.5 py-0.5 rounded bg-coral-500 text-white text-[9px] sm:text-[10px] font-extrabold tracking-wider">
          DEMO
        </span>
        <Sliders className="w-3.5 h-3.5 text-slate-300 hidden sm:block" />
        <span className="max-w-[96px] sm:max-w-[110px] truncate">{currentLabel}</span>
        <ChevronUp className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
}
