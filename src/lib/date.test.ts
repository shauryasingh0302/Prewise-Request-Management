import { describe, expect, it } from 'vitest';
import { formatDate, formatDateTime } from './date';
describe('server and client date text', () => {
  it('formats absolute times in fixed UTC independently of host locale', () => {
    expect(formatDate('2026-12-18T00:30:00.000Z')).toBe('18 Dec 2026');
    expect(formatDateTime('2026-12-18T00:30:00.000Z')).toBe('18 Dec 2026, 00:30 UTC');
  });
});
