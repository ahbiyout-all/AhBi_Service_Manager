import { useState, useCallback, useEffect, useRef } from 'react';
import { systemApi } from '@/services/systemApi';

export const useSystem = () => {
  const [editionId, setEditionId] = useState<string | null>(null);
  const [winVersion, setWinVersion] = useState<string | null>(null);
  const [showRebootToast, setShowRebootToast] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [hasPowerShell, setHasPowerShell] = useState<boolean | null>(null);

  const checkPowerShell = useCallback(async () => {
    const { bootstrapSystemEnv } = await import('@/services/systemBootstrapper');
    const data = await bootstrapSystemEnv();
    setHasPowerShell(data.hasPowerShell);
    return data.hasPowerShell;
  }, []);

  const runSystemAction = useCallback(
    async (action: string, payload?: any, _description?: string, silence = false, _isHighRisk = false) => {
      if (hasPowerShell === null) {
        await checkPowerShell();
      }

      if (!silence) {
        setIsExecuting(true);
      }

      try {
        return await systemApi.executeSystemAction(action, payload);
      } finally {
        if (!silence) {
          setIsExecuting(false);
        }
      }
    },
    [hasPowerShell, checkPowerShell]
  );

  const syncIdentity = useCallback(async () => {
    const { bootstrapSystemEnv } = await import('@/services/systemBootstrapper');
    const data = await bootstrapSystemEnv();

    setHasPowerShell(data.hasPowerShell);

    let detectedId = data.editionId;
    if (detectedId === 'Unknown' || !detectedId) {
      const edCaption = data.caption || '';
      if (/LTSC|LTSB/i.test(edCaption)) detectedId = 'LTSC';
      else if (/Workstation/i.test(edCaption)) detectedId = 'Workstation';
      else if (/Enterprise/i.test(edCaption)) detectedId = 'Enterprise';
      else if (/Education/i.test(edCaption)) detectedId = 'Education';
      else if (/Pro/i.test(edCaption)) detectedId = 'Professional';
      else if (/Home|Core/i.test(edCaption)) detectedId = 'Core';
    }
    setEditionId(detectedId);
    setWinVersion(data.displayVersion || 'Unknown');
  }, []);

  const hasSynced = useRef(false);
  useEffect(() => {
    if (!hasSynced.current) {
      syncIdentity();
      hasSynced.current = true;
    }
  }, [syncIdentity]);

  return {
    editionId,
    winVersion,
    showRebootToast,
    setShowRebootToast,
    runSystemAction,
    syncIdentity,
    isExecuting,
    hasPowerShell
  };
};
