
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { WinpeDialog } from '@/lib/winpeDialog';
import { EDITION_PROFILES, I18N, getServiceRecoveryCmds, SYSTEM_ICONS } from '@/constants';
import { systemApi } from '@/services/systemApi';
import { DEFAULT_SERVICES } from '@/services/mockDataStore';
import { resolveServiceDisplayName } from '@/utils/serviceNameResolver';
import {
  SERVICE_CATEGORY_GROUPS,
  SERVICE_CATEGORY_LIST,
  SERVICE_CATEGORY_MAP,
  categorizeService,
  type ServiceCategory,
} from '@/utils/serviceCategories';

interface WindowsService {
  Name: string;
  DisplayName: string;
  Status: number | string;
  StartType: number | string;
}

interface ServicesTabProps {
  lang: 'KO' | 'EN';
  runSystemAction: (action: string, payload?: any, description?: string, silence?: boolean, isHighRisk?: boolean) => Promise<{ success: boolean; output?: string; error?: string }>;
  editionId: string | null;
  winVersion: string | null;
  isExecuting?: boolean;
  hasPowerShell?: boolean | null;
}

const isEditionProfileMatch = (profileId: string, detectedEdition: string | null): boolean => {
  if (!detectedEdition) return false;
  const norm = detectedEdition.trim().toLowerCase();
  if (norm === profileId.toLowerCase()) return true;

  switch (profileId) {
    case 'Core':
      return norm.startsWith('core') || norm.includes('home');
    case 'Workstation':
      return norm.includes('workstation');
    case 'Professional':
      return !norm.includes('workstation') && (norm.startsWith('professional') || norm === 'pro');
    case 'LTSC':
      return norm === 'enterprises' || norm === 'enterprisesn' || norm === 'iotenterprises' || norm.includes('ltsc') || norm.includes('ltsb');
    case 'Enterprise':
      return norm.startsWith('enterprise') && !norm.endsWith('s') && !norm.endsWith('sn') && !norm.includes('ltsc') && !norm.includes('ltsb');
    case 'Education':
      return norm.startsWith('education');
    default:
      return false;
  }
};

