# 🛠 AhBi_Service_Manager v1.3.1 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.3.1 (Global Typography & Console Readability Upgrade)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. 전체 UI 폰트 크기 상향 및 가독성 전면 개선 (`src/index.css`, `src/App.tsx`, `src/tabs/ServicesTab.tsx` 외)
- **초소형 폰트 일괄 상향**: 화면 전반에 걸쳐 작게 표시되던 `7px~11px` 고정 픽셀 폰트를 최소 `11px`(보조 배지) 및 `12px~16px`(본문·버튼·서비스명·입력창·헤더/푸터·모달·툴팁) 규격으로 일괄 확대했습니다.
- **루트 스케일 정규화 및 컨테이너 확장**: `html` 기본 폰트 배율을 `100%`로 정규화해 `rem`/`px` 단위 간 시각적 균형을 맞추고, 메인 콘텐츠 영역 폭(`max-w-6xl`)과 테이블·툴팁·카테고리 드롭다운 너비를 넓혀 글자가 겹치거나 답답하지 않도록 조정했습니다.

### 2. 화면 확대/축소 배율 범위 확장 (`src/store/useAppStore.ts`, `src/components/Header.tsx`, `src/App.tsx`)
- **UI 스케일 범위 상향(`85% ~ 140%`)**: 설정 창의 화면 배율 슬라이더와 프리셋 버튼(`[85%, 100%, 110%, 125%, 140%]`), `Ctrl + 마우스 휠` 확대 범위를 최대 `140%`까지 확장해 고해상도(FHD/QHD/4K) 모니터에서도 편안하게 볼 수 있도록 개선했습니다.

---

# 🛠 AhBi_Service_Manager v1.3.0 마이너 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.3.0 (Critical Service Stop Protection & Dependency-Order Sorting)
- **배포일**: 2026년 12월 7일
- **구분**: 마이너(MINOR)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. 핵심 시스템 서비스 중지·재시작·비활성화 보호 경고 (`src/utils/serviceDependencies.ts`, `src/tabs/ServicesTab.tsx`)
- **핵심 보호 서비스 식별 및 방패 배지**: `RpcSs`, `DcomLaunch`, `BFE`, `NSI`, `WinDefend`, `mpssvc`, `UCPD`, `StateRepository` 등 OS 핵심/보안 보호 서비스에 **`핵심 보호`** 배지와 보호형 `STOP` 버튼을 적용했습니다.
- **실시간 연쇄 영향 경고 확인창**: 핵심 서비스 또는 실행 중인 하위 의존 서비스가 연결된 항목을 `중지(STOP)`, `재시작`, `사용 안 함(Disabled)`으로 변경할 때 함께 강제 종료될 수 있는 활성 의존 서비스 목록과 주의 사유를 경고창으로 안내합니다.
- **선행 비활성 서비스 시작 경고**: 시작(`START`) 시 선행 필수 서비스가 `Disabled` 상태인 경우 사전 안내창을 표시해 원인 없는 실행 실패를 방지합니다.

### 2. 실시간 SCM 의존성 수집 및 시작순·중지순 정렬 (`src/services/powerShellCommands.ts`, `src/tabs/ServicesTab.tsx`)
- **의존성 계층(Lv.0~) 실시간 분석**: PowerShell `Get-Service`의 `ServicesDependedOn`·`DependentServices`와 Windows 표준 의존성 맵을 결합해 위상 정렬 계층(`Lv.0`, `선행 N · 하위 M`)을 계산합니다.
- **정렬 모드 전환(`이름순` · `시작순 ↓` · `중지순 ↓`)**: 카테고리별 또는 전체 서비스 목록을 **기반(Lv.0)→상위 응용(시작 권장 순)** 또는 **상위 응용→기반(Lv.0)(중지 권장 순)**으로 즉시 정렬할 수 있습니다.

---

