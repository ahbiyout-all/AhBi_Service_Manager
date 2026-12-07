import type { Language } from '@/types';

export type ServiceProtectionTier = 'critical' | 'caution' | 'normal';
export type ServiceSortMode = 'name' | 'dep-start' | 'dep-stop';

export interface ServiceProtectionMeta {
  tier: ServiceProtectionTier;
  reasonKo: string;
  reasonEn: string;
}

export interface ServiceDependencyNode {
  level: number;
  dependsOn: string[];
  dependedBy: string[];
}

const CRITICAL_SERVICE_PROTECTION_MAP: Record<string, ServiceProtectionMeta> = {
  rpcss: {
    tier: 'critical',
    reasonKo: 'Windows 전체 COM/RPC 통신의 핵심 기반 서비스입니다. 중지 시 시스템 UI·네트워크·서비스 제어가 마비될 수 있습니다.',
    reasonEn: 'Core COM/RPC backbone for Windows. Stopping it can freeze the desktop shell, networking, and service control.'
  },
  dcomlaunch: {
    tier: 'critical',
    reasonKo: 'DCOM 프로세스 및 핵심 시스템 서비스 기동을 담당합니다. 중지 시 Windows 세션이 즉시 불안정해집니다.',
    reasonEn: 'Launches DCOM and core system processes. Stopping it immediately destabilizes the Windows session.'
  },
  rpceptmapper: {
    tier: 'critical',
    reasonKo: 'RPC 인터페이스 엔드포인트를 매핑하는 필수 코어 서비스입니다. 중지 시 대부분 시스템 서비스가 동작하지 않습니다.',
    reasonEn: 'Maps RPC endpoints for system components. Stopping it breaks most Windows services.'
  },
  lsm: {
    tier: 'critical',
    reasonKo: '로컬 사용자 세션 및 화면 잠금·로그온을 관리합니다. 중지 시 화면 응답이 중단될 수 있습니다.',
    reasonEn: 'Manages local user sessions and logon states. Stopping it may lock or disconnect your desktop session.'
  },
  samss: {
    tier: 'critical',
    reasonKo: '로컬 보안 계정 관리자(SAM) 코어 서비스입니다. 중지 시 계정 인증 및 권한 검사가 실패합니다.',
    reasonEn: 'Security Accounts Manager core service. Stopping it breaks authentication and privilege checks.'
  },
  plugplay: {
    tier: 'critical',
    reasonKo: '하드웨어 장치 인식(PnP) 기반 서비스입니다. 중지 시 장치 연결 및 오디오·디스크 감지가 중단됩니다.',
    reasonEn: 'Core Plug and Play hardware manager. Stopping it disrupts device, audio, and storage detection.'
  },
  profsvc: {
    tier: 'critical',
    reasonKo: 'Windows 사용자 프로필 로드/유지를 담당합니다. 중지 시 로그온 및 앱 설정 접근에 오류가 발생합니다.',
    reasonEn: 'Loads and maintains user profiles. Stopping it causes profile and sign-in failures.'
  },
  eventlog: {
    tier: 'critical',
    reasonKo: '시스템 보안·감사 이벤트 기록 코어 서비스입니다. 여러 진단 및 보안 서비스가 이 서비스에 의존합니다.',
    reasonEn: 'Core system event logging service depended on by diagnostics and security modules.'
  },
  power: {
    tier: 'critical',
    reasonKo: '시스템 전원 정책 및 절전 상태 전환을 제어하는 핵심 기반 서비스입니다.',
    reasonEn: 'Manages system power policy and sleep/wake transitions.'
  },
  brokerinfrastructure: {
    tier: 'critical',
    reasonKo: '백그라운드 작업 및 앱 수명 주기를 조율하는 Windows 핵심 인프라입니다.',
    reasonEn: 'Core Windows background task and app lifecycle broker infrastructure.'
  },
  systemeventsbroker: {
    tier: 'critical',
    reasonKo: '시스템 이벤트 트리거를 조정하는 코어 브로커입니다. 작업 표시줄·UWP 앱 동작에 필수적입니다.',
    reasonEn: 'Coordinates background system event triggers required by shell and modern apps.'
  },
  staterepository: {
    tier: 'critical',
    reasonKo: 'Windows 11 앱 패키지·쉘 상태 저장소 코어입니다. 중지 시 시작 메뉴 및 설정 앱이 오작동할 수 있습니다.',
    reasonEn: 'Windows app model and shell state database. Stopping it breaks Start menu and Settings.'
  },
  gpsvc: {
    tier: 'critical',
    reasonKo: '그룹 정책 적용 핵심 서비스입니다. 시스템 정책·보안 설정 유지에 필수입니다.',
    reasonEn: 'Group Policy Client required to enforce Windows security and system policies.'
  },
  cryptsvc: {
    tier: 'critical',
    reasonKo: '디지털 서명·인증서·Windows 업데이트 무결성 검증을 담당하는 핵심 서비스입니다.',
    reasonEn: 'Provides catalog signature verification, certificates, and update integrity.'
  },
  bfe: {
    tier: 'critical',
    reasonKo: '방화벽(mpssvc)·IPsec·네트워크 필터링의 기반 엔진입니다. 중지 시 보안 필터링과 네트워크가 연쇄 중단됩니다.',
    reasonEn: 'Base Filtering Engine for Windows Firewall and IPsec. Stopping it cascades into firewall/network shutdown.'
  },
  nsi: {
    tier: 'critical',
    reasonKo: '네트워크 어댑터·IP 라우팅 정보를 공급하는 코어 서비스입니다. DHCP/DNS/WLAN이 모두 의존합니다.',
    reasonEn: 'Network Store Interface providing routing/interface state to DHCP, DNS, and WLAN.'
  },
  windefend: {
    tier: 'critical',
    reasonKo: 'Microsoft Defender 실시간 바이러스 백신 코어(OS 커널 보호 대상)입니다. 일반 중지 시 액세스가 거부될 수 있습니다.',
    reasonEn: 'Microsoft Defender Antivirus core (OS-protected PPL). Stopping is typically blocked by Windows.'
  },
  mdcoresvc: {
    tier: 'critical',
    reasonKo: 'Microsoft Defender 핵심 보호 엔진 서비스(OS 보호 대상)입니다.',
    reasonEn: 'Microsoft Defender Core protection service (OS-protected).'
  },
  mpssvc: {
    tier: 'critical',
    reasonKo: 'Windows Defender 방화벽 핵심 보안 서비스입니다. 중지 시 외부 네트워크 위협에 무방비 상태가 됩니다.',
    reasonEn: 'Windows Defender Firewall core service. Stopping it leaves network traffic unfiltered.'
  },
  securityhealthservice: {
    tier: 'critical',
    reasonKo: 'Windows 보안 센터 상태 감시 서비스입니다.',
    reasonEn: 'Windows Security Center health monitoring service.'
  },
  ucpd: {
    tier: 'critical',
    reasonKo: '기본 브라우저/앱 보호 드라이버 서비스(OS 보호 대상)로 관리자 권한으로도 중지·수정이 제한됩니다.',
    reasonEn: 'UserChoice Protection Driver (OS-protected); direct stop/modification is restricted by Windows.'
  },
  lsass: {
    tier: 'critical',
    reasonKo: '로컬 보안 인증 하위 시스템 핵심 서비스입니다.',
    reasonEn: 'Local Security Authority authentication subsystem.'
  },
  // Caution tier (important infrastructure)
  audioendpointbuilder: {
    tier: 'caution',
    reasonKo: 'Windows Audio(Audiosrv)의 선행 기반 서비스입니다. 중지 시 소리가 모두 끊깁니다.',
    reasonEn: 'Prerequisite for Windows Audio. Stopping it cuts off all audio playback/recording.'
  },
  audiosrv: {
    tier: 'caution',
    reasonKo: '시스템 오디오 출력·입력 서비스입니다.',
    reasonEn: 'Windows Audio playback and recording service.'
  },
  dhcp: {
    tier: 'caution',
    reasonKo: 'IP 주소를 자동 할당받는 네트워크 기반 서비스입니다. 중지 시 인터넷 연결이 끊길 수 있습니다.',
    reasonEn: 'Obtains IP addresses for network adapters. Stopping it can drop internet connectivity.'
  },
  dnscache: {
    tier: 'caution',
    reasonKo: '도메인 이름(DNS) 확인 서비스입니다. 중지 시 웹 접속 및 이름 확인이 지연되거나 실패합니다.',
    reasonEn: 'Resolves and caches DNS names. Stopping it can disrupt web and network name resolution.'
  },
  nlasvc: {
    tier: 'caution',
    reasonKo: '네트워크 위치 인식 기반 서비스입니다. 네트워크 연결 목록 서비스가 의존합니다.',
    reasonEn: 'Network Location Awareness depended on by network profile services.'
  },
  wlansvc: {
    tier: 'caution',
    reasonKo: 'Wi-Fi 무선 연결 관리 서비스입니다. 중지 시 무선 네트워크가 즉시 끊깁니다.',
    reasonEn: 'Manages Wi-Fi adapters and connections. Stopping it drops wireless connectivity.'
  },
  wcmsvc: {
    tier: 'caution',
    reasonKo: '유·무선 네트워크 전환 및 연결 정책을 관리하는 기반 서비스입니다.',
    reasonEn: 'Manages network connection switching and Wi-Fi policies.'
  },
  lanmanworkstation: {
    tier: 'caution',
    reasonKo: 'SMB 파일 공유 클라이언트 서비스입니다.',
    reasonEn: 'SMB network file sharing client service.'
  },
  lanmanserver: {
    tier: 'caution',
    reasonKo: '파일·프린터 네트워크 공유 서버 서비스입니다.',
    reasonEn: 'SMB network file and print sharing server service.'
  },
  winmgmt: {
    tier: 'caution',
    reasonKo: 'WMI 시스템 정보·진단 제공 서비스입니다. 다수의 관리 도구가 의존합니다.',
    reasonEn: 'WMI management and diagnostics provider used by system tools.'
  },
  schedule: {
    tier: 'caution',
    reasonKo: 'Windows 작업 스케줄러입니다. 예약 유지보수 및 자동 실행 작업이 중단됩니다.',
    reasonEn: 'Task Scheduler; stopping it halts scheduled system maintenance and triggers.'
  },
  waasmedicsvc: {
    tier: 'caution',
    reasonKo: 'Windows 업데이트 복구 보호 서비스(OS 보호 대상일 수 있음)입니다.',
    reasonEn: 'Windows Update Medic protection service (may be OS-protected).'
  }
};

