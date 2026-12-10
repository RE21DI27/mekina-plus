import type { BodyStyle, VehiclePhoto } from '../../types/domain';
import { BRAND_COLORS, VEHICLE_STUDIO_PALETTE } from '../../theme/colors';
import { useApp } from '../../context/AppContext';

interface VehicleVisualProps {
  bodyStyle: BodyStyle;
  photo?: VehiclePhoto;
  make: string;
  model: string;
  year: number;
  aspect?: 'card' | 'hero' | 'thumb';
  className?: string;
}

function SilhouetteSvg({
  bodyStyle,
  color,
  darkMode,
}: {
  bodyStyle: BodyStyle;
  color: string;
  darkMode: boolean;
}) {
  const studio = darkMode ? VEHICLE_STUDIO_PALETTE.dark : VEHICLE_STUDIO_PALETTE.light;
  const strokeColor = darkMode ? 'rgba(255,255,255,0.22)' : 'rgba(17,24,39,0.18)';
  const safeBodyColor =
    !darkMode && (color.toUpperCase() === '#F8FAFC' || color.toUpperCase() === '#F1F5F9')
      ? '#FFFFFF'
      : color;

  switch (bodyStyle) {
    case 'SUV':
    case 'EV_CROSSOVER':
      return (
        <svg viewBox="0 0 320 150" className="w-full h-full max-w-[240px]" aria-hidden="true">
          <ellipse cx="160" cy="126" rx="116" ry="9" fill={studio.floorShadow} />
          <path
            d="M42 104 L46 76 L72 68 L104 42 L212 42 L252 66 L278 76 L282 104 L268 112 L52 112 Z"
            fill={safeBodyColor}
            stroke={strokeColor}
            strokeWidth="2"
          />
          <path d="M110 49 L198 49 L232 68 L84 68 Z" fill={studio.glassTint} fillOpacity="0.82" />
          <line x1="158" y1="49" x2="158" y2="68" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
          <rect x="264" y="80" width="14" height="7" rx="3" fill={BRAND_COLORS.accentCoral} fillOpacity="0.85" />
          <rect x="44" y="80" width="12" height="7" rx="2" fill={BRAND_COLORS.trustDanger} />
          <circle cx="94" cy="112" r="20" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
          <circle cx="94" cy="112" r="8" fill={studio.wheelRim} />
          <circle cx="230" cy="112" r="20" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
          <circle cx="230" cy="112" r="8" fill={studio.wheelRim} />
        </svg>
      );
    case 'PICKUP':
      return (
        <svg viewBox="0 0 320 150" className="w-full h-full max-w-[240px]" aria-hidden="true">
          <ellipse cx="160" cy="126" rx="120" ry="9" fill={studio.floorShadow} />
          <path
            d="M36 74 L132 74 L144 44 L218 44 L244 70 L282 78 L286 106 L34 106 Z"
            fill={safeBodyColor}
            stroke={strokeColor}
            strokeWidth="2"
          />
          <path d="M150 51 L212 51 L234 70 L142 70 Z" fill={studio.glassTint} fillOpacity="0.82" />
          <rect x="270" y="82" width="12" height="7" rx="2" fill={BRAND_COLORS.accentCoral} fillOpacity="0.85" />
          <circle cx="90" cy="110" r="21" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
          <circle cx="90" cy="110" r="8" fill={studio.wheelRim} />
          <circle cx="236" cy="110" r="21" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
          <circle cx="236" cy="110" r="8" fill={studio.wheelRim} />
        </svg>
      );
    case 'TRUCK':
      return (
        <svg viewBox="0 0 320 150" className="w-full h-full max-w-[240px]" aria-hidden="true">
          <ellipse cx="160" cy="128" rx="122" ry="9" fill={studio.floorShadow} />
          <rect x="36" y="38" width="166" height="68" rx="5" fill={safeBodyColor} stroke={strokeColor} strokeWidth="2" />
          <path d="M206 50 L264 50 L282 78 L282 106 L206 106 Z" fill={safeBodyColor} stroke={strokeColor} strokeWidth="2" />
          <path d="M216 58 L256 58 L270 76 L216 76 Z" fill={studio.glassTint} fillOpacity="0.84" />
          <circle cx="82" cy="112" r="19" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
          <circle cx="132" cy="112" r="19" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
          <circle cx="244" cy="112" r="19" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
        </svg>
      );
    case 'VAN_MINIBUS':
      return (
        <svg viewBox="0 0 320 150" className="w-full h-full max-w-[240px]" aria-hidden="true">
          <ellipse cx="160" cy="126" rx="118" ry="9" fill={studio.floorShadow} />
          <path
            d="M42 52 Q44 40 60 40 L236 40 Q254 40 264 58 L278 82 L278 110 L42 110 Z"
            fill={safeBodyColor}
            stroke={strokeColor}
            strokeWidth="2"
          />
          <rect x="60" y="52" width="144" height="24" rx="4" fill={studio.glassTint} fillOpacity="0.8" />
          <path d="M214 52 L250 52 L262 76 L214 76 Z" fill={studio.glassTint} fillOpacity="0.84" />
          <circle cx="94" cy="112" r="18" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
          <circle cx="232" cy="112" r="18" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
        </svg>
      );
    case 'BAJAJ':
      return (
        <svg viewBox="0 0 320 150" className="w-full h-full max-w-[210px]" aria-hidden="true">
          <ellipse cx="160" cy="125" rx="88" ry="8" fill={studio.floorShadow} />
          <path
            d="M84 106 L84 62 Q84 44 106 44 L204 44 L222 72 L236 96 L236 108 L84 108 Z"
            fill={safeBodyColor}
            stroke={strokeColor}
            strokeWidth="2"
          />
          <rect x="96" y="54" width="60" height="32" rx="4" fill={studio.glassTint} fillOpacity="0.72" />
          <path d="M168 54 L202 54 L214 78 L168 78 Z" fill={studio.glassTint} fillOpacity="0.82" />
          <circle cx="110" cy="112" r="15" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3" />
          <circle cx="216" cy="112" r="15" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3" />
        </svg>
      );
    case 'MOTORCYCLE':
      return (
        <svg viewBox="0 0 320 150" className="w-full h-full max-w-[210px]" aria-hidden="true">
          <ellipse cx="160" cy="126" rx="90" ry="8" fill={studio.floorShadow} />
          <circle cx="96" cy="104" r="24" fill="none" stroke={studio.wheelTire} strokeWidth="8" />
          <circle cx="96" cy="104" r="18" fill="none" stroke={studio.wheelRim} strokeWidth="2" />
          <circle cx="224" cy="104" r="24" fill="none" stroke={studio.wheelTire} strokeWidth="8" />
          <circle cx="224" cy="104" r="18" fill="none" stroke={studio.wheelRim} strokeWidth="2" />
          <path
            d="M96 104 L138 72 L190 66 L224 104 M142 72 L172 104 L134 104 Z"
            fill="none"
            stroke={safeBodyColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M132 64 L182 58 L206 72 L152 76 Z" fill={safeBodyColor} stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="210" cy="64" r="6" fill={BRAND_COLORS.accentCoral} />
        </svg>
      );
    case 'HATCHBACK':
    case 'SEDAN':
    default:
      return (
        <svg viewBox="0 0 320 150" className="w-full h-full max-w-[240px]" aria-hidden="true">
          <ellipse cx="160" cy="126" rx="114" ry="9" fill={studio.floorShadow} />
          <path
            d="M40 104 L46 82 L82 74 L114 48 L204 48 L242 74 L278 82 L282 104 L268 112 L52 112 Z"
            fill={safeBodyColor}
            stroke={strokeColor}
            strokeWidth="2"
          />
          <path d="M118 55 L196 55 L226 74 L94 74 Z" fill={studio.glassTint} fillOpacity="0.82" />
          <line x1="160" y1="55" x2="160" y2="74" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
          <rect x="264" y="84" width="14" height="7" rx="3" fill={BRAND_COLORS.accentCoral} fillOpacity="0.85" />
          <rect x="44" y="84" width="12" height="7" rx="2" fill={BRAND_COLORS.trustDanger} />
          <circle cx="96" cy="112" r="19" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
          <circle cx="96" cy="112" r="8" fill={studio.wheelRim} />
          <circle cx="228" cy="112" r="19" fill={studio.wheelTire} stroke={BRAND_COLORS.inkMuted} strokeWidth="3.5" />
          <circle cx="228" cy="112" r="8" fill={studio.wheelRim} />
        </svg>
      );
  }
}

export function VehicleVisual({
  bodyStyle,
  photo,
  make,
  model,
  year,
  aspect = 'card',
  className = '',
}: VehicleVisualProps) {
  const { state } = useApp();

  if (photo?.dataUrl) {
    return (
      <img
        src={photo.dataUrl}
        alt={`${year} ${make} ${model} — ${photo.label}`}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const studio = state.darkMode ? VEHICLE_STUDIO_PALETTE.dark : VEHICLE_STUDIO_PALETTE.light;
  const bodyColor = photo?.bodyColor ?? BRAND_COLORS.surfaceLight;
  const heightClass =
    aspect === 'hero' ? 'aspect-[16/10]' : aspect === 'thumb' ? 'aspect-[4/3]' : 'aspect-[16/10]';

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden flex flex-col items-center justify-center select-none ${className}`}
      style={{
        background: `linear-gradient(180deg, ${studio.backdropTop} 0%, ${studio.backdropBottom} 100%)`,
      }}
      role="img"
      aria-label={`${year} ${make} ${model} ${photo?.label ?? ''}`}
    >
      <div className="relative z-10 w-full px-4 flex items-center justify-center">
        <SilhouetteSvg bodyStyle={bodyStyle} color={bodyColor} darkMode={state.darkMode} />
      </div>
      {aspect === 'hero' && (
        <div
          className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-medium"
          style={{ color: state.darkMode ? '#CBD5E1' : BRAND_COLORS.inkMuted }}
        >
          <span className="truncate">{photo?.label ?? 'Studio View'}</span>
          <span className="font-mono tabular-nums">{year}</span>
        </div>
      )}
    </div>
  );
}