# 🛠 AhBi_Service_Manager v1.2.5 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.2.5 (Electron-Only Header Window Controls)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. Tauri 및 웹 환경 상단 헤더 중복 창 제어 버튼 숨김 (`src/components/Header.tsx`)
- **실행 환경별 창 제어 버튼 분기 렌더링**: 기본 Windows 제목 표시줄(`Decorations`)을 사용하는 Tauri 포터블 버전과 웹 브라우저 환경에서는 헤더 우측의 커스텀 창 제어 버튼(최소화·최대화·닫기)을 숨겨 중복 UI를 제거했습니다.
- **Electron 창 제어 유지**: 상단 기본 제목 표시줄을 숨긴 Electron(`Setup` · `Portable`) 실행 환경에서는 기존과 동일하게 헤더 창 제어 버튼이 표시되어 정상 작동합니다.

---

# 🛠 AhBi_Service_Manager v1.2.4 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.2.4 (Portable EXE Elevation & Electron 41 Startup Fix)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. Portable 단일 실행 파일 무응답·조용한 종료(`ERROR_ELEVATION_REQUIRED`) 해결
- **포터블 외곽 스텁 UAC 관리자 승격 명시 (`package.json`)**: `build.portable`에 `"requestExecutionLevel": "admin"`을 지정해 외곽 포터블 스텁이 일반 권한으로 내부 관리자 권한 바이너리를 호출하다 Windows 오류 740으로 즉시 종료되던 문제를 해결했습니다.
- **`app.asar` 패키징 및 독립 임시 폴더 해제**: `asar: true` 전환과 `"unpackDirName": false` 적용으로 매 실행마다 고유 임시 경로에 고속 압축 해제되어 이전 실행 잔여 파일 잠금 충돌을 방지합니다.

### 2. Electron 41 소프트웨어 컴포지터 · 관리자 권한 판별 및 진단 로그 보강 (`main.js`)
- **소프트웨어 렌더링 호환성 교정**: Electron 41 환경에서 소프트웨어 래스터라이저(`disable-software-rasterizer`) 및 GPU 컴포지터 차단 플래그가 함께 적용되어 창 생성 직전 렌더러/컴포지터가 조용히 종료되던 충돌을 제거하고 SwiftShader 소프트웨어 렌더링 폴백을 유지했습니다.
- **다중 관리자 권한 판별 및 안전한 UAC 폴백**: `LanmanServer` 서비스 중지 또는 WinPE 환경에서 실패하던 `net session` 단독 판별을 `reg query "HKU\S-1-5-19"` 및 `whoami /groups` 우선 검사로 개선하고, UAC 재실행이 실패·취소된 경우에도 무작정 프로세스를 종료하지 않고 창을 정상 실행하도록 수정했습니다.
- **오류 로그 폴백 저장**: 읽기 전용 경로에서도 임시 폴더(`Temp`)로 `ahbiyout_error.log` 및 `did-fail-load` 진단을 기록하도록 보강했습니다.

---

# 🛠 AhBi_Service_Manager v1.2.3 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.2.3 (Smart Feature Profile UX Clarity & Debloat Guidance)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. 스마트 기능별 서비스 프로필 오인 방지 UI/UX 개선
- **선택 적용 안내 배너 신설**: 6대 프리셋을 모두 켜는 것이 성능 최적화가 아님을 명확히 알리고, 보안·필수 기능만 **`기능 켜기`**로 유지하며 미사용 기능(Copilot/Recall AI, 모바일 연동, Xbox 등)은 **`해제(경량)`**로 끄도록 안내 문구를 추가했습니다.
- **상태 배지·카드 가이드 세분화**: 기존 `최적화됨`/`기준 일치` 표기를 **`기능 활성`**, **`기본 활성`**, **`일부 활성`**, **`해제·경량`**으로 정정하고, 각 카드에 용도별 권장 힌트 배지(`보안 필수`, `경량화 권장`, `게이밍 전용` 등)를 표시했습니다.

---

