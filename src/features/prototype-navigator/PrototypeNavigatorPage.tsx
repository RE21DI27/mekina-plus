import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { PROTOTYPE_FIGURES } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import type { PrototypeFigure } from '../../types/domain';
import { Button, Card, StatusTag, Tabs } from '../../components/ui/Primitives';

export function PrototypeNavigatorPage() {
  const { state, dispatch, notify } = useApp();
  const navigate = useNavigate();
  const [group, setGroup] = useState<'ALL' | PrototypeFigure['group']>('ALL');
  const [autoSwitchRole, setAutoSwitchRole] = useState(true);

  const filtered =
    group === 'ALL' ? PROTOTYPE_FIGURES : PROTOTYPE_FIGURES.filter((f) => f.group === group);

  const builtCount = PROTOTYPE_FIGURES.filter((f) => f.status === 'BUILT').length;

  const openFigure = (item: PrototypeFigure) => {
    if (autoSwitchRole && item.recommendedRole) {
      dispatch({ type: 'SWITCH_DEMO_ROLE', role: item.recommendedRole });
      notify('info', `Opened Fig ${item.fig}`, `Active role: ${item.recommendedRole}`);
    }
    navigate(item.route);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
            Mekina Plus Prototype Navigator
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Complete figure index (Fig 2.1 – Fig 2.61) · {builtCount} of {PROTOTYPE_FIGURES.length} screens built and live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch({ type: 'TOGGLE_FIGURE_LABELS' })}
          >
            {state.showFigureLabels ? <Eye className="w-4 h-4 text-action-500" /> : <EyeOff className="w-4 h-4" />}
            <span>Figure Labels: {state.showFigureLabels ? 'Visible' : 'Hidden'}</span>
          </Button>

          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={autoSwitchRole}
              onChange={(e) => setAutoSwitchRole(e.target.checked)}
              className="accent-action-500"
            />
            <span>Auto-switch role on Open</span>
          </label>
        </div>
      </div>

      {/* Quick Price Insight Demo Jumpers */}
      <Card className="bg-navy-900 text-white border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold">Price Insights 3-Tier Live Verification</p>
            <p className="text-xs text-slate-300 mt-0.5">
              Jump directly into seeded vehicles demonstrating all three statistical cohort sample tiers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => navigate('/vehicle/lst-corolla-1')}>
              14 Samples (Full Evaluation)
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('/vehicle/lst-hilux-1')}>
              8 Samples (Q1–Q3 Range)
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('/vehicle/lst-byd-1')}>
              4 Samples (Unavailable)
            </Button>
          </div>
        </div>
      </Card>

      <Tabs
        active={group}
        onChange={setGroup}
        items={[
          { id: 'ALL', label: 'All Figures', count: PROTOTYPE_FIGURES.length },
          {
            id: 'CLIENT_MOBILE',
            label: 'Public & Mobile',
            count: PROTOTYPE_FIGURES.filter((f) => f.group === 'CLIENT_MOBILE').length,
          },
          { id: 'BUYER', label: 'Buyer', count: PROTOTYPE_FIGURES.filter((f) => f.group === 'BUYER').length },
          { id: 'SELLER', label: 'Seller', count: PROTOTYPE_FIGURES.filter((f) => f.group === 'SELLER').length },
          {
            id: 'ADMIN_OPS',
            label: 'Admin & Operations',
            count: PROTOTYPE_FIGURES.filter((f) => f.group === 'ADMIN_OPS').length,
          },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((item) => (
          <Card key={`${item.fig}-${item.name}`} padding="sm" className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-action-500 dark:text-action-300">
                  Fig {item.fig}
                </span>
                <StatusTag tone="success" label="Built" />
              </div>
              <p className="text-sm font-bold text-navy-900 dark:text-white truncate mt-1">
                {item.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                Actor: {item.actor}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => openFigure(item)}>
              <span>Open</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <CheckCircle2 className="w-4 h-4 text-trust-success" />
        <span>All 61 report figures are live, interactive, and synchronized across client and admin portals.</span>
      </div>
    </div>
  );
}
