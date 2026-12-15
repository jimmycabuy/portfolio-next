import type { InternalPath } from '@/types/navigation.types';

const photoPrefix = '#photo=';

export function photoHash(name: string) {
  return `${photoPrefix}${encodeURIComponent(name)}`;
}

export function readPhotoHash(hash: string) {
  if (!hash.startsWith(photoPrefix)) return null;
  try {
    return decodeURIComponent(hash.slice(photoPrefix.length)) || null;
  } catch {
    return null;
  }
}

export function photoGalleryPath(name: string): InternalPath {
  return `/gallery${photoHash(name)}`;
}

export function photoSharePath(name: string): InternalPath {
  return `/gallery/photo/${encodeURIComponent(name)}`;
}

export function openPhotoHistoryEntry(name: string) {
  const hash = photoHash(name);
  if (window.location.hash === hash) return;
  window.history.pushState({ galleryLightbox: true }, '', hash);
}

export function closePhotoHistoryEntry() {
  const { location, history } = window;
  if (readPhotoHash(location.hash) === null) return;
  if (history.state?.galleryLightbox === true) {
    history.back();
    return;
  }
  history.replaceState(history.state, '', location.pathname + location.search);
}
