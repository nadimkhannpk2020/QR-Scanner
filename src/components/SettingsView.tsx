import type { AppSettings, ScanItem, ThemePreference } from '../types/scan';
import { exportScansAsCsv, exportScansAsJson } from '../utils/storage';
import { AppLogo, BRAND_INFO } from './AppLogo';

interface SettingsViewProps {
  settings: AppSettings;
  scans: ScanItem[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRestoreSamples: () => void;
  onClearAll: () => void;
  onOpenAbout: () => void;
}

interface SettingToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function SettingToggleRow({
  title,
  description,
  checked,
  onToggle,
}: SettingToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-gutter-md py-gutter-md">
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          {title}
        </span>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {description}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onToggle}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
          checked
            ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary'
            : 'bg-light-surface-container-high dark:bg-dark-surface-container-highest border-light-outline dark:border-dark-outline'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full transition-transform duration-state-change ease-state-change ${
            checked
              ? 'translate-x-6 bg-light-on-primary dark:bg-dark-on-primary'
              : 'translate-x-1 bg-light-outline dark:bg-dark-outline'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsView({
  settings,
  scans,
  onUpdateSettings,
  onRestoreSamples,
  onClearAll,
  onOpenAbout,
}: SettingsViewProps) {
  const themeOptions: { id: ThemePreference; label: string; icon: string }[] = [
    { id: 'system', label: 'System', icon: 'brightness_auto' },
    { id: 'light', label: 'Light', icon: 'light_mode' },
    { id: 'dark', label: 'Dark', icon: 'dark_mode' },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Top App Header */}
      <header className="sticky top-0 z-20 px-gutter-lg lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-col min-w-0">
          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
            Settings
          </h1>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Scanner preferences, appearance, and device storage
          </span>
        </div>
      </header>

      <div className="flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-lg">
        <div className="max-w-3xl flex flex-col gap-gutter-lg">
          {/* Appearance Section */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Appearance
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Choose light, dark, or match your device theme
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Theme preference"
              className="grid grid-cols-3 gap-gutter-sm p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"
            >
              {themeOptions.map((option) => {
                const active = settings.theme === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onUpdateSettings({ theme: option.id })}
                    className={`inline-flex items-center justify-center gap-gutter-xs py-2.5 px-gutter-sm min-h-[40px] rounded-md font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      {option.icon}
                    </span>
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Scanning Behavior Section */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-sm flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            <SettingToggleRow
              title="Auto-save scans to history"
              description="Automatically record every decoded QR code on this device"
              checked={settings.autoSave}
              onToggle={() => onUpdateSettings({ autoSave: !settings.autoSave })}
            />
            <SettingToggleRow
              title="Scan confirmation sound"
              description="Play a brief chime when a QR code is recognized"
              checked={settings.soundEnabled}
              onToggle={() =>
                onUpdateSettings({ soundEnabled: !settings.soundEnabled })
              }
            />
            <SettingToggleRow
              title="Haptic vibration"
              description="Vibrate briefly on supported mobile devices after scanning"
              checked={settings.hapticsEnabled}
              onToggle={() =>
                onUpdateSettings({ hapticsEnabled: !settings.hapticsEnabled })
              }
            />
            <SettingToggleRow
              title="Prevent duplicate scans"
              description="Ignore identical consecutive codes scanned within 5 seconds"
              checked={settings.preventDuplicates}
              onToggle={() =>
                onUpdateSettings({
                  preventDuplicates: !settings.preventDuplicates,
                })
              }
            />
          </section>

          {/* On-Device Storage & Export */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Data &amp; Storage
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {scans.length === 1
                    ? '1 scan stored locally in your browser'
                    : `${scans.length} scans stored locally in your browser`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                disabled={scans.length === 0}
                onClick={() => exportScansAsJson(scans)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  download
                </span>
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                disabled={scans.length === 0}
                onClick={() => exportScansAsCsv(scans)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  table_view
                </span>
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={onRestoreSamples}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  restart_alt
                </span>
                <span>Restore Sample Scans</span>
              </button>

              <button
                type="button"
                disabled={scans.length === 0}
                onClick={onClearAll}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-md hover:bg-light-error hover:text-light-on-error dark:hover:bg-dark-error dark:hover:text-dark-on-error transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  delete_sweep
                </span>
                <span>Clear All History</span>
              </button>
            </div>
          </section>

          {/* App Info & Brand Identity Link */}
          <section className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md min-w-0">
              <AppLogo size={46} variant="launcher" className="shrink-0" />
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                  {BRAND_INFO.appName}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {BRAND_INFO.developerCredit}
                </span>
                <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {BRAND_INFO.packageName}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAbout}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[40px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>About &amp; Assets</span>
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
