import type { AppSettings, ScanItem } from '../types/scan';

const HISTORY_STORAGE_KEY = 'qr_quick_scan_history_v1';
const SETTINGS_STORAGE_KEY = 'qr_quick_scan_settings_v1';

export const DEFAULT_SEED_SCANS: ScanItem[] = [
  {
    id: 'seed-hamiflab',
    title: 'hamiflab.dev',
    timestamp: 'Dec 3, 2026 · 07:14 AM',
    createdAt: new Date('2026-12-03T07:14:00').getTime(),
    type: 'HTTPS',
    payload: 'https://hamiflab.dev/qr-quick-scan',
    isUrl: true,
  },
  {
    id: 'seed-android',
    title: 'developer.android.com',
    timestamp: 'Dec 2, 2026 · 04:42 PM',
    createdAt: new Date('2026-12-02T16:42:00').getTime(),
    type: 'HTTPS',
    payload: 'https://developer.android.com/camerax',
    isUrl: true,
  },
  {
    id: 'seed-wifi',
    title: 'Conference Wi-Fi Passcode',
    timestamp: 'Dec 1, 2026 · 11:05 AM',
    createdAt: new Date('2026-12-01T11:05:00').getTime(),
    type: 'Text',
    payload: 'EVENT-GUEST-2026-ACCESS',
    isUrl: false,
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  autoSave: true,
  soundEnabled: true,
  hapticsEnabled: true,
  preventDuplicates: true,
};

export function loadScans(): ScanItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(DEFAULT_SEED_SCANS));
      return DEFAULT_SEED_SCANS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return DEFAULT_SEED_SCANS;
  } catch {
    return DEFAULT_SEED_SCANS;
  }
}

export function saveScans(scans: ScanItem[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(scans));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportScansAsJson(scans: ScanItem[]): void {
  triggerDownload(
    `qr-scan-history-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(scans, null, 2),
    'application/json'
  );
}

export function exportScansAsCsv(scans: ScanItem[]): void {
  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const header = ['Title', 'Type', 'Timestamp', 'Payload'];
  const rows = scans.map((s) =>
    [s.title, s.type, s.timestamp, s.payload].map(escapeCsv).join(',')
  );
  triggerDownload(
    `qr-scan-history-${new Date().toISOString().slice(0, 10)}.csv`,
    [header.join(','), ...rows].join('\n'),
    'text/csv;charset=utf-8;'
  );
}
