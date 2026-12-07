# 📝 AhBi_Service_Manager 구글 블로그(Blogger) 공식 포스팅 문서
**문서 식별자**: `DOC-AHBI-BLOG-v1.3.1`  
**기준 버전**: AhBi_Service_Manager v1.3.1 (SemVer 2.0.0 SSoT)  
**최종 갱신일**: 2026년 12월 7일  
**공식 블로그**: https://ahbiyoutvibe.blogspot.com/  

> 본 문서는 **Google Blogger [작성 모드 (서식 있는 텍스트)]**와 **[HTML 편집 모드]** 두 가지 형식을 모두 제공하며,  
> `제목 - 본문 - 업데이트 - 앱 그림 - 다운로드 - 버전정보 - 시스템 요구 사항 - 제작자 및 공식 채널 안내 - 전체 업데이트 - 추천 태그` 순서로 구성되어 있습니다.

---

## [작성 모드 (서식 있는 텍스트)]

### 1. 제목
[Windows 10/11 & WinPE] AhBi_Service_Manager v1.3.1 - 시스템 서비스 실시간 제어 · 30개 카테고리 · 스마트 프리셋 최적화 도구

---

### 2. 본문
**AhBi_Service_Manager**는 Windows 10 및 Windows 11(24H2 ~ 26H2 Build 26300) 환경에서 Windows 시스템 서비스를 실시간으로 조회·제어하고, 에디션별 표준 시작 유형 복구와 목적별 스마트 프리셋을 원클릭으로 적용/해제할 수 있는 **Windows 시스템 서비스 관리 전용 유틸리티**입니다.

- **Windows 11 24H2 ~ 26H2(Build 26300) 최신 서비스 완벽 대응**: `midisrv`, `Sysmon`, `MDCoreSvc`, `whesvc`, `McpManagementService`, `WaaSMedicSvc`, `WcmSvc`, `WebThreatDefSvc`, `UCPD`, `StateRepository` 등 450여 개 이상 서비스의 한글명, 상세 설명, 권장 시작 유형을 제공합니다.
- **7개 그룹 · 30개 개별 카테고리 검색형 드롭다운**: Windows 업데이트, 코파일럿/AI, Defender/방화벽, USB/블루투스, 오디오/MIDI, 네트워크/DNS/DHCP, Hyper-V/WSL 등 단일 목적 30개 카테고리와 `ALL / RUN / STP / AUTO / MAN / DIS` 필터로 원하는 서비스를 즉시 찾을 수 있습니다.
- **6대 스마트 서비스 프리셋 적용 / 해제**: 게이밍 저지연, 개인정보/텔레메트리 차단, 보안 방어 강화, 모바일/블루투스, 프린터·레거시 절전 정리, 코파일럿/AI 경량화 프리셋의 일괄 적용과 원상 복구(해제)를 모두 지원합니다.
- **에디션별 표준 프로필 복구**: Windows Home / Pro / Enterprise / Education / Workstation / LTSC 표준 기준과 현재 서비스 상태를 비교해 안전하게 복구합니다.
- **일반 Windows & WinPE 듀얼 환경 지원**: 부팅된 Windows SCM 직접 제어뿐만 아니라 WinPE 오프라인 복구 환경에서 `SYSTEM` 하이브 기반 서비스 복구를 지원합니다.
- **실시간 자동 업데이트 & Unpacked Multi-File 인스톨러**: 앱 실행 시 GitHub Releases 최신 버전을 자동 감지해 업데이트 알림 팝업을 제공하며, 설치 시 기존 설치 삭제/덮어쓰기 선택, `/S` 무인 설치, Windows 방화벽 인·아웃바운드 규칙 자동 등록을 수행합니다.

---

