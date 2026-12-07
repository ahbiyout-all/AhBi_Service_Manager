<div align="center">

# 🔧 AhBi_Service_Manager v1.2.1 (System Service Manager)

**🌐 Language**: [**🇰🇷 한국어 (`README.md`)**](./README.md) · **🇺🇸 English**

[![Platform](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011%20(24H2~26H2)-0078D6?logo=windows)](https://github.com/AhBiYout-all/AhBi_Service_Manager/releases)
[![Release](https://img.shields.io/badge/Release-AhBi__Service__Manager%20v1.2.1-2ea44f?logo=github)](https://github.com/AhBiYout-all/AhBi_Service_Manager/releases/latest)
[![Stack](https://img.shields.io/badge/Stack-Electron%20%2F%20Tauri%20%2B%20React%20%2B%20C%2B%2B-3178C6)](#)

</div>

---

**AhBi_Service_Manager** is a dedicated **Windows System Service Management & Recovery Utility** built on an **Electron / Tauri + React + Native C++ Sidecar** architecture.  
It provides real-time Windows SCM service control, edition-specific baseline startup type restoration, and 6 Smart Service Presets (both Apply and Disable/Restore) for Windows 10 and Windows 11 (24H2–26H2 Build 26300).

## 🚀 Key Features

- **Full Windows 11 24H2–26H2 (Build 26300) Coverage**: Includes 450+ categorized Windows services including `midisrv`, `Sysmon`, `MDCoreSvc`, `whesvc`, `McpManagementService`, `WaaSMedicSvc`, `WcmSvc`, `WebThreatDefSvc`, `UCPD`, and `StateRepository`.
- **7 Domain Groups · 30 Granular Categories Dropdown**: Searchable grouped dropdown covering single-purpose categories (Windows Update, Copilot/AI, Defender/Firewall, USB/Bluetooth, Audio/MIDI, Network/DNS/DHCP, Hyper-V/WSL, etc.) with `ALL / RUN / STP / AUTO / MAN / DIS` status and startup filters.
- **6 Smart Service Presets (Apply / Disable)**: One-click Apply and clean Disable/Restore for Gaming Low-Latency, Privacy & Telemetry Block, Security Hardening, Mobile & Bluetooth Peripherals, Printer/Legacy Cleanup, and Copilot/AI Background Slimming.
- **Edition Baseline Profile Recovery**: Compare current system startup types against Windows Home, Pro, Enterprise, Education, Workstation, or LTSC defaults and restore safely.
- **Real-Time GitHub Releases Auto-Updater & Unpacked Multi-File Installer**: Automatically checks `AhBiYout-all/AhBi_Service_Manager` Releases on startup, displays an interactive update popup, and ships an Unpacked Multi-File NSIS installer supporting uninstall/overwrite prompts, `/S` silent installation, and automatic dual Windows Firewall registration.
- **Active OS & WinPE Dual Engine**: Operates directly via Windows SCM on live OS environments as well as offline `SYSTEM` registry hives inside WinPE recovery environments.
- **Portable Single-File & Ultra-Light Tauri-Portable Binaries + CI Releases**: Dedicated `build_portable.bat` and `build_tauri_modules.bat` targets alongside NSIS Setup, synchronized via SemVer 2.0.0 (`scripts/sync_version.js`) and built automatically on GitHub Actions (`Setup`, `Portable`, and `Tauri-Portable` assets).

## 🛠️ Build & Sync Scripts

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Start local Vite development server (`http://localhost:3000`) |
| `npm run sync:version` | Synchronize SemVer 2.0.0 metadata across project (`node scripts/sync_version.js`) |
| `build.bat` | Interactive Windows unified build launcher |
| `build_portable.bat` | Package standalone Windows single-file Portable EXE (`release\portable\`) |
| `build_tauri_modules.bat` | Compile ultra-light Tauri Portable binary (`release\tauri\AhBi_Service_Manager-Tauri-Portable-v1.2.1.exe`) |
| `build_release.bat` | Version sync ➔ C++ ➔ Web ➔ Portable ➔ Tauri-Portable ➔ NSIS Setup release build |
| `build_all.bat` | Full pipeline: C++ ➔ Vite Web ➔ Portable EXE ➔ Tauri-Portable ➔ NSIS Setup installer |

## 🌐 Author & Official Channels

- **Developer**: AhBiYout
- **Copyright**: AhBiYout
- **GitHub Repository**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all)
- **Official Google Blog**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- **Affiliation**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
- **Company**: (주)청운정보시스템

---
© 1998-2026 AhBiYout. All Rights Reserved.
