import { getPowerShellCommandForAction } from './powerShellCommands';
import { WinpeDialog } from '@/lib/winpeDialog';
import { logService } from './logService';
import { useAppStore } from '@/store/useAppStore';
import { mockDataStore } from './mockDataStore';

const isTauri = () => {
  return typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__ !== undefined;
};

const invoke = async <T = unknown>(cmd: string, args?: any): Promise<T> => {
  if (!isTauri()) {
    console.warn(`[Tauri Mock] invoke called for ${cmd}`, args);
    return Promise.resolve({} as T);
  }
  try {
    const { invoke: tauriInvoke } = await import('@tauri-apps/api/core');
    return await tauriInvoke<T>(cmd, args);
  } catch (e) {
    console.error('Tauri invoke error', e);
    throw e;
  }
};

let commandQueue: Promise<any> = Promise.resolve();

const applyMockBatchCommands = (cmds: string[]): number => {
  let svcs = mockDataStore.getServices();
  let updatedCount = 0;

  for (const rawCmd of cmds) {
    const segments = String(rawCmd).split(';').map(s => s.trim()).filter(Boolean);
    for (const seg of segments) {
      const setMatch = seg.match(/Set-Service\s+-Name\s+"?([^"\s]+)"?\s+-StartupType\s+(Automatic|Manual|Disabled|AutomaticDelayedStart)/i);
      if (setMatch) {
        const targetName = setMatch[1].toLowerCase();
        const nextType = setMatch[2];
        svcs = svcs.map(s => {
          if (s.Name.toLowerCase() === targetName) {
            updatedCount++;
            return {
              ...s,
              StartType: nextType === 'AutomaticDelayedStart' ? 'Automatic' : nextType,
              Status: nextType.toLowerCase() === 'disabled' ? 'Stopped' : s.Status
            };
          }
          return s;
        });
      }

      const startMatch = seg.match(/Start-Service\s+-Name\s+"?([^"\s]+)"?/i);
      if (startMatch) {
        const targetName = startMatch[1].toLowerCase();
        svcs = svcs.map(s => {
          if (s.Name.toLowerCase() === targetName) {
            updatedCount++;
            return { ...s, Status: 'Running' };
          }
          return s;
        });
      }

      const stopMatch = seg.match(/Stop-Service\s+-Name\s+"?([^"\s]+)"?/i);
      if (stopMatch) {
        const targetName = stopMatch[1].toLowerCase();
        svcs = svcs.map(s => {
          if (s.Name.toLowerCase() === targetName) {
            updatedCount++;
            return { ...s, Status: 'Stopped' };
          }
          return s;
        });
      }
    }
  }

  mockDataStore.saveServices(svcs);
  return updatedCount;
};

const getWebMockResponse = (action: string, script?: string): string => {
  const normAction = (action || '').toLowerCase();
  const normScript = (script || '').toLowerCase();

  if (normScript.includes('===bootstrap_data===') || normScript.includes('bootstrap_data')) {
    return [
      '===BOOTSTRAP_DATA===',
      'IS_PE=NO',
      'TARGET_DRIVE=C:',
      'EDITION=Professional',
      'VERSION=26H2',
      'CAPTION=Windows 11 Pro',
      'USER=Administrator',
      'IS_ADMIN=YES',
      'BASE_DIR=C:\\AhBiYout_Data',
      'WIN_DRIVES=C|Windows 11 Pro|26H2'
    ].join('\n');
  }

  if (normAction === 'get-services-list' || normScript.includes('get-service |')) {
    return JSON.stringify(mockDataStore.getServices());
  }

  if (normAction === 'scm-services-query') {
    return JSON.stringify(mockDataStore.getServices());
  }

  if (normAction === 'open-admin-tools') {
    return 'Mock: Windows Administrative Tools (services.msc / admintools) launched.';
  }

  if (normAction === 'open-log-folder') {
    return 'Mock: Log folder opened.';
  }

  if (normAction === 'system-reboot') {
    return 'Mock: System reboot scheduled.';
  }

  return `[Mock Action Run] Action '${action}' completed successfully.`;
};