### 3. 업데이트
**AhBi_Service_Manager v1.3.1 최신 업데이트 요약**
- **전체 UI 폰트 크기 상향 및 화면 가독성 개선**: 서비스 콘솔 표, 스마트 프리셋 카드·툴팁, 카테고리 드롭다운, 상·하단 바, 설정·업데이트·확인 대화상자 전반의 작은 글자 크기를 선명하고 읽기 편한 크기로 일괄 확대하고 콘솔 폭을 확장했습니다.
- **화면 확대 배율 범위 확장(`85% ~ 140%`)**: 설정 창 화면 배율 슬라이더 및 `Ctrl + 마우스 휠` 확대 상한을 `140%`까지 높여 고해상도 모니터에서도 쾌적하게 사용할 수 있습니다.
- *(v1.3.0 포함)* OS 핵심 서비스(`핵심 보호`) 중지 보호 경고 및 실시간 SCM 의존성 기반 **`시작순 ↓`**·**`중지순 ↓`** 정렬을 기본 지원합니다.

---

### 4. 앱 그림
- 공식 앱 아이콘 URL: `https://raw.githubusercontent.com/AhBiYout-all/AhBi_Service_Manager/main/public/logo.png`
- *(Blogger 작성 모드에서 위 아이콘 이미지를 삽입하거나, 실행 중인 앱의 메인 서비스 콘솔 · 30개 카테고리 드롭다운 · 스마트 프리셋 적용 화면 캡처를 본 위치에 첨부하세요.)*

---

### 5. 다운로드
- **GitHub 공식 릴리즈 (최신 버전 바로가기)**: https://github.com/AhBiYout-all/AhBi_Service_Manager/releases/latest
- **Windows x64 설치 파일**: `AhBi_Service_Manager-Setup-v1.3.1.exe` (폴더 풀림 Unpacked Multi-File NSIS 인스톨러, `/S` 무인 설치 및 방화벽 자동 등록 지원)
- **Windows x64 포터블 단일 파일**: `AhBi_Service_Manager-Portable-v1.3.1.exe` (설치 없이 즉시 실행 가능한 단일 포터블 버전)
- **Tauri 초경량 포터블 파일**: `AhBi_Service_Manager-Tauri-Portable-v1.3.1.exe` (Rust + WebView2 기반 초경량 포터블 바이너리)

---

### 6. 버전정보
- **소프트웨어명**: AhBi_Service_Manager
- **현재 버전**: v1.3.1 (SemVer 2.0.0)
- **배포일**: 2026년 12월 7일
- **아키텍처**: Electron / Tauri + React + Native C++ SCM Sidecar

---

### 7. 시스템 요구 사항
- **지원 운영체제**: Windows 10 (x64), Windows 11 21H2 ~ 26H2 (Build 26300, x64) 및 Windows PE (WinPE 10/11 복구 환경)
- **권장 권한**: Windows 서비스 제어 및 레지스트리 복구를 위한 **관리자 권한 (UAC 자동 승격 지원)**
- **추가 구성**: PowerShell 5.1 이상(기본 내장) 및 기본 C++ 런타임 환경 (인스톨러 자체 내장)

---

### 8. 제작자 및 공식 채널 안내
- **개발자**: AhBiYout
- **저작권**: AhBiYout
- **GitHub 저장소**: https://github.com/AhBiYout-all
- **공식 구글 블로그**: https://ahbiyoutvibe.blogspot.com/
- **소속**: https://www.cisnet.co.kr
- **소속회사**: (주)청운정보시스템

---

