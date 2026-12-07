import { useAppStore } from '@/store/useAppStore';

// Helper to safely escape HTML to prevent XSS
const escapeHtml = (str: string): string => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

let previousFocus: HTMLElement | null = null;

export const AppDialog = {
  _cleanup: () => {
    const existing = document.getElementById('app-dialog-root');
    if (existing) {
      existing.remove();
    }
    if (previousFocus && typeof previousFocus.focus === 'function') {
      try {
        previousFocus.focus();
      } catch {
        // Ignore focus errors
      }
    }
    previousFocus = null;
  },

  _init: (): HTMLDivElement => {
    AppDialog._cleanup();
    previousFocus = document.activeElement as HTMLElement | null;
    const root = document.createElement('div');
    root.id = 'app-dialog-root';
    root.className = 'fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950 font-sans animate-fade-in';
    return root;
  },

  alert: async (message: string, title?: string): Promise<void> => {
    return new Promise((resolve) => {
      const lang = useAppStore.getState().lang;
      const root = AppDialog._init();
      root.innerHTML = `
        <div role="dialog" aria-modal="true" class="bg-slate-900 border-2 border-blue-500/50 rounded-xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl animate-winpe-zoom">
          <div class="px-5 py-3.5 bg-slate-800 border-b border-slate-700 font-bold text-white text-[16px] flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-blue-400 shrink-0"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            ${escapeHtml(title || (lang === 'KO' ? '알림' : 'Alert'))}
          </div>
          <div class="p-5 text-slate-200 text-[14.5px] whitespace-pre-wrap leading-relaxed" style="word-break: keep-all;">${escapeHtml(message)}</div>
          <div class="p-4 bg-[#0f172a] border-t border-slate-800 flex justify-end">
            <button id="wp-alert-btn" class="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[13.5px] font-bold focus:outline-none focus:ring-2 focus:ring-blue-500">
              ${lang === 'KO' ? '확인' : 'OK'}
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(root);

      const cleanup = () => {
        AppDialog._cleanup();
        resolve();
      };

      const btn = document.getElementById('wp-alert-btn');
      if (btn) {
        btn.focus();
        btn.onclick = cleanup;
      }

      root.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
          e.preventDefault();
          cleanup();
        }
      };
      root.tabIndex = -1;
      root.focus();
      btn?.focus();
    });
  },

  confirm: async (message: string, title?: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const lang = useAppStore.getState().lang;
      const root = AppDialog._init();
      root.innerHTML = `
        <div role="dialog" aria-modal="true" class="bg-slate-900 border-2 border-amber-500/50 rounded-xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl animate-winpe-zoom">
          <div class="px-5 py-3.5 bg-slate-800 border-b border-slate-700 font-bold text-white text-[16px] flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-amber-400 shrink-0"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            ${escapeHtml(title || (lang === 'KO' ? '확인' : 'Confirm'))}
          </div>
          <div class="p-5 text-slate-200 text-[14.5px] whitespace-pre-wrap leading-relaxed" style="word-break: keep-all;">${escapeHtml(message)}</div>
          <div class="p-4 bg-[#0f172a] border-t border-slate-800 flex justify-end gap-3">
            <button id="wp-confirm-no" class="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-[13.5px] font-bold focus:outline-none focus:ring-2 focus:ring-slate-500">
              ${lang === 'KO' ? '아니오' : 'No'}
            </button>
            <button id="wp-confirm-yes" class="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[13.5px] font-bold focus:outline-none focus:ring-2 focus:ring-amber-500">
              ${lang === 'KO' ? '예' : 'Yes'}
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(root);

      const cleanup = (result: boolean) => {
        AppDialog._cleanup();
        resolve(result);
      };

      const btnYes = document.getElementById('wp-confirm-yes');
      const btnNo = document.getElementById('wp-confirm-no');

      if (btnYes) btnYes.onclick = () => cleanup(true);
      if (btnNo) btnNo.onclick = () => cleanup(false);

      root.onkeydown = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          cleanup(false);
        } else if (e.key === 'Enter') {
          if (document.activeElement === btnNo) {
            e.preventDefault();
            cleanup(false);
          } else {
            e.preventDefault();
            cleanup(true);
          }
        }
      };

      root.tabIndex = -1;
      root.focus();
      btnNo?.focus();
    });
  }
};

export const WinpeDialog = AppDialog;
