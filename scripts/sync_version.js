/**
 * AhBi_Service_Manager - Single Source of Truth (SSoT) Version Synchronizer
 * Rules: SemVer 2.0.0 (MAJOR.MINOR.PATCH)
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

function getTargetVersion() {
  const cliVer = process.argv[2];
  if (cliVer) {
    return cliVer.replace(/^v/i, '');
  }

  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    return pkg.version;
  } catch (e) {
    return '1.0.0';
  }
}

const version = getTargetVersion();
const parts = version.split('.');
const commaFourPartVersion = `${parts[0] || '1'},${parts[1] || '0'},${parts[2] || '0'},0`;
const vTag = `v${version}`;
const fourPartVersion = `${version}.0`;

console.log(`=======================================================`);
console.log(`[*] AhBi_Service_Manager SSoT Version Synchronizer -> Target: ${vTag}`);
console.log(`=======================================================`);

let updatedCount = 0;

function updateFile(relPath, replacerFn) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    console.warn(`[SKIP] File not found: ${relPath}`);
    return;
  }
  const original = fs.readFileSync(fullPath, 'utf8');
  const updated = replacerFn(original);
  if (original !== updated) {
    fs.writeFileSync(fullPath, updated, 'utf8');
    console.log(`[UPDATED] ${relPath} -> ${version}`);
    updatedCount++;
  } else {
    console.log(`[ALREADY SYNCED] ${relPath}`);
  }
}

// 1. package.json
updateFile('package.json', (content) => {
  return content.replace(/"version":\s*"[^"]+"/, `"version": "${version}"`);
});

// 1b. package-lock.json
updateFile('package-lock.json', (content) => {
  return content
    .replace(/("name":\s*"ahbi-service-manager",\s*\r?\n\s*"version":\s*)"[^"]+"/, `$1"${version}"`)
    .replace(/("":\s*\{\s*\r?\n\s*"name":\s*"ahbi-service-manager",\s*\r?\n\s*"version":\s*)"[^"]+"/, `$1"${version}"`);
});

// 2. public/config.json
updateFile('public/config.json', (content) => {
  return content.replace(/"version":\s*"[^"]+"/, `"version": "${version}"`);
});

// 3. src/constants/appMeta.ts
updateFile('src/constants/appMeta.ts', (content) => {
  return content
    .replace(/(version:\s*)'[^']+'/, `$1'${version}'`)
    .replace(/(versionTag:\s*)'[^']+'/, `$1'${vTag}'`);
});

// 4. src-tauri/tauri.conf.json & src-tauri/Cargo.toml
updateFile('src-tauri/tauri.conf.json', (content) => {
  return content.replace(/"version":\s*"[^"]+"/, `"version": "${version}"`);
});

updateFile('src-tauri/Cargo.toml', (content) => {
  return content.replace(/^version\s*=\s*"[^"]+"/m, `version = "${version}"`);
});

// 5. src/services/ahbiyout_core.rc, installer.nsh & install.bat
updateFile('src/services/ahbiyout_core.rc', (content) => {
  return content
    .replace(/(FILEVERSION\s+)\d+,\d+,\d+,\d+/g, `$1${commaFourPartVersion}`)
    .replace(/(PRODUCTVERSION\s+)\d+,\d+,\d+,\d+/g, `$1${commaFourPartVersion}`)
    .replace(/(VALUE\s+"FileVersion",\s*")[^"]+(\\0")/g, `$1${fourPartVersion}$2`)
    .replace(/(VALUE\s+"ProductVersion",\s*")[^"]+(\\0")/g, `$1${version}$2`);
});

updateFile('installer.nsh', (content) => {
  return content
    .replace(/!define AHBI_APP_VERSION "[^"]+"/g, `!define AHBI_APP_VERSION "${version}"`)
    .replace(/\(v\d+\.\d+\.\d+\)/g, `(${vTag})`);
});

updateFile('install.bat', (content) => {
  return content.replace(/set "APP_VERSION=[^"]+"/g, `set "APP_VERSION=${version}"`);
});

// 6. Batch files default fallback versions
const batFiles = [
  'build.bat',
  'build_all.bat',
  'build_release.bat',
  'build_installer.bat',
  'build_portable.bat',
  'build_tauri_modules.bat'
];
batFiles.forEach(file => {
  updateFile(file, (content) => {
    return content.replace(/v\d+\.\d+\.\d+/g, vTag);
  });
});

// 7. Core Documentation Header Versions
updateFile('README.md', (content) => {
  return content.replace(/AhBi_Service_Manager(?:%20| )v\d+\.\d+\.\d+/g, (match) =>
    match.includes('%20') ? `AhBi_Service_Manager%20${vTag}` : `AhBi_Service_Manager ${vTag}`
  ).replace(/AhBi__Service__Manager%20v\d+\.\d+\.\d+/g, `AhBi__Service__Manager%20${vTag}`);
});

updateFile('README.en.md', (content) => {
  return content.replace(/AhBi_Service_Manager(?:%20| )v\d+\.\d+\.\d+/g, (match) =>
    match.includes('%20') ? `AhBi_Service_Manager%20${vTag}` : `AhBi_Service_Manager ${vTag}`
  ).replace(/AhBi__Service__Manager%20v\d+\.\d+\.\d+/g, `AhBi__Service__Manager%20${vTag}`);
});

updateFile('docs/INDEX.md', (content) => {
  return content
    .replace(/DOC-AHBI-INDEX-v\d+\.\d+\.\d+/g, `DOC-AHBI-INDEX-${vTag}`)
    .replace(/AhBi_Service_Manager v\d+\.\d+\.\d+/g, `AhBi_Service_Manager ${vTag}`);
});

updateFile('docs/USER_GUIDE.md', (content) => {
  return content
    .replace(/DOC-AHBI-USER-GUIDE-v\d+\.\d+\.\d+/g, `DOC-AHBI-USER-GUIDE-${vTag}`)
    .replace(/AhBi_Service_Manager v\d+\.\d+\.\d+/g, `AhBi_Service_Manager ${vTag}`);
});

updateFile('docs/GOOGLE_BLOG_POST.md', (content) => {
  return content
    .replace(/DOC-AHBI-BLOG-v\d+\.\d+\.\d+/g, `DOC-AHBI-BLOG-${vTag}`)
    .replace(/AhBi_Service_Manager v\d+\.\d+\.\d+/g, `AhBi_Service_Manager ${vTag}`)
    .replace(/Setup-v\d+\.\d+\.\d+\.exe/g, `Setup-${vTag}.exe`)
    .replace(/Portable-v\d+\.\d+\.\d+\.exe/g, `Portable-${vTag}.exe`)
    .replace(/Tauri-Portable-v\d+\.\d+\.\d+\.exe/g, `Tauri-Portable-${vTag}.exe`)
    .replace(/다운로드 \(v\d+\.\d+\.\d+\)/g, `다운로드 (${vTag})`)
    .replace(/(\*\*현재 버전\*\*:\s*)v\d+\.\d+\.\d+/g, `$1${vTag}`)
    .replace(/v\d+\.\d+\.\d+ \(SemVer 2\.0\.0\)/g, `${vTag} (SemVer 2.0.0)`);
});

updateFile('docs/GITHUB_GUIDE.md', (content) => {
  return content
    .replace(/DOC-AHBI-GITHUB-v\d+\.\d+\.\d+/g, `DOC-AHBI-GITHUB-${vTag}`)
    .replace(/AhBi_Service_Manager v\d+\.\d+\.\d+/g, `AhBi_Service_Manager ${vTag}`)
    .replace(/Setup-v\d+\.\d+\.\d+\.exe/g, `Setup-${vTag}.exe`)
    .replace(/Portable-v\d+\.\d+\.\d+\.exe/g, `Portable-${vTag}.exe`)
    .replace(/Tauri-Portable-v\d+\.\d+\.\d+\.exe/g, `Tauri-Portable-${vTag}.exe`)
    .replace(/배지 버전\(v\d+\.\d+\.\d+\)/g, `배지 버전(${vTag})`);
});

console.log(`=======================================================`);
console.log(`[SUCCESS] Synchronized ${updatedCount} files to version ${vTag}`);
console.log(`=======================================================`);
