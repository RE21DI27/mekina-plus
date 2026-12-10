import type { BodyStyle, VehiclePhoto } from '../../types/domain';
import { VEHICLE_STUDIO_PALETTE } from '../../theme/colors';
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

const BODY_STYLE_IMAGE: Partial<Record<BodyStyle, string>> = {
  SEDAN: 'sedan',
  HATCHBACK: 'hatchback',
  SUV: 'suv',
  EV_CROSSOVER: 'suv',
  PICKUP: 'pickup',
  TRUCK: 'truck',
  VAN_MINIBUS: 'van',
  BAJAJ: 'bajaj',
  MOTORCYCLE: 'motorcycle',
};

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

  const imageSrc = photo?.dataUrl ?? `/images/vehicles/${BODY_STYLE_IMAGE[bodyStyle] ?? 'sedan'}.png`;
  const studio = state.darkMode ? VEHICLE_STUDIO_PALETTE.dark : VEHICLE_STUDIO_PALETTE.light;
  const heightClass = aspect === 'thumb' ? 'aspect-[4/3]' : 'aspect-[16/10]';
  const caption = photo?.label ?? 'Studio View';

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(180deg, ${studio.backdropTop} 0%, ${studio.backdropBottom} 100%)`,
      }}
    >
      <img
        src={imageSrc}
        alt={`${year} ${make} ${model} — ${caption}`}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
      {aspect === 'hero' && (
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between rounded-md bg-background/80 px-2 py-1 text-[11px] font-medium text-foreground backdrop-blur-sm">
          <span className="truncate">{caption}</span>
          <span className="font-mono tabular-nums">{year}</span>
        </div>
      )}
    </div>
  );
}
