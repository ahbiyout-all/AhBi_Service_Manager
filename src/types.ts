export type WindowsEdition = 'Core' | 'Professional' | 'Enterprise' | 'Education' | 'Workstation' | 'LTSC';
export type Language = 'KO' | 'EN';
export type ThemeId =
  | 'black'
  | 'grey'
  | 'beige'
  | 'emerald'
  | 'nebula'
  | 'cyberpunk'
  | 'ocean'
  | 'amber'
  | 'frost'
  | 'sakura'
  | 'steel'
  | 'bamboo'
  | 'velvet';

export interface ThemeConfig {
  name: string;
  primary: string;
  accent: string;
  bgFrom: string;
  bgTo: string;
  text: string;
  card: string;
  border: string;
  terminal: string;
  isLight?: boolean;
}

declare global {
  interface Window {
    electron?: {
      runPowerShell: (script: string) => Promise<{ success: boolean; output?: string; error?: string }>;
      getPath: (name: string) => Promise<string>;
      quitApp: () => void;
      executeSystemAction: (action: string, payload?: any) => Promise<{ success: boolean; output?: string; error?: string; commandUsed?: string }>;
      runCppSidecar?: (action: string, payload?: any) => Promise<{ success: boolean; output?: string; error?: string }>;
      checkIsAdmin?: () => Promise<boolean>;
      restartAsAdmin?: () => Promise<{ success: boolean; error?: string }>;
      minimizeApp: () => void;
      maximizeApp: () => void;
      runCmd?: (cmd: string) => Promise<{ success: boolean; output?: string; error?: string }>;
      openExternalUrl?: (url: string) => Promise<{ success: boolean; error?: string }>;
      platform: string;
    };
  }
}
