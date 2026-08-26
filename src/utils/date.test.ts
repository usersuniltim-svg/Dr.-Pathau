import { describe, it, expect } from 'vitest';
import dayjs, { formatDate, getRelativeTime } from './date';

describe('date utils', () => {
  describe('formatDate', () => {
    it('formats a Date object with default format (LL)', () => {
      const date = new Date('2025-05-15T10:30:00Z');
      const result = formatDate(date);
      expect(result).toBe('May 15, 2025');
    });

    it('formats an ISO date string with default format (LL)', () => {
      const dateStr = '2025-12-25T00:00:00Z';
      const result = formatDate(dateStr);
      expect(result).toBe('December 25, 2025');
    });

    it('formats date using custom format string', () => {
      const dateStr = '2025-05-15T14:30:00';
      expect(formatDate(dateStr, 'YYYY-MM-DD')).toBe('2025-05-15');
      expect(formatDate(dateStr, 'DD/MM/YYYY')).toBe('15/05/2025');
      expect(formatDate(dateStr, 'HH:mm')).toBe('14:30');
    });

    it('returns "Invalid Date" for invalid date inputs', () => {
      expect(formatDate('invalid-date-string')).toBe('Invalid Date');
    });
  });

  describe('getRelativeTime', () => {
    it('returns relative time for past dates', () => {
      const pastDate = new Date(Date.now() - 3600 * 1000 * 5); // 5 hours ago
      expect(getRelativeTime(pastDate)).toMatch(/5 hours ago|4 hours ago|6 hours ago/);
    });

    it('returns relative time for future dates', () => {
      const futureDate = new Date(Date.now() + 3600 * 1000 * 24 * 3); // 3 days in future
      expect(getRelativeTime(futureDate)).toMatch(/in 3 days|in 2 days|in 4 days/);
    });

    it('works with date strings', () => {
      const pastStr = '2020-01-01T00:00:00Z';
      expect(getRelativeTime(pastStr)).toContain('ago');
    });
  });

  describe('default export', () => {
    it('exports configured dayjs instance', () => {
      expect(dayjs).toBeDefined();
      expect(typeof dayjs).toBe('function');
      expect(dayjs('2025-01-01').format('YYYY')).toBe('2025');
    });
  });
});
