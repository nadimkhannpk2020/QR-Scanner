import { useId } from 'react';

export const BRAND_INFO = {
  appName: 'QR Scanner – Quick Scan',
  shortName: 'Quick Scan',
  packageName: 'com.qrscanner.hamiflab',
  developerCredit: 'Created & Developed by Hamiflab',
  version: '1.0.0',
  palette: {
    emeraldLight: '#00873A',
    emeraldPrimary: '#006B2C',
    emeraldDeep: '#004E1F',
    beamBright: '#62DF7D',
    beamCore: '#D8FFE2',
    surfaceWhite: '#FFFFFF',
    qrBlack: '#0F1710',
  },
} as const;

export const QR_DATA_MODULES: ReadonlyArray<readonly [number, number]> = [
  // Timing & center modules (col, row in 11x11 grid)
  [5, 1],
  [5, 3],
  [5, 5],
  [5, 8],
  [5, 10],
  [1, 5],
  [3, 5],
  [7, 5],
  [9, 5],
  // Bottom-right data cluster
  [6, 6],
  [7, 6],
  [9, 6],
  [10, 6],
  [6, 7],
  [8, 7],
  [10, 7],
  [7, 8],
  [8, 8],
  [9, 8],
  [6, 9],
  [9, 9],
  [10, 9],
  [6, 10],
  [7, 10],
  [10, 10],
];

export type AppLogoVariant =
  | 'launcher'
  | 'square'
  | 'foreground'
  | 'background'
  | 'notification';

interface AppLogoProps {
  size?: number;
  variant?: AppLogoVariant;
  className?: string;
  decorative?: boolean;
}

export function AppLogo({
  size = 48,
  variant = 'launcher',
  className = '',
  decorative = false,
}: AppLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `qr-bg-${uid}`;
  const highlightId = `qr-hl-${uid}`;
  const beamGradId = `qr-beam-${uid}`;
  const glowGradId = `qr-glow-${uid}`;
  const clipId = `qr-clip-${uid}`;

  const renderFinder = (originX: number, originY: number, fillDark: string, fillLight: string) => (
    <g key={`${originX}-${originY}`}>
      <rect x={originX} y={originY} width="80" height="80" rx="10" fill={fillDark} />
      <rect x={originX + 16} y={originY + 16} width="48" height="48" rx="5" fill={fillLight} />
      <rect x={originX + 32} y={originY + 32} width="16" height="16" rx="2.5" fill={fillDark} />
    </g>
  );

  const renderScannerEmblem = (scale = 1) => {
    const offset = (512 * (1 - scale)) / 2;
    return (
      <g transform={`translate(${offset} ${offset}) scale(${scale})`}>
        {/* Prominent White QR Scanning Frame (4 crisp corner brackets) */}
        <g
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Top-Left */}
          <path d="M 96 170 L 96 124 Q 96 96 124 96 L 170 96" />
          {/* Top-Right */}
          <path d="M 342 96 L 388 96 Q 416 96 416 124 L 416 170" />
          {/* Bottom-Left */}
          <path d="M 96 342 L 96 388 Q 96 416 124 416 L 170 416" />
          {/* Bottom-Right */}
          <path d="M 342 416 L 388 416 Q 416 416 416 388 L 416 342" />
        </g>

        {/* High-Contrast Black & White Center QR Code Card */}
        <rect
          x="144"
          y="144"
          width="224"
          height="224"
          rx="22"
          fill="#FFFFFF"
        />

        {/* Three Standard Corner Finder Patterns */}
        {renderFinder(168, 168, '#0F1710', '#FFFFFF')}
        {renderFinder(264, 168, '#0F1710', '#FFFFFF')}
        {renderFinder(168, 264, '#0F1710', '#FFFFFF')}

        {/* Balanced QR Data Modules */}
        <g fill="#0F1710">
          {QR_DATA_MODULES.map(([col, row]) => (
            <rect
              key={`${col}-${row}`}
              x={168 + col * 16}
              y={168 + row * 16}
              width="16"
              height="16"
              rx="2.5"
            />
          ))}
        </g>

        {/* Subtle Luminous Emerald Green Scanning Beam */}
        <rect
          x="114"
          y="236"
          width="284"
          height="40"
          rx="20"
          fill={`url(#${glowGradId})`}
        />
        <rect
          x="114"
          y="250"
          width="284"
          height="12"
          rx="6"
          fill={`url(#${beamGradId})`}
        />
        <rect
          x="128"
          y="254"
          width="256"
          height="4"
          rx="2"
          fill="#D8FFE2"
          fillOpacity="0.85"
        />
      </g>
    );
  };

  if (variant === 'notification') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden={decorative || undefined}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : `${BRAND_INFO.appName} notification icon`}
      >
        {/* Pure Monochrome White Silhouette for Android Status Bar */}
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M 14 31 L 14 20 Q 14 14 20 14 L 31 14" />
          <path d="M 65 14 L 76 14 Q 82 14 82 20 L 82 31" />
          <path d="M 14 65 L 14 76 Q 14 82 20 82 L 31 82" />
          <path d="M 65 82 L 76 82 Q 82 82 82 76 L 82 65" />
        </g>
        <rect x="25" y="25" width="16" height="16" rx="2.5" stroke="currentColor" strokeWidth="4" />
        <rect x="55" y="25" width="16" height="16" rx="2.5" stroke="currentColor" strokeWidth="4" />
        <rect x="25" y="55" width="16" height="16" rx="2.5" stroke="currentColor" strokeWidth="4" />
        <rect x="55" y="55" width="7" height="7" rx="1.2" fill="currentColor" />
        <rect x="65" y="55" width="7" height="7" rx="1.2" fill="currentColor" />
        <rect x="65" y="65" width="7" height="7" rx="1.2" fill="currentColor" />
        <rect x="20" y="45.5" width="56" height="5" rx="2.5" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : `${BRAND_INFO.appName} app logo`}
    >
      <defs>
        <linearGradient id={bgGradId} x1="48" y1="32" x2="464" y2="480" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#008C3C" />
          <stop offset="52%" stopColor="#006B2C" />
          <stop offset="100%" stopColor="#004C1E" />
        </linearGradient>

        <radialGradient id={highlightId} cx="256" cy="112" r="280" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#006B2C" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={beamGradId} x1="114" y1="256" x2="398" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16A34A" stopOpacity="0.88" />
          <stop offset="22%" stopColor="#22C55E" />
          <stop offset="50%" stopColor="#62DF7D" />
          <stop offset="78%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#16A34A" stopOpacity="0.88" />
        </linearGradient>

        <linearGradient id={glowGradId} x1="256" y1="236" x2="256" y2="276" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22C55E" stopOpacity="0" />
          <stop offset="50%" stopColor="#22C55E" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
        </linearGradient>

        <clipPath id={clipId}>
          {variant === 'launcher' ? (
            <rect x="0" y="0" width="512" height="512" rx="112" />
          ) : (
            <rect x="0" y="0" width="512" height="512" rx="0" />
          )}
        </clipPath>
      </defs>

      <g clipPath={variant === 'foreground' ? undefined : `url(#${clipId})`}>
        {variant !== 'foreground' && (
          <>
            <rect x="0" y="0" width="512" height="512" fill={`url(#${bgGradId})`} />
            <rect x="0" y="0" width="512" height="512" fill={`url(#${highlightId})`} />
          </>
        )}

        {variant === 'foreground' && renderScannerEmblem(0.72)}
        {(variant === 'launcher' || variant === 'square') && renderScannerEmblem(1)}
      </g>
    </svg>
  );
}
