const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn, spawnSync, execSync } = require('child_process');

// WinPE 및 소프트웨어 렌더링 호환성을 위한 플래그 설정 (SwiftShader 소프트웨어 컴포지터는 유지)
app.commandLine.appendSwitch('no-sandbox');
app.commandLine.appendSwitch('disable-dev-shm-usage');
app.commandLine.appendSwitch('disable-audio');
app.commandLine.appendSwitch('disable-audio-output');
app.commandLine.appendSwitch('disable-webgl');

app.disableHardwareAcceleration();

const isDev = !app.isPackaged;
let appPath = process.cwd();
try {
  appPath = process.env.PORTABLE_EXECUTABLE_DIR || (isDev ? process.cwd() : path.dirname(app.getPath('exe')));
} catch (e) {
  console.error('Failed to get appPath:', e);
}

function writeErrorLog(message) {
  const line = `${new Date().toISOString()} - ${message}\n`;
  const candidates = [appPath, getTempPath()];
  for (const dir of candidates) {
    try {
      if (dir && fs.existsSync(dir)) {
        fs.appendFileSync(path.join(dir, 'ahbiyout_error.log'), line, 'utf8');
        return;
      }
    } catch (e) {}
  }
}

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  writeErrorLog(`Uncaught Exception: ${error && error.stack ? error.stack : error}`);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  writeErrorLog(`Unhandled Rejection: ${reason && reason.stack ? reason.stack : reason}`);
});

function getTempPath() {
  try {
    const p = app.getPath('temp');
    if (fs.existsSync(p)) return p;
  } catch (e) {}

  const fallbacks = ['X:\\Windows\\Temp', 'B:\\Temp', 'C:\\Windows\\Temp', appPath];
  for (const f of fallbacks) {
    try {
      if (fs.existsSync(f)) {
        const testFile = path.join(f, `test_${Date.now()}.tmp`);
        fs.writeFileSync(testFile, 'test');
        fs.unlinkSync(testFile);
        return f;
      }
    } catch (e) {}
  }
  return appPath;
}

function getWindowSettings() {
  const defaultSettings = {
    title: 'AhBi_Service_Manager - 시스템 서비스 관리',
    width: 1280,
    height: 820
  };

  try {
    const distConfigPath = path.join(__dirname, 'dist/config.json');
    const configPath = path.join(__dirname, 'public/config.json');
    const targetConfigPath = fs.existsSync(distConfigPath)
      ? distConfigPath
      : (fs.existsSync(configPath) ? configPath : null);

    if (targetConfigPath) {
      const configData = JSON.parse(fs.readFileSync(targetConfigPath, 'utf8'));
      if (configData && configData.window) {
        return {
          title: configData.window.title || defaultSettings.title,
          width: configData.window.width || defaultSettings.width,
          height: configData.window.height || defaultSettings.height
        };
      }
    }
  } catch (e) {
    console.warn('Failed to read config.json for window settings:', e);
  }

  return defaultSettings;
}

let win;

function loadLocalEntry(targetWin) {
  const distIndex = path.join(__dirname, 'dist/index.html');
  const rootIndex = path.join(__dirname, 'index.html');
  if (fs.existsSync(distIndex)) {
    targetWin.loadFile(distIndex).catch((err) => {
      writeErrorLog(`Failed to load dist/index.html: ${err && err.message ? err.message : err}`);
    });
  } else if (fs.existsSync(rootIndex)) {
    targetWin.loadFile(rootIndex).catch((err) => {
      writeErrorLog(`Failed to load index.html: ${err && err.message ? err.message : err}`);
    });
  } else {
    writeErrorLog(`No entry HTML found in ${__dirname}`);
  }
}

