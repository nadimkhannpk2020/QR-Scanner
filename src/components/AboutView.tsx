import { useEffect, useRef, useState } from 'react';
import { AppLogo, BRAND_INFO } from './AppLogo';
import {
  downloadAdaptiveBackgroundPng,
  downloadAdaptiveForegroundPng,
  downloadAndroidAdaptiveXml,
  downloadFeatureGraphic1024x500,
  downloadNotificationIconPng,
  downloadPlayStoreIcon512,
  downloadSplashLogoPng,
  renderFeatureGraphicToCanvas,
} from '../utils/brandAssetExport';
import { copyTextToClipboard } from '../utils/scanParser';

interface AboutViewProps {
  onReplaySplash: () => void;
}

const BRAND_SWATCHES = [
  { name: 'Emerald Primary', hex: '#006B2C', role: 'Launcher backdrop & primary CTA', darkText: false },
  { name: 'Emerald Highlight', hex: '#00873A', role: 'Gradient highlight & container', darkText: false },
  { name: 'Scan Beam Green', hex: '#62DF7D', role: 'Luminous scanner beam & dark accent', darkText: true },
  { name: 'Pure White', hex: '#FFFFFF', role: 'Scanning frame & QR backing tile', darkText: true },
  { name: 'QR Obsidian', hex: '#0F1710', role: 'High-contrast QR finder & modules', darkText: false },
] as const;

