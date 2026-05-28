import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/clerk-react';

export function usePro() {
  const { user } = useUser();
  const [isPro,   setIsPro]   = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const subId = localStorage.getItem(`lec_sub_${user.id}`);
    if (!subId) { setLoading(false); return; }

    fetch(`/api/verify-subscription?subscriptionId=${subId}`)
      .then(r => r.json())
      .then(d => setIsPro(!!d.isActive))
      .catch(() => setIsPro(false))
      .finally(() => setLoading(false));
  }, [user?.id]);

  const activatePro = useCallback((subId) => {
    if (user) {
      localStorage.setItem(`lec_sub_${user.id}`, subId);
      setIsPro(true);
    }
  }, [user?.id]);

  return { isPro, loading, activatePro };
}
