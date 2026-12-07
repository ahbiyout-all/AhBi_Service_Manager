# 🐙 AhBi_Service_Manager GitHub 저장소 & 자동 릴리즈 가이드
**문서 식별자**: `DOC-AHBI-GITHUB-v1.3.1`  
**기준 버전**: AhBi_Service_Manager v1.3.1 (SemVer 2.0.0 SSoT)  
**최종 갱신일**: 2026년 12월 7일  
**저장소 주소**: https://github.com/AhBiYout-all/AhBi_Service_Manager  

---

## 1. GitHub 저장소 기본 정보 및 공식 채널
- **개발자**: AhBiYout
- **저작권**: AhBiYout
- **GitHub 저장소**: https://github.com/AhBiYout-all
- **프로젝트 저장소**: https://github.com/AhBiYout-all/AhBi_Service_Manager
- **공식 구글 블로그**: https://ahbiyoutvibe.blogspot.com/
- **소속**: https://www.cisnet.co.kr
- **소속회사**: (주)청운정보시스템

---

## 2. 한/영 README 이중 지원 구조
- **`README.md`**: 저장소 대문 파일로, 최상단 언어 스위처(`한국어` · `English` · `README.en.md`)와 한국어·영문 전체 설명을 함께 제공합니다.
- **`README.en.md`**: 영문 전용 문서로, 모든 주요 기능·빌드 스크립트·공식 채널 안내를 영어 단독 페이지로 제공합니다.
- **버전 자동 연동**: `node scripts/sync_version.js` 실행 시 `README.md`와 `README.en.md`의 헤더 및 배지 버전(`v1.1.4`)이 자동으로 동기화됩니다.

---

## 3. 핵심 파일 선별 및 개인정보 보호 규칙 (`.gitignore`)
GitHub 저장소에는 애플리케이션 빌드에 필요한 핵심 소스코드, 설정 파일, 빌드 스크립트, 공식 문서(`docs/`, `README*.md`)만 업로드됩니다.
- **업로드 제외 항목**:
  - 빌드 산출물 및 바이너리(`dist/`, `release/`, `bin/`, `node_modules/`, `src-tauri/target/`, `*.exe`, `*.dll`, `*.apk`, `*.ipa`)
  - 개인정보, 개인 이메일, 비밀 키(`.env`, `*.pem`, `*.key`, `metadata.json`)
- **익명 커밋 보호**: GitHub 연동 시 커밋 작성자 이메일을 `AhBiYout-all@users.noreply.github.com` 등 익명 노리플라이 주소로 유지하여 개인 이메일 노출을 방지합니다.

---

## 4. 동기화 시 자동 GitHub Actions 빌드 & 릴리즈 흐름
`.github/workflows/release.yml` 워크플로우는 **`main` 브랜치 동기화 푸시**와 **`v*` 버전 태그 푸시** 모두를 자동 감지하여 실행됩니다.

1. **버전 동기화 & 검증**: `package.json` 버전을 기준으로 `scripts/sync_version.js`를 실행하고, `npm run lint` 및 `npm run build`를 수행합니다.
2. **네이티브 사이드카 & 3종 Windows 바이너리 패키징**:
   - Windows 러너에서 MSVC로 `ahbiyout_core.exe`를 컴파일해 Electron과 Tauri(`src-tauri/bin/`)에 동시 반영합니다.
   - Electron Unpacked Multi-File NSIS Setup(`AhBi_Service_Manager-Setup-v1.3.1.exe`), Electron Portable 단일 파일(`AhBi_Service_Manager-Portable-v1.3.1.exe`), Rust/Tauri 초경량 포터블 바이너리(`AhBi_Service_Manager-Tauri-Portable-v1.3.1.exe`)를 각각 독립 패키징합니다.
3. **릴리즈 노트 추출 & 발행**: `docs/PATCH_NOTES.md` 최상단 버전 섹션을 자동 추출해 `softprops/action-gh-release@v2`로 Setup · Portable · Tauri-Portable 3종 실행 파일을 GitHub Release(`latest`)에 자동 첨부합니다.
4. **앱 내 실시간 자동 업데이트 연동**: 배포된 앱은 실행 시 GitHub Releases API(`releases/latest`)를 확인하여 새 버전이 감지되면 Setup 설치 파일을 우선 대상으로 업데이트 알림 팝업을 띄웁니다.

---

## 5. SemVer 2.0.0 버전 관리 및 패치노트 동기화
- **MAJOR (`X.0.0`)**: 아키텍처 대개편 및 파괴적 변경
- **MINOR (`X.Y.0`)**: 하위 호환 신규 기능·프리셋·UI/UX 확장
- **PATCH (`X.Y.Z`)**: 버그 수정, 코드/문서 정비, 빌드 및 의존성 정합성 조정
- 변경 발생 시 `docs/PATCH_NOTES.md` 최상단에 변경 내역을 기록한 뒤 `node scripts/sync_version.js <X.Y.Z>`를 실행해 전체 프로젝트 버전을 일괄 동기화합니다.