export function AboutView({ onReplaySplash }: AboutViewProps) {
  const featureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedPkg, setCopiedPkg] = useState(false);

  useEffect(() => {
    const drawBanner = () => {
      if (featureCanvasRef.current) {
        renderFeatureGraphicToCanvas(featureCanvasRef.current);
      }
    };
    drawBanner();
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(drawBanner);
    }
  }, []);

  const handleCopyHex = async (hex: string) => {
    const ok = await copyTextToClipboard(hex);
    if (ok) {
      setCopiedHex(hex);
      setTimeout(() => {
        setCopiedHex((curr) => (curr === hex ? null : curr));
      }, 1300);
    }
  };

  const handleCopyPackage = async () => {
    const ok = await copyTextToClipboard(BRAND_INFO.packageName);
    if (ok) {
      setCopiedPkg(true);
      setTimeout(() => setCopiedPkg(false), 1300);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Top App Header */}
      <header className="sticky top-0 z-20 px-gutter-lg lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-col min-w-0">
          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
            About &amp; Brand Assets
          </h1>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            App identity, adaptive icons, and Google Play Store kit
          </span>
        </div>

        <button
          type="button"
          onClick={onReplaySplash}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            play_circle
          </span>
          <span>Preview Splash</span>
        </button>
      </header>

      <div className="flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-lg">
        <div className="max-w-5xl flex flex-col gap-gutter-lg">
          {/* Official App Identity Card */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-lg">
              <div className="shrink-0 self-start sm:self-auto rounded-[22px] shadow-md shadow-black/15">
                <AppLogo size={96} variant="launcher" />
              </div>

              <div className="flex flex-col gap-1.5 min-w-0">
                <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  {BRAND_INFO.appName}
                </h2>
                <p className="font-title text-title-md text-light-primary dark:text-dark-primary">
                  {BRAND_INFO.developerCredit}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <button
                    type="button"
                    onClick={() => void handleCopyPackage()}
                    className="font-mono text-mono-sm hover:text-light-primary dark:hover:text-dark-primary transition-colors inline-flex items-center gap-1"
                    title="Copy Android package name"
                  >
                    <span>{BRAND_INFO.packageName}</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {copiedPkg ? 'check' : 'content_copy'}
                    </span>
                  </button>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Version {BRAND_INFO.version}</span>
                  <span aria-hidden="true">·</span>
                  <span>Local-first on-device scanning</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={downloadPlayStoreIcon512}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Download 512×512 PNG</span>
              </button>
            </div>
          </section>

          {/* Adaptive Launcher Masks & Small-Size Legibility */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <div className="lg:col-span-7 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-lg">
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Android Adaptive Icons
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Safe-zone calibrated foreground and emerald gradient background across OEM launcher masks
                </p>
              </div>

              {/* 4 Android Adaptive Shape Previews */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
                {[
                  { label: 'Rounded Square', shapeClass: 'rounded-[22%]' },
                  { label: 'Circle', shapeClass: 'rounded-full' },
                  { label: 'Squircle', shapeClass: 'rounded-[32%]' },
                  { label: 'Teardrop', shapeClass: 'rounded-full rounded-br-[14%]' },
                ].map((mask) => (
                  <div
                    key={mask.label}
                    className="flex flex-col items-center gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <div
                      className={`relative w-16 h-16 overflow-hidden shadow-sm ${mask.shapeClass}`}
                    >
                      <AppLogo
                        size={64}
                        variant="background"
                        decorative
                        className="absolute inset-0 w-full h-full"
                      />
                      <AppLogo
                        size={64}
                        variant="foreground"
                        decorative
                        className="relative w-full h-full"
                      />
                    </div>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
                      {mask.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Export Controls for Adaptive & Android XML */}
              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={downloadAdaptiveForegroundPng}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    layers
                  </span>
                  <span>Foreground PNG</span>
                </button>

                <button
                  type="button"
                  onClick={downloadAdaptiveBackgroundPng}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    wallpaper
                  </span>
                  <span>Background PNG</span>
                </button>

                <button
                  type="button"
                  onClick={downloadAndroidAdaptiveXml}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    code
                  </span>
                  <span>ic_launcher.xml</span>
                </button>
              </div>
            </div>

            {/* Notification Icon, Splash Asset & Small Size Check */}
            <div className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-lg">
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  System &amp; Small-Size Assets
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Monochrome notification silhouette and high-contrast small-size verification
                </p>
              </div>

              {/* Small size legibility check */}
              <div className="flex items-end justify-around gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                {[24, 36, 48, 64].map((px) => (
                  <div key={px} className="flex flex-col items-center gap-1.5">
                    <AppLogo size={px} variant="launcher" decorative />
                    <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {px}px
                    </span>
                  </div>
                ))}
              </div>

              {/* Android Status Bar Notification Preview */}
              <div className="flex items-center justify-between gap-gutter-md px-gutter-md py-3 rounded-md bg-[#111712] text-white">
                <div className="flex items-center gap-2.5 min-w-0">
                  <AppLogo size={24} variant="notification" className="text-white shrink-0" />
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-white truncate">
                      QR Scanner – Quick Scan
                    </p>
                    <p className="font-body text-body-sm text-white/70 truncate">
                      Monochrome status bar icon (24dp)
                    </p>
                  </div>
                </div>
                <span className="font-mono text-label-sm text-white/60 tabular-nums shrink-0">
                  96×96
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={downloadNotificationIconPng}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    notifications
                  </span>
                  <span>Notification PNG</span>
                </button>

                <button
                  type="button"
                  onClick={downloadSplashLogoPng}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    fit_screen
                  </span>
                  <span>Splash Logo PNG</span>
                </button>
              </div>
            </div>
          </section>

          {/* Google Play Store Feature Graphic (1024 x 500) */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Google Play Store Feature Graphic
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  1024 × 500 px export-ready promotional banner
                </p>
              </div>

              <button
                type="button"
                onClick={downloadFeatureGraphic1024x500}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  download
                </span>
                <span>Download 1024×500 PNG</span>
              </button>
            </div>

            <div className="w-full overflow-hidden rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-primary">
              <canvas
                ref={featureCanvasRef}
                aria-label="Google Play Store 1024 by 500 feature graphic preview for QR Scanner – Quick Scan"
                className="block w-full h-auto"
              />
            </div>
          </section>

          {/* Brand Color System */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Brand Palette
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Consistent emerald green, white, and black palette used across icon, splash, and UI
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm">
              {BRAND_SWATCHES.map((swatch) => {
                const isCopied = copiedHex === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => void handleCopyHex(swatch.hex)}
                    className="group flex flex-col text-left rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  >
                    <div
                      className="h-16 w-full flex items-end justify-between p-2.5"
                      style={{ backgroundColor: swatch.hex }}
                    >
                      <span
                        className={`font-mono text-mono-sm font-medium ${
                          swatch.darkText ? 'text-[#0F1710]' : 'text-white'
                        }`}
                      >
                        {isCopied ? 'Copied' : swatch.hex}
                      </span>
                    </div>
                    <div className="p-2.5 flex flex-col gap-0.5">
                      <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                        {swatch.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {swatch.role}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
