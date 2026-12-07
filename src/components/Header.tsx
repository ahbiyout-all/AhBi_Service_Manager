import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SYSTEM_ICONS, THEMES, ThemeId } from '@/constants';
import { Language, ThemeConfig } from '@/types';
import { systemApi } from '@/services/systemApi';
import { WinpeDialog } from '@/lib/winpeDialog';
import { useAppStore } from '@/store/useAppStore';
import { APP_META } from '@/constants/appMeta';
import { gitHubUpdaterService } from '@/services/gitHubUpdaterService';

interface HeaderProps {
  theme: ThemeConfig;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  editionId: string;
  isTooltipEnabled: boolean;
  setIsTooltipEnabled: (enabled: boolean) => void;
  targetDrive: string;
  setTargetDrive: (drive: string) => void;
  onQuit?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  theme,
  themeId,
  setThemeId,
  lang,
  setLang,
  editionId,
  isTooltipEnabled,
  setIsTooltipEnabled,
  targetDrive,
  setTargetDrive,
  onQuit
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const isElectronApp =
    typeof window !== 'undefined' &&
    Boolean(window.electron) &&
    !(window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__;
  const {
    detectedDrives,
    isAdmin,
    uiScale,
    setUiScale,
    tooltipScale,
    setTooltipScale,
    updateInfo,
    setUpdateInfo,
    setIsUpdateModalOpen,
    isCheckingUpdate,
    setIsCheckingUpdate
  } = useAppStore();

  const handleOpenUpdateModal = async () => {
    setIsUpdateModalOpen(true);
    if (!updateInfo && !isCheckingUpdate) {
      setIsCheckingUpdate(true);
      try {
        const res = await gitHubUpdaterService.checkForUpdates();
        setUpdateInfo(res);
      } finally {
        setIsCheckingUpdate(false);
      }
    }
  };

  useEffect(() => {
    if (!isSettingsOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSettingsOpen]);

  return (
    <header className={`h-16 border-b border-white/5 ${theme.isLight ? 'bg-white/80' : 'bg-slate-950/80'} flex items-center px-6 justify-between shrink-0 backdrop-blur-3xl drag relative z-50`}>
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px] ml-[200px]" />

      {/* Left: Logo + App Identity + Target Drive */}
      <div className="flex items-center gap-4 no-drag shrink-0 relative z-10">
        <div
          data-tooltip-title="AhBi_Service_Manager"
          data-tooltip-desc={lang === 'KO' ? 'Windows 시스템 서비스 상태 조회, 시작 유형 변경 및 에디션 표준 최적화 도구' : 'Windows system service control, startup configuration, and edition profile recovery tool'}
          className={`w-10 h-10 p-1.5 rounded-xl border flex items-center justify-center shrink-0 shadow-lg hover:scale-105 transition-transform ${
            theme.isLight ? 'bg-white border-slate-200/80 shadow-slate-200/50' : 'bg-slate-900/80 border-white/10 shadow-black/40'
          }`}
        >
          <img
            src="/logo.png"
            alt="AhBi_Service_Manager Logo"
            className="w-full h-full object-contain filter drop-shadow"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const fallback = e.currentTarget.nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = 'block';
            }}
          />
          <SYSTEM_ICONS.Shield className="w-5 h-5 text-indigo-400 hidden" />
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className={`text-sm font-black tracking-tight ${theme.isLight ? 'text-slate-900' : 'text-white'}`}>
              AhBi_Service_Manager
            </span>
            <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-mono text-[10px] font-bold border ${
              theme.isLight ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-indigo-950/50 border-indigo-500/30 text-indigo-300'
            }`}>
              <SYSTEM_ICONS.Settings className="w-3 h-3 text-indigo-400" />
              <span>SCM</span>
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 hidden sm:block">
            {lang === 'KO' ? '시스템 서비스 관리' : 'System Service Manager'} {editionId ? `• ${editionId}` : ''}
          </span>
        </div>

        {detectedDrives && detectedDrives.length > 1 && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-2xl border bg-white/5 border-white/10">
            <SYSTEM_ICONS.HardDrive className="w-3.5 h-3.5 text-blue-400" />
            <select
              value={targetDrive}
              onChange={(e) => setTargetDrive(e.target.value)}
              className="bg-transparent text-blue-400 text-[10px] font-black outline-none cursor-pointer hover:text-blue-300 transition-colors"
            >
              {detectedDrives.map((d) => (
                <option key={d.drive} value={d.drive} className="bg-slate-900 text-blue-400 font-sans text-[11px] font-semibold">
                  {d.drive}:\ {d.name} {d.version !== 'Active' ? `(${d.version})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Right: Language, Settings Modal, Window Controls */}
      <div className="flex items-center gap-2 no-drag relative z-10">
        <button
          onClick={() => setLang(lang === 'KO' ? 'EN' : 'KO')}
          className={`px-3 py-1.5 rounded-xl border text-[11px] font-black transition-all cursor-pointer ${
            theme.isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
              : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
          }`}
          title={lang === 'KO' ? '언어 전환 (KO / EN)' : 'Switch Language (KO / EN)'}
        >
          {lang}
        </button>

        <button
          onClick={handleOpenUpdateModal}
          className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
            updateInfo?.hasUpdate
              ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/40 text-emerald-400'
              : theme.isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
          }`}
          title={lang === 'KO' ? 'GitHub Releases 업데이트 확인' : 'Check GitHub Releases Updates'}
        >
          <SYSTEM_ICONS.Download className={`w-3.5 h-3.5 ${updateInfo?.hasUpdate ? 'text-emerald-400' : 'text-indigo-400'}`} />
          <span className="hidden sm:inline">
            {updateInfo?.hasUpdate
              ? lang === 'KO'
                ? `업데이트 (${updateInfo.latestTag})`
                : `Update (${updateInfo.latestTag})`
              : lang === 'KO'
                ? '업데이트'
                : 'Updates'}
          </span>
          {updateInfo?.hasUpdate && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping absolute -top-0.5 -right-0.5" />
          )}
        </button>

        <button
          onClick={() => setIsSettingsOpen(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
            theme.isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
              : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
          }`}
          title={lang === 'KO' ? '테마 및 화면 설정' : 'Theme & Display Settings'}
        >
          <SYSTEM_ICONS.Settings className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden sm:inline">{lang === 'KO' ? '설정' : 'Settings'}</span>
        </button>

        {isSettingsOpen &&
          createPortal(
            <div
              className="fixed inset-0 z-[10000] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
              onClick={() => setIsSettingsOpen(false)}
            >
              <div
                className={`w-full max-w-xl max-h-[85vh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden ${
                  theme.isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-white/10 text-slate-100'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className={`flex items-center justify-between px-6 py-4 border-b shrink-0 ${
                  theme.isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-white/5'
                }`}>
                  <div className="flex items-center gap-2.5">
                    <SYSTEM_ICONS.Settings className="w-4 h-4 text-indigo-400" />
                    <span className="text-sm font-black tracking-tight">
                      {lang === 'KO' ? '환경 설정' : 'Preferences'}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsSettingsOpen(false)}
                    className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <SYSTEM_ICONS.Close className="w-4 h-4" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
                  {/* Theme Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        {lang === 'KO' ? '색상 테마 (13종)' : 'Color Theme (13 Themes)'}
                      </label>
                      <span className="text-[10px] font-mono text-indigo-400 font-bold">
                        {THEMES[themeId]?.name || themeId}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {(Object.keys(THEMES) as ThemeId[]).map((id) => {
                        const swatch = THEMES[id];
                        const isSelected = themeId === id;
                        return (
                          <button
                            key={id}
                            onClick={() => setThemeId(id)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all text-xs text-left cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-500/15 border-indigo-500 text-indigo-400 font-extrabold'
                                : theme.isLight
                                  ? 'bg-slate-100 hover:bg-slate-200 border-transparent text-slate-700'
                                  : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
                            }`}
                          >
                            <div className={`w-3.5 h-3.5 rounded-full border border-black/10 shrink-0 ${swatch.primary}`} />
                            <span className="truncate text-[11px] font-bold">{swatch.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Language Picker */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      {lang === 'KO' ? '언어 설정' : 'Language'}
                    </label>
                    <div className="flex gap-2">
                      {[
                        { code: 'KO', label: '한국어 (KR)' },
                        { code: 'EN', label: 'English (EN)' }
                      ].map((l) => (
                        <button
                          key={l.code}
                          onClick={() => setLang(l.code as Language)}
                          className={`flex-1 px-4 py-2 rounded-xl border text-center transition-all text-xs font-bold cursor-pointer ${
                            lang === l.code
                              ? 'bg-indigo-500/15 border-indigo-500 text-indigo-400 font-black'
                              : theme.isLight
                                ? 'bg-slate-100 hover:bg-slate-200 border-transparent text-slate-600'
                                : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* UI Display Scale */}
                  <div className={`p-4 rounded-2xl border space-y-3 ${
                    theme.isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/5'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">
                        {lang === 'KO' ? '화면 배율 조정 (75% ~ 125%)' : 'Display Scale (75% ~ 125%)'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full font-mono text-xs font-black bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                        {uiScale}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={75}
                      max={125}
                      step={5}
                      value={uiScale}
                      onChange={(e) => setUiScale(Number(e.target.value))}
                      className="w-full accent-indigo-500 cursor-pointer h-2 bg-slate-700/60 rounded-lg"
                    />
                    <div className="grid grid-cols-5 gap-1.5">
                      {[75, 85, 100, 115, 125].map((val) => (
                        <button
                          key={val}
                          onClick={() => setUiScale(val)}
                          className={`py-1 rounded-lg text-[10px] font-bold transition-all border cursor-pointer ${
                            uiScale === val
                              ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400 font-black'
                              : theme.isLight
                                ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-600'
                                : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-400'
                          }`}
                        >
                          {val}%
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tooltip Scale & Toggle */}
                  <div className={`p-4 rounded-2xl border space-y-3 ${
                    theme.isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/5'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">
                        {lang === 'KO' ? '호버 툴팁 배율 (70% ~ 150%)' : 'Hover Tooltip Scale (70% ~ 150%)'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full font-mono text-xs font-black bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        {tooltipScale}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={70}
                      max={150}
                      step={5}
                      value={tooltipScale}
                      onChange={(e) => setTooltipScale(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-700/60 rounded-lg"
                    />
                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                      <span className="text-xs font-bold">
                        {lang === 'KO' ? '마우스 호버 툴팁 표시' : 'Enable Hover Tooltips'}
                      </span>
                      <button
                        onClick={() => setIsTooltipEnabled(!isTooltipEnabled)}
                        className={`w-11 h-6 rounded-full p-1 transition-all relative cursor-pointer ${
                          isTooltipEnabled ? 'bg-indigo-500' : 'bg-slate-700'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white transition-all absolute top-1 ${
                          isTooltipEnabled ? 'left-6' : 'left-1'
                        }`} />
                      </button>
                    </div>
                  </div>

                  {/* Execution Privilege */}
                  <div className={`p-3.5 rounded-2xl border space-y-2 ${
                    isAdmin === true
                      ? theme.isLight ? 'bg-emerald-50/70 border-emerald-200' : 'bg-emerald-950/20 border-emerald-500/30'
                      : theme.isLight ? 'bg-rose-50/70 border-rose-200' : 'bg-rose-950/20 border-rose-500/30'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        {lang === 'KO' ? '시스템 권한 상태' : 'Execution Privilege'}
                      </span>
                      <span className={`text-[10.5px] font-black px-2.5 py-0.5 rounded-full font-mono ${
                        isAdmin === true
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {isAdmin === true ? (lang === 'KO' ? '관리자 권한 (ADMIN)' : 'ADMINISTRATOR') : (lang === 'KO' ? '일반 권한' : 'STANDARD USER')}
                      </span>
                    </div>
                    {isAdmin !== true && (
                      <button
                        onClick={async () => {
                          const ok = await WinpeDialog.confirm(
                            lang === 'KO'
                              ? '관리자 권한(UAC)으로 프로그램을 재실행하시겠습니까?'
                              : 'Restart application with Administrator privileges (UAC)?'
                          );
                          if (ok) {
                            await systemApi.restartAsAdmin();
                          }
                        }}
                        className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <SYSTEM_ICONS.Refresh className="w-3.5 h-3.5" />
                        <span>{lang === 'KO' ? '관리자 권한으로 재실행' : 'Restart as Administrator'}</span>
                      </button>
                    )}
                  </div>

                  {/* Developer & Official Channels Info */}
                  <div className={`p-4 rounded-2xl border space-y-2 ${
                    theme.isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/5'
                  }`}>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      {lang === 'KO' ? '제작자 및 공식 채널 안내' : 'Developer & Official Channels'}
                    </span>
                    <div className="space-y-1.5 text-[11px] font-mono">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">{lang === 'KO' ? '개발자' : 'Developer'}</span>
                        <span className="font-bold">{APP_META.developer}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">{lang === 'KO' ? '저작권' : 'Copyright'}</span>
                        <span className="font-bold">{APP_META.copyright}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">{lang === 'KO' ? 'GitHub 저장소' : 'GitHub'}</span>
                        <a
                          href={APP_META.githubProfileUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            void systemApi.openExternalUrl(APP_META.githubProfileUrl);
                          }}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-400 hover:text-indigo-300 underline truncate"
                        >
                          {APP_META.githubProfileUrl}
                        </a>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">{lang === 'KO' ? '공식 구글 블로그' : 'Official Blog'}</span>
                        <a
                          href={APP_META.blogUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            void systemApi.openExternalUrl(APP_META.blogUrl);
                          }}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-orange-400 hover:text-orange-300 underline truncate"
                        >
                          {APP_META.blogUrl}
                        </a>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">{lang === 'KO' ? '소속' : 'Affiliation URL'}</span>
                        <a
                          href={APP_META.companyUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            void systemApi.openExternalUrl(APP_META.companyUrl);
                          }}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-400 hover:text-sky-300 underline truncate"
                        >
                          {APP_META.companyUrl}
                        </a>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">{lang === 'KO' ? '소속회사' : 'Company'}</span>
                        <span className="font-bold">{APP_META.companyName}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className={`flex items-center justify-between px-6 py-3 border-t shrink-0 font-mono text-[10px] tracking-wider ${
                  theme.isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-slate-950/70 border-white/5 text-slate-400'
                }`}>
                  <span className="font-semibold">
                    {APP_META.appName} {APP_META.versionTag} • © {APP_META.copyright}
                  </span>
                  <button
                    onClick={() => setIsSettingsOpen(false)}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    {lang === 'KO' ? '닫기' : 'Close'}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}

        {isElectronApp && (
          <div className="flex items-center gap-1 ml-3 border-l border-white/10 pl-3">
            <button
              onClick={() => systemApi.minimizeApp()}
              className="p-2 hover:bg-white/10 rounded-xl text-slate-500 hover:text-white transition-all cursor-pointer"
              title={lang === 'KO' ? '최소화' : 'Minimize'}
            >
              <SYSTEM_ICONS.Minimize className="w-4 h-4" />
            </button>
            <button
              onClick={() => systemApi.maximizeApp()}
              className="p-2 hover:bg-white/10 rounded-xl text-slate-500 hover:text-white transition-all cursor-pointer"
              title={lang === 'KO' ? '최대화 / 복원' : 'Maximize / Restore'}
            >
              <SYSTEM_ICONS.Maximize className="w-4 h-4" />
            </button>
            <button
              onClick={() => (onQuit ? onQuit() : systemApi.quitApp())}
              className="p-2 hover:bg-rose-500/20 rounded-xl text-slate-500 hover:text-rose-500 transition-all group cursor-pointer"
              title={lang === 'KO' ? '닫기' : 'Close'}
            >
              <SYSTEM_ICONS.Close className="w-4 h-4 group-hover:scale-110" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