### 9. 전체 업데이트
- **v1.3.1 (2026-12-07)**: 전체 UI(서비스 콘솔, 스마트 프리셋, 카테고리 드롭다운, 헤더·푸터, 모달·툴팁) 폰트 크기 일괄 상향 및 가독성 개선, 화면 배율 범위(`85% ~ 140%`)·콘솔 레이아웃 폭 확장.
- **v1.3.0 (2026-12-07)**: 핵심 시스템 서비스 중지·재시작·비활성화 보호 경고(`핵심 보호` 배지·연쇄 종료 서비스 목록 안내) 및 실시간 SCM 의존성 기반 **`시작순 ↓`**·**`중지순 ↓`** 정렬 기능 추가.
- **v1.2.5 (2026-12-07)**: Tauri 및 웹 환경에서 중복되던 상단 헤더 커스텀 창 제어 버튼(최소화·최대화·닫기)을 숨기고 Electron 환경에서만 표시되도록 UI 개선.
- **v1.2.4 (2026-12-07)**: Windows `Portable` 단일 실행 파일의 UAC 승격 불일치·조용한 종료 해결(`requestExecutionLevel: admin`, `unpackDirName: false`, `asar: true`), Electron 41 소프트웨어 컴포지터 호환성 수정 및 다중 관리자 권한 판별·오류 로그 보강.
- **v1.2.3 (2026-12-07)**: 스마트 기능별 서비스 프로필에 '모두 켜기가 최적화가 아님'을 알리는 선택 적용 안내 배너·카드별 권장 힌트 추가 및 **`기능 활성`**·**`기본 활성`**·**`해제·경량`** 상태·버튼 명칭 명확화.
- **v1.2.2 (2026-12-07)**: Windows 11 23H2 ~ 26H2 6대 스마트 서비스 프리셋 간 서비스 중복(0건) 전면 분리, 직접 적용한 상태와 OS 기본 일치 상태·미지원 빌드 비율 정밀 구분.
- **v1.2.1 (2026-12-07)**: Tauri 앱 외부 링크 기본 브라우저 실행 지원, RAM 가속 UI 제거로 구조 경량화, `Tauri-Portable` 파일명 정규화 및 제작자·공식 채널 6개 항목 구분 표기 정비.
- **v1.2.0 (2026-12-07)**: Windows 단일 파일 포터블(`Portable`) 및 초경량 `Tauri` 포터블 실행 파일 빌드·CI 3종 자동 배포 지원, Tauri UAC 관리자 매니페스트 및 자동 업데이터 설치 파일 우선 선별 정교화.
- **v1.1.5 (2026-12-07)**: GitHub Actions Windows 설치 파일 자동 패키징 셸 구문 교정 및 종속성 잠금 파일 정합성 동기화.
- **v1.1.4 (2026-12-07)**: Google Blogger 공식 배포 문서(작성 모드/HTML 편집 모드) 및 GitHub 자동화 가이드 문서 추가, 전체 버전 동기화(SSoT) 범위 확장.
- **v1.1.3 (2026-12-07)**: 미사용 코드, 불필요한 문서 및 종속성을 정리해 앱 실행 경량화 및 반응 속도 개선.
- **v1.1.2 (2026-12-07)**: GitHub 저장소 동기화 시 자동 GitHub Actions 빌드 및 릴리즈 생성 지원, GitHub README 한국어/영어 이중 언어 지원 추가.
- **v1.1.1 (2026-12-06)**: 네이티브 Windows SCM 제어 구조 단일 최적화 및 통합 자동 빌드 파이프라인 정비.
- **v1.1.0 (2026-12-06)**: 서비스 목록 **7개 그룹 · 30개 개별 카테고리** 검색형 드롭다운 세분화, **MAN(수동)** 시작 유형 필터 및 배지 클릭 즉시 필터링 도입, **GitHub Releases 실시간 자동 업데이트 알림 팝업** 구현, Unpacked Multi-File NSIS 인스톨러(기존 설치 삭제/덮어쓰기 선택, `/S` 무인 설치, 기본/버전 포함 앱명 이중 방화벽 규칙 자동 등록) 적용, PowerShell 오류 판정·Windows 세부 에디션 매칭·스마트 프리셋 실제 존재 서비스 기준 상태 판정 정확도 개선.
- **v1.0.0 (2026-12-06)**: 시스템 서비스 관리 전용 아키텍처 전환, **Windows 11 24H2 ~ 26H2(Build 26300)** 450+ 서비스 데이터베이스 탑재, **6대 스마트 서비스 프리셋(적용/해제)** 일괄 제어 도입, Windows Home/Pro/Enterprise/Education/Workstation/LTSC 표준 시작 유형 프로필 복구, 일반 Windows 및 WinPE 오프라인 `SYSTEM` 하이브 제어 지원.

