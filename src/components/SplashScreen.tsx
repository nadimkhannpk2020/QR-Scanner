import { useEffect, useState } from 'react';
import { AppLogo, BRAND_INFO } from './AppLogo';

interface SplashScreenProps {
  visible: boolean;
  onDismiss: () => void;
}

export function SplashScreen({ visible, onDismiss }: SplashScreenProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) {
      setFading(false);
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, 1050);

    const doneTimer = window.setTimeout(() => {
      onDismiss();
    }, 1350);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, onDismiss]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Launching ${BRAND_INFO.appName}`}
      onClick={onDismiss}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-12 bg-light-primary text-light-on-primary transition-opacity duration-300 ease-out cursor-pointer select-none ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="h-6" aria-hidden="true" />

      <div className="flex flex-col items-center text-center gap-5">
        <div className="rounded-[28px] shadow-2xl shadow-black/30 ring-1 ring-white/20">
          <AppLogo size={112} variant="launcher" />
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <h1 className="font-headline text-display-lg-mobile sm:text-display-lg tracking-tight text-white">
            {BRAND_INFO.appName}
          </h1>
          <p className="font-mono text-mono-sm text-white/75 tracking-wide">
            {BRAND_INFO.packageName}
          </p>
        </div>
      </div>

      <footer className="flex flex-col items-center gap-1 text-center">
        <p className="font-label text-label-lg text-white/95">
          {BRAND_INFO.developerCredit}
        </p>
        <p className="font-body text-body-sm text-white/65">
          Tap anywhere to continue
        </p>
      </footer>
    </div>
  );
}
