import React, { useState, useRef, useEffect } from 'react';
import { safeStorage } from '@/utils/safeStorage';
import { WinpeDialog } from '@/lib/winpeDialog';
import { THEMES, I18N, SYSTEM_ICONS } from '@/constants';
import TooltipManager from '@/components/TooltipManager';
import { useSystem } from '@/hooks/useSystem';
import { useAppStore } from '@/store/useAppStore';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RebootToast from '@/components/RebootToast';
import LazyFallback from '@/components/LazyFallback';
import { MicroAppErrorBoundary } from '@/components/MicroAppErrorBoundary';
import { PathManager } from '@/utils/pathManager';
import { systemApi } from '@/services/systemApi';
import GitHubUpdateModal from '@/components/modals/GitHubUpdateModal';
import { gitHubUpdaterService } from '@/services/gitHubUpdaterService';

const ServicesTab = React.lazy(() => import('@/tabs/ServicesTab'));

const App: React.FC = () => {
  const {
    lang,
    setLang,
    themeId,
    setThemeId,
    isTooltipEnabled,
    setIsTooltipEnabled,
    targetDrive,
    setTargetDrive,
    setDetectedDrives,
    uiScale,
    setUiScale,
    isAdmin,
    setIsAdmin,
    setIsRamAccelerated,
    updateInfo,
    setUpdateInfo,
    isUpdateModalOpen,
    setIsUpdateModalOpen,
    isCheckingUpdate,
    setIsCheckingUpdate
  } = useAppStore();

  const [isAdminDismissed, setIsAdminDismissed] = useState(false);

  const {
    editionId,
    winVersion,
    showRebootToast,
    setShowRebootToast,
    runSystemAction,
    isExecuting,
    hasPowerShell
  } = useSystem();

  const theme = THEMES[themeId] || THEMES.black;
  const t = I18N[lang] || I18N.KO;

  // Ctrl + Mouse Wheel Zoom & Ctrl + 0 Reset
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -5 : 5;
        const newScale = Math.min(125, Math.max(75, uiScale + delta));
        setUiScale(newScale);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '0' && e.ctrlKey) {
        e.preventDefault();
        setUiScale(100);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [uiScale, setUiScale]);

  const hasInitPaths = useRef(false);
  useEffect(() => {
    const initEnv = async () => {
      if (hasInitPaths.current) return;
      hasInitPaths.current = true;
      try {
        const { bootstrapSystemEnv } = await import('@/services/systemBootstrapper');
        const envData = await bootstrapSystemEnv();
        await PathManager.initialize();

        if (envData.winDrives) {
          setDetectedDrives(envData.winDrives);
        }

        if (envData.targetDrive) {
          let driveLetter = envData.targetDrive;
          if (driveLetter.endsWith(':')) {
            driveLetter = driveLetter.substring(0, driveLetter.length - 1);
          }
          setTargetDrive(driveLetter);
        }

        let isRunningFromRam = false;
        try {
          const portablePath = await systemApi.getPath('portable-file');
          const defaultExePath = await systemApi.getPath('exe');
          const exePath = portablePath && portablePath.length > 3 ? portablePath : defaultExePath;
          if (exePath && (exePath.includes('AhBi_Service_Manager_RAM') || exePath.includes('AhBiYout_RAM') || exePath.includes('Temp'))) {
            isRunningFromRam = true;
          }
        } catch {}
        setIsRamAccelerated(isRunningFromRam);

        setIsAdmin(envData.isAdmin);
      } catch (err) {
        console.error('Failed to initialize environment:', err);
      }
    };
    initEnv();
  }, [setDetectedDrives, setTargetDrive, setIsAdmin, setIsRamAccelerated]);

  const handleCheckForUpdates = async (autoPopupOnNew = false) => {
    setIsCheckingUpdate(true);
    try {
      const result = await gitHubUpdaterService.checkForUpdates();
      setUpdateInfo(result);
      if (result.hasUpdate && autoPopupOnNew) {
        const skippedTag = gitHubUpdaterService.getSkippedVersionTag();
        if (skippedTag !== result.latestTag) {
          setIsUpdateModalOpen(true);
        }
      }
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const hasCheckedUpdatesRef = useRef(false);
  useEffect(() => {
    if (hasCheckedUpdatesRef.current) return;
    hasCheckedUpdatesRef.current = true;
    const timer = setTimeout(() => {
      handleCheckForUpdates(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const scaleFactor = (uiScale || 100) / 100;
  const uiStyle: React.CSSProperties = {
    zoom: scaleFactor,
    ['--ui-scale' as any]: scaleFactor,
    width: scaleFactor > 0 ? `${100 / scaleFactor}vw` : '100vw',
    height: scaleFactor > 0 ? `${100 / scaleFactor}vh` : '100vh'
  };

  const handleQuitApp = async () => {
    const mode = safeStorage.getItem('ahbiyout_installed_mode');
    if (mode === 'portable') {
      const baseDir = PathManager.getConfig().base;
      safeStorage.removeItem('ahbiyout_installed_mode');
      await systemApi.cleanupAndQuit(baseDir);
    } else {
      await systemApi.quitApp();
    }
  };

  return (
    <div
      data-theme={themeId}
      className={`flex flex-col ${theme.bgTo} ${theme.text} overflow-hidden text-[13px] font-sans selection:bg-blue-500/30 transition-colors duration-500 relative`}
      style={uiStyle}
    >
      {isAdmin === false && !isAdminDismissed && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="max-w-md w-full bg-slate-900/80 border border-rose-500/30 p-8 rounded-[32px] shadow-2xl shadow-rose-950/20 space-y-6 animate-in zoom-in-95 duration-500">
            <div className="w-16 h-16 mx-auto bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full flex items-center justify-center">
              <SYSTEM_ICONS.Shield className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-[20px] font-black tracking-tight text-white uppercase">
                {lang === 'KO' ? '관리자 권한 실행 요구됨' : 'ADMINISTRATOR PRIVILEGES REQUIRED'}
              </h2>
              <p className="text-[13px] text-slate-400 font-medium leading-relaxed">
                {lang === 'KO'
                  ? 'Windows 서비스 시작/중지, 시작 유형 변경 및 에디션 표준 프로필 적용을 위해 관리자 권한이 필요합니다.'
                  : 'Administrator privileges are required to start/stop Windows services, change startup types, and apply service profiles.'}
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={async () => {
                  const success = await systemApi.restartAsAdmin();
                  if (!success) {
                    await WinpeDialog.alert(
                      lang === 'KO'
                        ? '관리자 권한 요청에 실패했습니다. 마우스 우클릭 -> [관리자 권한으로 실행]을 선택해 주세요.'
                        : 'Failed to request elevation. Please right-click the app and choose [Run as Administrator].'
                    );
                  }
                }}
                className="w-full py-3.5 bg-rose-600 hover:bg-rose-500 active:scale-95 border border-rose-500/30 text-white rounded-2xl font-black text-[12px] uppercase tracking-widest shadow-lg shadow-rose-950/40 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <SYSTEM_ICONS.Refresh className="w-4 h-4" />
                {lang === 'KO' ? '관리자 권한으로 다시 실행' : 'RESTART WITH ADMIN PRIVILEGES'}
              </button>

              <button
                onClick={() => setIsAdminDismissed(true)}
                className="w-full py-2.5 text-slate-500 hover:text-slate-400 text-[10.5px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                {lang === 'KO' ? '제한 모드로 계속하기' : 'CONTINUE IN LIMITED MODE'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showRebootToast && (
        <RebootToast t={t} runSystemAction={runSystemAction} setShowRebootToast={setShowRebootToast} />
      )}

      <Header
        theme={theme}
        themeId={themeId}
        setThemeId={setThemeId}
        lang={lang}
        setLang={setLang}
        editionId={editionId || ''}
        isTooltipEnabled={isTooltipEnabled}
        setIsTooltipEnabled={setIsTooltipEnabled}
        targetDrive={targetDrive}
        setTargetDrive={setTargetDrive}
        onQuit={handleQuitApp}
      />

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div
          id="main-scroll-container"
          className={`flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar bg-gradient-to-b ${theme.bgFrom} to-transparent relative overflow-x-hidden`}
        >
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]" />

          <div className="max-w-5xl mx-auto pb-8 relative z-10">
            <div className="min-h-[400px] relative">
              {isExecuting && (
                <div className="fixed top-20 right-8 z-[200] flex items-center gap-4 px-6 py-3 bg-blue-600/90 backdrop-blur-xl text-white rounded-[24px] shadow-[0_20px_50px_rgba(37,99,235,0.4)] border border-white/20 animate-in fade-in slide-in-from-right-8 duration-500">
                  <div className="relative">
                    <div className="w-6 h-6 border-2 border-white/20 rounded-full" />
                    <div className="absolute inset-0 w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-black uppercase tracking-[0.2em] leading-none mb-1">
                      {lang === 'KO' ? '서비스 명령 실행 중' : 'EXECUTING SERVICE ACTION'}
                    </span>
                    <span className="text-[9px] font-bold text-white/60 uppercase tracking-widest animate-pulse">
                      {lang === 'KO' ? '상태 동기화 중...' : 'SYNCING SERVICE STATE...'}
                    </span>
                  </div>
                </div>
              )}

              <React.Suspense fallback={<LazyFallback message={lang === 'KO' ? '서비스 관리 모듈 로딩 중...' : 'Loading Service Manager...'} />}>
                <MicroAppErrorBoundary moduleId="services" moduleName="ServicesModule">
                  <ServicesTab
                    lang={lang}
                    runSystemAction={runSystemAction}
                    editionId={editionId}
                    winVersion={winVersion}
                    isExecuting={isExecuting}
                    hasPowerShell={hasPowerShell}
                  />
                </MicroAppErrorBoundary>
              </React.Suspense>
            </div>
          </div>
        </div>
      </main>

      <Footer theme={theme} />

      <style>{`
        .drag { -webkit-app-region: drag; }
        .no-drag { -webkit-app-region: no-drag; }
        input:focus { outline: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 8px !important; height: 16px !important; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.1) !important; border-radius: 10px !important; }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: var(--scrollbar-thumb, rgba(255,255,255,0.4)) !important;
          border-radius: 10px !important;
          border: 3px solid transparent !important;
          background-clip: content-box !important;
          transition: all 0.3s !important;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--scrollbar-thumb-hover, rgba(255,255,255,0.7)) !important;
          background-clip: content-box !important;
        }
        [data-theme='beige'] .custom-scrollbar {
          --scrollbar-thumb: rgba(0,0,0,0.3);
          --scrollbar-thumb-hover: rgba(0,0,0,0.5);
        }
        .custom-scrollbar { scrollbar-width: auto; }
      `}</style>

      <TooltipManager isEnabled={isTooltipEnabled} />

      <GitHubUpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        theme={theme}
        lang={lang}
        updateInfo={updateInfo}
        isChecking={isCheckingUpdate}
        onRecheck={() => handleCheckForUpdates(false)}
      />
    </div>
  );
};

export default App;
