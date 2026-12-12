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

export function photoShareUrl(location: Location, name: string) {
  return `${location.origin}${location.pathname}${photoHash(name)}`;
}
