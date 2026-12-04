import { ADMOB_CONFIG, type AdPlacement } from '../config/admobConfig';

interface AdMobBannerProps {
  placement: AdPlacement;
  className?: string;
}

const PLACEMENT_COPY: Record<
  AdPlacement,
  { headline: string; subline: string; cta: string }
> = {
  scannerScreen: {
    headline: 'Google AdMob Test Banner',
    subline: 'Anchored Adaptive Banner · Scanner Screen Placement',
    cta: 'Test Ad',
  },
  resultScreen: {
    headline: 'Google AdMob Test Banner',
    subline: 'Anchored Adaptive Banner · Scan Result Screen Placement',
    cta: 'Test Ad',
  },
};

/**
 * Policy-safe, responsive anchored banner container mirroring Google Mobile Ads SDK
 * Anchored Adaptive Banner (50–60dp height) pinned cleanly at the bottom of a screen.
 * Always separated from interactive content above with a clear hairline divider and spacing.
 */
export function AdMobBanner({ placement, className = '' }: AdMobBannerProps) {
  const adUnitId = ADMOB_CONFIG.bannerAdUnitIds[placement];
  const copy = PLACEMENT_COPY[placement];

  return (
    <aside
      aria-label={`Advertisement (${placement === 'scannerScreen' ? 'Scanner Screen' : 'Scan Result Screen'} Test Banner)`}
      data-ad-placement={placement}
      data-ad-unit-id={adUnitId}
      data-ad-test-mode={ADMOB_CONFIG.isTestMode ? 'true' : 'false'}
      className={`w-full shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2 ${className}`}
    >
      <div className="max-w-[728px] mx-auto min-h-[54px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Official-style AdMob Test Ad Disclosure */}
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[10px] leading-tight tracking-wide shrink-0">
            Ad
          </span>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-title text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                {copy.headline}
              </span>
              <span className="hidden sm:inline font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {adUnitId}
              </span>
            </div>
            <span className="font-body text-[11px] leading-tight text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              <span className="sm:hidden font-mono">{adUnitId}</span>
              <span className="hidden sm:inline">{copy.subline}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary border border-light-primary/40 dark:border-dark-primary/40 rounded-sm px-2 py-0.5 whitespace-nowrap">
            {copy.cta}
          </span>
        </div>
      </div>
    </aside>
  );
}
