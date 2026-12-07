/**
 * Safely escapes strings for PowerShell double-quoted string literals.
 */
export const escapePsString = (str: string | undefined | null): string => {
  if (!str) return '';
  return String(str)
    .replace(/`/g, '``')
    .replace(/"/g, '`"')
    .replace(/\$/g, '`$');
};

export const getPowerShellCommandForAction = (action: string, payload?: any): string | null => {
  if (!action) return null;
  const safePayload = payload || {};

  switch (action) {
    case 'get-services-list':
      return `
        $ErrorActionPreference = "SilentlyContinue";
        $OutputEncoding = [System.Text.UTF8Encoding]::new($false);
        [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false);
        chcp 65001 >$null;
        try {
          $svcs = Get-Service | ForEach-Object {
            $dName = if ($_.DisplayName) { $_.DisplayName } else { $_.Name };
            $depsOn = @($_.ServicesDependedOn | ForEach-Object { $_.Name });
            $depBy = @($_.DependentServices | ForEach-Object { $_.Name });
            [PSCustomObject]@{
              Name = $_.Name
              DisplayName = $dName
              Status = $_.Status.ToString()
              StartType = if ($_.StartType) { $_.StartType.ToString() } else { "Automatic" }
              DependsOn = $depsOn
              DependedBy = $depBy
            }
          }
          if ($svcs) { $svcs | ConvertTo-Json -Depth 3 -Compress } else { "[]" }
        } catch {
          try {
            $cimSvcs = Get-CimInstance Win32_Service | ForEach-Object {
              $dName = if ($_.DisplayName) { $_.DisplayName } else { $_.Name };
              [PSCustomObject]@{
                Name = $_.Name
                DisplayName = $dName
                Status = if ($_.State -eq 'Running') { 'Running' } else { 'Stopped' }
                StartType = $_.StartMode
                DependsOn = @()
                DependedBy = @()
              }
            }
            if ($cimSvcs) { $cimSvcs | ConvertTo-Json -Depth 3 -Compress } else { "[]" }
          } catch {
            "[]"
          }
        }
      `.trim();

    case 'service-control': {
      const name = escapePsString(safePayload.name);
      const svcAction = safePayload.action;
      const startType = safePayload.startType;
      if (!name) return null;
      if (svcAction === 'start') return `Start-Service -Name "${name}" -PassThru`;
      if (svcAction === 'stop') return `Stop-Service -Name "${name}" -Force -PassThru`;
      if (svcAction === 'restart') return `Restart-Service -Name "${name}" -Force -PassThru`;
      if (svcAction === 'disable') return `Set-Service -Name "${name}" -StartupType Disabled; Stop-Service -Name "${name}" -Force -ErrorAction SilentlyContinue`;
      if (svcAction === 'enable' || svcAction === 'auto') return `Set-Service -Name "${name}" -StartupType Automatic; Start-Service -Name "${name}" -ErrorAction SilentlyContinue`;
      if (svcAction === 'manual') return `Set-Service -Name "${name}" -StartupType Manual`;
      if (svcAction === 'set-starttype') return `Set-Service -Name "${name}" -StartupType ${escapePsString(startType || 'Automatic')}`;
      return null;
    }

    case 'smart-service-recovery':
    case 'apply-edition-profile': {
      const cmds = Array.isArray(safePayload.cmds) ? safePayload.cmds.filter(Boolean) : [];
      if (cmds.length === 0) return null;
      return `$ErrorActionPreference = "SilentlyContinue"; ${cmds.join('; ')}`;
    }

    case 'open-admin-tools':
      return 'control admintools';

    case 'system-reboot':
      return 'shutdown /r /t 0';

    default:
      return null;
  }
};