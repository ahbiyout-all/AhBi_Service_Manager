import { safeStorage } from '@/utils/safeStorage';

const memoryCache: Record<string, string> = {};

export function safeJsonParse<T>(jsonStr: string | null, fallback: T, keyName?: string): T {
  if (!jsonStr) return fallback;
  try {
    const parsed = JSON.parse(jsonStr);
    return parsed ?? fallback;
  } catch (error) {
    console.warn(`[MockDataStore] Failed to parse stored state for ${keyName || 'unknown key'}. Auto-repairing with defaults.`, error);
    if (keyName) {
      safeStorage.removeItem(keyName);
      delete memoryCache[keyName];
    }
    return fallback;
  }
}

function getStoredValue<T>(key: string, defaultValue: T): T {
  const raw = safeStorage.getItem(key) ?? memoryCache[key] ?? null;
  return safeJsonParse<T>(raw, defaultValue, key);
}

function setStoredValue<T>(key: string, value: T): void {
  try {
    const serialized = JSON.stringify(value);
    memoryCache[key] = serialized;
    safeStorage.setItem(key, serialized);
  } catch (error) {
    console.error(`[MockDataStore] Error saving key ${key}:`, error);
  }
}

export interface MockServiceEntry {
  Name: string;
  DisplayName: string;
  Status: string;
  StartType: string;
}

