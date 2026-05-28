import { describe, it, expect, vi } from 'vitest';
import { formatDate, getRelativeTime } from './date';
import dayjs from 'dayjs';

describe('Date Utilities', () => {
  describe('formatDate', () => {
    it('should format a date string using the default format (LL)', () => {
      const date = '2023-10-27T10:00:00Z';
      // The default format 'LL' is typically Month DD, YYYY
      expect(formatDate(date)).toBe(dayjs(date).format('LL'));
    });

    it('should format a Date object using the default format (LL)', () => {
      const date = new Date('2023-10-27T10:00:00Z');
      expect(formatDate(date)).toBe(dayjs(date).format('LL'));
    });

    it('should format a date string using a custom format', () => {
      const date = '2023-10-27T10:00:00Z';
      const customFormat = 'YYYY-MM-DD';
      expect(formatDate(date, customFormat)).toBe('2023-10-27');
    });
  });

  describe('getRelativeTime', () => {
    it('should return relative time for a date string', () => {
      // Mock the current date for deterministic testing
      const now = new Date('2023-10-27T12:00:00Z');
      vi.useFakeTimers();
      vi.setSystemTime(now);

      const pastDate = '2023-10-27T10:00:00Z';
      expect(getRelativeTime(pastDate)).toBe('2 hours ago');

      vi.useRealTimers();
    });

    it('should return relative time for a Date object', () => {
      // Mock the current date for deterministic testing
      const now = new Date('2023-10-27T12:00:00Z');
      vi.useFakeTimers();
      vi.setSystemTime(now);

      const pastDate = new Date('2023-10-26T12:00:00Z');
      expect(getRelativeTime(pastDate)).toBe('a day ago');

      vi.useRealTimers();
    });
  });
});
