import { APP_META } from '@/constants/appMeta';
import { systemApi } from './systemApi';
import { safeStorage } from '@/utils/safeStorage';

export const SKIPPED_UPDATE_STORAGE_KEY = 'ahbi_skipped_update_tag';

export interface GitHubReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
  content_type?: string;
}

export interface UpdateCheckResult {
  status: 'update-available' | 'up-to-date' | 'no-release' | 'error';
  hasUpdate: boolean;
  currentVersion: string;
  currentTag: string;
  latestVersion: string;
  latestTag: string;
  releaseName: string;
  releaseUrl: string;
  repoUrl: string;
  publishedAt: string;
  releaseNotes: string;
  installerAsset: GitHubReleaseAsset | null;
  checkedAt: string;
  errorMessage?: string;
}

function normalizeVersionParts(version: string): number[] {
  const cleaned = String(version || '')
    .trim()
    .replace(/^v/i, '')
    .split('-')[0];
  return cleaned
    .split('.')
    .map((part) => {
      const n = parseInt(part.replace(/[^\d]/g, ''), 10);
      return Number.isFinite(n) ? n : 0;
    });
}

export function compareSemVer(remoteVersion: string, localVersion: string): number {
  const a = normalizeVersionParts(remoteVersion);
  const b = normalizeVersionParts(localVersion);
  const len = Math.max(a.length, b.length, 3);
  for (let i = 0; i < len; i++) {
    const va = a[i] ?? 0;
    const vb = b[i] ?? 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '-';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function pickInstallerAsset(assets: any[]): GitHubReleaseAsset | null {
  if (!Array.isArray(assets) || assets.length === 0) return null;
  const validExes = assets.filter(
    (a) =>
      a &&
      typeof a.name === 'string' &&
      typeof a.browser_download_url === 'string' &&
      a.name.toLowerCase().endsWith('.exe') &&
      !a.name.toLowerCase().includes('portable') &&
      !a.name.toLowerCase().includes('tauri')
  );
  if (validExes.length === 0) return null;

  const setupPreferred = validExes.find((a) => a.name.toLowerCase().includes('setup'));
  const picked = setupPreferred || validExes[0];
  return {
    name: picked.name,
    browser_download_url: picked.browser_download_url,
    size: Number(picked.size) || 0,
    content_type: picked.content_type
  };
}

export const gitHubUpdaterService = {
  getSkippedVersionTag: (): string | null => {
    return safeStorage.getItem(SKIPPED_UPDATE_STORAGE_KEY);
  },

  setSkippedVersionTag: (tag: string): void => {
    if (tag) {
      safeStorage.setItem(SKIPPED_UPDATE_STORAGE_KEY, tag);
    }
  },

  clearSkippedVersionTag: (): void => {
    safeStorage.removeItem(SKIPPED_UPDATE_STORAGE_KEY);
  },

  openExternalUrl: (url: string): void => {
    if (typeof document === 'undefined' || !url) return;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  checkForUpdates: async (): Promise<UpdateCheckResult> => {
    const currentVersion = APP_META.version;
    const currentTag = APP_META.versionTag;
    const nowIso = new Date().toISOString();

    try {
      const response = await fetch(APP_META.githubLatestApiUrl, {
        method: 'GET',
        headers: {
          Accept: 'application/vnd.github+json'
        },
        cache: 'no-store'
      });

      if (response.status === 404) {
        return {
          status: 'no-release',
          hasUpdate: false,
          currentVersion,
          currentTag,
          latestVersion: currentVersion,
          latestTag: currentTag,
          releaseName: `${APP_META.appName} ${currentTag}`,
          releaseUrl: APP_META.githubReleasesUrl,
          repoUrl: APP_META.githubUrl,
          publishedAt: '',
          releaseNotes: '',
          installerAsset: null,
          checkedAt: nowIso
        };
      }

      if (!response.ok) {
        throw new Error(`GitHub API HTTP ${response.status}`);
      }

      const data = await response.json();
      const rawTag = String(data.tag_name || data.name || currentTag).trim();
      const latestVersion = rawTag.replace(/^v/i, '');
      const latestTag = rawTag.startsWith('v') || rawTag.startsWith('V') ? `v${latestVersion}` : `v${latestVersion}`;
      const hasUpdate = compareSemVer(latestVersion, currentVersion) > 0;
      const installerAsset = pickInstallerAsset(data.assets);

      return {
        status: hasUpdate ? 'update-available' : 'up-to-date',
        hasUpdate,
        currentVersion,
        currentTag,
        latestVersion,
        latestTag,
        releaseName: String(data.name || `${APP_META.appName} ${latestTag}`),
        releaseUrl: String(data.html_url || APP_META.githubReleasesUrl),
        repoUrl: APP_META.githubUrl,
        publishedAt: String(data.published_at || ''),
        releaseNotes: String(data.body || ''),
        installerAsset,
        checkedAt: nowIso
      };
    } catch (error: any) {
      return {
        status: 'error',
        hasUpdate: false,
        currentVersion,
        currentTag,
        latestVersion: currentVersion,
        latestTag: currentTag,
        releaseName: `${APP_META.appName} ${currentTag}`,
        releaseUrl: APP_META.githubReleasesUrl,
        repoUrl: APP_META.githubUrl,
        publishedAt: '',
        releaseNotes: '',
        installerAsset: null,
        checkedAt: nowIso,
        errorMessage: error?.message || 'Failed to query GitHub Releases'
      };
    }
  },

  installUpdate: async (
    info: UpdateCheckResult,
    options?: { silent?: boolean; onStatus?: (msg: string) => void }
  ): Promise<{ started: boolean; method: 'native-installer' | 'browser-download' | 'release-page'; error?: string }> => {
    const isDesktop =
      typeof window !== 'undefined' &&
      (!!(window as any).electron || !!(window as any).__TAURI_INTERNALS__);

    if (isDesktop && info.installerAsset?.browser_download_url) {
      const downloadUrl = info.installerAsset.browser_download_url;
      if (!downloadUrl.startsWith('https://')) {
        return { started: false, method: 'native-installer', error: 'Invalid release asset URL.' };
      }

      const safeFileName = info.installerAsset.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const installerArgs = options?.silent ? '"/S"' : '""';

      options?.onStatus?.('DOWNLOADING');

      const psScript = `
        $ErrorActionPreference = "Stop"
        try {
          [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
          $updateDir = Join-Path $env:TEMP "AhBi_Service_Manager_Update"
          if (!(Test-Path $updateDir)) { New-Item -ItemType Directory -Path $updateDir -Force | Out-Null }
          $dest = Join-Path $updateDir '${safeFileName}'
          if (Test-Path $dest) { Remove-Item $dest -Force -ErrorAction SilentlyContinue }
          Invoke-WebRequest -Uri '${downloadUrl.replace(/'/g, "''")}' -OutFile $dest -UseBasicParsing
          if (!(Test-Path $dest) -or ((Get-Item $dest).Length -lt 102400)) {
            throw "Downloaded installer file is incomplete."
          }
          $argStr = ${installerArgs}
          if ([string]::IsNullOrWhiteSpace($argStr)) {
            Start-Process -FilePath $dest -Verb RunAs
          } else {
            Start-Process -FilePath $dest -ArgumentList $argStr -Verb RunAs
          }
          Write-Output "UPDATE_LAUNCHED::$dest"
        } catch {
          Write-Output "::ERROR::$($_.Exception.Message)"
        }
      `.trim();

      const res = await systemApi.runPowerShell(psScript, 'github-auto-update');
      if (res.success && res.output?.includes('UPDATE_LAUNCHED::')) {
        options?.onStatus?.('LAUNCHED');
        setTimeout(() => {
          systemApi.quitApp().catch(() => {});
        }, 1200);
        return { started: true, method: 'native-installer' };
      }

      const errPart = res.output?.split('::ERROR::')[1]?.trim() || res.error || 'Installer launch failed';
      return { started: false, method: 'native-installer', error: errPart };
    }

    if (info.installerAsset?.browser_download_url) {
      gitHubUpdaterService.openExternalUrl(info.installerAsset.browser_download_url);
      return { started: true, method: 'browser-download' };
    }

    gitHubUpdaterService.openExternalUrl(info.releaseUrl || APP_META.githubReleasesUrl);
    return { started: true, method: 'release-page' };
  }
};
