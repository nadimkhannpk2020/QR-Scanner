export type ScanType = 'HTTPS' | 'HTTP' | 'Wi-Fi' | 'Email' | 'Phone' | 'Text';

export interface ScanItem {
  id: string;
  title: string;
  timestamp: string;
  createdAt: number;
  type: ScanType;
  payload: string;
  isUrl: boolean;
}

export type AppTab = 'scanner' | 'history' | 'settings' | 'about';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface AppSettings {
  theme: ThemePreference;
  autoSave: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  preventDuplicates: boolean;
}
