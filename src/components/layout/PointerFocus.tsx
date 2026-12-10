'use client';

import { useEffect } from 'react';

export function PointerFocus() {
  useEffect(() => {
    const root = document.documentElement;
    const markPointer = () => root.setAttribute('data-pointer-focus', '');
    const clearPointer = () => root.removeAttribute('data-pointer-focus');
    const onClick = (event: MouseEvent) => {
      if (event.detail === 0) clearPointer();
    };

    window.addEventListener('pointerdown', markPointer, true);
    window.addEventListener('keydown', clearPointer, true);
    window.addEventListener('click', onClick, true);

    return () => {
      window.removeEventListener('pointerdown', markPointer, true);
      window.removeEventListener('keydown', clearPointer, true);
      window.removeEventListener('click', onClick, true);
      clearPointer();
    };
  }, []);

  return null;
}