// Curated Windows dependency edges (child -> prerequisite parents) used to augment live SCM data and mock mode
const CURATED_SERVICE_DEPENDS_ON: Record<string, string[]> = {
  rpceptmapper: ['dcomlaunch'],
  rpcss: ['dcomlaunch', 'rpceptmapper'],
  eventlog: ['rpcss'],
  schedule: ['rpcss'],
  winmgmt: ['rpcss'],
  profsvc: ['rpcss'],
  cryptsvc: ['rpcss'],
  bfe: ['rpcss'],
  mpssvc: ['bfe'],
  webthreatdefsvc: ['bfe', 'rpcss'],
  webthreatdefusersvc: ['webthreatdefsvc'],
  dhcp: ['nsi'],
  dnscache: ['nsi'],
  nlasvc: ['nsi', 'dhcp', 'dnscache'],
  netprofm: ['nlasvc', 'rpcss'],
  wcmsvc: ['nsi', 'rpcss'],
  wlansvc: ['wcmsvc', 'nsi', 'rpcss'],
  dot3svc: ['nsi', 'rpcss'],
  lanmanworkstation: ['nsi'],
  lanmanserver: ['samss'],
  fdphost: ['rpcss'],
  fdrespub: ['fdphost', 'rpcss'],
  upnphost: ['ssdpsrv'],
  audioendpointbuilder: ['plugplay', 'rpcss'],
  audiosrv: ['audioendpointbuilder', 'rpcss'],
  vacsvc: ['audiosrv', 'rpcss'],
  midisrv: ['audiosrv', 'rpcss'],
  bthserv: ['rpcss', 'plugplay'],
  bluetoothuserservice: ['bthserv'],
  phonesvc: ['rpcss', 'bthserv'],
  cdpusersvc: ['rpcss', 'nlasvc'],
  onesyncsvc: ['rpcss'],
  spooler: ['rpcss'],
  mcpmanagementservice: ['spooler', 'rpcss'],
  wuauserv: ['rpcss'],
  bits: ['rpcss'],
  dosvc: ['rpcss', 'bits'],
  usosvc: ['rpcss', 'wuauserv'],
  waasmedicsvc: ['rpcss', 'wuauserv'],
  trustedinstaller: ['rpcss'],
  windefend: ['rpcss', 'mdcoresvc'],
  sense: ['windefend', 'rpcss'],
  ngcsvc: ['cryptsvc', 'rpcss'],
  ngcctnrsvc: ['ngcsvc', 'cryptsvc'],
  appxsvc: ['rpcss', 'staterepository'],
  clipsvc: ['rpcss'],
  installservice: ['appxsvc', 'clipsvc', 'rpcss'],
  xblauthmanager: ['rpcss', 'vaultsvc'],
  xblgamesave: ['xblauthmanager', 'rpcss'],
  xboxnetapisvc: ['xblauthmanager', 'nsi'],
  gameinput: ['rpcss'],
  storsvc: ['rpcss'],
  devdrivesvc: ['storsvc'],
  vds: ['plugplay', 'rpcss'],
  vss: ['rpcss'],
  aihost: ['resourcepolicyserver', 'rpcss'],
  copilotsvc: ['aihost', 'rpcss'],
  recallsvc: ['aihost', 'rpcss'],
  wsearch: ['rpcss']
};

