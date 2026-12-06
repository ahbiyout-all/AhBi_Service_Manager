import { normalizeServiceKey } from './serviceNameResolver';

export type ServiceCategory =
  | 'all'
  | 'core_kernel'
  | 'power_hw'
  | 'ui_shell'
  | 'time_locale'
  | 'ai'
  | 'defender'
  | 'firewall_netsec'
  | 'sec_policy'
  | 'auth_hello'
  | 'store_appx'
  | 'win_update'
  | 'backup_recovery'
  | 'storage_disk'
  | 'printer_fax'
  | 'net_core'
  | 'wifi_mobile_net'
  | 'vpn_ras'
  | 'smb_sharing'
  | 'remote_rdp'
  | 'phone_nearby'
  | 'sync_clipboard'
  | 'gaming_xbox'
  | 'audio_midi'
  | 'bluetooth'
  | 'display_capture'
  | 'dev_wsl'
  | 'hyperv_vm'
  | 'perf_search'
  | 'diag_telemetry'
  | 'thirdparty';

export type ServiceCategoryGroupId =
  | 'overview'
  | 'system'
  | 'security_auth'
  | 'update_storage'
  | 'network_remote'
  | 'experience_media'
  | 'dev_diag';

export interface ServiceCategoryGroup {
  id: ServiceCategoryGroupId;
  ko: string;
  en: string;
}

export interface ServiceCategoryMeta {
  id: ServiceCategory;
  group: ServiceCategoryGroupId;
  ko: string;
  en: string;
  descKo: string;
  descEn: string;
  dotColor: string;
  activeClass: string;
  badgeClass: string;
}

export const SERVICE_CATEGORY_GROUPS: ServiceCategoryGroup[] = [
  { id: 'overview', ko: '전체 보기', en: 'Overview' },
  { id: 'system', ko: '시스템 코어 · 하드웨어 · UI', en: 'Core System, Hardware & Shell' },
  { id: 'security_auth', ko: 'AI · 보안 · 인증 · 스토어', en: 'AI, Security, Auth & Store' },
  { id: 'update_storage', ko: '업데이트 · 백업 · 스토리지 · 인쇄', en: 'Update, Backup, Storage & Print' },
  { id: 'network_remote', ko: '네트워크 · 공유 · 원격', en: 'Network, Sharing & Remote' },
  { id: 'experience_media', ko: '모바일 · 게이밍 · 미디어', en: 'Mobile, Gaming & Media' },
  { id: 'dev_diag', ko: '개발 · 가상화 · 진단 · OEM', en: 'Dev, Hyper-V, Diagnostics & OEM' },
];

