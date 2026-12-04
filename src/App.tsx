import { useCallback, useEffect, useState } from 'react';
import { AboutView } from './components/AboutView';
import { AppLogo, BRAND_INFO } from './components/AppLogo';
import { HistoryView } from './components/HistoryView';
import { QrCodeModal } from './components/QrCodeModal';
import { ScannerView } from './components/ScannerView';
import { ScanResultView } from './components/ScanResultView';
import { SettingsView } from './components/SettingsView';
import { SplashScreen } from './components/SplashScreen';
import type { AppSettings, AppTab, ScanItem } from './types/scan';
import { parseQrPayload } from './utils/scanParser';
import {
  DEFAULT_SEED_SCANS,
  loadScans,
  loadSettings,
  saveScans,
  saveSettings,
} from './utils/storage';

const NAV_ITEMS: { id: AppTab; label: string; icon: string }[] = [
  { id: 'scanner', label: 'Scanner', icon: 'qr_code_scanner' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'about', label: 'About', icon: 'info' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('scanner');
  const [showSplash, setShowSplash] = useState(true);
  const [scans, setScans] = useState<ScanItem[]>(() => loadScans());
  const [clearedBackup, setClearedBackup] = useState<ScanItem[] | null>(null);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeResult, setActiveResult] = useState<{
    item: ScanItem;
    saved: boolean;
    source: 'Scanner' | 'History';
  } | null>(null);

  const [qrModalState, setQrModalState] = useState<{
    isOpen: boolean;
    mode: 'preview' | 'create';
    title?: string;
    payload?: string;
  }>({
    isOpen: false,
    mode: 'create',
  });

  // Sync scans to localStorage
  useEffect(() => {
    saveScans(scans);
  }, [scans]);

  // Sync settings to localStorage
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Apply Light / Dark / System theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldUseDark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      root.classList.toggle('dark', shouldUseDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Keep page title synced with active view
  useEffect(() => {
    const prefix = activeResult
      ? 'Scan Result'
      : activeTab === 'history'
        ? 'Scan History'
        : activeTab === 'scanner'
          ? 'Scanner'
          : activeTab === 'about'
            ? 'About'
            : 'Settings';
    document.title = `${prefix} — ${BRAND_INFO.appName}`;
  }, [activeTab, activeResult]);

  const navigateTab = useCallback((tab: AppTab) => {
    setActiveResult(null);
    setActiveTab(tab);
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleScanDetected = useCallback(
    (rawPayload: string, customTitle?: string, forceSave?: boolean) => {
      const parsed = parseQrPayload(rawPayload, customTitle);
      const newItem: ScanItem = {
        ...parsed,
        id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };

      const shouldSave = forceSave ?? settings.autoSave;
      if (shouldSave) {
        setClearedBackup(null);
        setScans((prev) => [newItem, ...prev]);
      }

      return {
        item: newItem,
        saved: shouldSave,
        duplicateSkipped: false,
      };
    },
    [settings.autoSave]
  );

  const handleDeleteScan = useCallback((id: string) => {
    setScans((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearAll = useCallback(() => {
    setScans((prev) => {
      if (prev.length > 0) {
        setClearedBackup(prev);
      }
      return [];
    });
  }, []);

  const handleUndoClear = useCallback(() => {
    if (!clearedBackup) return;
    setScans(clearedBackup);
    setClearedBackup(null);
  }, [clearedBackup]);

  const handleRestoreSamples = useCallback(() => {
    setClearedBackup(null);
    setScans((prev) => {
      const existingPayloads = new Set(prev.map((s) => s.payload));
      const missingSeeds = DEFAULT_SEED_SCANS.filter(
        (seed) => !existingPayloads.has(seed.payload)
      );
      return [...missingSeeds, ...prev];
    });
    setActiveTab('history');
  }, []);

  const handleToggleQuickTheme = () => {
    const isDarkNow = document.documentElement.classList.contains('dark');
    handleUpdateSettings({ theme: isDarkNow ? 'light' : 'dark' });
  };

  return (
    <div className="min-h-screen w-full bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col md:flex-row">
      {/* Desktop / Tablet Sidebar Navigation */}
      <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col justify-between bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg sticky top-0 h-screen">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center gap-gutter-md px-gutter-sm pt-gutter-xs">
            <AppLogo size={42} variant="launcher" className="shrink-0 drop-shadow-xs" />
            <div className="min-w-0">
              <p className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                {BRAND_INFO.appName}
              </p>
              <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {BRAND_INFO.packageName}
              </p>
            </div>
          </div>

          <nav aria-label="Primary Navigation" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active && !activeResult ? 'page' : undefined}
                  onClick={() => navigateTab(item.id)}
                  className={`w-full flex items-center justify-between gap-gutter-md px-gutter-md py-3 min-h-[44px] rounded-full font-label text-label-lg transition-colors whitespace-nowrap shrink-0 ${
                    active && !activeResult
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-gutter-md">
                    <span
                      className={`material-symbols-outlined text-headline-md ${
                        active ? 'material-symbols-filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'history' && scans.length > 0 && (
                    <span className="font-mono text-mono-sm tabular-nums opacity-80">
                      {scans.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() =>
                setQrModalState({
                  isOpen: true,
                  mode: 'create',
                })
              }
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Create QR Code</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            On-device storage
          </span>
          <button
            type="button"
            onClick={handleToggleQuickTheme}
            aria-label="Toggle light or dark theme"
            title="Switch light/dark theme"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              contrast
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col justify-between min-h-screen">
        <main className="flex-1 flex flex-col min-h-0">
          {activeResult ? (
            <ScanResultView
              item={activeResult.item}
              isSaved={activeResult.saved}
              sourceLabel={activeResult.source}
              onBack={() => {
                const targetTab = activeResult.source === 'History' ? 'history' : 'scanner';
                setActiveResult(null);
                setActiveTab(targetTab);
              }}
              onScanAnother={() => {
                setActiveResult(null);
                setActiveTab('scanner');
              }}
              onSaveToHistory={() => {
                if (activeResult.saved) return;
                const outcome = handleScanDetected(
                  activeResult.item.payload,
                  activeResult.item.title,
                  true
                );
                setActiveResult({
                  item: outcome.item,
                  saved: true,
                  source: activeResult.source,
                });
              }}
              onPreviewQr={(item) =>
                setQrModalState({
                  isOpen: true,
                  mode: 'preview',
                  title: item.title,
                  payload: item.payload,
                })
              }
              onDelete={
                activeResult.saved
                  ? (id) => {
                      handleDeleteScan(id);
                      setActiveResult(null);
                      setActiveTab('history');
                    }
                  : undefined
              }
            />
          ) : (
            <>
              {activeTab === 'history' && (
                <HistoryView
                  scans={scans}
                  onDeleteScan={handleDeleteScan}
                  onClearAll={handleClearAll}
                  onUndoClear={handleUndoClear}
                  canUndoClear={Boolean(clearedBackup && scans.length === 0)}
                  onOpenScanner={() => navigateTab('scanner')}
                  onPreviewQr={(item) =>
                    setQrModalState({
                      isOpen: true,
                      mode: 'preview',
                      title: item.title,
                      payload: item.payload,
                    })
                  }
                  onInspectScan={(item) =>
                    setActiveResult({ item, saved: true, source: 'History' })
                  }
                />
              )}

              {activeTab === 'scanner' && (
                <ScannerView
                  settings={settings}
                  onScanDetected={handleScanDetected}
                  onOpenCreateQr={() =>
                    setQrModalState({
                      isOpen: true,
                      mode: 'create',
                    })
                  }
                  onOpenHistory={() => navigateTab('history')}
                  onOpenResult={(item, saved) =>
                    setActiveResult({ item, saved, source: 'Scanner' })
                  }
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  settings={settings}
                  scans={scans}
                  onUpdateSettings={handleUpdateSettings}
                  onRestoreSamples={handleRestoreSamples}
                  onClearAll={handleClearAll}
                  onOpenAbout={() => navigateTab('about')}
                />
              )}

              {activeTab === 'about' && (
                <AboutView
                  onReplaySplash={() => setShowSplash(true)}
                  onOpenLiveScanner={() => navigateTab('scanner')}
                  onOpenLiveResult={() => {
                    const sample = scans[0] ?? DEFAULT_SEED_SCANS[0];
                    setActiveResult({
                      item: sample,
                      saved: Boolean(scans[0]),
                      source: 'Scanner',
                    });
                  }}
                />
              )}
            </>
          )}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="md:hidden sticky bottom-0 z-30 px-gutter-sm py-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant"
        >
          <ul className="grid grid-cols-4 gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id && !activeResult;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => navigateTab(item.id)}
                    className={`w-full flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs min-h-[48px] rounded-md transition-colors ${
                      active
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-headline-md ${
                        active ? 'material-symbols-filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-label text-label-md whitespace-nowrap shrink-0">
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Branded Launch Splash Screen */}
      <SplashScreen visible={showSplash} onDismiss={() => setShowSplash(false)} />

      {/* QR Code Preview / Create Modal */}
      <QrCodeModal
        isOpen={qrModalState.isOpen}
        mode={qrModalState.mode}
        initialTitle={qrModalState.title}
        initialPayload={qrModalState.payload}
        onClose={() => setQrModalState((prev) => ({ ...prev, isOpen: false }))}
        onSaveCreated={(payload, title) => {
          handleScanDetected(payload, title, true);
          setActiveTab('history');
        }}
      />
    </div>
  );
}
