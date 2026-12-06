# 🔧 AhBi_Service_Manager v1.1.1 (System Service Manager)

**AhBi_Service_Manager**는 **Electron / Tauri + React + Native C++ Sidecar** 아키텍처를 기반으로 구축된 **Windows 시스템 서비스 관리 전용 유틸리티**입니다.  
Windows 10 및 Windows 11(24H2 ~ 26H2 Build 26300) 환경에서 실시간 서비스 제어, 에디션별 표준 시작 유형 복구, 6종 스마트 서비스 프리셋(적용/해제) 기능을 제공합니다.

---

## 🚀 주요 기능 (Key Features)

- **Windows 11 24H2 ~ 26H2 (Build 26300) 완벽 대응**: `midisrv`, `Sysmon`, `MDCoreSvc`, `whesvc`, `McpManagementService`, `WaaSMedicSvc`, `WcmSvc`, `WebThreatDefSvc`, `UCPD`, `StateRepository` 등 최신 Windows 서비스까지 450여 개 이상 서비스를 수록했습니다.
- **7개 그룹 · 30개 개별 카테고리 드롭다운 분류**: Windows 업데이트, 코파일럿/AI, Defender/방화벽, USB/블루투스, 오디오/MIDI, 네트워크/DNS/DHCP, Hyper-V/WSL 등 단일 목적 30개 카테고리를 검색형 드롭다운과 `ALL/RUN/STP/AUTO/MAN/DIS` 필터로 정밀 탐색합니다.
- **6대 스마트 서비스 프리셋 적용 / 해제**: 게이밍 저지연, 개인정보/텔레메트리 차단, 보안 방어 강화, 모바일/블루투스, 프린터/레거시, 코파일럿/AI 경량화 프리셋의 원클릭 적용과 원상 복구(해제)를 모두 지원합니다.
- **에디션별 표준 프로필 복구**: Windows Home / Pro / Enterprise / Education / Workstation / LTSC 표준 시작 유형과 현재 서비스 설정을 비교해 안전하게 복구합니다.
- **GitHub Releases 실시간 자동 업데이트 & Unpacked Multi-File 인스톨러**: 앱 실행 시 최신 릴리즈를 자동 감지해 업데이트 알림 팝업을 띄우며, 폴더 풀림(Unpacked Multi-File) NSIS 인스톨러는 기존 설치 삭제/덮어쓰기 프롬프트, `/S` 무인 설치, 이중 방화벽 규칙 자동 등록을 지원합니다.
- **Active OS & WinPE 듀얼 환경 지원**: 일반 Windows SCM 직접 제어뿐 아니라 WinPE 오프라인 `SYSTEM` 하이브 기반 서비스 복구를 지원합니다.
- **초경량 Tauri & Electron 패키징**: `build.bat`, `build_all.bat`, `build_tauri_modules.bat` 등 통합 빌드 스크립트와 `scripts/sync_version.js` 기반 SemVer 2.0.0 SSoT 버전 관리를 제공합니다.

---

## 🛠️ 주요 스크립트 안내

| 스크립트 | 용도 |
| :--- | :--- |
| `npm run dev` | 로컬 Vite 웹 개발 서버 실행 (`http://localhost:3000`) |
| `npm run sync:version` | `package.json` 기준 전체 프로젝트 버전 동기화 (`node scripts/sync_version.js`) |
| `build.bat` | 대화형 Windows 통합 빌드 런처 |
| `build_release.bat` | 패치노트 버전 동기화 ➔ C++ ➔ Web ➔ NSIS 셋업 인스톨러 원클릭 빌드 |
| `build_all.bat` | C++ Sidecar ➔ Vite Web ➔ Tauri(선택) ➔ Unpacked Multi-File NSIS 인스톨러 일괄 빌드 |

---

## 🌐 공식 채널 및 제작자 정보 (Official Channels)

- **개발자 (Developer)**: AhBiYout
- **저작권 (Copyright)**: AhBiYout
- **GitHub 저장소 (Repository)**: [https://github.com/AhBiYout-all/AhBi_Service_Manager](https://github.com/AhBiYout-all/AhBi_Service_Manager)
- **공식 구글 블로그 (Blog)**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- **소속회사 (Company)**: (주)청운정보시스템 ([https://www.cisnet.co.kr](https://www.cisnet.co.kr))

---
© 1998-2026 AhBiYout. All Rights Reserved.