---

### 10. 추천 태그
`AhBi_Service_Manager,윈도우서비스관리,Windows11,Windows10,서비스최적화,스마트프리셋,WinPE,Portable,Tauri,SystemService,ServiceManager,시스템관리,윈도우최적화,방화벽설정,무인설치,자동업데이트,AhBiYout`

---
---

## [HTML 편집 모드]

> 아래 `<!-- [BLOGGER HTML START] -->` 부터 `<!-- [BLOGGER HTML END] -->` 까지 전체를 복사하여 Google Blogger의 **[HTML 보기]**에 그대로 붙여넣어 사용하세요.

<!-- [BLOGGER HTML START] -->
<!-- 1. 제목 (블로그 글 제목 입력란에 복사): [Windows 10/11 & WinPE] AhBi_Service_Manager v1.3.1 - 시스템 서비스 실시간 제어 · 30개 카테고리 · 스마트 프리셋 최적화 도구 -->

<div style="font-family: 'Pretendard', 'Noto Sans KR', 'Segoe UI', sans-serif; max-width: 820px; margin: 0 auto; color: #1e293b; line-height: 1.75; word-break: keep-all;">

  <!-- 1. 제목 배너 -->
  <div style="background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%); color: #ffffff; padding: 28px 26px; border-radius: 16px; margin-bottom: 24px; box-shadow: 0 10px 28px rgba(15, 23, 42, 0.22);">
    <div style="font-size: 12px; font-weight: 700; letter-spacing: 0.12em; color: #818cf8; text-transform: uppercase; margin-bottom: 8px;">WINDOWS SYSTEM SERVICE MANAGER</div>
    <h2 style="margin: 0 0 10px 0; font-size: 24px; font-weight: 800; color: #ffffff; line-height: 1.35;">AhBi_Service_Manager v1.3.1</h2>
    <p style="margin: 0; font-size: 14px; color: #cbd5e1;">Windows 10 / 11 (24H2 ~ 26H2 Build 26300) &amp; WinPE 실시간 서비스 제어 · 30개 개별 카테고리 · 6대 스마트 프리셋 적용/해제 유틸리티</p>
  </div>

  <!-- 2. 본문 -->
  <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px 24px; margin-bottom: 20px;">
    <h3 style="margin: 0 0 12px 0; font-size: 18px; font-weight: 800; color: #0f172a; border-left: 4px solid #4f46e5; padding-left: 10px;">📌 프로그램 소개</h3>
    <p style="margin: 0 0 14px 0; font-size: 15px; color: #334155;">
      <strong>AhBi_Service_Manager</strong>는 <strong>Electron / Tauri + React + Native C++ Sidecar</strong> 아키텍처를 기반으로 개발된 Windows 시스템 서비스 관리 전용 유틸리티입니다. 일반 Windows 환경의 실시간 SCM 제어부터 WinPE 오프라인 레지스트리 하이브 복구까지 안전하고 직관적으로 수행할 수 있습니다.
    </p>
    <ul style="margin: 0; padding-left: 20px; font-size: 14.5px; color: #334155;">
      <li style="margin-bottom: 6px;"><strong>Windows 11 24H2 ~ 26H2 (Build 26300) 대응</strong>: <code>midisrv</code>, <code>Sysmon</code>, <code>MDCoreSvc</code>, <code>whesvc</code>, <code>McpManagementService</code> 등 450여 개 이상 최신 서비스 데이터베이스 탑재</li>
      <li style="margin-bottom: 6px;"><strong>7개 그룹 · 30개 개별 카테고리 검색형 드롭다운</strong>: 업데이트, 코파일럿/AI, Defender/방화벽, USB/블루투스, 오디오/MIDI, 네트워크 등 단일 목적 분류 및 <code>ALL/RUN/STP/AUTO/MAN/DIS</code> 상태 필터 지원</li>
      <li style="margin-bottom: 6px;"><strong>6대 스마트 서비스 프리셋 적용 / 해제</strong>: 게이밍 저지연, 개인정보 차단, 보안 강화, 모바일/블루투스, 프린터/레거시, 코파일럿/AI 경량화의 원클릭 적용 및 원상 복구 지원</li>
      <li style="margin-bottom: 6px;"><strong>에디션별 표준 프로필 복구</strong>: Home / Pro / Enterprise / Education / Workstation / LTSC 표준 시작 유형 비교 및 일괄 복원</li>
      <li><strong>실시간 자동 업데이트 &amp; 다중 파일 인스톨러</strong>: GitHub Releases 자동 업데이트 알림, 기존 설치 삭제/덮어쓰기 안내, <code>/S</code> 무인 설치 및 이중 방화벽 규칙 자동 등록</li>
    </ul>
  </div>

  <!-- 3. 업데이트 -->
  <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 14px; padding: 20px 24px; margin-bottom: 20px;">
    <h3 style="margin: 0 0 10px 0; font-size: 17px; font-weight: 800; color: #0f172a; border-left: 4px solid #10b981; padding-left: 10px;">🚀 v1.3.1 최신 업데이트</h3>
    <ul style="margin: 0; padding-left: 20px; font-size: 14.5px; color: #334155;">
      <li style="margin-bottom: 5px;"><strong>전체 UI 폰트 크기 상향 및 가독성 개선</strong>: 서비스 콘솔 목록, 프리셋 카드·툴팁, 카테고리 메뉴, 헤더·푸터 및 각종 모달·알림 창의 작은 글자 크기를 일괄 확대하고 콘솔 폭을 확장했습니다.</li>
      <li style="margin-bottom: 5px;"><strong>화면 확대 배율 범위 확장(<code>85% ~ 140%</code>)</strong>: 설정 창 UI 배율 슬라이더와 <code>Ctrl + 마우스 휠</code> 확대 상한을 140%로 높여 고해상도 환경에서의 시인성을 개선했습니다.</li>
      <li><strong>핵심 서비스 보호 &amp; 의존성 순 정렬(v1.3.0 포함)</strong>: <code>핵심 보호</code> 배지·연쇄 종료 경고창과 실시간 SCM 의존성 기반 <code>시작순 ↓</code>·<code>중지순 ↓</code> 정렬을 지원합니다.</li>
    </ul>
  </div>

  <!-- 4. 앱 그림 -->
  <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px 24px; margin-bottom: 20px; text-align: center;">
    <h3 style="margin: 0 0 14px 0; font-size: 17px; font-weight: 800; color: #0f172a; text-align: left; border-left: 4px solid #0284c7; padding-left: 10px;">🖼️ 앱 미리보기</h3>
    <div style="background: #0f172a; border-radius: 12px; padding: 24px; display: inline-block; width: 100%; box-sizing: border-box;">
      <img src="https://raw.githubusercontent.com/AhBiYout-all/AhBi_Service_Manager/main/public/logo.png" alt="AhBi_Service_Manager v1.3.1 로고" style="width: 112px; height: 112px; object-fit: contain; border-radius: 16px; margin-bottom: 12px;" />
      <div style="color: #f8fafc; font-size: 16px; font-weight: 700;">AhBi_Service_Manager v1.3.1</div>
      <div style="color: #94a3b8; font-size: 13px; margin-top: 4px;">Windows 10/11 &amp; WinPE System Service Control Console</div>
    </div>
    <p style="margin: 10px 0 0 0; font-size: 12.5px; color: #64748b;">※ 필요 시 이 영역 아래에 실제 실행 화면 스크린샷을 추가로 업로드해 주세요.</p>
  </div>

  <!-- 5. 다운로드 -->
  <div style="background: linear-gradient(135deg, #eef2ff 0%, #e0f2fe 100%); border: 1px solid #bfdbfe; border-radius: 14px; padding: 22px 24px; margin-bottom: 20px; text-align: center;">
    <h3 style="margin: 0 0 12px 0; font-size: 18px; font-weight: 800; color: #1e3a8a; text-align: left; border-left: 4px solid #2563eb; padding-left: 10px;">⬇️ 공식 다운로드</h3>
    <p style="margin: 0 0 14px 0; font-size: 14.5px; color: #1e293b; text-align: left;">
      환경에 맞춰 <strong>설치 버전</strong>(<code>Setup-v1.3.1.exe</code> · <code>/S</code> 무인 설치 및 자동 방화벽 등록), <strong>포터블 단일 버전</strong>(<code>Portable-v1.3.1.exe</code>), <strong>초경량 Tauri 포터블 버전</strong>(<code>Tauri-Portable-v1.3.1.exe</code>) 중 선택하여 내려받을 수 있습니다.
    </p>
    <a href="https://github.com/AhBiYout-all/AhBi_Service_Manager/releases/latest" target="_blank" rel="noopener noreferrer" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; font-weight: 800; font-size: 15px; padding: 13px 28px; border-radius: 10px; box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);">
      GitHub Releases 최신 파일 다운로드 (v1.3.1)
    </a>
  </div>

  <!-- 6. 버전정보 & 7. 시스템 요구 사항 -->
  <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px 24px; margin-bottom: 20px;">
    <h3 style="margin: 0 0 12px 0; font-size: 17px; font-weight: 800; color: #0f172a; border-left: 4px solid #6366f1; padding-left: 10px;">ℹ️ 버전정보</h3>
    <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
      <tbody>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <th style="text-align: left; padding: 9px 10px; background: #f8fafc; width: 32%; color: #475569;">프로그램명</th>
          <td style="padding: 9px 10px; color: #0f172a; font-weight: 600;">AhBi_Service_Manager</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <th style="text-align: left; padding: 9px 10px; background: #f8fafc; color: #475569;">버전 / 배포일</th>
          <td style="padding: 9px 10px; color: #0f172a;">v1.3.1 (SemVer 2.0.0) · 2026년 12월 7일</td>
        </tr>
        <tr>
          <th style="text-align: left; padding: 9px 10px; background: #f8fafc; color: #475569;">실행 아키텍처</th>
          <td style="padding: 9px 10px; color: #0f172a;">Electron / Tauri + React + Native C++ Sidecar</td>
        </tr>
      </tbody>
    </table>

    <h3 style="margin: 0 0 12px 0; font-size: 17px; font-weight: 800; color: #0f172a; border-left: 4px solid #f59e0b; padding-left: 10px;">💻 시스템 요구 사항</h3>
    <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
      <tbody>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <th style="text-align: left; padding: 9px 10px; background: #f8fafc; width: 32%; color: #475569;">지원 OS</th>
          <td style="padding: 9px 10px; color: #0f172a;">Windows 10 (x64), Windows 11 21H2 ~ 26H2 (Build 26300, x64)</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <th style="text-align: left; padding: 9px 10px; background: #f8fafc; color: #475569;">복구 환경</th>
          <td style="padding: 9px 10px; color: #0f172a;">일반 Windows 실시간 제어 및 WinPE 오프라인 SYSTEM 하이브 지원</td>
        </tr>
        <tr>
          <th style="text-align: left; padding: 9px 10px; background: #f8fafc; color: #475569;">권장 권한</th>
          <td style="padding: 9px 10px; color: #0f172a;">관리자 권한 (실행 시 UAC 자동 승격 지원)</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- 8. 제작자 및 공식 채널 안내 -->
  <div style="background: #0f172a; color: #e2e8f0; border-radius: 14px; padding: 22px 24px; margin-bottom: 20px;">
    <h3 style="margin: 0 0 12px 0; font-size: 17px; font-weight: 800; color: #ffffff; border-left: 4px solid #38bdf8; padding-left: 10px;">🌐 제작자 및 공식 채널 안내</h3>
    <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #cbd5e1;">
      <li style="margin-bottom: 5px;"><strong>개발자</strong>: AhBiYout</li>
      <li style="margin-bottom: 5px;"><strong>저작권</strong>: AhBiYout</li>
      <li style="margin-bottom: 5px;"><strong>GitHub 저장소</strong>: <a href="https://github.com/AhBiYout-all" target="_blank" rel="noopener noreferrer" style="color: #7dd3fc;">https://github.com/AhBiYout-all</a></li>
      <li style="margin-bottom: 5px;"><strong>공식 구글 블로그</strong>: <a href="https://ahbiyoutvibe.blogspot.com/" target="_blank" rel="noopener noreferrer" style="color: #7dd3fc;">https://ahbiyoutvibe.blogspot.com/</a></li>
      <li style="margin-bottom: 5px;"><strong>소속</strong>: <a href="https://www.cisnet.co.kr" target="_blank" rel="noopener noreferrer" style="color: #7dd3fc;">https://www.cisnet.co.kr</a></li>
      <li><strong>소속회사</strong>: (주)청운정보시스템</li>
    </ul>
  </div>

  <!-- 9. 전체 업데이트 (기능 개선 이력 전체) -->
  <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px 24px; margin-bottom: 20px;">
    <h3 style="margin: 0 0 12px 0; font-size: 17px; font-weight: 800; color: #0f172a; border-left: 4px solid #8b5cf6; padding-left: 10px;">📜 전체 업데이트 이력 (기능 개선 기록)</h3>
    <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #334155;">
      <li style="margin-bottom: 8px;"><strong>v1.3.1 (2026-12-07)</strong>: 서비스 콘솔·스마트 프리셋·카테고리 메뉴·헤더/푸터·모달 전반의 글자 크기 일괄 상향 및 화면 배율 범위(<code>85% ~ 140%</code>)·레이아웃 폭 확장.</li>
      <li style="margin-bottom: 8px;"><strong>v1.3.0 (2026-12-07)</strong>: 핵심 시스템 서비스 중지·재시작·비활성화 보호 경고(연쇄 종료 서비스 목록 확인창) 및 실시간 SCM 의존성 계층 기반 <code>시작순 ↓</code> · <code>중지순 ↓</code> 정렬 도입.</li>
      <li style="margin-bottom: 8px;"><strong>v1.2.5 (2026-12-07)</strong>: Tauri 포터블·웹 환경에서 중복되던 상단 헤더 커스텀 창 제어 버튼(최소화·최대화·닫기)을 숨기고 Electron 환경 전용으로 분리.</li>
      <li style="margin-bottom: 8px;"><strong>v1.2.4 (2026-12-07)</strong>: Windows <code>Portable</code> 단일 실행 파일 UAC 권한 불일치·무응답 종료 해결(<code>requestExecutionLevel: admin</code>, <code>asar: true</code>), Electron 41 소프트웨어 컴포지터 및 다중 관리자 권한 판별·진단 로그 보강.</li>
      <li style="margin-bottom: 8px;"><strong>v1.2.3 (2026-12-07)</strong>: 스마트 기능별 서비스 프로필 선택 적용·경량화 안내 배너 및 카드별 권장 힌트 추가, <code>기능 활성</code>·<code>기본 활성</code>·<code>해제·경량</code> 상태 배지 명확화.</li>
      <li style="margin-bottom: 8px;"><strong>v1.2.2 (2026-12-07)</strong>: 6대 스마트 서비스 프리셋 중복 서비스 전면 분리(33개 고유 서비스), 프리셋 적용 상태와 OS 기본 일치 상태 구분 및 실시간 현재·목표 비교 UI 강화.</li>
      <li style="margin-bottom: 8px;"><strong>v1.2.1 (2026-12-07)</strong>: Tauri 앱 외부 링크 기본 브라우저 연결 수정, RAM 가속 UI 제거로 경량화, <code>Tauri-Portable</code> 파일명 규격 통일 및 제작자·공식 채널 6개 항목 구분 표기 정비.</li>
      <li style="margin-bottom: 8px;"><strong>v1.2.0 (2026-12-07)</strong>: Windows 포터블(<code>Portable</code>) 단일 파일 및 초경량 <code>Tauri</code> 포터블 실행 파일 빌드·CI 3종 자동 배포 지원, Tauri 관리자 권한 매니페스트 및 자동 업데이터 설치 파일 우선 선별 정교화.</li>
      <li style="margin-bottom: 8px;"><strong>v1.1.5 (2026-12-07)</strong>: GitHub Actions Windows 설치 파일 자동 패키징 셸 구문 교정 및 종속성 잠금 파일 정합성 동기화.</li>
      <li style="margin-bottom: 8px;"><strong>v1.1.4 (2026-12-07)</strong>: Google Blogger용(작성/HTML 편집 모드) 및 GitHub용 공식 문서 체계 구축, 전체 기능 개선 이력 및 SemVer 버전 연동 확장.</li>
      <li style="margin-bottom: 8px;"><strong>v1.1.3 (2026-12-07)</strong>: 불필요한 문서·모듈 및 미사용 종속성 정리를 통한 앱 실행 경량화.</li>
      <li style="margin-bottom: 8px;"><strong>v1.1.2 (2026-12-07)</strong>: GitHub 동기화 시 자동 Actions 빌드 및 릴리즈 생성 연동, GitHub README 한국어/영어 이중 언어 지원 추가.</li>
      <li style="margin-bottom: 8px;"><strong>v1.1.1 (2026-12-06)</strong>: Windows SCM 네이티브 C++ 제어 구조 단일 최적화 및 자동 빌드 파이프라인 일원화.</li>
      <li style="margin-bottom: 8px;"><strong>v1.1.0 (2026-12-06)</strong>: 서비스 콘솔 7개 그룹·30개 개별 카테고리 검색형 드롭다운 세분화, MAN(수동) 필터 및 배지 즉시 필터링 추가, GitHub Releases 실시간 자동 업데이트 알림 팝업 구현, Unpacked Multi-File 인스톨러(기존 설치 삭제/덮어쓰기 선택, <code>/S</code> 무인 설치, 이중 방화벽 규칙 자동 등록) 적용, PowerShell 오류 감지 및 Windows 에디션/프리셋 상태 판정 정확도 개선.</li>
      <li><strong>v1.0.0 (2026-12-06)</strong>: 시스템 서비스 관리 전용 단일 앱 전환, Windows 11 24H2~26H2(Build 26300) 450+ 서비스 DB 탑재, 6대 스마트 서비스 프리셋(적용/해제) 일괄 제어, 에디션별 표준 시작 유형 복구, 일반 Windows 및 WinPE 오프라인 하이브 제어 지원.</li>
    </ul>
  </div>

  <!-- 10. 추천 태그 (블로그 라벨 입력란에 복사) -->
  <div style="background: #f1f5f9; border: 1px dashed #94a3b8; border-radius: 12px; padding: 16px 20px; font-size: 13.5px; color: #334155;">
    <strong style="color: #0f172a;">🏷️ 추천 태그 (라벨):</strong>
    <span style="display: block; margin-top: 6px; font-family: monospace; color: #1e40af;">AhBi_Service_Manager,윈도우서비스관리,Windows11,Windows10,서비스최적화,스마트프리셋,WinPE,Portable,Tauri,SystemService,ServiceManager,시스템관리,윈도우최적화,방화벽설정,무인설치,자동업데이트,AhBiYout</span>
  </div>

</div>
<!-- [BLOGGER HTML END] -->