# 🛠 AhBi_Service_Manager v1.2.2 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.2.2 (Smart Service Preset Isolation & Optimization Status Precision)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. Windows 11 23H2 ~ 26H2 스마트 서비스 프리셋 중복 제거 (100% 독립 소유권)
- **프리셋 간 서비스 중복 전면 해소**: 기존 `win26h2_platform`↔`security_shield`(`MDCoreSvc`), `win26h1_silicon`↔`gaming_boost`(`GameInput`, `StorSvc`, `DispBrokerDesktopSvc`), `win26h1_silicon`↔`ai_copilot`(`ResourcePolicyServer`, `AIHost`) 간 중복 매핑을 제거하고 6개 프리셋이 **33개 고유 서비스(중복 0건)**를 상호 배타적으로 담당하도록 재설계했습니다.
  - **26H2 플랫폼·복구·MIDI 2.0**: `WcmSvc`, `whesvc`, `Appinfo`, `WaaSMedicSvc`, `midisrv`, `Sysmon`
  - **26H1 실리콘·NPU·Dev Drive**: `ResourcePolicyServer`, `PhiSilo`, `DevDriveSvc`, `SudoSvc`
  - **게이밍·DirectStorage·Xbox**: `GameInput`, `StorSvc`, `DispBrokerDesktopSvc`, `XblAuthManager`, `XblGameSave`, `XboxNetApiSvc`
  - **Copilot·Recall·AI 런타임**: `CopilotSvc`, `RecallSvc`, `AIHost`
  - **모바일 연동·클립보드 / 보안 코어·Defender**: 각각 전용 6개·8개 서비스 독립 유지

### 2. '프리셋 최적화됨' vs 'OS 기본 기준 일치' 정밀 상태 판별
- **오인식 방지 상태 체계 도입**: 단순히 Windows 기본 서비스 시작 유형이 일치한다는 이유로 여러 프리셋이 동시에 `적용됨`으로 표시되던 문제를 해결했습니다.
  - **`최적화됨 (X/Y)`**: 사용자가 해당 프리셋 최적화를 직접 적용했고 지원 서비스가 모두 일치할 때 표시
  - **`기준 일치 (X/Y)`**: 프리셋을 실행하지 않았으나 현재 OS 기본 설정이 프리셋 기준을 이미 충족할 때 구분 표기
  - **`부분 일치 (X/Y)` / `해제됨` / `미지원` / `대기`**: 일치 비율 및 하위 빌드 미설치 서비스 수(`상위 빌드 N개 제외`)를 카드, 툴팁, 상세 모달에서 실시간 비교 표시

---

# 🛠 AhBi_Service_Manager v1.2.1 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.2.1 (Tauri External Link Fix, RAM Removal & Official Channel Clarity)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. Tauri · Electron 외부 링크 실행 수정 & 제작자·공식 채널 구분 명확화
- **Tauri 외부 링크 브라우저 실행 지원**: Tauri WebView2 내부에서 `target="_blank"` 링크 클릭 시 무반응이던 문제를 해결하기 위해 네이티브 `open_external_url` 커맨드, Electron `shell.openExternal` 브리지, 그리고 전역 `<a>` 링크 인터셉터를 적용했습니다.
- **제작자 및 공식 채널 안내 6개 항목 구분**: 개발자(`AhBiYout`), 저작권(`AhBiYout`), GitHub 저장소(`https://github.com/AhBiYout-all`), 공식 구글 블로그(`https://ahbiyoutvibe.blogspot.com/`), 소속(`https://www.cisnet.co.kr`), 소속회사(`(주)청운정보시스템`)를 앱 하단 푸터, 환경 설정 모달, 공식 문서 전체에 명확히 분리 표기했습니다.

### 2. RAM 가속 제거 & Tauri 포터블 산출물 파일명 정규화
- **RAM 가속 기능 완전 제거**: 하단 푸터 및 앱 초기화 단계의 RAM 가속 복사/재실행 UI, 상태 저장소(`isRamAccelerated`), 관련 안내 문구를 제거해 실행 구조를 단순화했습니다.
- **Tauri 포터블 파일명 변경**: Tauri 단독 실행 바이너리 산출물 및 GitHub Actions 릴리즈 첨부 파일명을 `AhBi_Service_Manager-Tauri-Portable-v1.2.1.exe` 규격으로 통일했습니다.