export const DEFAULT_SERVICES: MockServiceEntry[] = [
  // Windows 11 AI, Copilot & Modern Core
  { Name: "AIHost", DisplayName: "Windows AI Host Service (AIHost)", Status: "Running", StartType: "Manual" },
  { Name: "CopilotSvc", DisplayName: "Windows Copilot Service", Status: "Running", StartType: "Automatic" },
  { Name: "RecallSvc", DisplayName: "Windows Recall Service (Semantic AI)", Status: "Running", StartType: "Automatic" },
  { Name: "ResourcePolicyServer", DisplayName: "AI Resource Policy & NPU Governor", Status: "Running", StartType: "Automatic" },
  { Name: "PhiSilo", DisplayName: "Windows Small Language Model Silo (PhiSilo)", Status: "Stopped", StartType: "Manual" },
  { Name: "Sense", DisplayName: "Windows Defender Advanced Threat Protection (Sense)", Status: "Running", StartType: "Automatic" },
  { Name: "SmartScreen", DisplayName: "Windows Defender SmartScreen Service", Status: "Running", StartType: "Automatic" },
  { Name: "Sysmon", DisplayName: "Windows Native System Monitor (Sysmon)", Status: "Stopped", StartType: "Manual" },
  { Name: "MDCoreSvc", DisplayName: "Microsoft Defender Antivirus Core Service", Status: "Running", StartType: "Automatic" },
  { Name: "whesvc", DisplayName: "Windows Health and Optimized Experiences", Status: "Running", StartType: "Automatic" },
  { Name: "Appinfo", DisplayName: "Application Information (Admin Protection / UAC)", Status: "Running", StartType: "Manual" },
  { Name: "WebThreatDefSvc", DisplayName: "Web Threat Defense Service", Status: "Running", StartType: "Manual" },
  { Name: "WebThreatDefUserSvc", DisplayName: "Web Threat Defense User Service", Status: "Running", StartType: "Automatic" },

  // Windows 11 Gaming, DirectStorage & Xbox
  { Name: "GameInput", DisplayName: "GameInput Service (DirectStorage / Low-Latency)", Status: "Running", StartType: "Automatic" },
  { Name: "BcastDVRUserService", DisplayName: "GameDVR and Broadcast User Service", Status: "Running", StartType: "Manual" },
  { Name: "XblAuthManager", DisplayName: "Xbox Live Auth Manager", Status: "Running", StartType: "Manual" },
  { Name: "XblGameSave", DisplayName: "Xbox Live Game Save", Status: "Running", StartType: "Manual" },
  { Name: "XboxNetApiSvc", DisplayName: "Xbox Live Networking Service", Status: "Running", StartType: "Manual" },
  { Name: "XboxGipSvc", DisplayName: "Xbox Accessory Management Service", Status: "Stopped", StartType: "Manual" },

  // Windows 11 Developer, Virtualization & Subsystem
  { Name: "DevDriveSvc", DisplayName: "Windows 11 Dev Drive & ReFS Filter Service", Status: "Running", StartType: "Automatic" },
  { Name: "SudoSvc", DisplayName: "Windows Sudo Elevation Service", Status: "Stopped", StartType: "Manual" },
  { Name: "LxssManager", DisplayName: "Windows Subsystem for Linux (WSL2)", Status: "Running", StartType: "Manual" },
  { Name: "vmcompute", DisplayName: "Hyper-V Host Compute Service (Sandbox/WSA)", Status: "Running", StartType: "Manual" },
  { Name: "vmicguestinterface", DisplayName: "Hyper-V Guest Interface Service", Status: "Running", StartType: "Manual" },

  // Windows 11 Cloud, Phone Link & Connectivity
  { Name: "PhoneSvc", DisplayName: "Phone Service (Windows 11 Phone Link)", Status: "Running", StartType: "Manual" },
  { Name: "CDPUserSvc", DisplayName: "Connected Devices Platform User Service (Nearby Sharing)", Status: "Running", StartType: "Automatic" },
  { Name: "cbdhsvc", DisplayName: "Clipboard User Service (Cloud Clipboard Win+V)", Status: "Running", StartType: "Automatic" },
  { Name: "OneSyncSvc", DisplayName: "Sync Host (Modern Mail/Calendar/People Cloud Sync)", Status: "Running", StartType: "Automatic" },
  { Name: "CloudBackupRestoreSvc", DisplayName: "Windows Cloud Backup & Restore Service", Status: "Running", StartType: "Manual" },
  { Name: "WpnUserService", DisplayName: "Windows Push Notifications User Service", Status: "Running", StartType: "Automatic" },
  { Name: "DevicePickerUserSvc", DisplayName: "DevicePicker (Wireless Display & Cast)", Status: "Stopped", StartType: "Manual" },
  { Name: "DevicesFlowUserSvc", DisplayName: "DevicesFlow (Modern Peripheral Connection Flow)", Status: "Stopped", StartType: "Manual" },
  { Name: "CaptureService", DisplayName: "Capture Service (Snipping Tool & Screen Recorder)", Status: "Running", StartType: "Manual" },

  // Windows 11 Display, Audio & Performance
  { Name: "DispBrokerDesktopSvc", DisplayName: "Display Broker Desktop Service (Dynamic Refresh & Auto-HDR)", Status: "Running", StartType: "Automatic" },
  { Name: "VacSvc", DisplayName: "Volumetric Audio Compositor (Spatial Audio)", Status: "Running", StartType: "Manual" },
  { Name: "midisrv", DisplayName: "Windows MIDI Service (MIDI 2.0)", Status: "Stopped", StartType: "Manual" },
  { Name: "BluetoothUserService", DisplayName: "Bluetooth User Support Service (LE Audio)", Status: "Running", StartType: "Manual" },
  { Name: "StorSvc", DisplayName: "Storage Service (Storage Sense & DirectStorage)", Status: "Running", StartType: "Automatic" },
  { Name: "UsoSvc", DisplayName: "Update Orchestrator Service (Windows 11 Modern Update)", Status: "Running", StartType: "Automatic" },
  { Name: "WaaSMedicSvc", DisplayName: "Windows Update Medic Service (Quick Recovery)", Status: "Stopped", StartType: "Manual" },
  { Name: "DoSvc", DisplayName: "Delivery Optimization (P2P Cloud Update Cache)", Status: "Running", StartType: "Automatic" },
  { Name: "WcmSvc", DisplayName: "Windows Connection Manager (Wi-Fi 7)", Status: "Running", StartType: "Automatic" },
  { Name: "McpManagementService", DisplayName: "Universal Print Management Service", Status: "Stopped", StartType: "Manual" },

  // Authentication, Security & Store
  { Name: "NgcSvc", DisplayName: "Microsoft Passport (Windows Hello PIN & Biometric)", Status: "Running", StartType: "Manual" },
  { Name: "NgcCtnrSvc", DisplayName: "Microsoft Passport Container Service", Status: "Running", StartType: "Manual" },
  { Name: "VaultSvc", DisplayName: "Credential Manager (Windows 11 Passkey Vault)", Status: "Running", StartType: "Automatic" },
  { Name: "InstallService", DisplayName: "Microsoft Store Install Service", Status: "Running", StartType: "Manual" },
  { Name: "LicenseManager", DisplayName: "Windows License Manager Service", Status: "Running", StartType: "Manual" },
  { Name: "AppXSvc", DisplayName: "AppX Deployment Service (Modern Store App Package)", Status: "Running", StartType: "Manual" },
  { Name: "ClipSVC", DisplayName: "Client License Service (ClipSVC)", Status: "Running", StartType: "Manual" },
  { Name: "AppReadiness", DisplayName: "App Readiness (Modern OOBE & App Provisioning)", Status: "Running", StartType: "Manual" },

  // Core System & Network Services
  { Name: "wuauserv", DisplayName: "Windows Update", Status: "Running", StartType: "Manual" },
  { Name: "SysMain", DisplayName: "SysMain (SuperFetch)", Status: "Running", StartType: "Automatic" },
  { Name: "WSearch", DisplayName: "Windows Search", Status: "Running", StartType: "Automatic" },
  { Name: "LanmanServer", DisplayName: "Server (LanmanServer)", Status: "Running", StartType: "Automatic" },
  { Name: "LanmanWorkstation", DisplayName: "Workstation (LanmanWorkstation)", Status: "Running", StartType: "Automatic" },
  { Name: "Spooler", DisplayName: "Print Spooler", Status: "Running", StartType: "Automatic" },
  { Name: "AudioSvc", DisplayName: "Windows Audio", Status: "Running", StartType: "Automatic" },
  { Name: "AudioEndpointBuilder", DisplayName: "Windows Audio Endpoint Builder", Status: "Running", StartType: "Automatic" },
  { Name: "bthserv", DisplayName: "Bluetooth Support Service", Status: "Running", StartType: "Manual" },
  { Name: "BITS", DisplayName: "Background Intelligent Transfer Service", Status: "Running", StartType: "Manual" },
  { Name: "WinDefend", DisplayName: "Microsoft Defender Antivirus Service", Status: "Running", StartType: "Automatic" },
  { Name: "SecurityHealthService", DisplayName: "Windows Security Service", Status: "Running", StartType: "Automatic" },
  { Name: "mpssvc", DisplayName: "Windows Defender Firewall", Status: "Running", StartType: "Automatic" },
  { Name: "DnsCache", DisplayName: "DNS Client", Status: "Running", StartType: "Automatic" },
  { Name: "Dhcp", DisplayName: "DHCP Client", Status: "Running", StartType: "Automatic" },
  { Name: "fdPHost", DisplayName: "Function Discovery Provider Host", Status: "Running", StartType: "Automatic" },
  { Name: "FDResPub", DisplayName: "Function Discovery Resource Publication", Status: "Running", StartType: "Automatic" },
  { Name: "SSDPSrv", DisplayName: "SSDP Discovery", Status: "Stopped", StartType: "Manual" },
  { Name: "upnphost", DisplayName: "UPnP Device Host", Status: "Stopped", StartType: "Manual" },
  { Name: "lmhosts", DisplayName: "TCP/IP NetBIOS Helper", Status: "Running", StartType: "Automatic" },
  { Name: "EventLog", DisplayName: "Windows Event Log", Status: "Running", StartType: "Automatic" },
  { Name: "Schedule", DisplayName: "Task Scheduler", Status: "Running", StartType: "Automatic" },
  { Name: "Themes", DisplayName: "Themes", Status: "Running", StartType: "Automatic" },
  { Name: "DiagTrack", DisplayName: "Connected User Experiences and Telemetry", Status: "Running", StartType: "Automatic" },
  { Name: "WerSvc", DisplayName: "Windows Error Reporting Service", Status: "Stopped", StartType: "Manual" },
  { Name: "PcaSvc", DisplayName: "Program Compatibility Assistant Service", Status: "Running", StartType: "Automatic" },
  { Name: "CryptSvc", DisplayName: "Cryptographic Services", Status: "Running", StartType: "Automatic" },
  { Name: "KeyIso", DisplayName: "CNG Key Isolation", Status: "Running", StartType: "Manual" },
  { Name: "SamSs", DisplayName: "Security Accounts Manager", Status: "Running", StartType: "Automatic" },
  { Name: "RpcSs", DisplayName: "Remote Procedure Call (RPC)", Status: "Running", StartType: "Automatic" },
  { Name: "RpcEptMapper", DisplayName: "RPC Endpoint Mapper", Status: "Running", StartType: "Automatic" },
  { Name: "Winmgmt", DisplayName: "Windows Management Instrumentation (WMI)", Status: "Running", StartType: "Automatic" },
  { Name: "W32Time", DisplayName: "Windows Time", Status: "Running", StartType: "Manual" },
  { Name: "PlugPlay", DisplayName: "Plug and Play", Status: "Running", StartType: "Automatic" },
  { Name: "ProfSvc", DisplayName: "User Profile Service", Status: "Running", StartType: "Automatic" },
  { Name: "ShellHWDetection", DisplayName: "Shell Hardware Detection", Status: "Running", StartType: "Automatic" },
  { Name: "FontCache", DisplayName: "Windows Presentation Foundation Font Cache 3.0.0.0", Status: "Stopped", StartType: "Manual" },
  { Name: "WlanSvc", DisplayName: "WLAN AutoConfig", Status: "Running", StartType: "Automatic" },
  { Name: "Dot3Svc", DisplayName: "Wired AutoConfig", Status: "Stopped", StartType: "Manual" },
  { Name: "TrustedInstaller", DisplayName: "Windows Modules Installer", Status: "Stopped", StartType: "Manual" },
  { Name: "vds", DisplayName: "Virtual Disk", Status: "Stopped", StartType: "Manual" },
  { Name: "VSS", DisplayName: "Volume Shadow Copy", Status: "Stopped", StartType: "Manual" },
  { Name: "TermService", DisplayName: "Remote Desktop Services", Status: "Stopped", StartType: "Manual" }
];

export const mockDataStore = {
  getServices: (): MockServiceEntry[] => {
    const stored = getStoredValue('mock_services_list', DEFAULT_SERVICES);
    const existingNames = new Set(stored.map(s => s.Name.toLowerCase()));
    const missing = DEFAULT_SERVICES.filter(d => !existingNames.has(d.Name.toLowerCase()));
    return missing.length > 0 ? [...stored, ...missing] : stored;
  },
  saveServices: (services: MockServiceEntry[]): void => setStoredValue('mock_services_list', services)
};
