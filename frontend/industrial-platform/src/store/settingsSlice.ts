import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type ThemeId =
  | 'dark-industrial' | 'dark-carbon' | 'night-blue' | 'dark-emerald' | 'slate-pro'
  | 'dark-violet' | 'dark-amber'
  | 'light-clean' | 'light-warm';
export type AccentId = 'blue' | 'indigo' | 'purple' | 'emerald' | 'orange' | 'rose' | 'cyan';
export type FontSize = 'sm' | 'md' | 'lg';

export interface Settings {
  theme: ThemeId;
  accent: AccentId;
  fontSize: FontSize;
  compactMode: boolean;
  animationsEnabled: boolean;
  oeeWarningThreshold: number;
  oeeCriticalThreshold: number;
  tempWarningThreshold: number;
  tempCriticalThreshold: number;
  toastDuration: number;
  alertSoundEnabled: boolean;
  autoRefreshInterval: number; // seconds; 0 = disabled
  factoryName: string;
  factoryLocation: string;
}

export const defaultSettings: Settings = {
  theme: 'dark-industrial',
  accent: 'blue',
  fontSize: 'md',
  compactMode: false,
  animationsEnabled: true,
  oeeWarningThreshold: 65,
  oeeCriticalThreshold: 50,
  tempWarningThreshold: 70,
  tempCriticalThreshold: 80,
  toastDuration: 6000,
  alertSoundEnabled: false,
  autoRefreshInterval: 30,
  factoryName: 'My Factory',
  factoryLocation: '',
};

const STORAGE_KEY = 'mes-settings-v1';

function load(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultSettings, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return defaultSettings;
}

const settingsSlice = createSlice({
  name: 'settings',
  initialState: load(),
  reducers: {
    updateSettings(state, action: PayloadAction<Partial<Settings>>) {
      Object.assign(state, action.payload);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    resetDefaults() {
      localStorage.removeItem(STORAGE_KEY);
      return { ...defaultSettings };
    },
  },
});

export const { updateSettings, resetDefaults } = settingsSlice.actions;
export default settingsSlice.reducer;
