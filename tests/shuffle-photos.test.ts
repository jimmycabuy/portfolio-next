import { describe, expect, it } from 'vitest';
import { shufflePhotos } from '@/features/gallery/shufflePhotos';

describe('shufflePhotos', () => {
  it('returns a permutation without mutating the source', () => {
    const photos = Object.freeze(['kenya', 'bali', 'skatepark', 'escape']);
    const shuffled = shufflePhotos(photos, () => 0);
    expect(shuffled).toEqual(['bali', 'skatepark', 'escape', 'kenya']);
    expect(photos).toEqual(['kenya', 'bali', 'skatepark', 'escape']);
  });

  it('handles a single photograph or an empty gallery', () => {
    expect(shufflePhotos(['bali'])).toEqual(['bali']);
    expect(shufflePhotos([])).toEqual([]);
  });
});