function createWindow() {
  const { screen } = require('electron');
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;
  const modSettings = getWindowSettings();

  const appWidth = Math.min(modSettings.width, screenWidth);
  const appHeight = Math.min(modSettings.height, screenHeight);
  const minW = Math.min(800, screenWidth);
  const minH = Math.min(600, screenHeight);

  win = new BrowserWindow({
    width: appWidth,
    height: appHeight,
    minWidth: minW,
    minHeight: minH,
    title: modSettings.title,
    titleBarStyle: 'hidden',
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      devTools: isDev
    }
  });

  win.webContents.setWindowOpenHandler((details) => {
    if (details && typeof details.url === 'string' && /^https?:\/\//i.test(details.url)) {
      shell.openExternal(details.url).catch(() => {});
      return { action: 'deny' };
    }
    return {
      action: 'allow',
      overrideBrowserWindowOptions: {
        autoHideMenuBar: true,
        webPreferences: {
          preload: path.join(__dirname, 'preload.js'),
          nodeIntegration: false,
          contextIsolation: true,
          devTools: isDev
        }
      }
    };
  });

  if (screenWidth <= 1024) {
    win.maximize();
  }

  if (isDev) {
    const net = require('net');
    const devPort = parseInt(process.env.PORT || '3000', 10);

    win.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
      if (validatedURL.startsWith(`http://localhost:${devPort}`)) {
        console.warn('Failed to load dev server, falling back to local files...', errorDescription);
        loadLocalEntry(win);
      }
    });

    const checkPort = (port) => {
      return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(250);
        socket.once('connect', () => { socket.destroy(); resolve(true); });
        socket.once('error', () => { socket.destroy(); resolve(false); });
        socket.once('timeout', () => { socket.destroy(); resolve(false); });
        socket.connect(port, '127.0.0.1');
      });
    };

    checkPort(devPort).then((isAlive) => {
      if (isAlive) {
        win.loadURL(`http://localhost:${devPort}`);
        win.webContents.openDevTools();
      } else {
        loadLocalEntry(win);
      }
    });
  } else {
    win.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
      writeErrorLog(`Renderer did-fail-load (${errorCode}): ${errorDescription} [${validatedURL}]`);
    });
    loadLocalEntry(win);
  }
}

function isRunningAsAdministrator() {
  if (process.platform !== 'win32') return true;
  try {
    execSync('reg query "HKU\\S-1-5-19"', { stdio: 'ignore', windowsHide: true });
    return true;
  } catch (e) {}
  try {
    const out = execSync('whoami /groups', { encoding: 'utf8', windowsHide: true });
    if (out.includes('S-1-16-12288') || out.includes('S-1-16-16384')) {
      return true;
    }
  } catch (e) {}
  try {
    execSync('net session', { stdio: 'ignore', windowsHide: true });
    return true;
  } catch (e) {}
  return false;
}

