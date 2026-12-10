'use client';

import type { ProjectMedia } from '@/types/project.types';
import { useSyncExternalStore } from 'react';
import { Media } from '@/components/ui/Media/Media';

const reducedMotion = '(prefers-reduced-motion: reduce)';
const subscribe = (notify: () => void) => {
  const preference = window.matchMedia(reducedMotion);
  preference.addEventListener('change', notify);
  return () => preference.removeEventListener('change', notify);
};
const getSnapshot = () => window.matchMedia(reducedMotion).matches;
const getServerSnapshot = () => true;

export function ProjectAnimation({ image }: { image: ProjectMedia }) {
  const reduce = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!image.clip || reduce) {
    return <Media image={image} alt={image.alt} sizes="90vw" />;
  }

  return (
    <video
      aria-label={image.alt}
      src={image.clip}
      poster={image.src}
      width={image.width}
      height={image.height}
      preload="none"
      autoPlay
      disablePictureInPicture
      disableRemotePlayback
      loop
      muted
      playsInline
    />
  );
}
