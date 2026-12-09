'use client';

import { useSyncExternalStore } from 'react';
import { getBrusselsYear } from '@/lib/current-year';

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  document.addEventListener('visibilitychange', onChange);

  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onChange);
  };
}

export function CurrentYear({ initialYear }: { initialYear: string }) {
  // Static HTML starts with the build year; the browser corrects it after hydration.
  const year = useSyncExternalStore(subscribe, getBrusselsYear, () => initialYear);
  return <time dateTime={year}>{year}</time>;
}