---

# 🛠 AhBi_Service_Manager v1.2.0 마이너 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.2.0 (Windows Portable EXE & Tauri Standalone Dual Target Support)
- **배포일**: 2026년 12월 7일
- **구분**: 마이너(MINOR)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. Windows 포터블(Portable) 단일 실행 파일 빌드 체계 신설
- **전용 포터블 파이프라인 (`build_portable.bat` & `npm run electron:portable`)**: 기존 폴더 풀림(Unpacked Multi-File) NSIS 설치 파일(`release/installer/`)과 완전히 분리된 단일 포터블 실행 파일(`release/portable/AhBi_Service_Manager-Portable-v1.2.0.exe`) 패키징을 지원합니다.
- **포터블 런타임 사이드카 탐색 보완**: `main.js`의 C++ 사이드카 탐색 경로에 포터블 압축 해제 실행 경로를 추가했습니다.

### 2. 초경량 Tauri Portable 바이너리 & 매니페스트 정비
- **Tauri v2 관리자 매니페스트 및 경로 지원**: `src-tauri/admin.manifest`에 Windows Common Controls v6 종속성을 추가하고 `src-tauri/build.rs` 릴리즈 빌드에 내장했으며, `src-tauri/src/lib.rs`의 미사용 코드를 정리했습니다.
- **통합 빌드 및 GitHub Actions 3종 동시 배포**: `build_tauri_modules.bat`, `build.bat`, `build_all.bat`, `build_release.bat`, `.github/workflows/release.yml`을 확장해 **Setup 설치 파일 · Portable 단일 파일 · Tauri-Portable 초경량 단독 파일** 3종을 일괄 빌드하고 GitHub Releases에 동시 첨부하며, 앱 내 자동 업데이터(`gitHubUpdaterService.ts`)는 설치 버전(`*Setup*.exe`)을 우선 선택하도록 정밀화했습니다.

---

# 🛠 AhBi_Service_Manager v1.1.5 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.1.5 (GitHub Actions PowerShell Shell Fix & Lockfile Sync)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. GitHub Actions Windows 러너 PowerShell 문법 오류 수정
- **`.github/workflows/release.yml` 셸 명세 교정**: `Package Windows NSIS Setup Installer` 단계가 기본 `pwsh` 셸에서 cmd 전용 문법(`if not exist bin mkdir bin`)으로 인해 `ParserError`로 실패하던 문제를 PowerShell 네이티브 디렉터리 생성(`New-Item -ItemType Directory -Force -Path "bin"`)으로 수정했습니다.

### 2. 종속성 잠금 파일(`package-lock.json`) 및 버전 스크립트 정합성 복구
- **`npm ci` 호환성 동기화**: 미사용 패키지 제거 이후 `package.json`과 `package-lock.json` 간 불일치를 해소하여 CI/CD 환경에서 `npm ci`가 오류 없이 통과하도록 동기화했습니다.
- **삭제된 보조 스크립트 참조 정리**: `scripts/sync_version.js`, `package.json`, `repair_dependency_sync.bat`, `docs/GITHUB_GUIDE.md`에서 제거된 내보내기/푸시 스크립트 참조를 정리했습니다.

---

# 🛠 AhBi_Service_Manager v1.1.4 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.1.4 (Google Blogger & GitHub Official Documentation Suite)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. Google Blogger용 & GitHub용 공식 문서 신설 (`docs/`)
- **Google Blogger 공식 포스팅 문서 (`docs/GOOGLE_BLOG_POST.md`)**: **[작성 모드 (서식 있는 텍스트)]** 및 **[HTML 편집 모드]** 두 가지 형식으로 `제목 - 본문 - 업데이트 - 앱 그림 - 다운로드 - 버전정보 - 시스템 요구 사항 - 제작자 및 공식 채널 안내 - 전체 업데이트(기능 개선 누적 이력) - 추천 태그(한/영 15개, 200자 이내)` 10단계 표준 문서를 구축했습니다.
- **GitHub 운영 가이드 (`docs/GITHUB_GUIDE.md`)**: 저장소 공식 채널, 한/영 README 이중 지원 구조, `.gitignore` 선별 규칙, 동기화 시 자동 Actions 빌드·릴리즈 흐름 및 SemVer 2.0.0 관리 기준을 문서화했습니다.