export function getServiceProtectionInfo(serviceName: string): ServiceProtectionMeta {
  const key = (serviceName || '').trim().toLowerCase();
  return (
    CRITICAL_SERVICE_PROTECTION_MAP[key] || {
      tier: 'normal',
      reasonKo: '',
      reasonEn: ''
    }
  );
}

export interface RawServiceLike {
  Name: string;
  DisplayName?: string;
  Status?: number | string;
  StartType?: number | string;
  DependsOn?: string[];
  DependedBy?: string[];
}

export function buildDependencyGraph(services: RawServiceLike[]): Record<string, ServiceDependencyNode> {
  const presentKeys = new Set<string>();
  const keyToCanonical = new Map<string, string>();

  for (const svc of services || []) {
    if (!svc?.Name) continue;
    const key = svc.Name.trim().toLowerCase();
    presentKeys.add(key);
    if (!keyToCanonical.has(key)) {
      keyToCanonical.set(key, svc.Name.trim());
    }
  }

  const dependsOnSets = new Map<string, Set<string>>();
  const dependedBySets = new Map<string, Set<string>>();

  for (const key of presentKeys) {
    dependsOnSets.set(key, new Set<string>());
    dependedBySets.set(key, new Set<string>());
  }

  const link = (childKey: string, parentKey: string) => {
    if (!childKey || !parentKey || childKey === parentKey) return;
    if (!presentKeys.has(childKey) || !presentKeys.has(parentKey)) return;
    dependsOnSets.get(childKey)!.add(parentKey);
    dependedBySets.get(parentKey)!.add(childKey);
  };

  for (const svc of services || []) {
    if (!svc?.Name) continue;
    const key = svc.Name.trim().toLowerCase();

    if (Array.isArray(svc.DependsOn)) {
      for (const p of svc.DependsOn) {
        if (typeof p === 'string' && p.trim()) {
          link(key, p.trim().toLowerCase());
        }
      }
    }
    if (Array.isArray(svc.DependedBy)) {
      for (const c of svc.DependedBy) {
        if (typeof c === 'string' && c.trim()) {
          link(c.trim().toLowerCase(), key);
        }
      }
    }

    const curatedParents = CURATED_SERVICE_DEPENDS_ON[key];
    if (curatedParents) {
      for (const p of curatedParents) {
        link(key, p);
      }
    }
  }

  const levelMemo = new Map<string, number>();
  const visiting = new Set<string>();

  const computeLevel = (key: string): number => {
    if (levelMemo.has(key)) return levelMemo.get(key)!;
    if (visiting.has(key)) return 0; // Break unexpected cycle safely

    visiting.add(key);
    let maxParentLevel = -1;
    for (const parentKey of dependsOnSets.get(key) || []) {
      const parentLevel = computeLevel(parentKey);
      if (parentLevel > maxParentLevel) {
        maxParentLevel = parentLevel;
      }
    }
    visiting.delete(key);

    const level = maxParentLevel + 1;
    levelMemo.set(key, level);
    return level;
  };

  const graph: Record<string, ServiceDependencyNode> = {};
  for (const key of presentKeys) {
    const level = computeLevel(key);
    const dependsOn = Array.from(dependsOnSets.get(key) || []).map((k) => keyToCanonical.get(k) || k);
    const dependedBy = Array.from(dependedBySets.get(key) || []).map((k) => keyToCanonical.get(k) || k);
    graph[key] = { level, dependsOn, dependedBy };
  }

  return graph;
}

