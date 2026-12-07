import React from 'react';
import { ThemeConfig } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { systemApi } from '@/services/systemApi';
import { WinpeDialog } from '@/lib/winpeDialog';
import { SYSTEM_ICONS } from '@/components/Icons';
import { APP_META } from '@/constants/appMeta';

interface FooterProps {
  theme: ThemeConfig;
}

const Footer: React.FC<FooterProps> = ({ theme }) => {
  const { lang, isAdmin } = useAppStore();

  const handleOpenLink = (e: React.MouseEvent<HTMLAnchorElement>, url: string) => {
    e.preventDefault();
    void systemApi.openExternalUrl(url);
  };

  return (
    <footer className={`h-11 ${theme.isLight ? 'bg-white' : 'bg-black'} border-t ${theme.border} px-4 sm:px-6 flex items-center justify-between text-[10px] text-slate-500 font-mono tracking-wider font-black relative z-40`}>
      {/* Left: Version, Developer, Copyright & Affiliated Company */}
      <div className="flex gap-3 items-center shrink-0">
        <span className={`${theme.isLight ? 'text-slate-800' : 'text-white'} font-black italic tracking-tighter text-xs`}>
          {APP_META.appName} {APP_META.versionTag}
        </span>
        <span className="hidden xl:inline text-slate-500 text-[10px] font-bold">
          {lang === 'KO'
            ? `개발·저작권: ${APP_META.developer} • 소속회사: ${APP_META.companyName}`
            : `Dev & © ${APP_META.copyright} • Company: ${APP_META.companyName}`}
        </span>
      </div>

      {/* Center: Administrator Privilege Check */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 mx-2 uppercase">
        {isAdmin === true ? (
          <div
            data-tooltip-title={lang === 'KO' ? '관리자 권한 실행 확인됨 (ADMIN)' : 'Administrator Privileges Confirmed'}
            data-tooltip-desc={
              lang === 'KO'
                ? '시스템 관리자(Administrator) 권한으로 실행 중입니다. Windows 서비스 시작/중지, 시작 유형 변경 및 에디션 프로필 적용을 제한 없이 사용할 수 있습니다.'
                : 'Running with full Administrator privileges. Service start/stop, startup type changes, and edition profile recovery are unrestricted.'
            }
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border transition-all cursor-default select-none shadow-sm ${
              theme.isLight
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            }`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500/50" />
            <SYSTEM_ICONS.Shield className="w-3 h-3 text-emerald-500" />
            <span className="font-black tracking-tight">{lang === 'KO' ? '관리자 권한' : 'ADMIN'}</span>
          </div>
        ) : isAdmin === false ? (
          <button
            onClick={async () => {
              const ok = await WinpeDialog.confirm(
                lang === 'KO'
                  ? 'Windows 서비스 제어 및 시작 유형 변경 작업을 수행하려면 관리자 권한이 필요합니다.\n관리자 권한(UAC)으로 프로그램을 재실행하시겠습니까?'
                  : 'Administrator privileges are required for Windows service control and startup type changes.\nRestart with Administrator privileges (UAC)?'
              );
              if (ok) {
                await systemApi.restartAsAdmin();
              }
            }}
            data-tooltip-title={lang === 'KO' ? '일반 권한 실행 중 (클릭하여 승격)' : 'Standard User (Click to Elevate)'}
            data-tooltip-desc={
              lang === 'KO'
                ? '현재 일반 사용자 권한으로 실행 중입니다. 클릭하면 UAC 관리자 권한으로 프로그램을 즉시 재실행합니다.'
                : 'Running with standard user permissions. Click to restart with Administrator privileges.'
            }
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95 ${
              theme.isLight
                ? 'bg-rose-50 border-rose-300 text-rose-800 animate-pulse hover:bg-rose-100'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-300 animate-pulse hover:bg-rose-500/25'
            }`}
          >
            <SYSTEM_ICONS.Warning className="w-3 h-3 text-rose-500" />
            <span className="font-black tracking-tight">{lang === 'KO' ? '일반 권한 (승격)' : 'USER (Elevate)'}</span>
          </button>
        ) : (
          <div
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border transition-all ${
              theme.isLight
                ? 'bg-slate-100 border-slate-300 text-slate-600'
                : 'bg-slate-800/40 border-white/5 text-slate-400'
            }`}
          >
            <SYSTEM_ICONS.Refresh className="w-3 h-3 text-slate-400 animate-spin" />
            <span className="font-semibold tracking-tight">{lang === 'KO' ? '권한 확인 중...' : 'Verifying...'}</span>
          </div>
        )}
      </div>

      {/* Right: External Official Channels */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 justify-end">
        <a
          href={APP_META.companyUrl}
          onClick={(e) => handleOpenLink(e, APP_META.companyUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className={`px-2 py-0.5 rounded border transition-all text-[10px] font-bold flex items-center gap-1 no-drag ${
            theme.isLight
              ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
          title={`${lang === 'KO' ? '소속회사' : 'Company'}: ${APP_META.companyName} (${APP_META.companyUrl})`}
        >
          <span>{APP_META.companyShort}</span>
          <span className="text-[9px] opacity-60 hidden sm:inline">{lang === 'KO' ? '소속' : 'Corp'}</span>
        </a>

        <a
          href={APP_META.blogUrl}
          onClick={(e) => handleOpenLink(e, APP_META.blogUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className={`px-2 py-0.5 rounded border transition-all text-[10px] font-bold flex items-center gap-1 no-drag ${
            theme.isLight
              ? 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100'
              : 'bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20'
          }`}
          title={`${lang === 'KO' ? '공식 구글 블로그' : 'Official Google Blog'}: ${APP_META.blogUrl}`}
        >
          <span>Blog</span>
          <span className="text-[9px] opacity-60 hidden sm:inline">{lang === 'KO' ? '블로그' : 'Blog'}</span>
        </a>

        <a
          href={APP_META.githubProfileUrl}
          onClick={(e) => handleOpenLink(e, APP_META.githubProfileUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className={`px-2 py-0.5 rounded border transition-all text-[10px] font-bold flex items-center gap-1 no-drag ${
            theme.isLight
              ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
              : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/20 hover:text-white'
          }`}
          title={`GitHub: ${APP_META.githubProfileUrl}`}
        >
          <span>GitHub</span>
          <span className="text-[9px] opacity-60 hidden sm:inline">{lang === 'KO' ? '저장소' : 'Repo'}</span>
        </a>

        <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-extrabold">
          <span className="text-[9px] text-slate-400">{lang === 'KO' ? '개발자:' : 'Dev:'}</span>
          <span>{APP_META.developer}</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
