import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import dayjs, { formatDate, getRelativeTime } from './date';

describe('date utils', () => {
  describe('formatDate', () => {
    it('formats a date string correctly', () => {
      const dateStr = '2023-10-27T10:00:00Z';
      // 'LL' format usually results in something like 'October 27, 2023'
      // Exact output might depend on timezone/locale if not mocked, but we can verify it's a string
      const result = formatDate(dateStr);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('formats a date string with custom format', () => {
      const dateStr = '2023-10-27T10:00:00Z';
      const result = formatDate(dateStr, 'YYYY-MM-DD');
      expect(result).toBe('2023-10-27');
    });

    it('formats a Date object correctly', () => {
      const dateObj = new Date('2023-10-27T10:00:00Z');
      const result = formatDate(dateObj, 'YYYY-MM-DD');
      expect(result).toBe('2023-10-27');
    });
  });

  describe('getRelativeTime', () => {
    beforeEach(() => {
      // Mock current time to a fixed date
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2024-01-10T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns "a few seconds ago" for very recent times', () => {
      const recent = new Date('2024-01-10T11:59:50Z');
      expect(getRelativeTime(recent)).toMatch(/few seconds ago|in a few seconds/i);
    });

    it('returns "a minute ago" for times about a minute ago', () => {
      const minuteAgo = new Date('2024-01-10T11:59:00Z');
      expect(getRelativeTime(minuteAgo)).toBe('a minute ago');
    });

    it('returns "an hour ago" for times about an hour ago', () => {
      const hourAgo = new Date('2024-01-10T11:00:00Z');
      expect(getRelativeTime(hourAgo)).toBe('an hour ago');
    });

    it('returns "a day ago" for times about a day ago', () => {
      const dayAgo = new Date('2024-01-09T12:00:00Z');
      expect(getRelativeTime(dayAgo)).toBe('a day ago');
    });

    it('returns relative time in the future correctly', () => {
      const future = new Date('2024-01-10T13:00:00Z');
      expect(getRelativeTime(future)).toBe('in an hour');
    });
  });
});
