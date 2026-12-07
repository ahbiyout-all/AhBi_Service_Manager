<div align="center">

# 🔧 AhBi_Service_Manager v1.3.1 (System Service Manager)

**🌐 Language**: [**🇰🇷 한국어**](#-한국어-korean) · [**🇺🇸 English**](#-english) · [**📄 English Only (`README.en.md`)**](./README.en.md)

[![Platform](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011%20(24H2~26H2)-0078D6?logo=windows)](https://github.com/AhBiYout-all/AhBi_Service_Manager/releases)
[![Release](https://img.shields.io/badge/Release-AhBi__Service__Manager%20v1.3.1-2ea44f?logo=github)](https://github.com/AhBiYout-all/AhBi_Service_Manager/releases/latest)
[![Stack](https://img.shields.io/badge/Stack-Electron%20%2F%20Tauri%20%2B%20React%20%2B%20C%2B%2B-3178C6)](#)

</div>

---

## 🇰🇷 한국어 (Korean)

**AhBi_Service_Manager**는 **Electron / Tauri + React + Native C++ Sidecar** 아키텍처를 기반으로 구축된 **Windows 시스템 서비스 관리 전용 유틸리티**입니다.  
Windows 10 및 Windows 11(24H2 ~ 26H2 Build 26300) 환경에서 실시간 서비스 제어, 에디션별 표준 시작 유형 복구, 6종 스마트 서비스 프리셋(적용/해제) 기능을 제공합니다.

### 🚀 주요 기능 (Key Features)

- **Windows 11 24H2 ~ 26H2 (Build 26300) 완벽 대응**: `midisrv`, `Sysmon`, `MDCoreSvc`, `whesvc`, `McpManagementService`, `WaaSMedicSvc`, `WcmSvc`, `WebThreatDefSvc`, `UCPD`, `StateRepository` 등 최신 Windows 서비스까지 450여 개 이상 서비스를 수록했습니다.
- **7개 그룹 · 30개 개별 카테고리 드롭다운 분류**: Windows 업데이트, 코파일럿/AI, Defender/방화벽, USB/블루투스, 오디오/MIDI, 네트워크/DNS/DHCP, Hyper-V/WSL 등 단일 목적 30개 카테고리를 검색형 드롭다운과 `ALL/RUN/STP/AUTO/MAN/DIS` 필터로 정밀 탐색합니다.
- **6대 스마트 서비스 프리셋 적용 / 해제**: 게이밍 저지연, 개인정보/텔레메트리 차단, 보안 방어 강화, 모바일/블루투스, 프린터/레거시, 코파일럿/AI 경량화 프리셋의 원클릭 적용과 원상 복구(해제)를 모두 지원합니다.
- **에디션별 표준 프로필 복구**: Windows Home / Pro / Enterprise / Education / Workstation / LTSC 표준 시작 유형과 현재 서비스 설정을 비교해 안전하게 복구합니다.
- **GitHub Releases 실시간 자동 업데이트 & Unpacked Multi-File 인스톨러**: 앱 실행 시 최신 릴리즈를 자동 감지해 업데이트 알림 팝업을 띄우며, 폴더 풀림(Unpacked Multi-File) NSIS 인스톨러는 기존 설치 삭제/덮어쓰기 프롬프트, `/S` 무인 설치, 이중 방화벽 규칙 자동 등록을 지원합니다.
- **Active OS & WinPE 듀얼 환경 지원**: 일반 Windows SCM 직접 제어뿐 아니라 WinPE 오프라인 `SYSTEM` 하이브 기반 서비스 복구를 지원합니다.
- **초경량 Tauri-Portable · Portable · Setup 3종 패키징 & 자동 CI 릴리즈**: `build_portable.bat`, `build_tauri_modules.bat`, `build_installer.bat`, `build_all.bat` 통합 빌드 파이프라인, `scripts/sync_version.js` 기반 SemVer 2.0.0 SSoT 버전 관리, 그리고 `main` 브랜치/태그 동기화 시 자동 GitHub Actions 빌드(Setup · Portable · Tauri-Portable 3종) 및 Release 업로드를 제공합니다.

### 🛠️ 주요 스크립트 안내

| 스크립트 | 용도 |
| :--- | :--- |
| `npm run dev` | 로컬 Vite 웹 개발 서버 실행 (`http://localhost:3000`) |
| `npm run sync:version` | `package.json` 기준 전체 프로젝트 버전 동기화 (`node scripts/sync_version.js`) |
| `build.bat` | 대화형 Windows 통합 빌드 런처 |
| `build_portable.bat` | Windows 단일 파일 Portable EXE 패키징 (`release\portable\`) |
| `build_tauri_modules.bat` | 초경량 Tauri Portable 단독 실행 파일 빌드 (`release\tauri\AhBi_Service_Manager-Tauri-Portable-v1.2.1.exe`) |
| `build_release.bat` | 패치노트 버전 동기화 ➔ C++ ➔ Web ➔ Portable ➔ Tauri-Portable ➔ Setup 일괄 릴리즈 빌드 |
| `build_all.bat` | C++ Sidecar ➔ Vite Web ➔ Portable EXE ➔ Tauri-Portable ➔ Unpacked Multi-File Setup 전체 빌드 |

### 🌐 제작자 및 공식 채널 안내

- **개발자**: AhBiYout
- **저작권**: AhBiYout
- **GitHub 저장소**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all)
- **공식 구글 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- **소속**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
- **소속회사**: (주)청운정보시스템

---

## 🇺🇸 English

> Dedicated English file: [`README.en.md`](./README.en.md)

**AhBi_Service_Manager** is a dedicated **Windows System Service Management & Recovery Utility** built on an **Electron / Tauri + React + Native C++ Sidecar** architecture.  
It provides real-time Windows SCM service control, edition-specific baseline startup type restoration, and 6 Smart Service Presets (with both Apply and Disable/Restore) for Windows 10 and Windows 11 (24H2–26H2 Build 26300).

### 🚀 Key Features

- **Full Windows 11 24H2–26H2 (Build 26300) Coverage**: Includes 450+ categorized Windows services including `midisrv`, `Sysmon`, `MDCoreSvc`, `whesvc`, `McpManagementService`, `WaaSMedicSvc`, `WcmSvc`, `WebThreatDefSvc`, `UCPD`, and `StateRepository`.
- **7 Domain Groups · 30 Granular Categories Dropdown**: Searchable grouped dropdown covering single-purpose categories (Windows Update, Copilot/AI, Defender/Firewall, USB/Bluetooth, Audio/MIDI, Network/DNS/DHCP, Hyper-V/WSL, etc.) with `ALL / RUN / STP / AUTO / MAN / DIS` status & startup filters.
- **6 Smart Service Presets (Apply / Disable)**: One-click Apply and clean Disable/Restore for Gaming Low-Latency, Privacy & Telemetry Block, Security Hardening, Mobile & Bluetooth Peripherals, Printer/Legacy Cleanup, and Copilot/AI Background Slimming.
- **Edition Baseline Profile Recovery**: Compare current system startup types against Windows Home, Pro, Enterprise, Education, Workstation, or LTSC defaults and restore safely.
- **Real-Time GitHub Releases Auto-Updater & Unpacked Multi-File Installer**: Automatically checks `AhBiYout-all/AhBi_Service_Manager` Releases on startup, displays an interactive update popup, and ships an Unpacked Multi-File NSIS installer supporting uninstall/overwrite prompts, `/S` silent installation, and automatic dual Windows Firewall registration.
- **Active OS & WinPE Dual Engine**: Operates directly via Windows SCM on live OS environments as well as offline `SYSTEM` registry hives inside WinPE recovery environments.
- **Portable Single-File & Ultra-Light Tauri-Portable Binaries + CI Releases**: Dedicated `build_portable.bat` and `build_tauri_modules.bat` targets alongside NSIS Setup, synchronized via SemVer 2.0.0 (`scripts/sync_version.js`) and built automatically on GitHub Actions (`Setup`, `Portable`, and `Tauri-Portable` assets).

### 🛠️ Build & Sync Scripts

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Start local Vite development server (`http://localhost:3000`) |
| `npm run sync:version` | Synchronize SemVer 2.0.0 metadata across project (`node scripts/sync_version.js`) |
| `build.bat` | Interactive Windows unified build launcher |
| `build_portable.bat` | Package standalone Windows single-file Portable EXE (`release\portable\`) |
| `build_tauri_modules.bat` | Compile ultra-light Tauri Portable binary (`release\tauri\AhBi_Service_Manager-Tauri-Portable-v1.2.1.exe`) |
| `build_release.bat` | Version sync ➔ C++ ➔ Web ➔ Portable ➔ Tauri-Portable ➔ NSIS Setup release build |
| `build_all.bat` | Full pipeline: C++ ➔ Vite Web ➔ Portable EXE ➔ Tauri-Portable ➔ NSIS Setup installer |

### 🌐 Author & Official Channels

- **Developer**: AhBiYout
- **Copyright**: AhBiYout
- **GitHub Repository**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all)
- **Official Google Blog**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- **Affiliation**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
- **Company**: (주)청운정보시스템

---
© 1998-2026 AhBiYout. All Rights Reserved.
