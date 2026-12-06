import { create } from 'zustand';
import { Language, ThemeId } from '@/types';
import { safeStorage } from '@/utils/safeStorage';
import type { UpdateCheckResult } from '@/services/gitHubUpdaterService';

export interface WinpeDriveInfo {
  drive: string;
  name: string;
  version: string;
}

interface AppState {
  lang: Language;
  setLang: (lang: Language) => void;
  themeId: ThemeId;
  setThemeId: (themeId: ThemeId) => void;
  isTooltipEnabled: boolean;
  setIsTooltipEnabled: (enabled: boolean) => void;
  targetDrive: string;
  setTargetDrive: (drive: string) => void;
  detectedDrives: WinpeDriveInfo[];
  setDetectedDrives: (drives: WinpeDriveInfo[]) => void;
  uiScale: number;
  setUiScale: (scale: number) => void;
  tooltipScale: number;
  setTooltipScale: (scale: number) => void;
  executionEngine: 'powershell' | 'cpp';
  setExecutionEngine: (engine: 'powershell' | 'cpp') => void;
  isAdmin: boolean | null;
  setIsAdmin: (isAdmin: boolean | null) => void;
  isRamAccelerated: boolean;
  setIsRamAccelerated: (val: boolean) => void;
  updateInfo: UpdateCheckResult | null;
  setUpdateInfo: (info: UpdateCheckResult | null) => void;
  isUpdateModalOpen: boolean;
  setIsUpdateModalOpen: (open: boolean) => void;
  isCheckingUpdate: boolean;
  setIsCheckingUpdate: (checking: boolean) => void;
}

const getInitialTheme = (): ThemeId => {
  const saved = safeStorage.getItem('ahbiyout_theme');
  return (saved as ThemeId) || 'black';
};

const getInitialTooltipEnabled = (): boolean => {
  const saved = safeStorage.getItem('ahbiyout_tooltip_enabled');
  return saved === null ? true : saved === 'true';
};

const getInitialScale = (): number => {
  const saved = safeStorage.getItem('ahbiyout_ui_scale');
  const parsed = saved ? parseFloat(saved) : 100;
  return !isNaN(parsed) && parsed >= 50 ? parsed : 100;
};

const getInitialTooltipScale = (): number => {
  const saved = safeStorage.getItem('ahbiyout_tooltip_scale');
  const parsed = saved ? parseFloat(saved) : 100;
  return !isNaN(parsed) && parsed >= 50 ? parsed : 100;
};

const getInitialEngine = (): 'powershell' | 'cpp' => {
  const saved = safeStorage.getItem('ahbiyout_exec_engine');
  return saved === 'cpp' ? 'cpp' : 'powershell';
};

export const useAppStore = create<AppState>((set) => ({
  lang: 'KO',
  setLang: (lang) => set({ lang }),

  themeId: getInitialTheme(),
  setThemeId: (themeId) => {
    safeStorage.setItem('ahbiyout_theme', themeId);
    set({ themeId });
  },

  isTooltipEnabled: getInitialTooltipEnabled(),
  setIsTooltipEnabled: (enabled) => {
    safeStorage.setItem('ahbiyout_tooltip_enabled', String(enabled));
    set({ isTooltipEnabled: enabled });
  },

  targetDrive: 'C:',
  setTargetDrive: (targetDrive) => set({ targetDrive }),

  detectedDrives: [],
  setDetectedDrives: (detectedDrives) => set({ detectedDrives }),

  uiScale: getInitialScale(),
  setUiScale: (scale) => {
    const clamped = Math.min(125, Math.max(75, scale));
    safeStorage.setItem('ahbiyout_ui_scale', String(clamped));
    set({ uiScale: clamped });
  },

  tooltipScale: getInitialTooltipScale(),
  setTooltipScale: (scale) => {
    const clamped = Math.min(150, Math.max(70, scale));
    safeStorage.setItem('ahbiyout_tooltip_scale', String(clamped));
    set({ tooltipScale: clamped });
  },

  executionEngine: getInitialEngine(),
  setExecutionEngine: (engine) => {
    safeStorage.setItem('ahbiyout_exec_engine', engine);
    set({ executionEngine: engine });
  },

  isAdmin: null,
  setIsAdmin: (isAdmin) => set({ isAdmin }),

  isRamAccelerated: false,
  setIsRamAccelerated: (isRamAccelerated) => set({ isRamAccelerated }),

  updateInfo: null,
  setUpdateInfo: (updateInfo) => set({ updateInfo }),

  isUpdateModalOpen: false,
  setIsUpdateModalOpen: (isUpdateModalOpen) => set({ isUpdateModalOpen }),

  isCheckingUpdate: false,
  setIsCheckingUpdate: (isCheckingUpdate) => set({ isCheckingUpdate })
}));