export function formatServiceProtectionSummary(
  lang: Language,
  serviceDisplayName: string,
  serviceName: string,
  action: 'stop' | 'restart' | 'disable',
  protection: ServiceProtectionMeta,
  runningDependents: string[]
): { title: string; message: string } {
  const actionLabelKo = action === 'stop' ? '중지' : action === 'restart' ? '재시작' : '사용 안 함(중지)';
  const actionLabelEn = action === 'stop' ? 'STOP' : action === 'restart' ? 'RESTART' : 'DISABLE & STOP';

  const lines: string[] = [];
  if (lang === 'KO') {
    if (protection.tier === 'critical') {
      lines.push(`⚠️ [${serviceDisplayName}] (${serviceName})은(는) Windows 핵심 보호 서비스입니다.`);
      if (protection.reasonKo) lines.push(protection.reasonKo);
    } else {
      lines.push(`⚠️ [${serviceDisplayName}] (${serviceName}) 서비스를 ${actionLabelKo}하려고 합니다.`);
    }

    if (runningDependents.length > 0) {
      const preview = runningDependents.slice(0, 6).join(', ');
      const extra = runningDependents.length > 6 ? ` 외 ${runningDependents.length - 6}개` : '';
      lines.push(
        `\n현재 실행 중인 하위 의존 서비스 ${runningDependents.length}개가 함께 ${action === 'restart' ? '재시작' : '강제 중지'}될 수 있습니다:\n• ${preview}${extra}`
      );
    }

    lines.push(`\n정말 [${actionLabelKo}] 작업을 진행하시겠습니까?`);
    return {
      title: protection.tier === 'critical' ? '핵심 시스템 서비스 보호 경고' : '연쇄 의존 서비스 중지 경고',
      message: lines.join('\n')
    };
  }

  if (protection.tier === 'critical') {
    lines.push(`⚠️ [${serviceDisplayName}] (${serviceName}) is a critical Windows core service.`);
    if (protection.reasonEn) lines.push(protection.reasonEn);
  } else {
    lines.push(`⚠️ You are about to ${actionLabelEn} [${serviceDisplayName}] (${serviceName}).`);
  }

  if (runningDependents.length > 0) {
    const preview = runningDependents.slice(0, 6).join(', ');
    const extra = runningDependents.length > 6 ? ` (+${runningDependents.length - 6} more)` : '';
    lines.push(
      `\n${runningDependents.length} active dependent service(s) may also be ${action === 'restart' ? 'restarted' : 'force-stopped'}:\n• ${preview}${extra}`
    );
  }

  lines.push(`\nProceed with ${actionLabelEn}?`);
  return {
    title: protection.tier === 'critical' ? 'Critical System Service Protection' : 'Dependent Service Impact Warning',
    message: lines.join('\n')
  };
}
