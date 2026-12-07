
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  runPowerShell: (command) => ipcRenderer.invoke('run-powershell', command),
  getPath: (name) => ipcRenderer.invoke('get-path', name),
  executeSystemAction: (action, payload) => ipcRenderer.invoke('execute-system-action', { action, payload }),
  runCppSidecar: (action, payload) => ipcRenderer.invoke('run-cpp-sidecar', { action, payload }),
  checkIsAdmin: () => ipcRenderer.invoke('check-is-admin'),
  restartAsAdmin: () => ipcRenderer.invoke('restart-as-admin'),
  quitApp: () => ipcRenderer.send('app-quit'),
  minimizeApp: () => ipcRenderer.send('app-minimize'),
  maximizeApp: () => ipcRenderer.send('app-toggle-maximize'),
  runCmd: (cmd) => ipcRenderer.invoke('run-cmd', cmd),
  openExternalUrl: (url) => ipcRenderer.invoke('open-external-url', url),
  platform: process.platform
});