const ServicesTab: React.FC<ServicesTabProps> = ({ lang, runSystemAction, editionId, winVersion, isExecuting, hasPowerShell }) => {
  const t = I18N[lang];
  const smartCmds = getServiceRecoveryCmds(editionId, winVersion);
  
  const [services, setServices] = useState<WindowsService[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>(() => new Date().toLocaleTimeString());
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'running' | 'stopped' | 'auto' | 'manual' | 'disabled'>('all');
  const [category, setCategory] = useState<ServiceCategory>('all');
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [categoryMenuSearch, setCategoryMenuSearch] = useState('');
  const categoryDropdownRef = useRef<HTMLDivElement | null>(null);
  const [busyService, setBusyService] = useState<string | null>(null);

  useEffect(() => {
    if (!isCategoryMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target as Node)) {
        setIsCategoryMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCategoryMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCategoryMenuOpen]);

  const fetchServices = async () => {
    setIsLoadingServices(true);
    try {
      const res = await systemApi.executeSystemAction('get-services-list');
      if (res.success && res.output) {
        let cleanedOutput = res.output.trim();
        const startIdx = cleanedOutput.indexOf('[');
        const startObjIdx = cleanedOutput.indexOf('{');
        let parsed = null;
        
        try {
          if (startIdx !== -1) {
            const endIdx = cleanedOutput.lastIndexOf(']');
            if (endIdx > startIdx) {
              parsed = JSON.parse(cleanedOutput.substring(startIdx, endIdx + 1));
            }
          } else if (startObjIdx !== -1) {
            const endIdx = cleanedOutput.lastIndexOf('}');
            if (endIdx > startObjIdx) {
              parsed = JSON.parse(cleanedOutput.substring(startObjIdx, endIdx + 1));
            }
          } else {
            parsed = JSON.parse(cleanedOutput);
          }
        } catch (jsonErr) {
          console.warn("JSON extract parse failed, trying direct parse:", jsonErr);
          parsed = JSON.parse(cleanedOutput);
        }

        if (parsed) {
          const data = Array.isArray(parsed) ? parsed : [parsed];
          if (data.length > 0) {
            setServices(data);
            return;
          }
        }
      }
      
      // Fallback to pre-defined services if result is not success or output is empty/invalid
      setServices(DEFAULT_SERVICES);
    } catch (e) {
      console.error("Failed to fetch services list, falling back to static list:", e);
      setServices(DEFAULT_SERVICES);
    } finally {
      setLastRefreshedAt(new Date().toLocaleTimeString());
      setIsLoadingServices(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [hasPowerShell]);

  const handleServiceAction = async (name: string, action: string, displayName: string, extraPayload: any = {}) => {
    setBusyService(name);
    const prevServices = [...services];
    // Optimistic UI updates
    if (action === 'start') {
      setServices(prev => prev.map(s => s.Name.toLowerCase() === name.toLowerCase() ? { ...s, Status: 'Running' } : s));
    } else if (action === 'stop') {
      setServices(prev => prev.map(s => s.Name.toLowerCase() === name.toLowerCase() ? { ...s, Status: 'Stopped' } : s));
    } else if (action === 'set-starttype' && extraPayload.startType) {
      setServices(prev => prev.map(s => s.Name.toLowerCase() === name.toLowerCase() ? { ...s, StartType: extraPayload.startType } : s));
    }

    try {
      const desc = `${action} service: ${displayName}`;
      const res = await runSystemAction('service-control', { name, action, ...extraPayload }, desc);
      if (res.success) {
        await fetchServices();
      } else {
        setServices(prevServices); // Revert
        await WinpeDialog.alert(
          lang === 'KO'
            ? `[${displayName}] 서비스 제어에 실패했습니다.${res.error ? `\n사유: ${res.error}` : ''}`
            : `Failed to execute '${action}' on ${displayName}.${res.error ? `\nReason: ${res.error}` : ''}`,
          lang === 'KO' ? '서비스 제어 실패' : 'Service Action Failed'
        );
      }
    } catch (err: any) {
      setServices(prevServices);
      await WinpeDialog.alert(
        lang === 'KO'
          ? `[${displayName}] 서비스 작업 중 오류가 발생했습니다.\n${err?.message || String(err)}`
          : `Error executing '${action}' on ${displayName}.\n${err?.message || String(err)}`,
        lang === 'KO' ? '서비스 제어 오류' : 'Service Action Error'
      );
    } finally {
      setBusyService(null);
    }
  };

  const stats = useMemo(() => {
    let running = 0;
    let stopped = 0;
    let automatic = 0;
    let manual = 0;
    let disabled = 0;

    services.forEach(s => {
      const isRun = s.Status === 4 || String(s.Status).toLowerCase() === 'running';
      if (isRun) running++;
      else stopped++;

      const st = String(s.StartType || '').toLowerCase();
      if (st.includes('auto')) automatic++;
      else if (st.includes('manual') || st.includes('demand')) manual++;
      else if (st.includes('disable')) disabled++;
    });

    return { total: services.length, running, stopped, automatic, manual, disabled };
  }, [services]);

  const enrichedServices = useMemo(() => {
    return (services || [])
      .filter((s): s is WindowsService => Boolean(s))
      .map((svc) => {
        const svcName = svc.Name || 'UnknownService';
        const resolved = resolveServiceDisplayName(svcName, svc.DisplayName, lang);
        const svcCategory = categorizeService(svcName, svc.DisplayName || resolved.displayName);
        return {
          svc,
          svcName,
          resolved,
          svcCategory,
        };
      })
      .sort((a, b) => a.resolved.displayName.localeCompare(b.resolved.displayName));
  }, [services, lang]);

  const baseFilteredServices = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return enrichedServices.filter(({ svc, svcName, resolved, svcCategory }) => {
      const catMeta = SERVICE_CATEGORY_MAP[svcCategory];
      const matchesSearch =
        !q ||
        resolved.displayName.toLowerCase().includes(q) ||
        (svc.DisplayName && String(svc.DisplayName).toLowerCase().includes(q)) ||
        svcName.toLowerCase().includes(q) ||
        catMeta.ko.toLowerCase().includes(q) ||
        catMeta.en.toLowerCase().includes(q);

      const isRun = svc.Status === 4 || String(svc.Status || '').toLowerCase() === 'running';
      const st = String(svc.StartType || '').toLowerCase();

      let matchesFilter = true;
      if (filter === 'running') matchesFilter = isRun;
      else if (filter === 'stopped') matchesFilter = !isRun;
      else if (filter === 'auto') matchesFilter = st.includes('auto');
      else if (filter === 'manual') matchesFilter = st.includes('manual') || st.includes('demand');
      else if (filter === 'disabled') matchesFilter = st.includes('disable');

      return matchesSearch && matchesFilter;
    });
  }, [enrichedServices, searchQuery, filter]);

  const categoryCounts = useMemo(() => {
    const counts = {} as Record<ServiceCategory, number>;
    for (const item of SERVICE_CATEGORY_LIST) {
      counts[item.id] = 0;
    }
    counts.all = baseFilteredServices.length;

    for (const item of baseFilteredServices) {
      counts[item.svcCategory] = (counts[item.svcCategory] || 0) + 1;
    }

    return counts;
  }, [baseFilteredServices]);

  const filteredCategoryMenuGroups = useMemo(() => {
    const q = categoryMenuSearch.toLowerCase().trim();
    return SERVICE_CATEGORY_GROUPS.map((group) => {
      const items = SERVICE_CATEGORY_LIST.filter((cat) => {
        if (cat.group !== group.id) return false;
        if (!q) return true;
        return (
          cat.ko.toLowerCase().includes(q) ||
          cat.en.toLowerCase().includes(q) ||
          cat.descKo.toLowerCase().includes(q) ||
          cat.descEn.toLowerCase().includes(q)
        );
      });
      return { group, items };
    }).filter((entry) => entry.items.length > 0);
  }, [categoryMenuSearch]);

  const filteredServices = useMemo(() => {
    if (category === 'all') return baseFilteredServices;
    return baseFilteredServices.filter((item) => item.svcCategory === category);
  }, [baseFilteredServices, category]);

  const [inspectingPreset, setInspectingPreset] = useState<any | null>(null);
  const [inspectMode, setInspectMode] = useState<'apply' | 'disable'>('apply');
  const [busyPresetId, setBusyPresetId] = useState<string | null>(null);

  const win11Presets = [
    {
      id: 'win26h2_platform',
      title: lang === 'KO' ? '⚡ Win 11 26H2 플랫폼 & 보안·MIDI 2.0' : 'Win 11 26H2 Platform, Security & MIDI 2.0',
      desc: lang === 'KO' ? 'Build 26300 기반 관리자 보호 JIT(Appinfo), Defender Core, QMR 빠른 복구, Wi-Fi 7, MIDI 2.0 및 내장 Sysmon 구성' : 'Build 26300 Admin Protection JIT, Defender Core, QMR Recovery, Wi-Fi 7, MIDI 2.0 & Built-in Sysmon',
      icon: SYSTEM_ICONS.Shield,
      color: 'from-cyan-500/20 to-teal-500/10 border-cyan-500/30 text-cyan-400',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      btnColor: 'bg-cyan-600 hover:bg-cyan-500',
      actions: [
        { service: 'MDCoreSvc', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? 'Microsoft Defender 코어 보호 및 무결성 엔진' : 'Microsoft Defender Antivirus Core Protection' },
        { service: 'WcmSvc', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? 'Windows 연결 관리자 (Wi-Fi 7 및 빠른 네트워크 전환)' : 'Windows Connection Manager (Wi-Fi 7 & Roaming)' },
        { service: 'whesvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'Windows 상태 및 최적화 환경 로컬 진단 서비스' : 'Windows Health & Optimized Experiences Service' },
        { service: 'Appinfo', startup: 'Manual', isStart: false, desc: lang === 'KO' ? '관리자 보호(JIT) 및 UAC 권한 상승 브로커' : 'Application Information (Admin Protection JIT / UAC)' },
        { service: 'WaaSMedicSvc', startup: 'Manual', isStart: false, desc: lang === 'KO' ? 'Windows 업데이트 복구(Medic) & 빠른 복구(QMR)' : 'Windows Update Medic & Quick Machine Recovery' },
        { service: 'midisrv', startup: 'Manual', isStart: false, desc: lang === 'KO' ? 'Windows 네이티브 MIDI 2.0 다중 클라이언트 서비스' : 'Windows Native MIDI 2.0 Service' },
        { service: 'Sysmon', startup: 'Manual', isStart: false, desc: lang === 'KO' ? '26H2 내장 Sysmon 보안 이벤트 로깅 (선택 기능 대기)' : '26H2 Built-in Sysmon Event Monitor (On-demand)' }
      ],
      cmds: [
        'Set-Service -Name "MDCoreSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "WcmSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "whesvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "Appinfo" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "WaaSMedicSvc" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "midisrv" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "Sysmon" -StartupType Manual -ErrorAction SilentlyContinue',
        'Start-Service -Name "MDCoreSvc" -ErrorAction SilentlyContinue',
        'Start-Service -Name "WcmSvc" -ErrorAction SilentlyContinue'
      ],
      disableActions: [
        { service: 'whesvc', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? '상태 진단 서비스 중지 및 사용 안 함 (핵심 보안·네트워크는 유지)' : 'Disable Health & Diagnostics (Keeps Defender/Wi-Fi safe)' },
        { service: 'midisrv', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'Windows MIDI 2.0 서비스 중지 및 사용 안 함' : 'Stop & Disable Windows MIDI 2.0 Service' },
        { service: 'Sysmon', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? '내장 Sysmon 이벤트 모니터 중지 및 사용 안 함' : 'Stop & Disable Built-in Sysmon Monitor' },
        { service: 'WaaSMedicSvc', startup: 'Manual', isStop: true, desc: lang === 'KO' ? '업데이트 복구(Medic) 대기 상태로 전환 및 중지' : 'Stop & Set Update Medic to Manual Standby' }
      ],
      disableCmds: [
        'Set-Service -Name "whesvc" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "whesvc" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "midisrv" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "midisrv" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "Sysmon" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "Sysmon" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "WaaSMedicSvc" -StartupType Manual -ErrorAction SilentlyContinue; Stop-Service -Name "WaaSMedicSvc" -Force -ErrorAction SilentlyContinue'
      ]
    },
    {
      id: 'win26h1_silicon',
      title: lang === 'KO' ? '⚡ Win 11 26H1 차세대 실리콘 & NPU 가속' : 'Win 11 26H1 Next-Gen Silicon & NPU Boost',
      desc: lang === 'KO' ? 'Build 28000 Snapdragon X2, Nvidia N1, PhiSilo, ResourcePolicyServer, DirectStorage Ultra 최적화' : 'Optimizes Build 28000 Snapdragon X2, Nvidia N1, PhiSilo, NPU Governor & DirectStorage Ultra',
      icon: SYSTEM_ICONS.Cpu,
      color: 'from-fuchsia-500/20 to-purple-500/10 border-fuchsia-500/30 text-fuchsia-400',
      badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30',
      btnColor: 'bg-fuchsia-600 hover:bg-fuchsia-500',
      actions: [
        { service: 'ResourcePolicyServer', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? 'NPU 및 온디바이스 AI 연산 리소스 거버너' : 'NPU & On-device AI Computing Resource Governor' },
        { service: 'GameInput', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? 'DirectStorage Ultra 및 초저지연 I/O 입력 엔진' : 'DirectStorage Ultra & Low-Latency I/O Input Engine' },
        { service: 'StorSvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'NVMe 스토리지 센스 및 초고속 I/O 최적화' : 'NVMe Storage Sense & Ultra-fast I/O Optimizer' },
        { service: 'DispBrokerDesktopSvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? '가변 주사율(VRR) 및 Auto-HDR 디스플레이 브로커' : 'Variable Refresh Rate (VRR) & Auto-HDR Broker' },
        { service: 'AIHost', startup: 'Manual', isStart: false, desc: lang === 'KO' ? 'Windows AI 호스트 런타임 (온디맨드 대기)' : 'Windows AI Host Runtime (On-demand Standby)' },
        { service: 'PhiSilo', startup: 'Manual', isStart: false, desc: lang === 'KO' ? '온디바이스 SLM(소형 언어 모델) 격리 Silo' : 'On-Device SLM (Small Language Model) Silo' },
        { service: 'DevDriveSvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'ReFS Dev Drive 개발자 고속 파일시스템 필터' : 'ReFS Dev Drive High-Speed Filesystem Filter' }
      ],
      cmds: [
        'Set-Service -Name "ResourcePolicyServer" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "GameInput" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "StorSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "DispBrokerDesktopSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "AIHost" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "PhiSilo" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "DevDriveSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Start-Service -Name "ResourcePolicyServer" -ErrorAction SilentlyContinue',
        'Start-Service -Name "GameInput" -ErrorAction SilentlyContinue'
      ],
      disableActions: [
        { service: 'ResourcePolicyServer', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'NPU AI 리소스 거버너 중지 및 사용 안 함' : 'Stop & Disable NPU Resource Policy Governor' },
        { service: 'GameInput', startup: 'Manual', isStop: true, desc: lang === 'KO' ? 'GameInput 서비스 중지 및 수동 전환' : 'Stop & Set GameInput to Manual' },
        { service: 'StorSvc', startup: 'Manual', isStop: false, desc: lang === 'KO' ? '스토리지 서비스 수동 시작 유형으로 복원' : 'Revert Storage Service to Manual' },
        { service: 'DispBrokerDesktopSvc', startup: 'Manual', isStop: false, desc: lang === 'KO' ? '디스플레이 브로커 수동 시작 유형으로 복원' : 'Revert Display Broker to Manual' },
        { service: 'AIHost', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'Windows AI 호스트 중지 및 사용 안 함' : 'Stop & Disable Windows AI Host Runtime' },
        { service: 'PhiSilo', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'PhiSilo 온디바이스 SLM 중지 및 사용 안 함' : 'Stop & Disable PhiSilo SLM Container' },
        { service: 'DevDriveSvc', startup: 'Manual', isStop: true, desc: lang === 'KO' ? 'Dev Drive 필터 서비스 중지 및 수동 전환' : 'Stop & Set Dev Drive Filter to Manual' }
      ],
      disableCmds: [
        'Set-Service -Name "ResourcePolicyServer" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "ResourcePolicyServer" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "GameInput" -StartupType Manual -ErrorAction SilentlyContinue; Stop-Service -Name "GameInput" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "StorSvc" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "DispBrokerDesktopSvc" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "AIHost" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "AIHost" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "PhiSilo" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "PhiSilo" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "DevDriveSvc" -StartupType Manual -ErrorAction SilentlyContinue; Stop-Service -Name "DevDriveSvc" -Force -ErrorAction SilentlyContinue'
      ]
    },
    {
      id: 'gaming_boost',
      title: lang === 'KO' ? 'Win 11 게이밍 & DirectStorage 가속' : 'Win 11 Gaming & DirectStorage Boost',
      desc: lang === 'KO' ? 'GameInput, DirectStorage 가속 활성화 및 지연 유발 백그라운드 프로세스 최적화' : 'Optimizes GameInput, DirectStorage and tunes background latency',
      icon: SYSTEM_ICONS.Zap,
      color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      btnColor: 'bg-amber-600 hover:bg-amber-500',
      actions: [
        { service: 'GameInput', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? '게임패드/컨트롤러 초저지연 입력 및 DirectStorage' : 'Low-Latency Gamepad Input & DirectStorage Engine' },
        { service: 'StorSvc', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? 'NVMe 게임 로딩 가속 및 스토리지 I/O 큐 최적화' : 'NVMe Game Loading Boost & Storage I/O Queue' },
        { service: 'DispBrokerDesktopSvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? '가변 주사율(VRR) & Auto-HDR 디스플레이 브로커' : 'Variable Refresh Rate (VRR) & Auto-HDR Compositor' }
      ],
      cmds: [
        'Set-Service -Name "GameInput" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "StorSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "DispBrokerDesktopSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Start-Service -Name "GameInput" -ErrorAction SilentlyContinue',
        'Start-Service -Name "StorSvc" -ErrorAction SilentlyContinue'
      ],
      disableActions: [
        { service: 'GameInput', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'GameInput 서비스 중지 및 사용 안 함' : 'Stop & Disable GameInput Service' },
        { service: 'StorSvc', startup: 'Manual', isStop: false, desc: lang === 'KO' ? '스토리지 서비스 수동 모드로 복원' : 'Revert Storage Service to Manual' },
        { service: 'DispBrokerDesktopSvc', startup: 'Manual', isStop: false, desc: lang === 'KO' ? '디스플레이 브로커 수동 모드로 복원' : 'Revert Display Broker to Manual' }
      ],
      disableCmds: [
        'Set-Service -Name "GameInput" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "GameInput" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "StorSvc" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "DispBrokerDesktopSvc" -StartupType Manual -ErrorAction SilentlyContinue'
      ]
    },
    {
      id: 'ai_copilot',
      title: lang === 'KO' ? 'Win 11 AI & 코파일럿 엔진 최적화' : 'Win 11 AI & Copilot Engine Optimizer',
      desc: lang === 'KO' ? 'Copilot, Recall, ResourcePolicyServer NPU 거버너 서비스 정상화 및 부하 관리' : 'Normalizes Copilot, Recall, ResourcePolicyServer NPU Governor services',
      icon: SYSTEM_ICONS.Cpu,
      color: 'from-indigo-500/20 to-cyan-500/10 border-indigo-500/30 text-indigo-400',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
      btnColor: 'bg-indigo-600 hover:bg-indigo-500',
      actions: [
        { service: 'CopilotSvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'Windows Copilot AI 보조 엔진' : 'Windows Copilot AI Assistant Engine' },
        { service: 'RecallSvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'Recall 시맨틱 AI 활동 검색 & 스냅샷 서비스' : 'Recall Semantic AI Activity Search & Snapshot' },
        { service: 'ResourcePolicyServer', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'NPU 자원 스케줄링 및 AI 전력 거버너' : 'NPU Resource Scheduling & AI Power Governor' },
        { service: 'AIHost', startup: 'Manual', isStart: false, desc: lang === 'KO' ? 'Windows AI 호스트 백그라운드 프로세스' : 'Windows AI Host Background Runtime' }
      ],
      cmds: [
        'Set-Service -Name "CopilotSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "RecallSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "ResourcePolicyServer" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "AIHost" -StartupType Manual -ErrorAction SilentlyContinue'
      ],
      disableActions: [
        { service: 'CopilotSvc', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'Windows Copilot 서비스 중지 및 비활성화' : 'Stop & Disable Windows Copilot Service' },
        { service: 'RecallSvc', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'Recall 스냅샷/시맨틱 검색 중지 및 비활성화' : 'Stop & Disable Windows Recall Service' },
        { service: 'ResourcePolicyServer', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'AI 리소스 NPU 거버너 중지 및 비활성화' : 'Stop & Disable AI Resource Policy Server' },
        { service: 'AIHost', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'Windows AI 호스트 런타임 중지 및 비활성화' : 'Stop & Disable Windows AI Host Runtime' }
      ],
      disableCmds: [
        'Set-Service -Name "CopilotSvc" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "CopilotSvc" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "RecallSvc" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "RecallSvc" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "ResourcePolicyServer" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "ResourcePolicyServer" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "AIHost" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "AIHost" -Force -ErrorAction SilentlyContinue'
      ]
    },
    {
      id: 'phone_link',
      title: lang === 'KO' ? 'Win 11 모바일 연동 & 클립보드 복구' : 'Phone Link & Cloud Clipboard Restore',
      desc: lang === 'KO' ? 'Phone Link, 클라우드 클립보드(Win+V), 주변 공유(CDPUserSvc), 설정 백업 정상 복구' : 'Restores Phone Link, Cloud Clipboard (Win+V), Nearby Sharing & Settings Backup',
      icon: SYSTEM_ICONS.Globe,
      color: 'from-blue-500/20 to-sky-500/10 border-blue-500/30 text-blue-400',
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      btnColor: 'bg-blue-600 hover:bg-blue-500',
      actions: [
        { service: 'PhoneSvc', startup: 'Manual', isStart: false, desc: lang === 'KO' ? 'Phone Link 휴대폰과 연결 백그라운드 통신' : 'Phone Link Background Communication Host' },
        { service: 'CDPUserSvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? '연결된 장치 플랫폼 & 주변 공유(Nearby Sharing)' : 'Connected Devices Platform & Nearby Sharing' },
        { service: 'cbdhsvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? '클라우드 클립보드 기록(Win+V 키 호스트)' : 'Cloud Clipboard History (Win+V Key Host)' },
        { service: 'OneSyncSvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'Microsoft 계정 & 클라우드 데이터 동기화' : 'Microsoft Account & Cloud Sync Host' },
        { service: 'WpnUserService', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'Windows 푸시 알림 사용자 서비스' : 'Windows Push Notifications User Service' },
        { service: 'CloudBackupRestoreSvc', startup: 'Manual', isStart: false, desc: lang === 'KO' ? '26H2 Windows 설정 클라우드 백업 및 복원' : '26H2 Windows Settings Cloud Backup & Restore' }
      ],
      cmds: [
        'Set-Service -Name "PhoneSvc" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "CDPUserSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "cbdhsvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "OneSyncSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "WpnUserService" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "CloudBackupRestoreSvc" -StartupType Manual -ErrorAction SilentlyContinue'
      ],
      disableActions: [
        { service: 'PhoneSvc', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'Phone Link 휴대폰 연동 중지 및 사용 안 함' : 'Stop & Disable Phone Link Service' },
        { service: 'CDPUserSvc', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? '연결된 장치 및 주변 공유 중지/비활성화' : 'Stop & Disable Connected Devices Platform' },
        { service: 'cbdhsvc', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? '클라우드 클립보드 기록 중지 및 비활성화' : 'Stop & Disable Cloud Clipboard Service' },
        { service: 'OneSyncSvc', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'Microsoft 계정 동기화 호스트 중지/비활성화' : 'Stop & Disable Cloud Sync Host' },
        { service: 'WpnUserService', startup: 'Manual', isStop: true, desc: lang === 'KO' ? '푸시 알림 사용자 서비스 중지 및 수동 전환' : 'Stop & Set Push Notifications to Manual' },
        { service: 'CloudBackupRestoreSvc', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'Windows 설정 클라우드 백업 중지 및 비활성화' : 'Stop & Disable Cloud Settings Backup' }
      ],
      disableCmds: [
        'Set-Service -Name "PhoneSvc" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "PhoneSvc" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "CDPUserSvc" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "CDPUserSvc" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "cbdhsvc" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "cbdhsvc" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "OneSyncSvc" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "OneSyncSvc" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "WpnUserService" -StartupType Manual -ErrorAction SilentlyContinue; Stop-Service -Name "WpnUserService" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "CloudBackupRestoreSvc" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "CloudBackupRestoreSvc" -Force -ErrorAction SilentlyContinue'
      ]
    },
    {
      id: 'security_shield',
      title: lang === 'KO' ? 'Win 11 보안 코어 & Defender 26H2' : 'Win 11 Security Shield & Defender 26H2',
      desc: lang === 'KO' ? 'Defender, MDCoreSvc, SmartScreen, 웹 위협 방어, Passkey Vault 핵심 보안 일괄 활성화' : 'Enables Defender, MDCoreSvc, SmartScreen, Web Threat Defense & Passkey Vault',
      icon: SYSTEM_ICONS.Shield,
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      btnColor: 'bg-emerald-600 hover:bg-emerald-500',
      actions: [
        { service: 'WinDefend', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? 'Microsoft Defender 실시간 안티바이러스 엔진' : 'Microsoft Defender Real-Time Antivirus Engine' },
        { service: 'MDCoreSvc', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? 'Microsoft Defender 코어 보호 및 무결성 서비스' : 'Microsoft Defender Antivirus Core Service' },
        { service: 'SecurityHealthService', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? 'Windows 보안 센터 알림 및 상태 모니터링' : 'Windows Security Center Notifications & Monitor' },
        { service: 'mpssvc', startup: 'Automatic', isStart: true, desc: lang === 'KO' ? 'Windows Defender 방화벽 코어 서비스' : 'Windows Defender Firewall Core Service' },
        { service: 'Sense', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'Microsoft Defender ATP 고급 엔드포인트 방어' : 'Microsoft Defender ATP Endpoint Protection' },
        { service: 'SmartScreen', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? 'Windows Defender SmartScreen 악성 필터' : 'Windows Defender SmartScreen URL/App Filter' },
        { service: 'WebThreatDefSvc', startup: 'Manual', isStart: false, desc: lang === 'KO' ? '웹 위협 및 피싱 차단 코어 서비스' : 'Web Threat Defense Core Service' },
        { service: 'VaultSvc', startup: 'Automatic', isStart: false, desc: lang === 'KO' ? '패스키(Passkey) 및 자격 증명 보안 보관함' : 'Passkey & Credential Security Vault' }
      ],
      cmds: [
        'Set-Service -Name "WinDefend" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "MDCoreSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "SecurityHealthService" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "mpssvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "Sense" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "SmartScreen" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Set-Service -Name "WebThreatDefSvc" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "VaultSvc" -StartupType Automatic -ErrorAction SilentlyContinue',
        'Start-Service -Name "WinDefend" -ErrorAction SilentlyContinue',
        'Start-Service -Name "MDCoreSvc" -ErrorAction SilentlyContinue',
        'Start-Service -Name "SecurityHealthService" -ErrorAction SilentlyContinue',
        'Start-Service -Name "mpssvc" -ErrorAction SilentlyContinue'
      ],
      disableActions: [
        { service: 'Sense', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? 'Defender ATP 엔드포인트 원격 방어 중지/비활성화' : 'Stop & Disable Defender ATP (Sense)' },
        { service: 'SmartScreen', startup: 'Manual', isStop: true, desc: lang === 'KO' ? 'SmartScreen 필터 중지 및 수동 전환' : 'Stop & Set SmartScreen to Manual' },
        { service: 'WebThreatDefSvc', startup: 'Disabled', isStop: true, desc: lang === 'KO' ? '웹 위협 방어 코어 중지 및 비활성화' : 'Stop & Disable Web Threat Defense' },
        { service: 'SecurityHealthService', startup: 'Manual', isStop: false, desc: lang === 'KO' ? '보안 센터 백그라운드 알림 수동으로 전환' : 'Set Security Center Monitor to Manual' },
        { service: 'VaultSvc', startup: 'Manual', isStop: false, desc: lang === 'KO' ? '자격 증명 보관함 수동 모드로 전환 (방화벽/AV 유지)' : 'Set Credential Vault to Manual (Keeps Firewall/AV)' }
      ],
      disableCmds: [
        'Set-Service -Name "Sense" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "Sense" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "SmartScreen" -StartupType Manual -ErrorAction SilentlyContinue; Stop-Service -Name "SmartScreen" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "WebThreatDefSvc" -StartupType Disabled -ErrorAction SilentlyContinue; Stop-Service -Name "WebThreatDefSvc" -Force -ErrorAction SilentlyContinue',
        'Set-Service -Name "SecurityHealthService" -StartupType Manual -ErrorAction SilentlyContinue',
        'Set-Service -Name "VaultSvc" -StartupType Manual -ErrorAction SilentlyContinue'
      ]
    }
  ];

  const getPresetStatus = (preset: (typeof win11Presets)[number]) => {
    let presentApplyCount = 0;
    let appliedCount = 0;
    let presentDisableCount = 0;
    let disabledCount = 0;

    for (const act of preset.actions) {
      const match = services.find((s) => s.Name.toLowerCase() === act.service.toLowerCase());
      if (!match) continue;
      presentApplyCount++;
      const st = String(match.StartType || '').toLowerCase();
      const isRun = match.Status === 4 || String(match.Status || '').toLowerCase() === 'running';
      const targetMatch =
        (act.startup === 'Automatic' && st.includes('auto')) ||
        (act.startup === 'Manual' && (st.includes('manual') || st.includes('demand')));
      if (targetMatch && (!act.isStart || isRun)) {
        appliedCount++;
      }
    }

    for (const dAct of preset.disableActions) {
      const match = services.find((s) => s.Name.toLowerCase() === dAct.service.toLowerCase());
      if (!match) continue;
      presentDisableCount++;
      const st = String(match.StartType || '').toLowerCase();
      const isRun = match.Status === 4 || String(match.Status || '').toLowerCase() === 'running';
      const targetMatch =
        (dAct.startup === 'Disabled' && st.includes('disable')) ||
        (dAct.startup === 'Manual' && (st.includes('manual') || st.includes('demand')));
      if (targetMatch && (!dAct.isStop || !isRun)) {
        disabledCount++;
      }
    }

    if (presentApplyCount > 0 && appliedCount === presentApplyCount) return 'applied';
    if (presentDisableCount > 0 && disabledCount === presentDisableCount) return 'disabled';
    if (appliedCount > 0) return 'partial';
    return 'idle';
  };

  const handlePresetAction = async (preset: (typeof win11Presets)[number], mode: 'apply' | 'disable') => {
    const confirmMsg =
      mode === 'apply'
        ? lang === 'KO'
          ? `[${preset.title}] 프리셋을 적용하시겠습니까? (${preset.actions.length}개 서비스 최적화)`
          : `Apply [${preset.title}] preset? (${preset.actions.length} services)`
        : lang === 'KO'
          ? `[${preset.title}] 프리셋을 해제(비활성화/기본 복원)하시겠습니까? (${preset.disableActions.length}개 서비스 중지·복원)`
          : `Disable / revert [${preset.title}] preset? (${preset.disableActions.length} services)`;

    if (!(await WinpeDialog.confirm(confirmMsg))) return;

    setBusyPresetId(`${preset.id}:${mode}`);
    try {
      const cmds = mode === 'apply' ? preset.cmds : preset.disableCmds;
      const actionLabel = `${mode === 'apply' ? 'Apply' : 'Disable'} Preset: ${preset.title}`;
      const res = await runSystemAction('smart-service-recovery', { cmds }, actionLabel, false, true);
      if (res.success) {
        await fetchServices();
      } else {
        await WinpeDialog.alert(
          lang === 'KO'
            ? `[${preset.title}] 프리셋 ${mode === 'apply' ? '적용' : '해제'}에 실패했습니다.${res.error ? `\n사유: ${res.error}` : ''}`
            : `Failed to ${mode} preset [${preset.title}].${res.error ? `\nReason: ${res.error}` : ''}`,
          lang === 'KO' ? '프리셋 실행 실패' : 'Preset Execution Failed'
        );
      }
    } finally {
      setBusyPresetId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4 relative z-10">
          <div className="flex flex-col gap-1">
            <h3 className="text-[11px] font-black text-rose-400 uppercase italic tracking-widest">{t.services.masterTitle}</h3>
            <div className="flex items-center gap-3">
              <p className="text-[10px] text-slate-500 uppercase">{t.detected}: <span className="text-rose-300 font-bold">{editionId || 'Scanning...'}</span></p>
              <div className="w-1 h-1 bg-slate-700 rounded-full"></div>
              <p className="text-[10px] text-slate-500 uppercase">Version: <span className="text-emerald-400 font-bold">{winVersion || 'Scanning...'}</span></p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={fetchServices}
              disabled={isLoadingServices || isExecuting}
              title={lang === 'KO' ? '서비스 목록 전체 새로고침' : 'Refresh services list'}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all active:scale-95 border border-white/5"
            >
              <SYSTEM_ICONS.Refresh className={`w-4 h-4 text-slate-400 ${isLoadingServices ? 'animate-spin' : ''}`} />
            </button>
            <button 
              onClick={() => runSystemAction('open-admin-tools', undefined, 'Open Admin Tools')} 
              disabled={isExecuting}
              className={`px-5 py-3 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-black uppercase rounded-xl shadow-lg transition-all active:scale-95 flex items-center gap-2 ${isExecuting ? 'opacity-50 cursor-wait' : ''}`}
            >
              <SYSTEM_ICONS.Settings className="w-4 h-4" />
              {t.services.openAdminTools}
            </button>
          </div>
        </div>

        {/* Smart Recovery Card */}
        <div 
          className="mb-8 p-5 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl flex items-center justify-between gap-6 shadow-xl group/smart hover:bg-emerald-950/30 transition-colors"
          data-tooltip-title={t.services.smartRecovery}
          data-tooltip-desc={t.services.smartRecoveryDesc}
        >
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-600/30 group-hover/smart:scale-110 transition-transform">
              <SYSTEM_ICONS.Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-[12px] font-black text-white uppercase tracking-widest">{t.services.smartRecovery}</h4>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[8px] font-mono font-bold rounded-md uppercase">
                  WIN 11 26H2 / 26H1 / 25H2 / 24H2
                </span>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono font-bold">AUTOMATED INTELLIGENT RESTORE</span>
            </div>
          </div>
          <button 
            onClick={async () => {
              if (await WinpeDialog.confirm(t.confirmFull)) {
                const res = await runSystemAction('smart-service-recovery', { cmds: smartCmds }, "Smart Service Recovery", false, true);
                if (res.success) {
                  await fetchServices();
                } else {
                  await WinpeDialog.alert(
                    lang === 'KO'
                      ? `스마트 서비스 복구에 실패했습니다.${res.error ? `\n사유: ${res.error}` : ''}`
                      : `Smart service recovery failed.${res.error ? `\nReason: ${res.error}` : ''}`,
                    lang === 'KO' ? '복구 실행 실패' : 'Recovery Failed'
                  );
                }
              }
            }}
            disabled={isExecuting}
            data-tooltip-title={t.services.smartRecovery}
            data-tooltip-desc={t.services.smartRecoveryDesc}
            className={`px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black uppercase rounded-xl transition-all shadow-xl active:scale-95 group-hover/smart:shadow-emerald-500/20 ${isExecuting ? 'opacity-50 cursor-wait' : ''}`}
          >
            {isExecuting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : t.apply}
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {Object.entries(EDITION_PROFILES).map(([id, p]) => {
            const isMatch = isEditionProfileMatch(id, editionId);
            const profileDesc = lang === 'KO' ? `${p.label} 전용 최적 서비스 프로파일 및 보안 구성 적용` : `Applies optimized service and security profile for ${p.label}`;
            return (
              <div 
                key={id} 
                className={`group flex flex-col border border-white/5 rounded-3xl overflow-hidden transition-all duration-300 ${!isMatch ? 'opacity-30 grayscale-[50%] scale-[0.98]' : 'ring-2 ring-rose-500/50 shadow-2xl scale-100 hover:scale-[1.02]'}`}
                data-tooltip-title={`${p.label} Profile`}
                data-tooltip-desc={profileDesc}
              >
                <div className={`p-4 bg-gradient-to-br ${p.color} text-center font-black text-white uppercase text-[12px] tracking-widest shadow-inner`}>
                  {p.label}
                </div>
                <div className="p-4 bg-slate-800/40 flex-1 flex flex-col justify-center">
                   <button 
                    disabled={!isMatch || isExecuting} 
                    onClick={async () => {
                      if (await WinpeDialog.confirm(t.confirmFull)) {
                        const res = await runSystemAction('apply-edition-profile', { cmds: p.cmds }, `Apply ${p.label} Profile`, false, true);
                        if (res.success) {
                          await fetchServices();
                        } else {
                          await WinpeDialog.alert(
                            lang === 'KO'
                              ? `[${p.label}] 에디션 프로필 적용에 실패했습니다.${res.error ? `\n사유: ${res.error}` : ''}`
                              : `Failed to apply [${p.label}] profile.${res.error ? `\nReason: ${res.error}` : ''}`,
                            lang === 'KO' ? '프로필 적용 실패' : 'Profile Apply Failed'
                          );
                        }
                      }
                    }} 
                    data-tooltip-title={`${p.label} Profile`}
                    data-tooltip-desc={profileDesc}
                    className={`w-full py-3 text-[10px] font-black uppercase rounded-xl transition-all ${isMatch ? 'bg-white/5 hover:bg-rose-600 text-white shadow-lg active:scale-95' : 'bg-slate-900/50 text-slate-700 cursor-not-allowed'} ${isExecuting ? 'opacity-50 cursor-wait' : ''}`}
                  >
                    {isExecuting && isMatch ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div> : (isMatch ? t.apply : t.mismatch)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Windows 11 23H2 ~ 26H2 Smart Presets */}
      <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h3 className="text-[11px] font-black text-emerald-400 uppercase italic tracking-widest leading-none mb-1">
              {lang === 'KO' ? 'Windows 11 23H2 ~ 26H2 스마트 서비스 프리셋' : 'Windows 11 23H2 – 26H2 Smart Service Presets'}
            </h3>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">
              {lang === 'KO' ? '26H2 (Build 26300) · 26H1 실리콘/NPU · MIDI 2.0/Sysmon · DirectStorage · 모바일 연동 및 보안 코어 원클릭 최적화' : 'One-click Optimization for 26H2 (Build 26300), 26H1 Silicon/NPU, MIDI 2.0/Sysmon, DirectStorage & Security'}
            </p>
          </div>
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono font-bold rounded-lg uppercase tracking-wider shrink-0">
            WIN 11 26H2 READY
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {win11Presets.map((preset, pIdx) => {
            const Icon = preset.icon;
            const presetStatus = getPresetStatus(preset);
            const isApplyingThis = busyPresetId === `${preset.id}:apply`;
            const isDisablingThis = busyPresetId === `${preset.id}:disable`;
            
            // Format tooltip text for native browser tooltip
            const tooltipContent = [
              `[${preset.title}]`,
              preset.desc,
              '',
              lang === 'KO' ? '■ 적용 시 서비스 목록:' : '■ Apply Target Services:',
              ...preset.actions.map((act, idx) => 
                ` ${idx + 1}. ${act.service} ➔ [${act.startup}${act.isStart ? ' + 즉시 시작' : ''}] : ${act.desc}`
              ),
              '',
              lang === 'KO' ? '■ 해제 시 서비스 목록:' : '■ Disable/Revert Target Services:',
              ...preset.disableActions.map((act, idx) =>
                ` ${idx + 1}. ${act.service} ➔ [${act.startup}${act.isStop ? ' + 중지' : ''}] : ${act.desc}`
              )
            ].join('\n');

            // Responsive tooltip alignment for 3-column desktop grid to prevent edge clipping
            const tooltipAlignClass = pIdx % 3 === 0 
              ? 'lg:left-0 lg:translate-x-0 lg:origin-bottom-left' 
              : pIdx % 3 === 2 
                ? 'lg:right-0 lg:left-auto lg:translate-x-0 lg:origin-bottom-right' 
                : 'lg:left-1/2 lg:-translate-x-1/2 lg:origin-bottom';

            return (
              <div 
                key={preset.id}
                title={tooltipContent}
                className={`group relative p-4 bg-gradient-to-br ${preset.color} border rounded-2xl flex flex-col justify-between transition-all duration-300 hover:scale-[1.02] shadow-xl min-h-[124px]`}
              >
                {/* Title + Live Status Badge */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="p-2 bg-white/10 rounded-xl shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <h4 className="text-[11px] font-black text-white leading-snug">{preset.title}</h4>
                  </div>
                  <span className={`px-1.5 py-0.5 rounded-md text-[8px] font-mono font-black uppercase border shrink-0 ${
                    presetStatus === 'applied'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : presetStatus === 'disabled'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : presetStatus === 'partial'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800/80 text-slate-400 border-white/10'
                  }`}>
                    {presetStatus === 'applied'
                      ? (lang === 'KO' ? '적용됨' : 'ACTIVE')
                      : presetStatus === 'disabled'
                        ? (lang === 'KO' ? '해제됨' : 'OFF')
                        : presetStatus === 'partial'
                          ? (lang === 'KO' ? '부분 적용' : 'PARTIAL')
                          : (lang === 'KO' ? '대기' : 'READY')}
                  </span>
                </div>

                {/* Floating Rich Tooltip on Hover */}
                <div className={`absolute bottom-[105%] left-1/2 -translate-x-1/2 ${tooltipAlignClass} w-80 bg-slate-950/95 border border-white/20 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.95)] backdrop-blur-2xl p-4 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-50 scale-95 group-hover:scale-100 origin-bottom`}>
                  {/* Tooltip Header */}
                  <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-white/10 rounded-lg">
                        <Icon className="w-3.5 h-3.5 text-white" />
                      </div>
                      <span className="text-[11px] font-black text-white leading-tight">
                        {preset.title}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-emerald-400 font-bold shrink-0">{preset.actions.length}개</span>
                  </div>

                  {/* Preset Description */}
                  <div className="p-2.5 bg-white/5 border border-white/10 rounded-xl mb-2.5">
                    <div className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                      {lang === 'KO' ? '프리셋 상세 설명' : 'Preset Description'}
                    </div>
                    <p className="text-[9px] text-slate-200 font-medium leading-relaxed">
                      {preset.desc}
                    </p>
                  </div>

                  {/* Executed Services List */}
                  <div className="flex items-center justify-between mb-1.5 px-0.5">
                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                      {lang === 'KO' ? '적용 / 해제 대상 서비스' : 'Apply / Disable Target Services'}
                    </span>
                    <span className="text-[8px] font-mono text-indigo-300">
                      {lang === 'KO' ? '시작 모드 & 동작' : 'Startup & Action'}
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                    {preset.actions.map((act) => (
                      <div key={act.service} className="p-1.5 bg-slate-900/90 border border-white/5 rounded-lg text-left">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <span className="text-[9px] font-mono font-black text-indigo-300">{act.service}</span>
                          <div className="flex items-center gap-1">
                            <span className={`text-[7px] font-mono px-1 py-0.2 rounded font-bold uppercase ${
                              act.startup.includes('Auto') ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                            }`}>
                              {act.startup}
                            </span>
                            {act.isStart && (
                              <span className="text-[7px] font-mono px-1 py-0.2 rounded font-bold bg-cyan-500/20 text-cyan-300 uppercase">
                                START
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-[8px] text-slate-400 leading-tight">{act.desc}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[8px] text-slate-500 font-mono">
                    <span>💡 {lang === 'KO' ? '원클릭 적용 / 해제 지원' : 'One-click Apply / Disable'}</span>
                    <span 
                      className="text-indigo-400 hover:text-indigo-300 underline cursor-pointer" 
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectMode('apply');
                        setInspectingPreset(preset);
                      }}
                    >
                      {lang === 'KO' ? '적용·해제 명령 보기' : 'View Apply/Disable'}
                    </span>
                  </div>
                </div>

                {/* Card Action Controls: Inspect + Apply + Disable */}
                <div className="flex gap-1.5 items-center mt-auto pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setInspectMode('apply');
                      setInspectingPreset(preset);
                    }}
                    title={lang === 'KO' ? '적용/해제 서비스 목록 및 파워쉘 명령 상세 보기' : 'View Apply/Disable services and PowerShell script'}
                    className="p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all active:scale-95 border border-white/10 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <SYSTEM_ICONS.List className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isExecuting}
                    onClick={() => handlePresetAction(preset, 'apply')}
                    className={`flex-1 py-2.5 ${preset.btnColor} text-white text-[10px] font-black uppercase rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1`}
                  >
                    {isApplyingThis ? (
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <span>{t.apply}</span>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isExecuting}
                    onClick={() => handlePresetAction(preset, 'disable')}
                    title={lang === 'KO' ? '이 프리셋의 선택 서비스를 중지하거나 기본/비활성 상태로 해제합니다.' : 'Stop and revert/disable services in this preset.'}
                    className="px-3.5 py-2.5 bg-rose-500/20 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-500/30 text-[10px] font-black uppercase rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center shrink-0"
                  >
                    {isDisablingThis ? (
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <span>{lang === 'KO' ? '해제' : 'Disable'}</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Preset Details Modal */}
      {inspectingPreset && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-white/15 rounded-3xl p-6 md:p-8 max-w-2xl w-full shadow-2xl relative flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-2xl">
                  {React.createElement(inspectingPreset.icon, { className: "w-6 h-6" })}
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">{inspectingPreset.title}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">{inspectingPreset.desc}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectingPreset(null)}
                className="p-2 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
              >
                <SYSTEM_ICONS.Close className="w-5 h-5" />
              </button>
            </div>

            {/* Apply / Disable Mode Switcher */}
            <div className="flex items-center gap-2 pt-4">
              <button
                type="button"
                onClick={() => setInspectMode('apply')}
                className={`flex-1 py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                  inspectMode === 'apply'
                    ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                    : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'KO' ? `적용(활성화) 동작 (${inspectingPreset.actions.length})` : `Apply Mode (${inspectingPreset.actions.length})`}
              </button>
              <button
                type="button"
                onClick={() => setInspectMode('disable')}
                className={`flex-1 py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                  inspectMode === 'disable'
                    ? 'bg-rose-600/20 border-rose-500 text-rose-300'
                    : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'KO' ? `해제(중지·복원) 동작 (${inspectingPreset.disableActions.length})` : `Disable / Revert Mode (${inspectingPreset.disableActions.length})`}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar my-4 space-y-4 pr-1">
              {(() => {
                const activeActions = inspectMode === 'apply' ? inspectingPreset.actions : inspectingPreset.disableActions;
                const activeCmds = inspectMode === 'apply' ? inspectingPreset.cmds : inspectingPreset.disableCmds;
                return (
                  <>
                    <div>
                      <h4 className={`text-[11px] font-black uppercase tracking-widest mb-2 flex items-center gap-2 ${
                        inspectMode === 'apply' ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        <SYSTEM_ICONS.Check className="w-3.5 h-3.5" />
                        {inspectMode === 'apply'
                          ? (lang === 'KO' ? '적용 시 실행 대상 서비스 목록' : 'Services Applied by Preset')
                          : (lang === 'KO' ? '해제 시 중지·비활성 대상 서비스 목록' : 'Services Disabled/Reverted by Preset')} ({activeActions.length})
                      </h4>
                      <div className="grid grid-cols-1 gap-2">
                        {activeActions.map((act: any, idx: number) => (
                          <div key={act.service} className="p-3 bg-slate-800/60 border border-white/5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <span className="text-[9px] font-mono text-slate-500 mt-0.5">{idx + 1}.</span>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] font-mono font-black text-indigo-300">{act.service}</span>
                                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                                    act.startup.includes('Auto')
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                      : act.startup.includes('Disabled')
                                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  }`}>
                                    {act.startup}
                                  </span>
                                  {act.isStart && (
                                    <span className="text-[8px] font-mono px-1.5 py-0.5 rounded font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase">
                                      START
                                    </span>
                                  )}
                                  {act.isStop && (
                                    <span className="text-[8px] font-mono px-1.5 py-0.5 rounded font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase">
                                      STOP
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-400 mt-0.5">{act.desc}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[11px] font-black text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <SYSTEM_ICONS.Terminal className="w-3.5 h-3.5 text-indigo-400" />
                        {lang === 'KO' ? '실행될 PowerShell 스크립트' : 'PowerShell Script to Execute'}
                      </h4>
                      <div className="p-3 bg-black/60 border border-white/10 rounded-xl font-mono text-[9px] text-slate-300 overflow-x-auto custom-scrollbar space-y-1">
                        {activeCmds.map((cmd: string, cIdx: number) => (
                          <div key={cIdx} className={`${inspectMode === 'apply' ? 'text-emerald-400/90' : 'text-rose-400/90'} whitespace-pre`}>{cmd}</div>
                        ))}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setInspectingPreset(null)}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black uppercase rounded-xl transition-all cursor-pointer"
              >
                {lang === 'KO' ? '닫기' : 'Close'}
              </button>
              <button
                type="button"
                disabled={isExecuting}
                onClick={async () => {
                  const target = inspectingPreset;
                  setInspectingPreset(null);
                  await handlePresetAction(target, 'disable');
                }}
                className="px-4 py-2.5 bg-rose-600/80 hover:bg-rose-600 text-white text-[10px] font-black uppercase rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {lang === 'KO' ? '프리셋 해제' : 'Disable Preset'}
              </button>
              <button
                type="button"
                disabled={isExecuting}
                onClick={async () => {
                  const target = inspectingPreset;
                  setInspectingPreset(null);
                  await handlePresetAction(target, 'apply');
                }}
                className={`px-5 py-2.5 ${inspectingPreset.btnColor} text-white text-[10px] font-black uppercase rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer`}
              >
                {isExecuting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div> : (lang === 'KO' ? '지금 즉시 적용' : 'Apply Now')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Service Explorer */}
      <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h3 className="text-[11px] font-black text-indigo-400 uppercase italic tracking-widest leading-none mb-1">Service Intelligence Console</h3>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{lang === 'KO' ? '시스템 서비스 실시간 제어 & 시작 유형 관리' : 'Real-time System Service & Startup Type Management'}</p>
          </div>
          
          {/* Status Metric Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 bg-indigo-950/30 border border-indigo-500/20 rounded-xl flex items-center gap-2">
              <span className="text-[10px] text-slate-400 uppercase font-bold">{lang === 'KO' ? '전체' : 'Total'}:</span>
              <span className="text-[11px] text-indigo-400 font-mono font-black">{stats.total}</span>
            </div>
            <div className="px-3 py-1.5 bg-emerald-950/30 border border-emerald-500/20 rounded-xl flex items-center gap-2">
              <span className="text-[10px] text-slate-400 uppercase font-bold">{lang === 'KO' ? '실행 중' : 'Running'}:</span>
              <span className="text-[11px] text-emerald-400 font-mono font-black">{stats.running}</span>
            </div>
            <div className="px-3 py-1.5 bg-rose-950/30 border border-rose-500/20 rounded-xl flex items-center gap-2">
              <span className="text-[10px] text-slate-400 uppercase font-bold">{lang === 'KO' ? '중지됨' : 'Stopped'}:</span>
              <span className="text-[11px] text-rose-400 font-mono font-black">{stats.stopped}</span>
            </div>
          </div>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="space-y-3 mb-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            {/* Left Group: Granular Category Dropdown + Service Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
              {/* Individual Category Dropdown Menu */}
              <div className="relative" ref={categoryDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsCategoryMenuOpen((prev) => !prev)}
                  aria-expanded={isCategoryMenuOpen}
                  aria-haspopup="listbox"
                  className={`w-full sm:w-80 flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl border text-left transition-all ${
                    isCategoryMenuOpen || category !== 'all'
                      ? 'bg-slate-900 border-indigo-500/40 text-white shadow-lg shadow-indigo-950/30'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${SERVICE_CATEGORY_MAP[category].dotColor}`} />
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 shrink-0">
                      {lang === 'KO' ? '카테고리' : 'Category'}
                    </span>
                    <span className="text-[11px] font-bold text-white truncate">
                      {lang === 'KO' ? SERVICE_CATEGORY_MAP[category].ko : SERVICE_CATEGORY_MAP[category].en}
                    </span>
                  </span>

                  <span className="flex items-center gap-2 shrink-0">
                    <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[9px] font-mono font-black">
                      {categoryCounts[category] || 0}
                    </span>
                    <svg
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isCategoryMenuOpen ? 'rotate-180 text-indigo-400' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>

                {isCategoryMenuOpen && (
                  <div className="absolute left-0 top-full mt-2 z-50 w-full sm:w-[540px] lg:w-[660px] bg-slate-900/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in duration-150">
                    {/* Dropdown Search Header */}
                    <div className="p-3 border-b border-white/10 bg-slate-950/60 flex items-center gap-2">
                      <div className="relative flex-1">
                        <SYSTEM_ICONS.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="text"
                          autoFocus
                          value={categoryMenuSearch}
                          onChange={(e) => setCategoryMenuSearch(e.target.value)}
                          placeholder={lang === 'KO' ? '개별 카테고리 또는 키워드 검색 (예: 블루투스, 프린터, 방화벽)...' : 'Search individual categories (e.g. Bluetooth, Printer, Firewall)...'}
                          className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-7 py-1.5 text-[11px] text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        />
                        {categoryMenuSearch && (
                          <button
                            type="button"
                            onClick={() => setCategoryMenuSearch('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-[10px] px-1"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCategory('all');
                          setCategoryMenuSearch('');
                          setIsCategoryMenuOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase border transition-all shrink-0 ${
                          category === 'all'
                            ? 'bg-indigo-600 text-white border-indigo-400/50'
                            : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                        }`}
                      >
                        {lang === 'KO' ? '전체 보기' : 'Show All'} ({categoryCounts.all || 0})
                      </button>
                    </div>

                    {/* Grouped Individual Categories List */}
                    <div className="max-h-[380px] overflow-y-auto custom-scrollbar p-3 space-y-3.5">
                      {filteredCategoryMenuGroups.length === 0 ? (
                        <div className="py-10 text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                          {lang === 'KO' ? '일치하는 카테고리가 없습니다' : 'No matching category'}
                        </div>
                      ) : (
                        filteredCategoryMenuGroups.map(({ group, items }) => (
                          <div key={group.id}>
                            <div className="flex items-center justify-between px-1.5 mb-1.5">
                              <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400">
                                {lang === 'KO' ? group.ko : group.en}
                              </span>
                              <span className="text-[9px] font-mono text-slate-500">
                                {items.length} {lang === 'KO' ? '항목' : 'items'}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {items.map((cat) => {
                                const isActive = category === cat.id;
                                const count = categoryCounts[cat.id] || 0;
                                const isEmpty = count === 0 && !isActive;

                                return (
                                  <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => {
                                      setCategory(cat.id);
                                      setCategoryMenuSearch('');
                                      setIsCategoryMenuOpen(false);
                                    }}
                                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-all ${
                                      isActive
                                        ? cat.activeClass
                                        : isEmpty
                                          ? 'bg-white/[0.02] border-white/[0.04] text-slate-500 hover:text-slate-200 hover:bg-white/5'
                                          : 'bg-white/[0.04] border-white/5 text-slate-200 hover:text-white hover:bg-white/10'
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5">
                                        <span className={`w-2 h-2 rounded-full shrink-0 ${cat.dotColor}`} />
                                        <span className="text-[11px] font-bold truncate">
                                          {lang === 'KO' ? cat.ko : cat.en}
                                        </span>
                                      </div>
                                      <p className="text-[9px] text-slate-400 truncate mt-0.5 pl-3.5">
                                        {lang === 'KO' ? cat.descKo : cat.descEn}
                                      </p>
                                    </div>
                                    <span
                                      className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded-md shrink-0 ${
                                        isActive
                                          ? 'bg-indigo-500/30 text-white border border-indigo-400/40'
                                          : 'bg-black/35 text-slate-400'
                                      }`}
                                    >
                                      {count}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Service Search Input */}
              <div className="relative flex-1 max-w-sm">
                <SYSTEM_ICONS.Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder={lang === 'KO' ? '서비스 명칭, 키 또는 카테고리 검색...' : 'Search service name, key or category...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white/5 border border-white/5 rounded-xl pl-9 pr-8 py-2 text-[11px] text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 w-full transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-[10px] font-bold px-1"
                    title={lang === 'KO' ? '검색 지우기' : 'Clear search'}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Right Group: Status / Startup Filters & Reset */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-white/5 rounded-xl border border-white/5 p-1">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg transition-all ${filter === 'all' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  ALL
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('running')}
                  className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg transition-all ${filter === 'running' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  RUN
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('stopped')}
                  className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg transition-all ${filter === 'stopped' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  STP
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('auto')}
                  className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg transition-all ${filter === 'auto' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  AUTO
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('manual')}
                  className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg transition-all ${filter === 'manual' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  MAN
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('disabled')}
                  className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-lg transition-all ${filter === 'disabled' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  DIS
                </button>
              </div>

              {(category !== 'all' || filter !== 'all' || searchQuery !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory('all');
                    setFilter('all');
                    setSearchQuery('');
                    setCategoryMenuSearch('');
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-black uppercase text-slate-300 hover:text-white transition-all"
                >
                  {lang === 'KO' ? '필터 초기화' : 'Reset'}
                </button>
              )}
            </div>
          </div>

          {/* Active Category Context Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-950/40 border border-white/5 rounded-xl">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${SERVICE_CATEGORY_MAP[category].dotColor}`} />
              <span className="text-[10px] font-black text-slate-200 shrink-0">
                {lang === 'KO' ? SERVICE_CATEGORY_MAP[category].ko : SERVICE_CATEGORY_MAP[category].en}
              </span>
              <span className="text-[10px] text-slate-600">•</span>
              <span className="text-[10px] text-slate-400 truncate">
                {lang === 'KO' ? SERVICE_CATEGORY_MAP[category].descKo : SERVICE_CATEGORY_MAP[category].descEn}
              </span>
            </div>
            {category !== 'all' && (
              <button
                type="button"
                onClick={() => setCategory('all')}
                className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors shrink-0"
              >
                {lang === 'KO' ? '전체 서비스 보기 ✕' : 'View All ✕'}
              </button>
            )}
          </div>
        </div>

        <div className="bg-slate-950/40 rounded-2xl border border-white/5 overflow-hidden">
          <div className="max-h-[540px] overflow-y-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-900 z-10">
                <tr className="border-b border-white/5">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">{lang === 'KO' ? '서비스 명칭' : 'Service Display Name'}</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest w-24 text-center">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest w-36 text-center">Start Type</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest w-52 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingServices ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/5 animate-pulse">
                      <td className="px-6 py-4"><div className="h-3 w-48 bg-white/5 rounded" /></td>
                      <td className="px-6 py-4"><div className="h-4 w-16 bg-white/5 rounded-full mx-auto" /></td>
                      <td className="px-6 py-4"><div className="h-3 w-20 bg-white/5 rounded mx-auto" /></td>
                      <td className="px-6 py-4"><div className="h-8 w-36 bg-white/5 rounded-lg ml-auto" /></td>
                    </tr>
                  ))
                ) : filteredServices.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-20 text-center text-[10px] text-slate-500 uppercase font-black tracking-widest">
                      {lang === 'KO' ? '일치하는 서비스가 없습니다' : 'No matching services found'}
                    </td>
                  </tr>
                ) : (
                  filteredServices.map(({ svc, resolved, svcCategory }) => {
                    const isRunning = svc.Status === 4 || String(svc.Status).toLowerCase() === 'running';
                    const isBusy = busyService === svc.Name || isExecuting;
                    const startTypeStr = String(svc.StartType || 'Automatic');
                    const catMeta = SERVICE_CATEGORY_MAP[svcCategory];

                    return (
                      <tr key={svc.Name} className="border-b border-white/5 hover:bg-white/5 transition-colors group/row">
                        <td className="px-6 py-3.5">
                          <p className="text-[11px] font-bold text-white leading-none mb-1.5 group-hover/row:text-indigo-400 transition-colors">
                            {resolved.displayName}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-[9px] text-slate-500 uppercase font-mono">{svc.Name}</p>
                            <button
                              type="button"
                              onClick={() => setCategory(svcCategory)}
                              title={lang === 'KO' ? `${catMeta.ko} 카테고리로 필터링` : `Filter by ${catMeta.en}`}
                              className={`inline-flex items-center gap-1 text-[8px] px-1.5 py-0.5 rounded border font-bold transition-opacity hover:opacity-100 ${catMeta.badgeClass}`}
                            >
                              <span className={`w-1 h-1 rounded-full ${catMeta.dotColor}`} />
                              {lang === 'KO' ? catMeta.ko : catMeta.en}
                            </button>
                            {resolved.isCorruptedFixed && (
                              <span className="text-[7px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold uppercase" title="Corrupted or unresolved DLL resource path normalized">
                                {lang === 'KO' ? '복원됨' : 'AUTO-HEALED'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter shadow-sm border inline-block ${
                            isRunning ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20 opacity-60'
                          }`}>
                            {isRunning ? 'Running' : 'Stopped'}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <select
                            value={startTypeStr.includes('Auto') ? 'Automatic' : startTypeStr.includes('Manual') ? 'Manual' : 'Disabled'}
                            onChange={(e) => handleServiceAction(svc.Name, 'set-starttype', resolved.displayName, { startType: e.target.value })}
                            disabled={isBusy}
                            className="bg-slate-900 border border-white/10 text-slate-300 text-[10px] font-mono font-bold rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 cursor-pointer disabled:opacity-50"
                          >
                            <option value="Automatic">Automatic</option>
                            <option value="Manual">Manual</option>
                            <option value="Disabled">Disabled</option>
                          </select>
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            {isRunning ? (
                              <button
                                onClick={() => handleServiceAction(svc.Name, 'stop', resolved.displayName)}
                                disabled={isBusy}
                                className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white text-[9px] font-black uppercase rounded-lg border border-rose-500/20 transition-all active:scale-95 disabled:opacity-50"
                              >
                                STOP
                              </button>
                            ) : (
                              <button
                                onClick={() => handleServiceAction(svc.Name, 'start', resolved.displayName)}
                                disabled={isBusy}
                                className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white text-[9px] font-black uppercase rounded-lg border border-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
                              >
                                START
                              </button>
                            )}
                            <button
                              onClick={() => handleServiceAction(svc.Name, 'restart', resolved.displayName)}
                              disabled={isBusy}
                              className="p-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg border border-white/5 transition-all disabled:opacity-50"
                              title={lang === 'KO' ? '서비스 재시작' : 'Restart Service'}
                            >
                              <SYSTEM_ICONS.Refresh className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3 bg-slate-900 border-t border-white/5 flex items-center justify-between">
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">
              {lang === 'KO'
                ? `${SERVICE_CATEGORY_MAP[category].ko} · ${filteredServices.length}개 서비스 표시 중 (전체 ${services.length}개)`
                : `${SERVICE_CATEGORY_MAP[category].en} · Showing ${filteredServices.length} of ${services.length} Services`}
            </p>
            <p className="text-[9px] text-slate-500 font-mono font-bold">{lastRefreshedAt}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServicesTab;
