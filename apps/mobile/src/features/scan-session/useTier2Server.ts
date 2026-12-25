import { useCallback, useEffect, useRef, useState } from 'react';
import { checkTier2Health, type Tier2HealthResult } from '../scanner/hybrid-vision-service';

/** Polls the optional LAN server so the live loop only sends frames when it is reachable. */
export function useTier2Server(serverUrl: string) {
  const [health, setHealth] = useState<Tier2HealthResult | null>(null);
  const [liveErrorVi, setLiveErrorVi] = useState<string | null>(null);
  const reachableRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!serverUrl) {
      reachableRef.current = false;
      setHealth(null);
      return;
    }
    const h = await checkTier2Health(serverUrl);
    reachableRef.current = h.ok && h.kind === 'lan';
    setHealth(h);
    if (h.ok) setLiveErrorVi(null);
  }, [serverUrl]);

  useEffect(() => {
    refresh();
    if (!serverUrl) return;
    const timer = setInterval(refresh, 8_000);
    return () => clearInterval(timer);
  }, [refresh, serverUrl]);

  return { health, liveErrorVi, setLiveErrorVi, reachableRef, refresh };
}
