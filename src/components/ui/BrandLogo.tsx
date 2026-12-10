import { BRAND_COLORS } from '../../theme/colors';

interface BrandLogoProps {
  variant?: 'client' | 'ops';
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ variant = 'client', inverted = false, size = 'md' }: BrandLogoProps) {
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg md:text-xl';
  const arcWidth = size === 'lg' ? 68 : size === 'sm' ? 46 : 54;

  return (
    <span className={`inline-flex flex-col leading-none select-none ${textSize} font-extrabold tracking-tight`}>
      <svg
        width={arcWidth}
        height="8"
        viewBox="0 0 64 9"
        fill="none"
        aria-hidden="true"
        className="mb-0.5 ml-0.5"
      >
        <path
          d="M2 7.5C15 2 34 1 62 5.5"
          stroke={BRAND_COLORS.accentCoral}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M20 7.5C30 4.5 44 4.5 56 7"
          stroke={BRAND_COLORS.accentCoral}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
      <span className="inline-flex items-baseline gap-1 whitespace-nowrap">
        <span className={inverted ? 'text-white' : 'text-navy-900 dark:text-white'}>Mekina</span>
        <span
          className={
            inverted
              ? 'text-coral-500'
              : 'text-action-500 dark:text-action-300'
          }
        >
          {variant === 'ops' ? 'Ops' : 'Plus'}
        </span>
      </span>
    </span>
  );
}

const MAKE_MONOGRAMS: Record<string, { code: string; accent: string }> = {
  Toyota: { code: 'T', accent: BRAND_COLORS.trustDanger },
  BYD: { code: 'BYD', accent: BRAND_COLORS.indigoDeep },
  Volkswagen: { code: 'VW', accent: BRAND_COLORS.trustInfo },
  Hyundai: { code: 'H', accent: BRAND_COLORS.indigoPrimary },
  Suzuki: { code: 'S', accent: BRAND_COLORS.trustDanger },
  Isuzu: { code: 'ISZ', accent: BRAND_COLORS.trustDanger },
  Sinotruk: { code: 'SNT', accent: BRAND_COLORS.indigoPrimary },
  Bajaj: { code: 'BJ', accent: BRAND_COLORS.trustInfo },
  Mitsubishi: { code: 'MIT', accent: BRAND_COLORS.trustDanger },
  Kia: { code: 'KIA', accent: BRAND_COLORS.inkPrimary },
};

export function MakeCircleButton({
  name,
  active = false,
  onClick,
}: {
  name: string;
  active?: boolean;
  onClick: () => void;
}) {
  const meta = MAKE_MONOGRAMS[name] ?? {
    code: name.slice(0, 3).toUpperCase(),
    accent: BRAND_COLORS.indigoPrimary,
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-center gap-1.5 shrink-0 cursor-pointer focus:outline-none"
    >
      <span
        className={`w-12 h-12 sm:w-13 sm:h-13 rounded-full flex items-center justify-center border transition-all shadow-xs ${
          active
            ? 'bg-action-500 dark:bg-action-400 border-action-500 dark:border-action-400 text-white shadow-sm'
            : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-700 group-hover:border-action-500 dark:group-hover:border-action-300'
        }`}
      >
        <span
          className="text-[11px] font-extrabold tracking-tight tabular-nums"
          style={active ? undefined : { color: meta.accent }}
        >
          <span className={active ? 'text-white' : 'dark:text-slate-100'}>{meta.code}</span>
        </span>
      </span>
      <span
        className={`text-[11px] font-semibold whitespace-nowrap ${
          active
            ? 'text-action-500 dark:text-action-300'
            : 'text-slate-600 dark:text-slate-400 group-hover:text-navy-900 dark:group-hover:text-white'
        }`}
      >
        {name}
      </span>
    </button>
  );
}
