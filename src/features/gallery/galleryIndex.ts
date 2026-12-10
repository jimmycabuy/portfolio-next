export function galleryIndex(index: number, total: number, step: number) {
  if (total < 1) return 0;
  return (((index + step) % total) + total) % total;
}
