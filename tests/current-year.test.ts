import { describe, expect, it } from 'vitest';
import { getBrusselsYear } from '@/lib/current-year';

describe('the footer year', () => {
  it('changes at midnight in Brussels rather than midnight UTC', () => {
    expect(getBrusselsYear(new Date('2026-12-31T22:59:59Z'))).toBe('2026');
    expect(getBrusselsYear(new Date('2026-12-31T23:00:00Z'))).toBe('2027');
  });
});
