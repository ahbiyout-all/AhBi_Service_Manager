import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { SYSTEM_ICONS } from '@/components/Icons';
import { APP_META } from '@/constants/appMeta';
import { Language, ThemeConfig } from '@/types';
import {
  UpdateCheckResult,
  formatBytes,
  gitHubUpdaterService
} from '@/services/gitHubUpdaterService';
import { systemApi } from '@/services/systemApi';

interface GitHubUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeConfig;
  lang: Language;
  updateInfo: UpdateCheckResult | null;
  isChecking: boolean;
  onRecheck: () => Promise<void>;
}

const GitHubUpdateModal: React.FC<GitHubUpdateModalProps> = ({
  isOpen,
  onClose,
  theme,
  lang,
  updateInfo,
  isChecking,
  onRecheck
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [silentInstall, setSilentInstall] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedPath, setCopiedPath] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStatusMessage(null);
    setErrorMessage(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isUpdating) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isUpdating, onClose]);

  if (!isOpen) return null;

  const isDesktop =
    typeof window !== 'undefined' &&
    (!!(window as any).electron || !!(window as any).__TAURI_INTERNALS__);

  const hasUpdate = Boolean(updateInfo?.hasUpdate);
  const repoUrl = updateInfo?.repoUrl || APP_META.githubUrl;
  const releaseUrl = updateInfo?.releaseUrl || APP_META.githubReleasesUrl;
  const currentTag = updateInfo?.currentTag || APP_META.versionTag;
  const latestTag = updateInfo?.latestTag || APP_META.versionTag;
  const publishedDate = updateInfo?.publishedAt
    ? new Date(updateInfo.publishedAt).toLocaleString(lang === 'KO' ? 'ko-KR' : 'en-US')
    : '-';

  const handleCopyRepoUrl = async () => {
    try {
      await navigator.clipboard.writeText(repoUrl);
      setCopiedPath(true);
      setTimeout(() => setCopiedPath(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleUpdateNow = async () => {
    if (!updateInfo || isUpdating) return;
    setIsUpdating(true);
    setErrorMessage(null);
    setStatusMessage(
      lang === 'KO' ? 'GitHub Releases 설치 파일을 준비하고 있습니다...' : 'Preparing installer from GitHub Releases...'
    );

    const result = await gitHubUpdaterService.installUpdate(updateInfo, {
      silent: silentInstall,
      onStatus: (stage) => {
        if (stage === 'DOWNLOADING') {
          setStatusMessage(
            lang === 'KO'
              ? '최신 설치 파일(Setup EXE)을 다운로드 중입니다...'
              : 'Downloading latest installer package...'
          );
        } else if (stage === 'LAUNCHED') {
          setStatusMessage(
            lang === 'KO'
              ? '설치 프로그램이 실행되었습니다. 잠시 후 앱이 자동 종료됩니다.'
              : 'Installer launched. Application will close momentarily.'
          );
        }
      }
    });

    setIsUpdating(false);

    if (!result.started) {
      setStatusMessage(null);
      setErrorMessage(
        result.error ||
          (lang === 'KO'
            ? '자동 업데이트 실행에 실패했습니다. 아래 GitHub 릴리즈 경로에서 직접 다운로드해 주세요.'
            : 'Failed to start automatic update. Please download manually from GitHub Releases.')
      );
      return;
    }

    if (result.method === 'browser-download') {
      setStatusMessage(
        lang === 'KO'
          ? '최신 설치 파일 다운로드를 시작했습니다.'
          : 'Started installer download in browser.'
      );
    } else if (result.method === 'release-page') {
      setStatusMessage(
        lang === 'KO'
          ? 'GitHub 릴리즈 페이지를 열었습니다.'
          : 'Opened GitHub Releases page.'
      );
    }
  };

  const handleSkipVersion = () => {
    if (updateInfo?.latestTag) {
      gitHubUpdaterService.setSkippedVersionTag(updateInfo.latestTag);
    }
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={() => !isUpdating && onClose()}
    >
      <div
        className={`w-full max-w-xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh] ${
          theme.isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-slate-900 border-white/10 text-slate-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b shrink-0 ${
            theme.isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-white/5'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center border ${
                hasUpdate
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
              }`}
            >
              <SYSTEM_ICONS.Download className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight">
                {hasUpdate
                  ? lang === 'KO'
                    ? '새 버전 업데이트 알림'
                    : 'New Version Update Available'
                  : lang === 'KO'
                    ? 'GitHub Releases 자동 업데이트 확인'
                    : 'GitHub Releases Update Check'}
              </h2>
              <p className="text-[11px] text-slate-400 font-mono">
                {APP_META.appName} • {APP_META.githubOwner}
              </p>
            </div>
          </div>

          <button
            onClick={() => !isUpdating && onClose()}
            disabled={isUpdating}
            className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
          >
            <SYSTEM_ICONS.Close className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {/* Version Info Grid */}
          <div
            className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 gap-3 ${
              hasUpdate
                ? theme.isLight
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-emerald-950/20 border-emerald-500/30'
                : theme.isLight
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-white/5 border-white/10'
            }`}
          >
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                {lang === 'KO' ? '현재 설치 버전' : 'Current Version'}
              </span>
              <span className="text-base font-black font-mono text-slate-300">
                <span className={theme.isLight ? 'text-slate-800' : 'text-white'}>{currentTag}</span>
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                {lang === 'KO' ? 'GitHub 최신 버전' : 'Latest GitHub Release'}
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`text-base font-black font-mono ${
                    hasUpdate ? 'text-emerald-400' : theme.isLight ? 'text-indigo-600' : 'text-indigo-400'
                  }`}
                >
                  {isChecking ? '...' : latestTag}
                </span>
                {hasUpdate && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-black">
                    NEW
                  </span>
                )}
              </div>
            </div>

            <div className="sm:col-span-2 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>
                {lang === 'KO' ? '릴리즈명:' : 'Release:'}{' '}
                <strong className={theme.isLight ? 'text-slate-700' : 'text-slate-200'}>
                  {updateInfo?.releaseName || `${APP_META.appName} ${latestTag}`}
                </strong>
              </span>
              <span>
                {lang === 'KO' ? '배포일:' : 'Published:'} {publishedDate}
              </span>
            </div>
          </div>

          {/* Status Message when Up-to-date / No Release / Error */}
          {!isChecking && updateInfo?.status === 'up-to-date' && (
            <div
              className={`p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs font-semibold ${
                theme.isLight
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
                  : 'bg-indigo-500/10 border-indigo-500/25 text-indigo-300'
              }`}
            >
              <SYSTEM_ICONS.Check className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>
                {lang === 'KO'
                  ? `현재 최신 버전(${currentTag})을 사용하고 있습니다.`
                  : `You are running the latest version (${currentTag}).`}
              </span>
            </div>
          )}

          {!isChecking && updateInfo?.status === 'no-release' && (
            <div
              className={`p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs ${
                theme.isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-700'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              <SYSTEM_ICONS.Globe className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                {lang === 'KO'
                  ? '아직 GitHub Releases에 등록된 공개 릴리즈가 없습니다. 첫 릴리즈 태그(v*) 배포 시 자동 감지됩니다.'
                  : 'No published GitHub Release found yet. Releases will appear automatically once a v* tag is published.'}
              </span>
            </div>
          )}

          {!isChecking && updateInfo?.status === 'error' && (
            <div
              className={`p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs ${
                theme.isLight
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
              }`}
            >
              <SYSTEM_ICONS.Warning className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                {lang === 'KO'
                  ? `업데이트 서버 연결 실패: ${updateInfo.errorMessage || '네트워크 상태 확인'}`
                  : `Update check failed: ${updateInfo.errorMessage || 'Check network connection'}`}
              </span>
            </div>
          )}

          {/* GitHub Repository & Release Path */}
          <div
            className={`p-4 rounded-2xl border space-y-2.5 ${
              theme.isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {lang === 'KO' ? 'GitHub 저장소 및 릴리즈 경로' : 'GitHub Repository & Release Path'}
              </span>
              <button
                onClick={handleCopyRepoUrl}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                  theme.isLight
                    ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
                }`}
              >
                <SYSTEM_ICONS.Copy className="w-3 h-3" />
                <span>{copiedPath ? (lang === 'KO' ? '복사됨' : 'Copied') : lang === 'KO' ? '경로 복사' : 'Copy'}</span>
              </button>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400 shrink-0">Repo:</span>
                <a
                  href={repoUrl}
                  onClick={(e) => {
                    e.preventDefault();
                    void systemApi.openExternalUrl(repoUrl);
                  }}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 underline truncate"
                >
                  {repoUrl}
                </a>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400 shrink-0">Release:</span>
                <a
                  href={releaseUrl}
                  onClick={(e) => {
                    e.preventDefault();
                    void systemApi.openExternalUrl(releaseUrl);
                  }}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 underline truncate"
                >
                  {releaseUrl}
                </a>
              </div>
              {updateInfo?.installerAsset && (
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
                  <span className="text-slate-400 shrink-0">Setup:</span>
                  <span className="text-emerald-400 truncate">
                    {updateInfo.installerAsset.name} ({formatBytes(updateInfo.installerAsset.size)})
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Release Notes */}
          {updateInfo?.releaseNotes && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                {lang === 'KO' ? '변경 내역 (Release Notes)' : 'Release Notes'}
              </span>
              <div
                className={`p-3.5 rounded-2xl border max-h-40 overflow-y-auto custom-scrollbar text-xs whitespace-pre-wrap leading-relaxed font-mono ${
                  theme.isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700'
                    : 'bg-slate-950/60 border-white/10 text-slate-300'
                }`}
              >
                {updateInfo.releaseNotes}
              </div>
            </div>
          )}

          {/* Desktop Silent Upgrade Option */}
          {isDesktop && hasUpdate && updateInfo?.installerAsset && (
            <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none px-1">
              <input
                type="checkbox"
                checked={silentInstall}
                onChange={(e) => setSilentInstall(e.target.checked)}
                className="accent-emerald-500 rounded cursor-pointer"
              />
              <span>
                {lang === 'KO'
                  ? '무인 설치 옵션(/S)으로 기존 버전 위에 조용히 자동 업데이트'
                  : 'Install silently (/S) over existing installation'}
              </span>
            </label>
          )}

          {statusMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
              {isUpdating && <SYSTEM_ICONS.Refresh className="w-3.5 h-3.5 animate-spin shrink-0" />}
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t shrink-0 ${
            theme.isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-white/5'
          }`}
        >
          <div className="flex items-center gap-2">
            <button
              onClick={onRecheck}
              disabled={isChecking || isUpdating}
              className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 ${
                theme.isLight
                  ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
              }`}
            >
              <SYSTEM_ICONS.Refresh className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
              <span>{lang === 'KO' ? '다시 확인' : 'Check Again'}</span>
            </button>

            {hasUpdate && (
              <button
                onClick={handleSkipVersion}
                disabled={isUpdating}
                className="px-2.5 py-2 text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                {lang === 'KO' ? '이 버전 건너뛰기' : 'Skip Version'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={releaseUrl}
              onClick={(e) => {
                e.preventDefault();
                void systemApi.openExternalUrl(releaseUrl);
              }}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                theme.isLight
                  ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
              }`}
            >
              <SYSTEM_ICONS.ExternalLink className="w-3.5 h-3.5" />
              <span>{lang === 'KO' ? 'GitHub 열기' : 'Open GitHub'}</span>
            </a>

            {hasUpdate ? (
              <button
                onClick={handleUpdateNow}
                disabled={isUpdating || isChecking}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-950/30 transition-all cursor-pointer disabled:opacity-50"
              >
                <SYSTEM_ICONS.Download className="w-3.5 h-3.5" />
                <span>
                  {isUpdating
                    ? lang === 'KO'
                      ? '업데이트 중...'
                      : 'Updating...'
                    : lang === 'KO'
                      ? '지금 업데이트'
                      : 'Update Now'}
                </span>
              </button>
            ) : (
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer"
              >
                {lang === 'KO' ? '닫기' : 'Close'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default GitHubUpdateModal;