export const SERVICE_CATEGORY_LIST: ServiceCategoryMeta[] = [
  {
    id: 'all',
    group: 'overview',
    ko: '전체 서비스',
    en: 'All Services',
    descKo: '모든 Windows 및 사용자 서비스 전체 표시',
    descEn: 'Show all Windows and user services',
    dotColor: 'bg-indigo-400',
    activeClass: 'bg-indigo-600/25 text-white border-indigo-400/50',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },

  // System Core, Hardware & Shell
  {
    id: 'core_kernel',
    group: 'system',
    ko: '시스템 코어 · RPC · WMI',
    en: 'Core Kernel, RPC & WMI',
    descKo: 'RpcSs, DcomLaunch, Winmgmt, EventLog, Schedule, COM+',
    descEn: 'RpcSs, DcomLaunch, Winmgmt, EventLog, Task Scheduler & COM+',
    dotColor: 'bg-slate-300',
    activeClass: 'bg-slate-600/30 text-white border-slate-400/50',
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  },
  {
    id: 'power_hw',
    group: 'system',
    ko: '전원 · PnP · 장치 · 센서',
    en: 'Power, PnP & Sensors',
    descKo: 'Power, PlugPlay, ShellHWDetection, HID, 센서 및 드라이버 프레임워크',
    descEn: 'Power, Plug & Play, HID, Hardware Detection & Sensors',
    dotColor: 'bg-stone-300',
    activeClass: 'bg-stone-600/30 text-white border-stone-400/50',
    badgeClass: 'bg-stone-500/15 text-stone-300 border-stone-500/30',
  },
  {
    id: 'ui_shell',
    group: 'system',
    ko: '테마 · 글꼴 · 입력 · 프로필',
    en: 'Themes, Fonts & Profile',
    descKo: 'Themes, FontCache, TextInput, ProfSvc, UserManager',
    descEn: 'Themes, Font Cache, Text Input & User Profile Service',
    dotColor: 'bg-indigo-300',
    activeClass: 'bg-indigo-600/30 text-white border-indigo-400/50',
    badgeClass: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/30',
  },
  {
    id: 'time_locale',
    group: 'system',
    ko: '시간 동기화 · 표준시간대',
    en: 'Time Sync & Locale',
    descKo: 'W32Time(NTP), AutoTimeSvc, tzautoupdate',
    descEn: 'Windows Time (NTP), Cellular Time & Auto Time Zone',
    dotColor: 'bg-sky-300',
    activeClass: 'bg-sky-600/30 text-white border-sky-400/50',
    badgeClass: 'bg-sky-500/15 text-sky-200 border-sky-400/30',
  },

  // AI, Security, Auth & Store
  {
    id: 'ai',
    group: 'security_auth',
    ko: 'AI · Copilot · NPU',
    en: 'AI, Copilot & NPU',
    descKo: 'AIHost, CopilotSvc, RecallSvc, PhiSilo, NPU 리소스 거버너',
    descEn: 'AIHost, CopilotSvc, RecallSvc, PhiSilo & NPU Policy',
    dotColor: 'bg-violet-400',
    activeClass: 'bg-violet-600/30 text-white border-violet-400/50',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  },
  {
    id: 'defender',
    group: 'security_auth',
    ko: 'Windows Defender · 백신',
    en: 'Defender & Antivirus',
    descKo: 'WinDefend, MDCoreSvc, SecurityHealthService, Sense(ATP), wscsvc',
    descEn: 'WinDefend, MDCoreSvc, Security Health, Defender ATP & Security Center',
    dotColor: 'bg-rose-400',
    activeClass: 'bg-rose-600/30 text-white border-rose-400/50',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
  {
    id: 'firewall_netsec',
    group: 'security_auth',
    ko: '방화벽 · 웹 위협 차단',
    en: 'Firewall & Web Threat',
    descKo: 'mpssvc, BFE, SmartScreen, WebThreatDefSvc, UCPD',
    descEn: 'Windows Firewall, BFE, SmartScreen, Web Threat Defense & UCPD',
    dotColor: 'bg-red-400',
    activeClass: 'bg-red-600/30 text-white border-red-400/50',
    badgeClass: 'bg-red-500/15 text-red-300 border-red-500/30',
  },
  {
    id: 'sec_policy',
    group: 'security_auth',
    ko: '권한(UAC) · 암호화 · 정책',
    en: 'UAC, Crypto & Policy',
    descKo: 'Appinfo(JIT), Sysmon, CryptSvc, KeyIso, SamSs, BitLocker, AppLocker',
    descEn: 'Appinfo, Sysmon, Cryptography, Key Isolation, BitLocker & AppLocker',
    dotColor: 'bg-amber-400',
    activeClass: 'bg-amber-600/30 text-white border-amber-400/50',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  {
    id: 'auth_hello',
    group: 'security_auth',
    ko: 'Windows Hello · Passkey',
    en: 'Windows Hello & Passkey',
    descKo: 'NgcSvc, NgcCtnrSvc, VaultSvc, WbioSrvc, TokenBroker, WLID',
    descEn: 'Microsoft Passport, Biometrics, Credential Vault & Account Auth',
    dotColor: 'bg-fuchsia-400',
    activeClass: 'bg-fuchsia-600/30 text-white border-fuchsia-400/50',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
  },
  {
    id: 'store_appx',
    group: 'security_auth',
    ko: 'MS 스토어 · AppX · 라이선스',
    en: 'MS Store, AppX & License',
    descKo: 'InstallService, AppXSvc, ClipSVC, LicenseManager, StateRepository, sppsvc',
    descEn: 'Store Install, AppX Deployment, ClipSVC, State Repository & Licensing',
    dotColor: 'bg-purple-400',
    activeClass: 'bg-purple-600/30 text-white border-purple-400/50',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },

  // Update, Backup, Storage & Print
  {
    id: 'win_update',
    group: 'update_storage',
    ko: 'Windows 업데이트 · BITS',
    en: 'Windows Update & BITS',
    descKo: 'wuauserv, UsoSvc, WaaSMedicSvc(QMR), DoSvc, BITS, TrustedInstaller, MSI',
    descEn: 'Windows Update, Update Orchestrator, Medic, Delivery Opt & Installer',
    dotColor: 'bg-cyan-400',
    activeClass: 'bg-cyan-600/30 text-white border-cyan-400/50',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  },
  {
    id: 'backup_recovery',
    group: 'update_storage',
    ko: '백업 · 복구 · 섀도 복사(VSS)',
    en: 'Backup, Recovery & VSS',
    descKo: 'VSS, swprv, CloudBackupRestoreSvc, wbengine, sdrsvc, fhsvc, WinRE',
    descEn: 'Volume Shadow Copy, Cloud Backup, File History & Windows Backup',
    dotColor: 'bg-teal-400',
    activeClass: 'bg-teal-600/30 text-white border-teal-400/50',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  },
  {
    id: 'storage_disk',
    group: 'update_storage',
    ko: '스토리지 · 디스크 · 최적화',
    en: 'Storage, Disk & Trim',
    descKo: 'StorSvc, VDS(가상 디스크), defragsvc(Trim), iSCSI, 오프라인 파일',
    descEn: 'Storage Service, Virtual Disk (VDS), Optimize Drives & iSCSI',
    dotColor: 'bg-orange-400',
    activeClass: 'bg-orange-600/30 text-white border-orange-400/50',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  },
  {
    id: 'printer_fax',
    group: 'update_storage',
    ko: '프린터 · 스풀러 · 팩스',
    en: 'Printer, Spooler & Fax',
    descKo: 'Spooler, McpManagementService(Universal Print), PrintNotify, Fax',
    descEn: 'Print Spooler, Universal Print Management, Print Notify & Fax',
    dotColor: 'bg-yellow-400',
    activeClass: 'bg-yellow-600/30 text-white border-yellow-400/50',
    badgeClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30',
  },

  // Network, Sharing & Remote
  {
    id: 'net_core',
    group: 'network_remote',
    ko: '네트워크 코어 · DHCP · DNS',
    en: 'Network Core, DHCP & DNS',
    descKo: 'Dhcp, DnsCache, NSI, NetProfM, NlaSvc, IP Helper, 데이터 사용량',
    descEn: 'DHCP, DNS Client, NSI, Network List, NLA & IP Helper',
    dotColor: 'bg-sky-400',
    activeClass: 'bg-sky-600/30 text-white border-sky-400/50',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  {
    id: 'wifi_mobile_net',
    group: 'network_remote',
    ko: '무선 Wi-Fi · 유선 802.1X',
    en: 'Wi-Fi, Wired & Cellular',
    descKo: 'WlanSvc, WcmSvc(Wi-Fi 7), Dot3Svc(802.1X), WwanSvc, Wi-Fi Direct',
    descEn: 'WLAN AutoConfig, Connection Manager, Wired 802.1X & WWAN',
    dotColor: 'bg-cyan-300',
    activeClass: 'bg-cyan-600/30 text-white border-cyan-300/50',
    badgeClass: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/30',
  },
  {
    id: 'vpn_ras',
    group: 'network_remote',
    ko: 'VPN · 원격 액세스 · IPsec',
    en: 'VPN, RAS & IPsec',
    descKo: 'RasMan, SSTP, IKEEXT, PolicyAgent, 모바일 핫스팟(icssvc), 프록시',
    descEn: 'Remote Access, SSTP, IKE/IPsec, Hotspot & Auto-Proxy',
    dotColor: 'bg-blue-300',
    activeClass: 'bg-blue-600/30 text-white border-blue-300/50',
    badgeClass: 'bg-blue-500/15 text-blue-200 border-blue-400/30',
  },
  {
    id: 'smb_sharing',
    group: 'network_remote',
    ko: '파일 공유 · SMB · 장치 검색',
    en: 'SMB Sharing & Discovery',
    descKo: 'LanmanServer, LanmanWorkstation, FDResPub, fdPHost, SSDP, UPnP, NetBIOS',
    descEn: 'SMB Server/Workstation, Function Discovery, SSDP, UPnP & WebClient',
    dotColor: 'bg-blue-400',
    activeClass: 'bg-blue-600/30 text-white border-blue-400/50',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  },
  {
    id: 'remote_rdp',
    group: 'network_remote',
    ko: '원격 데스크톱 · RDP · WinRM',
    en: 'Remote Desktop & WinRM',
    descKo: 'TermService, UmRdpService, SessionEnv, WinRM, OpenSSH, RemoteRegistry',
    descEn: 'Remote Desktop Services, RDP Redirection, WinRM & OpenSSH Agent',
    dotColor: 'bg-indigo-400',
    activeClass: 'bg-indigo-600/30 text-white border-indigo-400/50',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },

  // Mobile, Gaming & Media
  {
    id: 'phone_nearby',
    group: 'experience_media',
    ko: '휴대폰 연결 · 주변 공유',
    en: 'Phone Link & Nearby Share',
    descKo: 'PhoneSvc, CDPUserSvc, CDPSvc, DevicePicker, DevicesFlow, 메시징',
    descEn: 'Phone Link, Connected Devices Platform, Device Picker & Flow',
    dotColor: 'bg-emerald-300',
    activeClass: 'bg-emerald-600/30 text-white border-emerald-300/50',
    badgeClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30',
  },
  {
    id: 'sync_clipboard',
    group: 'experience_media',
    ko: '클라우드 동기화 · 클립보드 · 알림',
    en: 'Sync, Clipboard & Push',
    descKo: 'cbdhsvc(Win+V), OneSyncSvc, WpnUserService(푸시 알림), 지도/일정 동기화',
    descEn: 'Cloud Clipboard, Sync Host, Push Notifications & User Data Sync',
    dotColor: 'bg-teal-300',
    activeClass: 'bg-teal-600/30 text-white border-teal-300/50',
    badgeClass: 'bg-teal-500/15 text-teal-200 border-teal-400/30',
  },
  {
    id: 'gaming_xbox',
    group: 'experience_media',
    ko: '게이밍 · DirectStorage · Xbox',
    en: 'Gaming, DirectStorage & Xbox',
    descKo: 'GameInput, GameMode, GameDVR(BcastDVR), Xbox Live 인증/저장/액세서리',
    descEn: 'GameInput, Game Mode, GameDVR & Xbox Live Services',
    dotColor: 'bg-emerald-400',
    activeClass: 'bg-emerald-600/30 text-white border-emerald-400/50',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  {
    id: 'audio_midi',
    group: 'experience_media',
    ko: '오디오 · 공간 음향 · MIDI 2.0',
    en: 'Audio, Spatial & MIDI 2.0',
    descKo: 'AudioSvc, AudioEndpointBuilder, VacSvc(공간 음향), midisrv(MIDI 2.0)',
    descEn: 'Windows Audio, Audio Endpoint Builder, Spatial Audio & MIDI 2.0',
    dotColor: 'bg-pink-400',
    activeClass: 'bg-pink-600/30 text-white border-pink-400/50',
    badgeClass: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
  },
  {
    id: 'bluetooth',
    group: 'experience_media',
    ko: '블루투스 · LE Audio',
    en: 'Bluetooth & LE Audio',
    descKo: 'bthserv, BluetoothUserService, BTAGService(핸즈프리), BthAvctpSvc',
    descEn: 'Bluetooth Support, User Support (LE Audio), Handsfree & AVCTP',
    dotColor: 'bg-blue-400',
    activeClass: 'bg-blue-600/30 text-white border-blue-400/50',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  },
  {
    id: 'display_capture',
    group: 'experience_media',
    ko: '디스플레이 · 카메라 · 화면 캡처',
    en: 'Display, Camera & Capture',
    descKo: 'DispBrokerDesktopSvc(VRR/Auto-HDR), CaptureService, FrameServer, WIA 스캐너',
    descEn: 'Display Broker (Auto-HDR/VRR), Screen Capture, Camera FrameServer & WIA',
    dotColor: 'bg-rose-300',
    activeClass: 'bg-rose-600/30 text-white border-rose-300/50',
    badgeClass: 'bg-rose-500/15 text-rose-200 border-rose-400/30',
  },

  // Dev, Hyper-V, Diagnostics & OEM
  {
    id: 'dev_wsl',
    group: 'dev_diag',
    ko: '개발자 · Dev Drive · WSL2',
    en: 'Dev Drive, Sudo & WSL2',
    descKo: 'DevDriveSvc, SudoSvc, LxssManager(WSL2), Plan 9 파일 서버',
    descEn: 'Dev Drive Filter, Windows Sudo, WSL2 & Plan 9 File System',
    dotColor: 'bg-lime-400',
    activeClass: 'bg-lime-600/30 text-white border-lime-400/50',
    badgeClass: 'bg-lime-500/15 text-lime-300 border-lime-500/30',
  },
  {
    id: 'hyperv_vm',
    group: 'dev_diag',
    ko: 'Hyper-V · 샌드박스 · 가상화',
    en: 'Hyper-V & Sandbox VM',
    descKo: 'vmcompute, vmms, hvhost, vmbus, Hyper-V 게스트 통합 서비스(vmic*)',
    descEn: 'Hyper-V Compute, VM Management, Host & Guest Integration Services',
    dotColor: 'bg-green-400',
    activeClass: 'bg-green-600/30 text-white border-green-400/50',
    badgeClass: 'bg-green-500/15 text-green-300 border-green-500/30',
  },
  {
    id: 'perf_search',
    group: 'dev_diag',
    ko: '성능 캐시 · Windows Search',
    en: 'Perf Cache & Search Index',
    descKo: 'SysMain(Superfetch), WSearch(파일 색인), PerfHost, 성능 로그(pla)',
    descEn: 'SysMain (Superfetch), Windows Search Indexing & Performance Logs',
    dotColor: 'bg-orange-300',
    activeClass: 'bg-orange-600/30 text-white border-orange-300/50',
    badgeClass: 'bg-orange-500/15 text-orange-200 border-orange-400/30',
  },
  {
    id: 'diag_telemetry',
    group: 'dev_diag',
    ko: '진단 · 오류 보고 · 원격 측정',
    en: 'Diagnostics & Telemetry',
    descKo: 'DiagTrack, WerSvc(오류 보고), whesvc, PcaSvc(호환성), DPS, WDI 진단',
    descEn: 'DiagTrack Telemetry, Error Reporting, Health Experiences & Compatibility',
    dotColor: 'bg-amber-300',
    activeClass: 'bg-amber-600/30 text-white border-amber-300/50',
    badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
  },
  {
    id: 'thirdparty',
    group: 'dev_diag',
    ko: 'OEM · 서드파티 · 외부 앱',
    en: 'OEM, Vendor & 3rd-Party',
    descKo: '제조사 드라이버(NVIDIA/Intel/AMD/Realtek) 및 외부 설치 소프트웨어 서비스',
    descEn: 'Hardware Vendor Drivers & Third-Party Installed Application Services',
    dotColor: 'bg-zinc-400',
    activeClass: 'bg-zinc-600/30 text-white border-zinc-400/50',
    badgeClass: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
  },
];

export const SERVICE_CATEGORY_MAP: Record<ServiceCategory, ServiceCategoryMeta> = SERVICE_CATEGORY_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ServiceCategory, ServiceCategoryMeta>
);

const EXACT_SERVICE_CATEGORY: Record<string, Exclude<ServiceCategory, 'all'>> = {
  // Core Kernel, RPC & WMI
  rpcss: 'core_kernel',
  dcomlaunch: 'core_kernel',
  rpceptmapper: 'core_kernel',
  rpclocator: 'core_kernel',
  lsm: 'core_kernel',
  brokerinfrastructure: 'core_kernel',
  systemeventsbroker: 'core_kernel',
  timebrokersvc: 'core_kernel',
  coremessagingregistrar: 'core_kernel',
  eventsystem: 'core_kernel',
  sens: 'core_kernel',
  eventlog: 'core_kernel',
  schedule: 'core_kernel',
  winmgmt: 'core_kernel',
  wmiapsrv: 'core_kernel',
  comsysapp: 'core_kernel',
  msdtc: 'core_kernel',
  svsvc: 'core_kernel',
  gpsvc: 'core_kernel',
  krmsvc: 'core_kernel',

  // Power, PnP, Hardware & Sensors
  power: 'power_hw',
  plugplay: 'power_hw',
  shellhwdetection: 'power_hw',
  hidserv: 'power_hw',
  dsmsvc: 'power_hw',
  devquerybroker: 'power_hw',
  deviceassociationservice: 'power_hw',
  wudfsvc: 'power_hw',
  sensorservice: 'power_hw',
  sensordataservice: 'power_hw',
  sensrsvc: 'power_hw',
  sbp2port: 'power_hw',
  usbhub: 'power_hw',
  mousedriver: 'power_hw',
  axinstsv: 'power_hw',

  // Themes, Fonts, Input & User Profile Shell
  themes: 'ui_shell',
  fontcache: 'ui_shell',
  'fontcache3.0.0.0': 'ui_shell',
  textinputmanagementservice: 'ui_shell',
  tabletinputservice: 'ui_shell',
  uievents: 'ui_shell',
  profsvc: 'ui_shell',
  userprofileservice: 'ui_shell',
  usermanager: 'ui_shell',

  // Time Sync & Time Zone
  w32time: 'time_locale',
  autotimesvc: 'time_locale',
  tzautoupdate: 'time_locale',

  // AI, Copilot & NPU
  aihost: 'ai',
  copilotsvc: 'ai',
  recallsvc: 'ai',
  resourcepolicyserver: 'ai',
  phisilo: 'ai',
  windowsai: 'ai',
  perceptionsimulation: 'ai',
  spectrum: 'ai',

  // Windows Defender & Antivirus
  windefend: 'defender',
  mdcoresvc: 'defender',
  securityhealthservice: 'defender',
  sense: 'defender',
  wscsvc: 'defender',

  // Firewall & Web Threat Protection
  mpssvc: 'firewall_netsec',
  bfe: 'firewall_netsec',
  smartscreen: 'firewall_netsec',
  webthreatdefsvc: 'firewall_netsec',
  webthreatdefusersvc: 'firewall_netsec',
  ucpd: 'firewall_netsec',
  wephostsvc: 'firewall_netsec',

  // Security Policy, UAC & Cryptography
  appinfo: 'sec_policy',
  sysmon: 'sec_policy',
  sysmon64: 'sec_policy',
  samss: 'sec_policy',
  keyiso: 'sec_policy',
  cryptsvc: 'sec_policy',
  cryptographic: 'sec_policy',
  bdesvc: 'sec_policy',
  applocker: 'sec_policy',
  appidsvc: 'sec_policy',
  seclogon: 'sec_policy',
  mintrust: 'sec_policy',
  certpropsvc: 'sec_policy',
  scardsvr: 'sec_policy',
  scdeviceenum: 'sec_policy',
  scpolicysvc: 'sec_policy',
  mskeyboardfilter: 'sec_policy',
  shpamsvc: 'sec_policy',
  uhssvc: 'sec_policy',

  // Windows Hello, Passkey & Account Auth
  ngcsvc: 'auth_hello',
  ngcctnrsvc: 'auth_hello',
  vaultsvc: 'auth_hello',
  wlidsvc: 'auth_hello',
  tokenbroker: 'auth_hello',
  webaccount: 'auth_hello',
  naturalauthentication: 'auth_hello',
  wbiosrvc: 'auth_hello',
  walletservice: 'auth_hello',

  // Microsoft Store, AppX & Licensing
  installservice: 'store_appx',
  licensemanager: 'store_appx',
  appxsvc: 'store_appx',
  clipsvc: 'store_appx',
  appreadiness: 'store_appx',
  staterepository: 'store_appx',
  pushtoinstall: 'store_appx',
  sppsvc: 'store_appx',
  entappsvc: 'store_appx',
  appmgmt: 'store_appx',
  assignedaccessmanagersvc: 'store_appx',
  appvclient: 'store_appx',
  uevagentservice: 'store_appx',

  // Windows Update & Installer
  wuauserv: 'win_update',
  wuauserv_core: 'win_update',
  usosvc: 'win_update',
  waasmedicsvc: 'win_update',
  dosvc: 'win_update',
  bits: 'win_update',
  trustedinstaller: 'win_update',
  msiserver: 'win_update',

  // Backup, Recovery & VSS
  reagent: 'backup_recovery',
  sdrsvc: 'backup_recovery',
  wbengine: 'backup_recovery',
  fhsvc: 'backup_recovery',
  vss: 'backup_recovery',
  swprv: 'backup_recovery',
  cloudbackuprestoresvc: 'backup_recovery',

  // Storage, Disk & Trim
  storsvc: 'storage_disk',
  storagesvc: 'storage_disk',
  vds: 'storage_disk',
  defragsvc: 'storage_disk',
  tieringengineservice: 'storage_disk',
  msiscsi: 'storage_disk',
  smphost: 'storage_disk',
  cscservice: 'storage_disk',
  luafv: 'storage_disk',
  trkwks: 'storage_disk',
  cdroms: 'storage_disk',

  // Printer, Spooler & Fax
  spooler: 'printer_fax',
  mcpmanagementservice: 'printer_fax',
  printnotify: 'printer_fax',
  printworkflowusersvc: 'printer_fax',
  fax: 'printer_fax',

  // Network Core, DHCP & DNS
  dhcp: 'net_core',
  dnscache: 'net_core',
  nsi: 'net_core',
  netprofm: 'net_core',
  nlasvc: 'net_core',
  netman: 'net_core',
  netsetupsvc: 'net_core',
  iphlpsvc: 'net_core',
  winsock: 'net_core',
  ipxlatcfgsvc: 'net_core',
  dusmsvc: 'net_core',
  qwavedrv: 'net_core',
  alg: 'net_core',
  snmptrap: 'net_core',

  // Wi-Fi, Wired 802.1X & Cellular
  wlansvc: 'wifi_mobile_net',
  wcmsvc: 'wifi_mobile_net',
  dot3svc: 'wifi_mobile_net',
  wwansvc: 'wifi_mobile_net',
  eaphost: 'wifi_mobile_net',
  wcncsvc: 'wifi_mobile_net',
  wfdsconmgrsvc: 'wifi_mobile_net',
  smsrouter: 'wifi_mobile_net',

  // VPN, Remote Access & IPsec
  rasman: 'vpn_ras',
  rasauto: 'vpn_ras',
  sstpsvc: 'vpn_ras',
  ikeext: 'vpn_ras',
  policyagent: 'vpn_ras',
  ipsec: 'vpn_ras',
  vpnsvc: 'vpn_ras',
  icssvc: 'vpn_ras',
  winhttpautoproxysvc: 'vpn_ras',
  ncasvc: 'vpn_ras',
  ncbservice: 'vpn_ras',
  ncdautosetup: 'vpn_ras',
  tapisrv: 'vpn_ras',
  directaccess: 'vpn_ras',

  // SMB Sharing & Network Discovery
  lanmanserver: 'smb_sharing',
  lanmanworkstation: 'smb_sharing',
  fdphost: 'smb_sharing',
  fdrespub: 'smb_sharing',
  ssdpsrv: 'smb_sharing',
  upnphost: 'smb_sharing',
  upnp: 'smb_sharing',
  lmhosts: 'smb_sharing',
  browser: 'smb_sharing',
  webclient: 'smb_sharing',
  workfolderssvc: 'smb_sharing',
  branchcache: 'smb_sharing',
  peerdist: 'smb_sharing',
  lltdsvc: 'smb_sharing',
  p2pimsvc: 'smb_sharing',
  p2psvc: 'smb_sharing',
  pnrpauto: 'smb_sharing',
  pnrpsvc: 'smb_sharing',
  homegrouplistener: 'smb_sharing',
  homegroupprovider: 'smb_sharing',

  // Remote Desktop, WinRM & SSH
  termservice: 'remote_rdp',
  umrdpservice: 'remote_rdp',
  sessionenv: 'remote_rdp',
  rdpdr: 'remote_rdp',
  winrm: 'remote_rdp',
  'ssh-agent': 'remote_rdp',
  remoteregistry: 'remote_rdp',
  netlogon: 'remote_rdp',
  nettcpportsharing: 'remote_rdp',
  w3logsvc: 'remote_rdp',

  // Phone Link & Nearby Devices
  phonesvc: 'phone_nearby',
  cdpusersvc: 'phone_nearby',
  cdpsvc: 'phone_nearby',
  devicepickerusersvc: 'phone_nearby',
  devicesflowusersvc: 'phone_nearby',
  messagingservice: 'phone_nearby',

  // Sync, Clipboard & Push Notifications
  cbdhsvc: 'sync_clipboard',
  onesyncsvc: 'sync_clipboard',
  wpnservice: 'sync_clipboard',
  wpnuserservice: 'sync_clipboard',
  pimindexmaintenance: 'sync_clipboard',
  unisvc: 'sync_clipboard',
  userdata: 'sync_clipboard',
  userdatasvc: 'sync_clipboard',
  rmsvc: 'sync_clipboard',
  mapssvc: 'sync_clipboard',
  mapsbroker: 'sync_clipboard',
  dcsvc: 'sync_clipboard',

  // Gaming, DirectStorage & Xbox
  gameinput: 'gaming_xbox',
  gameinputsvc: 'gaming_xbox',
  gamemode: 'gaming_xbox',
  bcastdvruserservice: 'gaming_xbox',
  xblauthmanager: 'gaming_xbox',
  xblgamesave: 'gaming_xbox',
  xbgamessave: 'gaming_xbox',
  xboxnetapisvc: 'gaming_xbox',
  xboxgipsvc: 'gaming_xbox',
  xboxgipsvc_disabled: 'gaming_xbox',
  gamingservices: 'gaming_xbox',
  gamingservicesnet: 'gaming_xbox',
  graphicsperfsvc: 'gaming_xbox',
  warpjitsvc: 'gaming_xbox',

  // Audio, Spatial & MIDI 2.0
  audiosvc: 'audio_midi',
  audiosrv: 'audio_midi',
  audioendpointbuilder: 'audio_midi',
  vacsvc: 'audio_midi',
  midisrv: 'audio_midi',
  usbaudio: 'audio_midi',

  // Bluetooth & LE Audio
  bthserv: 'bluetooth',
  bluetoothuserservice: 'bluetooth',
  btagservice: 'bluetooth',
  bthavctpsvc: 'bluetooth',

  // Display, Camera & Screen Capture
  dispbrokerdesktopsvc: 'display_capture',
  displayenhancementservice: 'display_capture',
  captureservice: 'display_capture',
  frameserver: 'display_capture',
  frameservermonitor: 'display_capture',
  cameramonitor: 'display_capture',
  stisvc: 'display_capture',
  wiasvc: 'display_capture',
  wmpnetworksvc: 'display_capture',
  irmon: 'display_capture',

  // Developer, Dev Drive, Sudo & WSL2
  devdrivesvc: 'dev_wsl',
  sudosvc: 'dev_wsl',
  lxssmanager: 'dev_wsl',
  wslservice: 'dev_wsl',
  p9rfs: 'dev_wsl',
  embeddedmode: 'dev_wsl',

  // Hyper-V & Sandbox Virtualization
  vmcompute: 'hyperv_vm',
  vmms: 'hyperv_vm',
  hvhost: 'hyperv_vm',
  vmbus: 'hyperv_vm',
  vmicguestinterface: 'hyperv_vm',
  vmicheartbeat: 'hyperv_vm',
  vmickvpexchange: 'hyperv_vm',
  vmicrdv: 'hyperv_vm',
  vmicshutdown: 'hyperv_vm',
  vmictimesync: 'hyperv_vm',
  vmicvmsession: 'hyperv_vm',
  vmicvss: 'hyperv_vm',
  hgclientservice: 'hyperv_vm',

  // Performance & Search Indexing
  sysmain: 'perf_search',
  wsearch: 'perf_search',
  perfhost: 'perf_search',
  pla: 'perf_search',

  // Diagnostics, Error Reporting & Telemetry
  diagtrack: 'diag_telemetry',
  wersvc: 'diag_telemetry',
  whesvc: 'diag_telemetry',
  pcasvc: 'diag_telemetry',
  dmwappushservice: 'diag_telemetry',
  dmenrollmentsvc: 'diag_telemetry',
  diagsvc: 'diag_telemetry',
  'diagnosticshub.standardcollector.service': 'diag_telemetry',
  dps: 'diag_telemetry',
  wdiservicehost: 'diag_telemetry',
  wdisystemhost: 'diag_telemetry',
  wisvc: 'diag_telemetry',
  wecsvc: 'diag_telemetry',
  wpcmon: 'diag_telemetry',
  retaildemo: 'diag_telemetry',
  mdm: 'diag_telemetry',
  udo: 'diag_telemetry',
  wpxservice: 'diag_telemetry',

  // Known 3rd-Party / Vendor
  edgeupdate: 'thirdparty',
  edgeupdatem: 'thirdparty',
  microsoftedgeelevationservice: 'thirdparty',
  gupdate: 'thirdparty',
  gupdatem: 'thirdparty',
  googleupdaterservice: 'thirdparty',
  npcap: 'thirdparty',
};

const THIRD_PARTY_VENDOR_KEYWORDS = [
  'nvidia',
  'nvdisplay',
  'nvcontainer',
  'nvtelemetry',
  'amd',
  'radeon',
  'intel',
  'igfx',
  'realtek',
  'rtkaudio',
  'nahimic',
  'dolby',
  'creative',
  'adobe',
  'google',
  'chrome',
  'edgeupdate',
  'mozilla',
  'steam',
  'epic',
  'riot',
  'vanguard',
  'battleye',
  'easyanticheat',
  'docker',
  'vmware',
  'vbox',
  'oracle',
  'mysql',
  'postgres',
  'mariadb',
  'mongodb',
  'corsair',
  'razer',
  'logitech',
  'logi',
  'steelseries',
  'asus',
  'armoury',
  'msi_',
  'gigabyte',
  'lenovo',
  'dell',
  'hp ',
  'samsung',
  'lg_',
  'synology',
  'onedrive',
  'dropbox',
  'teamviewer',
  'anydesk',
  'nordvpn',
  'expressvpn',
  'wireguard',
  'openvpn',
  'tailscale',
  'cloudflare',
  'ahbi',
];

export function categorizeService(
  name: string | undefined | null,
  displayName?: string | undefined | null
): Exclude<ServiceCategory, 'all'> {
  const safeName = typeof name === 'string' ? name : name ? String(name) : '';
  const safeDisp = typeof displayName === 'string' ? displayName : displayName ? String(displayName) : '';
  const normKey = normalizeServiceKey(safeName);

  // 1. Exact service key lookup
  if (normKey && EXACT_SERVICE_CATEGORY[normKey]) {
    return EXACT_SERVICE_CATEGORY[normKey];
  }

  const combined = `${normKey} ${safeDisp}`.toLowerCase();

  // 2. Vendor / 3rd-party match before generic OS heuristics
  if (THIRD_PARTY_VENDOR_KEYWORDS.some((kw) => combined.includes(kw))) {
    return 'thirdparty';
  }

  // 3. Domain heuristics for dynamic or lesser-known Windows services
  if (combined.includes('copilot') || combined.includes('recall') || combined.includes('aihost') || combined.includes('phisilo') || combined.includes('windowsai') || combined.includes('npu')) {
    return 'ai';
  }
  if (combined.includes('game') || combined.includes('xbox') || combined.includes('xbl') || combined.includes('bcastdvr') || combined.includes('directstorage')) {
    return 'gaming_xbox';
  }
  if (combined.includes('hyper-v') || combined.includes('vmic') || combined.includes('vmcompute') || combined.includes('vmms') || combined.includes('hvhost')) {
    return 'hyperv_vm';
  }
  if (combined.includes('wsl') || combined.includes('lxss') || combined.includes('devdrive') || combined.includes('sudo')) {
    return 'dev_wsl';
  }
  if (combined.includes('defend') || combined.includes('securityhealth') || combined.includes('wscsvc')) {
    return 'defender';
  }
  if (combined.includes('firewall') || combined.includes('mpssvc') || combined.includes('smartscreen') || combined.includes('webthreatdef') || combined.includes('ucpd')) {
    return 'firewall_netsec';
  }
  if (combined.includes('sysmon') || combined.includes('bitlocker') || combined.includes('applocker') || combined.includes('appinfo') || combined.includes('crypt') || combined.includes('keyiso') || combined.includes('smart card') || combined.includes('scard')) {
    return 'sec_policy';
  }
  if (combined.includes('passport') || combined.includes('ngc') || combined.includes('vault') || combined.includes('passkey') || combined.includes('biometric') || combined.includes('tokenbroker')) {
    return 'auth_hello';
  }
  if (combined.includes('appx') || combined.includes('license') || combined.includes('clipsvc') || combined.includes('store') || combined.includes('staterepository')) {
    return 'store_appx';
  }
  if (combined.includes('wuauserv') || combined.includes('usosvc') || combined.includes('waasmedic') || combined.includes('windows update') || combined.includes('delivery optimization') || combined.includes('trustedinstaller') || combined.includes('installer')) {
    return 'win_update';
  }
  if (combined.includes('vss') || combined.includes('shadow') || combined.includes('backup') || combined.includes('restore') || combined.includes('reagent') || combined.includes('file history')) {
    return 'backup_recovery';
  }
  if (combined.includes('spool') || combined.includes('print') || combined.includes('mcpmanagement') || combined.includes('fax')) {
    return 'printer_fax';
  }
  if (combined.includes('disk') || combined.includes('storsvc') || combined.includes('storage') || combined.includes('defrag') || combined.includes('iscsi') || combined.includes('vds')) {
    return 'storage_disk';
  }
  if (combined.includes('termservice') || combined.includes('remote desktop') || combined.includes('rdp') || combined.includes('winrm') || combined.includes('ssh')) {
    return 'remote_rdp';
  }
  if (combined.includes('lanman') || combined.includes('fdp') || combined.includes('fdres') || combined.includes('ssdp') || combined.includes('upnp') || combined.includes('lmhosts') || combined.includes('smb') || combined.includes('webclient') || combined.includes('workfolders')) {
    return 'smb_sharing';
  }
  if (combined.includes('vpn') || combined.includes('rasman') || combined.includes('sstp') || combined.includes('ike') || combined.includes('ipsec') || combined.includes('hotspot') || combined.includes('icssvc')) {
    return 'vpn_ras';
  }
  if (combined.includes('wlan') || combined.includes('wi-fi') || combined.includes('wcmsvc') || combined.includes('dot3') || combined.includes('wwan') || combined.includes('eaphost')) {
    return 'wifi_mobile_net';
  }
  if (combined.includes('dhcp') || combined.includes('dns') || combined.includes('nsi') || combined.includes('netprofm') || combined.includes('nla') || combined.includes('network')) {
    return 'net_core';
  }
  if (combined.includes('phone') || combined.includes('cdp') || combined.includes('devicepicker') || combined.includes('devicesflow') || combined.includes('messaging')) {
    return 'phone_nearby';
  }
  if (combined.includes('cbdh') || combined.includes('clipboard') || combined.includes('onesync') || combined.includes('wpn') || combined.includes('push') || combined.includes('userdata')) {
    return 'sync_clipboard';
  }
  if (combined.includes('bluetooth') || combined.includes('bth')) {
    return 'bluetooth';
  }
  if (combined.includes('audio') || combined.includes('sound') || combined.includes('midi') || combined.includes('vacsvc')) {
    return 'audio_midi';
  }
  if (combined.includes('display') || combined.includes('disp') || combined.includes('camera') || combined.includes('capture') || combined.includes('frameserver') || combined.includes('wia')) {
    return 'display_capture';
  }
  if (combined.includes('sysmain') || combined.includes('superfetch') || combined.includes('wsearch') || combined.includes('windows search') || combined.includes('perfhost')) {
    return 'perf_search';
  }
  if (combined.includes('diagtrack') || combined.includes('telemetry') || combined.includes('wersvc') || combined.includes('error reporting') || combined.includes('diagnostic') || combined.includes('whesvc') || combined.includes('pcasvc')) {
    return 'diag_telemetry';
  }
  if (combined.includes('w32time') || combined.includes('time zone') || combined.includes('tzauto')) {
    return 'time_locale';
  }
  if (combined.includes('theme') || combined.includes('font') || combined.includes('input') || combined.includes('profile')) {
    return 'ui_shell';
  }
  if (combined.includes('power') || combined.includes('plug') || combined.includes('hid') || combined.includes('sensor') || combined.includes('hardware')) {
    return 'power_hw';
  }
  if (combined.includes('rpc') || combined.includes('wmi') || combined.includes('event') || combined.includes('schedule') || combined.includes('windows')) {
    return 'core_kernel';
  }

  return 'thirdparty';
}