### 2. 문서 인덱스 및 SSoT 버전 동기화 범위 확장
- **`docs/INDEX.md` 및 `AGENTS.md` 최신화**: 신규 문서를 문서 인덱스와 프로젝트 버전 관리 규칙에 반영하고, `scripts/sync_version.js`가 `docs/GOOGLE_BLOG_POST.md`와 `docs/GITHUB_GUIDE.md`의 버전 표기까지 자동 동기화하도록 확장했습니다.

---

# 🛠 AhBi_Service_Manager v1.1.3 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.1.3 (Dead Code, Unused Dependencies & Redundant Docs Cleanup)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. 불필요한 문서 및 잠금 파일 제거
- **미사용 원시 덤프·잠금 파일 삭제**: 코드베이스에 이미 내장되어 참조되지 않던 `docs/windows-11-services.txt`, npm 프로젝트에서 불필요한 `bun.lock`을 삭제하고 `docs/INDEX.md` 및 `.env.example`의 레거시 구문을 정리했습니다.

### 2. 데드 코드 및 미사용 종속성 경량화
- **미사용 유틸·로그·다이얼로그 제거**: 호출처가 없는 `src/utils/pathManager.ts`, `src/services/logService.ts`, `WinpeDialog` 내 가상 탐색기/프롬프트 코드(약 460줄), Electron(`main.js`/`preload.js`) 미사용 파일 다이얼로그 IPC 핸들러, `src/data.ts` 미사용 배열(`S_DELAYED`/`S_DISABLED`) 및 `systemApi.ts` 미사용 브리지(`showOpenDialog`/`showSaveDialog`/`saveFile`/`nativeScmOpt`)를 제거했습니다.
- **미사용 패키지 제거**: `package.json`에서 실제 참조가 없는 `@google/genai`, `motion`, `qrcode.react`, `javascript-obfuscator`, `vite-plugin-javascript-obfuscator` 선언을 정리했습니다.

---

# 🛠 AhBi_Service_Manager v1.1.2 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.1.2 (GitHub Sync Auto-Release & Bilingual README)
- **배포일**: 2026년 12월 7일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. GitHub 동기화 시 Actions 빌드 및 Release 자동 생성
- **워크플로우 트리거 확장 (`.github/workflows/release.yml`)**: 기존 태그 푸시(`v*`) 전용 트리거에 `main` 브랜치 동기화 푸시(`branches: [main]`)를 추가하고, 동일 커밋 SHA 기준 중복 실행 방지(`concurrency`)와 자동 태그 동기화 및 `latest` 릴리즈 발행을 연결했습니다.
- **로컬 동기화 스크립트 정비**: `main` 브랜치 원격 리베이스 동기화, 커밋 diff 유무 안전 처리, 잔여 레거시 인덱스 참조 정리, `--auto` 비대화형 플래그 지원, 릴리즈 태그 자동 푸시를 통합했습니다.

### 2. GitHub README 한국어 / 영어(한/영) 이중 지원
- **`README.md` 한/영 병기 및 언어 전환 바 적용**: 저장소 메인 페이지 상단 언어 스위처를 통해 한국어 섹션, 영문 섹션, 단독 영문 문서(`README.en.md`)로 즉시 이동할 수 있습니다.
- **버전 동기화(SSoT) 연동**: `scripts/sync_version.js`가 `README.md`와 `README.en.md`의 버전 및 배지를 동시에 동기화하도록 확장했습니다.

---