export const systemApi = {
  runPowerShell: async (script: string, actionName?: string): Promise<{ success: boolean; output?: string; error?: string }> => {
    return new Promise((resolve) => {
      commandQueue = commandQueue
        .then(async () => {
          try {
            const timeoutMs = 25000;
            let timer: ReturnType<typeof setTimeout> | null = null;
            const timeoutPromise = new Promise<{ success: boolean; error: string }>((res) => {
              timer = setTimeout(() => {
                res({ success: false, error: `Command execution timed out after ${timeoutMs / 1000}s` });
              }, timeoutMs);
            });

            const executionPromise = systemApi._executePowerShell(script, actionName);
            const result = await Promise.race([executionPromise, timeoutPromise]);
            if (timer) clearTimeout(timer);
            return result;
          } catch (err: any) {
            return { success: false, error: err?.toString() || 'PowerShell execution error' };
          }
        })
        .catch(async (err) => {
          try {
            return await systemApi._executePowerShell(script, actionName);
          } catch (innerErr: any) {
            return { success: false, error: innerErr?.toString() || err?.toString() };
          }
        })
        .then((result) => {
          resolve(result);
        });
    });
  },

  _executePowerShell: async (script: string, actionName?: string): Promise<{ success: boolean; output?: string; error?: string }> => {
    const startTime = Date.now();
    const logTitle = actionName || 'PowerShell Execution';

    if (isTauri()) {
      try {
        const result = await invoke<{ success: boolean; output?: string; error?: string }>('run_powershell', { script });
        const duration = Date.now() - startTime;
        if (result.success) {
          logService.cmd(`${logTitle} (Success, ${duration}ms)`, script, actionName);
        } else {
          logService.error(`${logTitle} Failed (${duration}ms)`, result.error || 'Unknown error');
        }
        return result;
      } catch (error: any) {
        logService.error(`${logTitle} Syntax/Invoke Error`, error.toString());
        return { success: false, error: error.toString() };
      }
    } else if (window.electron) {
      const result = await window.electron.runPowerShell(script);
      const duration = Date.now() - startTime;
      if (result.success) {
        logService.cmd(`${logTitle} (Success, ${duration}ms)`, script, actionName);
      } else {
        logService.error(`${logTitle} Failed (${duration}ms)`, result.error);
      }
      return result;
    }

    logService.info(`[Mock] ${logTitle}`, script);
    const mockOutput = getWebMockResponse(actionName || '', script);
    return { success: true, output: mockOutput };
  },

  runNativeCpp: async (action: string, payload?: any): Promise<{ success: boolean; output?: string; error?: string }> => {
    const startTime = Date.now();
    let processedPayload = payload;
    if (payload && typeof payload === 'object') {
      processedPayload = { ...payload };
      if (processedPayload.cmd && typeof processedPayload.cmd === 'object') {
        processedPayload.cmd = processedPayload.cmd.ps || processedPayload.cmd.cmd;
      }
    }
    const payloadStr = processedPayload ? JSON.stringify(processedPayload) : '';
    const logTitle = `C++ Native Sidecar [${action}]`;

    const parseSidecarOutput = (result: any) => {
      if (result && typeof result.output === 'string') {
        const trimmed = result.output.trim();
        if (
          trimmed.startsWith('[C++ Native Bridge') ||
          trimmed.includes('IPC Delay:') ||
          trimmed.includes('Dispatch Latency:') ||
          trimmed.includes('Process Block:')
        ) {
          return {
            success: false,
            output: '',
            error: `C++ Sidecar binary is missing or simulated. Action '${action}' will failover to fallback engine.`
          };
        }
        if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
          try {
            const parsed = JSON.parse(trimmed);
            if (parsed && typeof parsed === 'object' && 'success' in parsed) {
              const outputVal =
                parsed.output !== undefined && parsed.output !== null
                  ? typeof parsed.output === 'string'
                    ? parsed.output
                    : JSON.stringify(parsed.output)
                  : trimmed;
              return {
                success: parsed.success,
                output: outputVal,
                error: parsed.error || ''
              };
            }
          } catch {
            // ignore parse fallback
          }
        }
      }
      return result;
    };

    if (isTauri()) {
      try {
        const result = await invoke<{ success: boolean; output?: string; error?: string }>('run_cpp_sidecar', {
          action,
          payloadJson: payloadStr
        });
        const duration = Date.now() - startTime;
        const processed = parseSidecarOutput(result);
        if (processed.success) {
          logService.cmd(`${logTitle} (Success, ${duration}ms)`, 'C++ native command dispatched successfully.');
        } else {
          logService.warn(`${logTitle} Failover (${duration}ms)`, processed.error || 'Unknown C++ Sidecar Error');
        }
        return processed;
      } catch (error: any) {
        logService.error(`${logTitle} Invoke Error`, error.toString());
        return { success: false, error: error.toString() };
      }
    } else if (window.electron && window.electron.runCppSidecar) {
      try {
        const result = await window.electron.runCppSidecar(action, payload);
        const duration = Date.now() - startTime;
        const processed = parseSidecarOutput(result);
        if (processed.success) {
          logService.cmd(`${logTitle} (Success, ${duration}ms)`, 'C++ native command dispatched successfully.');
        } else {
          logService.warn(`${logTitle} Failover (${duration}ms)`, processed.error || 'Unknown error');
        }
        return processed;
      } catch (error: any) {
        logService.error(`${logTitle} Electron Invoke Error`, error.toString());
        return { success: false, error: error.toString() };
      }
    }

    const mockOutput = getWebMockResponse(action, payloadStr);
    logService.cmd(`${logTitle} (Success, 1ms)`, 'C++ native mockup runner dispatched.');
    return { success: true, output: mockOutput };
  },

  executeSystemAction: async (action: string, payload?: any): Promise<{ success: boolean; output?: string; error?: string }> => {
    if (!isTauri() && !window.electron) {
      if (action === 'get-services-list') {
        return { success: true, output: JSON.stringify(mockDataStore.getServices()) };
      }

      if (action === 'service-control') {
        const name = payload?.name;
        const svcAction = payload?.action;
        const startType = payload?.startType;
        let svcs = mockDataStore.getServices();
        svcs = svcs.map((s) => {
          if (s.Name.toLowerCase() === name?.toLowerCase()) {
            let nextStatus = s.Status;
            let nextStartType = s.StartType;
            if (svcAction === 'start') nextStatus = 'Running';
            if (svcAction === 'stop') nextStatus = 'Stopped';
            if (svcAction === 'restart') nextStatus = 'Running';
            if (svcAction === 'disable') {
              nextStartType = 'Disabled';
              nextStatus = 'Stopped';
            }
            if (svcAction === 'enable' || svcAction === 'auto') {
              nextStartType = 'Automatic';
              nextStatus = 'Running';
            }
            if (svcAction === 'manual') {
              nextStartType = 'Manual';
            }
            if (svcAction === 'set-starttype' && startType) {
              nextStartType = startType;
              if (startType === 'Disabled') nextStatus = 'Stopped';
            }
            return { ...s, Status: nextStatus, StartType: nextStartType };
          }
          return s;
        });
        mockDataStore.saveServices(svcs);
        return { success: true, output: `[Mock] Service ${name} updated: ${svcAction || startType}` };
      }

      if (action === 'smart-service-recovery' || action === 'apply-edition-profile') {
        const cmds = Array.isArray(payload?.cmds) ? payload.cmds : [];
        const updated = applyMockBatchCommands(cmds);
        return {
          success: true,
          output: `[Mock] Applied ${cmds.length} service configuration command(s) (${updated} service state updates).`
        };
      }

      if (action === 'open-admin-tools' || action === 'open-log-folder' || action === 'system-reboot') {
        return { success: true, output: getWebMockResponse(action) };
      }
    }

    const engine = useAppStore.getState().executionEngine;
    if (engine === 'cpp') {
      try {
        const res = await systemApi.runNativeCpp(action, payload);
        if (res && res.success) {
          return res;
        }
        logService.warn(`[SystemAPI] Native C++ execution yielded non-success for [${action}]. Failing over to PowerShell.`);
      } catch (err: any) {
        logService.error(`[SystemAPI] Native C++ execution exception on [${action}]: ${err.toString()}.`);
      }
    }

    if (!isTauri() && window.electron && window.electron.executeSystemAction) {
      try {
        const fallbackCmd = getPowerShellCommandForAction(action, payload);
        const enrichedPayload = payload ? { ...payload } : {};
        if (fallbackCmd && !enrichedPayload.cmd) {
          enrichedPayload.cmd = { ps: fallbackCmd, cmd: fallbackCmd };
        }
        const result = await window.electron.executeSystemAction(action, enrichedPayload);
        if (result && result.commandUsed) {
          logService.cmd(`[Electron Action] ${action}`, result.commandUsed);
        }
        return result;
      } catch (err: any) {
        return { success: false, error: err.toString() };
      }
    }

    let cmd = getPowerShellCommandForAction(action, payload);
    if (cmd && typeof cmd !== 'string') {
      cmd = (cmd as any).ps || (cmd as any).cmd;
    }
    if (!cmd && payload && payload.cmd) {
      cmd = typeof payload.cmd === 'string' ? payload.cmd : payload.cmd.ps || payload.cmd.cmd;
    }
    if (!cmd) {
      logService.warn(`[SystemAPI] No command generated for action: ${action}`, JSON.stringify(payload));
      return { success: false, error: `Internal Error: No command mapped for action ${action}` };
    }
    return await systemApi.runPowerShell(cmd, action);
  },

  getPath: async (name: string): Promise<string> => {
    if (isTauri()) {
      try {
        return await invoke<string>('get_path', { name });
      } catch {
        return `C:\\Program Files\\AhBi_Service_Manager\\${name}`;
      }
    } else if (window.electron) {
      return await window.electron.getPath(name);
    }
    return `C:\\Program Files\\AhBi_Service_Manager\\${name}`;
  },

  showOpenDialog: async (options: any): Promise<{ canceled: boolean; filePaths: string[] }> => {
    if (isTauri()) {
      try {
        const { open } = await import('@tauri-apps/plugin-dialog');
        const selected = await open({
          directory: options.properties?.includes('openDirectory'),
          multiple: options.properties?.includes('multiSelections'),
          filters: options.filters?.map((f: any) => ({ name: f.name, extensions: f.extensions }))
        });
        if (selected === null) {
          return { canceled: true, filePaths: [] };
        }
        return { canceled: false, filePaths: Array.isArray(selected) ? selected : [selected] };
      } catch (error) {
        console.error(error);
        return { canceled: true, filePaths: [] };
      }
    } else if (window.electron && window.electron.showOpenDialog) {
      return await window.electron.showOpenDialog(options);
    }

    const res = await WinpeDialog.explorer({
      title: options.title,
      defaultPath: options.defaultPath,
      properties: options.properties,
      filters: options.filters,
      isSave: false
    });
    return {
      canceled: res.canceled,
      filePaths: res.filePaths || []
    };
  },

  runCmd: async (cmd: string): Promise<{ success: boolean; output?: string; error?: string }> => {
    if (isTauri()) {
      try {
        return await invoke<{ success: boolean; output?: string; error?: string }>('run_powershell', {
          script: `cmd.exe /c "${cmd}"`
        });
      } catch (error: any) {
        return { success: false, error: error.toString() };
      }
    }
    if (window.electron && window.electron.runCmd) {
      return await window.electron.runCmd(cmd);
    }
    return { success: true, output: `Web Console CMD Execute Simulated: ${cmd}` };
  },

  showSaveDialog: async (options: any): Promise<{ canceled: boolean; filePath?: string }> => {
    if (isTauri()) {
      try {
        const { save } = await import('@tauri-apps/plugin-dialog');
        const filePath = await save({
          filters: options.filters?.map((f: any) => ({ name: f.name, extensions: f.extensions }))
        });
        if (filePath === null) {
          return { canceled: true };
        }
        return { canceled: false, filePath };
      } catch (error) {
        console.error(error);
        return { canceled: true };
      }
    } else if (window.electron && window.electron.showSaveDialog) {
      return await window.electron.showSaveDialog(options);
    }

    const res = await WinpeDialog.explorer({
      title: options.title,
      defaultPath: options.defaultPath,
      properties: options.properties,
      filters: options.filters,
      isSave: true
    });
    return {
      canceled: res.canceled,
      filePath: res.filePath
    };
  },

  saveFile: async (data: { filename: string; content: string; folder?: string }): Promise<{ success: boolean; path?: string; error?: string }> => {
    if (isTauri()) {
      try {
        return await invoke<{ success: boolean; path?: string; error?: string }>('save_file', data);
      } catch (error: any) {
        return { success: false, error: error.toString() };
      }
    } else if (window.electron && window.electron.saveFile) {
      return await window.electron.saveFile(data);
    }
    return { success: false, error: 'Not implemented' };
  },

  quitApp: async () => {
    try {
      if (isTauri()) {
        try {
          await invoke('quit_app');
        } catch {
          const { getCurrentWindow } = await import('@tauri-apps/api/window');
          const appWindow = getCurrentWindow();
          await appWindow.close();
        }
      } else if (window.electron && typeof window.electron.quitApp === 'function') {
        window.electron.quitApp();
      } else if (typeof window !== 'undefined') {
        window.close();
      }
    } catch (err) {
      console.error('Failed to quit app:', err);
    }
  },

  cleanupAndQuit: async (baseDir: string) => {
    if (isTauri()) {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      const appWindow = getCurrentWindow();
      await appWindow.close();
    } else if (window.electron && window.electron.cleanupAndQuit) {
      window.electron.cleanupAndQuit(baseDir);
    }
  },

  minimizeApp: async () => {
    if (isTauri()) {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      const appWindow = getCurrentWindow();
      await appWindow.minimize();
    } else if (window.electron) {
      window.electron.minimizeApp();
    }
  },

  maximizeApp: async () => {
    if (isTauri()) {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      const appWindow = getCurrentWindow();
      await appWindow.toggleMaximize();
    } else if (window.electron) {
      window.electron.maximizeApp();
    }
  },

  restartAsAdmin: async (): Promise<boolean> => {
    if (isTauri()) {
      try {
        const res = await invoke<{ success: boolean; error?: string }>('restart_as_admin');
        if (res && res.success) return true;
      } catch (err) {
        console.warn('Tauri restart_as_admin command not available, falling back to powershell:', err);
      }
      try {
        const exePath = await systemApi.getPath('exe');
        if (exePath && exePath !== '') {
          const psScript = `Start-Process -FilePath "${exePath.replace(/"/g, '`"')}" -Verb RunAs`;
          await systemApi.runPowerShell(psScript);
          const { getCurrentWindow } = await import('@tauri-apps/api/window');
          const appWindow = getCurrentWindow();
          await appWindow.close();
          return true;
        }
      } catch (err) {
        console.error('Failed to restart as admin in Tauri:', err);
      }
      return false;
    } else if (window.electron && window.electron.restartAsAdmin) {
      const res = await window.electron.restartAsAdmin();
      return res.success;
    }
    return true;
  },

  checkIsAdmin: async (): Promise<boolean> => {
    if (isTauri()) {
      try {
        const adminRes = await invoke<boolean>('check_is_admin');
        if (typeof adminRes === 'boolean') return adminRes;
      } catch {
        try {
          const res = await invoke<{ success: boolean; output?: string }>('run_powershell', {
            script: '([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)'
          });
          if (res && res.output) {
            return res.output.trim().toLowerCase() === 'true';
          }
        } catch {}
      }
    } else if (window.electron && window.electron.checkIsAdmin) {
      try {
        return await window.electron.checkIsAdmin();
      } catch {
        return true;
      }
    }
    return true;
  },

  nativeScmOpt: {
    queryServices: async () => {
      const res = await systemApi.runNativeCpp('scm-services-query');
      if (res.success && res.output) {
        try {
          return JSON.parse(res.output);
        } catch {}
      }
      return [];
    },
    optimizeTelemetry: async () => {
      return await systemApi.runNativeCpp('scm-telemetry-optimize');
    },
    restoreServices: async () => {
      return await systemApi.runNativeCpp('scm-telemetry-restore');
    }
  }
};