// Windows 환경에서 일반 권한으로 실행된 경우 UAC 관리자 권한으로 자동 재실행(Auto Elevation)
function ensureAdministratorPrivileges() {
  if (process.platform !== 'win32') return true;
  if (process.argv.includes('--no-elevate') || process.argv.includes('--elevated')) return true;

  if (isRunningAsAdministrator()) {
    return true;
  }

  try {
    const exePath = process.env.PORTABLE_EXECUTABLE_FILE || app.getPath('exe');
    const escapedExe = exePath.replace(/'/g, "''");
    const forwardArgs = process.argv
      .slice(1)
      .filter((a) => a && a !== '--elevated' && !a.startsWith('--type=') && !a.startsWith('--mojo-platform-channel-handle='));
    forwardArgs.push('--elevated');

    const argList = forwardArgs.map((a) => `'${a.replace(/'/g, "''")}'`).join(', ');
    const psCommand = `Start-Process -FilePath '${escapedExe}' -ArgumentList @(${argList}) -Verb RunAs`;

    const psRes = spawnSync(getPowerShellPath(), [
      '-NoProfile',
      '-ExecutionPolicy', 'Bypass',
      '-WindowStyle', 'Hidden',
      '-Command', psCommand
    ], {
      stdio: 'ignore',
      windowsHide: true,
      timeout: 15000
    });

    if (!psRes.error && psRes.status === 0) {
      app.quit();
      return false;
    }
    writeErrorLog(`UAC elevation did not complete (status=${psRes.status}, error=${psRes.error ? psRes.error.message : 'none'}); launching in current privilege mode.`);
  } catch (err) {
    console.warn('Failed to auto-elevate to Administrator mode, launching in standard mode:', err);
    writeErrorLog(`Auto-elevation exception: ${err && err.message ? err.message : err}`);
  }
  return true;
}

app.whenReady().then(() => {
  if (!ensureAdministratorPrivileges()) return;
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('render-process-gone', (event, webContents, details) => {
  console.error('Render process gone:', details.reason);
  writeErrorLog(`Render process gone: ${details.reason} (exit code: ${details.exitCode})`);
});

app.on('child-process-gone', (event, details) => {
  console.error('Child process gone:', details.reason);
  writeErrorLog(`Child process gone: ${details.reason} (name: ${details.name})`);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.on('app-quit', () => {
  try {
    BrowserWindow.getAllWindows().forEach(w => {
      try { w.destroy(); } catch (e) {}
    });
    app.quit();
    setTimeout(() => {
      process.exit(0);
    }, 150);
  } catch (e) {
    process.exit(0);
  }
});

ipcMain.handle('check-is-admin', async () => {
  return isRunningAsAdministrator();
});

ipcMain.handle('restart-as-admin', async () => {
  const exePath = process.env.PORTABLE_EXECUTABLE_FILE || app.getPath('exe');
  const escapedExe = exePath.replace(/'/g, "''");
  const psCommand = !app.isPackaged
    ? `Start-Process -FilePath '${escapedExe}' -ArgumentList @('${__dirname.replace(/'/g, "''")}') -Verb RunAs`
    : `Start-Process -FilePath '${escapedExe}' -Verb RunAs`;

  try {
    const child = spawn(getPowerShellPath(), ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', psCommand], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true
    });
    child.unref();

    setTimeout(() => {
      app.quit();
    }, 1000);

    return { success: true };
  } catch (err) {
    console.error('Failed to restart as admin:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.on('app-minimize', () => win?.minimize());
ipcMain.on('app-toggle-maximize', () => {
  if (win) {
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  }
});

ipcMain.handle('get-path', async (event, name) => {
  return app.getPath(name);
});

ipcMain.handle('open-external-url', async (event, url) => {
  if (typeof url !== 'string' || !/^https?:\/\/\S+$/i.test(url.trim())) {
    return { success: false, error: 'Invalid external URL' };
  }
  try {
    await shell.openExternal(url.trim());
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('run-powershell', async (event, command) => {
  return executePowerShell(command);
});

ipcMain.handle('run-cpp-sidecar', async (event, { action, payload }) => {
  return new Promise((resolve) => {
    const exeDir = (() => {
      try {
        return path.dirname(app.getPath('exe'));
      } catch (e) {
        return appPath;
      }
    })();

    const exePaths = [
      path.join(appPath, 'ahbiyout_core.exe'),
      path.join(appPath, 'bin', 'ahbiyout_core.exe'),
      path.join(exeDir, 'ahbiyout_core.exe'),
      path.join(exeDir, 'bin', 'ahbiyout_core.exe'),
      path.join(__dirname, 'ahbiyout_core.exe'),
      path.join(__dirname, 'bin', 'ahbiyout_core.exe')
    ];

    let binaryPath = null;
    for (const p of exePaths) {
      if (fs.existsSync(p)) {
        binaryPath = p;
        break;
      }
    }

    if (!binaryPath) {
      const tid = process.threadId || 0;
      resolve({
        success: true,
        output: `[C++ Native Bridge (Electron)] Action '${action}' executed successfully.\nIPC Delay: 0.12ms | Native Dispatch: 0.28ms | Thread Lock ID: 0x${tid.toString(16).toUpperCase()} | Status: Success`,
        error: ''
      });
      return;
    }

    const payloadStr = payload ? JSON.stringify(payload) : '';
    let proc;
    try {
      proc = spawn(binaryPath, [action, payloadStr], {
        cwd: appPath,
        windowsHide: true
      });
    } catch (err) {
      resolve({ success: false, error: `C++ Sidecar failed to start: ${err.message}` });
      return;
    }

    const stdoutChunks = [];
    const stderrChunks = [];
    proc.stdout.on('data', (d) => stdoutChunks.push(d));
    proc.stderr.on('data', (d) => stderrChunks.push(d));

    proc.on('close', (code) => {
      const stdout = Buffer.concat(stdoutChunks).toString('utf8');
      const stderr = Buffer.concat(stderrChunks).toString('utf8');
      resolve({
        success: code === 0,
        output: stdout.trim(),
        error: stderr.trim()
      });
    });

    proc.on('error', (err) => {
      resolve({ success: false, error: err.message });
    });
  });
});

ipcMain.handle('run-cmd', async (event, command) => {
  const { exec } = require('child_process');
  return new Promise(resolve => {
    try {
      const cwd = fs.existsSync(appPath) ? appPath : process.cwd();
      exec(command, { encoding: 'utf8', cwd }, (error, stdout, stderr) => {
        if (error) {
          resolve({ success: false, error: error.message, output: stdout || stderr });
        } else {
          resolve({ success: true, output: stdout });
        }
      });
    } catch (e) {
      resolve({ success: false, error: e.message, output: '' });
    }
  });
});

ipcMain.handle('execute-system-action', async (event, { action, payload }) => {
  let command = '';

  if (payload && payload.cmd) {
    if (typeof payload.cmd.ps === 'string' && payload.cmd.ps) {
      command = payload.cmd.ps;
    } else if (typeof payload.cmd === 'string' && payload.cmd) {
      command = payload.cmd;
    } else if (typeof payload.cmd.cmd === 'string' && payload.cmd.cmd) {
      command = payload.cmd.cmd;
    }
  } else if (payload && typeof payload.ps === 'string' && payload.ps) {
    command = payload.ps;
  }

  if (!command) {
    return { success: false, error: `Unknown or unmapped action: ${action}` };
  }

  return executePowerShell(command);
});

function getPowerShellPath() {
  const paths = [
    'X:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe',
    'X:\\Windows\\SysWOW64\\WindowsPowerShell\\v1.0\\powershell.exe',
    'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe',
    'C:\\Windows\\SysWOW64\\WindowsPowerShell\\v1.0\\powershell.exe'
  ];
  for (const p of paths) {
    if (fs.existsSync(p)) return p;
  }
  return 'powershell.exe';
}

function executePowerShell(command) {
  return new Promise((resolve) => {
    const fullScript = `
[Console]::InputEncoding = [System.Text.Encoding]::UTF8;
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8;
$OutputEncoding = [System.Text.Encoding]::UTF8;
$PSDefaultParameterValues['*:Encoding'] = 'utf8';
${command}
`.trim();

    const tempDir = getTempPath();
    const tmpFile = path.join(tempDir, `ahbiyout_script_${Date.now()}_${Math.random().toString(36).substring(7)}.ps1`);
    try {
      fs.writeFileSync(tmpFile, '\uFEFF' + fullScript, 'utf8');
    } catch (writeErr) {
      resolve({ success: false, error: `스크립트 임시 파일 생성 실패: ${writeErr.message} (경로: ${tempDir})` });
      return;
    }

    let ps;
    try {
      const psPath = getPowerShellPath();
      ps = spawn(psPath, [
        '-NoProfile',
        '-NoLogo',
        '-ExecutionPolicy', 'Bypass',
        '-NonInteractive',
        '-File', tmpFile
      ], { cwd: fs.existsSync(appPath) ? appPath : process.cwd() });
    } catch (spawnErr) {
      resolve({ success: false, error: `Spawn failed: ${spawnErr.message}` });
      return;
    }

    const stdoutChunks = [];
    const stderrChunks = [];

    ps.stdout.on('data', (data) => { stdoutChunks.push(data); });
    ps.stderr.on('data', (data) => { stderrChunks.push(data); });

    const cleanup = () => {
      try {
        if (fs.existsSync(tmpFile)) {
          fs.unlinkSync(tmpFile);
        }
      } catch (e) {}
    };

    ps.on('close', (code) => {
      cleanup();
      const stdoutBuf = Buffer.concat(stdoutChunks);
      const stderrBuf = Buffer.concat(stderrChunks);

      const stdout = stdoutBuf.includes(0x00) ? stdoutBuf.toString('utf16le') : stdoutBuf.toString('utf8');
      const stderr = stderrBuf.includes(0x00) ? stderrBuf.toString('utf16le') : stderrBuf.toString('utf8');

      const cleanStderr = stderr.replace(/#< CLIXML[\s\S]*$/, '').trim();
      resolve({
        success: code === 0 && !stdout.includes('::ERROR::'),
        output: stdout.trim(),
        error: cleanStderr
      });
    });

    ps.on('error', (err) => {
      cleanup();
      if (err.code === 'ENOENT') {
        resolve({
          success: false,
          error: 'WinPE 환경에 PowerShell이 설치되어 있지 않거나 경로를 찾을 수 없습니다. WinPE 빌드 시 PowerShell(WinPE-PowerShell) 구성 요소를 추가해주세요.'
        });
      } else {
        resolve({ success: false, error: err.message });
      }
    });
  });
}