# 🛠 AhBi_Service_Manager v1.1.1 패치 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.1.1 (Dead Code Pruning, Native SCM Cleanup & Build Script Overhaul)
- **배포일**: 2026년 12월 6일
- **구분**: 패치(PATCH)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. 불필요한 코드 및 미사용 파일·모듈 정리
- **미사용 네이티브·유틸·매니페스트 제거**: 서비스 제어와 무관한 과거 다중 탭용 네이티브 C++ 모듈 16종(`src/native/`), 미사용 유틸(`src/utils/security.ts`, `src/utils/index.ts`), 레거시 매니페스트(`public/module-manifest.json`), 중복 PowerShell 빌드 스크립트(`build.ps1`, `build_tauri_modules.ps1`)를 삭제했습니다.
- **데드 코드 경량화**: Electron 메인 프로세스(`main.js`) 및 `preload.js`의 구 탭용 IPC 핸들러(약 900줄), 미사용 `get-native-disk-info`·`cleanup-and-quit` 브리지, 미사용 아이콘·번역 키·타입·벤더 청크 규칙을 제거하고, C++ 사이드카(`ahbiyout-core.cpp`)를 Windows SCM(`AhBiScmOpt.cpp`) 전용으로 단순화했습니다.

### 2. 자동 빌드 스크립트 및 CI 파이프라인 정비
- **빌드 파이프라인 일원화**: `build_cpp.bat`, `build_web.bat`, `build_tauri_modules.bat`, `build_installer.bat`, `build_all.bat`, `build_release.bat`, `build.bat` 및 `.github/workflows/release.yml`에서 불필요한 `VITE_PORT` 프롬프트·포터블·`modules\` 잔재를 제거하고, `.rc` 리소스 포함 C++ 컴파일 및 TypeScript 검증(`npm run lint`)을 표준화했습니다.
- **버전 동기화(SSoT) 정비**: 삭제된 파일 참조를 `scripts/sync_version.js`와 `scripts/export_github_core.js`에서 정리해 `v1.1.1` 기준 전체 프로젝트 버전 동기화를 일원화했습니다.

---

# 🛠 AhBi_Service_Manager v1.1.0 마이너 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.1.0 (30-Category Granular Service Dropdown, Deep Audit Fixes & Auto-Updater)
- **배포일**: 2026년 12월 6일
- **구분**: 마이너(MINOR)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. 서비스 콘솔 30개 개별 카테고리 세분화 & 검색형 드롭다운 메뉴
- 기존 4대 포괄 분류를 **7개 도메인 그룹 · 30개 단일 목적 개별 카테고리**(Windows 업데이트, 코파일럿/AI, Defender/방화벽/SmartScreen, USB/블루투스, 오디오/MIDI, 네트워크/DNS/DHCP, Hyper-V/WSL, 원격 데스크톱, 텔레메트리 등)로 전면 세분화했습니다.
- 툴바 버튼 나열을 제거하고 **카테고리명·설명 검색과 실시간 서비스 건수를 표시하는 그룹형 드롭다운 메뉴**를 도입했으며, **MAN(수동)** 시작 유형 필터 및 서비스 행 배지 클릭 즉시 필터링 기능을 추가했습니다.

### 2. GitHub Releases 기반 실시간 자동 업데이트 & Unpacked Multi-File NSIS 인스톨러
- 앱 시작 시 `AhBiYout-all/AhBi_Service_Manager` 릴리즈 API를 실시간 점검하여 신규 버전 감지 시 업데이트 팝업(`GitHubUpdateModal`)을 자동 실행하며, 업데이트 버튼·GitHub 릴리즈 경로·버전 비교 정보를 제공합니다.
- 폴더 풀림(Unpacked Multi-File) NSIS 인스톨러(`installer.nsh`)에서 기존 설치 감지 시 삭제/덮어쓰기 선택, `/S` 무인 설치 지원, 기본 앱명 및 버전 포함 앱명(`AhBi_Service_Manager v1.1.0`)의 Windows 방화벽 인·아웃바운드 규칙 무음 등록을 완비했습니다.

### 3. 전체 코드베이스 심층 감사(Self-Reflection) 및 오류 수정
- **PowerShell 오류 판정 결함 수정**: Electron(`main.js`) 및 Tauri(`src-tauri/src/lib.rs`)의 `::ERROR::` 실패 감지 로직을 `||`에서 `&&`로 교정하여 오류 발생 시 실패 상태가 정확히 전달되도록 수정했습니다.
- **Windows 에디션 매칭 및 프리셋 상태 판정 개선**: `CoreSingleLanguage`, `EnterpriseS(LTSC)`, `ProfessionalWorkstation` 등 세부 에디션 매칭을 정밀화하고, 하위 OS/하드웨어에서 미설치 옵션 서비스 때문에 스마트 프리셋 배지가 `부분 적용`에 고정되던 문제를 실제 존재 서비스 기준 판정으로 교정했습니다.
- **실행 오류 알림 및 경로 일원화**: 서비스 제어·프리셋·프로필 실행 실패 시 알림 다이얼로그를 표시하고, 웹 미리보기 환경의 불필요한 디스크 로그 저장 호출 차단 및 잔여 `AhBiYout_Helper` 경로를 `AhBi_Service_Manager`로 통합했습니다.

---

# 🛠 AhBi_Service_Manager v1.0.0 메이저 노트 (Patch Notes)

## 📅 패치 개요
- **버전**: v1.0.0 (System Service Manager Initial Release)
- **배포일**: 2026년 12월 6일
- **구분**: 메이저(MAJOR)

## 🔍 핵심 변경 사항 (Key Changes)
### 1. 시스템 서비스 관리(System Service Manager) 전용 아키텍처 전환
- 불필요한 다중 탭 및 부가 도구를 모두 제거하고 **Windows 시스템 서비스 관리** 핵심 기능에만 집중한 경량 단일 앱으로 재구성했습니다.
- 상단 환경 스위처(**일반 윈도우** / **윈도우 PE** / **전체 공통**), 관리자 권한(UAC) 자동 승격, RAM 가속 실행 등 엔지니어링 유틸리티 기반을 유지합니다.

### 2. Windows 11 24H2 ~ 26H2(Build 26300) 서비스 데이터베이스 완비
- Windows 11 26H2(Build 26300) 신규 핵심 서비스(`midisrv`, `Sysmon`, `MDCoreSvc`, `whesvc`, `McpManagementService`, `WaaSMedicSvc`, `WcmSvc`, `WebThreatDefSvc`, `WebThreatDefUserSvc`, `Appinfo`, `BluetoothUserService`, `UCPD`, `StateRepository`)를 포함해 450여 개 이상 서비스의 한글명·설명·기본 시작 유형 기준을 반영했습니다.

### 3. 6대 스마트 서비스 프리셋 적용 / 해제 일괄 제어
- **게이밍 & 초저지연**, **개인정보 & 원격측정 차단**, **보안 & 네트워크 방어 강화**, **모바일 & 블루투스 주변기기 최적화**, **프린터·원격 & 레거시 절전 정리**, **코파일럿 & AI 백그라운드 경량화** 6종 프리셋 모두에 **적용**과 **해제** 듀얼 액션을 지원합니다.
- 실시간 적용 상태(`적용됨`, `부분 적용`, `해제됨`, `대기`) 자동 계산 및 세부 목록 점검 모달 내 적용/해제 전환 기능을 제공합니다.

### 4. Windows 에디션별 서비스 표준 프로필 복구
- Windows 11 Home / Pro / Enterprise / Server 및 24H2~26H2 에디션별 표준 시작 유형(`Automatic`, `Manual`, `Disabled`, `AutomaticDelayedStart`) 기준과 대조하여 1클릭 일괄 복원 및 개별 복구를 지원합니다.

### 5. 버전 체계(SemVer 2.0.0) 초기화 및 자동화 파이프라인 정비
- 프로젝트 전체 버전을 `v1.0.0`으로 초기화하고 `scripts/sync_version.js`, 빌드 배치 스크립트(`.bat`/`.ps1`), GitHub 릴리즈 워크플로우의 버전 동기화 대상을 단일 서비스 관리 구조에 맞춰 정비했습니다.
